/**
* Entry point của Express server
*/
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const { getPool, checkConnection, closePool } = require('./config/database');

// ─── Khởi tạo app ─────────────────────────────────────────────────────────────
const app = express();
const PORT = process.env.PORT || 5000;

// Tin cậy reverse proxy khi deploy cloud (Vercel / Render / Railway)
app.set('trust proxy', 1);

// ─── Bảo mật cơ bản ───────────────────────────────────────────────────────────
app.use(helmet());

// ─── CORS ─────────────────────────────────────────────────────────────────────
const envOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const vercelOrigins = [
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
  process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : null,
].filter(Boolean);

const allowedOrigins = [
  ...envOrigins,
  ...vercelOrigins,
  'http://localhost:3000',
  'http://127.0.0.1:5173',
];

app.use(cors({
  origin: (origin, callback) => {
    const normalizedOrigin = origin ? origin.replace(/\/+$/, '') : '';
    const isLocalhost = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalizedOrigin);
    const isVercelPreview =
      process.env.ALLOW_VERCEL_PREVIEWS === 'true' &&
      /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalizedOrigin);

    if (!origin || allowedOrigins.includes(normalizedOrigin) || isLocalhost || isVercelPreview) {
      callback(null, true);
    } else {
      callback(new Error('CORS: Origin không được phép: ' + origin));
    }
  },
  credentials: true,
}));

// ─── Rate Limiting ─────────────────────────────────────────────────────────────
const isDev = (process.env.NODE_ENV || 'development') !== 'production';

const generalLimit = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX) || (isDev ? 1000 : 100),
  message: { success: false, message: 'Quá nhiều yêu cầu. Vui lòng thử lại sau.' },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => isDev && (req.ip === '127.0.0.1' || req.ip === '::1' || req.ip === '::ffff:127.0.0.1'),
});

const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: parseInt(process.env.LOGIN_RATE_LIMIT_MAX) || (isDev ? 200 : 10),
  message: { success: false, message: 'Quá nhiều lần đăng nhập. Vui lòng thử lại sau 15 phút.' },
  skip: (req) => isDev && (req.ip === '127.0.0.1' || req.ip === '::1' || req.ip === '::ffff:127.0.0.1'),
});

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(morgan('dev'));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(generalLimit);

// ─── Routes ───────────────────────────────────────────────────────────────────
const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students');
const metaRoutes = require('./routes/meta');
const adminRoutes = require('./routes/admin');

app.use('/api/auth/login', loginLimit);
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api', metaRoutes);
app.use('/api/admin', adminRoutes);

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/api/health', async (req, res) => {
  const dbCheck = await checkConnection();
  const dbOk = Boolean(dbCheck?.ok);
  const status = dbOk ? 200 : 503;

  return res.status(status).json({
    success: dbOk,
    message: dbOk ? 'Server đang hoạt động bình thường.' : 'Không thể kết nối database.',
    database: dbOk ? 'connected' : 'disconnected',
    ...(dbOk ? {} : { detail: dbCheck?.error || 'Unknown database error', diag: dbCheck?.diag }),
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

// ─── 404 handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Endpoint không tồn tại: ${req.method} ${req.path}` });
});

// ─── Global error handler ──────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Lỗi server:', err.message);
  if (err.message && err.message.includes('CORS')) {
    return res.status(403).json({ success: false, message: err.message });
  }
  return res.status(500).json({ success: false, message: 'Lỗi server không xác định.' });
});

// ─── Khởi chạy server ─────────────────────────────────────────────────────────
async function start() {
  console.log('🔌 Đang kết nối MySQL...');
  try {
    await getPool(); // Khởi tạo pool ngay khi start
  } catch (err) {
    console.warn('⚠️  Không thể kết nối database khi khởi động. Server vẫn chạy.');
    console.warn('   Kiểm tra file .env (DATABASE_URL hoặc DB_SERVER/DB_USER) và đảm bảo MySQL đang chạy.');
  }

  const server = app.listen(PORT, () => {
    console.log(`\n🚀 Backend đang chạy tại: http://localhost:${PORT}`);
    console.log(`📋 Health check: http://localhost:${PORT}/api/health`);
    console.log(`📌 NODE_ENV: ${process.env.NODE_ENV || 'development'}`);
  });

  // Graceful shutdown
  const shutdown = async (signal) => {
    console.log(`\n${signal} nhận được. Đang tắt server...`);
    server.close(async () => {
      await closePool();
      console.log('Server đã tắt sạch.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

if (!process.env.VERCEL) {
  start();
}

module.exports = app;
