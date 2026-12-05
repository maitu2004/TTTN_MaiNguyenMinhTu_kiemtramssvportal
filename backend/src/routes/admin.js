/**
 * Routes quản trị hệ thống EduPortal (Admin only) - MySQL / TiDB Cloud
 * Bao gồm:
 * 1. Tổng quan & Thống kê (/overview)
 * 2. Khoa - Ngành - Lớp (Kiểm tra ràng buộc dữ liệu con khi xóa)
 * 3. Sinh viên (Tìm kiếm, phân trang LIMIT/OFFSET, CRUD, Chi tiết đa tab)
 * 4. Tài khoản (Tạo, đặt lại mật khẩu, khóa/mở khóa, đổi vai trò)
 * 5. Học vụ (Học kỳ, Học phần, Lớp học phần, Điểm, Lịch thi)
 * 6. Nhật ký thao tác (Audit logs)
 */
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const { query } = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('Admin'));

// Helper ghi nhật ký kiểm toán (Audit Log)
async function writeAuditLog(req, action, entityName, entityId, details) {
  try {
    await query(
      `INSERT INTO AuditLogs (UserId, Username, Action, EntityName, EntityId, NewValues, IpAddress, UserAgent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user?.userId || null,
        req.user?.username || 'admin',
        action,
        entityName,
        entityId ? String(entityId) : null,
        details ? JSON.stringify(details) : null,
        req.ip || '',
        (req.headers['user-agent'] || '').substring(0, 500),
      ]
    );
  } catch (err) {
    console.error('Lỗi ghi audit log:', err.message);
  }
}

function isDuplicateError(err) {
  return err?.code === 'ER_DUP_ENTRY' || (err?.message && err.message.includes('Duplicate'));
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. TỔNG QUAN (ADMIN OVERVIEW)
// ─────────────────────────────────────────────────────────────────────────────
router.get('/overview', async (req, res) => {
  try {
    const [studentsCount, facultiesCount, classesCount, lockedCount] = await Promise.all([
      query('SELECT COUNT(*) AS total FROM Students'),
      query('SELECT COUNT(*) AS total FROM Faculties WHERE IsActive = 1'),
      query('SELECT COUNT(*) AS total FROM Classes WHERE IsActive = 1'),
      query('SELECT COUNT(*) AS total FROM Users WHERE IsActive = 0 OR (LockedUntil IS NOT NULL AND LockedUntil > NOW())'),
    ]);

    const facultyDist = await query(`
      SELECT f.FacultyId, f.FacultyName, f.FacultyCode, COUNT(s.StudentId) AS StudentCount
      FROM Faculties f
      LEFT JOIN Majors m ON f.FacultyId = m.FacultyId
      LEFT JOIN Students s ON m.MajorId = s.MajorId
      GROUP BY f.FacultyId, f.FacultyName, f.FacultyCode
      ORDER BY StudentCount DESC
    `);

    const recentLogs = await query(`
      SELECT LogId, Username, Action, EntityName, EntityId, NewValues, IpAddress, CreatedAt
      FROM AuditLogs
      ORDER BY CreatedAt DESC
      LIMIT 8
    `);

    return res.json({
      success: true,
      data: {
        stats: {
          totalStudents: Number(studentsCount[0]?.total || 0),
          totalFaculties: Number(facultiesCount[0]?.total || 0),
          totalClasses: Number(classesCount[0]?.total || 0),
          lockedAccounts: Number(lockedCount[0]?.total || 0),
        },
        facultyDistribution: facultyDist || [],
        recentLogs: recentLogs || [],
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
router.get('/structure/all', async (req, res) => {
  try {
    const [faculties, majors, classes] = await Promise.all([
      query('SELECT * FROM Faculties ORDER BY FacultyCode'),
      query('SELECT * FROM Majors ORDER BY MajorCode'),
      query('SELECT * FROM Classes ORDER BY ClassName'),
    ]);
    return res.json({ success: true, data: { faculties, majors, classes } });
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
    await query(
      'INSERT INTO Faculties (FacultyCode, FacultyName, Description) VALUES (?, ?, ?)',
      [facultyCode.trim().toUpperCase(), facultyName.trim(), description || null]
    );
    await writeAuditLog(req, 'INSERT', 'Faculties', facultyCode, { facultyName });
    return res.status(201).json({ success: true, message: 'Thêm khoa thành công!' });
  } catch (err) {
    if (isDuplicateError(err)) {
      return res.status(409).json({ success: false, message: 'Mã khoa này đã tồn tại.' });
    }
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

router.put('/faculties/:id', async (req, res) => {
  const { id } = req.params;
  const { facultyName, description, isActive } = req.body;
  try {
    await query(
      'UPDATE Faculties SET FacultyName = ?, Description = ?, IsActive = ?, UpdatedAt = NOW() WHERE FacultyId = ?',
      [facultyName.trim(), description || null, isActive !== undefined ? (isActive ? 1 : 0) : 1, parseInt(id)]
    );
    await writeAuditLog(req, 'UPDATE', 'Faculties', id, { facultyName, isActive });
    return res.json({ success: true, message: 'Cập nhật khoa thành công!' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

router.delete('/faculties/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const checkMajors = await query('SELECT COUNT(*) AS total FROM Majors WHERE FacultyId = ?', [parseInt(id)]);
    const total = Number(checkMajors[0]?.total || 0);
    if (total > 0) {
      return res.status(400).json({
        success: false,
        message: `Không thể xóa khoa vì còn ${total} ngành trực thuộc. Vui lòng chuyển hoặc xóa các ngành trước!`,
      });
    }

    await query('DELETE FROM Faculties WHERE FacultyId = ?', [parseInt(id)]);
    await writeAuditLog(req, 'DELETE', 'Faculties', id, null);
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
    await query(
      'INSERT INTO Majors (MajorCode, MajorName, FacultyId, Description) VALUES (?, ?, ?, ?)',
      [majorCode.trim().toUpperCase(), majorName.trim(), parseInt(facultyId), description || null]
    );
    await writeAuditLog(req, 'INSERT', 'Majors', majorCode, { majorName, facultyId });
    return res.status(201).json({ success: true, message: 'Thêm ngành học thành công!' });
  } catch (err) {
    if (isDuplicateError(err)) return res.status(409).json({ success: false, message: 'Mã ngành đã tồn tại.' });
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

router.put('/majors/:id', async (req, res) => {
  const { id } = req.params;
  const { majorName, facultyId, description, isActive } = req.body;
  try {
    await query(
      'UPDATE Majors SET MajorName = ?, FacultyId = ?, Description = ?, IsActive = ?, UpdatedAt = NOW() WHERE MajorId = ?',
      [majorName.trim(), parseInt(facultyId), description || null, isActive !== undefined ? (isActive ? 1 : 0) : 1, parseInt(id)]
    );
    await writeAuditLog(req, 'UPDATE', 'Majors', id, { majorName });
    return res.json({ success: true, message: 'Cập nhật ngành học thành công!' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

router.delete('/majors/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const checkClasses = await query('SELECT COUNT(*) AS total FROM Classes WHERE MajorId = ?', [parseInt(id)]);
    const total = Number(checkClasses[0]?.total || 0);
    if (total > 0) {
      return res.status(400).json({
        success: false,
        message: `Không thể xóa ngành vì còn ${total} lớp trực thuộc. Vui lòng chuyển hoặc xóa các lớp trước!`,
      });
    }

    await query('DELETE FROM Majors WHERE MajorId = ?', [parseInt(id)]);
    await writeAuditLog(req, 'DELETE', 'Majors', id, null);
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
    await query(
      'INSERT INTO Classes (ClassName, MajorId, AcademicYear, MaxStudents) VALUES (?, ?, ?, ?)',
      [className.trim().toUpperCase(), parseInt(majorId), parseInt(academicYear), parseInt(maxStudents) || 60]
    );
    await writeAuditLog(req, 'INSERT', 'Classes', className, { majorId, academicYear });
    return res.status(201).json({ success: true, message: 'Thêm lớp học thành công!' });
  } catch (err) {
    if (isDuplicateError(err)) return res.status(409).json({ success: false, message: 'Tên lớp này đã tồn tại.' });
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

router.put('/classes/:id', async (req, res) => {
  const { id } = req.params;
  const { className, majorId, academicYear, maxStudents, isActive } = req.body;
  try {
    await query(
      'UPDATE Classes SET ClassName = ?, MajorId = ?, AcademicYear = ?, MaxStudents = ?, IsActive = ?, UpdatedAt = NOW() WHERE ClassId = ?',
      [
        className.trim().toUpperCase(),
        parseInt(majorId),
        parseInt(academicYear),
        parseInt(maxStudents) || 60,
        isActive !== undefined ? (isActive ? 1 : 0) : 1,
        parseInt(id),
      ]
    );
    await writeAuditLog(req, 'UPDATE', 'Classes', id, { className });
    return res.json({ success: true, message: 'Cập nhật lớp học thành công!' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

router.delete('/classes/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const checkStudents = await query('SELECT COUNT(*) AS total FROM Students WHERE ClassId = ?', [parseInt(id)]);
    const total = Number(checkStudents[0]?.total || 0);
    if (total > 0) {
      return res.status(400).json({
        success: false,
        message: `Không thể xóa lớp vì còn ${total} sinh viên theo học! Vui lòng chuyển lớp cho sinh viên trước.`,
      });
    }

    await query('DELETE FROM Classes WHERE ClassId = ?', [parseInt(id)]);
    await writeAuditLog(req, 'DELETE', 'Classes', id, null);
    return res.json({ success: true, message: 'Xóa lớp học thành công!' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi khi xóa lớp.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// 3. SINH VIÊN (QUẢN LÝ, TÌM KIẾM, PHÂN TRANG LIMIT/OFFSET, CHI TIẾT ĐA TAB)
// ─────────────────────────────────────────────────────────────────────────────
router.get('/students', async (req, res) => {
  const { search, facultyId, majorId, classId, status, page = 1 } = req.query;
  const pageSize = req.query.pageSize || req.query.limit || 15;
  const pg = Math.max(1, parseInt(page) || 1);
  const ps = Math.max(1, Math.min(100, parseInt(pageSize) || 15));
  const offset = (pg - 1) * ps;

  const conditions = [];
  const params = [];

  if (search && search.trim()) {
    const keyword = `%${search.trim()}%`;
    conditions.push('(s.StudentId LIKE ? OR s.FullName LIKE ? OR s.Email LIKE ?)');
    params.push(keyword, keyword, keyword);
  }
  if (facultyId) {
    conditions.push('f.FacultyId = ?');
    params.push(parseInt(facultyId));
  }
  if (majorId) {
    conditions.push('m.MajorId = ?');
    params.push(parseInt(majorId));
  }
  if (classId) {
    conditions.push('c.ClassId = ?');
    params.push(parseInt(classId));
  }
  if (status) {
    conditions.push('s.AcademicStatus = ?');
    params.push(status);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const fromClause = `
    FROM Students s
    LEFT JOIN Classes c ON s.ClassId = c.ClassId
    LEFT JOIN Majors m ON s.MajorId = m.MajorId
    LEFT JOIN Faculties f ON m.FacultyId = f.FacultyId
  `;

  try {
    const countRes = await query(`SELECT COUNT(*) AS total ${fromClause} ${whereClause}`, params);
    const dataRes = await query(
      `SELECT s.StudentId, s.FullName, s.DateOfBirth, s.Gender, s.Email, s.Phone,
              s.ClassId, c.ClassName, s.MajorId, m.MajorName, f.FacultyName,
              s.EnrollmentYear, s.EducationType, s.AcademicStatus, s.GPA, s.Address, s.UpdatedAt
       ${fromClause}
       ${whereClause}
       ORDER BY s.StudentId DESC
       LIMIT ? OFFSET ?`,
      [...params, ps, offset]
    );

    return res.json({
      success: true,
      data: dataRes,
      pagination: {
        page: pg,
        pageSize: ps,
        totalCount: Number(countRes[0]?.total || 0),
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
    if (createAccount) {
      const existingUser = await query('SELECT UserId FROM Users WHERE Username = ?', [trimmedId]);
      if (existingUser.length > 0) {
        return res.status(409).json({ success: false, message: `Tên đăng nhập "${trimmedId}" đã tồn tại trong bảng tài khoản.` });
      }
    }

    await query(
      `INSERT INTO Students (StudentId, FullName, DateOfBirth, Gender, Email, Phone, ClassId, MajorId, EnrollmentYear, EducationType, AcademicStatus, Address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        trimmedId,
        trimmedName,
        dateOfBirth || null,
        safeGender,
        trimmedEmail,
        phone ? phone.trim() : null,
        classId ? parseInt(classId) : null,
        majorId ? parseInt(majorId) : null,
        parsedYear,
        safeEdu,
        safeStatus,
        address ? address.trim() : null,
      ]
    );

    if (createAccount) {
      const rounds = parseInt(process.env.BCRYPT_ROUNDS) || 10;
      const hash = await bcrypt.hash(accountPassword, rounds);
      await query(
        `INSERT INTO Users (Username, PasswordHash, Role, StudentId, FullName, Email)
         VALUES (?, ?, 'Student', ?, ?, ?)`,
        [trimmedId, hash, trimmedId, trimmedName, trimmedEmail]
      );
      await writeAuditLog(req, 'INSERT', 'Users', trimmedId, { role: 'Student', studentId: trimmedId });
    }

    await writeAuditLog(req, 'INSERT', 'Students', trimmedId, {
      fullName: trimmedName,
      email: trimmedEmail,
      createAccount: Boolean(createAccount),
    });

    return res.status(201).json({
      success: true,
      message: createAccount ? 'Thêm sinh viên và tạo tài khoản đăng nhập thành công!' : 'Thêm sinh viên thành công!',
    });
  } catch (err) {
    console.error('Lỗi thêm sinh viên:', err.message);
    if (isDuplicateError(err)) {
      return res.status(409).json({ success: false, message: 'Mã số sinh viên hoặc email đã tồn tại trong hệ thống.' });
    }
    if (err.code === 'ER_NO_REFERENCED_ROW_2' || (err.message && err.message.includes('foreign key'))) {
      return res.status(400).json({ success: false, message: 'Lớp học hoặc ngành học được chọn không hợp lệ.' });
    }
    return res.status(500).json({ success: false, message: 'Lỗi server khi thêm sinh viên.' });
  }
});

