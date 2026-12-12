import express from 'express';
import db from '../database/db.js';
import { authenticate, ownerOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

/**
 * GET /api/services
 * Get all services (public atau authenticated)
 */
router.get('/', async (req, res, next) => {
  try {
    const services = await db.prepare(`
      SELECT id, name, price, unit, duration_days, created_at, updated_at 
      FROM services 
      ORDER BY id ASC
    `).all();

    res.json({
      success: true,
      data: services
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/services
 * Create service (owner only)
 */
router.post('/', authenticate, ownerOnly, async (req, res, next) => {
  try {
    const { name, price, unit, duration_days } = req.body;

    if (!name || !price || !unit || !duration_days) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Semua field harus diisi' }
      });
    }

    if (!['kg', 'pcs', 'm'].includes(unit)) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Satuan harus kg, pcs, atau m' }
      });
    }

    const result = await db.prepare(`
      INSERT INTO services (name, price, unit, duration_days)
      VALUES (?, ?, ?, ?)
    `).run(name, price, unit, duration_days);

    const service = await db.prepare('SELECT * FROM services WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json({
      success: true,
      message: 'Layanan berhasil ditambahkan',
      data: service
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/services/:id
 * Update service (owner only)
 */
router.put('/:id', authenticate, ownerOnly, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, price, unit, duration_days } = req.body;

    const service = await db.prepare('SELECT * FROM services WHERE id = ?').get(id);
    if (!service) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Layanan tidak ditemukan' }
      });
    }

    if (unit && !['kg', 'pcs', 'm'].includes(unit)) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Satuan harus kg, pcs, atau m' }
      });
    }

    await db.prepare(`
      UPDATE services 
      SET name = COALESCE(?, name),
          price = COALESCE(?, price),
          unit = COALESCE(?, unit),
          duration_days = COALESCE(?, duration_days),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(name, price, unit, duration_days, id);

    const updated = await db.prepare('SELECT * FROM services WHERE id = ?').get(id);

    res.json({
      success: true,
      message: 'Layanan berhasil diubah',
      data: updated
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/services/:id
 * Delete service (owner only)
 */
router.delete('/:id', authenticate, ownerOnly, async (req, res, next) => {
  try {
    const { id } = req.params;

    const service = await db.prepare('SELECT * FROM services WHERE id = ?').get(id);
    if (!service) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Layanan tidak ditemukan' }
      });
    }

    // Check if there are only 1 service left
    const count = await db.prepare('SELECT COUNT(*) as count FROM services').get();
    if (count.count <= 1) {
      return res.status(400).json({
        success: false,
        error: { code: 'CANNOT_DELETE', message: 'Minimal harus ada satu layanan' }
      });
    }

    await db.prepare('DELETE FROM services WHERE id = ?').run(id);

    res.json({
      success: true,
      message: 'Layanan berhasil dihapus'
    });
  } catch (error) {
    next(error);
  }
});

export default router;
