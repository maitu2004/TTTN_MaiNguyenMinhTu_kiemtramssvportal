const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const sql = require('mssql');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

async function rebuildDatabase() {
  console.log('🚀 Bắt đầu tạo mới Database với bảng mã tiếng Việt chuẩn UTF-8...');

  let server = process.env.DB_SERVER || 'localhost';
  let instanceName = process.env.DB_INSTANCE;

  if (server.includes('\\')) {
    const parts = server.split('\\');
    server = parts[0];
    instanceName = parts[1];
  }

  // 1. Kết nối vào master để DROP & CREATE DATABASE
  const masterConfig = {
    server,
    database: 'master',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : undefined,
    options: {
      encrypt: process.env.DB_ENCRYPT === 'true',
      trustServerCertificate: true,
      enableArithAbort: true,
      ...(instanceName ? { instanceName } : {}),
    },
  };

  const masterPool = await sql.connect(masterConfig);
  console.log('✅ Đã kết nối SQL Server (master).');

  console.log('🗑️  Xóa Database StudentLookupDB cũ (nếu có)...');
  await masterPool.request().query(`
    IF EXISTS (SELECT name FROM sys.databases WHERE name = N'StudentLookupDB')
    BEGIN
      ALTER DATABASE StudentLookupDB SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
      DROP DATABASE StudentLookupDB;
    END;
  `);

  console.log('✨ Tạo mới Database StudentLookupDB với COLLATE Vietnamese_CI_AS...');
  await masterPool.request().query(`
    CREATE DATABASE StudentLookupDB COLLATE Vietnamese_CI_AS;
  `);

  // Không cần tạo user vì login tạo DB đã tự động là dbo của database đó
  await masterPool.close();

  // 2. Kết nối vào StudentLookupDB
  const dbConfig = {
    ...masterConfig,
    database: 'StudentLookupDB',
  };
  const dbPool = await sql.connect(dbConfig);
  console.log('✅ Đã kết nối vào StudentLookupDB.');

  // 3. Đọc và chạy schema.sql
  const schemaPath = path.join(__dirname, '../../database/schema.sql');
  let schemaSql = fs.readFileSync(schemaPath, 'utf8');

  // Loại bỏ các câu lệnh USE và CREATE DATABASE để luôn chạy trong StudentLookupDB
  schemaSql = schemaSql.replace(/^\s*USE\s+.*$/gim, '');
  schemaSql = schemaSql.replace(/IF NOT EXISTS\s*\(SELECT name FROM sys\.databases[\s\S]*?END/gim, '');

  const schemaBatches = schemaSql
    .split(/^\s*GO\s*$/im)
    .map(b => b.trim())
    .filter(b => b.length > 0);

  console.log(`📋 Đang khởi tạo ${schemaBatches.length} khối cấu trúc bảng & Stored Procedure (UTF-8)...`);
  for (let i = 0; i < schemaBatches.length; i++) {
    const batch = schemaBatches[i];
    if (batch) {
      try {
        await dbPool.request().query(batch);
        console.log(`  ✓ Schema Batch ${i + 1}/${schemaBatches.length}`);
      } catch (err) {
        console.error(`  ❌ Lỗi tại Schema Batch ${i + 1}: ${err.message}`);
      }
    }
  }
  console.log('✅ Đã tạo cấu trúc bảng & ràng buộc tiếng Việt hoàn tất!');

  // 4. Đọc và chạy seed.sql
  const seedPath = path.join(__dirname, '../../database/seed.sql');
  let seedSql = fs.readFileSync(seedPath, 'utf8');

  // Loại bỏ các câu lệnh USE
  seedSql = seedSql.replace(/^\s*USE\s+.*$/gim, '');

  const seedBatches = seedSql
    .split(/^\s*GO\s*$/im)
    .map(b => b.trim())
    .filter(b => b.length > 0);

  console.log(`🌱 Đang nạp ${seedBatches.length} khối dữ liệu mẫu (Khoa, Ngành, Lớp, Sinh viên)...`);
  for (let i = 0; i < seedBatches.length; i++) {
    const batch = seedBatches[i];
    if (batch) {
      try {
        await dbPool.request().query(batch);
        console.log(`  ✓ Seed Batch ${i + 1}/${seedBatches.length}`);
      } catch (err) {
        console.error(`  ❌ Lỗi tại Seed Batch ${i + 1}: ${err.message}`);
      }
    }
  }
  console.log('✅ Đã nạp dữ liệu mẫu tiếng Việt hoàn tất!');

  // 5. Cập nhật mật khẩu băm bcrypt
  console.log('🔐 Đang cập nhật mật khẩu băm cho tài khoản đăng nhập...');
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
    await dbPool.request()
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

  // 6. Kiểm tra dữ liệu thực tế
  const testRes = await dbPool.request().query(`
    SELECT TOP 5 s.StudentId, s.FullName, m.MajorName, s.AcademicStatus, s.GPA
    FROM Students s
    JOIN Majors m ON s.MajorId = m.MajorId
  `);

  console.log('\n🎉 HOÀN TẤT! Dữ liệu tiếng Việt hiển thị chính xác:');
  console.table(testRes.recordset);

  await dbPool.close();
  process.exit(0);
}

rebuildDatabase().catch(err => {
  console.error('❌ Lỗi khi rebuild database:', err);
  process.exit(1);
});
