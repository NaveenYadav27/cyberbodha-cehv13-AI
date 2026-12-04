#!/usr/bin/env node
/**
 * Generates an ECDSA P-256 (ES256) JWK keypair for CyberBodha Ethical Academy offline leases.
 * - Store the PRIVATE JWK exclusively in Cloudflare Pages Secret `OFFLINE_LEASE_SIGNING_PRIVATE_JWK`.
 * - Pin the PUBLIC JWK inside the build via `VITE_OFFLINE_LEASE_PUBLIC_JWKS` (JSON array supporting
 *   controlled key rotation) or `VITE_OFFLINE_LEASE_PUBLIC_JWK`. NEVER put the private key in VITE_*.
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
console.log('\n=== VITE_OFFLINE_LEASE_PUBLIC_JWKS (Build-Pinned Trusted Keyset, Supports Rotation) ===');
console.log(JSON.stringify([publicJwk]));
console.log('\n=== VITE_OFFLINE_LEASE_PUBLIC_JWK (Single Build-Pinned Key) ===');
console.log(JSON.stringify(publicJwk));
