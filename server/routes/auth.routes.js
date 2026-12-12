import express from 'express';
import db from '../database/db.js';
import { hashPin, verifyPin, generateAccessToken, generateRefreshToken, verifyToken, isValidPin } from '../utils/auth.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();

/**
 * GET /api/auth/setup-status
 * Check if app needs setup (public endpoint)
 */
router.get('/setup-status', async (req, res, next) => {
  try {
    const user = await db.prepare('SELECT id FROM users LIMIT 1').get();
    const hasUsers = !!user;

    // If has users, return list of users (without sensitive data)
    let users = [];
    if (hasUsers) {
      users = await db.prepare('SELECT id, name, role FROM users ORDER BY role DESC, name ASC').all();
    }

    res.json({
      success: true,
      data: {
        needsSetup: !hasUsers,
        hasUsers,
        users: hasUsers ? users : []
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/auth/register
 * Register owner pertama kali
 */
router.post('/register', async (req, res, next) => {
  try {
    const { name, pin, outletName } = req.body;

    // Validasi input
    if (!name || !pin) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Nama dan PIN harus diisi' }
      });
    }

    if (!isValidPin(pin)) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'PIN harus 4-8 digit angka' }
      });
    }

    // Cek apakah sudah ada user
    const existingUser = await db.prepare('SELECT id FROM users LIMIT 1').get();
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: { code: 'ALREADY_REGISTERED', message: 'Aplikasi sudah memiliki pemilik' }
      });
    }

    // Hash PIN
    const pinHash = await hashPin(pin);
    const userId = 'u' + Date.now();

    // Insert user
    await db.prepare(`
      INSERT INTO users (id, name, role, pin_hash)
      VALUES (?, ?, 'owner', ?)
    `).run(userId, name, pinHash);

    // Update outlet name jika disediakan
    if (outletName) {
      await db.prepare('UPDATE outlet SET name = ? WHERE id = 1').run(outletName);
    }

    // Generate tokens
    const user = { id: userId, name, role: 'owner' };
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Save refresh token
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    await db.prepare(`
      INSERT INTO sessions (user_id, refresh_token, expires_at)
      VALUES (?, ?, ?)
    `).run(userId, refreshToken, expiresAt.toISOString());

    res.status(201).json({
      success: true,
      message: 'Registrasi berhasil',
      data: {
        user: { id: userId, name, role: 'owner' },
        accessToken,
        refreshToken
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/auth/login
 * Login user
 */
router.post('/login', async (req, res, next) => {
  try {
    const { userId, pin } = req.body;

    if (!userId || !pin) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'User ID dan PIN harus diisi' }
      });
    }

    // Get user
    const user = await db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_CREDENTIALS', message: 'User ID atau PIN salah' }
      });
    }

    // Verify PIN
    const isValid = await verifyPin(pin, user.pin_hash);
    if (!isValid) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_CREDENTIALS', message: 'User ID atau PIN salah' }
      });
    }

    // Generate tokens
    const userPayload = { id: user.id, name: user.name, role: user.role };
    const accessToken = generateAccessToken(userPayload);
    const refreshToken = generateRefreshToken(userPayload);

    // Save refresh token
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await db.prepare(`
      INSERT INTO sessions (user_id, refresh_token, expires_at)
      VALUES (?, ?, ?)
    `).run(user.id, refreshToken, expiresAt.toISOString());

    res.json({
      success: true,
      message: 'Login berhasil',
      data: {
        user: { id: user.id, name: user.name, role: user.role },
        accessToken,
        refreshToken
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/auth/refresh
 * Refresh access token
 */
router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Refresh token tidak ditemukan' }
      });
    }

    // Verify refresh token
    const decoded = verifyToken(refreshToken);
    if (!decoded || decoded.type !== 'refresh') {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_TOKEN', message: 'Refresh token tidak valid' }
      });
    }

    // Check if token exists in database
    const session = await db.prepare('SELECT * FROM sessions WHERE refresh_token = ? AND user_id = ?')
      .get(refreshToken, decoded.id);

    if (!session || new Date(session.expires_at) < new Date()) {
      return res.status(401).json({
        success: false,
        error: { code: 'TOKEN_EXPIRED', message: 'Refresh token sudah kadaluarsa' }
      });
    }

    // Get user
    const user = await db.prepare('SELECT * FROM users WHERE id = ?').get(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: { code: 'USER_NOT_FOUND', message: 'User tidak ditemukan' }
      });
    }

    // Generate new access token
    const userPayload = { id: user.id, name: user.name, role: user.role };
    const accessToken = generateAccessToken(userPayload);

    res.json({
      success: true,
      message: 'Token berhasil di-refresh',
      data: { accessToken }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/auth/logout
 * Logout user (invalidate refresh token)
 */
router.post('/logout', authenticate, async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      await db.prepare('DELETE FROM sessions WHERE refresh_token = ? AND user_id = ?')
        .run(refreshToken, req.user.id);
    }

    res.json({
      success: true,
      message: 'Logout berhasil'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/auth/change-pin
 * Ganti PIN user
 */
router.put('/change-pin', authenticate, async (req, res, next) => {
  try {
    const { oldPin, newPin } = req.body;

    if (!oldPin || !newPin) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'PIN lama dan baru harus diisi' }
      });
    }

    if (!isValidPin(newPin)) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'PIN baru harus 4-8 digit angka' }
      });
    }

    // Get current user
    const user = await db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    
    // Verify old PIN
    const isValid = await verifyPin(oldPin, user.pin_hash);
    if (!isValid) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_PIN', message: 'PIN lama salah' }
      });
    }

    // Hash new PIN
    const newPinHash = await hashPin(newPin);

    // Update PIN
    await db.prepare('UPDATE users SET pin_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(newPinHash, req.user.id);

    res.json({
      success: true,
      message: 'PIN berhasil diubah'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/auth/me
 * Get current user info
 */
router.get('/me', authenticate, async (req, res) => {
  const user = await db.prepare('SELECT id, name, role, created_at FROM users WHERE id = ?')
    .get(req.user.id);

  res.json({
    success: true,
    data: user
  });
});

export default router;
