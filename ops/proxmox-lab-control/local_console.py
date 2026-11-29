#!/usr/bin/env python3
"""Optional Python fallback for the laptop lab console (Node.js local_console.mjs is primary).

Binds strictly to a Tailscale (100.64.0.0/10) or loopback address, requires HTTP Basic
authentication (default user 'admin', random one-run password printed once if unset),
and proxies ONLY allowlisted VM inventory, start, and graceful-shutdown calls to the
upstream Proxmox agent (100.118.161.17:8790).
"""

from __future__ import annotations

import base64
import hmac
import ipaddress
import json
import os
import re
import secrets
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse


PVE_AGENT_URL = os.environ.get("PVE_LAB_AGENT_URL", "http://100.118.161.17:8790").rstrip("/")
PVE_AGENT_TOKEN = os.environ.get("PVE_LAB_AGENT_TOKEN", "")
HOST = os.environ.get("LAB_CONSOLE_HOST", "100.67.217.64").strip()
PORT = int(os.environ.get("LAB_CONSOLE_PORT", "8787"))
CONSOLE_USER = os.environ.get("LAB_CONSOLE_USER", "admin").strip()
PASSWORD_PROVIDED = bool(os.environ.get("LAB_CONSOLE_PASSWORD"))
CONSOLE_PASSWORD = os.environ.get("LAB_CONSOLE_PASSWORD") or secrets.token_urlsafe(24)
ALLOWED_VMIDS = {
    v.strip()
    for v in os.environ.get("PVE_LAB_VMIDS", "102,103,104").split(",")
    if v.strip()
}

TAILSCALE_CGNAT = ipaddress.ip_network("100.64.0.0/10")


def _is_tailscale_or_loopback(addr_str: str) -> bool:
    if addr_str.startswith("::ffff:"):
        addr_str = addr_str[7:]
    if addr_str == "localhost":
        return True
    try:
        ip = ipaddress.ip_address(addr_str)
    except ValueError:
        return False
    if ip.is_loopback:
        return True
    return isinstance(ip, ipaddress.IPv4Address) and ip in TAILSCALE_CGNAT


def _validate_config() -> None:
    if not _is_tailscale_or_loopback(HOST):
        raise SystemExit(
            f"LAB_CONSOLE_HOST ({HOST!r}) must be a Tailscale IP (100.64.0.0/10) or loopback."
        )
    upstream_host = urlparse(PVE_AGENT_URL).hostname or ""
    if not _is_tailscale_or_loopback(upstream_host):
        raise SystemExit(
            f"PVE_LAB_AGENT_URL ({PVE_AGENT_URL!r}) must target a Tailscale IP or loopback."
        )
    if not CONSOLE_USER or len(CONSOLE_PASSWORD) < 16:
        raise SystemExit("LAB_CONSOLE_USER must be non-empty and LAB_CONSOLE_PASSWORD must be 16+ chars.")
    if not ALLOWED_VMIDS or not all(re.fullmatch(r"\d+", v) for v in ALLOWED_VMIDS):
        raise SystemExit("PVE_LAB_VMIDS must be a comma-separated list of numeric VMIDs.")


