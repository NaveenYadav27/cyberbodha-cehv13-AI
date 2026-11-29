#!/usr/bin/env node
// CyberBodha Laptop Lab-Control Server (Node.js 18+; zero external npm dependencies).
// Runs on the laptop (default 100.67.217.64:8787 on Tailscale) and proxies allowlisted
// VM inventory, start, graceful-shutdown, and authenticated noVNC WebSocket console
// connections to the upstream least-privilege Proxmox agent (default http://100.118.161.17:8790).
//
// Security boundaries:
//   - Proxmox API token & PVE_LAB_AGENT_TOKEN stay strictly on the server side.
//   - Binds ONLY to a Tailscale (100.64.0.0/10) or loopback IP; rejects non-Tailscale clients.
//   - Supports HTTPS via Tailscale Serve (`X-Forwarded-Proto: https` -> automatic `Secure` cookies).
//   - Requires authentication (Admin or Admin-issued Scoped Learner Session) via HttpOnly
//     SameSite=Strict session cookies (or HTTP Basic Auth for standalone /console).
//   - Persists learner sessions (hashed access codes only) & append-only JSONL audit logs
//     under LAB_DATA_DIR (default ops/proxmox-lab-control/data/, gitignored).
//   - Immediately terminates live noVNC WebSockets on Admin revocation, logout, or session expiry,
//     with optional controlled graceful ACPI shutdown on expiry.
//   - Exposes ONLY inventory, start, graceful shutdown, and allowlisted VM console proxy.
//   - NO clone, delete, snapshot rollback, shell, or arbitrary command endpoints.

import { createServer } from 'node:http';
import { createSocket } from 'node:dgram';
import { createConnection } from 'node:net';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = resolve(fileURLToPath(new URL('.', import.meta.url)));

const agentUrl = (process.env.PVE_LAB_AGENT_URL || 'http://100.118.161.17:8790').replace(/\/$/, '');
const agentToken = process.env.PVE_LAB_AGENT_TOKEN || '';
const host = (process.env.LAB_CONSOLE_HOST || '100.67.217.64').trim();
const port = Number(process.env.LAB_CONSOLE_PORT || '8787');
const consoleUser = (process.env.LAB_CONSOLE_USER || 'admin').trim();
const passwordProvided = Boolean(process.env.LAB_CONSOLE_PASSWORD);
const consolePassword = process.env.LAB_CONSOLE_PASSWORD || randomBytes(24).toString('base64url');
const expectedNode = (process.env.PVE_NODE || 'proxmox2').trim();
const expectedStorage = (process.env.PVE_LAB_STORAGE || 'lab-lvm').trim();
const cookieSecureMode = (process.env.LAB_COOKIE_SECURE || 'auto').trim().toLowerCase(); // auto | true | false
const trustTailscaleProxy = process.env.LAB_TRUST_PROXY !== '0';
const powerControlsEnabled = process.env.LAB_ENABLE_POWER_CONTROLS === '1';
const autoShutdownEnabled = process.env.LAB_ENABLE_AUTO_SHUTDOWN === '1';
const auditSyslogHost = (process.env.LAB_AUDIT_SYSLOG_HOST || '').trim();
const auditSyslogPort = Number(process.env.LAB_AUDIT_SYSLOG_PORT || '514');
const reaperIntervalMs = Math.max(1000, Number(process.env.LAB_REAPER_INTERVAL_MS || '15000'));

const allowedVmids = new Set(
  (process.env.PVE_LAB_VMIDS || '102,103,104')
    .split(',')
    .map((v) => v.trim())
    .filter((v) => /^\d+$/.test(v))
);

const portalDistDir = resolve(
  process.env.LAB_PORTAL_DIST || join(__dirname, '..', '..', 'dist')
);
const hasPortalDist = existsSync(join(portalDistDir, 'index.html'));

const dataDir = resolve(process.env.LAB_DATA_DIR || join(__dirname, 'data'));
const sessionsFilePath = join(dataDir, 'learner-sessions.json');
const auditLogPath = join(dataDir, 'audit.jsonl');

const ALLOWLISTED_VM_CATALOG = [
  { vmid: 102, expectedName: 'splunk-siem', role: 'SIEM / Log Analysis Lab Host', storagePool: expectedStorage },
  { vmid: 103, expectedName: 'cdop-core', role: 'Core Operations & Defense Target', storagePool: expectedStorage },
  { vmid: 104, expectedName: 'win-srv-22k', role: 'Windows Server 2022 Lab Target', storagePool: expectedStorage },
].filter((item) => allowedVmids.has(String(item.vmid)));

const SESSION_COOKIE_NAME = 'cb_lab_session';
const ADMIN_SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const CONSOLE_GRANT_TTL_MS = 60 * 1000;
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;
const RATE_LIMIT_MAX_FAILURES = 10;
const MAX_JSON_BODY_BYTES = 16 * 1024;

// Server-side stores
const activeSessions = new Map(); // sessionToken -> { role, user, learnerId?, learnerName?, assignedVmid?, assignmentId?, expiresAt }
const learnerAssignments = new Map(); // assignmentId -> { id, learnerId, learnerName, assignedVmid, accessCodeHash, createdAt, expiresAt, revoked, expiredProcessed, autoShutdownOnExpiry, notes }
const consoleGrants = new Map(); // grantId -> { vmid, port, ticket, role, actorId, sessionToken, assignmentId, expiresAt }
const activeConsoleSockets = new Set(); // { id, vmid, role, actorId, sessionToken, assignmentId, clientSocket, upstreamSocket, connectedAt, bytesIn, bytesOut, closed }
const authFailures = new Map();

const allowedHosts = new Set([
  `${host}:${port}`,
  `127.0.0.1:${port}`,
  `localhost:${port}`,
]);
const allowedOrigins = new Set([
  `http://${host}:${port}`,
  `http://127.0.0.1:${port}`,
  `http://localhost:${port}`,
]);
for (const extraHost of (process.env.LAB_CONSOLE_EXTRA_HOSTS || '').split(',')) {
  const h = extraHost.trim();
  if (h) {
    allowedHosts.add(h);
    allowedOrigins.add(`https://${h}`);
    allowedOrigins.add(`http://${h}`);
  }
}
for (const extraOrigin of (process.env.LAB_CONSOLE_EXTRA_ORIGINS || '').split(',')) {
  const o = extraOrigin.trim().replace(/\/$/, '');
  if (o) allowedOrigins.add(o);
}

/* ==================== PERSISTENCE & APPEND-ONLY AUDIT LOG ==================== */
function ensureDataDir() {
  if (!existsSync(dataDir)) {
    mkdirSync(dataDir, { recursive: true, mode: 0o700 });
  }
}

function loadPersistentAssignments() {
  ensureDataDir();
  if (!existsSync(sessionsFilePath)) return;
  try {
    const raw = readFileSync(sessionsFilePath, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.assignments)) {
      for (const item of parsed.assignments) {
        if (item && item.id && item.learnerId && item.accessCodeHash) {
          learnerAssignments.set(item.id, item);
        }
      }
    }
  } catch (err) {
    console.warn(`Warning: Could not load persistent learner sessions (${err instanceof Error ? err.message : String(err)}).`);
  }
}

function savePersistentAssignments() {
  try {
    ensureDataDir();
    const tmpPath = `${sessionsFilePath}.tmp`;
    const payload = JSON.stringify(
      {
        schemaVersion: 1,
        updatedAt: new Date().toISOString(),
        assignments: [...learnerAssignments.values()],
      },
      null,
      2
    );
    writeFileSync(tmpPath, payload, { encoding: 'utf8', mode: 0o600 });
    renameSync(tmpPath, sessionsFilePath);
  } catch (err) {
    console.error(`Error persisting learner sessions: ${err instanceof Error ? err.message : String(err)}`);
  }
}

let auditLastSeq = 0;
let auditLastHash = 'GENESIS';

