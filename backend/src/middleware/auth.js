const { db } = require('../database');

function authMiddleware(req, res, next) {
  const sessionId = req.headers['x-session-id'];

  if (!sessionId) {
    return res.status(401).json({ error: 'No session provided' });
  }

  const session = db.findSession(sessionId);

  if (!session) {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }

  req.customer = {
    id: session.customer.id,
    email: session.customer.email,
    phone: session.customer.phone,
    name: session.customer.name,
  };

  next();
}

module.exports = { authMiddleware };
