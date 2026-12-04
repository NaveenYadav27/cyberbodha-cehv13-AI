import { loadTrustedOfflineLeasePublicKeys, type EthicalPagesEnv } from '../../_lib/auth.ts';

/**
 * Exposes ONLY trusted public ES256 JWKs (active key + optional rotation-overlap keys,
 * never the private `d` parameter). Clients pin trusted keys in their build and use
 * controlled `kid` rotation rather than trusting arbitrary localStorage keys.
 */
export async function handleLeasePublicKey(env: EthicalPagesEnv): Promise<Response> {
  const keys = await loadTrustedOfflineLeasePublicKeys(env);
  if (keys.length === 0) {
    return new Response(JSON.stringify({ keys: [] }), {
      status: 200,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
      },
    });
  }

  return new Response(JSON.stringify({ keys }), {
    status: 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=300',
    },
  });
}

export const onRequestGet = async (context: { env: EthicalPagesEnv }) =>
  handleLeasePublicKey(context.env);