function computeAuditEntryHash(core) {
  return createHash('sha256')
    .update(
      JSON.stringify({
        seq: core.seq,
        ts: core.ts,
        eventType: core.eventType,
        actorRole: core.actorRole,
        actorId: core.actorId,
        clientIp: core.clientIp,
        vmid: core.vmid,
        sessionId: core.sessionId,
        outcome: core.outcome,
        detail: core.detail,
        prevHash: core.prevHash,
      }),
      'utf8'
    )
    .digest('hex');
}

function loadAuditChainHead() {
  if (!existsSync(auditLogPath)) {
    auditLastSeq = 0;
    auditLastHash = 'GENESIS';
    return;
  }
  try {
    const lines = readFileSync(auditLogPath, 'utf8')
      .split(/\r?\n/)
      .filter((line) => line.trim().length > 0);
    if (lines.length === 0) return;
    const last = JSON.parse(lines[lines.length - 1]);
    if (typeof last.seq === 'number' && typeof last.entryHash === 'string') {
      auditLastSeq = last.seq;
      auditLastHash = last.entryHash;
    }
  } catch {
    // preserve default; verifyAuditChain() will report any corruption explicitly
  }
}

function verifyAuditChain() {
  if (!existsSync(auditLogPath)) {
    return { valid: true, totalEntries: 0, brokenAtSeq: null, tailHash: 'GENESIS', reason: null };
  }
  const lines = readFileSync(auditLogPath, 'utf8')
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0);
  let expectedSeq = 1;
  let expectedPrev = 'GENESIS';
  for (let i = 0; i < lines.length; i += 1) {
    let entry;
    try {
      entry = JSON.parse(lines[i]);
    } catch {
      return { valid: false, totalEntries: lines.length, brokenAtSeq: expectedSeq, tailHash: expectedPrev, reason: `Malformed JSON at line ${i + 1}` };
    }
    if (entry.seq !== expectedSeq) {
      return { valid: false, totalEntries: lines.length, brokenAtSeq: expectedSeq, tailHash: expectedPrev, reason: `Sequence mismatch at line ${i + 1}: expected ${expectedSeq}, got ${entry.seq}` };
    }
    if (entry.prevHash !== expectedPrev) {
      return { valid: false, totalEntries: lines.length, brokenAtSeq: entry.seq, tailHash: expectedPrev, reason: `Broken prevHash link at seq ${entry.seq}` };
    }
    const recomputed = computeAuditEntryHash(entry);
    if (entry.entryHash !== recomputed) {
      return { valid: false, totalEntries: lines.length, brokenAtSeq: entry.seq, tailHash: expectedPrev, reason: `Tampered entryHash at seq ${entry.seq}` };
    }
    expectedSeq += 1;
    expectedPrev = entry.entryHash;
  }
  return { valid: true, totalEntries: lines.length, brokenAtSeq: null, tailHash: expectedPrev, reason: null };
}

function forwardAuditToSyslog(entry) {
  if (!auditSyslogHost || !isTailscaleOrLoopback(auditSyslogHost)) return;
  try {
    const udp = createSocket('udp4');
    // RFC 5424 facility local4 (20) severity info (6) => PRI <166>
    const msg = Buffer.from(
      `<166>1 ${entry.ts} cyberbodha-laptop lab-control - ${entry.eventType} - ${JSON.stringify(entry)}`,
      'utf8'
    );
    udp.send(msg, auditSyslogPort, auditSyslogHost, () => {
      try {
        udp.close();
      } catch {
        // ignore
      }
    });
  } catch {
    // non-fatal; local hash-chained JSONL still written
  }
}

function writeAuditEvent(event) {
  auditLastSeq += 1;
  const core = {
    seq: auditLastSeq,
    ts: new Date().toISOString(),
    eventType: event.eventType,
    actorRole: event.actorRole || 'anonymous',
    actorId: event.actorId || 'unknown',
    clientIp: event.clientIp || 'unknown',
    vmid: event.vmid ?? null,
    sessionId: event.sessionId || null,
    outcome: event.outcome || 'ok',
    detail: event.detail || '',
    prevHash: auditLastHash,
  };
  const entryHash = computeAuditEntryHash(core);
  const entry = { ...core, entryHash };
  auditLastHash = entryHash;
  try {
    ensureDataDir();
    appendFileSync(auditLogPath, `${JSON.stringify(entry)}\n`, { encoding: 'utf8', mode: 0o600 });
  } catch (err) {
    console.error(`Audit log write error: ${err instanceof Error ? err.message : String(err)}`);
  }
  forwardAuditToSyslog(entry);
}

function readRecentAuditEvents(limit = 100) {
  if (!existsSync(auditLogPath)) return [];
  try {
    const lines = readFileSync(auditLogPath, 'utf8')
      .split(/\r?\n/)
      .filter((line) => line.trim().length > 0);
    const slice = lines.slice(-Math.min(500, Math.max(1, limit)));
    const parsed = [];
    for (const line of slice) {
      try {
        parsed.push(JSON.parse(line));
      } catch {
        // skip malformed line
      }
    }
    return parsed.reverse();
  } catch {
    return [];
  }
}

/* ==================== NETWORK & CRYPTO HELPERS ==================== */
function normalizeIp(raw) {
  if (!raw) return '';
  return raw.startsWith('::ffff:') ? raw.slice(7) : raw;
}

function isTailscaleIpv4(ip) {
  const parts = ip.split('.');
  if (parts.length !== 4) return false;
  const nums = parts.map((p) => Number(p));
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return false;
  return nums[0] === 100 && nums[1] >= 64 && nums[1] <= 127;
}

function isTailscaleOrLoopback(ipRaw) {
  const ip = normalizeIp(ipRaw);
  if (ip === '127.0.0.1' || ip === '::1' || ip === 'localhost') return true;
  return isTailscaleIpv4(ip);
}

function constantTimeEqual(a, b) {
  const left = Buffer.from(String(a), 'utf8');
  const right = Buffer.from(String(b), 'utf8');
  return left.length === right.length && timingSafeEqual(left, right);
}

function sha256Hex(value) {
  return createHash('sha256').update(String(value), 'utf8').digest('hex');
}

function isRequestHttps(req) {
  if (cookieSecureMode === 'true') return true;
  if (cookieSecureMode === 'false') return false;
  if (trustTailscaleProxy) {
    const xfProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
    if (xfProto === 'https') return true;
  }
  return Boolean(req.socket && 'encrypted' in req.socket && req.socket.encrypted);
}

function isAllowedHostHeader(reqHost) {
  if (!reqHost) return false;
  if (allowedHosts.has(reqHost)) return true;
  // Support Tailscale Serve MagicDNS (*.ts.net) when proxy headers are trusted
  if (trustTailscaleProxy && /^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.ts\.net(?::\d+)?$/i.test(reqHost)) {
    return true;
  }
  return false;
}

function isAllowedOriginHeader(origin, reqHost) {
  if (origin === undefined) return true;
  if (allowedOrigins.has(origin)) return true;
  if (trustTailscaleProxy && reqHost) {
    if (origin === `https://${reqHost}` || origin === `http://${reqHost}`) return true;
  }
  return false;
}

function isRateLimited(clientIp) {
  const now = Date.now();
  const rec = authFailures.get(clientIp);
  if (!rec) return false;
  if (now - rec.windowStart > RATE_LIMIT_WINDOW_MS) {
    authFailures.delete(clientIp);
    return false;
  }
  return rec.count >= RATE_LIMIT_MAX_FAILURES;
}

function recordAuthFailure(clientIp) {
  const now = Date.now();
  const rec = authFailures.get(clientIp);
  if (!rec || now - rec.windowStart > RATE_LIMIT_WINDOW_MS) {
    authFailures.set(clientIp, { count: 1, windowStart: now });
  } else {
    rec.count += 1;
  }
}

function clearAuthFailures(clientIp) {
  authFailures.delete(clientIp);
}

