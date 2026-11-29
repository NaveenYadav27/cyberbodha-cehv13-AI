# CyberBodha Proxmox Live Lab Control (Least-Privilege API + Authenticated noVNC)

This package connects the **CyberBodha CEH v13 AI Academy** portal to your private Proxmox lab host over **Tailscale** with:
- **Zero root `pvesh`:** `proxmox_agent.py` runs as an unprivileged Linux user (`cyberbodha-agent`) and authenticates locally to Proxmox VE HTTPS API (`127.0.0.1:8006`) using a least-privilege `PVEAPIToken` scoped strictly to VMIDs `102, 103, 104`, `lab-lvm`, and `proxmox2`.
- **Authenticated Embedded noVNC WebSocket Proxy:** Same-origin `ws://` / `wss://` proxy (`/api/lab/vms/:vmid/console-ws`) with single-use grants, server-side RBAC (students can connect **only** to their assigned VM), and immediate live socket termination on revoke or expiry.
- **Persistent Learner Sessions & Append-Only Audit Logs:** Saved under `ops/proxmox-lab-control/data/` (gitignored, hashed access codes only, JSONL audit trail).
- **HTTPS via Tailscale Serve:** Automatic `; Secure` session cookies when fronted by `tailscale serve`.
- **No Destructive Endpoints:** Exposes ONLY `inventory`, `start`, graceful ACPI `shutdown`, and allowlisted VM noVNC proxy (zero clone, delete, snapshot rollback, shell, or arbitrary command endpoints).

---

## Architecture & Network Topology

| Role | Host | Tailscale Address | Purpose |
| :--- | :--- | :--- | :--- |
| **Lab-Control Server + Portal Host** | Windows Laptop | `100.67.217.64:8787` (or `https://<laptop>.<tailnet>.ts.net` via Tailscale Serve) | Runs `local_console.mjs`, serves built CyberBodha React Portal (`dist/`) on same origin, handles Admin & Scoped Learner sessions (`HttpOnly; SameSite=Strict` cookies), persists assignments & audit logs, and proxies allowlisted REST + noVNC WebSocket traffic. |
| **VM Host Only** | Proxmox (`proxmox2`) | `100.118.161.17:8790` | Runs unprivileged `proxmox_agent.py` bound strictly to `100.118.161.17:8790`, accepting connections ONLY from `100.67.217.64`. Talks locally to `https://127.0.0.1:8006` using `PVEAPIToken`. Port `8006` stays closed to students and the tailnet. |
| **Allowlisted Lab VMs** | `proxmox2` / `lab-lvm` | VMIDs `102`, `103`, `104` | `102 (splunk-siem)`, `103 (cdop-core)`, `104 (win-srv-22k)` on `lab-lvm`. |

> **Deployment Boundary:** A static Netlify site cannot host the Proxmox WebSocket/API proxy. Run live labs via your Tailscale-connected laptop server while keeping public preview and production Netlify deployments untouched. All 9 simulated labs remain preserved everywhere.

---

## Step 1 — Generate the Shared Laptop ↔ Agent Token (48+ Chars)

```powershell
node -e "console.log(require('node:crypto').randomBytes(36).toString('base64url'))"
```

Keep this secret in a password manager. Never commit it or place it in frontend code/browser storage.

---

## Step 2 — Create Least-Privilege Proxmox Role & API Token on `proxmox2`

> Run these commands on `proxmox2` as `root` once to replace root `pvesh` with least-privilege permissions.

```bash
# 1. Create a minimal custom role with ONLY read, power, and VNC console privileges
#    (NO VM.Allocate, VM.Config.*, VM.Snapshot, VM.Clone, Sys.Console, Sys.Modify)
pveum role add CyberBodhaLabRunner -privs "VM.Audit VM.PowerMgmt VM.Console Sys.Audit Datastore.Audit"

# 2. Create a dedicated non-PAM Proxmox user & privilege-separated API token
pveum user add cyberbodha-lab@pve --comment "CyberBodha Least-Privilege Lab Agent"
pveum user token add cyberbodha-lab@pve lab-agent --privsep 1
# >>> COPY the printed token value (UUID) immediately into your password manager! <<<

# 3. Grant the role strictly to allowlisted VMs (102, 103, 104), node proxmox2, and storage lab-lvm
for PATH_TARGET in /vms/102 /vms/103 /vms/104 /nodes/proxmox2 /storage/lab-lvm; do
  pveum aclmod "$PATH_TARGET" -user cyberbodha-lab@pve -role CyberBodhaLabRunner
  pveum aclmod "$PATH_TARGET" -token 'cyberbodha-lab@pve!lab-agent' -role CyberBodhaLabRunner
done

# 4. Verify effective ACLs
pveum acl list | grep cyberbodha-lab
```

---

## Step 3 — Deploy Unprivileged `proxmox_agent.py` on `proxmox2` (`100.118.161.17`)

