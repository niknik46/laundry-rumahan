import express from 'express';
import db from '../database/db.js';
import { authenticate, ownerOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

/**
 * GET /api/outlet
 * Get outlet info (public)
 */
router.get('/', async (req, res, next) => {
  try {
    const outlet = await db.prepare('SELECT * FROM outlet WHERE id = 1').get();

    res.json({
      success: true,
      data: outlet || { id: 1, name: 'Laundry Saya' }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/outlet
 * Update outlet info (owner only)
 */
router.put('/', authenticate, ownerOnly, async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Nama outlet harus diisi' }
      });
    }

    await db.prepare(`
      UPDATE outlet 
      SET name = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE id = 1
    `).run(name);

    const outlet = await db.prepare('SELECT * FROM outlet WHERE id = 1').get();

    res.json({
      success: true,
      message: 'Outlet berhasil diubah',
      data: outlet
    });
  } catch (error) {
    next(error);
  }
});

export default router;
