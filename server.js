require('dotenv').config();
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { connectDB } = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Database connection (handles sandbox graceful fallback)
connectDB();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cookie']
}));

// Helmet security headers (with custom CSP relaxed for Google Fonts, Canvas, and browser tests)
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:"],
      connectSrc: ["'self'"]
    }
  }
}));

// Logger
if (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV) {
  app.use(morgan('dev'));
}

// Serve static assets from public folder
app.use(express.static(path.join(__dirname, 'public')));

// REST API routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/vault', require('./routes/vault'));

// Catch-all route to serve the frontend single-page shell
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('\x1b[31m%s\x1b[0m', `❌ [SERVER ERROR] ${err.stack}`);
  res.status(500).json({
    success: false,
    message: 'OMEGA Core: Critical exception logged on the primary server thread.'
  });
});

// Boot the infrastructure server
app.listen(PORT, () => {
  console.log('\n==================================================');
  console.log(`🤖 OMEGA VAULT COMMAND CENTER SHUTTER ENGAGED`);
  console.log(`🚀 SECURE SHELL ACTIVE ON PORT: ${PORT}`);
  console.log(`📡 LOCAL CONSOLE ADAPTER: http://localhost:${PORT}`);
  console.log('==================================================\n');
});
