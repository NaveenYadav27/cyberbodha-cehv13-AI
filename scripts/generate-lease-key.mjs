#!/usr/bin/env node
/**
 * Generates an ECDSA P-256 (ES256) JWK keypair for CyberBodha Ethical Academy offline leases.
 * - Store the PRIVATE JWK in Cloudflare Pages Secret `OFFLINE_LEASE_SIGNING_PRIVATE_JWK`.
 * - Optionally pin the PUBLIC JWK in build-time `VITE_OFFLINE_LEASE_PUBLIC_JWK` (never put the private key in VITE_*).
 */
import { webcrypto } from 'node:crypto';

const subtle = webcrypto.subtle;
const pair = await subtle.generateKey(
  { name: 'ECDSA', namedCurve: 'P-256' },
  true,
  ['sign', 'verify']
);

const kid = `cb-ceh-lease-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString(36).slice(2, 8)}`;
const privateJwk = {
  ...(await subtle.exportKey('jwk', pair.privateKey)),
  kid,
  alg: 'ES256',
  use: 'sig',
};
const publicJwk = {
  ...(await subtle.exportKey('jwk', pair.publicKey)),
  kid,
  alg: 'ES256',
  use: 'sig',
};

console.log('=== OFFLINE_LEASE_SIGNING_PRIVATE_JWK (Cloudflare Pages Secret ONLY) ===');
console.log(JSON.stringify(privateJwk));
console.log('\n=== VITE_OFFLINE_LEASE_PUBLIC_JWK (Safe Public Verification Key) ===');
console.log(JSON.stringify(publicJwk));
