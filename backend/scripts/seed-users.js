/**
 * Script tạo tài khoản admin và đặt mật khẩu thật cho tài khoản mẫu (MySQL / TiDB Cloud)
 * Chạy: npm run seed
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const bcrypt = require('bcryptjs');
const { getPool, closePool } = require('../config/database');

const ACCOUNTS = [
  {
    username: 'admin',
    password: process.env.ADMIN_PASSWORD || 'Admin@123456',
    role: 'Admin',
    fullName: 'Quản trị viên hệ thống',
    email: 'admin@edu.vn',
    studentId: null,
  },
  {
    username: 'staff01',
    password: process.env.STAFF_PASSWORD || 'Staff@123456',
    role: 'Staff',
    fullName: 'Cán bộ Phòng Đào Tạo',
    email: 'staff@edu.vn',
    studentId: null,
  },
  { username: '22A010001', password: 'Sv@123456', role: 'Student', studentId: '22A010001', fullName: 'Nguyễn Văn An', email: 'nvan.an@student.edu.vn' },
  { username: '22A010002', password: 'Sv@123456', role: 'Student', studentId: '22A010002', fullName: 'Trần Thị Bảo', email: 'tthi.bao@student.edu.vn' },
  { username: '22A020001', password: 'Sv@123456', role: 'Student', studentId: '22A020001', fullName: 'Hoàng Minh Đức', email: 'hm.duc@student.edu.vn' },
];

async function seed() {
  const pool = await getPool();
  const rounds = parseInt(process.env.BCRYPT_ROUNDS) || 10;

  for (const acc of ACCOUNTS) {
    const hash = await bcrypt.hash(acc.password, rounds);
    await pool.query(
      `INSERT INTO Users (Username, PasswordHash, Role, StudentId, FullName, Email, IsActive)
       VALUES (?, ?, ?, ?, ?, ?, 1)
       ON DUPLICATE KEY UPDATE PasswordHash = VALUES(PasswordHash), Role = VALUES(Role), FullName = VALUES(FullName), Email = VALUES(Email), IsActive = 1`,
      [acc.username, hash, acc.role, acc.studentId, acc.fullName, acc.email]
    );
    console.log(`✅ Đã cập nhật tài khoản: ${acc.username} (${acc.role})`);
  }

  await closePool();
}

seed().catch((err) => {
  console.error('❌ Lỗi seed:', err.message);
  process.exit(1);
});
