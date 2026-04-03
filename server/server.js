require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { Server } = require('socket.io');

const campaignRoutes = require('./routes/campaigns');
const authRoutes = require('./routes/auth');
const briefRoutes = require('./routes/briefs');
const { startBudgetMonitor } = require('./services/budgetMonitor');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

// ── Socket.io ─────────────────────────────────
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

io.on('connection', (socket) => {
  console.log(`[WS] Client connected: ${socket.id}`);
  socket.on('disconnect', () => {
    console.log(`[WS] Client disconnected: ${socket.id}`);
  });
});

// Make io accessible to routes via req.app
app.set('io', io);

// ── Global Middleware ──────────────────────────
app.use(cors());
app.use(express.json());

// Rate Limiting — 100 requests per minute per IP
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests — limit is 100 per minute. Please try again shortly.' },
});
app.use('/api', limiter);

// ── Health Check ──────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() });
});

// ── Routes ────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/briefs', briefRoutes);

// ── Global Error Handler ──────────────────────
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
  });
});

// ── Start ─────────────────────────────────────
server.listen(PORT, () => {
  console.log(`Campaign API running on http://localhost:${PORT}`);
  console.log(`WebSocket server ready on ws://localhost:${PORT}`);
  startBudgetMonitor(io);
});

module.exports = { app, server, io };
