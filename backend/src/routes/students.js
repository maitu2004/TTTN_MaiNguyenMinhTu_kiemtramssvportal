/**
 * Routes tra cứu sinh viên (truy vấn SELECT trực tiếp, phân trang LIMIT ? OFFSET ?)
 * GET /api/students          - Tìm kiếm danh sách (có phân trang)
 * GET /api/students/:id      - Xem chi tiết theo MSSV
 * POST /api/students         - Thêm sinh viên mới (Admin/Staff)
 * PUT /api/students/:id      - Cập nhật thông tin (Admin/Staff)
 * DELETE /api/students/:id   - Xóa sinh viên (Admin only)
 */
const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { query } = require('../config/database');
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
  const offset = (pageNum - 1) * size;

  const sortColumns = {
    StudentId: 's.StudentId',
    FullName: 's.FullName',
    UpdatedAt: 's.UpdatedAt',
  };
  const safeSortCol = sortColumns[sortBy] || 's.StudentId';
  const safeSortDir = String(sortDir).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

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
    conditions.push('s.MajorId = ?');
    params.push(parseInt(majorId));
  }
  if (classId) {
    conditions.push('s.ClassId = ?');
    params.push(parseInt(classId));
  }
  if (academicStatus) {
    conditions.push('s.AcademicStatus = ?');
    params.push(academicStatus);
  }
  if (enrollmentYear) {
    conditions.push('s.EnrollmentYear = ?');
    params.push(parseInt(enrollmentYear));
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const fromClause = `
    FROM Students s
    LEFT JOIN Classes c ON s.ClassId = c.ClassId
    LEFT JOIN Majors m ON s.MajorId = m.MajorId
    LEFT JOIN Faculties f ON m.FacultyId = f.FacultyId
  `;

  try {
    const countRows = await query(
      `SELECT COUNT(*) AS totalCount ${fromClause} ${whereClause}`,
      params
    );
    const totalCount = Number(countRows[0]?.totalCount || 0);
    const totalPages = Math.ceil(totalCount / size);

    const rows = await query(
      `SELECT
        s.StudentId, s.FullName, s.Email, s.Phone, s.Gender,
        s.AcademicStatus, s.EnrollmentYear, s.EducationType, s.GPA,
        s.AvatarUrl, s.UpdatedAt,
        c.ClassName,
        m.MajorName, m.MajorId,
        f.FacultyName, f.FacultyId
       ${fromClause}
       ${whereClause}
       ORDER BY ${safeSortCol} ${safeSortDir}, s.StudentId ASC
       LIMIT ? OFFSET ?`,
      [...params, size, offset]
    );

    const isStaffOrAdmin = req.user && (req.user.role === 'Admin' || req.user.role === 'Staff');
    const currentStudentId = req.user?.studentId;

    const sanitizedData = rows.map(s => {
      const isSelf = currentStudentId && s.StudentId === currentStudentId;
      if (isStaffOrAdmin || isSelf) {
        return { ...s, isRestricted: false };
      }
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
router.get('/:id', optionalAuth, async (req, res) => {
  const { id } = req.params;

  try {
    const rows = await query(
      `SELECT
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
      WHERE s.StudentId = ?`,
      [id.trim()]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: `Không tìm thấy sinh viên với MSSV: ${id}` });
    }

    const student = rows[0];
    const isStaffOrAdmin = req.user && (req.user.role === 'Admin' || req.user.role === 'Staff');
    const isSelf = req.user && req.user.role === 'Student' && req.user.studentId === student.StudentId;

    if (!isStaffOrAdmin && !isSelf) {
      return res.json({
        success: true,
        data: {
          StudentId: student.StudentId,
          FullName: student.FullName,
          AcademicStatus: student.AcademicStatus,
          isRestricted: true,
        },
      });
    }

    return res.json({
      success: true,
      data: {
        ...student,
        isRestricted: false,
      },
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
    classId, majorId, enrollmentYear, educationType, academicStatus, gpa, avatarUrl, address,
  } = req.body;

  try {
    const existing = await query('SELECT StudentId FROM Students WHERE StudentId = ?', [studentId.trim()]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: `MSSV ${studentId} đã tồn tại.` });
    }

    await query(
      `INSERT INTO Students (StudentId, FullName, DateOfBirth, Gender, Email, Phone,
        ClassId, MajorId, EnrollmentYear, EducationType, AcademicStatus, GPA, AvatarUrl, Address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        studentId.trim(),
        fullName.trim(),
        dateOfBirth || null,
        gender || 'Khác',
        email.trim().toLowerCase(),
        phone || null,
        classId ? parseInt(classId) : null,
        majorId ? parseInt(majorId) : null,
        parseInt(enrollmentYear),
        educationType || 'Chính quy',
        academicStatus || 'Đang học',
        gpa != null && gpa !== '' ? parseFloat(gpa) : null,
        avatarUrl || null,
        address || null,
      ]
    );

    await query(
      `INSERT INTO AuditLogs (UserId, Username, Action, EntityName, EntityId, NewValues)
       VALUES (?, ?, 'CREATE_STUDENT', 'Students', ?, ?)`,
      [req.user.userId, req.user.username, studentId.trim(), JSON.stringify({ studentId, fullName, email })]
    );

    return res.status(201).json({ success: true, message: 'Thêm sinh viên thành công.', studentId: studentId.trim() });
  } catch (err) {
    console.error('Lỗi thêm sinh viên:', err.message);
    if (err.code === 'ER_DUP_ENTRY' || err.message.includes('Duplicate')) {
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
    const oldRows = await query('SELECT * FROM Students WHERE StudentId = ?', [id]);
    if (oldRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Sinh viên không tồn tại.' });
    }

    const {
      fullName, dateOfBirth, gender, email, phone,
      classId, majorId, enrollmentYear, educationType, academicStatus, gpa, avatarUrl, address,
    } = req.body;

    await query(
      `UPDATE Students SET
        FullName = ?, DateOfBirth = ?, Gender = ?,
        Email = ?, Phone = ?, ClassId = ?, MajorId = ?,
        EnrollmentYear = ?, EducationType = ?,
        AcademicStatus = ?, GPA = ?, AvatarUrl = ?,
        Address = ?, UpdatedAt = NOW()
       WHERE StudentId = ?`,
      [
        fullName,
        dateOfBirth || null,
        gender,
        email,
        phone || null,
        classId ? parseInt(classId) : null,
        majorId ? parseInt(majorId) : null,
        parseInt(enrollmentYear),
        educationType,
        academicStatus,
        gpa != null && gpa !== '' ? parseFloat(gpa) : null,
        avatarUrl || null,
        address || null,
        id,
      ]
    );

    await query(
      `INSERT INTO AuditLogs (UserId, Username, Action, EntityName, EntityId, OldValues, NewValues)
       VALUES (?, ?, 'UPDATE_STUDENT', 'Students', ?, ?, ?)`,
      [req.user.userId, req.user.username, id, JSON.stringify(oldRows[0]), JSON.stringify(req.body)]
    );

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
    const existing = await query('SELECT StudentId, FullName FROM Students WHERE StudentId = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Sinh viên không tồn tại.' });
    }

    await query('UPDATE Users SET StudentId = NULL WHERE StudentId = ?', [id]);
    await query('DELETE FROM Students WHERE StudentId = ?', [id]);
    await query(
      `INSERT INTO AuditLogs (UserId, Username, Action, EntityName, EntityId)
       VALUES (?, ?, 'DELETE_STUDENT', 'Students', ?)`,
      [req.user.userId, req.user.username, id]
    );

    return res.json({ success: true, message: 'Xóa sinh viên thành công.' });
  } catch (err) {
    console.error('Lỗi xóa sinh viên:', err.message);
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

module.exports = router;