// Sửa sinh viên
router.put('/students/:id', async (req, res) => {
  const { id } = req.params;
  const {
    fullName, dateOfBirth, gender, email, phone,
    classId, majorId, enrollmentYear, educationType, academicStatus, address, gpa,
  } = req.body;

  const trimmedName = fullName ? fullName.trim() : '';
  const trimmedEmail = email ? email.trim().toLowerCase() : '';
  if (!trimmedName || !trimmedEmail) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ họ tên và email sinh viên.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return res.status(400).json({ success: false, message: 'Email sinh viên không đúng định dạng.' });
  }

  try {
    await query(
      `UPDATE Students
       SET FullName = ?, DateOfBirth = ?, Gender = ?, Email = ?,
           Phone = ?, ClassId = ?, MajorId = ?,
           EnrollmentYear = COALESCE(?, EnrollmentYear),
           EducationType = COALESCE(?, EducationType),
           AcademicStatus = ?, Address = ?, GPA = ?, UpdatedAt = NOW()
       WHERE StudentId = ?`,
      [
        trimmedName,
        dateOfBirth || null,
        ['Nam', 'Nữ', 'Khác'].includes(gender) ? gender : 'Nam',
        trimmedEmail,
        phone ? phone.trim() : null,
        classId ? parseInt(classId) : null,
        majorId ? parseInt(majorId) : null,
        enrollmentYear ? parseInt(enrollmentYear) : null,
        ['Chính quy', 'Liên thông', 'Vừa làm vừa học', 'Từ xa'].includes(educationType) ? educationType : null,
        ['Đang học', 'Bảo lưu', 'Tốt nghiệp', 'Thôi học', 'Đình chỉ'].includes(academicStatus) ? academicStatus : 'Đang học',
        address ? address.trim() : null,
        gpa !== undefined && gpa !== '' && gpa !== null ? parseFloat(gpa) : null,
        id.trim(),
      ]
    );

    await writeAuditLog(req, 'UPDATE', 'Students', id, { fullName: trimmedName, academicStatus });
    return res.json({ success: true, message: 'Cập nhật thông tin sinh viên thành công!' });
  } catch (err) {
    console.error('Lỗi cập nhật sinh viên:', err.message);
    if (isDuplicateError(err)) {
      return res.status(409).json({ success: false, message: 'Email đã tồn tại trong hệ thống.' });
    }
    return res.status(500).json({ success: false, message: 'Lỗi server khi cập nhật sinh viên.' });
  }
});

