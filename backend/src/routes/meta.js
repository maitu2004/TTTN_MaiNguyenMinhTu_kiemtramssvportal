/**
 * Routes tra cứu metadata: Khoa, Ngành, Lớp
 * GET /api/faculties
 * GET /api/majors
 * GET /api/classes
 * GET /api/stats
 */
const express = require('express');
const router = express.Router();
const { query } = require('../config/database');

// ─── GET /api/faculties ───────────────────────────────────────────────────────
router.get('/faculties', async (req, res) => {
  try {
    const rows = await query(
      `SELECT FacultyId, FacultyCode, FacultyName, Description
       FROM Faculties
       WHERE IsActive = 1
       ORDER BY FacultyName`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error('Lỗi tải khoa:', err.message);
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

// ─── GET /api/majors ──────────────────────────────────────────────────────────
router.get('/majors', async (req, res) => {
  const { facultyId } = req.query;
  try {
    const params = [];
    let sql = `
      SELECT m.MajorId, m.MajorCode, m.MajorName, m.FacultyId, f.FacultyName
      FROM Majors m
      JOIN Faculties f ON m.FacultyId = f.FacultyId
      WHERE m.IsActive = 1
    `;
    if (facultyId) {
      sql += ' AND m.FacultyId = ?';
      params.push(parseInt(facultyId));
    }
    sql += ' ORDER BY m.MajorName';

    const rows = await query(sql, params);
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error('Lỗi tải ngành:', err.message);
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

// ─── GET /api/classes ─────────────────────────────────────────────────────────
router.get('/classes', async (req, res) => {
  const { majorId } = req.query;
  try {
    const params = [];
    let sql = `
      SELECT c.ClassId, c.ClassName, c.AcademicYear, c.MajorId, m.MajorName
      FROM Classes c
      JOIN Majors m ON c.MajorId = m.MajorId
      WHERE c.IsActive = 1
    `;
    if (majorId) {
      sql += ' AND c.MajorId = ?';
      params.push(parseInt(majorId));
    }
    sql += ' ORDER BY c.ClassName';

    const rows = await query(sql, params);
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error('Lỗi tải lớp:', err.message);
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

// ─── GET /api/stats ───────────────────────────────────────────────────────────
router.get('/stats', async (req, res) => {
  try {
    const rows = await query(`
      SELECT
        (SELECT COUNT(*) FROM Students) AS totalStudents,
        (SELECT COUNT(*) FROM Students WHERE AcademicStatus = 'Đang học') AS activeStudents,
        (SELECT COUNT(*) FROM Students WHERE AcademicStatus = 'Tốt nghiệp') AS graduated,
        (SELECT COUNT(*) FROM Faculties WHERE IsActive = 1) AS totalFaculties,
        (SELECT COUNT(*) FROM Majors WHERE IsActive = 1) AS totalMajors,
        (SELECT COUNT(*) FROM Classes WHERE IsActive = 1) AS totalClasses,
        (SELECT COUNT(*) FROM Users WHERE IsActive = 1) AS totalUsers,
        (SELECT AVG(GPA) FROM Students WHERE GPA IS NOT NULL) AS avgGpa
    `);
    return res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error('Lỗi tải stats:', err.message);
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

module.exports = router;
