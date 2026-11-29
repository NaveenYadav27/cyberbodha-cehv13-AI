#!/usr/bin/env node
// Standalone verifier for CyberBodha's SHA-256 hash-chained audit.jsonl file.
// Usage: node ops/proxmox-lab-control/verify_audit_chain.mjs [path/to/audit.jsonl]
// Exits 0 if intact, 1 if any line was edited, deleted, reordered, or corrupted.

import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = resolve(fileURLToPath(new URL('.', import.meta.url)));
const targetPath = resolve(process.argv[2] || join(__dirname, 'data', 'audit.jsonl'));

function computeHash(core) {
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

if (!existsSync(targetPath)) {
  console.log(`OK: No audit file yet at ${targetPath} (0 entries).`);
  process.exit(0);
}

const lines = readFileSync(targetPath, 'utf8')
  .split(/\r?\n/)
  .filter((line) => line.trim().length > 0);

let expectedSeq = 1;
let expectedPrev = 'GENESIS';

for (let i = 0; i < lines.length; i += 1) {
  let entry;
  try {
    entry = JSON.parse(lines[i]);
  } catch {
    console.error(`TAMPER DETECTED: Malformed JSON at line ${i + 1}.`);
    process.exit(1);
  }
  if (entry.seq !== expectedSeq) {
    console.error(`TAMPER DETECTED: Sequence gap/reorder at line ${i + 1} (expected seq=${expectedSeq}, got ${entry.seq}).`);
    process.exit(1);
  }
  if (entry.prevHash !== expectedPrev) {
    console.error(`TAMPER DETECTED: Broken prevHash link at seq=${entry.seq}.`);
    process.exit(1);
  }
  const recomputed = computeHash(entry);
  if (entry.entryHash !== recomputed) {
    console.error(`TAMPER DETECTED: entryHash mismatch at seq=${entry.seq} (content modified).`);
    process.exit(1);
  }
  expectedSeq += 1;
  expectedPrev = entry.entryHash;
}

console.log(`VERIFIED INTACT: ${lines.length} audit entry/entries verified from GENESIS to ${expectedPrev.slice(0, 16)}...`);
process.exit(0);