```bash
# 1. Create unprivileged service account & directories
useradd --system --no-create-home --shell /usr/sbin/nologin cyberbodha-agent
mkdir -p /opt/cyberbodha-lab-agent /etc/cyberbodha-lab-agent

# 2. Copy ops/proxmox-lab-control/proxmox_agent.py to /opt/cyberbodha-lab-agent/proxmox_agent.py
chmod 0755 /opt/cyberbodha-lab-agent/proxmox_agent.py
python3 -m py_compile /opt/cyberbodha-lab-agent/proxmox_agent.py

# 3. Copy Proxmox root CA so the unprivileged agent can verify https://127.0.0.1:8006 TLS
cp /etc/pve/pve-root-ca.pem /etc/cyberbodha-lab-agent/pve-root-ca.pem
chown root:cyberbodha-agent /etc/cyberbodha-lab-agent/pve-root-ca.pem
chmod 0640 /etc/cyberbodha-lab-agent/pve-root-ca.pem

# 4. Create environment file (strictly readable only by root + cyberbodha-agent)
cat <<'EOF' > /etc/cyberbodha-lab-agent/agent.env
PVE_NODE=proxmox2
PVE_LAB_LISTEN=100.118.161.17
PVE_LAB_PORT=8790
PVE_LAB_STORAGE=lab-lvm
PVE_LAB_VMIDS=102,103,104
PVE_ALLOWED_CLIENTS=100.67.217.64,127.0.0.1
PVE_API_URL=https://127.0.0.1:8006
PVE_TLS_CA_FILE=/etc/cyberbodha-lab-agent/pve-root-ca.pem
PVE_API_TOKEN_ID=cyberbodha-lab@pve!lab-agent
PVE_API_TOKEN_SECRET=REPLACE_WITH_PVE_TOKEN_UUID
PVE_LAB_AGENT_TOKEN=REPLACE_WITH_SHARED_48_CHAR_SECRET
# Acceptance-mode safety switch: keep 0 during initial VM 103 read-only + console verification.
# Flip to 1 ONLY after API permissions, console, and VLAN isolation are verified.
PVE_ENABLE_POWER_CONTROLS=0
EOF
chown root:cyberbodha-agent /etc/cyberbodha-lab-agent/agent.env
chmod 0640 /etc/cyberbodha-lab-agent/agent.env

# 5. Install hardened UNPRIVILEGED systemd service (no root!)
cat <<'EOF' > /etc/systemd/system/cyberbodha-lab-agent.service
[Unit]
Description=CyberBodha Least-Privilege Proxmox Lab Agent
After=network-online.target tailscaled.service pveproxy.service
Wants=network-online.target

[Service]
Type=simple
User=cyberbodha-agent
Group=cyberbodha-agent
EnvironmentFile=/etc/cyberbodha-lab-agent/agent.env
ExecStart=/usr/bin/python3 /opt/cyberbodha-lab-agent/proxmox_agent.py
Restart=on-failure
RestartSec=3
NoNewPrivileges=true
PrivateTmp=true
ProtectHome=true
ProtectSystem=strict
ReadOnlyPaths=/opt/cyberbodha-lab-agent /etc/cyberbodha-lab-agent
CapabilityBoundingSet=
RestrictAddressFamilies=AF_INET AF_INET6

[Install]
WantedBy=multi-user.target
EOF

# 6. Enable & verify health (no VMs are started or stopped)
systemctl daemon-reload
systemctl enable --now cyberbodha-lab-agent
systemctl status cyberbodha-lab-agent --no-pager
```

---

## Step 4 — Start the Laptop Lab-Control Server (Windows PowerShell — `100.67.217.64`)

1. Build the portal and start `local_console.mjs`:
```powershell
cd C:\Users\navee\Downloads\CEHv13\cyberbodha-cehv13-m02
npm run build

$env:LAB_CONSOLE_HOST    = '100.67.217.64'
$env:LAB_CONSOLE_PORT    = '8787'
$env:PVE_LAB_AGENT_URL   = 'http://100.118.161.17:8790'
$env:PVE_NODE            = 'proxmox2'
$env:PVE_LAB_STORAGE     = 'lab-lvm'
$env:PVE_LAB_VMIDS       = '102,103,104'
$env:PVE_LAB_AGENT_TOKEN = 'REPLACE_WITH_SAME_SHARED_48_CHAR_SECRET'
# Acceptance-mode safety switches (DEFAULT = 0 / DISABLED for safe VM 103 acceptance):
# Flip to '1' ONLY after real-host API, noVNC console, revocation, and VLAN tests pass.
$env:LAB_ENABLE_POWER_CONTROLS = '0'
$env:LAB_ENABLE_AUTO_SHUTDOWN  = '0'
# Optional: forward every audit event immediately off-process to an immutable Tailscale syslog host
# (e.g., Splunk / rsyslog collector that the laptop service cannot modify):
# $env:LAB_AUDIT_SYSLOG_HOST = '100.x.y.z'
# $env:LAB_AUDIT_SYSLOG_PORT = '514'
# Optional (defaults to 'admin' + random one-run password printed once at startup):
# $env:LAB_CONSOLE_USER     = 'admin'
# $env:LAB_CONSOLE_PASSWORD = 'YOUR_16_PLUS_CHAR_ADMIN_PASSWORD'
# Optional: custom directory for persistent sessions & audit logs (default: ops/proxmox-lab-control/data)
# $env:LAB_DATA_DIR         = 'C:\CyberBodhaData\lab-control'

node .\ops\proxmox-lab-control\local_console.mjs
```

