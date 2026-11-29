#!/usr/bin/env python3
"""Least-privilege Proxmox lab-control agent for a private Tailscale network.

Runs as an UNPRIVILEGED user on the Proxmox host (proxmox2) — NO root `pvesh` required.
Authenticates locally to Proxmox VE HTTPS API (https://127.0.0.1:8006/api2/json) using
a least-privilege PVEAPIToken scoped strictly to allowlisted VMIDs (102, 103, 104) with:
  - VM.Audit, VM.PowerMgmt, VM.Console (on /vms/102, /vms/103, /vms/104)
  - Sys.Audit (on /nodes/proxmox2)
  - Datastore.Audit (on /storage/lab-lvm)

Exposed allowlisted endpoints ONLY:
  - GET  /api/health
  - GET  /api/inventory
  - POST /api/vms/<vmid>/start
  - POST /api/vms/<vmid>/shutdown      (graceful ACPI shutdown only)
  - POST /api/vms/<vmid>/vnc-ticket    (short-lived Proxmox VNC websocket ticket)
  - GET  /api/vms/<vmid>/vnc-ws        (authenticated WebSocket tunnel to local 127.0.0.1:8006)

By design, provides NO clone, delete, forced-stop, snapshot rollback, shell,
or arbitrary command execution endpoints. Uses Python 3 standard library only.
"""

from __future__ import annotations

import hmac
import ipaddress
import json
import os
import re
import selectors
import socket
import ssl
import urllib.error
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any
from urllib.parse import parse_qs, urlparse


NODE = os.environ.get("PVE_NODE", "proxmox2").strip()
LISTEN = os.environ.get("PVE_LAB_LISTEN", "100.118.161.17").strip()
PORT = int(os.environ.get("PVE_LAB_PORT", "8790"))
AGENT_TOKEN = os.environ.get("PVE_LAB_AGENT_TOKEN", "")

# Least-privilege Proxmox VE HTTPS REST API credentials (strictly server-side)
PVE_API_URL = os.environ.get("PVE_API_URL", "https://127.0.0.1:8006").rstrip("/")
PVE_API_TOKEN_ID = os.environ.get("PVE_API_TOKEN_ID", "").strip()       # e.g. cyberbodha-lab@pve!lab-agent
PVE_API_TOKEN_SECRET = os.environ.get("PVE_API_TOKEN_SECRET", "").strip()
PVE_TLS_CA_FILE = os.environ.get("PVE_TLS_CA_FILE", "/etc/cyberbodha-lab-agent/pve-root-ca.pem").strip()
PVE_TLS_INSECURE = os.environ.get("PVE_TLS_INSECURE", "0").strip() == "1"

STORAGE_POOL = os.environ.get("PVE_LAB_STORAGE", "lab-lvm").strip()
POWER_CONTROLS_ENABLED = os.environ.get("PVE_ENABLE_POWER_CONTROLS", "0").strip() == "1"
ALLOWED_VMIDS = {
    value.strip()
    for value in os.environ.get("PVE_LAB_VMIDS", "102,103,104").split(",")
    if value.strip()
}
ALLOWED_CLIENTS = {
    value.strip()
    for value in os.environ.get("PVE_ALLOWED_CLIENTS", "100.67.217.64,127.0.0.1,::1").split(",")
    if value.strip()
}

TAILSCALE_CGNAT = ipaddress.ip_network("100.64.0.0/10")
MAX_BODY_BYTES = 4096
WS_IDLE_TIMEOUT_SEC = 1800  # 30 min idle cap on raw bridged tunnel


def _is_tailscale_or_loopback(addr_str: str) -> bool:
    if addr_str == "localhost":
        return True
    try:
        ip = ipaddress.ip_address(addr_str)
    except ValueError:
        return False
    if ip.is_loopback:
        return True
    return isinstance(ip, ipaddress.IPv4Address) and ip in TAILSCALE_CGNAT


def _build_ssl_context() -> ssl.SSLContext:
    if PVE_TLS_INSECURE:
        ctx = ssl.create_default_context()
        ctx.check_hostname = False
        ctx.verify_mode = ssl.CERT_NONE
        return ctx
    if PVE_TLS_CA_FILE and os.path.isfile(PVE_TLS_CA_FILE):
        ctx = ssl.create_default_context(cafile=PVE_TLS_CA_FILE)
        # Proxmox root CA signs the node certificate for node hostname/IP; when connecting
        # via loopback 127.0.0.1, verify chain against the pinned pve-root-ca.pem cleanly.
        parsed = urlparse(PVE_API_URL)
        if parsed.hostname in ("127.0.0.1", "localhost", "::1"):
            ctx.check_hostname = False
        return ctx
    return ssl.create_default_context()


