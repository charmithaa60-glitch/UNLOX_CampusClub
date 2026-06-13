const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { connectDB, checkConnection } = require('./config/db');

// Connect to MongoDB
connectDB();

const app = express();

// ── Middleware ────────────────────────────────────────────────────────────────
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:3000',
  'http://127.0.0.1:3000',
];
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));
app.use((req, res, next) => {
  console.log(`[Server] ${req.method} ${req.url}`);
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',          require('./routes/auth'));
app.use('/api/assignments',   require('./routes/assignments'));
app.use('/api/announcements', require('./routes/announcements'));
app.use('/api/schedules',     require('./routes/schedules'));
app.use('/api/events',        require('./routes/events'));
app.use('/api/notes',         require('./routes/notes'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/chat',          require('./routes/chat'));
app.use('/api/reports',       require('./routes/reports'));

// ── Health Check ──────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  const dbStatus = checkConnection();
  res.json({ 
    status: 'ok', 
    database: dbStatus.isConnected ? 'Connected' : 'Disconnected',
    dbStatus: dbStatus.statusText,
    timestamp: new Date().toISOString() 
  });
});

// ── 404 Handler ───────────────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ error: `Route ${req.originalUrl} not found` }));

// ── Global Error Handler ──────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(' [CRITICAL ERROR] ', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method
  });
  res.status(500).json({ 
    error: err.message || 'Internal Server Error',
    details: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// ── Start ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀  UNLOX CampusClub API running on port ${PORT}`);
  console.log(`📡  Health: http://localhost:${PORT}/api/health\n`);
});
