const { dbGet, dbRun } = require('../db');

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      return res.status(401).json({ error: 'Authentication required. Please log in.' });
    }

    const session = await dbGet(
      `SELECT s.token, s.user_id, s.role, s.expires_at, u.code, u.name, u.email
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`,
      [token]
    );
    if (!session) {
      return res.status(401).json({ error: 'Invalid or expired session. Please log in again.' });
    }
    if (Date.now() > session.expires_at) {
      await dbRun('DELETE FROM sessions WHERE token = ?', [token]);
      return res.status(401).json({ error: 'Session expired. Please log in again.' });
    }

    req.user = {
      id: session.user_id,
      role: session.role,
      code: session.code,
      name: session.name,
      email: session.email,
      token: session.token,
    };
    return next();
  } catch (err) {
    return res.status(500).json({ error: 'Authentication check failed.' });
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied for your account role.' });
    }
    return next();
  };
}

module.exports = { requireAuth, requireRole };
