import express from 'express';
import db from '../database/db.js';
import { hashPin, isValidPin } from '../utils/auth.js';
import { authenticate, ownerOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

// Semua routes butuh authentication
router.use(authenticate);

/**
 * GET /api/users
 * Get all users
 */
router.get('/', ownerOnly, async (req, res, next) => {
  try {
    const users = await db.prepare(`
      SELECT id, name, role, created_at, updated_at 
      FROM users 
      ORDER BY role DESC, name ASC
    `).all();

    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/users
 * Create worker (owner only)
 */
router.post('/', ownerOnly, async (req, res, next) => {
  try {
    const { name, pin } = req.body;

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

    // Check if name already exists
    const existing = await db.prepare('SELECT id FROM users WHERE LOWER(name) = LOWER(?)').get(name);
    if (existing) {
      return res.status(400).json({
        success: false,
        error: { code: 'DUPLICATE_NAME', message: 'Nama sudah digunakan' }
      });
    }

    // Hash PIN
    const pinHash = await hashPin(pin);
    const userId = 'u' + Date.now();

    // Insert worker
    await db.prepare(`
      INSERT INTO users (id, name, role, pin_hash)
      VALUES (?, ?, 'worker', ?)
    `).run(userId, name, pinHash);

    const user = await db.prepare(`
      SELECT id, name, role, created_at 
      FROM users WHERE id = ?
    `).get(userId);

    res.status(201).json({
      success: true,
      message: 'Pekerja berhasil ditambahkan',
      data: user
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/users/:id
 * Update worker PIN (owner only)
 */
router.put('/:id', ownerOnly, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { pin } = req.body;

    if (!pin) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'PIN harus diisi' }
      });
    }

    if (!isValidPin(pin)) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'PIN harus 4-8 digit angka' }
      });
    }

    // Check if user exists and is a worker
    const user = await db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'User tidak ditemukan' }
      });
    }

    if (user.role === 'owner') {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Tidak bisa mengubah PIN pemilik' }
      });
    }

    // Hash new PIN
    const pinHash = await hashPin(pin);

    // Update PIN
    await db.prepare(`
      UPDATE users 
      SET pin_hash = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `).run(pinHash, id);

    // Invalidate all sessions for this user
    await db.prepare('DELETE FROM sessions WHERE user_id = ?').run(id);

    res.json({
      success: true,
      message: 'PIN pekerja berhasil diubah'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/users/:id
 * Delete worker (owner only)
 */
router.delete('/:id', ownerOnly, async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if user exists and is a worker
    const user = await db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'User tidak ditemukan' }
      });
    }

    if (user.role === 'owner') {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Tidak bisa menghapus pemilik' }
      });
    }

    // Delete user (sessions will be cascade deleted)
    await db.prepare('DELETE FROM users WHERE id = ?').run(id);

    res.json({
      success: true,
      message: 'Pekerja berhasil dihapus'
    });
  } catch (error) {
    next(error);
  }
});

export default router;