function parseCookies(headerValue) {
  const out = {};
  if (!headerValue) return out;
  for (const part of headerValue.split(';')) {
    const idx = part.indexOf('=');
    if (idx < 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

function getSessionFromCookie(req) {
  const cookies = parseCookies(req.headers.cookie || '');
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return null;
  const session = activeSessions.get(token);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    activeSessions.delete(token);
    return null;
  }
  if (session.role === 'student' && session.assignmentId) {
    const assignment = learnerAssignments.get(session.assignmentId);
    if (!assignment || assignment.revoked || Date.now() > assignment.expiresAt) {
      activeSessions.delete(token);
      return null;
    }
  }
  return { token, ...session };
}

function getAdminFromBasicAuth(req) {
  const value = req.headers.authorization || '';
  if (!value.startsWith('Basic ')) return null;
  let decoded;
  try {
    decoded = Buffer.from(value.slice(6), 'base64').toString('utf8');
  } catch {
    return null;
  }
  const separator = decoded.indexOf(':');
  if (separator < 0) return null;
  const ok =
    constantTimeEqual(decoded.slice(0, separator), consoleUser) &&
    constantTimeEqual(decoded.slice(separator + 1), consolePassword);
  if (!ok) return null;
  return {
    role: 'admin',
    user: consoleUser,
    authMethod: 'basic',
    expiresAt: Date.now() + ADMIN_SESSION_TTL_MS,
  };
}

function getAuthenticatedPrincipal(req) {
  return getSessionFromCookie(req) || getAdminFromBasicAuth(req);
}

function createSessionCookie(req, sessionData) {
  const token = randomBytes(32).toString('base64url');
  activeSessions.set(token, sessionData);
  const maxAgeSec = Math.max(60, Math.floor((sessionData.expiresAt - Date.now()) / 1000));
  const secureFlag = isRequestHttps(req) ? '; Secure' : '';
  return {
    token,
    cookieHeader: `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAgeSec}${secureFlag}`,
  };
}

function clearSessionCookieHeader(req) {
  const secureFlag = isRequestHttps(req) ? '; Secure' : '';
  return `${SESSION_COOKIE_NAME}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${secureFlag}`;
}

function securityHeaders(contentType, extraHeaders = {}, isStaticAsset = false) {
  const csp = isStaticAsset
    ? "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' ws: wss: https://dns.google https://crt.sh https://internetdb.shodan.io; base-uri 'none'; frame-ancestors 'none'"
    : "default-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self' ws: wss: https://dns.google https://crt.sh https://internetdb.shodan.io; base-uri 'none'; frame-ancestors 'none'";
  return {
    'Content-Type': contentType,
    'Cache-Control': isStaticAsset ? 'private, max-age=300' : 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': csp,
    ...extraHeaders,
  };
}

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, securityHeaders('application/json; charset=utf-8', extraHeaders, false));
  res.end(body);
}

function sendHtml(res, status, html, extraHeaders = {}) {
  res.writeHead(status, securityHeaders('text/html; charset=utf-8', extraHeaders, false));
  res.end(html);
}

function unauthorizedBasic(res) {
  res.writeHead(401, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'WWW-Authenticate': 'Basic realm="CyberBodha Lab Console", charset="UTF-8"',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(JSON.stringify({ error: 'Authentication required.' }));
}

function isAllowedRequestHostAndOrigin(req) {
  const clientIp = normalizeIp(req.socket.remoteAddress || '');
  if (!isTailscaleOrLoopback(clientIp)) {
    return { ok: false, reason: 'Access is restricted to Tailscale (100.64.0.0/10) or local loopback.' };
  }
  const reqHost = req.headers.host || '';
  if (!isAllowedHostHeader(reqHost)) {
    return { ok: false, reason: 'Host header is not allowlisted for this lab control server.' };
  }
  if (!isAllowedOriginHeader(req.headers.origin, reqHost)) {
    return { ok: false, reason: 'Cross-origin requests are blocked.' };
  }
  return { ok: true, clientIp };
}

function passesCsrfCheck(req) {
  const hasBasic = (req.headers.authorization || '').startsWith('Basic ');
  const hasCustomHeader = req.headers['x-requested-with'] === 'CyberBodha-Portal';
  const fetchSite = req.headers['sec-fetch-site'];
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') {
    return false;
  }
  return hasBasic || hasCustomHeader;
}

async function readJsonBody(req) {
  return new Promise((resolveBody, rejectBody) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_JSON_BODY_BYTES) {
        rejectBody(new Error('Request body exceeds 16 KiB limit.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) return resolveBody({});
      try {
        resolveBody(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        rejectBody(new Error('Invalid JSON request body.'));
      }
    });
    req.on('error', rejectBody);
  });
}

async function fetchUpstreamAgent(path, method = 'GET') {
  if (!agentToken) {
    return {
      ok: false,
      status: 500,
      data: { error: 'PVE_LAB_AGENT_TOKEN is not configured on the laptop server.' },
    };
  }
  try {
    const upstream = await fetch(`${agentUrl}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${agentToken}`,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(35000),
    });
    const text = await upstream.text();
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { error: text || `Upstream returned HTTP ${upstream.status}` };
    }
    return { ok: upstream.ok, status: upstream.status, data: parsed };
  } catch (error) {
    return {
      ok: false,
      status: 502,
      data: {
        error: `Cannot reach upstream Proxmox agent (${agentUrl}): ${error instanceof Error ? error.message : String(error)}`,
      },
    };
  }
}

/* ==================== LIVE WEBSOCKET CONSOLE TERMINATION & REAPER ==================== */
function sendWsCloseFrame(sock, code = 1008, reason = 'Session terminated') {
  try {
    if (!sock || sock.destroyed || !sock.writable) return;
    const reasonBuf = Buffer.from(reason.slice(0, 100), 'utf8');
    const payload = Buffer.alloc(2 + reasonBuf.length);
    payload.writeUInt16BE(code, 0);
    reasonBuf.copy(payload, 2);
    const frame = Buffer.alloc(2 + payload.length);
    frame[0] = 0x88; // FIN + Close opcode
    frame[1] = payload.length;
    payload.copy(frame, 2);
    sock.write(frame);
  } catch {
    // ignore write failure on closing socket
  }
}

function terminateConsolesMatching(predicate, eventType, reasonText) {
  for (const conn of [...activeConsoleSockets]) {
    if (!predicate(conn)) continue;
    conn.terminatedReason = reasonText;
    sendWsCloseFrame(conn.clientSocket, 1008, reasonText);
    try {
      conn.clientSocket.end();
      conn.clientSocket.destroy();
    } catch {
      // ignore
    }
    try {
      conn.upstreamSocket.end();
      conn.upstreamSocket.destroy();
    } catch {
      // ignore
    }
    activeConsoleSockets.delete(conn);
    writeAuditEvent({
      eventType,
      actorRole: conn.role,
      actorId: conn.actorId,
      clientIp: conn.clientIp,
      vmid: conn.vmid,
      sessionId: conn.assignmentId,
      outcome: 'terminated',
      detail: `${reasonText} (durationSec=${Math.round((Date.now() - conn.connectedAt) / 1000)})`,
    });
  }
}

