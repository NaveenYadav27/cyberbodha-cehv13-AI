import { loadOfflineLeaseSigningKey, type EthicalPagesEnv } from '../../_lib/auth.ts';

/**
 * Exposes ONLY the public ES256 JWK (never the private `d` parameter) so the
 * offline-first browser client can cryptographically verify signed offline leases.
 */
export async function handleLeasePublicKey(env: EthicalPagesEnv): Promise<Response> {
  const bundle = await loadOfflineLeaseSigningKey(env);
  if (!bundle) {
    return new Response(JSON.stringify({ keys: [] }), {
      status: 200,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
      },
    });
  }

  return new Response(JSON.stringify({ keys: [bundle.publicJwk] }), {
    status: 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=300',
    },
  });
}

export const onRequestGet = async (context: { env: EthicalPagesEnv }) =>
  handleLeasePublicKey(context.env);
