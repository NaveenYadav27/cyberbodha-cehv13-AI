<#
.SYNOPSIS
  Safe Read-Only Infrastructure Acceptance Check for CyberBodha Live Labs (VM 103 First).

.DESCRIPTION
  Runs strictly read-only verification against your running laptop lab-control server
  (default http://100.67.217.64:8787) while Acceptance Mode is active
  (LAB_ENABLE_POWER_CONTROLS=0, LAB_ENABLE_AUTO_SHUTDOWN=0).

  NEVER starts, stops, or modifies any real Proxmox VM.
#>
param(
  [string]$ConsoleUrl = 'http://100.67.217.64:8787',
  [string]$AdminUser = 'admin',
  [int]$TargetVmid = 103
)

$ErrorActionPreference = 'Stop'
$base = $ConsoleUrl.TrimEnd('/')
$hdrs = @{ 'X-Requested-With' = 'CyberBodha-Portal' }

Write-Host "`n=== CyberBodha Real-Host Acceptance Check (Read-Only / VM $TargetVmid) ===" -ForegroundColor Cyan
Write-Host "Target Laptop Server: $base`n"

# 1. Check /api/auth/me (unauthenticated)
Write-Host "[1/6] Checking /api/auth/me and Acceptance Mode safety switches..." -ForegroundColor Yellow
$me = Invoke-RestMethod -Uri "$base/api/auth/me" -Method Get -Headers $hdrs
if (-not $me.serverOnline) { throw "Laptop server did not report serverOnline=true." }
Write-Host ("  OK: Server online | Node={0} | Storage={1} | PowerControls={2} | AutoShutdown={3} | HashChain={4}" -f `
  $me.network.proxmoxNode, $me.network.storagePool, $me.capabilities.powerControlsEnabled, `
  $me.capabilities.autoShutdownEnabled, $me.capabilities.auditHashChained) -ForegroundColor Green

if ($me.capabilities.powerControlsEnabled -or $me.capabilities.autoShutdownEnabled) {
  Write-Warning "Power controls or auto-shutdown are ENABLED. For initial VM $TargetVmid acceptance, keep LAB_ENABLE_POWER_CONTROLS=0 and LAB_ENABLE_AUTO_SHUTDOWN=0."
}

# 2. Authenticate as Admin (password read securely without echoing)
Write-Host "`n[2/6] Authenticating as Admin ($AdminUser)..." -ForegroundColor Yellow
$secPwd = Read-Host "Enter laptop console password for '$AdminUser'" -AsSecureString
$bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secPwd)
try {
  $plainPwd = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
} finally {
  [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
}

$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$loginBody = @{ username = $AdminUser; password = $plainPwd } | ConvertTo-Json
$null = Invoke-RestMethod -Uri "$base/api/auth/login" -Method Post -Headers $hdrs `
  -ContentType 'application/json' -Body $loginBody -WebSession $session
$plainPwd = $null
Write-Host "  OK: Admin HttpOnly session established." -ForegroundColor Green

# 3. Verify Proxmox agent health
Write-Host "`n[3/6] Checking upstream Proxmox agent health (/api/lab/health)..." -ForegroundColor Yellow
$health = Invoke-RestMethod -Uri "$base/api/lab/health" -Method Get -Headers $hdrs -WebSession $session
Write-Host ("  OK: Agent ok={0} | node={1} | auth_mode={2} | power_controls={3} | vnc_proxy={4}" -f `
  $health.ok, $health.node, $health.auth_mode, $health.power_controls_enabled, $health.vnc_proxy_enabled) -ForegroundColor Green

# 4. Verify allowlisted inventory ONLY (102, 103, 104) & lab-lvm
Write-Host "`n[4/6] Checking allowlisted inventory (/api/lab/inventory)..." -ForegroundColor Yellow
$inv = Invoke-RestMethod -Uri "$base/api/lab/inventory" -Method Get -Headers $hdrs -WebSession $session
$vmIds = @($inv.vms | ForEach-Object { $_.vmid })
Write-Host ("  OK: Node={0} | Storage={1} (active={2}) | Returned VMIDs: {3}" -f `
  $inv.node, $inv.storage_pool.name, $inv.storage_pool.active, ($vmIds -join ', ')) -ForegroundColor Green
$inv.vms | ForEach-Object {
  Write-Host ("    - VM {0} ({1}): status={2}, vCPU={3}, RAM={4}MB, pool={5}" -f `
    $_.vmid, $_.name, $_.status, $_.cpu_cores, $_.memory_mb, $_.storage_pool)
}
if ($vmIds -notcontains $TargetVmid) {
  Write-Warning "Target VM $TargetVmid was not returned in inventory! Verify Proxmox ACLs on /vms/$TargetVmid."
}

# 5. Verify power controls are fail-closed (403) during Acceptance Mode
Write-Host "`n[5/6] Verifying VM power controls fail closed (403) in Acceptance Mode..." -ForegroundColor Yellow
if (-not $me.capabilities.powerControlsEnabled) {
  try {
    $null = Invoke-RestMethod -Uri "$base/api/lab/vms/$TargetVmid/shutdown" -Method Post -Headers $hdrs -WebSession $session
    throw "UNEXPECTED: Shutdown succeeded while powerControlsEnabled=false!"
  } catch {
    $code = $_.Exception.Response.StatusCode.value__
    if ($code -eq 403) {
      Write-Host "  OK: POST /api/lab/vms/$TargetVmid/shutdown returned HTTP 403 (fail-closed verified)." -ForegroundColor Green
    } else {
      throw "Expected HTTP 403 in Acceptance Mode, got HTTP $code"
    }
  }
} else {
  Write-Host "  SKIPPED: Power controls are explicitly enabled; not invoking shutdown." -ForegroundColor DarkYellow
}

# 6. Verify SHA-256 hash-chained audit log integrity
Write-Host "`n[6/6] Verifying SHA-256 audit log hash chain (/api/lab/audit/verify)..." -ForegroundColor Yellow
$chain = Invoke-RestMethod -Uri "$base/api/lab/audit/verify" -Method Get -Headers $hdrs -WebSession $session
if (-not $chain.valid) {
  throw "AUDIT CHAIN TAMPER DETECTED at seq $($chain.brokenAtSeq): $($chain.reason)"
}
Write-Host ("  OK: Audit chain INTACT ({0} entries, tail={1}...)" -f `
  $chain.totalEntries, $chain.tailHash.Substring(0, [Math]::Min(16, $chain.tailHash.Length))) -ForegroundColor Green

# Clean logout
$null = Invoke-RestMethod -Uri "$base/api/auth/logout" -Method Post -Headers $hdrs -WebSession $session

Write-Host "`n=== Next Manual Acceptance Steps for VM $TargetVmid (No External Students Yet) ===" -ForegroundColor Cyan
Write-Host "  Step A (Console): Open $base -> Live Lab Launch -> Sign in as Admin -> Issue a 15-min test learner session for VM $TargetVmid (auto-shutdown OFF)."
Write-Host "  Step B (Learner): Open an InPrivate browser window -> Sign in with the test Learner ID + one-time code -> Confirm ONLY VM $TargetVmid is shown -> Click 'Launch Live noVNC Console' -> Test screen + keyboard."
Write-Host "  Step C (Revoke) : In the Admin window, click 'Revoke & Disconnect' while the console is live -> Confirm the learner console disconnects immediately and refresh returns 401."
Write-Host "  Step D (Audit)  : Run 'node .\ops\proxmox-lab-control\verify_audit_chain.mjs' and verify all events + SHA-256 chain intact."
Write-Host "  Step E (Enable) : Only after Steps A-D pass and VLAN isolation is confirmed, set LAB_ENABLE_POWER_CONTROLS=1 / PVE_ENABLE_POWER_CONTROLS=1.`n"
