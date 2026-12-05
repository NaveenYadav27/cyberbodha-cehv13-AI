import {
  buildHostOnlyCookie,
  resolveEthicalAuthConfig,
  sessionCookieName,
  txCookieName,
  type EthicalPagesEnv,
} from '../_lib/auth.ts';

export async function handleEthicalLogout(request: Request, env: EthicalPagesEnv): Promise<Response> {
  const cfg = resolveEthicalAuthConfig(env);
  const url = new URL(request.url);
  const headers = new Headers({ 'cache-control': 'no-store' });
  headers.append('set-cookie', buildHostOnlyCookie(request, sessionCookieName(request), '', 0));
  headers.append('set-cookie', buildHostOnlyCookie(request, txCookieName(request), '', 0));

  if (cfg.configured) {
    const logoutUrl = new URL(`${cfg.issuerUrl}/oauth/logout`);
    logoutUrl.searchParams.set('client_id', cfg.clientId);
    logoutUrl.searchParams.set('post_logout_redirect_uri', `${url.origin}/`);
    headers.set('location', logoutUrl.toString());
    return new Response(null, { status: 302, headers });
  }

  headers.set('content-type', 'application/json; charset=utf-8');
  return new Response(JSON.stringify({ loggedOut: true }), { status: 200, headers });
}

export const onRequestGet = async (context: { request: Request; env: EthicalPagesEnv }) =>
  handleEthicalLogout(context.request, context.env);

export const onRequestPost = async (context: { request: Request; env: EthicalPagesEnv }) =>
  handleEthicalLogout(context.request, context.env);
