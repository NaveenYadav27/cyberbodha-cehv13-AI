import {
  CEHV13_REQUIRED_COURSE,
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
    const reqUrl = new URL(request.url);
    const isLocalOptIn =
      (reqUrl.hostname === 'localhost' || reqUrl.hostname === '127.0.0.1') &&
      env.ALLOW_UNCONFIGURED_LOCAL_DEV === 'true';
    if (isLocalOptIn) {
      return new Response(
        JSON.stringify({
          onlineProtectedMode: false,
          authenticated: false,
          authorized: true,
          requiredCourse: CEHV13_REQUIRED_COURSE,
          reason: 'unconfigured_local_dev',
          user: null,
          offlineLeaseToken: null,
          offlineLeasePublicJwk: null,
          offlineLease: null,
        }),
        { status: 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } }
      );
    }
    return new Response(
      JSON.stringify({
        onlineProtectedMode: true,
        authenticated: false,
        authorized: false,
        requiredCourse: CEHV13_REQUIRED_COURSE,
        reason: 'auth_not_configured',
        user: null,
        offlineLeaseToken: null,
        offlineLeasePublicJwk: null,
        offlineLease: null,
      }),
      { status: 503, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } }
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
        requiredCourse: CEHV13_REQUIRED_COURSE,
        reason: 'unauthenticated',
        user: null,
        offlineLeaseToken: null,
        offlineLeasePublicJwk: null,
        offlineLease: null,
      }),
      { status: 200, headers }
    );
  }

  const entitlement = await verifyCehEntitlementLive(session.user.sub, env, fetcher);
  const origin = new URL(request.url).origin;
  const leaseBundle = entitlement.authorized
    ? await mintBoundedOfflineLease({ session, entitlement, env, issuer: origin })
    : null;

  return new Response(
    JSON.stringify({
      onlineProtectedMode: true,
      authenticated: true,
      authorized: entitlement.authorized,
      requiredCourse: CEHV13_REQUIRED_COURSE,
      reason: entitlement.reason,
      user: session.user,
      entitlement: {
        requiredCourse: CEHV13_REQUIRED_COURSE,
        activeCourses: entitlement.active_courses,
        expiresAt: entitlement.expires_at ?? null,
        revokedAt: entitlement.revoked_at ?? null,
        revokedReason: entitlement.revoked_reason ?? null,
      },
      offlineLeaseToken: leaseBundle?.token ?? null,
      offlineLeasePublicJwk: leaseBundle?.publicJwk ?? null,
      offlineLease: leaseBundle?.claims ?? null,
    }),
    { status: 200, headers }
  );
}

export const onRequestGet = async (context: { request: Request; env: EthicalPagesEnv }) =>
  handleEthicalSessionStatus(context.request, context.env);
