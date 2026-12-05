/**
 * Cấu hình kết nối MySQL / TiDB Cloud / Aiven MySQL
 * Hỗ trợ chuỗi kết nối DATABASE_URL hoặc các biến DB_SERVER, DB_PORT, DB_USER, DB_PASSWORD, DB_DATABASE
 */
const mysql = require('mysql2/promise');
require('dotenv').config();
const { ensureDatabaseReady } = require('./initDb');

function buildConfig() {
  const connectionUrl = process.env.DATABASE_URL || process.env.MYSQL_URL;
  if (connectionUrl) {
    const parsed = new URL(connectionUrl);
    const host = parsed.hostname;
    const isLocal = host === 'localhost' || host === '127.0.0.1';
    const useSsl =
      process.env.DB_SSL === 'true' ||
      process.env.DB_ENCRYPT === 'true' ||
      parsed.searchParams.get('ssl') === 'true' ||
      parsed.searchParams.has('sslaccept') ||
      !isLocal;

    return {
      host,
      port: parsed.port ? parseInt(parsed.port) : 3306,
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: parsed.pathname.replace(/^\//, '') || process.env.DB_DATABASE || 'StudentLookupDB',
      waitForConnections: true,
      connectionLimit: parseInt(process.env.DB_POOL_MAX) || 10,
      queueLimit: 0,
      connectTimeout: parseInt(process.env.DB_CONNECTION_TIMEOUT) || 30000,
      charset: 'utf8mb4',
      ...(useSsl
        ? {
            ssl: {
              minVersion: 'TLSv1.2',
              rejectUnauthorized: process.env.DB_TRUST_SERVER_CERTIFICATE === 'false',
            },
          }
        : {}),
    };
  }

  const host = (process.env.DB_HOST || process.env.DB_SERVER || 'localhost').trim();
  const isLocal = host === 'localhost' || host === '127.0.0.1';
  const useSsl =
    process.env.DB_SSL === 'true' ||
    process.env.DB_ENCRYPT === 'true' ||
    (!isLocal && process.env.DB_SSL !== 'false');

  return {
    host,
    port: parseInt(process.env.DB_PORT) || 3306,
    user: (process.env.DB_USER || 'root').trim(),
    password: process.env.DB_PASSWORD || '',
    database: (process.env.DB_DATABASE || 'StudentLookupDB').trim(),
    waitForConnections: true,
    connectionLimit: parseInt(process.env.DB_POOL_MAX) || 10,
    queueLimit: 0,
    connectTimeout: parseInt(process.env.DB_CONNECTION_TIMEOUT) || 30000,
    charset: 'utf8mb4',
    ...(useSsl
      ? {
          ssl: {
            minVersion: 'TLSv1.2',
            rejectUnauthorized: process.env.DB_TRUST_SERVER_CERTIFICATE === 'false',
          },
        }
      : {}),
  };
}

let pool = null;
let initPromise = null;

/**
 * Lấy MySQL connection pool (singleton) và tự động khởi tạo schema nếu DB còn trống
 */
async function getPool() {
  if (process.env.VERCEL && !process.env.DATABASE_URL && !process.env.MYSQL_URL) {
    const srv = (process.env.DB_HOST || process.env.DB_SERVER || '').trim().toLowerCase();
    if (!srv || srv === 'localhost' || srv === '127.0.0.1') {
      throw new Error('Chưa cấu hình DATABASE_URL hoặc DB_SERVER (MySQL/TiDB trực tuyến) trong Environment Variables trên Vercel.');
    }
  }

  if (!pool) {
    const config = buildConfig();
    pool = mysql.createPool(config);
  }

  if (!initPromise) {
    initPromise = (async () => {
      try {
        await pool.query('SELECT 1 AS ok');
        await ensureDatabaseReady(pool);
        console.log('✅ Kết nối MySQL thành công!');
      } catch (err) {
        initPromise = null;
        throw err;
      }
    })();
  }

  await initPromise;
  return pool;
}

/**
 * Thực thi truy vấn SQL có tham số (?)
 */
async function query(sqlText, params = []) {
  const p = await getPool();
  const [rows] = await p.query(sqlText, params);
  return rows;
}

/**
 * Kiểm tra kết nối database
 */
async function checkConnection() {
  const cfg = buildConfig();
  try {
    const p = await getPool();
    await p.query('SELECT 1 AS ok');
    return { ok: true, error: null };
  } catch (err) {
    console.error('❌ Lỗi kiểm tra kết nối MySQL:', err.message);
    const u = cfg.user || '';
    const userPreview = u.length > 8 ? `${u.slice(0, 5)}...${u.slice(-5)} (${u.length})` : `len(${u.length})`;
    return {
      ok: false,
      error: err.message,
      diag: {
        host: cfg.host,
        port: cfg.port,
        database: cfg.database,
        user: userPreview,
        pwLen: (cfg.password || '').length,
      },
    };
  }
}

/**
 * Đóng pool kết nối (dùng khi tắt server)
 */
async function closePool() {
  if (pool) {
    await pool.end();
    pool = null;
    initPromise = null;
    console.log('Database pool đã đóng.');
  }
}

module.exports = { getPool, query, checkConnection, closePool };
