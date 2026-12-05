/**
 * Route đăng nhập và xác thực
 * POST /api/auth/login
 * POST /api/auth/refresh
 * POST /api/auth/logout
 * GET  /api/auth/me
 */
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { query } = require('../config/database');
const { authenticate } = require('../middleware/auth');

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
router.post(
  '/login',
  [
    body('username').trim().notEmpty().withMessage('Tên đăng nhập không được để trống.'),
    body('password').notEmpty().withMessage('Mật khẩu không được để trống.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const { username, password } = req.body;
    const trimmed = username.trim();

    try {
      const users = await query(
        `SELECT UserId, Username, PasswordHash, Role, StudentId, FullName, Email,
                IsActive, FailedLoginCount, LockedUntil
         FROM Users
         WHERE Username = ? OR Email = ? OR StudentId = ?
         LIMIT 1`,
        [trimmed, trimmed, trimmed]
      );

      if (users.length === 0) {
        return res.status(401).json({ success: false, message: 'Tên đăng nhập hoặc mật khẩu không đúng.' });
      }

      const user = users[0];

      if (!user.IsActive) {
        return res.status(403).json({ success: false, message: 'Tài khoản đã bị vô hiệu hóa.' });
      }

      const maxAttempts = parseInt(process.env.MAX_LOGIN_ATTEMPTS) || 5;
      const lockoutMinutes = parseInt(process.env.LOCKOUT_DURATION_MINUTES) || 15;

      if (user.LockedUntil && new Date(user.LockedUntil) > new Date()) {
        const remaining = Math.ceil((new Date(user.LockedUntil) - new Date()) / 60000);
        return res.status(429).json({
          success: false,
          message: `Tài khoản bị khóa tạm thời. Thử lại sau ${remaining} phút.`,
        });
      }

      const isValid = await bcrypt.compare(password, user.PasswordHash);

      if (!isValid) {
        const newFailCount = user.FailedLoginCount + 1;
        let lockedUntil = null;
        if (newFailCount >= maxAttempts) {
          lockedUntil = new Date(Date.now() + lockoutMinutes * 60000);
        }

        await query(
          'UPDATE Users SET FailedLoginCount = ?, LockedUntil = ? WHERE UserId = ?',
          [newFailCount, lockedUntil, user.UserId]
        );

        const remaining = maxAttempts - newFailCount;
        return res.status(401).json({
          success: false,
          message: remaining > 0
            ? `Mật khẩu không đúng. Còn ${remaining} lần thử.`
            : `Tài khoản bị khóa ${lockoutMinutes} phút do nhập sai nhiều lần.`,
        });
      }

      await query(
        'UPDATE Users SET FailedLoginCount = 0, LockedUntil = NULL, LastLoginAt = NOW() WHERE UserId = ?',
        [user.UserId]
      );

      await query(
        'INSERT INTO AuditLogs (UserId, Username, Action, IpAddress, UserAgent) VALUES (?, ?, ?, ?, ?)',
        [user.UserId, user.Username, 'LOGIN', req.ip || '', (req.headers['user-agent'] || '').substring(0, 500)]
      );

      const jwtSecret = process.env.JWT_SECRET || 'webtracuumssv_fallback_secret_change_in_production_2026';
      const payload = {
        userId: user.UserId,
        username: user.Username,
        role: user.Role,
        studentId: user.StudentId,
        fullName: user.FullName,
      };

      const token = jwt.sign(payload, jwtSecret, {
        expiresIn: process.env.JWT_EXPIRES_IN || '15m',
      });

      const refreshToken = jwt.sign(
        { userId: user.UserId, username: user.Username, type: 'refresh' },
        jwtSecret,
        { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
      );

      return res.json({
        success: true,
        message: 'Đăng nhập thành công!',
        token,
        refreshToken,
        user: {
          userId: user.UserId,
          username: user.Username,
          role: user.Role,
          studentId: user.StudentId,
          fullName: user.FullName,
          email: user.Email,
        },
      });
    } catch (err) {
      console.error('Lỗi đăng nhập:', err.message);
      return res.status(500).json({ success: false, message: 'Lỗi server. Vui lòng thử lại sau.' });
    }
  }
);

// ─── POST /api/auth/refresh ──────────────────────────────────────────────────
router.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(400).json({ success: false, message: 'Thiếu refresh token.' });
  }

  try {
    const jwtSecret = process.env.JWT_SECRET || 'webtracuumssv_fallback_secret_change_in_production_2026';
    const decoded = jwt.verify(refreshToken, jwtSecret);
    if (decoded.type !== 'refresh') {
      return res.status(401).json({ success: false, message: 'Token không hợp lệ.' });
    }

    const rows = await query(
      'SELECT UserId, Username, Role, StudentId, FullName, IsActive FROM Users WHERE UserId = ?',
      [decoded.userId]
    );

    if (rows.length === 0 || !rows[0].IsActive) {
      return res.status(401).json({ success: false, message: 'Tài khoản không hợp lệ.' });
    }

    const user = rows[0];
    const newToken = jwt.sign(
      { userId: user.UserId, username: user.Username, role: user.Role, studentId: user.StudentId, fullName: user.FullName },
      jwtSecret,
      { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
    );

    return res.json({ success: true, token: newToken });
  } catch {
    return res.status(401).json({ success: false, message: 'Refresh token hết hạn hoặc không hợp lệ.' });
  }
});

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
router.get('/me', authenticate, async (req, res) => {
  try {
    const rows = await query(
      `SELECT UserId, Username, Role, StudentId, FullName, Email, IsActive, LastLoginAt, CreatedAt
       FROM Users WHERE UserId = ?`,
      [req.user.userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Tài khoản không tồn tại.' });
    }

    return res.json({ success: true, user: rows[0] });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
});

// ─── POST /api/auth/logout ────────────────────────────────────────────────────
router.post('/logout', authenticate, async (req, res) => {
  try {
    await query(
      'INSERT INTO AuditLogs (UserId, Username, Action, IpAddress) VALUES (?, ?, ?, ?)',
      [req.user.userId, req.user.username, 'LOGOUT', req.ip || '']
    );
  } catch { /* ignore */ }

  return res.json({ success: true, message: 'Đã đăng xuất.' });
});

module.exports = router;
