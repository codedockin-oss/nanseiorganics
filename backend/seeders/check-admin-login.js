/**
 * After a deploy: try signing in to the running backend with ADMIN_EMAIL / ADMIN_PASSWORD,
 * exactly as the admin sign-in page does, and print whether it worked. Never prints the password.
 *   node seeders/check-admin-login.js [apiBase]   (default http://127.0.0.1:5000/api)
 */
const base = (process.argv[2] || 'http://127.0.0.1:5000/api').replace(/\/$/, '');
const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const password = String(process.env.ADMIN_PASSWORD || '').trim();

// plain http so it runs on any Node version
function post(url, body) {
  const u = new URL(url), lib = require(u.protocol === 'https:' ? 'https' : 'http');
  return new Promise((resolve, reject) => {
    const req = lib.request(u, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) } }, r => {
      let b = ''; r.on('data', c => b += c); r.on('end', () => resolve({ ok: r.statusCode >= 200 && r.statusCode < 300, status: r.statusCode, body: b }));
    });
    req.on('error', reject); req.setTimeout(15000, () => req.destroy(new Error('timed out'))); req.end(body);
  });
}

(async () => {
  if (!email || !password) { console.log('Admin sign-in check: skipped (ADMIN_EMAIL or ADMIN_PASSWORD not set)'); return; }
  const res = await post(base + '/auth/login', JSON.stringify({ email, password }));
  let data = {}; try { data = JSON.parse(res.body); } catch (_) {}
  const user = data.user || data.data || {};
  if (res.ok && data.success && user.role === 'admin') console.log('Admin sign-in check: OK - the ADMIN_EMAIL / ADMIN_PASSWORD secrets sign in to the admin panel');
  else if (res.ok && data.success) console.log('Admin sign-in check: signed in, but the account is not an admin');
  else console.log('Admin sign-in check: FAILED - ' + (data.message || ('HTTP ' + res.status)));
})().catch(err => console.log('Admin sign-in check: could not run - ' + err.message));