def _validate_config() -> None:
    if not NODE or not re.fullmatch(r"[A-Za-z0-9_.-]+", NODE):
        raise SystemExit("Set PVE_NODE to this Proxmox node name (for example proxmox2).")
    if not _is_tailscale_or_loopback(LISTEN):
        raise SystemExit(
            f"PVE_LAB_LISTEN ({LISTEN!r}) must be a Tailscale IPv4 address (100.64.0.0/10) "
            "or loopback. Binding to public or 0.0.0.0 addresses is prohibited."
        )
    if not (1 <= PORT <= 65535):
        raise SystemExit("PVE_LAB_PORT must be a valid TCP port (1-65535).")
    if not AGENT_TOKEN or len(AGENT_TOKEN) < 32:
        raise SystemExit("Set PVE_LAB_AGENT_TOKEN to a random secret of at least 32 characters.")
    parsed_api = urlparse(PVE_API_URL)
    if parsed_api.scheme not in ("https", "http") or not _is_tailscale_or_loopback(parsed_api.hostname or ""):
        raise SystemExit(
            f"PVE_API_URL ({PVE_API_URL!r}) must point to local loopback (https://127.0.0.1:8006) or Tailscale."
        )
    if not PVE_API_TOKEN_ID or "!" not in PVE_API_TOKEN_ID or "@" not in PVE_API_TOKEN_ID:
        raise SystemExit(
            "Set PVE_API_TOKEN_ID to a least-privilege Proxmox API token ID (e.g. cyberbodha-lab@pve!lab-agent)."
        )
    if not PVE_API_TOKEN_SECRET or len(PVE_API_TOKEN_SECRET) < 16:
        raise SystemExit("Set PVE_API_TOKEN_SECRET to the Proxmox API token UUID/secret.")
    if not PVE_TLS_INSECURE and parsed_api.scheme == "https" and PVE_TLS_CA_FILE and not os.path.isfile(PVE_TLS_CA_FILE):
        raise SystemExit(
            f"PVE_TLS_CA_FILE ({PVE_TLS_CA_FILE}) not found. Copy /etc/pve/pve-root-ca.pem with read permission for the unprivileged agent user."
        )
    if not ALLOWED_VMIDS or not all(re.fullmatch(r"\d+", vmid) for vmid in ALLOWED_VMIDS):
        raise SystemExit("PVE_LAB_VMIDS must be a comma-separated list of numeric VMIDs.")
    if STORAGE_POOL and not re.fullmatch(r"[A-Za-z0-9_.-]+", STORAGE_POOL):
        raise SystemExit("PVE_LAB_STORAGE must contain only alphanumeric, dot, underscore, or dash characters.")
    if not ALLOWED_CLIENTS or not all(_is_tailscale_or_loopback(ip) for ip in ALLOWED_CLIENTS):
        raise SystemExit("PVE_ALLOWED_CLIENTS must contain only Tailscale (100.64.0.0/10) or loopback IPs.")


def pve_auth_header() -> str:
    return f"PVEAPIToken={PVE_API_TOKEN_ID}={PVE_API_TOKEN_SECRET}"


def pve_api_request(api_path: str, *, method: str = "GET", form_data: dict[str, str] | None = None) -> Any:
    url = f"{PVE_API_URL}/api2/json{api_path}"
    data_bytes = None
    headers = {
        "Authorization": pve_auth_header(),
        "Accept": "application/json",
    }
    if form_data is not None:
        data_bytes = urllib.parse.urlencode(form_data).encode("utf-8")
        headers["Content-Type"] = "application/x-www-form-urlencoded"
    req = urllib.request.Request(url, data=data_bytes, method=method, headers=headers)
    ssl_ctx = _build_ssl_context() if url.startswith("https://") else None
    try:
        with urllib.request.urlopen(req, timeout=30, context=ssl_ctx) as resp:
            raw = resp.read().decode("utf-8")
            parsed = json.loads(raw) if raw else {}
            return parsed.get("data", parsed)
    except urllib.error.HTTPError as exc:
        detail = ""
        try:
            detail = exc.read().decode("utf-8", errors="replace").strip()
        except Exception:
            pass
        raise RuntimeError(f"Proxmox API HTTP {exc.code}: {detail or exc.reason}") from exc
    except (urllib.error.URLError, TimeoutError, ssl.SSLError) as exc:
        raise RuntimeError(f"Cannot reach Proxmox API ({PVE_API_URL}): {exc}") from exc