async function runExpiryReaper() {
  const now = Date.now();
  // Clean up expired console grants
  for (const [gid, g] of consoleGrants.entries()) {
    if (now > g.expiresAt) consoleGrants.delete(gid);
  }
  // Clean up expired active cookie sessions
  for (const [tok, sess] of activeSessions.entries()) {
    if (now > sess.expiresAt) {
      activeSessions.delete(tok);
      terminateConsolesMatching((c) => c.sessionToken === tok, 'console_terminated_on_expiry', 'Session expired');
    }
  }
  // Process newly expired learner assignments + optional graceful auto-shutdown policy
  let dirty = false;
  for (const assignment of learnerAssignments.values()) {
    if (assignment.revoked || assignment.expiredProcessed) continue;
    if (now <= assignment.expiresAt) continue;

    assignment.expiredProcessed = true;
    dirty = true;
    terminateConsolesMatching(
      (c) => c.assignmentId === assignment.id,
      'console_terminated_on_expiry',
      'Learner lab session expired'
    );
    writeAuditEvent({
      eventType: 'session_expired',
      actorRole: 'system',
      actorId: assignment.learnerId,
      clientIp: '127.0.0.1',
      vmid: assignment.assignedVmid,
      sessionId: assignment.id,
      outcome: 'expired',
      detail: `Learner session ${assignment.id} expired (autoShutdownOnExpiry=${Boolean(assignment.autoShutdownOnExpiry)})`,
    });

    if (autoShutdownEnabled && powerControlsEnabled && assignment.autoShutdownOnExpiry) {
      const otherActiveOnSameVm = [...learnerAssignments.values()].some(
        (other) =>
          other.id !== assignment.id &&
          !other.revoked &&
          !other.expiredProcessed &&
          other.assignedVmid === assignment.assignedVmid &&
          now <= other.expiresAt
      );
      if (!otherActiveOnSameVm && allowedVmids.has(String(assignment.assignedVmid))) {
        const res = await fetchUpstreamAgent(`/api/vms/${assignment.assignedVmid}/shutdown`, 'POST');
        writeAuditEvent({
          eventType: 'policy_auto_shutdown_triggered',
          actorRole: 'system',
          actorId: 'expiry-policy',
          clientIp: '127.0.0.1',
          vmid: assignment.assignedVmid,
          sessionId: assignment.id,
          outcome: res.ok ? 'accepted' : 'failed',
          detail: res.ok
            ? `Graceful shutdown requested for VM ${assignment.assignedVmid} upon session expiry`
            : `Auto-shutdown failed: ${res.data?.error || res.status}`,
        });
      }
    }
  }
  if (dirty) savePersistentAssignments();
}

