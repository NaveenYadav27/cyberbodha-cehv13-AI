import { resolveEthicalAuthConfig, type EthicalPagesEnv } from '../_lib/auth.ts';

export const onRequestGet = async (context: { env: EthicalPagesEnv }): Promise<Response> => {
  const cfg = resolveEthicalAuthConfig(context.env);
  return new Response(
    JSON.stringify({
      status: 'ok',
      service: 'cyberbodha-ethical-academy',
      oidcConfigured: cfg.configured,
      timestamp: new Date().toISOString(),
    }),
    { status: 200, headers: { 'content-type': 'application/json; charset=utf-8' } }
  );
};
