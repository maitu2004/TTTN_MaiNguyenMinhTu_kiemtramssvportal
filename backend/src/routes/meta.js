/**
 * Routes tra cứu metadata: Khoa, Ngành, Lớp
 * GET /api/faculties
 * GET /api/majors
 * GET /api/classes
 */
const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../config/database');

// ─── GET /api/faculties ───────────────────────────────────────────────────────
router.get('/faculties', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT FacultyId, FacultyCode, FacultyName, Description
      FROM Faculties
      WHERE IsActive = 1
      ORDER BY FacultyName
    `);
    return res.json({ success: true, data: result.recordset });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

// ─── GET /api/majors ──────────────────────────────────────────────────────────
router.get('/majors', async (req, res) => {
  const { facultyId } = req.query;
  try {
    const pool = await getPool();
    const request = pool.request();
    let query = `
      SELECT m.MajorId, m.MajorCode, m.MajorName, m.FacultyId, f.FacultyName
      FROM Majors m
      JOIN Faculties f ON m.FacultyId = f.FacultyId
      WHERE m.IsActive = 1
    `;
    if (facultyId) {
      request.input('facultyId', sql.Int, parseInt(facultyId));
      query += ' AND m.FacultyId = @facultyId';
    }
    query += ' ORDER BY m.MajorName';
    const result = await request.query(query);
    return res.json({ success: true, data: result.recordset });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

// ─── GET /api/classes ─────────────────────────────────────────────────────────
router.get('/classes', async (req, res) => {
  const { majorId } = req.query;
  try {
    const pool = await getPool();
    const request = pool.request();
    let query = `
      SELECT c.ClassId, c.ClassName, c.AcademicYear, c.MajorId, m.MajorName
      FROM Classes c
      JOIN Majors m ON c.MajorId = m.MajorId
      WHERE c.IsActive = 1
    `;
    if (majorId) {
      request.input('majorId', sql.Int, parseInt(majorId));
      query += ' AND c.MajorId = @majorId';
    }
    query += ' ORDER BY c.ClassName';
    const result = await request.query(query);
    return res.json({ success: true, data: result.recordset });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

// ─── GET /api/stats ───────────────────────────────────────────────────────────
router.get('/stats', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT
        (SELECT COUNT(*) FROM Students) AS totalStudents,
        (SELECT COUNT(*) FROM Students WHERE AcademicStatus = N'Đang học') AS activeStudents,
        (SELECT COUNT(*) FROM Students WHERE AcademicStatus = N'Tốt nghiệp') AS graduated,
        (SELECT COUNT(*) FROM Faculties WHERE IsActive = 1) AS totalFaculties,
        (SELECT COUNT(*) FROM Majors WHERE IsActive = 1) AS totalMajors,
        (SELECT COUNT(*) FROM Classes WHERE IsActive = 1) AS totalClasses,
        (SELECT COUNT(*) FROM Users WHERE IsActive = 1) AS totalUsers,
        (SELECT AVG(GPA) FROM Students WHERE GPA IS NOT NULL) AS avgGpa
    `);
    return res.json({ success: true, data: result.recordset[0] });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

module.exports = router;
