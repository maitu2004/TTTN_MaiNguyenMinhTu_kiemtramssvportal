/**
 * Cấu hình kết nối SQL Server
 * Hỗ trợ cả Windows Authentication và SQL Server Authentication
 */
const sql = require('mssql');
require('dotenv').config();

/**
 * Xây dựng config kết nối từ biến môi trường
 */
function buildConfig() {
  let server = process.env.DB_SERVER || 'localhost';
  let instanceName = process.env.DB_INSTANCE;

  if (server.includes('\\')) {
    const parts = server.split('\\');
    server = parts[0];
    instanceName = parts[1];
  }

  const config = {
    server,
    database: process.env.DB_DATABASE || 'StudentLookupDB',
    options: {
      encrypt: process.env.DB_ENCRYPT === 'true',
      trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE !== 'false',
      enableArithAbort: true,
      ...(instanceName ? { instanceName } : {}),
    },
    connectionTimeout: parseInt(process.env.DB_CONNECTION_TIMEOUT) || 30000,
    requestTimeout: parseInt(process.env.DB_REQUEST_TIMEOUT) || 30000,
    pool: {
      max: 10,
      min: 0,
      idleTimeoutMillis: 30000,
    },
  };

  // Nếu có DB_USER và DB_PASSWORD → dùng SQL Server Authentication
  if (process.env.DB_USER && process.env.DB_PASSWORD &&
      process.env.DB_USER.trim() !== '' && process.env.DB_PASSWORD.trim() !== '') {
    config.user = process.env.DB_USER;
    config.password = process.env.DB_PASSWORD;
    if (process.env.DB_PORT) {
      config.port = parseInt(process.env.DB_PORT);
    }
  } else {
    // Windows Authentication (Integrated Security)
    config.options.trustedConnection = true;
    config.options.integratedSecurity = true;
  }

  return config;
}

let pool = null;

/**
 * Lấy connection pool (singleton)
 */
async function getPool() {
  if (process.env.VERCEL) {
    const srv = (process.env.DB_SERVER || '').trim().toLowerCase();
    if (!srv || srv === 'localhost' || srv === '127.0.0.1') {
      throw new Error('Chưa cấu hình DB_SERVER (SQL Server trực tuyến) trong Environment Variables trên Vercel.');
    }
  }

  if (pool && pool.connected) return pool;
  if (pool && !pool.connected) {
    try {
      await pool.close();
    } catch { /* ignore */ }
    pool = null;
  }

  const config = buildConfig();
  try {
    pool = await sql.connect(config);
    console.log('✅ Kết nối SQL Server thành công!');
    console.log(`   Server: ${config.server}`);
    console.log(`   Database: ${config.database}`);
    console.log(`   Auth: ${config.user ? 'SQL Server Authentication' : 'Windows Authentication'}`);

    pool.on('error', (err) => {
      console.error('❌ Lỗi pool kết nối:', err.message);
      pool = null;
    });

    return pool;
  } catch (err) {
    pool = null;
    console.error('❌ Không thể kết nối SQL Server:', err.message);
    console.error('   Kiểm tra lại .env và SQL Server đang chạy.');
    throw err;
  }
}

/**
 * Kiểm tra kết nối database
 */
async function checkConnection() {
  try {
    const p = await getPool();
    await p.request().query('SELECT 1 AS ok');
    return true;
  } catch {
    return false;
  }
}

/**
 * Đóng tất cả kết nối (dùng khi tắt server)
 */
async function closePool() {
  if (pool) {
    await pool.close();
    pool = null;
    console.log('Database pool đã đóng.');
  }
}

module.exports = { getPool, checkConnection, closePool, sql };
