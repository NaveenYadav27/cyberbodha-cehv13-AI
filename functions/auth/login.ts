import {
  buildHostOnlyCookie,
  randomToken,
  resolveEthicalAuthConfig,
  sanitizeReturnTo,
  sealJson,
  sha256Base64Url,
  txCookieName,
  type EthicalPagesEnv,
  type OidcTxState,
} from '../_lib/auth.ts';

export async function handleEthicalLogin(request: Request, env: EthicalPagesEnv): Promise<Response> {
  const cfg = resolveEthicalAuthConfig(env);
  if (!cfg.configured) {
    return new Response(
      JSON.stringify({ error: 'auth_not_configured', message: 'CyberBodha OIDC is not configured.' }),
      { status: 503, headers: { 'content-type': 'application/json; charset=utf-8' } }
    );
  }

  const url = new URL(request.url);
  const returnTo = sanitizeReturnTo(url.searchParams.get('returnTo'));
  const state = randomToken(24);
  const nonce = randomToken(24);
  const codeVerifier = randomToken(48);
  const codeChallenge = await sha256Base64Url(codeVerifier);
  const redirectUri = `${url.origin}/auth/callback`;

  const sealedTx = await sealJson<OidcTxState>(
    {
      state,
      nonce,
      code_verifier: codeVerifier,
      return_to: returnTo,
      created_at: Date.now(),
    },
    cfg.sessionSecret
  );

  const authorizeUrl = new URL(`${cfg.issuerUrl}/oauth/authorize`);
  authorizeUrl.searchParams.set('client_id', cfg.clientId);
  authorizeUrl.searchParams.set('redirect_uri', redirectUri);
  authorizeUrl.searchParams.set('response_type', 'code');
  authorizeUrl.searchParams.set('scope', 'openid profile email entitlements');
  authorizeUrl.searchParams.set('state', state);
  authorizeUrl.searchParams.set('nonce', nonce);
  authorizeUrl.searchParams.set('code_challenge', codeChallenge);
  authorizeUrl.searchParams.set('code_challenge_method', 'S256');

  const headers = new Headers({
    location: authorizeUrl.toString(),
    'cache-control': 'no-store',
  });
  headers.append('set-cookie', buildHostOnlyCookie(request, txCookieName(request), sealedTx, 600));
  return new Response(null, { status: 302, headers });
}

export const onRequestGet = async (context: { request: Request; env: EthicalPagesEnv }) =>
  handleEthicalLogin(context.request, context.env);