function filterInventoryForStudent(rawInventory, principal) {
  const allVms = Array.isArray(rawInventory?.vms) ? rawInventory.vms : [];
  const assigned = allVms.find((v) => Number(v.vmid) === Number(principal.assignedVmid));
  return {
    role: 'student',
    node: rawInventory?.node || expectedNode,
    assignedVmid: principal.assignedVmid,
    learnerId: principal.learnerId,
    learnerName: principal.learnerName,
    sessionExpiresAt: new Date(principal.expiresAt).toISOString(),
    embeddedNoVnc: true,
    vms: assigned
      ? [
          {
            vmid: assigned.vmid,
            name: assigned.name,
            status: assigned.status,
            cpu_cores: assigned.cpu_cores,
            memory_mb: assigned.memory_mb,
            uptime_sec: assigned.uptime_sec ?? 0,
            storage_pool: assigned.storage_pool || expectedStorage,
          },
        ]
      : [],
  };
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function servePortalStatic(res, pathname) {
  const safePath = pathname === '/' ? '/index.html' : pathname;
  let candidate = resolve(portalDistDir, `.${safePath}`);
  if (!candidate.startsWith(portalDistDir)) {
    return sendJson(res, 403, { error: 'Forbidden path.' });
  }
  if (!existsSync(candidate) || statSync(candidate).isDirectory()) {
    candidate = join(portalDistDir, 'index.html');
  }
  if (!existsSync(candidate)) {
    return false;
  }
  const ext = extname(candidate).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  const content = readFileSync(candidate);
  const isAsset = ext !== '.html';
  res.writeHead(200, securityHeaders(mime, {}, isAsset));
  res.end(content);
  return true;
}

const standaloneConsolePage = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CyberBodha Laptop Lab Console (Admin)</title>
<style>
:root{color-scheme:dark;font:15px system-ui;background:#0b1220;color:#e5edf8}body{margin:0}main{max-width:1050px;margin:36px auto;padding:0 20px}h1{margin-bottom:4px}.sub{color:#91a4bd;margin-top:0}.bar,.card{background:#121e30;border:1px solid #26364d;border-radius:12px;padding:16px;margin:16px 0}.bar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(275px,1fr));gap:14px}.card h2{font-size:18px;margin:0 0 10px}.muted{color:#9db0c8}.status{font-weight:700}.running{color:#6ee7b7}.stopped{color:#fbbf24}button{border:0;border-radius:8px;padding:9px 13px;background:#2563eb;color:white;font-weight:650;cursor:pointer;margin:3px}button.secondary{background:#334155}button:disabled{opacity:.45;cursor:wait}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#0b1220;padding:10px;border-radius:8px;font-size:12px;color:#9fb2ca}.warn{color:#fbbf24}#message{min-height:22px;color:#93c5fd}small{color:#91a4bd}a{color:#93c5fd}
</style></head><body><main>
<h1>CyberBodha Laptop Lab Console (Admin-Only)</h1>
<p class="sub">Listening on ${host}:${port} (Tailscale) · Upstream Proxmox host ${agentUrl} (${expectedNode} / ${expectedStorage}) · Proxmox API token stays server-side</p>
<div class="bar"><div><strong id="node">Connecting…</strong><div id="host" class="muted"></div></div><div><a href="/" style="margin-right:10px">Open Full CyberBodha Portal (with Embedded noVNC &amp; Audit Log)</a><button id="refresh" class="secondary" onclick="load()">Refresh</button></div></div>
<p id="message" role="status"></p><div id="vms" class="cards"></div>
<p class="warn"><strong>Lab safety:</strong> Allowlisted VMs only (${[...allowedVmids].join(', ')}). Only inventory, start, graceful shutdown, and authenticated noVNC console proxying are permitted.</p>
<small>Restricted to Tailscale (100.64.0.0/10) and authenticated admin sessions. Never expose via public port forwarding.</small>
</main><script>
const el=id=>document.getElementById(id);const esc=s=>String(s??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function api(path,method='GET'){const r=await fetch(path,{method,credentials:'same-origin',headers:{'X-Requested-With':'CyberBodha-Portal'}});const d=await r.json();if(!r.ok)throw Error(d.error||('Request failed ('+r.status+')'));return d}
async function act(id,action){if(action==='shutdown'&&!confirm('Request graceful shutdown of VM '+id+'?'))return;el('message').textContent='Sending '+action+' request for VM '+id+'…';try{await api('/api/lab/vms/'+id+'/'+action,'POST');el('message').textContent='Request accepted by Proxmox. Refreshing status…';setTimeout(load,1400)}catch(e){el('message').textContent=e.message}}
async function load(){el('refresh').disabled=true;try{const d=await api('/api/lab/inventory');el('node').textContent='Proxmox node: '+d.node+(d.storage_pool?' · Storage: '+d.storage_pool.name:'');const mem=d.memory_total_bytes?((d.memory_used_bytes/1073741824).toFixed(1)+' / '+(d.memory_total_bytes/1073741824).toFixed(1)+' GiB RAM used'):'';el('host').textContent=(d.cpu_model||'CPU details unavailable')+' · '+(d.cpu_cores??'?')+' cores · '+mem;el('vms').innerHTML=(d.vms||[]).map(v=>'<article class="card"><h2>'+esc(v.name)+' <span class="muted">(VM '+v.vmid+')</span></h2><div class="status '+(v.status==='running'?'running':'stopped')+'">'+esc(v.status)+'</div><p class="muted">'+esc(v.cpu_cores)+' vCPU · '+esc(v.memory_mb)+' MB RAM · '+Object.keys(v.disk_config||{}).length+' disk(s) · '+Object.keys(v.network_config||{}).length+' NIC(s)</p><details><summary>Network and disk mapping</summary><pre>'+esc(JSON.stringify({disks:v.disk_config,networks:v.network_config},null,2))+'</pre></details><div style="margin-top:12px"><button data-vm-id="'+v.vmid+'" data-action="start" '+(v.status==='running'?'disabled':'')+'>Start VM</button><button class="secondary" data-vm-id="'+v.vmid+'" data-action="shutdown" '+(v.status!=='running'?'disabled':'')+'>Graceful shutdown</button></div></article>').join('')||'<div class="card">No allowlisted VMs returned.</div>';el('vms').querySelectorAll('button[data-action]').forEach(b=>b.addEventListener('click',()=>act(Number(b.dataset.vmId),b.dataset.action)));el('message').textContent='Inventory updated '+new Date().toLocaleTimeString()}catch(e){el('node').textContent='Agent unavailable';el('host').textContent='Check Tailscale and Proxmox agent on 100.118.161.17:8790.';el('vms').innerHTML='<div class="card">'+esc(e.message)+'</div>';el('message').textContent='Could not load Proxmox inventory.'}finally{el('refresh').disabled=false}}
load();setInterval(load,15000);
</script></body></html>`;

function validateStartupConfig() {
  if (!isTailscaleOrLoopback(host)) {
    console.error(
      `REFUSING TO START: LAB_CONSOLE_HOST (${host}) must be a Tailscale IPv4 address (100.64.0.0/10) or 127.0.0.1. Never bind 0.0.0.0 or a public interface.`
    );
    return false;
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error('REFUSING TO START: LAB_CONSOLE_PORT must be a valid TCP port (1-65535).');
    return false;
  }
  try {
    const parsedUpstream = new URL(agentUrl);
    if (!isTailscaleOrLoopback(parsedUpstream.hostname)) {
      console.error(
        `REFUSING TO START: PVE_LAB_AGENT_URL (${agentUrl}) must point to a Tailscale IP (100.64.0.0/10) or loopback host.`
      );
      return false;
    }
  } catch {
    console.error(`REFUSING TO START: Invalid PVE_LAB_AGENT_URL (${agentUrl}).`);
    return false;
  }
  if (!consoleUser || consolePassword.length < 16) {
    console.error(
      'REFUSING TO START: LAB_CONSOLE_USER must be non-empty and LAB_CONSOLE_PASSWORD must be 16+ characters when provided.'
    );
    return false;
  }
  if (allowedVmids.size === 0) {
    console.error('REFUSING TO START: PVE_LAB_VMIDS must include at least one numeric VMID.');
    return false;
  }
  if (auditSyslogHost && !isTailscaleOrLoopback(auditSyslogHost)) {
    console.error(
      `REFUSING TO START: LAB_AUDIT_SYSLOG_HOST (${auditSyslogHost}) must be a Tailscale IP (100.64.0.0/10) or loopback.`
    );
    return false;
  }
  return true;
}

const server = createServer(async (req, res) => {
  const netCheck = isAllowedRequestHostAndOrigin(req);
  if (!netCheck.ok) {
    return sendJson(res, 403, { error: netCheck.reason });
  }
  const clientIp = netCheck.clientIp;
  const url = new URL(req.url || '/', `http://${req.headers.host || `${host}:${port}`}`);
  const pathname = url.pathname;

  /* ==================== AUTHENTICATION ENDPOINTS ==================== */
  if (req.method === 'GET' && pathname === '/api/auth/me') {
    const principal = getAuthenticatedPrincipal(req);
    return sendJson(res, 200, {
      serverOnline: true,
      authenticated: Boolean(principal),
      role: principal ? principal.role : null,
      user: principal ? principal.user : null,
      learnerId: principal?.learnerId || null,
      learnerName: principal?.learnerName || null,
      assignedVmid: principal?.assignedVmid ?? null,
      sessionExpiresAt: principal ? new Date(principal.expiresAt).toISOString() : null,
      httpsSecureCookie: isRequestHttps(req),
      network: {
        laptopServer: `${host}:${port}`,
        proxmoxNode: expectedNode,
        storagePool: expectedStorage,
        upstreamConfigured: Boolean(agentToken),
      },
      allowlistedVms: ALLOWLISTED_VM_CATALOG,
      capabilities: {
        allowedActions: powerControlsEnabled
          ? ['inventory', 'start', 'shutdown', 'console']
          : ['inventory', 'console'],
        adminOnlyActions: ['start', 'shutdown', 'assign_learner_session', 'revoke_learner_session', 'audit_log'],
        powerControlsEnabled,
        autoShutdownEnabled: autoShutdownEnabled && powerControlsEnabled,
        embeddedNoVnc: true,
        noVncStatus: 'Authenticated same-origin WebSocket noVNC proxy enabled (per-session scoped).',
        persistentSessions: true,
        auditLogging: true,
        auditHashChained: true,
        auditSyslogForwarding: Boolean(auditSyslogHost),
      },
    });
  }

  if (req.method === 'POST' && pathname === '/api/auth/login') {
    if (!passesCsrfCheck(req)) {
      return sendJson(res, 403, { error: 'Missing required same-origin header.' });
    }
    if (isRateLimited(clientIp)) {
      return sendJson(res, 429, { error: 'Too many failed login attempts. Wait 5 minutes and try again.' });
    }
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      return sendJson(res, 400, { error: err instanceof Error ? err.message : 'Bad request.' });
    }
    const username = String(body.username || '').trim();
    const password = String(body.password || '');
    const ok = constantTimeEqual(username, consoleUser) && constantTimeEqual(password, consolePassword);
    if (!ok) {
      recordAuthFailure(clientIp);
      writeAuditEvent({
        eventType: 'admin_login_failed',
        actorRole: 'admin',
        actorId: username || 'empty',
        clientIp,
        outcome: 'denied',
        detail: 'Invalid admin credentials',
      });
      return sendJson(res, 401, { error: 'Invalid admin username or password.' });
    }
    clearAuthFailures(clientIp);
    const expiresAt = Date.now() + ADMIN_SESSION_TTL_MS;
    const { cookieHeader } = createSessionCookie(req, {
      role: 'admin',
      user: consoleUser,
      expiresAt,
    });
    writeAuditEvent({
      eventType: 'admin_login_success',
      actorRole: 'admin',
      actorId: consoleUser,
      clientIp,
      outcome: 'ok',
      detail: `Admin authenticated (https=${isRequestHttps(req)})`,
    });
    return sendJson(
      res,
      200,
      {
        authenticated: true,
        role: 'admin',
        user: consoleUser,
        sessionExpiresAt: new Date(expiresAt).toISOString(),
      },
      { 'Set-Cookie': cookieHeader }
    );
  }

  if (req.method === 'POST' && pathname === '/api/auth/learner-login') {
    if (!passesCsrfCheck(req)) {
      return sendJson(res, 403, { error: 'Missing required same-origin header.' });
    }
    if (isRateLimited(clientIp)) {
      return sendJson(res, 429, { error: 'Too many failed login attempts. Wait 5 minutes and try again.' });
    }
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      return sendJson(res, 400, { error: err instanceof Error ? err.message : 'Bad request.' });
    }
    const learnerId = String(body.learnerId || '').trim();
    const accessCode = String(body.accessCode || '').trim();
    if (!learnerId || !accessCode) {
      return sendJson(res, 400, { error: 'Both Learner ID and Session Access Code are required.' });
    }
    const suppliedHash = sha256Hex(accessCode);
    let matched = null;
    for (const assignment of learnerAssignments.values()) {
      if (assignment.revoked || Date.now() > assignment.expiresAt) continue;
      if (
        constantTimeEqual(assignment.learnerId.toLowerCase(), learnerId.toLowerCase()) &&
        constantTimeEqual(assignment.accessCodeHash, suppliedHash)
      ) {
        matched = assignment;
        break;
      }
    }
    if (!matched) {
      recordAuthFailure(clientIp);
      writeAuditEvent({
        eventType: 'learner_login_failed',
        actorRole: 'student',
        actorId: learnerId,
        clientIp,
        outcome: 'denied',
        detail: 'Invalid, expired, or revoked learner access code',
      });
      return sendJson(res, 401, { error: 'Invalid, expired, or revoked learner lab session credentials.' });
    }
    clearAuthFailures(clientIp);
    const { cookieHeader } = createSessionCookie(req, {
      role: 'student',
      user: matched.learnerId,
      learnerId: matched.learnerId,
      learnerName: matched.learnerName,
      assignedVmid: matched.assignedVmid,
      assignmentId: matched.id,
      expiresAt: matched.expiresAt,
    });
    writeAuditEvent({
      eventType: 'learner_login_success',
      actorRole: 'student',
      actorId: matched.learnerId,
      clientIp,
      vmid: matched.assignedVmid,
      sessionId: matched.id,
      outcome: 'ok',
      detail: `Learner authenticated for assigned VM ${matched.assignedVmid}`,
    });
    return sendJson(
      res,
      200,
      {
        authenticated: true,
        role: 'student',
        learnerId: matched.learnerId,
        learnerName: matched.learnerName,
        assignedVmid: matched.assignedVmid,
        sessionExpiresAt: new Date(matched.expiresAt).toISOString(),
      },
      { 'Set-Cookie': cookieHeader }
    );
  }

  if (req.method === 'POST' && pathname === '/api/auth/logout') {
    if (!passesCsrfCheck(req)) {
      return sendJson(res, 403, { error: 'Missing required same-origin header.' });
    }
    const cookieSession = getSessionFromCookie(req);
    if (cookieSession?.token) {
      terminateConsolesMatching(
        (c) => c.sessionToken === cookieSession.token,
        'console_disconnected',
        'User signed out'
      );
      activeSessions.delete(cookieSession.token);
      writeAuditEvent({
        eventType: 'logout',
        actorRole: cookieSession.role,
        actorId: cookieSession.user,
        clientIp,
        vmid: cookieSession.assignedVmid ?? null,
        sessionId: cookieSession.assignmentId || null,
        outcome: 'ok',
        detail: 'Signed out cleanly',
      });
    }
    return sendJson(res, 200, { ok: true }, { 'Set-Cookie': clearSessionCookieHeader(req) });
  }

  /* ==================== AUTHENTICATED LAB CONTROL API ==================== */
  if (
    pathname.startsWith('/api/lab/') ||
    pathname === '/api/health' ||
    pathname === '/api/inventory' ||
    pathname.startsWith('/api/vms/')
  ) {
    const principal = getAuthenticatedPrincipal(req);
    if (!principal) {
      return pathname.startsWith('/api/lab/')
        ? sendJson(res, 401, { error: 'Authentication required.' })
        : unauthorizedBasic(res);
    }

    // Health check
    if (req.method === 'GET' && (pathname === '/api/lab/health' || pathname === '/api/health')) {
      const upstream = await fetchUpstreamAgent('/api/health', 'GET');
      return sendJson(res, upstream.status, upstream.data);
    }

    // Inventory (full allowlisted VMs for admin; strictly single assigned VM for student)
    if (req.method === 'GET' && (pathname === '/api/lab/inventory' || pathname === '/api/inventory')) {
      const upstream = await fetchUpstreamAgent('/api/inventory', 'GET');
      if (!upstream.ok) {
        return sendJson(res, upstream.status, upstream.data);
      }
      if (principal.role === 'student') {
        return sendJson(res, 200, filterInventoryForStudent(upstream.data, principal));
      }
      return sendJson(res, 200, {
        role: 'admin',
        embeddedNoVnc: true,
        activeConsolesCount: activeConsoleSockets.size,
        ...upstream.data,
      });
    }

    // Short-lived single-use noVNC Console Grant (Admin: any allowlisted VM; Student: ONLY assignedVmid)
    const consoleGrantMatch = pathname.match(/^\/api\/lab\/vms\/(\d+)\/console-grant$/);
    if (req.method === 'POST' && consoleGrantMatch) {
      if (!passesCsrfCheck(req)) {
        return sendJson(res, 403, { error: 'Missing required same-origin header.' });
      }
      const vmidStr = consoleGrantMatch[1];
      const vmidNum = Number(vmidStr);
      if (!allowedVmids.has(vmidStr)) {
        return sendJson(res, 404, { error: `VM ${vmidStr} is not allowlisted.` });
      }
      if (principal.role === 'student' && Number(principal.assignedVmid) !== vmidNum) {
        writeAuditEvent({
          eventType: 'console_denied_scope',
          actorRole: 'student',
          actorId: principal.learnerId,
          clientIp,
          vmid: vmidNum,
          sessionId: principal.assignmentId,
          outcome: 'denied',
          detail: `Student attempted console access to unassigned VM ${vmidNum} (assigned=${principal.assignedVmid})`,
        });
        return sendJson(res, 403, { error: 'Forbidden: You may only launch the console for your assigned VM.' });
      }
      const ticketRes = await fetchUpstreamAgent(`/api/vms/${vmidStr}/vnc-ticket`, 'POST');
      if (!ticketRes.ok || !ticketRes.data?.port || !ticketRes.data?.ticket) {
        return sendJson(res, ticketRes.status || 502, {
          error: ticketRes.data?.error || 'Upstream Proxmox agent could not issue a VNC ticket (ensure VM is running).',
        });
      }
      const grantId = randomBytes(20).toString('base64url');
      consoleGrants.set(grantId, {
        vmid: vmidNum,
        port: String(ticketRes.data.port),
        ticket: String(ticketRes.data.ticket),
        role: principal.role,
        actorId: principal.user,
        sessionToken: principal.token || null,
        assignmentId: principal.assignmentId || null,
        expiresAt: Date.now() + CONSOLE_GRANT_TTL_MS,
      });
      return sendJson(res, 200, {
        vmid: vmidNum,
        grantId,
        wsPath: `/api/lab/vms/${vmidNum}/console-ws?grant=${encodeURIComponent(grantId)}`,
        // Single-VM short-lived RFB challenge password only — NEVER a Proxmox API token
        rfbPassword: String(ticketRes.data.ticket),
        expiresInSec: Math.floor(CONSOLE_GRANT_TTL_MS / 1000),
      });
    }

    // Allowlisted VM start / graceful shutdown (ADMIN ONLY; NO clone/delete/snapshot/shell)
    const vmActionMatch = pathname.match(/^\/api(?:\/lab)?\/vms\/(\d+)\/(start|shutdown)$/);
    if (req.method === 'POST' && vmActionMatch) {
      if (!passesCsrfCheck(req)) {
        return sendJson(res, 403, { error: 'Missing required same-origin header.' });
      }
      if (principal.role !== 'admin') {
        writeAuditEvent({
          eventType: 'vm_action_denied',
          actorRole: principal.role,
          actorId: principal.user,
          clientIp,
          vmid: Number(vmActionMatch[1]),
          sessionId: principal.assignmentId || null,
          outcome: 'denied',
          detail: `Non-admin attempted ${vmActionMatch[2]} on VM ${vmActionMatch[1]}`,
        });
        return sendJson(res, 403, { error: 'Forbidden: Admin authentication is required to start or shut down VMs.' });
      }
      const [, vmid, action] = vmActionMatch;
      if (!allowedVmids.has(vmid)) {
        return sendJson(res, 404, { error: `VM ${vmid} is not in the allowlist.` });
      }
      if (!powerControlsEnabled) {
        writeAuditEvent({
          eventType: 'vm_action_blocked_acceptance_mode',
          actorRole: 'admin',
          actorId: principal.user,
          clientIp,
          vmid: Number(vmid),
          outcome: 'denied',
          detail: `Blocked ${action} on VM ${vmid}: LAB_ENABLE_POWER_CONTROLS=0 (acceptance mode)`,
        });
        return sendJson(res, 403, {
          error:
            'VM power controls are disabled in Acceptance Mode (set LAB_ENABLE_POWER_CONTROLS=1 after host verification).',
        });
      }
      const upstream = await fetchUpstreamAgent(`/api/vms/${vmid}/${action}`, 'POST');
      writeAuditEvent({
        eventType: action === 'start' ? 'vm_start_requested' : 'vm_shutdown_requested',
        actorRole: 'admin',
        actorId: principal.user,
        clientIp,
        vmid: Number(vmid),
        outcome: upstream.ok ? 'accepted' : 'failed',
        detail: upstream.ok ? `Proxmox accepted ${action}` : String(upstream.data?.error || upstream.status),
      });
      return sendJson(res, upstream.status, upstream.data);
    }

    // Admin-only Audit Log Reader & Hash Chain Verifier
    if (req.method === 'GET' && pathname === '/api/lab/audit/verify') {
      if (principal.role !== 'admin') {
        return sendJson(res, 403, { error: 'Forbidden: Admin role required.' });
      }
      return sendJson(res, 200, verifyAuditChain());
    }

    if (req.method === 'GET' && pathname === '/api/lab/audit') {
      if (principal.role !== 'admin') {
        return sendJson(res, 403, { error: 'Forbidden: Admin role required.' });
      }
      const limit = Number(url.searchParams.get('limit') || '100');
      return sendJson(res, 200, { events: readRecentAuditEvents(limit), integrity: verifyAuditChain() });
    }

    // Admin-only Learner Session Assignment API (persisted to disk)
    if (req.method === 'GET' && pathname === '/api/lab/sessions') {
      if (principal.role !== 'admin') {
        return sendJson(res, 403, { error: 'Forbidden: Admin role required.' });
      }
      const now = Date.now();
      const sessions = [...learnerAssignments.values()]
        .map((a) => ({
          id: a.id,
          learnerId: a.learnerId,
          learnerName: a.learnerName,
          assignedVmid: a.assignedVmid,
          createdAt: new Date(a.createdAt).toISOString(),
          expiresAt: new Date(a.expiresAt).toISOString(),
          revoked: a.revoked,
          expired: now > a.expiresAt,
          autoShutdownOnExpiry: Boolean(a.autoShutdownOnExpiry),
          activeConsoles: [...activeConsoleSockets].filter((c) => c.assignmentId === a.id).length,
          notes: a.notes,
        }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return sendJson(res, 200, { sessions });
    }

    if (req.method === 'POST' && pathname === '/api/lab/sessions') {
      if (!passesCsrfCheck(req)) {
        return sendJson(res, 403, { error: 'Missing required same-origin header.' });
      }
      if (principal.role !== 'admin') {
        return sendJson(res, 403, { error: 'Forbidden: Admin role required.' });
      }
      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        return sendJson(res, 400, { error: err instanceof Error ? err.message : 'Bad request.' });
      }
      const learnerId = String(body.learnerId || '').trim();
      const learnerName = String(body.learnerName || '').trim() || learnerId;
      const vmidStr = String(body.vmid || '').trim();
      const durationMinutes = Math.min(480, Math.max(1, Number(body.durationMinutes || 120)));
      const autoShutdownOnExpiry =
        autoShutdownEnabled && powerControlsEnabled && Boolean(body.autoShutdownOnExpiry);
      const notes = String(body.notes || '').trim().slice(0, 160);

      if (!learnerId || !/^[A-Za-z0-9_.-]{2,40}$/.test(learnerId)) {
        return sendJson(res, 400, { error: 'Learner ID must be 2-40 characters (letters, digits, dot, dash, underscore).' });
      }
      if (!allowedVmids.has(vmidStr)) {
        return sendJson(res, 400, { error: `VMID ${vmidStr} is not in the approved allowlist (${[...allowedVmids].join(', ')}).` });
      }

      const id = `ls-${randomBytes(6).toString('hex')}`;
      const accessCode = randomBytes(12).toString('base64url');
      const now = Date.now();
      const expiresAt = now + durationMinutes * 60 * 1000;
      const record = {
        id,
        learnerId,
        learnerName,
        assignedVmid: Number(vmidStr),
        accessCodeHash: sha256Hex(accessCode),
        createdAt: now,
        expiresAt,
        revoked: false,
        expiredProcessed: false,
        autoShutdownOnExpiry,
        notes,
      };
      learnerAssignments.set(id, record);
      savePersistentAssignments();

      writeAuditEvent({
        eventType: 'session_created',
        actorRole: 'admin',
        actorId: principal.user,
        clientIp,
        vmid: record.assignedVmid,
        sessionId: id,
        outcome: 'ok',
        detail: `Assigned VM ${record.assignedVmid} to ${learnerId} for ${durationMinutes}m (autoShutdown=${autoShutdownOnExpiry})`,
      });

      return sendJson(res, 201, {
        session: {
          id,
          learnerId,
          learnerName,
          assignedVmid: record.assignedVmid,
          createdAt: new Date(now).toISOString(),
          expiresAt: new Date(expiresAt).toISOString(),
          revoked: false,
          autoShutdownOnExpiry,
          notes,
        },
        oneTimeAccessCode: accessCode,
      });
    }

    const revokeMatch = pathname.match(/^\/api\/lab\/sessions\/([a-z0-9-]+)\/revoke$/);
    if (req.method === 'POST' && revokeMatch) {
      if (!passesCsrfCheck(req)) {
        return sendJson(res, 403, { error: 'Missing required same-origin header.' });
      }
      if (principal.role !== 'admin') {
        return sendJson(res, 403, { error: 'Forbidden: Admin role required.' });
      }
      const targetId = revokeMatch[1];
      const assignment = learnerAssignments.get(targetId);
      if (!assignment) {
        return sendJson(res, 404, { error: 'Learner session not found.' });
      }
      assignment.revoked = true;
      savePersistentAssignments();

      // Immediately kill active HTTP cookie sessions AND live noVNC WebSocket consoles!
      for (const [tok, sess] of activeSessions.entries()) {
        if (sess.assignmentId === targetId) activeSessions.delete(tok);
      }
      for (const [gid, g] of consoleGrants.entries()) {
        if (g.assignmentId === targetId) consoleGrants.delete(gid);
      }
      terminateConsolesMatching(
        (c) => c.assignmentId === targetId,
        'console_terminated_on_revoke',
        'Access revoked by administrator'
      );

      writeAuditEvent({
        eventType: 'session_revoked',
        actorRole: 'admin',
        actorId: principal.user,
        clientIp,
        vmid: assignment.assignedVmid,
        sessionId: targetId,
        outcome: 'ok',
        detail: `Revoked session for ${assignment.learnerId} (VM ${assignment.assignedVmid})`,
      });

      return sendJson(res, 200, { ok: true, id: targetId, revoked: true });
    }

    return sendJson(res, 404, { error: 'Not found' });
  }

  /* ==================== STANDALONE ADMIN CONSOLE (/console) ==================== */
  if (req.method === 'GET' && pathname === '/console') {
    const principal = getAuthenticatedPrincipal(req);
    if (!principal || principal.role !== 'admin') {
      return unauthorizedBasic(res);
    }
    return sendHtml(res, 200, standaloneConsolePage);
  }

  /* ==================== SAME-ORIGIN PORTAL SPA HOSTING ==================== */
  if (req.method === 'GET' && hasPortalDist) {
    if (servePortalStatic(res, pathname)) return;
  }

  if (req.method === 'GET' && pathname === '/') {
    const principal = getAuthenticatedPrincipal(req);
    if (!principal || principal.role !== 'admin') {
      return unauthorizedBasic(res);
    }
    return sendHtml(res, 200, standaloneConsolePage);
  }

  return sendJson(res, 404, { error: 'Not found' });
});

