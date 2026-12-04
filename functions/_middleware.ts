import {
  CEHV13_REQUIRED_COURSE,
  resolveEthicalAuthConfig,
  resolveEthicalSession,
  verifyCehEntitlementLive,
  type EthicalPagesEnv,
} from './_lib/auth.ts';
import { renderGatePage } from './_lib/gate-pages.ts';

export interface PagesFunctionContext {
  request: Request;
  env: EthicalPagesEnv;
  next: () => Promise<Response>;
}

const PUBLIC_PATHS = new Set([
  '/auth/login',
  '/auth/callback',
  '/auth/logout',
  '/api/health',
  '/api/auth/session',
  '/api/auth/lease-key',
]);

/**
 * Cloudflare Pages Edge Access Control Middleware.
 *
 * Enforces OIDC authentication and live CEH v13 AI course entitlement verification
 * (`ceh-v13-ai-ethical-hacking` ONLY) BEFORE serving protected HTML, JS bundles,
 * curriculum assets, downloads, or APIs.
 * Never relies on React route guards or localStorage as security controls.
 */
export async function handleEthicalEdgeMiddleware(
  context: PagesFunctionContext,
  fetcher: typeof fetch = fetch
): Promise<Response> {
  const { request, env, next } = context;
  const url = new URL(request.url);
  const path = url.pathname;

  if (PUBLIC_PATHS.has(path)) {
    return next();
  }

  const cfg = resolveEthicalAuthConfig(env);

  // If OIDC env vars are not configured (e.g., local static dev preview), pass through cleanly
  if (!cfg.configured) {
    return next();
  }

  const isApiRequest = path.startsWith('/api/');
  const { session, refreshedCookie, clearedCookie } = await resolveEthicalSession(request, env, fetcher);

  if (!session) {
    const headers = new Headers({
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    });
    if (clearedCookie) headers.append('set-cookie', clearedCookie);

    if (isApiRequest) {
      headers.set('content-type', 'application/json; charset=utf-8');
      return new Response(
        JSON.stringify({
          error: 'unauthorized',
          message: 'CyberBodha OIDC authentication is required to access Ethical Academy.',
        }),
        { status: 401, headers }
      );
    }

    headers.set('content-type', 'text/html; charset=utf-8');
    return new Response(
      renderGatePage({ mode: 'unauthenticated', returnTo: `${url.pathname}${url.search}` }),
      { status: 401, headers }
    );
  }

  // Live server-to-server entitlement check against auth.cyberbodha.com (immediate expiry/revocation)
  const entitlement = await verifyCehEntitlementLive(session.user.sub, env, fetcher);

  if (!entitlement.authorized) {
    const headers = new Headers({
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    });
    if (refreshedCookie) headers.append('set-cookie', refreshedCookie);

    if (isApiRequest) {
      headers.set('content-type', 'application/json; charset=utf-8');
      return new Response(
        JSON.stringify({
          error: 'forbidden',
          code: 'ENTITLEMENT_DENIED',
          reason: entitlement.reason,
          requiredCourses: [CEHV13_REQUIRED_COURSE],
          expiresAt: entitlement.expires_at ?? null,
          revokedAt: entitlement.revoked_at ?? null,
          revokedReason: entitlement.revoked_reason ?? null,
        }),
        { status: 403, headers }
      );
    }

    headers.set('content-type', 'text/html; charset=utf-8');
    return new Response(
      renderGatePage({
        mode: 'unauthorized',
        reason: entitlement.reason,
        userEmail: session.user.email,
        revokedReason: entitlement.revoked_reason,
      }),
      { status: 403, headers }
    );
  }

  const upstream = await next();
  const headers = new Headers(upstream.headers);
  headers.set('x-content-type-options', 'nosniff');
  headers.set('cache-control', 'private, no-store');
  if (refreshedCookie) headers.append('set-cookie', refreshedCookie);

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers,
  });
}

export const onRequest = [
  async (context: PagesFunctionContext): Promise<Response> => {
    return handleEthicalEdgeMiddleware(context);
  },
];
