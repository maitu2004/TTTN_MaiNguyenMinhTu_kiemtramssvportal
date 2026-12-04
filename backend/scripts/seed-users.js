/**
 * Script tạo tài khoản admin và đặt mật khẩu thật cho tài khoản placeholder
 * Chạy: npm run seed
 *
 * Script này sẽ:
 * 1. Tạo tài khoản admin (nếu chưa có)
 * 2. Cập nhật mật khẩu cho staff01 và các tài khoản sinh viên placeholder
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const bcrypt = require('bcryptjs');
const sql = require('mssql');

// ─── Cấu hình tài khoản mặc định ──────────────────────────────────────────────
const ACCOUNTS = [
  {
    username: 'admin',
    password: process.env.ADMIN_PASSWORD || 'Admin@123456',
    role: 'Admin',
    fullName: 'Quản trị viên hệ thống',
    email: 'admin@edu.vn',
    studentId: null,
  },
  // Tài khoản sinh viên mẫu
  { username: '22A010001', password: 'Sv@123456', role: 'Student', studentId: '22A010001', fullName: 'Nguyễn Văn An', email: 'nvan.an@student.edu.vn' },
  { username: '22A010002', password: 'Sv@123456', role: 'Student', studentId: '22A010002', fullName: 'Trần Thị Bảo', email: 'tthi.bao@student.edu.vn' },
  { username: '22A020001', password: 'Sv@123456', role: 'Student', studentId: '22A020001', fullName: 'Hoàng Minh Đức', email: 'hm.duc@student.edu.vn' },
];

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
      trustServerCertificate: true,
      enableArithAbort: true,
      ...(instanceName ? { instanceName } : {}),
    },
    connectionTimeout: 30000,
  };

  if (process.env.DB_USER && process.env.DB_PASSWORD &&
      process.env.DB_USER.trim() && process.env.DB_PASSWORD.trim()) {
    config.user = process.env.DB_USER;
    config.password = process.env.DB_PASSWORD;
    if (process.env.DB_PORT) config.port = parseInt(process.env.DB_PORT);
  } else {
    config.options.trustedConnection = true;
    config.options.integratedSecurity = true;
  }

  return config;
}

async function main() {
  console.log('=== SEED USERS - Tạo tài khoản kiểm thử ===\n');

  const rounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
  console.log(`Sử dụng bcrypt rounds: ${rounds} (có thể mất vài giây...)\n`);

  let pool;
  try {
    pool = await sql.connect(buildConfig());
    console.log('✅ Kết nối SQL Server thành công!\n');

    // Xóa tài khoản cán bộ đào tạo (Staff) nếu có
    await pool.request().query("DELETE FROM Users WHERE Role = 'Staff' OR Username = 'staff01'");
    console.log('  🗑️  Đã dọn dẹp các tài khoản cán bộ đào tạo (Staff).');
  } catch (err) {
    console.error('❌ Không thể kết nối SQL Server:', err.message);
    console.error('   Hãy kiểm tra file .env và SQL Server đang chạy.');
    process.exit(1);
  }

  for (const account of ACCOUNTS) {
    try {
      const hash = await bcrypt.hash(account.password, rounds);

      // Kiểm tra đã tồn tại chưa
      const existing = await pool.request()
        .input('username', sql.NVarChar(100), account.username)
        .query('SELECT UserId, Username FROM Users WHERE Username = @username');

      if (existing.recordset.length > 0) {
        // Cập nhật hash mật khẩu
        await pool.request()
          .input('username', sql.NVarChar(100), account.username)
          .input('hash', sql.NVarChar(255), hash)
          .input('fullName', sql.NVarChar(150), account.fullName || null)
          .input('email', sql.NVarChar(150), account.email || null)
          .query(`UPDATE Users SET PasswordHash=@hash, FullName=@fullName, Email=@email,
                  FailedLoginCount=0, LockedUntil=NULL, IsActive=1 WHERE Username=@username`);
        console.log(`  ✏️  Cập nhật: ${account.username} (${account.role})`);
      } else {
        // Tạo mới
        await pool.request()
          .input('username', sql.NVarChar(100), account.username)
          .input('hash', sql.NVarChar(255), hash)
          .input('role', sql.NVarChar(20), account.role)
          .input('studentId', sql.NVarChar(20), account.studentId || null)
          .input('fullName', sql.NVarChar(150), account.fullName || null)
          .input('email', sql.NVarChar(150), account.email || null)
          .query(`INSERT INTO Users (Username, PasswordHash, Role, StudentId, FullName, Email)
                  VALUES (@username, @hash, @role, @studentId, @fullName, @email)`);
        console.log(`  ✅ Tạo mới: ${account.username} (${account.role})`);
      }
    } catch (err) {
      console.error(`  ❌ Lỗi tài khoản ${account.username}:`, err.message);
    }
  }

  await pool.close();

  console.log('\n=== HOÀN TẤT! Tài khoản kiểm thử ===');
  console.log('┌─────────────────┬──────────────┬───────────────┐');
  console.log('│ Username        │ Mật khẩu     │ Vai trò       │');
  console.log('├─────────────────┼──────────────┼───────────────┤');
  ACCOUNTS.forEach(a => {
    const u = a.username.padEnd(15);
    const p = a.password.padEnd(12);
    const r = a.role.padEnd(13);
    console.log(`│ ${u} │ ${p} │ ${r} │`);
  });
  console.log('└─────────────────┴──────────────┴───────────────┘');
  console.log('\nSau khi seed xong, hãy chạy: npm run dev');
}

main().catch(err => {
  console.error('Lỗi không mong đợi:', err);
  process.exit(1);
});
