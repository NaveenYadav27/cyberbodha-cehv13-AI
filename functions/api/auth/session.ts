import {
  mintBoundedOfflineLease,
  resolveEthicalAuthConfig,
  resolveEthicalSession,
  verifyCehEntitlementLive,
  type EthicalPagesEnv,
} from '../../_lib/auth.ts';

export async function handleEthicalSessionStatus(
  request: Request,
  env: EthicalPagesEnv,
  fetcher: typeof fetch = fetch
): Promise<Response> {
  const cfg = resolveEthicalAuthConfig(env);
  if (!cfg.configured) {
    return new Response(
      JSON.stringify({
        onlineProtectedMode: false,
        authenticated: false,
        authorized: true,
        reason: 'standalone_or_unconfigured',
        user: null,
        offlineLease: null,
      }),
      { status: 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } }
    );
  }

  const { session, refreshedCookie, clearedCookie } = await resolveEthicalSession(request, env, fetcher);
  const headers = new Headers({
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  });
  if (refreshedCookie) headers.append('set-cookie', refreshedCookie);
  if (clearedCookie) headers.append('set-cookie', clearedCookie);

  if (!session) {
    return new Response(
      JSON.stringify({
        onlineProtectedMode: true,
        authenticated: false,
        authorized: false,
        reason: 'unauthenticated',
        user: null,
        offlineLease: null,
      }),
      { status: 200, headers }
    );
  }

  const entitlement = await verifyCehEntitlementLive(session.user.sub, env, fetcher);
  const offlineLease = entitlement.authorized
    ? await mintBoundedOfflineLease({ session, entitlement, env })
    : null;

  return new Response(
    JSON.stringify({
      onlineProtectedMode: true,
      authenticated: true,
      authorized: entitlement.authorized,
      reason: entitlement.reason,
      user: session.user,
      entitlement: {
        activeCourses: entitlement.active_courses,
        expiresAt: entitlement.expires_at ?? null,
        revokedAt: entitlement.revoked_at ?? null,
        revokedReason: entitlement.revoked_reason ?? null,
      },
      offlineLease,
    }),
    { status: 200, headers }
  );
}

export const onRequestGet = async (context: { request: Request; env: EthicalPagesEnv }) =>
  handleEthicalSessionStatus(context.request, context.env);