2. **Enable HTTPS & `Secure` Cookies via Tailscale Serve (Strongly Recommended):**
```powershell
# Serves https://<your-laptop>.<your-tailnet>.ts.net strictly inside your private Tailnet
# (NEVER use `tailscale funnel`, which exposes services publicly!)
tailscale serve --bg http://100.67.217.64:8787
tailscale serve status
```
Because `local_console.mjs` defaults to `LAB_COOKIE_SECURE=auto` and trusts Tailscale Serve's `X-Forwarded-Proto: https` + `*.ts.net` MagicDNS host, opening `https://<your-laptop>.<your-tailnet>.ts.net` automatically upgrades session cookies to `HttpOnly; SameSite=Strict; Secure` and uses `wss://` for noVNC!

3. **Windows Firewall (Restrict Port `8787` to Tailscale Only — Elevated PowerShell):**
```powershell
New-NetFirewallRule `
  -DisplayName "CyberBodha Laptop Lab Console (Tailscale Only)" `
  -Direction Inbound `
  -Action Allow `
  -Protocol TCP `
  -LocalAddress 100.67.217.64 `
  -LocalPort 8787 `
  -RemoteAddress 100.64.0.0/10
```

---

## Step 5 — Tailscale ACLs & Proxmox Network Isolation

1. **Tailscale ACLs:** Allow ONLY `100.67.217.64/32` to reach `100.118.161.17:8790`, keep `100.118.161.17:8006` restricted strictly to admin management (never students), and allow approved admins/students to reach `100.67.217.64:443` (Tailscale Serve) or `8787`:
```jsonc
{
  "acls": [
    {
      "action": "accept",
      "src": ["100.67.217.64/32"],
      "dst": ["100.118.161.17:8790"]
    },
    {
      "action": "accept",
      "src": ["group:cyberbodha-admins", "group:cyberbodha-students"],
      "dst": ["100.67.217.64:443", "100.67.217.64:8787"]
    }
  ]
}
```

2. **Proxmox Target Lab VLAN / Bridge Isolation:** Attach VMs `102`, `103`, and `104` to a dedicated internal Proxmox bridge (e.g. `vmbr1` with no default route to your home LAN) and enable Proxmox Firewall rules dropping egress from the lab subnet to RFC1918 LAN ranges and Tailscale `100.64.0.0/10`.

---

## Operational Files & Tamper-Resistant Audit Protection

- `ops/proxmox-lab-control/data/learner-sessions.json` — Persisted learner VM assignments (`accessCodeHash` SHA-256 only; never plaintext access codes or admin passwords).
- `ops/proxmox-lab-control/data/audit.jsonl` — SHA-256 hash-chained (`seq`, `prevHash`, `entryHash`) JSONL security audit trail covering logins, VM actions, session creation/revocation/expiry, live noVNC console connect/disconnect/forced-termination, and expiry policy events.

### Protecting Audit Logs Against Modification by the Lab-Control Service
Application-level append-only hash chaining detects tampering (`node .\ops\proxmox-lab-control\verify_audit_chain.mjs`), **but true tamper resistance requires preventing the lab-control service itself from rewriting historical entries**:
1. **Off-Host Forwarding (Recommended):** Set `LAB_AUDIT_SYSLOG_HOST` (Tailscale IP of a separate log collector / SIEM where the laptop service has no write/delete shell access) so every audit event is shipped immediately out-of-process via RFC 5424 syslog.
2. **Windows NTFS Append-Only ACL (Local Hardening):** Run `local_console.mjs` under a dedicated standard Windows user account and grant that account **Create Files / Append Data (`AD`)** ONLY on `audit.jsonl` while denying **Write Data (`WD`)** and **Delete (`D`)** (administrators retain full read/verify access).

---

## Step 6 — Safe 6-Step Real-Host Acceptance Test (VM 103 First)

Run the read-only PowerShell acceptance script while `LAB_ENABLE_POWER_CONTROLS=0` and `PVE_ENABLE_POWER_CONTROLS=0` (zero real VMs started/stopped):

```powershell
.\ops\proxmox-lab-control\verify_vm103_acceptance.ps1 -ConsoleUrl 'http://100.67.217.64:8787' -TargetVmid 103
node .\ops\proxmox-lab-control\verify_audit_chain.mjs
```

