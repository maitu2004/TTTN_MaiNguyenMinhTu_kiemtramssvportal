const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { getPool, sql } = require('../src/config/database');

async function reseedCleanUtf8() {
  console.log('🔄 Bắt đầu dọn dẹp và nạp lại dữ liệu tiếng Việt chuẩn UTF-8...');
  const pool = await getPool();

  // 1. Dọn dẹp dữ liệu cũ bị lỗi font
  console.log('🧹 Đang xóa dữ liệu bị lỗi font cũ...');
  await pool.request().query(`
    DELETE FROM AuditLogs;
    DELETE FROM Users;
    DELETE FROM Students;
    DELETE FROM Classes;
    DELETE FROM Majors;
    DELETE FROM Faculties;
  `);

  // 2. Đọc file seed.sql với mã hóa UTF-8
  const seedPath = path.join(__dirname, '../../database/seed.sql');
  const seedSql = fs.readFileSync(seedPath, 'utf8');

  // Tách các câu lệnh theo GO
  const batches = seedSql
    .split(/^\s*GO\s*$/im)
    .map(b => b.trim())
    .filter(b => b.length > 0 && !b.startsWith('USE '));

  console.log(`📦 Đang nạp ${batches.length} khối dữ liệu tiếng Việt UTF-8...`);
  for (const batch of batches) {
    try {
      await pool.request().query(batch);
    } catch (err) {
      console.error('Lỗi khi chạy batch:', err.message);
    }
  }

  // 3. Khởi tạo tài khoản với bcrypt hash
  console.log('🔐 Đang cập nhật mật khẩu băm bcrypt...');
  const rounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;

  const accounts = [
    { username: 'admin', password: process.env.ADMIN_PASSWORD || 'Admin@123456', role: 'Admin', fullName: 'Quản trị viên hệ thống', email: 'admin@edu.vn' },
    { username: 'staff01', password: process.env.STAFF_PASSWORD || 'Staff@123456', role: 'Staff', fullName: 'Nhân viên Phòng Đào tạo', email: 'staff01@edu.vn' },
    { username: '22A010001', password: 'Sv@123456', role: 'Student', studentId: '22A010001', fullName: 'Nguyễn Văn An', email: 'nvan.an@student.edu.vn' },
    { username: '22A010002', password: 'Sv@123456', role: 'Student', studentId: '22A010002', fullName: 'Trần Thị Bảo', email: 'tthi.bao@student.edu.vn' },
    { username: '22A020001', password: 'Sv@123456', role: 'Student', studentId: '22A020001', fullName: 'Hoàng Minh Đức', email: 'hm.duc@student.edu.vn' },
  ];

  for (const acc of accounts) {
    const hash = await bcrypt.hash(acc.password, rounds);
    await pool.request()
      .input('username', sql.NVarChar(100), acc.username)
      .input('hash', sql.NVarChar(255), hash)
      .input('role', sql.NVarChar(20), acc.role)
      .input('studentId', sql.NVarChar(20), acc.studentId || null)
      .input('fullName', sql.NVarChar(150), acc.fullName || null)
      .input('email', sql.NVarChar(150), acc.email || null)
      .query(`
        IF EXISTS (SELECT 1 FROM Users WHERE Username = @username)
          UPDATE Users SET PasswordHash = @hash, Role = @role, FullName = @fullName, Email = @email, StudentId = @studentId, IsActive = 1, FailedLoginCount = 0, LockedUntil = NULL WHERE Username = @username;
        ELSE
          INSERT INTO Users (Username, PasswordHash, Role, StudentId, FullName, Email, IsActive) VALUES (@username, @hash, @role, @studentId, @fullName, @email, 1);
      `);
  }

  // 4. Kiểm tra lại dữ liệu sau khi nạp
  const checkResult = await pool.request().query('SELECT TOP 5 StudentId, FullName, AcademicStatus FROM Students');
  console.log('\n✅ DỮ LIỆU ĐÃ NẠP THÀNH CÔNG (Tiếng Việt hiển thị chuẩn):');
  console.table(checkResult.recordset);

  process.exit(0);
}

reseedCleanUtf8().catch(err => {
  console.error('❌ Lỗi:', err);
  process.exit(1);
});
