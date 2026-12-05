import {
  buildHostOnlyCookie,
  parseCookies,
  resolveEthicalAuthConfig,
  sealJson,
  sessionCookieName,
  timingSafeEqual,
  txCookieName,
  unsealJson,
  verifyOidcJwt,
  type EthicalPagesEnv,
  type OidcTxState,
  type SealedEthicalSession,
} from '../_lib/auth.ts';

export async function handleEthicalCallback(
  request: Request,
  env: EthicalPagesEnv,
  fetcher: typeof fetch = fetch
): Promise<Response> {
  const cfg = resolveEthicalAuthConfig(env);
  if (!cfg.configured) {
    return new Response(JSON.stringify({ error: 'auth_not_configured' }), {
      status: 503,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  }

  const url = new URL(request.url);
  const code = url.searchParams.get('code') || '';
  const state = url.searchParams.get('state') || '';
  const cookies = parseCookies(request);
  const sealedTx = cookies[txCookieName(request)];

  if (!code || !state || !sealedTx) {
    return new Response(
      JSON.stringify({ error: 'invalid_callback', message: 'Missing code, state, or transaction cookie.' }),
      { status: 400, headers: { 'content-type': 'application/json; charset=utf-8' } }
    );
  }

  const tx = await unsealJson<OidcTxState>(sealedTx, cfg.sessionSecret);
  if (!tx || !timingSafeEqual(tx.state, state) || Date.now() - tx.created_at > 10 * 60 * 1000) {
    const headers = new Headers({ 'content-type': 'application/json; charset=utf-8' });
    headers.append('set-cookie', buildHostOnlyCookie(request, txCookieName(request), '', 0));
    return new Response(
      JSON.stringify({ error: 'invalid_state', message: 'OIDC state validation failed or expired.' }),
      { status: 400, headers }
    );
  }

  const redirectUri = `${url.origin}/auth/callback`;
  const tokenRes = await fetcher(`${cfg.issuerUrl}/oauth/token`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: cfg.clientId,
      client_secret: cfg.clientSecret,
      code,
      redirect_uri: redirectUri,
      code_verifier: tx.code_verifier,
    }),
  });

  if (!tokenRes.ok) {
    return new Response(
      JSON.stringify({ error: 'token_exchange_failed', status: tokenRes.status }),
      { status: 401, headers: { 'content-type': 'application/json; charset=utf-8' } }
    );
  }

  const tokens = (await tokenRes.json()) as {
    access_token: string;
    id_token?: string;
    refresh_token?: string;
    expires_in?: number;
  };

  const accessClaims = await verifyOidcJwt(
    tokens.access_token,
    cfg.issuerUrl,
    cfg.clientId,
    'access',
    fetcher
  );
  if (!accessClaims || typeof accessClaims['sub'] !== 'string') {
    return new Response(
      JSON.stringify({ error: 'invalid_access_token', message: 'ES256 signature or claim verification failed.' }),
      { status: 401, headers: { 'content-type': 'application/json; charset=utf-8' } }
    );
  }

  if (tokens.id_token) {
    const idClaims = await verifyOidcJwt(tokens.id_token, cfg.issuerUrl, cfg.clientId, 'id', fetcher);
    if (!idClaims || (idClaims['nonce'] && !timingSafeEqual(String(idClaims['nonce']), tx.nonce))) {
      return new Response(
        JSON.stringify({ error: 'invalid_id_token', message: 'ID token nonce or signature verification failed.' }),
        { status: 401, headers: { 'content-type': 'application/json; charset=utf-8' } }
      );
    }
  }

  const session: SealedEthicalSession = {
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token,
    expires_at: Date.now() + (tokens.expires_in ?? 600) * 1000,
    user: {
      sub: accessClaims['sub'],
      email: String(accessClaims['email'] || ''),
      name: String(accessClaims['name'] || ''),
      roles: Array.isArray(accessClaims['roles']) ? (accessClaims['roles'] as string[]) : ['student'],
      entitlement_version:
        typeof accessClaims['entitlement_version'] === 'number'
          ? accessClaims['entitlement_version']
          : undefined,
    },
  };

  const sealedSession = await sealJson(session, cfg.sessionSecret);
  const headers = new Headers({
    location: new URL(tx.return_to, url.origin).toString(),
    'cache-control': 'no-store',
  });
  headers.append('set-cookie', buildHostOnlyCookie(request, sessionCookieName(request), sealedSession, 7 * 24 * 3600));
  headers.append('set-cookie', buildHostOnlyCookie(request, txCookieName(request), '', 0));
  return new Response(null, { status: 302, headers });
}

export const onRequestGet = async (context: { request: Request; env: EthicalPagesEnv }) =>
  handleEthicalCallback(context.request, context.env);