/* ==================== AUTHENTICATED noVNC WEBSOCKET PROXY ==================== */
function rejectUpgrade(socket, statusCode, message) {
  try {
    socket.write(
      `HTTP/1.1 ${statusCode} ${message}\r\nConnection: close\r\nContent-Type: text/plain\r\n\r\n${message}`
    );
  } catch {
    // ignore
  }
  socket.destroy();
}

server.on('upgrade', (req, clientSocket, head) => {
  const netCheck = isAllowedRequestHostAndOrigin(req);
  if (!netCheck.ok) {
    return rejectUpgrade(clientSocket, 403, 'Forbidden');
  }
  const clientIp = netCheck.clientIp;
  const parsedUrl = new URL(req.url || '/', `http://${req.headers.host || `${host}:${port}`}`);
  const wsMatch = parsedUrl.pathname.match(/^\/api\/lab\/vms\/(\d+)\/console-ws$/);
  if (!wsMatch) {
    return rejectUpgrade(clientSocket, 404, 'Not Found');
  }
  const vmidStr = wsMatch[1];
  const vmidNum = Number(vmidStr);
  if (!allowedVmids.has(vmidStr)) {
    return rejectUpgrade(clientSocket, 404, 'VM Not Allowlisted');
  }

  const principal = getAuthenticatedPrincipal(req);
  if (!principal) {
    return rejectUpgrade(clientSocket, 401, 'Unauthorized');
  }
  if (principal.role === 'student' && Number(principal.assignedVmid) !== vmidNum) {
    return rejectUpgrade(clientSocket, 403, 'Forbidden');
  }

  const grantId = parsedUrl.searchParams.get('grant') || '';
  const grant = consoleGrants.get(grantId);
  if (
    !grant ||
    Date.now() > grant.expiresAt ||
    grant.vmid !== vmidNum ||
    grant.actorId !== principal.user ||
    (grant.assignmentId && grant.assignmentId !== principal.assignmentId)
  ) {
    return rejectUpgrade(clientSocket, 403, 'Invalid or Expired Console Grant');
  }
  // Single-use grant: consume immediately so it cannot be replayed
  consoleGrants.delete(grantId);

  const wsKey = (req.headers['sec-websocket-key'] || '').trim();
  if (!wsKey) {
    return rejectUpgrade(clientSocket, 400, 'Missing Sec-WebSocket-Key');
  }

  const upstreamParsed = new URL(agentUrl);
  const upstreamHost = upstreamParsed.hostname;
  const upstreamPort = Number(upstreamParsed.port || (upstreamParsed.protocol === 'https:' ? 443 : 80));
  const upstreamPath =
    `/api/vms/${vmidNum}/vnc-ws?port=${encodeURIComponent(grant.port)}` +
    `&vncticket=${encodeURIComponent(grant.ticket)}`;

  const upstreamSocket = createConnection({ host: upstreamHost, port: upstreamPort });
  let handshakeDone = false;
  let handshakeBuf = Buffer.alloc(0);

  const connRecord = {
    id: `ws-${randomBytes(5).toString('hex')}`,
    vmid: vmidNum,
    role: principal.role,
    actorId: principal.user,
    clientIp,
    sessionToken: principal.token || null,
    assignmentId: principal.assignmentId || null,
    clientSocket,
    upstreamSocket,
    connectedAt: Date.now(),
    terminatedReason: null,
    loggedDisconnect: false,
  };

  const cleanup = (reason = 'closed') => {
    activeConsoleSockets.delete(connRecord);
    if (!connRecord.loggedDisconnect && handshakeDone && !connRecord.terminatedReason) {
      connRecord.loggedDisconnect = true;
      writeAuditEvent({
        eventType: 'console_disconnected',
        actorRole: connRecord.role,
        actorId: connRecord.actorId,
        clientIp: connRecord.clientIp,
        vmid: connRecord.vmid,
        sessionId: connRecord.assignmentId,
        outcome: 'ok',
        detail: `Disconnected (${reason}; durationSec=${Math.round((Date.now() - connRecord.connectedAt) / 1000)})`,
      });
    }
    if (!clientSocket.destroyed) clientSocket.destroy();
    if (!upstreamSocket.destroyed) upstreamSocket.destroy();
  };

  upstreamSocket.setTimeout(30 * 60 * 1000, () => cleanup('idle_timeout'));
  upstreamSocket.on('error', (err) => {
    if (!handshakeDone) rejectUpgrade(clientSocket, 502, `Upstream Error: ${err.message}`);
    cleanup('upstream_error');
  });
  clientSocket.on('error', () => cleanup('client_error'));
  clientSocket.on('close', () => cleanup('client_closed'));
  upstreamSocket.on('close', () => cleanup('upstream_closed'));

  upstreamSocket.on('connect', () => {
    const wsProto = (req.headers['sec-websocket-protocol'] || 'binary').trim();
    const lines = [
      `GET ${upstreamPath} HTTP/1.1`,
      `Host: ${upstreamHost}:${upstreamPort}`,
      `Authorization: Bearer ${agentToken}`,
      'Upgrade: websocket',
      'Connection: Upgrade',
      `Sec-WebSocket-Key: ${wsKey}`,
      'Sec-WebSocket-Version: 13',
    ];
    if (wsProto) lines.push(`Sec-WebSocket-Protocol: ${wsProto}`);
    upstreamSocket.write(`${lines.join('\r\n')}\r\n\r\n`);
  });

  upstreamSocket.on('data', (chunk) => {
    if (handshakeDone) return;
    handshakeBuf = Buffer.concat([handshakeBuf, chunk]);
    const sepIdx = handshakeBuf.indexOf('\r\n\r\n');
    if (sepIdx < 0) {
      if (handshakeBuf.length > 32768) {
        rejectUpgrade(clientSocket, 502, 'Upstream Handshake Too Large');
        upstreamSocket.destroy();
      }
      return;
    }

    const headerPart = handshakeBuf.subarray(0, sepIdx + 4);
    const leftover = handshakeBuf.subarray(sepIdx + 4);
    const statusLine = headerPart.toString('ascii').split('\r\n', 1)[0] || '';
    if (!statusLine.includes(' 101 ')) {
      rejectUpgrade(clientSocket, 502, 'Upstream Rejected WebSocket Upgrade');
      upstreamSocket.destroy();
      return;
    }

    handshakeDone = true;
    activeConsoleSockets.add(connRecord);
    writeAuditEvent({
      eventType: 'console_connected',
      actorRole: connRecord.role,
      actorId: connRecord.actorId,
      clientIp: connRecord.clientIp,
      vmid: connRecord.vmid,
      sessionId: connRecord.assignmentId,
      outcome: 'ok',
      detail: `Authenticated noVNC WebSocket connected to VM ${connRecord.vmid}`,
    });

    clientSocket.write(headerPart);
    if (leftover.length > 0) clientSocket.write(leftover);
    if (head && head.length > 0) upstreamSocket.write(head);

    // Full-duplex binary WebSocket tunnel (zero frame alteration)
    upstreamSocket.pipe(clientSocket);
    clientSocket.pipe(upstreamSocket);
  });
});

