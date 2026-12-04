/**
 * Routes tra cứu sinh viên
 * GET /api/students          - Tìm kiếm danh sách (có phân trang)
 * GET /api/students/:id      - Xem chi tiết theo MSSV
 * POST /api/students         - Thêm sinh viên mới (Admin/Staff)
 * PUT /api/students/:id      - Cập nhật thông tin (Admin/Staff)
 * DELETE /api/students/:id   - Xóa sinh viên (Admin only)
 */
const express = require('express');
const router = express.Router();
const { body, query, param, validationResult } = require('express-validator');
const { getPool, sql } = require('../config/database');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');

// ─── GET /api/students ────────────────────────────────────────────────────────
// Tra cứu danh sách: Admin/Staff xem đủ; Sinh viên xem chi tiết bản thân, người khác chỉ xem MSSV, Tên, Trạng thái
router.get('/', optionalAuth, async (req, res) => {
  const {
    search = '',
    facultyId,
    majorId,
    classId,
    academicStatus,
    enrollmentYear,
    page = 1,
    pageSize = 20,
    sortBy = 'StudentId',
    sortDir = 'ASC',
  } = req.query;

  const pageNum = Math.max(1, parseInt(page) || 1);
  const size = Math.min(100, Math.max(1, parseInt(pageSize) || 20));

  const allowedSortBy = ['StudentId', 'FullName', 'UpdatedAt'];
  const allowedSortDir = ['ASC', 'DESC'];
  const safeSortBy = allowedSortBy.includes(sortBy) ? sortBy : 'StudentId';
  const safeSortDir = allowedSortDir.includes(sortDir.toUpperCase()) ? sortDir.toUpperCase() : 'ASC';

  try {
    const pool = await getPool();
    const request = pool.request();

    request.input('SearchTerm', sql.NVarChar(200), search.trim() || null);
    request.input('FacultyId', sql.Int, facultyId ? parseInt(facultyId) : null);
    request.input('MajorId', sql.Int, majorId ? parseInt(majorId) : null);
    request.input('ClassId', sql.Int, classId ? parseInt(classId) : null);
    request.input('AcademicStatus', sql.NVarChar(50), academicStatus || null);
    request.input('EnrollmentYear', sql.Int, enrollmentYear ? parseInt(enrollmentYear) : null);
    request.input('PageNumber', sql.Int, pageNum);
    request.input('PageSize', sql.Int, size);
    request.input('SortBy', sql.NVarChar(50), safeSortBy);
    request.input('SortDir', sql.NVarChar(4), safeSortDir);
    request.output('TotalCount', sql.Int);

    const result = await request.execute('sp_SearchStudents');

    const totalCount = request.parameters['TotalCount'].value || 0;
    const totalPages = Math.ceil(totalCount / size);

    const isStaffOrAdmin = req.user && (req.user.role === 'Admin' || req.user.role === 'Staff');
    const currentStudentId = req.user?.studentId;

    // Lọc dữ liệu theo quyền xem
    const sanitizedData = result.recordset.map(s => {
      const isSelf = currentStudentId && s.StudentId === currentStudentId;
      if (isStaffOrAdmin || isSelf) {
        return { ...s, isRestricted: false };
      }
      // Sinh viên khác hoặc chưa đăng nhập: chỉ xem mã số, họ tên và tình trạng học
      return {
        StudentId: s.StudentId,
        FullName: s.FullName,
        AcademicStatus: s.AcademicStatus,
        isRestricted: true,
      };
    });

    return res.json({
      success: true,
      data: sanitizedData,
      pagination: {
        page: pageNum,
        pageSize: size,
        totalCount,
        totalPages,
        hasNext: pageNum < totalPages,
        hasPrev: pageNum > 1,
      },
    });
  } catch (err) {
    console.error('Lỗi tra cứu sinh viên:', err.message);
    return res.status(500).json({ success: false, message: 'Lỗi server khi tra cứu.' });
  }
});