def _storage_summary() -> dict[str, Any] | None:
    if not STORAGE_POOL:
        return None
    try:
        info = pve_api_request(f"/nodes/{NODE}/storage/{STORAGE_POOL}/status")
        if not isinstance(info, dict):
            return None
        return {
            "name": STORAGE_POOL,
            "type": info.get("type"),
            "active": bool(info.get("active", 0)),
            "enabled": bool(info.get("enabled", 1)),
            "total_bytes": info.get("total"),
            "used_bytes": info.get("used"),
            "avail_bytes": info.get("avail"),
        }
    except (RuntimeError, ValueError):
        return {
            "name": STORAGE_POOL,
            "active": False,
            "error": f"Unable to query storage pool {STORAGE_POOL}",
        }


def inventory() -> dict[str, Any]:
    host = pve_api_request(f"/nodes/{NODE}/status")
    guests = pve_api_request(f"/nodes/{NODE}/qemu")
    selected = []
    for guest in guests if isinstance(guests, list) else []:
        vmid = str(guest.get("vmid", ""))
        if vmid not in ALLOWED_VMIDS:
            continue
        config = pve_api_request(f"/nodes/{NODE}/qemu/{vmid}/config")
        if not isinstance(config, dict):
            config = {}
        disk_config = {
            key: value
            for key, value in config.items()
            if re.fullmatch(r"(?:scsi|sata|virtio|ide)\d+", key)
        }
        network_config = {
            key: value for key, value in config.items() if re.fullmatch(r"net\d+", key)
        }
        uses_lab_pool = any(
            isinstance(v, str) and v.startswith(f"{STORAGE_POOL}:")
            for v in disk_config.values()
        )
        raw_cpu = guest.get("cpu")
        cpu_pct = round(float(raw_cpu) * 100.0, 1) if isinstance(raw_cpu, (int, float)) else None
        selected.append({
            "vmid": int(vmid),
            "name": guest.get("name") or config.get("name") or f"VM {vmid}",
            "status": guest.get("status", "unknown"),
            "cpu_cores": config.get("cores"),
            "sockets": config.get("sockets", 1),
            "memory_mb": config.get("memory"),
            "cpu_usage_pct": cpu_pct,
            "mem_used_bytes": guest.get("mem"),
            "uptime_sec": guest.get("uptime", 0),
            "storage_pool": STORAGE_POOL if uses_lab_pool else None,
            "disk_config": disk_config,
            "network_config": network_config,
        })
    mem = host.get("memory", {}) if isinstance(host, dict) else {}
    cpu = host.get("cpuinfo", {}) if isinstance(host, dict) else {}
    return {
        "node": NODE,
        "version": host.get("pveversion") if isinstance(host, dict) else None,
        "cpu_model": cpu.get("model") if isinstance(cpu, dict) else None,
        "cpu_cores": cpu.get("cpus") if isinstance(cpu, dict) else None,
        "memory_total_bytes": mem.get("total") if isinstance(mem, dict) else None,
        "memory_used_bytes": mem.get("used") if isinstance(mem, dict) else None,
        "storage_pool": _storage_summary(),
        "allowlisted_vmids": sorted(int(v) for v in ALLOWED_VMIDS),
        "auth_mode": "pve-api-token",
        "power_controls_enabled": POWER_CONTROLS_ENABLED,
        "vnc_proxy_enabled": True,
        "vms": sorted(selected, key=lambda item: item["vmid"]),
    }


def _read_http_response_head(sock: socket.socket) -> tuple[bytes, bytes]:
    buf = b""
    while b"\r\n\r\n" not in buf:
        chunk = sock.recv(4096)
        if not chunk:
            break
        buf += chunk
        if len(buf) > 32768:
            raise RuntimeError("Upstream WebSocket handshake headers too large.")
    sep = buf.find(b"\r\n\r\n")
    if sep < 0:
        raise RuntimeError("Incomplete upstream WebSocket handshake response.")
    return buf[: sep + 4], buf[sep + 4 :]


def _bridge_sockets(client_sock: socket.socket, upstream_sock: socket.socket) -> None:
    sel = selectors.DefaultSelector()
    try:
        client_sock.setblocking(False)
        upstream_sock.setblocking(False)
        sel.register(client_sock, selectors.EVENT_READ, data=upstream_sock)
        sel.register(upstream_sock, selectors.EVENT_READ, data=client_sock)
        while True:
            events = sel.select(timeout=WS_IDLE_TIMEOUT_SEC)
            if not events:
                break
            closed = False
            for key, _ in events:
                src: socket.socket = key.fileobj  # type: ignore[assignment]
                dst: socket.socket = key.data
                try:
                    data = src.recv(65536)
                except (ssl.SSLWantReadError, ssl.SSLWantWriteError, BlockingIOError):
                    continue
                except OSError:
                    closed = True
                    break
                if not data:
                    closed = True
                    break
                view = memoryview(data)
                total_sent = 0
                while total_sent < len(data):
                    try:
                        sent = dst.send(view[total_sent:])
                        if sent == 0:
                            closed = True
                            break
                        total_sent += sent
                    except (ssl.SSLWantWriteError, ssl.SSLWantReadError, BlockingIOError):
                        continue
                    except OSError:
                        closed = True
                        break
                if closed:
                    break
            if closed:
                break
    finally:
        sel.close()


class ReusableThreadingHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True


class Handler(BaseHTTPRequestHandler):
    server_version = "CyberBodhaPveAgent/0.3"
    protocol_version = "HTTP/1.1"

    def _json(self, status: int, payload: dict[str, Any]) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Connection", "close")
        self.end_headers()
        self.wfile.write(body)
        self.close_connection = True

    def _client_allowed(self) -> bool:
        peer_ip = self.client_address[0]
        if peer_ip.startswith("::ffff:"):
            peer_ip = peer_ip[7:]
        return peer_ip in ALLOWED_CLIENTS

    def _authorized(self) -> bool:
        supplied = self.headers.get("Authorization", "")
        expected = f"Bearer {AGENT_TOKEN}"
        return hmac.compare_digest(supplied.encode("utf-8"), expected.encode("utf-8"))

    def _handle_vnc_ws_upgrade(self, vmid: str, query_str: str) -> None:
        upgrade = (self.headers.get("Upgrade") or "").lower()
        ws_key = (self.headers.get("Sec-WebSocket-Key") or "").strip()
        if upgrade != "websocket" or not ws_key:
            self._json(426, {"error": "WebSocket Upgrade required."})
            return

        params = parse_qs(query_str)
        vnc_port = (params.get("port") or [""])[0].strip()
        vnc_ticket = (params.get("vncticket") or [""])[0].strip()
        if not re.fullmatch(r"\d{1,5}", vnc_port) or not vnc_ticket:
            self._json(400, {"error": "Valid numeric port and vncticket query parameters are required."})
            return

        parsed_api = urlparse(PVE_API_URL)
        pve_host = parsed_api.hostname or "127.0.0.1"
        pve_port = parsed_api.port or (443 if parsed_api.scheme == "https" else 80)
        ws_path = (
            f"/api2/json/nodes/{NODE}/qemu/{vmid}/vncwebsocket"
            f"?port={urllib.parse.quote(vnc_port, safe='')}"
            f"&vncticket={urllib.parse.quote(vnc_ticket, safe='')}"
        )

        raw_sock: socket.socket | None = None
        upstream_sock: socket.socket | None = None
        try:
            raw_sock = socket.create_connection((pve_host, pve_port), timeout=15)
            if parsed_api.scheme == "https":
                ssl_ctx = _build_ssl_context()
                upstream_sock = ssl_ctx.wrap_socket(raw_sock, server_hostname=pve_host)
            else:
                upstream_sock = raw_sock

            ws_proto = (self.headers.get("Sec-WebSocket-Protocol") or "binary").strip()
            handshake_lines = [
                f"GET {ws_path} HTTP/1.1",
                f"Host: {pve_host}:{pve_port}",
                f"Authorization: {pve_auth_header()}",
                "Upgrade: websocket",
                "Connection: Upgrade",
                f"Sec-WebSocket-Key: {ws_key}",
                "Sec-WebSocket-Version: 13",
            ]
            if ws_proto:
                handshake_lines.append(f"Sec-WebSocket-Protocol: {ws_proto}")
            handshake_raw = ("\r\n".join(handshake_lines) + "\r\n\r\n").encode("ascii")
            upstream_sock.sendall(handshake_raw)

            head, leftover = _read_http_response_head(upstream_sock)
            first_line = head.split(b"\r\n", 1)[0].decode("ascii", errors="replace")
            if " 101 " not in first_line:
                self._json(502, {"error": f"Upstream Proxmox rejected WebSocket upgrade: {first_line}"})
                return

            # Forward the exact 101 handshake (contains Sec-WebSocket-Accept computed from client ws_key)
            self.connection.sendall(head)
            if leftover:
                self.connection.sendall(leftover)

            self.close_connection = True
            _bridge_sockets(self.connection, upstream_sock)
        except Exception as exc:
            try:
                self._json(502, {"error": f"Proxmox VNC WebSocket bridge error: {exc}"})
            except Exception:
                pass
        finally:
            if upstream_sock is not None:
                try:
                    upstream_sock.close()
                except Exception:
                    pass
            elif raw_sock is not None:
                try:
                    raw_sock.close()
                except Exception:
                    pass

    def do_GET(self) -> None:  # noqa: N802
        if not self._client_allowed():
            self._json(403, {"error": "Forbidden: client IP is not allowlisted."})
            return
        if not self._authorized():
            self._json(401, {"error": "Unauthorized"})
            return
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/api/health":
            self._json(200, {
                "ok": True,
                "node": NODE,
                "storage_pool": STORAGE_POOL,
                "allowlisted_vmids": sorted(int(v) for v in ALLOWED_VMIDS),
                "auth_mode": "pve-api-token",
                "power_controls_enabled": POWER_CONTROLS_ENABLED,
                "vnc_proxy_enabled": True,
            })
            return

        if path == "/api/inventory":
            try:
                self._json(200, inventory())
            except (RuntimeError, ValueError) as exc:
                self._json(502, {"error": str(exc)})
            return

        ws_match = re.fullmatch(r"/api/vms/(\d+)/vnc-ws", path)
        if ws_match and ws_match.group(1) in ALLOWED_VMIDS:
            self._handle_vnc_ws_upgrade(ws_match.group(1), parsed.query)
            return

        self._json(404, {"error": "Not found"})

    def do_POST(self) -> None:  # noqa: N802
        if not self._client_allowed():
            self._json(403, {"error": "Forbidden: client IP is not allowlisted."})
            return
        if not self._authorized():
            self._json(401, {"error": "Unauthorized"})
            return
        try:
            content_len = int(self.headers.get("Content-Length", "0") or "0")
        except ValueError:
            self._json(400, {"error": "Invalid Content-Length header."})
            return
        if content_len < 0 or content_len > MAX_BODY_BYTES:
            self._json(413, {"error": "Request body too large."})
            return
        if content_len > 0:
            self.rfile.read(content_len)

        path = urlparse(self.path).path

        # Allowlisted VM power actions ONLY (start / graceful shutdown — fail-closed during acceptance!)
        match = re.fullmatch(r"/api/vms/(\d+)/(start|shutdown)", path)
        if match and match.group(1) in ALLOWED_VMIDS:
            if not POWER_CONTROLS_ENABLED:
                self._json(403, {
                    "error": "VM power controls are disabled (PVE_ENABLE_POWER_CONTROLS=0 acceptance mode)."
                })
                return
            vmid, action = match.groups()
            try:
                task = pve_api_request(f"/nodes/{NODE}/qemu/{vmid}/status/{action}", method="POST")
                self._json(202, {"accepted": True, "vmid": int(vmid), "action": action, "task": task})
            except RuntimeError as exc:
                self._json(502, {"error": str(exc)})
            return

        # Short-lived Proxmox VNC WebSocket ticket (server-to-server only; never sent to browser)
        vnc_match = re.fullmatch(r"/api/vms/(\d+)/vnc-ticket", path)
        if vnc_match and vnc_match.group(1) in ALLOWED_VMIDS:
            vmid = vnc_match.group(1)
            try:
                data = pve_api_request(
                    f"/nodes/{NODE}/qemu/{vmid}/vncproxy",
                    method="POST",
                    form_data={"websocket": "1"},
                )
                if not isinstance(data, dict) or not data.get("port") or not data.get("ticket"):
                    self._json(502, {"error": "Proxmox did not return a valid VNC ticket."})
                    return
                self._json(200, {
                    "vmid": int(vmid),
                    "port": str(data["port"]),
                    "ticket": str(data["ticket"]),
                    "upid": data.get("upid"),
                })
            except RuntimeError as exc:
                self._json(502, {"error": str(exc)})
            return

        self._json(404, {"error": "VM or action is not allowlisted."})

    def log_message(self, fmt: str, *args: Any) -> None:
        print(f"[{self.log_date_time_string()}] {self.client_address[0]} - {fmt % args}", flush=True)


if __name__ == "__main__":
    _validate_config()
    print(
        f"Proxmox lab agent (least-privilege PVEAPIToken) listening on {LISTEN}:{PORT}; "
        f"node={NODE}; storage={STORAGE_POOL}; api={PVE_API_URL}; "
        f"power_controls={'ENABLED' if POWER_CONTROLS_ENABLED else 'DISABLED (acceptance mode)'}; "
        f"allowlisted VMs={','.join(sorted(ALLOWED_VMIDS))}; "
        f"allowed clients={','.join(sorted(ALLOWED_CLIENTS))}",
        flush=True,
    )
    ReusableThreadingHTTPServer((LISTEN, PORT), Handler).serve_forever()
