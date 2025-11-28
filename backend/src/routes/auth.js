const express = require('express');
const { db } = require('../database');

const router = express.Router();

// Login with email and phone
router.post('/login', (req, res) => {
  const { email, phone } = req.body;

  if (!email || !phone) {
    return res.status(400).json({ error: 'Email and phone are required' });
  }

  // Find customer by email and phone
  const customer = db.findCustomerByEmailAndPhone(email, phone);

  if (!customer) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  // Create session (expires in 24 hours)
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const session = db.createSession(customer.id, expiresAt);

  res.json({
    success: true,
    sessionId: session.id,
    customer: {
      id: customer.id,
      email: customer.email,
      name: customer.name,
    },
  });
});

// Logout
router.post('/logout', (req, res) => {
  const sessionId = req.headers['x-session-id'];

  if (sessionId) {
    db.deleteSession(sessionId);
  }

  res.json({ success: true });
});

// Verify session
router.get('/verify', (req, res) => {
  const sessionId = req.headers['x-session-id'];

  if (!sessionId) {
    return res.status(401).json({ valid: false });
  }

  const session = db.findSession(sessionId);

  if (!session) {
    return res.status(401).json({ valid: false });
  }

  res.json({
    valid: true,
    customer: {
      id: session.customer.id,
      email: session.customer.email,
      name: session.customer.name,
    },
  });
});

module.exports = router;
