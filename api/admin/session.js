// POST   /api/admin/session  { password }  sign in
// DELETE /api/admin/session                sign out
// GET    /api/admin/session                is this browser signed in?
const auth = require('../../lib/auth');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    return res.status(200).json({ signedIn: auth.isAdmin(req) });
  }

  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', auth.clearCookie);
    return res.status(200).json({ signedIn: false });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST, DELETE');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body || '{}');
    } catch (err) {
      return res.status(400).json({ error: 'Send the password as JSON.' });
    }
  }

  try {
    const password = String((body || {}).password || '');
    if (!password || !auth.passwordMatches(password)) {
      return res.status(401).json({ error: 'That password is not right.' });
    }
    res.setHeader('Set-Cookie', auth.cookieHeader(auth.issue()));
    return res.status(200).json({ signedIn: true });
  } catch (err) {
    console.error('admin session api:', err);
    return res.status(500).json({ error: 'Sign in is not set up on the server yet.' });
  }
};