// Xóa sinh viên
router.delete('/students/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const checkGrades = await query('SELECT COUNT(*) AS total FROM Diem WHERE StudentId = ?', [id]);
    if (Number(checkGrades[0]?.total || 0) > 0) {
      await query("UPDATE Students SET AcademicStatus = 'Thôi học', UpdatedAt = NOW() WHERE StudentId = ?", [id]);
      await writeAuditLog(req, 'UPDATE', 'Students', id, { note: 'Chuyển trạng thái sang Thôi học do đã có bảng điểm' });
      return res.json({ success: true, message: 'Sinh viên đã có điểm thi trong hệ thống nên đã được chuyển trạng thái sang "Thôi học".' });
    }

    await query('DELETE FROM Users WHERE StudentId = ?', [id]);
    await query('DELETE FROM DangKyHocPhan WHERE StudentId = ?', [id]);
    await query('DELETE FROM DiemDanh WHERE StudentId = ?', [id]);
    await query('DELETE FROM Students WHERE StudentId = ?', [id]);

    await writeAuditLog(req, 'DELETE', 'Students', id, null);
    return res.json({ success: true, message: 'Đã xóa sinh viên khỏi hệ thống!' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server khi xóa sinh viên: ' + err.message });
  }
});

// Chi tiết toàn diện sinh viên theo các Tab
router.get('/students/:id/full-details', async (req, res) => {
  const { id } = req.params;
  try {
    const studentRes = await query(
      `SELECT s.*, c.ClassName, m.MajorName, f.FacultyName, f.FacultyId
       FROM Students s
       LEFT JOIN Classes c ON s.ClassId = c.ClassId
       LEFT JOIN Majors m ON s.MajorId = m.MajorId
       LEFT JOIN Faculties f ON m.FacultyId = f.FacultyId
       WHERE s.StudentId = ?`,
      [id]
    );

    if (studentRes.length === 0) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sinh viên.' });
    }

    const [grades, schedule, exams, attendance] = await Promise.all([
      query(
        `SELECT d.*, hp.MaHocPhan, hp.TenHocPhan, hp.SoTinChi, lhp.MaLopHocPhan, hk.TenHocKy, hk.NamHoc
         FROM Diem d
         JOIN LopHocPhan lhp ON d.LopHocPhanId = lhp.LopHocPhanId
         JOIN HocPhan hp ON lhp.HocPhanId = hp.HocPhanId
         LEFT JOIN HocKy hk ON lhp.HocKyId = hk.HocKyId
         WHERE d.StudentId = ?
         ORDER BY lhp.MaLopHocPhan`,
        [id]
      ),
      query(
        `SELECT dk.DangKyId, dk.TrangThai AS TrangThaiDangKy, lhp.*, hp.MaHocPhan, hp.TenHocPhan, hp.SoTinChi, hk.TenHocKy
         FROM DangKyHocPhan dk
         JOIN LopHocPhan lhp ON dk.LopHocPhanId = lhp.LopHocPhanId
         JOIN HocPhan hp ON lhp.HocPhanId = hp.HocPhanId
         LEFT JOIN HocKy hk ON lhp.HocKyId = hk.HocKyId
         WHERE dk.StudentId = ?
         ORDER BY lhp.ThuTrongTuan, lhp.TietBatDau`,
        [id]
      ),
      query(
        `SELECT lt.*, hp.MaHocPhan, hp.TenHocPhan, hp.SoTinChi, lhp.MaLopHocPhan
         FROM DangKyHocPhan dk
         JOIN LopHocPhan lhp ON dk.LopHocPhanId = lhp.LopHocPhanId
         JOIN HocPhan hp ON lhp.HocPhanId = hp.HocPhanId
         JOIN LichThi lt ON lhp.LopHocPhanId = lt.LopHocPhanId
         WHERE dk.StudentId = ?
         ORDER BY lt.NgayThi, lt.CaThi`,
        [id]
      ),
      query(
        `SELECT dd.*, lhp.MaLopHocPhan, hp.TenHocPhan
         FROM DiemDanh dd
         JOIN LopHocPhan lhp ON dd.LopHocPhanId = lhp.LopHocPhanId
         JOIN HocPhan hp ON lhp.HocPhanId = hp.HocPhanId
         WHERE dd.StudentId = ?
         ORDER BY dd.NgayDiemDanh DESC`,
        [id]
      ),
    ]);

    return res.json({
      success: true,
      data: {
        profile: studentRes[0],
        grades: grades || [],
        schedule: schedule || [],
        exams: exams || [],
        attendance: attendance || [],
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

  const params = [];
  let whereClause = '';
  if (search && search.trim()) {
    const keyword = `%${search.trim()}%`;
    whereClause = 'WHERE (u.Username LIKE ? OR u.FullName LIKE ? OR u.Email LIKE ? OR u.StudentId LIKE ?)';
    params.push(keyword, keyword, keyword, keyword);
  }

  try {
    const countRes = await query(`SELECT COUNT(*) AS total FROM Users u ${whereClause}`, params);
    const result = await query(
      `SELECT u.UserId, u.Username, u.Role, u.StudentId, u.FullName, u.Email,
              u.IsActive, u.LastLoginAt, u.FailedLoginCount, u.LockedUntil, u.CreatedAt,
              CASE WHEN u.IsActive = 0 OR (u.LockedUntil IS NOT NULL AND u.LockedUntil > NOW()) THEN 1 ELSE 0 END AS IsLocked
       FROM Users u
       ${whereClause}
       ORDER BY u.CreatedAt DESC
       LIMIT ? OFFSET ?`,
      [...params, ps, offset]
    );

    return res.json({
      success: true,
      data: result,
      pagination: {
        page: pg,
        pageSize: ps,
        totalCount: Number(countRes[0]?.total || 0),
      },
    });
  } catch (err) {
    console.error('Lỗi lấy danh sách tài khoản:', err.message);
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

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
    const existing = await query('SELECT UserId FROM Users WHERE Username = ?', [trimmedUsername]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'Tên đăng nhập đã tồn tại.' });
    }

    if (role === 'Student') {
      if (linkedStudentId) {
        const studentCheck = await query('SELECT StudentId FROM Students WHERE StudentId = ?', [linkedStudentId]);
        if (studentCheck.length === 0) {
          return res.status(400).json({
            success: false,
            message: `MSSV "${linkedStudentId}" chưa tồn tại trong danh sách sinh viên. Vui lòng thêm sinh viên trước hoặc để trống trường MSSV liên kết.`,
          });
        }
      } else {
        const autoMatch = await query('SELECT StudentId FROM Students WHERE StudentId = ?', [trimmedUsername.toUpperCase()]);
        if (autoMatch.length > 0) {
          linkedStudentId = autoMatch[0].StudentId;
        }
      }
    } else {
      linkedStudentId = null;
    }

    const rounds = parseInt(process.env.BCRYPT_ROUNDS) || 10;
    const hash = await bcrypt.hash(password, rounds);
    await query(
      `INSERT INTO Users (Username, PasswordHash, Role, StudentId, FullName, Email)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [trimmedUsername, hash, role, linkedStudentId, trimmedFullName, trimmedEmail]
    );

    await writeAuditLog(req, 'INSERT', 'Users', trimmedUsername, { role, studentId: linkedStudentId });
    return res.status(201).json({ success: true, message: 'Tạo tài khoản thành công!' });
  } catch (err) {
    console.error('Lỗi tạo tài khoản:', err.message);
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

router.put('/users/:id/reset-password', async (req, res) => {
  const { id } = req.params;
  const { newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ success: false, message: 'Mật khẩu mới phải có tối thiểu 6 ký tự.' });
  }
  try {
    const rounds = parseInt(process.env.BCRYPT_ROUNDS) || 10;
    const hash = await bcrypt.hash(newPassword, rounds);
    await query(
      'UPDATE Users SET PasswordHash = ?, FailedLoginCount = 0, LockedUntil = NULL, UpdatedAt = NOW() WHERE UserId = ?',
      [hash, parseInt(id)]
    );

    await writeAuditLog(req, 'UPDATE', 'Users', id, { action: 'Reset password' });
    return res.json({ success: true, message: 'Đặt lại mật khẩu thành công!' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

router.put('/users/:id/toggle-lock', async (req, res) => {
  const { id } = req.params;
  const { isActive } = req.body;
  try {
    await query(
      'UPDATE Users SET IsActive = ?, FailedLoginCount = 0, LockedUntil = NULL, UpdatedAt = NOW() WHERE UserId = ?',
      [isActive ? 1 : 0, parseInt(id)]
    );

    await writeAuditLog(req, 'UPDATE', 'Users', id, { isActive });
    return res.json({ success: true, message: isActive ? 'Đã mở khóa tài khoản!' : 'Đã khóa tài khoản thành công!' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

router.put('/users/:id/change-role', async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;
  if (!['Admin', 'Staff', 'Student'].includes(role)) {
    return res.status(400).json({ success: false, message: 'Vai trò chỉ có thể là Admin, Staff hoặc Student.' });
  }
  try {
    await query('UPDATE Users SET Role = ?, UpdatedAt = NOW() WHERE UserId = ?', [role, parseInt(id)]);
    await writeAuditLog(req, 'UPDATE', 'Users', id, { newRole: role });
    return res.json({ success: true, message: `Đã thay đổi vai trò tài khoản thành "${role}"!` });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// 5. HỌC VỤ (ACADEMIC MODULES)
// ─────────────────────────────────────────────────────────────────────────────
router.get('/semesters', async (req, res) => {
  try {
    const rows = await query('SELECT * FROM HocKy ORDER BY NamHoc DESC, MaHocKy DESC');
    return res.json({ success: true, data: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

router.put('/semesters/:id/set-current', async (req, res) => {
  const { id } = req.params;
  try {
    await query('UPDATE HocKy SET IsCurrent = 0');
    await query('UPDATE HocKy SET IsCurrent = 1 WHERE HocKyId = ?', [parseInt(id)]);
    await writeAuditLog(req, 'UPDATE', 'HocKy', id, { note: 'Đặt làm học kỳ hiện tại' });
    return res.json({ success: true, message: 'Đã chuyển học kỳ hiện tại thành công!' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

router.get('/courses', async (req, res) => {
  try {
    const rows = await query('SELECT hp.*, f.FacultyName FROM HocPhan hp LEFT JOIN Faculties f ON hp.FacultyId = f.FacultyId ORDER BY hp.MaHocPhan');
    return res.json({ success: true, data: rows });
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
    await query(
      `INSERT INTO HocPhan (MaHocPhan, TenHocPhan, SoTinChi, FacultyId, SoTietLyThuyet, SoTietThucHanh, MoTa)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        courseCode.trim().toUpperCase(),
        courseName.trim(),
        parseInt(credits) || 3,
        facultyId ? parseInt(facultyId) : null,
        parseInt(theoryHours) || 30,
        parseInt(practiceHours) || 0,
        description || null,
      ]
    );
    await writeAuditLog(req, 'INSERT', 'HocPhan', courseCode, { courseName });
    return res.status(201).json({ success: true, message: 'Thêm học phần thành công!' });
  } catch (err) {
    if (isDuplicateError(err)) return res.status(409).json({ success: false, message: 'Mã học phần này đã tồn tại.' });
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

router.get('/course-classes', async (req, res) => {
  try {
    const rows = await query(`
      SELECT lhp.*, hp.MaHocPhan, hp.TenHocPhan, hp.SoTinChi, hk.TenHocKy, hk.NamHoc,
             (SELECT COUNT(*) FROM DangKyHocPhan dk WHERE dk.LopHocPhanId = lhp.LopHocPhanId) AS SiSoHienTai
      FROM LopHocPhan lhp
      JOIN HocPhan hp ON lhp.HocPhanId = hp.HocPhanId
      LEFT JOIN HocKy hk ON lhp.HocKyId = hk.HocKyId
      ORDER BY lhp.MaLopHocPhan
    `);
    return res.json({ success: true, data: rows });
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
    await query(
      `INSERT INTO LopHocPhan (MaLopHocPhan, HocPhanId, HocKyId, GiangVien, PhongHoc, ThuTrongTuan, TietBatDau, SoTiet, SiSoToiDa)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        classCode.trim().toUpperCase(),
        parseInt(courseId),
        semesterId ? parseInt(semesterId) : null,
        lecturer || null,
        room || 'B2-301',
        parseInt(dayOfWeek) || 2,
        parseInt(startPeriod) || 1,
        parseInt(periods) || 3,
        parseInt(maxCapacity) || 60,
      ]
    );
    await writeAuditLog(req, 'INSERT', 'LopHocPhan', classCode, { lecturer, room });
    return res.status(201).json({ success: true, message: 'Tạo lớp học phần thành công!' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server: ' + err.message });
  }
});

router.get('/grades/class/:classId', async (req, res) => {
  const { classId } = req.params;
  try {
    const rows = await query(
      `SELECT dk.StudentId, s.FullName, c.ClassName,
              d.DiemId, d.DiemChuyenCan, d.DiemGiuaKy, d.DiemCuoiKy, d.DiemTongKet, d.DiemChu, d.KetQua
       FROM DangKyHocPhan dk
       JOIN Students s ON dk.StudentId = s.StudentId
       LEFT JOIN Classes c ON s.ClassId = c.ClassId
       LEFT JOIN Diem d ON dk.StudentId = d.StudentId AND dk.LopHocPhanId = d.LopHocPhanId
       WHERE dk.LopHocPhanId = ?
       ORDER BY dk.StudentId`,
      [parseInt(classId)]
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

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
    const existing = await query('SELECT DiemId FROM Diem WHERE StudentId = ? AND LopHocPhanId = ?', [studentId, parseInt(classId)]);

    if (existing.length > 0) {
      await query(
        `UPDATE Diem
         SET DiemChuyenCan = ?, DiemGiuaKy = ?, DiemCuoiKy = ?,
             DiemTongKet = ?, DiemChu = ?, KetQua = ?, UpdatedAt = NOW()
         WHERE StudentId = ? AND LopHocPhanId = ?`,
        [cc, gk, ck, tk, letter, result, studentId, parseInt(classId)]
      );
    } else {
      await query(
        `INSERT INTO Diem (StudentId, LopHocPhanId, DiemChuyenCan, DiemGiuaKy, DiemCuoiKy, DiemTongKet, DiemChu, KetQua)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [studentId, parseInt(classId), cc, gk, ck, tk, letter, result]
      );
    }

    await writeAuditLog(req, 'UPDATE', 'Diem', studentId, { classId, tk, letter });
    return res.json({ success: true, message: `Đã lưu điểm cho sinh viên ${studentId} (Điểm TK: ${tk || '—'} - Điểm chữ: ${letter || '—'})!` });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server khi lưu điểm: ' + err.message });
  }
});

router.get('/exam-schedules', async (req, res) => {
  try {
    const rows = await query(`
      SELECT lt.*, lhp.MaLopHocPhan, hp.MaHocPhan, hp.TenHocPhan, hp.SoTinChi, hk.TenHocKy
      FROM LichThi lt
      JOIN LopHocPhan lhp ON lt.LopHocPhanId = lhp.LopHocPhanId
      JOIN HocPhan hp ON lhp.HocPhanId = hp.HocPhanId
      LEFT JOIN HocKy hk ON lt.HocKyId = hk.HocKyId
      ORDER BY lt.NgayThi, lt.CaThi
    `);
    return res.json({ success: true, data: rows });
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
    await query(
      `INSERT INTO LichThi (LopHocPhanId, HocKyId, NgayThi, CaThi, GioThi, PhongThi, HinhThucThi, ThoiLuongPhut)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        parseInt(classId),
        semesterId ? parseInt(semesterId) : null,
        examDate,
        parseInt(session) || 1,
        examTime || '07:30 - 09:00',
        room || 'C2-302',
        format || 'Trắc nghiệm máy tính',
        parseInt(duration) || 90,
      ]
    );
    await writeAuditLog(req, 'INSERT', 'LichThi', classId, { examDate, room });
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
  const pg = Math.max(1, parseInt(page) || 1);
  const ps = Math.max(1, Math.min(100, parseInt(pageSize) || 20));
  const offset = (pg - 1) * ps;

  const conditions = [];
  const params = [];

  if (action) {
    conditions.push('Action = ?');
    params.push(action);
  }
  if (search && search.trim()) {
    const keyword = `%${search.trim()}%`;
    conditions.push('(Username LIKE ? OR EntityName LIKE ? OR EntityId LIKE ? OR NewValues LIKE ?)');
    params.push(keyword, keyword, keyword, keyword);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  try {
    const countRes = await query(`SELECT COUNT(*) AS total FROM AuditLogs ${where}`, params);
    const dataRes = await query(
      `SELECT LogId, UserId, Username, Action, EntityName, EntityId, NewValues, IpAddress, UserAgent, CreatedAt
       FROM AuditLogs
       ${where}
       ORDER BY CreatedAt DESC
       LIMIT ? OFFSET ?`,
      [...params, ps, offset]
    );

    return res.json({
      success: true,
      data: dataRes,
      pagination: {
        page: pg,
        pageSize: ps,
        totalCount: Number(countRes[0]?.total || 0),
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server khi tải nhật ký thao tác.' });
  }
});

module.exports = router;
