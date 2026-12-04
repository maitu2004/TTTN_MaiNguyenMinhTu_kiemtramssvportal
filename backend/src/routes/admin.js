/**
 * Routes quản trị hệ thống EduPortal (Admin only)
 * Bao gồm:
 * 1. Tổng quan & Thống kê (/overview)
 * 2. Khoa - Ngành - Lớp (Kiểm tra ràng buộc dữ liệu con khi xóa)
 * 3. Sinh viên (Tìm kiếm, phân trang, CRUD, CSV, Chi tiết đa tab)
 * 4. Tài khoản (Tạo, đặt lại mật khẩu, khóa/mở khóa, đổi vai trò)
 * 5. Học vụ (Học kỳ, Học phần, Lớp học phần, Đăng ký HP, Lịch thi, Điểm danh, Nhập điểm 0-10)
 * 6. Nhật ký thao tác (Audit logs)
 */
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const { getPool, sql } = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');

// Yêu cầu quyền Quản trị viên (Admin) cho tất cả các thao tác
router.use(authenticate, authorize('Admin'));

// Helper ghi nhật ký kiểm toán (Audit Log)
async function writeAuditLog(pool, req, action, entityName, entityId, details) {
  try {
    await pool.request()
      .input('userId', sql.Int, req.user?.userId || null)
      .input('username', sql.NVarChar(100), req.user?.username || 'admin')
      .input('action', sql.NVarChar(100), action)
      .input('entityName', sql.NVarChar(100), entityName)
      .input('entityId', sql.NVarChar(100), entityId ? String(entityId) : null)
      .input('newValues', sql.NVarChar(sql.MAX), details ? JSON.stringify(details) : null)
      .input('ip', sql.NVarChar(50), req.ip || '')
      .input('ua', sql.NVarChar(500), (req.headers['user-agent'] || '').substring(0, 500))
      .query(`
        INSERT INTO AuditLogs (UserId, Username, Action, EntityName, EntityId, NewValues, IpAddress, UserAgent)
        VALUES (@userId, @username, @action, @entityName, @entityId, @newValues, @ip, @ua)
      `);
  } catch (err) {
    console.error('Lỗi ghi audit log:', err.message);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. TỔNG QUAN (ADMIN OVERVIEW)
// ─────────────────────────────────────────────────────────────────────────────
router.get('/overview', async (req, res) => {
  try {
    const pool = await getPool();

    // 4 thẻ thống kê
    const [studentsCount, facultiesCount, classesCount, lockedCount] = await Promise.all([
      pool.request().query('SELECT COUNT(*) AS total FROM Students'),
      pool.request().query('SELECT COUNT(*) AS total FROM Faculties WHERE IsActive = 1'),
      pool.request().query('SELECT COUNT(*) AS total FROM Classes WHERE IsActive = 1'),
      pool.request().query('SELECT COUNT(*) AS total FROM Users WHERE IsActive = 0 OR (LockedUntil IS NOT NULL AND LockedUntil > SYSDATETIME())'),
    ]);

    // Phân bổ sinh viên theo khoa (Biểu đồ)
    const facultyDist = await pool.request().query(`
      SELECT f.FacultyId, f.FacultyName, f.FacultyCode, COUNT(s.StudentId) AS StudentCount
      FROM Faculties f
      LEFT JOIN Majors m ON f.FacultyId = m.FacultyId
      LEFT JOIN Students s ON m.MajorId = s.MajorId
      GROUP BY f.FacultyId, f.FacultyName, f.FacultyCode
      ORDER BY StudentCount DESC
    `);

    // Danh sách thao tác gần đây
    const recentLogs = await pool.request().query(`
      SELECT TOP 8 LogId, Username, Action, EntityName, EntityId, NewValues, IpAddress, CreatedAt
      FROM AuditLogs
      ORDER BY CreatedAt DESC
    `);

    return res.json({
      success: true,
      data: {
        stats: {
          totalStudents: studentsCount.recordset[0]?.total || 0,
          totalFaculties: facultiesCount.recordset[0]?.total || 0,
          totalClasses: classesCount.recordset[0]?.total || 0,
          lockedAccounts: lockedCount.recordset[0]?.total || 0,
        },
        facultyDistribution: facultyDist.recordset || [],
        recentLogs: recentLogs.recordset || [],
      },
    });
  } catch (err) {
    console.error('Lỗi tải admin overview:', err.message);
    return res.status(500).json({ success: false, message: 'Lỗi server khi tải dữ liệu tổng quan.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// 2. KHOA - NGÀNH - LỚP (CƠ CẤU HỌC THUẬT)
// ─────────────────────────────────────────────────────────────────────────────

// Lấy toàn bộ cây Khoa -> Ngành -> Lớp
router.get('/structure/all', async (req, res) => {
  try {
    const pool = await getPool();
    const [facs, majs, cls] = await Promise.all([
      pool.request().query('SELECT * FROM Faculties ORDER BY FacultyCode'),
      pool.request().query('SELECT * FROM Majors ORDER BY MajorCode'),
      pool.request().query('SELECT * FROM Classes ORDER BY ClassName'),
    ]);
    return res.json({
      success: true,
      data: {
        faculties: facs.recordset,
        majors: majs.recordset,
        classes: cls.recordset,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

// --- KHOA ---
router.post('/faculties', async (req, res) => {
  const { facultyCode, facultyName, description } = req.body;
  if (!facultyCode || !facultyName) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập mã khoa và tên khoa.' });
  }
  try {
    const pool = await getPool();
    await pool.request()
      .input('code', sql.NVarChar(20), facultyCode.trim().toUpperCase())
      .input('name', sql.NVarChar(200), facultyName.trim())
      .input('desc', sql.NVarChar(500), description || null)
      .query(`
        INSERT INTO Faculties (FacultyCode, FacultyName, Description)
        VALUES (@code, @name, @desc)
      `);
    await writeAuditLog(pool, req, 'INSERT', 'Faculties', facultyCode, { facultyName });
    return res.status(201).json({ success: true, message: 'Thêm khoa thành công!' });
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(409).json({ success: false, message: 'Mã khoa này đã tồn tại.' });
    }
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

router.put('/faculties/:id', async (req, res) => {
  const { id } = req.params;
  const { facultyName, description, isActive } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, parseInt(id))
      .input('name', sql.NVarChar(200), facultyName.trim())
      .input('desc', sql.NVarChar(500), description || null)
      .input('active', sql.Bit, isActive !== undefined ? isActive : 1)
      .query(`
        UPDATE Faculties
        SET FacultyName = @name, Description = @desc, IsActive = @active, UpdatedAt = SYSDATETIME()
        WHERE FacultyId = @id
      `);
    await writeAuditLog(pool, req, 'UPDATE', 'Faculties', id, { facultyName, isActive });
    return res.json({ success: true, message: 'Cập nhật khoa thành công!' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

router.delete('/faculties/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await getPool();
    // Ràng buộc dữ liệu con: kiểm tra xem có ngành trực thuộc không
    const checkMajors = await pool.request()
      .input('id', sql.Int, parseInt(id))
      .query('SELECT COUNT(*) AS total FROM Majors WHERE FacultyId = @id');

    if (checkMajors.recordset[0]?.total > 0) {
      return res.status(400).json({
        success: false,
        message: `Không thể xóa khoa vì còn ${checkMajors.recordset[0].total} ngành trực thuộc. Vui lòng chuyển hoặc xóa các ngành trước!`,
      });
    }

    await pool.request()
      .input('id', sql.Int, parseInt(id))
      .query('DELETE FROM Faculties WHERE FacultyId = @id');

    await writeAuditLog(pool, req, 'DELETE', 'Faculties', id, null);
    return res.json({ success: true, message: 'Xóa khoa thành công!' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi khi xóa khoa.' });
  }
});

// --- NGÀNH ---
router.post('/majors', async (req, res) => {
  const { majorCode, majorName, facultyId, description } = req.body;
  if (!majorCode || !majorName || !facultyId) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ mã ngành, tên ngành và khoa trực thuộc.' });
  }
  try {
    const pool = await getPool();
    await pool.request()
      .input('code', sql.NVarChar(20), majorCode.trim().toUpperCase())
      .input('name', sql.NVarChar(200), majorName.trim())
      .input('facId', sql.Int, parseInt(facultyId))
      .input('desc', sql.NVarChar(500), description || null)
      .query(`
        INSERT INTO Majors (MajorCode, MajorName, FacultyId, Description)
        VALUES (@code, @name, @facId, @desc)
      `);
    await writeAuditLog(pool, req, 'INSERT', 'Majors', majorCode, { majorName, facultyId });
    return res.status(201).json({ success: true, message: 'Thêm ngành học thành công!' });
  } catch (err) {
    if (err.message.includes('UNIQUE')) return res.status(409).json({ success: false, message: 'Mã ngành đã tồn tại.' });
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

router.put('/majors/:id', async (req, res) => {
  const { id } = req.params;
  const { majorName, facultyId, description, isActive } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, parseInt(id))
      .input('name', sql.NVarChar(200), majorName.trim())
      .input('facId', sql.Int, parseInt(facultyId))
      .input('desc', sql.NVarChar(500), description || null)
      .input('active', sql.Bit, isActive !== undefined ? isActive : 1)
      .query(`
        UPDATE Majors
        SET MajorName = @name, FacultyId = @facId, Description = @desc, IsActive = @active, UpdatedAt = SYSDATETIME()
        WHERE MajorId = @id
      `);
    await writeAuditLog(pool, req, 'UPDATE', 'Majors', id, { majorName });
    return res.json({ success: true, message: 'Cập nhật ngành học thành công!' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

router.delete('/majors/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await getPool();
    // Ràng buộc dữ liệu con: kiểm tra lớp học
    const checkClasses = await pool.request()
      .input('id', sql.Int, parseInt(id))
      .query('SELECT COUNT(*) AS total FROM Classes WHERE MajorId = @id');

    if (checkClasses.recordset[0]?.total > 0) {
      return res.status(400).json({
        success: false,
        message: `Không thể xóa ngành vì còn ${checkClasses.recordset[0].total} lớp trực thuộc. Vui lòng chuyển hoặc xóa các lớp trước!`,
      });
    }

    await pool.request()
      .input('id', sql.Int, parseInt(id))
      .query('DELETE FROM Majors WHERE MajorId = @id');

    await writeAuditLog(pool, req, 'DELETE', 'Majors', id, null);
    return res.json({ success: true, message: 'Xóa ngành học thành công!' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi khi xóa ngành.' });
  }
});

// --- LỚP ---
router.post('/classes', async (req, res) => {
  const { className, majorId, academicYear, maxStudents } = req.body;
  if (!className || !majorId || !academicYear) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập tên lớp, ngành học và khóa/niên khóa.' });
  }
  try {
    const pool = await getPool();
    await pool.request()
      .input('name', sql.NVarChar(50), className.trim().toUpperCase())
      .input('majId', sql.Int, parseInt(majorId))
      .input('year', sql.Int, parseInt(academicYear))
      .input('max', sql.Int, parseInt(maxStudents) || 60)
      .query(`
        INSERT INTO Classes (ClassName, MajorId, AcademicYear, MaxStudents)
        VALUES (@name, @majId, @year, @max)
      `);
    await writeAuditLog(pool, req, 'INSERT', 'Classes', className, { majorId, academicYear });
    return res.status(201).json({ success: true, message: 'Thêm lớp học thành công!' });
  } catch (err) {
    if (err.message.includes('UNIQUE')) return res.status(409).json({ success: false, message: 'Tên lớp này đã tồn tại.' });
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

router.put('/classes/:id', async (req, res) => {
  const { id } = req.params;
  const { className, majorId, academicYear, maxStudents, isActive } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, parseInt(id))
      .input('name', sql.NVarChar(50), className.trim().toUpperCase())
      .input('majId', sql.Int, parseInt(majorId))
      .input('year', sql.Int, parseInt(academicYear))
      .input('max', sql.Int, parseInt(maxStudents) || 60)
      .input('active', sql.Bit, isActive !== undefined ? isActive : 1)
      .query(`
        UPDATE Classes
        SET ClassName = @name, MajorId = @majId, AcademicYear = @year, MaxStudents = @max, IsActive = @active, UpdatedAt = SYSDATETIME()
        WHERE ClassId = @id
      `);
    await writeAuditLog(pool, req, 'UPDATE', 'Classes', id, { className });
    return res.json({ success: true, message: 'Cập nhật lớp học thành công!' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

router.delete('/classes/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await getPool();
    // Ràng buộc dữ liệu con: kiểm tra sinh viên trong lớp
    const checkStudents = await pool.request()
      .input('id', sql.Int, parseInt(id))
      .query('SELECT COUNT(*) AS total FROM Students WHERE ClassId = @id');

    if (checkStudents.recordset[0]?.total > 0) {
      return res.status(400).json({
        success: false,
        message: `Không thể xóa lớp vì còn ${checkStudents.recordset[0].total} sinh viên theo học! Vui lòng chuyển lớp cho sinh viên trước.`,
      });
    }

    await pool.request()
      .input('id', sql.Int, parseInt(id))
      .query('DELETE FROM Classes WHERE ClassId = @id');

    await writeAuditLog(pool, req, 'DELETE', 'Classes', id, null);
    return res.json({ success: true, message: 'Xóa lớp học thành công!' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi khi xóa lớp.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// 3. SINH VIÊN (QUẢN LÝ, TÌM KIẾM, PHÂN TRANG, CSV, CHI TIẾT ĐA TAB)
// ─────────────────────────────────────────────────────────────────────────────

router.get('/students', async (req, res) => {
  const { search, facultyId, majorId, classId, status, page = 1 } = req.query;
  const pageSize = req.query.pageSize || req.query.limit || 15;
  const pg = Math.max(1, parseInt(page) || 1);
  const ps = Math.max(1, Math.min(100, parseInt(pageSize) || 15));
  const offset = (pg - 1) * ps;

  try {
    const pool = await getPool();
    const reqQuery = pool.request()
      .input('search', sql.NVarChar(100), search ? `%${search.trim()}%` : null)
      .input('facultyId', sql.Int, facultyId ? parseInt(facultyId) : null)
      .input('majorId', sql.Int, majorId ? parseInt(majorId) : null)
      .input('classId', sql.Int, classId ? parseInt(classId) : null)
      .input('status', sql.NVarChar(50), status || null)
      .input('offset', sql.Int, offset)
      .input('pageSize', sql.Int, ps);

    const whereClause = `
      WHERE (@search IS NULL OR s.StudentId LIKE @search OR s.FullName LIKE @search OR s.Email LIKE @search)
        AND (@facultyId IS NULL OR f.FacultyId = @facultyId)
        AND (@majorId IS NULL OR m.MajorId = @majorId)
        AND (@classId IS NULL OR c.ClassId = @classId)
        AND (@status IS NULL OR s.AcademicStatus = @status)
    `;

    const countRes = await reqQuery.query(`
      SELECT COUNT(*) AS total
      FROM Students s
      LEFT JOIN Classes c ON s.ClassId = c.ClassId
      LEFT JOIN Majors m ON s.MajorId = m.MajorId
      LEFT JOIN Faculties f ON m.FacultyId = f.FacultyId
      ${whereClause}
    `);

    const dataRes = await reqQuery.query(`
      SELECT s.StudentId, s.FullName, s.DateOfBirth, s.Gender, s.Email, s.Phone,
             s.ClassId, c.ClassName, s.MajorId, m.MajorName, f.FacultyName,
             s.EnrollmentYear, s.EducationType, s.AcademicStatus, s.GPA, s.Address, s.UpdatedAt
      FROM Students s
      LEFT JOIN Classes c ON s.ClassId = c.ClassId
      LEFT JOIN Majors m ON s.MajorId = m.MajorId
      LEFT JOIN Faculties f ON m.FacultyId = f.FacultyId
      ${whereClause}
      ORDER BY s.StudentId DESC
      OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY
    `);

    return res.json({
      success: true,
      data: dataRes.recordset,
      pagination: {
        page: pg,
        pageSize: ps,
        totalCount: countRes.recordset[0]?.total || 0,
      },
    });
  } catch (err) {
    console.error('Lỗi lấy danh sách sinh viên:', err.message);
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

// Thêm sinh viên mới
router.post('/students', async (req, res) => {
  const {
    studentId, fullName, dateOfBirth, gender, email, phone,
    classId, majorId, enrollmentYear, educationType, academicStatus, address,
    createAccount, accountPassword,
  } = req.body;

  const trimmedId = studentId ? studentId.trim().toUpperCase() : '';
  const trimmedName = fullName ? fullName.trim() : '';
  const trimmedEmail = email ? email.trim().toLowerCase() : '';

  if (!trimmedId || !trimmedName || !trimmedEmail) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập MSSV, họ tên và email sinh viên.' });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return res.status(400).json({ success: false, message: 'Email sinh viên không đúng định dạng.' });
  }

  if (createAccount && (!accountPassword || accountPassword.length < 6)) {
    return res.status(400).json({ success: false, message: 'Mật khẩu tài khoản sinh viên phải có tối thiểu 6 ký tự.' });
  }

  const parsedYear = parseInt(enrollmentYear) || new Date().getFullYear();
  if (parsedYear < 2000 || parsedYear > 2100) {
    return res.status(400).json({ success: false, message: 'Năm nhập học phải từ 2000 đến 2100.' });
  }

  const safeGender = ['Nam', 'Nữ', 'Khác'].includes(gender) ? gender : 'Nam';
  const safeEdu = ['Chính quy', 'Liên thông', 'Vừa làm vừa học', 'Từ xa'].includes(educationType) ? educationType : 'Chính quy';
  const safeStatus = ['Đang học', 'Bảo lưu', 'Tốt nghiệp', 'Thôi học', 'Đình chỉ'].includes(academicStatus) ? academicStatus : 'Đang học';

  try {
    const pool = await getPool();

    if (createAccount) {
      const existingUser = await pool.request()
        .input('username', sql.NVarChar(100), trimmedId)
        .query('SELECT UserId FROM Users WHERE Username = @username');
      if (existingUser.recordset.length > 0) {
        return res.status(409).json({ success: false, message: `Tên đăng nhập "${trimmedId}" đã tồn tại trong bảng tài khoản.` });
      }
    }

    await pool.request()
      .input('id', sql.NVarChar(20), trimmedId)
      .input('name', sql.NVarChar(150), trimmedName)
      .input('dob', sql.Date, dateOfBirth || null)
      .input('gender', sql.NVarChar(10), safeGender)
      .input('email', sql.NVarChar(150), trimmedEmail)
      .input('phone', sql.NVarChar(20), phone ? phone.trim() : null)
      .input('cls', sql.Int, classId ? parseInt(classId) : null)
      .input('maj', sql.Int, majorId ? parseInt(majorId) : null)
      .input('year', sql.Int, parsedYear)
      .input('edu', sql.NVarChar(50), safeEdu)
      .input('status', sql.NVarChar(50), safeStatus)
      .input('addr', sql.NVarChar(500), address ? address.trim() : null)
      .query(`
        INSERT INTO Students (StudentId, FullName, DateOfBirth, Gender, Email, Phone, ClassId, MajorId, EnrollmentYear, EducationType, AcademicStatus, Address)
        VALUES (@id, @name, @dob, @gender, @email, @phone, @cls, @maj, @year, @edu, @status, @addr)
      `);

    if (createAccount) {
      const hash = await bcrypt.hash(accountPassword, 12);
      await pool.request()
        .input('username', sql.NVarChar(100), trimmedId)
        .input('hash', sql.NVarChar(255), hash)
        .input('role', sql.NVarChar(20), 'Student')
        .input('studentId', sql.NVarChar(20), trimmedId)
        .input('fullName', sql.NVarChar(150), trimmedName)
        .input('email', sql.NVarChar(150), trimmedEmail)
        .query(`
          INSERT INTO Users (Username, PasswordHash, Role, StudentId, FullName, Email)
          VALUES (@username, @hash, @role, @studentId, @fullName, @email)
        `);
      await writeAuditLog(pool, req, 'INSERT', 'Users', trimmedId, { role: 'Student', studentId: trimmedId });
    }

    await writeAuditLog(pool, req, 'INSERT', 'Students', trimmedId, { fullName: trimmedName, email: trimmedEmail, createAccount: Boolean(createAccount) });
    return res.status(201).json({
      success: true,
      message: createAccount ? 'Thêm sinh viên và tạo tài khoản đăng nhập thành công!' : 'Thêm sinh viên thành công!',
    });
  } catch (err) {
    console.error('Lỗi thêm sinh viên:', err.message);
    if (err.message.includes('PRIMARY KEY') || err.message.includes('UNIQUE')) {
      return res.status(409).json({ success: false, message: 'Mã số sinh viên hoặc email đã tồn tại trong hệ thống.' });
    }
    if (err.message.includes('FOREIGN KEY')) {
      return res.status(400).json({ success: false, message: 'Lớp học hoặc ngành học được chọn không hợp lệ.' });
    }
    if (err.message.includes('CHECK')) {
      return res.status(400).json({ success: false, message: 'Dữ liệu sinh viên không hợp lệ (kiểm tra email, năm nhập học, giới tính hoặc trạng thái).' });
    }
    return res.status(500).json({ success: false, message: 'Lỗi server khi thêm sinh viên.' });
  }
});

// Sửa sinh viên
router.put('/students/:id', async (req, res) => {
  const { id } = req.params;
  const { fullName, dateOfBirth, gender, email, phone, classId, majorId, enrollmentYear, educationType, academicStatus, address, gpa } = req.body;
  const trimmedName = fullName ? fullName.trim() : '';
  const trimmedEmail = email ? email.trim().toLowerCase() : '';
  if (!trimmedName || !trimmedEmail) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ họ tên và email sinh viên.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return res.status(400).json({ success: false, message: 'Email sinh viên không đúng định dạng.' });
  }
  try {
    const pool = await getPool();
    await pool.request()
      .input('id', sql.NVarChar(20), id.trim())
      .input('name', sql.NVarChar(150), trimmedName)
      .input('dob', sql.Date, dateOfBirth || null)
      .input('gender', sql.NVarChar(10), ['Nam', 'Nữ', 'Khác'].includes(gender) ? gender : 'Nam')
      .input('email', sql.NVarChar(150), trimmedEmail)
      .input('phone', sql.NVarChar(20), phone ? phone.trim() : null)
      .input('cls', sql.Int, classId ? parseInt(classId) : null)
      .input('maj', sql.Int, majorId ? parseInt(majorId) : null)
      .input('year', sql.Int, enrollmentYear ? parseInt(enrollmentYear) : null)
      .input('edu', sql.NVarChar(50), ['Chính quy', 'Liên thông', 'Vừa làm vừa học', 'Từ xa'].includes(educationType) ? educationType : null)
      .input('status', sql.NVarChar(50), ['Đang học', 'Bảo lưu', 'Tốt nghiệp', 'Thôi học', 'Đình chỉ'].includes(academicStatus) ? academicStatus : 'Đang học')
      .input('addr', sql.NVarChar(500), address ? address.trim() : null)
      .input('gpa', sql.Decimal(4, 2), gpa !== undefined && gpa !== '' && gpa !== null ? parseFloat(gpa) : null)
      .query(`
        UPDATE Students
        SET FullName = @name, DateOfBirth = @dob, Gender = @gender, Email = @email,
            Phone = @phone, ClassId = @cls, MajorId = @maj,
            EnrollmentYear = COALESCE(@year, EnrollmentYear),
            EducationType = COALESCE(@edu, EducationType),
            AcademicStatus = @status, Address = @addr, GPA = @gpa, UpdatedAt = SYSDATETIME()
        WHERE StudentId = @id
      `);

    await writeAuditLog(pool, req, 'UPDATE', 'Students', id, { fullName: trimmedName, academicStatus });
    return res.json({ success: true, message: 'Cập nhật thông tin sinh viên thành công!' });
  } catch (err) {
    console.error('Lỗi cập nhật sinh viên:', err.message);
    if (err.message.includes('UNIQUE')) {
      return res.status(409).json({ success: false, message: 'Email đã tồn tại trong hệ thống.' });
    }
    return res.status(500).json({ success: false, message: 'Lỗi server khi cập nhật sinh viên.' });
  }
});

// Xóa sinh viên (chuyển trạng thái sang "Thôi học" hoặc xóa an toàn nếu chưa có bảng điểm liên quan)
router.delete('/students/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await getPool();
    // Kiểm tra xem sinh viên có bảng điểm không
    const checkGrades = await pool.request()
      .input('id', sql.NVarChar(20), id)
      .query('SELECT COUNT(*) AS total FROM Diem WHERE StudentId = @id');

    if (checkGrades.recordset[0]?.total > 0) {
      // Dữ liệu đã có liên quan: Chuyển trạng thái sang "Thôi học" (Soft delete)
      await pool.request()
        .input('id', sql.NVarChar(20), id)
        .query("UPDATE Students SET AcademicStatus = N'Thôi học', UpdatedAt = SYSDATETIME() WHERE StudentId = @id");
      await writeAuditLog(pool, req, 'UPDATE', 'Students', id, { note: 'Chuyển trạng thái sang Thôi học do đã có bảng điểm' });
      return res.json({ success: true, message: 'Sinh viên đã có điểm thi trong hệ thống nên đã được chuyển trạng thái sang "Thôi học".' });
    }

    // Xóa liên kết user nếu có
    await pool.request().input('id', sql.NVarChar(20), id).query('DELETE FROM Users WHERE StudentId = @id');
    // Xóa đăng ký học phần
    await pool.request().input('id', sql.NVarChar(20), id).query('DELETE FROM DangKyHocPhan WHERE StudentId = @id');
    // Xóa điểm danh
    await pool.request().input('id', sql.NVarChar(20), id).query('DELETE FROM DiemDanh WHERE StudentId = @id');
    // Xóa sinh viên
    await pool.request().input('id', sql.NVarChar(20), id).query('DELETE FROM Students WHERE StudentId = @id');

    await writeAuditLog(pool, req, 'DELETE', 'Students', id, null);
    return res.json({ success: true, message: 'Đã xóa sinh viên khỏi hệ thống!' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server khi xóa sinh viên: ' + err.message });
  }
});

// Chi tiết toàn diện sinh viên theo các Tab: Hồ sơ, Lịch học, Điểm, Lịch thi, Chuyên cần, Đăng ký HP
router.get('/students/:id/full-details', async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await getPool();

    // 1. Hồ sơ cá nhân
    const studentRes = await pool.request()
      .input('id', sql.NVarChar(20), id)
      .query(`
        SELECT s.*, c.ClassName, m.MajorName, f.FacultyName, f.FacultyId
        FROM Students s
        LEFT JOIN Classes c ON s.ClassId = c.ClassId
        LEFT JOIN Majors m ON s.MajorId = m.MajorId
        LEFT JOIN Faculties f ON m.FacultyId = f.FacultyId
        WHERE s.StudentId = @id
      `);

    if (studentRes.recordset.length === 0) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sinh viên.' });
    }

    const student = studentRes.recordset[0];

    // 2. Điểm số các môn
    const gradesRes = await pool.request()
      .input('id', sql.NVarChar(20), id)
      .query(`
        SELECT d.*, hp.MaHocPhan, hp.TenHocPhan, hp.SoTinChi, lhp.MaLopHocPhan, hk.TenHocKy, hk.NamHoc
        FROM Diem d
        JOIN LopHocPhan lhp ON d.LopHocPhanId = lhp.LopHocPhanId
        JOIN HocPhan hp ON lhp.HocPhanId = hp.HocPhanId
        LEFT JOIN HocKy hk ON lhp.HocKyId = hk.HocKyId
        WHERE d.StudentId = @id
        ORDER BY lhp.MaLopHocPhan
      `);

    // 3. Đăng ký học phần & Lịch học suy ra
    const scheduleRes = await pool.request()
      .input('id', sql.NVarChar(20), id)
      .query(`
        SELECT dk.DangKyId, dk.TrangThai AS TrangThaiDangKy, lhp.*, hp.MaHocPhan, hp.TenHocPhan, hp.SoTinChi, hk.TenHocKy
        FROM DangKyHocPhan dk
        JOIN LopHocPhan lhp ON dk.LopHocPhanId = lhp.LopHocPhanId
        JOIN HocPhan hp ON lhp.HocPhanId = hp.HocPhanId
        LEFT JOIN HocKy hk ON lhp.HocKyId = hk.HocKyId
        WHERE dk.StudentId = @id
        ORDER BY lhp.ThuTrongTuan, lhp.TietBatDau
      `);

    // 4. Lịch thi
    const examRes = await pool.request()
      .input('id', sql.NVarChar(20), id)
      .query(`
        SELECT lt.*, hp.MaHocPhan, hp.TenHocPhan, hp.SoTinChi, lhp.MaLopHocPhan
        FROM DangKyHocPhan dk
        JOIN LopHocPhan lhp ON dk.LopHocPhanId = lhp.LopHocPhanId
        JOIN HocPhan hp ON lhp.HocPhanId = hp.HocPhanId
        JOIN LichThi lt ON lhp.LopHocPhanId = lt.LopHocPhanId
        WHERE dk.StudentId = @id
        ORDER BY lt.NgayThi, lt.CaThi
      `);

    // 5. Chuyên cần / Điểm danh
    const attendanceRes = await pool.request()
      .input('id', sql.NVarChar(20), id)
      .query(`
        SELECT dd.*, lhp.MaLopHocPhan, hp.TenHocPhan
        FROM DiemDanh dd
        JOIN LopHocPhan lhp ON dd.LopHocPhanId = lhp.LopHocPhanId
        JOIN HocPhan hp ON lhp.HocPhanId = hp.HocPhanId
        WHERE dd.StudentId = @id
        ORDER BY dd.NgayDiemDanh DESC
      `);

    return res.json({
      success: true,
      data: {
        profile: student,
        grades: gradesRes.recordset || [],
        schedule: scheduleRes.recordset || [],
        exams: examRes.recordset || [],
        attendance: attendanceRes.recordset || [],
      },
    });
  } catch (err) {
    console.error('Lỗi lấy full details sinh viên:', err.message);
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// 4. TÀI KHOẢN (ACCOUNTS MANAGEMENT)
// ─────────────────────────────────────────────────────────────────────────────

router.get('/users', async (req, res) => {
  const { search, page = 1 } = req.query;
  const pageSize = req.query.pageSize || req.query.limit || 20;
  const pg = Math.max(1, parseInt(page) || 1);
  const ps = Math.max(1, Math.min(100, parseInt(pageSize) || 20));
  const offset = (pg - 1) * ps;

  try {
    const pool = await getPool();
    const reqQuery = pool.request()
      .input('search', sql.NVarChar(150), search ? `%${search.trim()}%` : null)
      .input('offset', sql.Int, offset)
      .input('pageSize', sql.Int, ps);

    const whereClause = `
      WHERE (@search IS NULL OR u.Username LIKE @search OR u.FullName LIKE @search OR u.Email LIKE @search OR u.StudentId LIKE @search)
    `;

    const countRes = await reqQuery.query(`SELECT COUNT(*) AS total FROM Users u ${whereClause}`);
    const result = await reqQuery.query(`
      SELECT u.UserId, u.Username, u.Role, u.StudentId, u.FullName, u.Email,
             u.IsActive, u.LastLoginAt, u.FailedLoginCount, u.LockedUntil, u.CreatedAt,
             CAST(CASE WHEN u.IsActive = 0 OR (u.LockedUntil IS NOT NULL AND u.LockedUntil > SYSDATETIME()) THEN 1 ELSE 0 END AS BIT) AS IsLocked
      FROM Users u
      ${whereClause}
      ORDER BY u.CreatedAt DESC
      OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY
    `);
    return res.json({
      success: true,
      data: result.recordset,
      pagination: {
        page: pg,
        pageSize: ps,
        totalCount: countRes.recordset[0]?.total || 0,
      },
    });
  } catch (err) {
    console.error('Lỗi lấy danh sách tài khoản:', err.message);
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

// Tạo tài khoản cho người dùng / sinh viên
router.post('/users', [
  body('username').trim().notEmpty().withMessage('Tên đăng nhập không được để trống.'),
  body('password').isLength({ min: 6 }).withMessage('Mật khẩu tối thiểu 6 ký tự.'),
  body('role').isIn(['Admin', 'Staff', 'Student']).withMessage('Vai trò hợp lệ: Admin, Staff hoặc Student.'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, message: errors.array()[0].msg });

  const { username, password, role, studentId, fullName, email } = req.body;
  const trimmedUsername = username.trim();
  const trimmedEmail = email ? email.trim().toLowerCase() : null;
  const trimmedFullName = fullName ? fullName.trim() : null;
  let linkedStudentId = studentId ? studentId.trim().toUpperCase() : null;

  try {
    const pool = await getPool();
    const existing = await pool.request()
      .input('username', sql.NVarChar(100), trimmedUsername)
      .query('SELECT UserId FROM Users WHERE Username = @username');

    if (existing.recordset.length > 0) {
      return res.status(409).json({ success: false, message: 'Tên đăng nhập đã tồn tại.' });
    }

    if (role === 'Student') {
      if (linkedStudentId) {
        const studentCheck = await pool.request()
          .input('sid', sql.NVarChar(20), linkedStudentId)
          .query('SELECT StudentId FROM Students WHERE StudentId = @sid');
        if (studentCheck.recordset.length === 0) {
          return res.status(400).json({
            success: false,
            message: `MSSV "${linkedStudentId}" chưa tồn tại trong danh sách sinh viên. Vui lòng thêm sinh viên trước hoặc để trống trường MSSV liên kết.`,
          });
        }
      } else {
        // Tự động liên kết nếu tên đăng nhập trùng khớp với MSSV đã có trong bảng Students
        const autoMatch = await pool.request()
          .input('sid', sql.NVarChar(20), trimmedUsername.toUpperCase())
          .query('SELECT StudentId FROM Students WHERE StudentId = @sid');
        if (autoMatch.recordset.length > 0) {
          linkedStudentId = autoMatch.recordset[0].StudentId;
        }
      }
    } else {
      linkedStudentId = null;
    }

    const hash = await bcrypt.hash(password, 12);
    await pool.request()
      .input('username', sql.NVarChar(100), trimmedUsername)
      .input('hash', sql.NVarChar(255), hash)
      .input('role', sql.NVarChar(20), role)
      .input('studentId', sql.NVarChar(20), linkedStudentId)
      .input('fullName', sql.NVarChar(150), trimmedFullName)
      .input('email', sql.NVarChar(150), trimmedEmail)
      .query(`
        INSERT INTO Users (Username, PasswordHash, Role, StudentId, FullName, Email)
        VALUES (@username, @hash, @role, @studentId, @fullName, @email)
      `);

    await writeAuditLog(pool, req, 'INSERT', 'Users', trimmedUsername, { role, studentId: linkedStudentId });
    return res.status(201).json({ success: true, message: 'Tạo tài khoản thành công!' });
  } catch (err) {
    console.error('Lỗi tạo tài khoản:', err.message);
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

// Đặt lại mật khẩu tài khoản
router.put('/users/:id/reset-password', async (req, res) => {
  const { id } = req.params;
  const { newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ success: false, message: 'Mật khẩu mới phải có tối thiểu 6 ký tự.' });
  }
  try {
    const pool = await getPool();
    const hash = await bcrypt.hash(newPassword, 12);
    await pool.request()
      .input('id', sql.Int, parseInt(id))
      .input('hash', sql.NVarChar(255), hash)
      .query(`
        UPDATE Users
        SET PasswordHash = @hash, FailedLoginCount = 0, LockedUntil = NULL, UpdatedAt = SYSDATETIME()
        WHERE UserId = @id
      `);

    await writeAuditLog(pool, req, 'UPDATE', 'Users', id, { action: 'Reset password' });
    return res.json({ success: true, message: 'Đặt lại mật khẩu thành công!' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

// Khóa / Mở khóa tài khoản
router.put('/users/:id/toggle-lock', async (req, res) => {
  const { id } = req.params;
  const { isActive } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, parseInt(id))
      .input('active', sql.Bit, isActive ? 1 : 0)
      .query(`
        UPDATE Users
        SET IsActive = @active, FailedLoginCount = 0, LockedUntil = NULL, UpdatedAt = SYSDATETIME()
        WHERE UserId = @id
      `);

    await writeAuditLog(pool, req, 'UPDATE', 'Users', id, { isActive });
    return res.json({ success: true, message: isActive ? 'Đã mở khóa tài khoản!' : 'Đã khóa tài khoản thành công!' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

// Đổi vai trò (Admin / Staff / Student)
router.put('/users/:id/change-role', async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;
  if (!['Admin', 'Staff', 'Student'].includes(role)) {
    return res.status(400).json({ success: false, message: 'Vai trò chỉ có thể là Admin, Staff hoặc Student.' });
  }
  try {
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, parseInt(id))
      .input('role', sql.NVarChar(20), role)
      .query('UPDATE Users SET Role = @role, UpdatedAt = SYSDATETIME() WHERE UserId = @id');

    await writeAuditLog(pool, req, 'UPDATE', 'Users', id, { newRole: role });
    return res.json({ success: true, message: `Đã thay đổi vai trò tài khoản thành "${role}"!` });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// 5. HỌC VỤ (ACADEMIC MODULES)
// ─────────────────────────────────────────────────────────────────────────────

// Học kỳ
router.get('/semesters', async (req, res) => {
  try {
    const pool = await getPool();
    const resHk = await pool.request().query('SELECT * FROM HocKy ORDER BY NamHoc DESC, MaHocKy DESC');
    return res.json({ success: true, data: resHk.recordset });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

router.put('/semesters/:id/set-current', async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await getPool();
    await pool.request().query('UPDATE HocKy SET IsCurrent = 0');
    await pool.request().input('id', sql.Int, parseInt(id)).query('UPDATE HocKy SET IsCurrent = 1 WHERE HocKyId = @id');
    await writeAuditLog(pool, req, 'UPDATE', 'HocKy', id, { note: 'Đặt làm học kỳ hiện tại' });
    return res.json({ success: true, message: 'Đã chuyển học kỳ hiện tại thành công!' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

// Học phần (Courses)
router.get('/courses', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query('SELECT hp.*, f.FacultyName FROM HocPhan hp LEFT JOIN Faculties f ON hp.FacultyId = f.FacultyId ORDER BY hp.MaHocPhan');
    return res.json({ success: true, data: r.recordset });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

router.post('/courses', async (req, res) => {
  const { courseCode, courseName, credits, facultyId, theoryHours, practiceHours, description } = req.body;
  if (!courseCode || !courseName) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập mã học phần và tên học phần.' });
  }
  try {
    const pool = await getPool();
    await pool.request()
      .input('code', sql.NVarChar(20), courseCode.trim().toUpperCase())
      .input('name', sql.NVarChar(200), courseName.trim())
      .input('tc', sql.Int, parseInt(credits) || 3)
      .input('facId', sql.Int, facultyId ? parseInt(facultyId) : null)
      .input('lt', sql.Int, parseInt(theoryHours) || 30)
      .input('th', sql.Int, parseInt(practiceHours) || 0)
      .input('desc', sql.NVarChar(500), description || null)
      .query(`
        INSERT INTO HocPhan (MaHocPhan, TenHocPhan, SoTinChi, FacultyId, SoTietLyThuyet, SoTietThucHanh, MoTa)
        VALUES (@code, @name, @tc, @facId, @lt, @th, @desc)
      `);
    await writeAuditLog(pool, req, 'INSERT', 'HocPhan', courseCode, { courseName });
    return res.status(201).json({ success: true, message: 'Thêm học phần thành công!' });
  } catch (err) {
    if (err.message.includes('UNIQUE')) return res.status(409).json({ success: false, message: 'Mã học phần này đã tồn tại.' });
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

// Lớp học phần (Course Classes)
router.get('/course-classes', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query(`
      SELECT lhp.*, hp.MaHocPhan, hp.TenHocPhan, hp.SoTinChi, hk.TenHocKy, hk.NamHoc,
             (SELECT COUNT(*) FROM DangKyHocPhan dk WHERE dk.LopHocPhanId = lhp.LopHocPhanId) AS SiSoHienTai
      FROM LopHocPhan lhp
      JOIN HocPhan hp ON lhp.HocPhanId = hp.HocPhanId
      LEFT JOIN HocKy hk ON lhp.HocKyId = hk.HocKyId
      ORDER BY lhp.MaLopHocPhan
    `);
    return res.json({ success: true, data: r.recordset });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

router.post('/course-classes', async (req, res) => {
  const { classCode, courseId, semesterId, lecturer, room, dayOfWeek, startPeriod, periods, maxCapacity } = req.body;
  if (!classCode || !courseId) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập mã lớp học phần và chọn môn học.' });
  }
  try {
    const pool = await getPool();
    await pool.request()
      .input('code', sql.NVarChar(50), classCode.trim().toUpperCase())
      .input('hpId', sql.Int, parseInt(courseId))
      .input('hkId', sql.Int, semesterId ? parseInt(semesterId) : null)
      .input('lecturer', sql.NVarChar(150), lecturer || null)
      .input('room', sql.NVarChar(50), room || 'B2-301')
      .input('day', sql.Int, parseInt(dayOfWeek) || 2)
      .input('start', sql.Int, parseInt(startPeriod) || 1)
      .input('periods', sql.Int, parseInt(periods) || 3)
      .input('max', sql.Int, parseInt(maxCapacity) || 60)
      .query(`
        INSERT INTO LopHocPhan (MaLopHocPhan, HocPhanId, HocKyId, GiangVien, PhongHoc, ThuTrongTuan, TietBatDau, SoTiet, SiSoToiDa)
        VALUES (@code, @hpId, @hkId, @lecturer, @room, @day, @start, @periods, @max)
      `);
    await writeAuditLog(pool, req, 'INSERT', 'LopHocPhan', classCode, { lecturer, room });
    return res.status(201).json({ success: true, message: 'Tạo lớp học phần thành công!' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server: ' + err.message });
  }
});

// Nhập điểm (Grades - Thang 0 đến 10)
router.get('/grades/class/:classId', async (req, res) => {
  const { classId } = req.params;
  try {
    const pool = await getPool();
    const r = await pool.request()
      .input('classId', sql.Int, parseInt(classId))
      .query(`
        SELECT dk.StudentId, s.FullName, c.ClassName,
               d.DiemId, d.DiemChuyenCan, d.DiemGiuaKy, d.DiemCuoiKy, d.DiemTongKet, d.DiemChu, d.KetQua
        FROM DangKyHocPhan dk
        JOIN Students s ON dk.StudentId = s.StudentId
        LEFT JOIN Classes c ON s.ClassId = c.ClassId
        LEFT JOIN Diem d ON dk.StudentId = d.StudentId AND dk.LopHocPhanId = d.LopHocPhanId
        WHERE dk.LopHocPhanId = @classId
        ORDER BY dk.StudentId
      `);
    return res.json({ success: true, data: r.recordset });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

// Lưu điểm sinh viên (Thang 0-10, tự động tính tổng kết & điểm chữ)
router.put('/grades/save-single', async (req, res) => {
  const { studentId, classId, chuyenCan, giuaKy, cuoiKy } = req.body;
  if (!studentId || !classId) {
    return res.status(400).json({ success: false, message: 'Thiếu thông tin sinh viên hoặc lớp học phần.' });
  }

  const cc = chuyenCan !== undefined && chuyenCan !== '' ? Math.max(0, Math.min(10, parseFloat(chuyenCan))) : null;
  const gk = giuaKy !== undefined && giuaKy !== '' ? Math.max(0, Math.min(10, parseFloat(giuaKy))) : null;
  const ck = cuoiKy !== undefined && cuoiKy !== '' ? Math.max(0, Math.min(10, parseFloat(cuoiKy))) : null;

  let tk = null;
  let letter = null;
  let result = null;

  if (cc !== null && gk !== null && ck !== null) {
    tk = Math.round((cc * 0.1 + gk * 0.4 + ck * 0.5) * 10) / 10;
    if (tk >= 9.0) letter = 'A+';
    else if (tk >= 8.5) letter = 'A';
    else if (tk >= 8.0) letter = 'B+';
    else if (tk >= 7.0) letter = 'B';
    else if (tk >= 6.5) letter = 'C+';
    else if (tk >= 5.5) letter = 'C';
    else if (tk >= 5.0) letter = 'D+';
    else if (tk >= 4.0) letter = 'D';
    else letter = 'F';
    result = tk >= 4.0 ? 'Đạt' : 'Không đạt';
  }

  try {
    const pool = await getPool();
    const existing = await pool.request()
      .input('sid', sql.NVarChar(20), studentId)
      .input('cid', sql.Int, parseInt(classId))
      .query('SELECT DiemId FROM Diem WHERE StudentId = @sid AND LopHocPhanId = @cid');

    if (existing.recordset.length > 0) {
      await pool.request()
        .input('sid', sql.NVarChar(20), studentId)
        .input('cid', sql.Int, parseInt(classId))
        .input('cc', sql.Decimal(4, 2), cc)
        .input('gk', sql.Decimal(4, 2), gk)
        .input('ck', sql.Decimal(4, 2), ck)
        .input('tk', sql.Decimal(4, 2), tk)
        .input('letter', sql.NVarChar(5), letter)
        .input('res', sql.NVarChar(20), result)
        .query(`
          UPDATE Diem
          SET DiemChuyenCan = @cc, DiemGiuaKy = @gk, DiemCuoiKy = @ck,
              DiemTongKet = @tk, DiemChu = @letter, KetQua = @res, UpdatedAt = SYSDATETIME()
          WHERE StudentId = @sid AND LopHocPhanId = @cid
        `);
    } else {
      await pool.request()
        .input('sid', sql.NVarChar(20), studentId)
        .input('cid', sql.Int, parseInt(classId))
        .input('cc', sql.Decimal(4, 2), cc)
        .input('gk', sql.Decimal(4, 2), gk)
        .input('ck', sql.Decimal(4, 2), ck)
        .input('tk', sql.Decimal(4, 2), tk)
        .input('letter', sql.NVarChar(5), letter)
        .input('res', sql.NVarChar(20), result)
        .query(`
          INSERT INTO Diem (StudentId, LopHocPhanId, DiemChuyenCan, DiemGiuaKy, DiemCuoiKy, DiemTongKet, DiemChu, KetQua)
          VALUES (@sid, @cid, @cc, @gk, @ck, @tk, @letter, @res)
        `);
    }

    await writeAuditLog(pool, req, 'UPDATE', 'Diem', studentId, { classId, tk, letter });
    return res.json({ success: true, message: `Đã lưu điểm cho sinh viên ${studentId} (Điểm TK: ${tk || '—'} - Điểm chữ: ${letter || '—'})!` });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server khi lưu điểm: ' + err.message });
  }
});

// Lịch thi (Exam schedule)
router.get('/exam-schedules', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query(`
      SELECT lt.*, lhp.MaLopHocPhan, hp.MaHocPhan, hp.TenHocPhan, hp.SoTinChi, hk.TenHocKy
      FROM LichThi lt
      JOIN LopHocPhan lhp ON lt.LopHocPhanId = lhp.LopHocPhanId
      JOIN HocPhan hp ON lhp.HocPhanId = hp.HocPhanId
      LEFT JOIN HocKy hk ON lt.HocKyId = hk.HocKyId
      ORDER BY lt.NgayThi, lt.CaThi
    `);
    return res.json({ success: true, data: r.recordset });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

router.post('/exam-schedules', async (req, res) => {
  const { classId, semesterId, examDate, session, examTime, room, format, duration } = req.body;
  if (!classId || !examDate) {
    return res.status(400).json({ success: false, message: 'Vui lòng chọn lớp học phần và ngày thi.' });
  }
  try {
    const pool = await getPool();
    await pool.request()
      .input('cid', sql.Int, parseInt(classId))
      .input('semId', sql.Int, semesterId ? parseInt(semesterId) : null)
      .input('date', sql.Date, examDate)
      .input('session', sql.Int, parseInt(session) || 1)
      .input('time', sql.NVarChar(50), examTime || '07:30 - 09:00')
      .input('room', sql.NVarChar(50), room || 'C2-302')
      .input('format', sql.NVarChar(100), format || 'Trắc nghiệm máy tính')
      .input('duration', sql.Int, parseInt(duration) || 90)
      .query(`
        INSERT INTO LichThi (LopHocPhanId, HocKyId, NgayThi, CaThi, GioThi, PhongThi, HinhThucThi, ThoiLuongPhut)
        VALUES (@cid, @semId, @date, @session, @time, @room, @format, @duration)
      `);
    await writeAuditLog(pool, req, 'INSERT', 'LichThi', classId, { examDate, room });
    return res.status(201).json({ success: true, message: 'Thêm lịch thi thành công!' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// 6. NHẬT KÝ THAO TÁC (AUDIT LOGS)
// ─────────────────────────────────────────────────────────────────────────────

router.get('/audit-logs', async (req, res) => {
  const { page = 1, pageSize = 20, action, search } = req.query;
  const pg = Math.max(1, parseInt(page));
  const ps = Math.max(1, Math.min(100, parseInt(pageSize)));
  const offset = (pg - 1) * ps;

  try {
    const pool = await getPool();
    const reqQuery = pool.request()
      .input('action', sql.NVarChar(50), action || null)
      .input('search', sql.NVarChar(100), search ? `%${search.trim()}%` : null)
      .input('offset', sql.Int, offset)
      .input('pageSize', sql.Int, ps);

    const where = `
      WHERE (@action IS NULL OR Action = @action)
        AND (@search IS NULL OR Username LIKE @search OR EntityName LIKE @search OR EntityId LIKE @search OR NewValues LIKE @search)
    `;

    const countRes = await reqQuery.query(`SELECT COUNT(*) AS total FROM AuditLogs ${where}`);
    const dataRes = await reqQuery.query(`
      SELECT LogId, UserId, Username, Action, EntityName, EntityId, NewValues, IpAddress, UserAgent, CreatedAt
      FROM AuditLogs
      ${where}
      ORDER BY CreatedAt DESC
      OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY
    `);

    return res.json({
      success: true,
      data: dataRes.recordset,
      pagination: {
        page: pg,
        pageSize: ps,
        totalCount: countRes.recordset[0]?.total || 0,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server khi tải nhật ký thao tác.' });
  }
});

module.exports = router;
