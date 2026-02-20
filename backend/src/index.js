require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const connectDB = require('./utils/db');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/auth');
const dealRoutes = require('./routes/deals');
const claimRoutes = require('./routes/claims');

const app = express();
const PORT = process.env.PORT || 5001;

// ─── Logging ─────────────────────────────────────────────
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// ─── CORS ────────────────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
  credentials: true
}));

// ─── Body Parser ─────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));

// ─── Health Check ────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Routes ──────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/deals', dealRoutes);
app.use('/api/claims', claimRoutes);

// ─── 404 Catch-All ───────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${_req.method} ${_req.originalUrl} not found`
  });
});

// ─── Global Error Handler ────────────────────────────────
app.use(errorHandler);

// ─── Bootstrap ───────────────────────────────────────────
(async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`\n  ╔══════════════════════════════════════╗`);
    console.log(`  ║  StartupBene API running on :${PORT}    ║`);
    console.log(`  ╚══════════════════════════════════════╝\n`);
  });
})();

module.exports = app;