if (!validateStartupConfig()) {
  process.exitCode = 1;
} else {
  loadPersistentAssignments();
  loadAuditChainHead();
  const reaperTimer = setInterval(() => {
    runExpiryReaper().catch((err) => {
      console.error(`Session reaper error: ${err instanceof Error ? err.message : String(err)}`);
    });
  }, reaperIntervalMs);
  reaperTimer.unref();

  server.listen(port, host, () => {
    console.log(`CyberBodha laptop lab-control server: http://${host}:${port}`);
    console.log(`  Upstream Proxmox agent (server-side only): ${agentUrl} (node=${expectedNode}, storage=${expectedStorage})`);
    console.log(
      `  Power controls: ${powerControlsEnabled ? 'ENABLED' : 'DISABLED (Acceptance Mode — set LAB_ENABLE_POWER_CONTROLS=1 when ready)'} | Auto-shutdown on expiry: ${autoShutdownEnabled && powerControlsEnabled ? 'ENABLED' : 'DISABLED'}`
    );
    console.log(`  Allowlisted VMIDs: ${[...allowedVmids].join(', ')} (inventory + authenticated noVNC WS proxy${powerControlsEnabled ? ' + start/graceful shutdown' : ''})`);
    console.log(
      `  Persistent state & hash-chained audit dir: ${dataDir} (loaded ${learnerAssignments.size} learner assignment(s), audit seq=${auditLastSeq}${auditSyslogHost ? `, syslog->${auditSyslogHost}:${auditSyslogPort}` : ''})`
    );
    console.log(`  Cookie Secure mode: ${cookieSecureMode} (auto sets Secure behind Tailscale Serve HTTPS)`);
    console.log(
      hasPortalDist
        ? `  Serving built CyberBodha portal from: ${portalDistDir} (standalone admin console at /console)`
        : `  Portal dist not found at ${portalDistDir}; run 'npm run build' to serve the full React portal (standalone admin console at /)`
    );
    if (!agentToken) {
      console.warn('  WARNING: PVE_LAB_AGENT_TOKEN is not set. Inventory/VM/console actions will fail until configured.');
    }
    if (!passwordProvided) {
      console.log('');
      console.log(`  Admin console login (generated once for this run — copy now):`);
      console.log(`    Username: ${consoleUser}`);
      console.log(`    Password: ${consolePassword}`);
      console.log('');
    }
  });
}