// ─── GET /api/students/:id ────────────────────────────────────────────────────
// Chi tiết sinh viên: Sinh viên chỉ xem chi tiết của mình, người khác chỉ xem MSSV, Tên, Trạng thái
router.get('/:id', optionalAuth, async (req, res) => {
  const { id } = req.params;

  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('studentId', sql.NVarChar(20), id.trim())
      .query(`
        SELECT
          s.StudentId, s.FullName, s.DateOfBirth, s.Gender,
          s.Email, s.Phone, s.EnrollmentYear, s.EducationType,
          s.AcademicStatus, s.GPA, s.AvatarUrl, s.Address,
          s.CreatedAt, s.UpdatedAt,
          c.ClassId, c.ClassName,
          m.MajorId, m.MajorName, m.MajorCode,
          f.FacultyId, f.FacultyName, f.FacultyCode
        FROM Students s
        LEFT JOIN Classes c ON s.ClassId = c.ClassId
        LEFT JOIN Majors m ON s.MajorId = m.MajorId
        LEFT JOIN Faculties f ON m.FacultyId = f.FacultyId
        WHERE s.StudentId = @studentId
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ success: false, message: `Không tìm thấy sinh viên với MSSV: ${id}` });
    }

    const student = result.recordset[0];
    const isStaffOrAdmin = req.user && (req.user.role === 'Admin' || req.user.role === 'Staff');
    const isSelf = req.user && req.user.role === 'Student' && req.user.studentId === student.StudentId;

    // Nếu không phải Staff/Admin và không phải chính sinh viên đó:
    // CHỈ trả về: Mã số, Tên và Tình trạng học
    if (!isStaffOrAdmin && !isSelf) {
      return res.json({
        success: true,
        data: {
          StudentId: student.StudentId,
          FullName: student.FullName,
          AcademicStatus: student.AcademicStatus,
          isRestricted: true,
        }
      });
    }

    // Nếu là chính sinh viên đó hoặc Staff/Admin: trả về đầy đủ
    return res.json({
      success: true,
      data: {
        ...student,
        isRestricted: false,
      }
    });
  } catch (err) {
    console.error('Lỗi lấy thông tin sinh viên:', err.message);
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

// ─── POST /api/students ───────────────────────────────────────────────────────
router.post('/', authenticate, authorize('Admin', 'Staff'), [
  body('studentId').trim().notEmpty().withMessage('MSSV không được để trống.').isLength({ max: 20 }),
  body('fullName').trim().notEmpty().withMessage('Họ tên không được để trống.').isLength({ max: 150 }),
  body('email').trim().isEmail().withMessage('Email không hợp lệ.'),
  body('enrollmentYear').isInt({ min: 2000, max: 2100 }).withMessage('Năm nhập học không hợp lệ.'),
  body('gender').isIn(['Nam', 'Nữ', 'Khác']).withMessage('Giới tính không hợp lệ.'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg });
  }

  const {
    studentId, fullName, dateOfBirth, gender, email, phone,
    classId, majorId, enrollmentYear, educationType, academicStatus, gpa, avatarUrl, address
  } = req.body;

  try {
    const pool = await getPool();

    // Kiểm tra trùng MSSV
    const existing = await pool.request()
      .input('studentId', sql.NVarChar(20), studentId)
      .query('SELECT StudentId FROM Students WHERE StudentId = @studentId');

    if (existing.recordset.length > 0) {
      return res.status(409).json({ success: false, message: `MSSV ${studentId} đã tồn tại.` });
    }

    await pool.request()
      .input('studentId', sql.NVarChar(20), studentId)
      .input('fullName', sql.NVarChar(150), fullName)
      .input('dateOfBirth', sql.Date, dateOfBirth || null)
      .input('gender', sql.NVarChar(10), gender || 'Khác')
      .input('email', sql.NVarChar(150), email)
      .input('phone', sql.NVarChar(20), phone || null)
      .input('classId', sql.Int, classId ? parseInt(classId) : null)
      .input('majorId', sql.Int, majorId ? parseInt(majorId) : null)
      .input('enrollmentYear', sql.Int, parseInt(enrollmentYear))
      .input('educationType', sql.NVarChar(50), educationType || 'Chính quy')
      .input('academicStatus', sql.NVarChar(50), academicStatus || 'Đang học')
      .input('gpa', sql.Decimal(4, 2), gpa != null ? parseFloat(gpa) : null)
      .input('avatarUrl', sql.NVarChar(500), avatarUrl || null)
      .input('address', sql.NVarChar(500), address || null)
      .query(`
        INSERT INTO Students (StudentId, FullName, DateOfBirth, Gender, Email, Phone,
          ClassId, MajorId, EnrollmentYear, EducationType, AcademicStatus, GPA, AvatarUrl, Address)
        VALUES (@studentId, @fullName, @dateOfBirth, @gender, @email, @phone,
          @classId, @majorId, @enrollmentYear, @educationType, @academicStatus, @gpa, @avatarUrl, @address)
      `);

    // Ghi audit log
    await pool.request()
      .input('userId', sql.Int, req.user.userId)
      .input('username', sql.NVarChar(100), req.user.username)
      .input('studentId', sql.NVarChar(100), studentId)
      .input('newValues', sql.NVarChar(sql.MAX), JSON.stringify({ studentId, fullName, email }))
      .query(`INSERT INTO AuditLogs (UserId, Username, Action, EntityName, EntityId, NewValues)
              VALUES (@userId, @username, 'CREATE_STUDENT', 'Students', @studentId, @newValues)`);

    return res.status(201).json({ success: true, message: 'Thêm sinh viên thành công.', studentId });
  } catch (err) {
    console.error('Lỗi thêm sinh viên:', err.message);
    if (err.message.includes('UNIQUE') || err.message.includes('duplicate')) {
      return res.status(409).json({ success: false, message: 'Email đã tồn tại trong hệ thống.' });
    }
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

// ─── PUT /api/students/:id ────────────────────────────────────────────────────
router.put('/:id', authenticate, authorize('Admin', 'Staff'), [
  body('fullName').optional().trim().notEmpty().isLength({ max: 150 }),
  body('email').optional().trim().isEmail().withMessage('Email không hợp lệ.'),
  body('gender').optional().isIn(['Nam', 'Nữ', 'Khác']),
  body('enrollmentYear').optional().isInt({ min: 2000, max: 2100 }),
  body('academicStatus').optional().isIn(['Đang học', 'Bảo lưu', 'Tốt nghiệp', 'Thôi học', 'Đình chỉ']),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg });
  }

  const { id } = req.params;

  try {
    const pool = await getPool();

    // Lấy dữ liệu cũ để ghi audit log
    const oldResult = await pool.request()
      .input('studentId', sql.NVarChar(20), id)
      .query('SELECT * FROM Students WHERE StudentId = @studentId');

    if (oldResult.recordset.length === 0) {
      return res.status(404).json({ success: false, message: 'Sinh viên không tồn tại.' });
    }

    const {
      fullName, dateOfBirth, gender, email, phone,
      classId, majorId, enrollmentYear, educationType, academicStatus, gpa, avatarUrl, address
    } = req.body;

    await pool.request()
      .input('studentId', sql.NVarChar(20), id)
      .input('fullName', sql.NVarChar(150), fullName)
      .input('dateOfBirth', sql.Date, dateOfBirth || null)
      .input('gender', sql.NVarChar(10), gender)
      .input('email', sql.NVarChar(150), email)
      .input('phone', sql.NVarChar(20), phone || null)
      .input('classId', sql.Int, classId ? parseInt(classId) : null)
      .input('majorId', sql.Int, majorId ? parseInt(majorId) : null)
      .input('enrollmentYear', sql.Int, parseInt(enrollmentYear))
      .input('educationType', sql.NVarChar(50), educationType)
      .input('academicStatus', sql.NVarChar(50), academicStatus)
      .input('gpa', sql.Decimal(4, 2), gpa != null ? parseFloat(gpa) : null)
      .input('avatarUrl', sql.NVarChar(500), avatarUrl || null)
      .input('address', sql.NVarChar(500), address || null)
      .query(`
        UPDATE Students SET
          FullName=@fullName, DateOfBirth=@dateOfBirth, Gender=@gender,
          Email=@email, Phone=@phone, ClassId=@classId, MajorId=@majorId,
          EnrollmentYear=@enrollmentYear, EducationType=@educationType,
          AcademicStatus=@academicStatus, GPA=@gpa, AvatarUrl=@avatarUrl,
          Address=@address, UpdatedAt=SYSDATETIME()
        WHERE StudentId = @studentId
      `);

    await pool.request()
      .input('userId', sql.Int, req.user.userId)
      .input('username', sql.NVarChar(100), req.user.username)
      .input('studentId', sql.NVarChar(100), id)
      .input('oldValues', sql.NVarChar(sql.MAX), JSON.stringify(oldResult.recordset[0]))
      .input('newValues', sql.NVarChar(sql.MAX), JSON.stringify(req.body))
      .query(`INSERT INTO AuditLogs (UserId, Username, Action, EntityName, EntityId, OldValues, NewValues)
              VALUES (@userId, @username, 'UPDATE_STUDENT', 'Students', @studentId, @oldValues, @newValues)`);

    return res.json({ success: true, message: 'Cập nhật sinh viên thành công.' });
  } catch (err) {
    console.error('Lỗi cập nhật sinh viên:', err.message);
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

// ─── DELETE /api/students/:id ─────────────────────────────────────────────────
router.delete('/:id', authenticate, authorize('Admin'), async (req, res) => {
  const { id } = req.params;

  try {
    const pool = await getPool();

    const existing = await pool.request()
      .input('studentId', sql.NVarChar(20), id)
      .query('SELECT StudentId, FullName FROM Students WHERE StudentId = @studentId');

    if (existing.recordset.length === 0) {
      return res.status(404).json({ success: false, message: 'Sinh viên không tồn tại.' });
    }

    // Xóa liên kết Users trước
    await pool.request()
      .input('studentId', sql.NVarChar(20), id)
      .query('UPDATE Users SET StudentId = NULL WHERE StudentId = @studentId');

    await pool.request()
      .input('studentId', sql.NVarChar(20), id)
      .query('DELETE FROM Students WHERE StudentId = @studentId');

    await pool.request()
      .input('userId', sql.Int, req.user.userId)
      .input('username', sql.NVarChar(100), req.user.username)
      .input('studentId', sql.NVarChar(100), id)
      .query(`INSERT INTO AuditLogs (UserId, Username, Action, EntityName, EntityId)
              VALUES (@userId, @username, 'DELETE_STUDENT', 'Students', @studentId)`);

    return res.json({ success: true, message: 'Xóa sinh viên thành công.' });
  } catch (err) {
    console.error('Lỗi xóa sinh viên:', err.message);
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

module.exports = router;
