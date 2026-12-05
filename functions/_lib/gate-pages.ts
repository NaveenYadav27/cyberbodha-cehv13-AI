function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderGatePage(params: {
  mode: 'unauthenticated' | 'unauthorized';
  reason?: string;
  userEmail?: string;
  revokedReason?: string | null;
  returnTo?: string;
}): string {
  const isUnauth = params.mode === 'unauthenticated';
  const title = isUnauth
    ? 'Sign In Required — CyberBodha Ethical Academy'
    : params.reason === 'revoked'
      ? 'Course Access Revoked — CyberBodha Ethical Academy'
      : params.reason === 'expired'
        ? 'Course Enrollment Expired — CyberBodha Ethical Academy'
        : 'CEH v13 AI Enrollment Required — CyberBodha Ethical Academy';

  const heading = isUnauth
    ? 'Sign in to CyberBodha Ethical Academy'
    : params.reason === 'revoked'
      ? 'Your CEH v13 AI Entitlement Has Been Revoked'
      : params.reason === 'expired'
        ? 'Your CEH v13 AI Enrollment Has Expired'
        : 'Active CEH v13 AI Course Enrollment Required';

  const description = isUnauth
    ? 'Access to CEH v13 AI modules, practical labs, assessments, and progress sync is protected by CyberBodha Central Identity (OIDC + PKCE).'
    : params.reason === 'revoked'
      ? `Access for ${escapeHtml(params.userEmail || 'your account')} was revoked${params.revokedReason ? ` (${escapeHtml(params.revokedReason)})` : ''}. Protected CEH v13 AI resources are blocked at the Cloudflare edge.`
      : params.reason === 'expired'
        ? `Your CEH v13 AI enrollment for ${escapeHtml(params.userEmail || 'your account')} has expired. Please renew your enrollment via CyberBodha admissions.`
        : `Signed in as ${escapeHtml(params.userEmail || 'student')}, but your account does not hold an active CEH v13 AI enrollment. Having SOC Academy access alone does not unlock Ethical Academy.`;

  const loginUrl = `/auth/login?returnTo=${encodeURIComponent(params.returnTo || '/')}`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <style>
    :root { color-scheme: dark; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      background: #070d19;
      color: #f8fafc;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    nav {
      background: #050914;
      border-bottom: 1px solid #1e293b;
      padding: 8px 20px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      font-size: 12px;
    }
    nav a { color: #cbd5e1; text-decoration: none; font-weight: 600; margin-right: 14px; }
    nav a:hover { color: #38bdf8; }
    main {
      flex: 1;
      display: grid;
      place-items: center;
      padding: 24px;
    }
    .card {
      width: 100%;
      max-width: 520px;
      background: #0f172a;
      border: 1px solid #1e293b;
      border-radius: 14px;
      padding: 32px;
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.45);
    }
    .pill {
      display: inline-block;
      font-size: 11px;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 999px;
      margin-bottom: 14px;
      background: ${isUnauth ? 'rgba(56,189,248,0.14)' : 'rgba(239,68,68,0.14)'};
      color: ${isUnauth ? '#38bdf8' : '#fca5a5'};
      border: 1px solid ${isUnauth ? 'rgba(56,189,248,0.35)' : 'rgba(239,68,68,0.4)'};
    }
    h1 { margin: 0 0 10px; font-size: 22px; line-height: 1.25; }
    p { margin: 0 0 22px; font-size: 14px; color: #94a3b8; line-height: 1.6; }
    .actions { display: flex; flex-wrap: wrap; gap: 10px; }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 10px 16px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 700;
      text-decoration: none;
    }
    .btn-primary { background: #dc2626; color: #fff; }
    .btn-primary:hover { background: #b91c1c; }
    .btn-secondary { background: #1e293b; color: #e2e8f0; border: 1px solid #334155; }
    .btn-secondary:hover { background: #334155; }
  </style>
</head>
<body>
  <nav aria-label="CyberBodha ecosystem navigation">
    <div>
      <a href="https://cyberbodha.com">CyberBodha Home</a>
      <a href="https://socacademy.cyberbodha.com">SOC Academy</a>
      <a href="https://ethicalacademy.cyberbodha.com" style="color:#38bdf8">Ethical Academy</a>
      <a href="https://cyberbodha.com/courses">Courses</a>
    </div>
    <div>
      <a href="https://cyberbodha.com/student">My Learning</a>
      ${isUnauth ? `<a href="${escapeHtml(loginUrl)}" style="color:#f87171">Login</a>` : `<a href="/auth/logout" style="color:#f87171">Logout</a>`}
    </div>
  </nav>
  <main>
    <div class="card">
      <div class="pill">${isUnauth ? 'AUTHENTICATION REQUIRED' : 'ACCESS DENIED · EDGE ENFORCED'}</div>
      <h1>${escapeHtml(heading)}</h1>
      <p>${description}</p>
      <div class="actions">
        ${
          isUnauth
            ? `<a class="btn btn-primary" href="${escapeHtml(loginUrl)}">Sign in with CyberBodha ID</a>`
            : `<a class="btn btn-primary" href="https://cyberbodha.com/student">View My Authorized Courses</a>
               <a class="btn btn-secondary" href="/auth/logout">Sign Out</a>`
        }
        <a class="btn btn-secondary" href="https://cyberbodha.com/courses/ceh-v13-ai-ethical-hacking">Course Details</a>
      </div>
    </div>
  </main>
</body>
</html>`;
}