PAGE = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CyberBodha Lab Console (Python Fallback)</title>
<style>
:root{{color-scheme:dark;font:15px system-ui;background:#0b1220;color:#e5edf8}}body{{margin:0}}main{{max-width:1050px;margin:36px auto;padding:0 20px}}h1{{margin-bottom:4px}}.sub{{color:#91a4bd;margin-top:0}}.bar,.card{{background:#121e30;border:1px solid #26364d;border-radius:12px;padding:16px;margin:16px 0}}.bar{{display:flex;justify-content:space-between;align-items:center;gap:12px}}.cards{{display:grid;grid-template-columns:repeat(auto-fit,minmax(275px,1fr));gap:14px}}.card h2{{font-size:18px;margin:0 0 10px}}.muted{{color:#9db0c8}}.status{{font-weight:700}}.running{{color:#6ee7b7}}.stopped{{color:#fbbf24}}button{{border:0;border-radius:8px;padding:9px 13px;background:#2563eb;color:white;font-weight:650;cursor:pointer;margin:3px}}button.secondary{{background:#334155}}button:disabled{{opacity:.45;cursor:wait}}pre{{white-space:pre-wrap;overflow-wrap:anywhere;background:#0b1220;padding:10px;border-radius:8px;font-size:12px;color:#9fb2ca}}.warn{{color:#fbbf24}}#message{{min-height:22px;color:#93c5fd}}small{{color:#91a4bd}}
</style></head><body><main>
<h1>CyberBodha Lab Console (Admin Fallback)</h1><p class="sub">Tailscale {HOST}:{PORT} · Upstream Proxmox agent {PVE_AGENT_URL} · Proxmox access stays server-side</p>
<div class="bar"><div><strong id="node">Connecting…</strong><div id="host" class="muted"></div></div><button id="refresh" class="secondary" onclick="load()">Refresh</button></div>
<p id="message" role="status"></p><div id="vms" class="cards"></div>
<p class="warn"><strong>Lab safety:</strong> Allowlisted VMs only ({','.join(sorted(ALLOWED_VMIDS))}). Shutdown is graceful. Use local_console.mjs for the full CyberBodha Portal + Learner Session integration. Live noVNC is not embedded.</p>
<small>Restricted to Tailscale (100.64.0.0/10) and authenticated admin users. Do not port-forward publicly.</small>
</main><script>
const el=id=>document.getElementById(id);const esc=s=>String(s??'—').replace(/[&<>"']/g,c=>({{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}}[c]));
async function api(path,method='GET'){{const r=await fetch(path,{{method,headers:{{'X-Requested-With':'CyberBodha-Portal'}}}});const d=await r.json();if(!r.ok)throw Error(d.error||('Request failed ('+r.status+')'));return d}}
async function act(id,action){{if(action==='shutdown'&&!confirm('Request graceful shutdown of VM '+id+'?'))return;el('message').textContent='Sending '+action+' request for VM '+id+'…';try{{await api('/api/vms/'+id+'/'+action,'POST');el('message').textContent='Request accepted by Proxmox. Refreshing status…';setTimeout(load,1400)}}catch(e){{el('message').textContent=e.message}}}}
async function load(){{el('refresh').disabled=true;try{{const d=await api('/api/inventory');el('node').textContent='Proxmox node: '+d.node;const mem=d.memory_total_bytes?((d.memory_used_bytes/1073741824).toFixed(1)+' / '+(d.memory_total_bytes/1073741824).toFixed(1)+' GiB RAM used'):'';el('host').textContent=(d.cpu_model||'CPU details unavailable')+' · '+(d.cpu_cores??'?')+' cores · '+mem;el('vms').innerHTML=(d.vms||[]).map(v=>'<article class="card"><h2>'+esc(v.name)+' <span class="muted">(VM '+v.vmid+')</span></h2><div class="status '+(v.status==='running'?'running':'stopped')+'">'+esc(v.status)+'</div><p class="muted">'+esc(v.cpu_cores)+' vCPU · '+esc(v.memory_mb)+' MB RAM · '+Object.keys(v.disk_config||{{}}).length+' disk(s) · '+Object.keys(v.network_config||{{}}).length+' NIC(s)</p><details><summary>Network and disk mapping</summary><pre>'+esc(JSON.stringify({{disks:v.disk_config,networks:v.network_config}},null,2))+'</pre></details><div style="margin-top:12px"><button data-vm-id="'+v.vmid+'" data-action="start" '+(v.status==='running'?'disabled':'')+'>Start VM</button><button class="secondary" data-vm-id="'+v.vmid+'" data-action="shutdown" '+(v.status!=='running'?'disabled':'')+'>Graceful shutdown</button></div></article>').join('')||'<div class="card">No allowlisted VMs returned.</div>';el('vms').querySelectorAll('button[data-action]').forEach(b=>b.addEventListener('click',()=>act(Number(b.dataset.vmId),b.dataset.action)));el('message').textContent='Inventory updated '+new Date().toLocaleTimeString()}}catch(e){{el('node').textContent='Agent unavailable';el('host').textContent='Check Tailscale and the local console settings.';el('vms').innerHTML='<div class="card">'+esc(e.message)+'</div>';el('message').textContent='Could not load Proxmox inventory.'}}finally{{el('refresh').disabled=false}}}}
load();setInterval(load,15000);
</script></body></html>"""


def call_agent(path: str, method: str = "GET") -> tuple[int, bytes]:
    if not PVE_AGENT_TOKEN:
        return 500, json.dumps({"error": "PVE_LAB_AGENT_TOKEN is not configured."}).encode()
    request = urllib.request.Request(
        f"{PVE_AGENT_URL}{path}",
        method=method,
        headers={"Authorization": f"Bearer {PVE_AGENT_TOKEN}", "Accept": "application/json"},
    )
    try:
        with urllib.request.urlopen(request, timeout=35) as response:
            return response.status, response.read()
    except urllib.error.HTTPError as exc:
        return exc.code, exc.read()
    except (urllib.error.URLError, TimeoutError) as exc:
        return 502, json.dumps({"error": f"Cannot reach Proxmox lab agent: {exc}"}).encode()


class ReusableThreadingHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True


class Handler(BaseHTTPRequestHandler):
    server_version = "CyberBodhaLabConsole/0.2"

    def _is_allowed_request(self) -> bool:
        if not _is_tailscale_or_loopback(self.client_address[0]):
            return False
        allowed_hosts = {f"{HOST}:{PORT}", f"127.0.0.1:{PORT}", f"localhost:{PORT}"}
        if self.headers.get("Host", "") not in allowed_hosts:
            return False
        origin = self.headers.get("Origin")
        return origin is None or origin in {
            f"http://{HOST}:{PORT}",
            f"http://127.0.0.1:{PORT}",
            f"http://localhost:{PORT}",
        }

    def _authenticated(self) -> bool:
        value = self.headers.get("Authorization", "")
        if not value.startswith("Basic "):
            return False
        try:
            decoded = base64.b64decode(value[6:]).decode("utf-8")
        except Exception:
            return False
        if ":" not in decoded:
            return False
        user, pwd = decoded.split(":", 1)
        return hmac.compare_digest(user.encode(), CONSOLE_USER.encode()) and hmac.compare_digest(
            pwd.encode(), CONSOLE_PASSWORD.encode()
        )

    def _unauthorized(self) -> None:
        body = b'{"error":"Authentication required."}'
        self.send_response(401)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("WWW-Authenticate", 'Basic realm="CyberBodha Lab Console", charset="UTF-8"')
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(body)

    def _send(self, status: int, body: bytes, content_type: str = "application/json; charset=utf-8") -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'",
        )
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:  # noqa: N802
        if not self._is_allowed_request():
            self._send(403, b'{"error":"Requests must come from Tailscale or local loopback origin."}')
            return
        if not self._authenticated():
            self._unauthorized()
            return
        path = urlparse(self.path).path
        if path == "/":
            self._send(200, PAGE.encode("utf-8"), "text/html; charset=utf-8")
        elif path == "/api/health":
            status, body = call_agent("/api/health")
            self._send(status, body)
        elif path == "/api/inventory":
            status, body = call_agent("/api/inventory")
            self._send(status, body)
        else:
            self._send(404, b'{"error":"Not found"}')

    def do_POST(self) -> None:  # noqa: N802
        if not self._is_allowed_request():
            self._send(403, b'{"error":"Requests must come from Tailscale or local loopback origin."}')
            return
        if not self._authenticated():
            self._unauthorized()
            return
        path = urlparse(self.path).path
        match = re.fullmatch(r"/api/vms/(\d+)/(start|shutdown)", path)
        if match and match.group(1) in ALLOWED_VMIDS:
            status, body = call_agent(path, "POST")
            self._send(status, body)
            return
        self._send(404, b'{"error":"VM or action is not allowlisted."}')

    def log_message(self, fmt: str, *args: object) -> None:
        print(f"[{self.log_date_time_string()}] {self.client_address[0]} - {fmt % args}", flush=True)


if __name__ == "__main__":
    _validate_config()
    print(f"CyberBodha lab console (Python fallback): http://{HOST}:{PORT} -> {PVE_AGENT_URL}", flush=True)
    if not PASSWORD_PROVIDED:
        print(f"Console login (generated once): {CONSOLE_USER} / {CONSOLE_PASSWORD}", flush=True)
    ReusableThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
