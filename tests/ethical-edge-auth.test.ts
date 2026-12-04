import { describe, it, expect, beforeEach } from 'vitest';
import {
  base64UrlEncode,
  CEHV13_REQUIRED_COURSE,
  clearEthicalJwksCache,
  type EthicalKvLike,
  type EthicalPagesEnv,
  type OfflineLeaseClaims,
  type PublicEcJwk,
} from '../functions/_lib/auth.ts';
import { handleEthicalEdgeMiddleware } from '../functions/_middleware.ts';
import { handleEthicalLogin } from '../functions/auth/login.ts';
import { handleEthicalCallback } from '../functions/auth/callback.ts';
import { handleEthicalLogout } from '../functions/auth/logout.ts';
import { handleEthicalSessionStatus } from '../functions/api/auth/session.ts';
import { handleLeasePublicKey } from '../functions/api/auth/lease-key.ts';
import { handleEthicalProgressRequest } from '../functions/api/progress.ts';
import {
  clearStoredOfflineLeaseBundle,
  loadStoredOfflineLeaseBundle,
  probeEthicalSession,
  saveStoredOfflineLeaseBundle,
  verifyOfflineLeaseToken,
} from '../src/lib/ecosystemAuth.ts';
import { loadStudentState, saveStudentState } from '../src/storage/db.ts';
import type { StudentState } from '../src/types/app.ts';
import { SUPPLEMENTARY_CURRICULUM_NODES } from '../src/data/curriculum.ts';
import { LABS_CATALOG } from '../src/data/labsData.ts';
import { KNOWLEDGE_QUESTIONS } from '../src/data/assessmentData.ts';

async function createSigner(kid = 'eth-test-key-1') {
  const pair = await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign', 'verify']
  );
  const pubJwk = {
    ...(await crypto.subtle.exportKey('jwk', pair.publicKey)),
    kid,
    alg: 'ES256',
    use: 'sig',
  } as PublicEcJwk;
  const privJwk = {
    ...(await crypto.subtle.exportKey('jwk', pair.privateKey)),
    kid,
    alg: 'ES256',
    use: 'sig',
  };
  async function sign(
    payload: Record<string, unknown>,
    typ = 'at+jwt',
    headerOverrides: Record<string, unknown> = {}
  ): Promise<string> {
    const enc = new TextEncoder();
    const h = base64UrlEncode(
      enc.encode(JSON.stringify({ alg: 'ES256', typ, kid, ...headerOverrides }))
    );
    const p = base64UrlEncode(enc.encode(JSON.stringify(payload)));
    const s = await crypto.subtle.sign(
      { name: 'ECDSA', hash: 'SHA-256' },
      pair.privateKey,
      enc.encode(`${h}.${p}`)
    );
    return `${h}.${p}.${base64UrlEncode(new Uint8Array(s))}`;
  }
  return { pubJwk, privJwk, sign };
}

function getCookiePair(res: Response, name: string): string {
  const cookies = res.headers.getSetCookie?.() ?? [];
  for (const h of cookies) {
    if (h.startsWith(`${name}=`)) {
      const semi = h.indexOf(';');
      return semi >= 0 ? h.slice(0, semi) : h;
    }
  }
  throw new Error(`Missing Set-Cookie for ${name}`);
}

