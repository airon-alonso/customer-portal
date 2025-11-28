require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Ensure data directory exists
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const { initializeDatabase } = require('./database');
const authRoutes = require('./routes/auth');
const bookingsRoutes = require('./routes/bookings');
const messagesRoutes = require('./routes/messages');
const { createServiceM8Client } = require('./services/servicem8');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());

// Initialize database
initializeDatabase();

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ServiceM8 connection status
app.get('/api/servicem8/status', async (req, res) => {
  const client = createServiceM8Client();
  if (!client) {
    return res.json({
      connected: false,
      message: 'ServiceM8 API key not configured'
    });
  }

  const result = await client.getCompanyInfo();
  res.json({
    connected: result.success,
    message: result.success ? 'Connected to ServiceM8' : result.error,
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/messages', messagesRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Customer Portal Backend running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);

  const servicem8 = createServiceM8Client();
  if (servicem8) {
    console.log('ServiceM8 integration: Enabled');
  } else {
    console.log('ServiceM8 integration: Disabled (set SERVICEM8_API_KEY to enable)');
  }
});
