import {
  resolveEthicalAuthConfig,
  resolveEthicalSession,
  verifyCehEntitlementLive,
  type EthicalPagesEnv,
} from '../_lib/auth.ts';

function json(body: unknown, status = 200, extraHeaders?: Headers): Response {
  const headers = extraHeaders ? new Headers(extraHeaders) : new Headers();
  headers.set('content-type', 'application/json; charset=utf-8');
  headers.set('cache-control', 'no-store');
  return new Response(JSON.stringify(body), { status, headers });
}

/**
 * Online Student Progress Synchronization API (`GET /api/progress`, `PUT /api/progress`).
 *
 * Security controls:
 * - Requires verified OIDC session AND live CEH v13 AI entitlement from auth.cyberbodha.com.
 * - Storage key is strictly derived from server-verified `session.user.sub` (zero IDOR;
 *   any userId/studentId supplied by the browser is ignored for authorization & storage scoping).
 */
export async function handleEthicalProgressRequest(
  request: Request,
  env: EthicalPagesEnv,
  fetcher: typeof fetch = fetch
): Promise<Response> {
  const cfg = resolveEthicalAuthConfig(env);
  if (!cfg.configured) {
    return json({ synced: false, reason: 'auth_not_configured' }, 503);
  }

  const { session, refreshedCookie, clearedCookie } = await resolveEthicalSession(request, env, fetcher);
  const headers = new Headers();
  if (refreshedCookie) headers.append('set-cookie', refreshedCookie);
  if (clearedCookie) headers.append('set-cookie', clearedCookie);

  if (!session) {
    return json({ error: 'unauthorized', message: 'Authentication required.' }, 401, headers);
  }

  const entitlement = await verifyCehEntitlementLive(session.user.sub, env, fetcher);
  if (!entitlement.authorized) {
    return json(
      {
        error: 'forbidden',
        code: 'ENTITLEMENT_DENIED',
        reason: entitlement.reason,
        revokedReason: entitlement.revoked_reason ?? null,
      },
      403,
      headers
    );
  }

  const kv = env.ETHICAL_PROGRESS_KV;
  if (!kv) {
    return json(
      {
        synced: false,
        reason: 'sync_storage_not_configured',
        subject: session.user.sub,
      },
      200,
      headers
    );
  }

  const storageKey = `cehv13:progress:${session.user.sub}`;
  const method = request.method.toUpperCase();

  if (method === 'GET') {
    const raw = await kv.get(storageKey);
    if (!raw) {
      return json({ synced: true, found: false, subject: session.user.sub, state: null }, 200, headers);
    }
    const parsed = JSON.parse(raw) as { updatedAt: string; state: unknown };
    return json(
      {
        synced: true,
        found: true,
        subject: session.user.sub,
        updatedAt: parsed.updatedAt,
        state: parsed.state,
      },
      200,
      headers
    );
  }

  if (method === 'PUT' || method === 'POST') {
    let body: { state?: unknown };
    try {
      body = (await request.json()) as { state?: unknown };
    } catch {
      return json({ error: 'invalid_request', message: 'Valid JSON payload required.' }, 400, headers);
    }
    if (!body || typeof body.state !== 'object' || body.state === null) {
      return json({ error: 'invalid_request', message: 'state object is required.' }, 400, headers);
    }
    const serialized = JSON.stringify({
      subject: session.user.sub,
      updatedAt: new Date().toISOString(),
      state: body.state,
    });
    if (serialized.length > 512 * 1024) {
      return json({ error: 'payload_too_large', message: 'Progress snapshot exceeds 512 KB limit.' }, 413, headers);
    }
    await kv.put(storageKey, serialized);
    return json(
      {
        synced: true,
        subject: session.user.sub,
        updatedAt: new Date().toISOString(),
      },
      200,
      headers
    );
  }

  return json({ error: 'method_not_allowed' }, 405, headers);
}

export const onRequestGet = async (context: { request: Request; env: EthicalPagesEnv }) =>
  handleEthicalProgressRequest(context.request, context.env);

export const onRequestPut = async (context: { request: Request; env: EthicalPagesEnv }) =>
  handleEthicalProgressRequest(context.request, context.env);