function createMemoryKv(): EthicalKvLike & { store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    async get(key: string) {
      return store.get(key) ?? null;
    },
    async put(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe('Ethical Academy (CEH v13 AI) — Edge OIDC, Course Isolation, ES256 Offline Lease & Progress Sync', () => {
  let signer: Awaited<ReturnType<typeof createSigner>>;
  let rogueSigner: Awaited<ReturnType<typeof createSigner>>;
  let leaseKeySigner: Awaited<ReturnType<typeof createSigner>>;
  let kv: ReturnType<typeof createMemoryKv>;
  let env: EthicalPagesEnv;

  const userStates = new Map<
    string,
    {
      email: string;
      name: string;
      roles: string[];
      authorized: boolean;
      reason: string;
      activeCourses: string[];
      expiresAt?: string | null;
      revokedReason?: string | null;
      bypassRole?: string;
    }
  >();
  const authCodes = new Map<string, { sub: string; nonce: string }>();

  function createMockFetcher(): typeof fetch {
    return async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === 'https://auth.cyberbodha.com/.well-known/jwks.json') {
        return new Response(JSON.stringify({ keys: [signer.pubJwk] }), { status: 200 });
      }
      if (url === 'https://auth.cyberbodha.com/oauth/token') {
        const body = new URLSearchParams(String(init?.body || ''));
        expect(body.get('client_id')).toBe('ethicalacademy');
        expect(body.get('client_secret')).toBe('eth-client-secret');
        expect((body.get('code_verifier') || '').length).toBeGreaterThanOrEqual(43);

        const code = body.get('code') || '';
        const pending = authCodes.get(code);
        if (!pending) return new Response(JSON.stringify({ error: 'invalid_grant' }), { status: 400 });
        authCodes.delete(code);

        const u = userStates.get(pending.sub)!;
        const now = Math.floor(Date.now() / 1000);
        const accessToken = await signer.sign({
          iss: 'https://auth.cyberbodha.com',
          sub: pending.sub,
          aud: 'ethicalacademy',
          client_id: 'ethicalacademy',
          iat: now,
          exp: now + 600,
          email: u.email,
          name: u.name,
          roles: u.roles,
          entitlement_version: 2,
          token_use: 'access',
        });
        const idToken = await signer.sign(
          {
            iss: 'https://auth.cyberbodha.com',
            sub: pending.sub,
            aud: 'ethicalacademy',
            iat: now,
            exp: now + 600,
            nonce: pending.nonce,
            email: u.email,
            name: u.name,
            roles: u.roles,
          },
          'JWT'
        );
        return new Response(
          JSON.stringify({
            token_type: 'Bearer',
            access_token: accessToken,
            id_token: idToken,
            refresh_token: `ref-${pending.sub}`,
            expires_in: 600,
          }),
          { status: 200 }
        );
      }
      if (url === 'https://auth.cyberbodha.com/api/v1/entitlements/verify') {
        const headers = new Headers(init?.headers);
        if (headers.get('x-service-key') !== 'eth-svc-key') {
          return new Response(JSON.stringify({ error: 'unauthorized_service' }), { status: 401 });
        }
        const payload = JSON.parse(String(init?.body || '{}')) as {
          subject: string;
          course_slug?: string;
        };
        // Verify Ethical Academy requests the EXACT CEHv13 AI course slug (never VAPT)
        expect(payload.course_slug).toBe(CEHV13_REQUIRED_COURSE);

        const u = userStates.get(payload.subject);
        if (!u) {
          return new Response(JSON.stringify({ authorized: false, reason: 'user_not_found', active_courses: [] }), {
            status: 200,
          });
        }
        return new Response(
          JSON.stringify({
            authorized: u.authorized,
            reason: u.reason,
            active_courses: u.activeCourses,
            matched_courses: u.authorized ? [CEHV13_REQUIRED_COURSE] : [],
            expires_at: u.expiresAt ?? null,
            revoked_reason: u.revokedReason ?? null,
            bypass_role: u.bypassRole,
            entitlement_version: 2,
          }),
          { status: 200 }
        );
      }
      return new Response('Not Found', { status: 404 });
    };
  }

  async function loginStudent(sub: string): Promise<string> {
    const loginRes = await handleEthicalLogin(
      new Request('https://ethicalacademy.cyberbodha.com/auth/login?returnTo=%2F'),
      env
    );
    expect(loginRes.status).toBe(302);
    const loc = new URL(loginRes.headers.get('location')!);
    expect(loc.searchParams.get('code_challenge_method')).toBe('S256');
    for (const c of loginRes.headers.getSetCookie?.() ?? []) {
      expect(c.toLowerCase()).not.toContain('domain=');
      expect(c.toLowerCase()).toContain('httponly');
    }

    const txCookie = getCookiePair(loginRes, '__Host-cb_eth_oidc_tx');
    const state = loc.searchParams.get('state')!;
    const nonce = loc.searchParams.get('nonce')!;
    const code = `eth-code-${sub}-${Date.now()}`;
    authCodes.set(code, { sub, nonce });

    const cbRes = await handleEthicalCallback(
      new Request(
        `https://ethicalacademy.cyberbodha.com/auth/callback?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`,
        { headers: { cookie: txCookie } }
      ),
      env,
      createMockFetcher()
    );
    expect(cbRes.status).toBe(302);
    for (const c of cbRes.headers.getSetCookie?.() ?? []) {
      expect(c.toLowerCase()).not.toContain('domain=');
    }
    return getCookiePair(cbRes, '__Host-cb_eth_session');
  }

  beforeEach(async () => {
    clearEthicalJwksCache();
    signer = await createSigner('eth-test-key-1');
    rogueSigner = await createSigner('eth-test-key-1');
    leaseKeySigner = await createSigner('cb-ceh-lease-es256-test');
    kv = createMemoryKv();
    userStates.clear();
    authCodes.clear();
    env = {
      AUTH_ISSUER_URL: 'https://auth.cyberbodha.com',
      AUTH_CLIENT_ID: 'ethicalacademy',
      AUTH_CLIENT_SECRET: 'eth-client-secret',
      AUTH_SESSION_SECRET: 'ethical-academy-session-secret-32-bytes-minimum',
      AUTH_SERVICE_KEY: 'eth-svc-key',
      OFFLINE_LEASE_SIGNING_PRIVATE_JWK: JSON.stringify(leaseKeySigner.privJwk),
      OFFLINE_LEASE_MAX_HOURS: '24',
      ETHICAL_PROGRESS_KV: kv,
    };
  });

  it('1. Preserves existing CEH v13 AI modules, 9 guided labs, assessments, and student IndexedDB/localStorage progress', async () => {
    expect(SUPPLEMENTARY_CURRICULUM_NODES.length).toBeGreaterThan(0);
    expect(LABS_CATALOG).toHaveLength(9);
    expect(KNOWLEDGE_QUESTIONS).toHaveLength(10);

    // Verify existing student state persistence remains intact and isolated from offline lease clearing
    const memStorage = new Map<string, string>();
    (globalThis as Record<string, unknown>).localStorage = {
      getItem: (k: string) => memStorage.get(k) ?? null,
      setItem: (k: string, v: string) => memStorage.set(k, v),
      removeItem: (k: string) => memStorage.delete(k),
    };

    const sampleProgress = {
      studentName: 'Existing CEH Learner',
      activeRoute: 'labs',
      completedLabs: ['lab-01', 'lab-02'],
    } as unknown as StudentState;

    const saved = await saveStudentState(sampleProgress);
    expect(saved.ok).toBe(true);

    // Clearing the offline auth lease MUST NOT touch or delete student progress data
    clearStoredOfflineLeaseBundle();

    const loaded = await loadStudentState();
    expect(loaded.state).not.toBeNull();
    expect((loaded.state as unknown as { studentName: string }).studentName).toBe('Existing CEH Learner');
    expect((loaded.state as unknown as { completedLabs: string[] }).completedLabs).toEqual(['lab-01', 'lab-02']);
  });

  it('2. Blocks direct URL/asset/API bypass and cross-academy / ID-for-access token substitution at Cloudflare Edge', async () => {
    const fetcher = createMockFetcher();
    let nextCalled = false;
    const next = async () => {
      nextCalled = true;
      return new Response('<html>PROTECTED APP</html>', { status: 200 });
    };

    // Unauthenticated direct URL access to root or protected bundle -> 401 Gate (app NOT served)
    const unauthHtml = await handleEthicalEdgeMiddleware(
      { request: new Request('https://ethicalacademy.cyberbodha.com/'), env, next },
      fetcher
    );
    expect(unauthHtml.status).toBe(401);
    expect(nextCalled).toBe(false);
    expect(await unauthHtml.text()).toContain('Sign in to CyberBodha Ethical Academy');

    const unauthAsset = await handleEthicalEdgeMiddleware(
      { request: new Request('https://ethicalacademy.cyberbodha.com/assets/index.js'), env, next },
      fetcher
    );
    expect(unauthAsset.status).toBe(401);
    expect(nextCalled).toBe(false);

    const now = Math.floor(Date.now() / 1000);

    // Forged ES256 signature -> 401
    const forgedToken = await rogueSigner.sign({
      iss: 'https://auth.cyberbodha.com',
      sub: 'hacker',
      aud: 'ethicalacademy',
      iat: now,
      exp: now + 600,
      roles: ['admin'],
      token_use: 'access',
    });
    const rForged = await handleEthicalEdgeMiddleware(
      {
        request: new Request('https://ethicalacademy.cyberbodha.com/api/progress', {
          headers: { authorization: `Bearer ${forgedToken}` },
        }),
        env,
        next,
      },
      fetcher
    );
    expect(rForged.status).toBe(401);

    // Cross-academy substitution: socacademy token -> 401
    const socAudToken = await signer.sign({
      iss: 'https://auth.cyberbodha.com',
      sub: 'soc-user',
      aud: 'socacademy',
      iat: now,
      exp: now + 600,
      roles: ['student'],
      token_use: 'access',
    });
    const rSocAud = await handleEthicalEdgeMiddleware(
      {
        request: new Request('https://ethicalacademy.cyberbodha.com/api/progress', {
          headers: { authorization: `Bearer ${socAudToken}` },
        }),
        env,
        next,
      },
      fetcher
    );
    expect(rSocAud.status).toBe(401);

    // Cross-academy substitution: cyberbodha-website token -> 401
    const webAudToken = await signer.sign({
      iss: 'https://auth.cyberbodha.com',
      sub: 'web-user',
      aud: 'cyberbodha-website',
      iat: now,
      exp: now + 600,
      roles: ['student'],
      token_use: 'access',
    });
    const rWebAud = await handleEthicalEdgeMiddleware(
      {
        request: new Request('https://ethicalacademy.cyberbodha.com/api/progress', {
          headers: { authorization: `Bearer ${webAudToken}` },
        }),
        env,
        next,
      },
      fetcher
    );
    expect(rWebAud.status).toBe(401);

    // ID token substituted as Bearer access token -> 401
    const idTokenAsBearer = await signer.sign(
      {
        iss: 'https://auth.cyberbodha.com',
        sub: 'stu-id-only',
        aud: 'ethicalacademy',
        iat: now,
        exp: now + 600,
        nonce: 'abc',
      },
      'JWT'
    );
    const rIdToken = await handleEthicalEdgeMiddleware(
      {
        request: new Request('https://ethicalacademy.cyberbodha.com/api/progress', {
          headers: { authorization: `Bearer ${idTokenAsBearer}` },
        }),
        env,
        next,
      },
      fetcher
    );
    expect(rIdToken.status).toBe(401);
  });

  it('3. Enforces exact ceh-v13-ai-ethical-hacking course isolation (denies VAPT-only and SOC-only with HTTP 403), expiry, revocation, and progress isolation', async () => {
    const fetcher = createMockFetcher();
    userStates.set('stu-ceh-1', {
      email: 'ceh1@cyberbodha.com',
      name: 'CEH Learner 1',
      roles: ['student'],
      authorized: true,
      reason: 'active',
      activeCourses: [CEHV13_REQUIRED_COURSE],
      expiresAt: '2028-01-01T00:00:00.000Z',
    });
    userStates.set('stu-ceh-2', {
      email: 'ceh2@cyberbodha.com',
      name: 'CEH Learner 2',
      roles: ['student'],
      authorized: true,
      reason: 'active',
      activeCourses: [CEHV13_REQUIRED_COURSE],
    });
    userStates.set('stu-vapt-only', {
      email: 'vaptonly@cyberbodha.com',
      name: 'VAPT Only Student',
      roles: ['student'],
      authorized: false,
      reason: 'not_enrolled',
      activeCourses: ['vapt-professional'],
    });
    // Defense-in-depth test: even if an upstream response falsely returned authorized=true without ceh-v13-ai-ethical-hacking
    userStates.set('stu-vapt-defense', {
      email: 'vaptdef@cyberbodha.com',
      name: 'VAPT Defense Check',
      roles: ['student'],
      authorized: true,
      reason: 'active',
      activeCourses: ['vapt-professional'],
    });
    userStates.set('stu-soc-only', {
      email: 'soconly@cyberbodha.com',
      name: 'SOC Only Student',
      roles: ['student'],
      authorized: false,
      reason: 'not_enrolled',
      activeCourses: ['soc-analyst-professional'],
    });

    const ceh1Cookie = await loginStudent('stu-ceh-1');
    const ceh2Cookie = await loginStudent('stu-ceh-2');
    const vaptCookie = await loginStudent('stu-vapt-only');
    const vaptDefenseCookie = await loginStudent('stu-vapt-defense');
    const socCookie = await loginStudent('stu-soc-only');

    // Valid CEHv13 AI student loads app via Edge middleware
    const okRes = await handleEthicalEdgeMiddleware(
      {
        request: new Request('https://ethicalacademy.cyberbodha.com/', { headers: { cookie: ceh1Cookie } }),
        env,
        next: async () => new Response('<html>CEH_APP_OK</html>', { status: 200 }),
      },
      fetcher
    );
    expect(okRes.status).toBe(200);
    expect(await okRes.text()).toContain('CEH_APP_OK');

    // VAPT-only student is STRICTLY DENIED HTTP 403 on HTML, API, and session
    let vaptNextCalled = false;
    const vaptHtml = await handleEthicalEdgeMiddleware(
      {
        request: new Request('https://ethicalacademy.cyberbodha.com/', { headers: { cookie: vaptCookie } }),
        env,
        next: async () => {
          vaptNextCalled = true;
          return new Response('SHOULD_NOT_SERVE', { status: 200 });
        },
      },
      fetcher
    );
    expect(vaptHtml.status).toBe(403);
    expect(vaptNextCalled).toBe(false);

    const vaptApi = await handleEthicalProgressRequest(
      new Request('https://ethicalacademy.cyberbodha.com/api/progress', { headers: { cookie: vaptCookie } }),
      env,
      fetcher
    );
    expect(vaptApi.status).toBe(403);

    const vaptSess = await handleEthicalSessionStatus(
      new Request('https://ethicalacademy.cyberbodha.com/api/auth/session', { headers: { cookie: vaptCookie } }),
      env,
      fetcher
    );
    const vaptSessJson = (await vaptSess.json()) as { authorized: boolean; offlineLeaseToken: string | null };
    expect(vaptSessJson.authorized).toBe(false);
    expect(vaptSessJson.offlineLeaseToken).toBeNull();

    // Defense-in-depth: VAPT-only active_courses cannot bypass exact course check
    const vaptDefenseRes = await handleEthicalEdgeMiddleware(
      {
        request: new Request('https://ethicalacademy.cyberbodha.com/api/progress', {
          headers: { cookie: vaptDefenseCookie },
        }),
        env,
        next: async () => new Response('OK', { status: 200 }),
      },
      fetcher
    );
    expect(vaptDefenseRes.status).toBe(403);
    expect(((await vaptDefenseRes.json()) as { reason: string }).reason).toBe('course_scope_mismatch');

    // SOC-only student is DENIED at Edge (403, app never served)
    let socNextCalled = false;
    const socBlocked = await handleEthicalEdgeMiddleware(
      {
        request: new Request('https://ethicalacademy.cyberbodha.com/', { headers: { cookie: socCookie } }),
        env,
        next: async () => {
          socNextCalled = true;
          return new Response('SHOULD_NOT_SERVE', { status: 200 });
        },
      },
      fetcher
    );
    expect(socBlocked.status).toBe(403);
    expect(socNextCalled).toBe(false);

    // Online progress sync: Student 1 saves progress -> Student 2 cannot read it (strict IDOR isolation)
    const putProg = await handleEthicalProgressRequest(
      new Request('https://ethicalacademy.cyberbodha.com/api/progress', {
        method: 'PUT',
        headers: { cookie: ceh1Cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ state: { labsCompleted: 4, studentId: 'spoofed-stu-ceh-2' } }),
      }),
      env,
      fetcher
    );
    expect(putProg.status).toBe(200);

    const getProg1 = await handleEthicalProgressRequest(
      new Request('https://ethicalacademy.cyberbodha.com/api/progress', { headers: { cookie: ceh1Cookie } }),
      env,
      fetcher
    );
    const body1 = (await getProg1.json()) as { found: boolean; subject: string; state: { labsCompleted: number } };
    expect(body1.found).toBe(true);
    expect(body1.subject).toBe('stu-ceh-1');
    expect(body1.state.labsCompleted).toBe(4);

    const getProg2 = await handleEthicalProgressRequest(
      new Request('https://ethicalacademy.cyberbodha.com/api/progress', { headers: { cookie: ceh2Cookie } }),
      env,
      fetcher
    );
    expect(((await getProg2.json()) as { found: boolean }).found).toBe(false);

    // Expired enrollment -> 403
    userStates.set('stu-ceh-1', {
      ...userStates.get('stu-ceh-1')!,
      authorized: false,
      reason: 'expired',
      activeCourses: [],
    });
    const expRes = await handleEthicalEdgeMiddleware(
      {
        request: new Request('https://ethicalacademy.cyberbodha.com/api/progress', {
          headers: { cookie: ceh1Cookie },
        }),
        env,
        next: async () => new Response('OK', { status: 200 }),
      },
      fetcher
    );
    expect(expRes.status).toBe(403);
    expect(((await expRes.json()) as { reason: string }).reason).toBe('expired');

    // Revoked enrollment -> immediately denied online (403)
    userStates.set('stu-ceh-1', {
      ...userStates.get('stu-ceh-1')!,
      authorized: false,
      reason: 'revoked',
      revokedReason: 'Admin revoked CEH access',
    });
    const revRes = await handleEthicalEdgeMiddleware(
      {
        request: new Request('https://ethicalacademy.cyberbodha.com/', { headers: { cookie: ceh1Cookie } }),
        env,
        next: async () => new Response('OK', { status: 200 }),
      },
      fetcher
    );
    expect(revRes.status).toBe(403);
    expect(await revRes.text()).toContain('Revoked');

    // Logout clears cookie and redirects to auth.cyberbodha.com/oauth/logout
    const logoutRes = await handleEthicalLogout(
      new Request('https://ethicalacademy.cyberbodha.com/auth/logout', { headers: { cookie: ceh2Cookie } }),
      env
    );
    expect(logoutRes.status).toBe(302);
    expect(logoutRes.headers.get('location')).toContain('https://auth.cyberbodha.com/oauth/logout');
  });

  it('4. Cryptographically verifies ES256 asymmetric offline leases and rejects forged, modified, wrong-course, malformed, and expired leases', async () => {
    const fetcher = createMockFetcher();
    userStates.set('stu-offline', {
      email: 'offline@cyberbodha.com',
      name: 'Offline Learner',
      roles: ['student'],
      authorized: true,
      reason: 'active',
      activeCourses: [CEHV13_REQUIRED_COURSE],
      expiresAt: '2028-01-01T00:00:00.000Z',
    });
    const cookie = await loginStudent('stu-offline');

    // Public key endpoint exposes ONLY public JWK (never private `d`)
    const keyRes = await handleLeasePublicKey(env);
    expect(keyRes.status).toBe(200);
    const keyJson = (await keyRes.json()) as { keys: Array<Record<string, unknown>> };
    expect(keyJson.keys).toHaveLength(1);
    expect(keyJson.keys[0]!.kty).toBe('EC');
    expect(keyJson.keys[0]!.crv).toBe('P-256');
    expect(keyJson.keys[0]!.d).toBeUndefined();

    // Online session mints an ES256 asymmetric signed offline lease
    const sessRes = await handleEthicalSessionStatus(
      new Request('https://ethicalacademy.cyberbodha.com/api/auth/session', { headers: { cookie } }),
      env,
      fetcher
    );
    expect(sessRes.status).toBe(200);
    const sessJson = (await sessRes.json()) as {
      authorized: boolean;
      offlineLeaseToken: string;
      offlineLeasePublicJwk: PublicEcJwk;
      offlineLease: OfflineLeaseClaims;
    };
    expect(sessJson.authorized).toBe(true);
    expect(typeof sessJson.offlineLeaseToken).toBe('string');
    expect(sessJson.offlineLeasePublicJwk.kid).toBe('cb-ceh-lease-es256-test');
    expect((sessJson.offlineLeasePublicJwk as unknown as Record<string, unknown>).d).toBeUndefined();
    expect(sessJson.offlineLease.course_slugs).toEqual([CEHV13_REQUIRED_COURSE]);

    const { offlineLeaseToken: validToken, offlineLeasePublicJwk: pubJwk, offlineLease: claims } = sessJson;

    // (a) Valid ES256 lease passes full cryptographic + claims check
    const validCheck = await verifyOfflineLeaseToken(validToken, pubJwk, CEHV13_REQUIRED_COURSE, Date.now());
    expect(validCheck.valid).toBe(true);
    if (validCheck.valid) {
      expect(validCheck.claims.sub).toBe('stu-offline');
      expect(validCheck.claims.entitlement_version).toBe(2);
    }

    // (b) Forged lease signed by attacker key with identical kid is REJECTED
    const rogueLeaseSigner = await createSigner(pubJwk.kid);
    const forgedLease = await rogueLeaseSigner.sign(claims as unknown as Record<string, unknown>, 'cb-offline-lease+jwt');
    const forgedCheck = await verifyOfflineLeaseToken(forgedLease, pubJwk, CEHV13_REQUIRED_COURSE, Date.now());
    expect(forgedCheck).toEqual({ valid: false, reason: 'invalid_signature' });

    // (c) Modified lease expiry (`exp` tampered in payload without private key) is REJECTED
    const [hdr, , sig] = validToken.split('.');
    const tamperedExpPayload = base64UrlEncode(
      new TextEncoder().encode(JSON.stringify({ ...claims, exp: claims.exp + 365 * 86400 }))
    );
    const tamperedExpToken = `${hdr}.${tamperedExpPayload}.${sig}`;
    const tamperedExpCheck = await verifyOfflineLeaseToken(tamperedExpToken, pubJwk, CEHV13_REQUIRED_COURSE, Date.now());
    expect(tamperedExpCheck).toEqual({ valid: false, reason: 'invalid_signature' });

    // (d) Valid server signature carrying wrong course (`vapt-professional`) is REJECTED for CEHv13 AI
    const vaptSignedLease = await leaseKeySigner.sign(
      { ...claims, course_slugs: ['vapt-professional'] },
      'cb-offline-lease+jwt'
    );
    const wrongCourseCheck = await verifyOfflineLeaseToken(vaptSignedLease, pubJwk, CEHV13_REQUIRED_COURSE, Date.now());
    expect(wrongCourseCheck).toEqual({ valid: false, reason: 'wrong_course' });

    // (e) Malformed lease is REJECTED
    expect(await verifyOfflineLeaseToken('not-a-jwt', pubJwk)).toEqual({
      valid: false,
      reason: 'malformed_lease',
    });

    // (f) Disconnected offline lease expiry (> 25 hours later) is REJECTED
    const expiredCheck = await verifyOfflineLeaseToken(
      validToken,
      pubJwk,
      CEHV13_REQUIRED_COURSE,
      Date.now() + 25 * 3600 * 1000
    );
    expect(expiredCheck.valid).toBe(false);
    expect(expiredCheck.reason).toBe('lease_expired');

    // (g) Expired enrollment (`enrollment_exp <= now`) is REJECTED
    const nowSec = Math.floor(Date.now() / 1000);
    const enrollExpiredLease = await leaseKeySigner.sign(
      { ...claims, iat: nowSec - 7200, exp: nowSec + 3600, enrollment_exp: nowSec - 60 },
      'cb-offline-lease+jwt'
    );
    const enrollExpCheck = await verifyOfflineLeaseToken(enrollExpiredLease, pubJwk, CEHV13_REQUIRED_COURSE, Date.now());
    expect(enrollExpCheck.valid).toBe(false);
    expect(enrollExpCheck.reason).toBe('enrollment_expired');

    // (h) Private JWK accidentally passed to client verifier is REJECTED
    const privJwkCheck = await verifyOfflineLeaseToken(
      validToken,
      leaseKeySigner.privJwk as unknown as PublicEcJwk
    );
    expect(privJwkCheck).toEqual({ valid: false, reason: 'invalid_public_key' });

    // (i) Browser localStorage lifecycle: offline valid -> offline tampered rejected -> online revocation purges lease
    const memStorage = new Map<string, string>();
    (globalThis as Record<string, unknown>).localStorage = {
      getItem: (k: string) => memStorage.get(k) ?? null,
      setItem: (k: string, v: string) => memStorage.set(k, v),
      removeItem: (k: string) => memStorage.delete(k),
    };

    saveStoredOfflineLeaseBundle(validToken, pubJwk);
    expect(loadStoredOfflineLeaseBundle().token).toBe(validToken);

    // Offline probe with valid ES256 lease -> offline_leased
    const offlineOk = await probeEthicalSession(async () => {
      throw new TypeError('Failed to fetch');
    });
    expect(offlineOk.mode).toBe('offline_leased');
    expect(offlineOk.authorized).toBe(true);
    expect(offlineOk.user?.sub).toBe('stu-offline');

    // Offline probe after localStorage tampering -> offline_lease_expired (invalid_signature)
    saveStoredOfflineLeaseBundle(tamperedExpToken, pubJwk);
    const offlineTampered = await probeEthicalSession(async () => {
      throw new TypeError('Failed to fetch');
    });
    expect(offlineTampered.mode).toBe('offline_lease_expired');
    expect(offlineTampered.authorized).toBe(false);
    expect(offlineTampered.reason).toBe('invalid_signature');

    // Online revocation immediately purges cached lease & public JWK
    saveStoredOfflineLeaseBundle(validToken, pubJwk);
    const deniedProbe = await probeEthicalSession(async () =>
      new Response(
        JSON.stringify({
          onlineProtectedMode: true,
          authenticated: true,
          authorized: false,
          reason: 'revoked',
          user: { sub: 'stu-offline', email: 'offline@cyberbodha.com', name: 'Offline', roles: ['student'] },
          offlineLeaseToken: null,
          offlineLeasePublicJwk: null,
          offlineLease: null,
        }),
        { status: 200 }
      )
    );
    expect(deniedProbe.mode).toBe('online_denied');
    expect(deniedProbe.authorized).toBe(false);
    expect(loadStoredOfflineLeaseBundle().token).toBeNull();
  });
});
