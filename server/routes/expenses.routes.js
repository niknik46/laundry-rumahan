import express from 'express';
import db from '../database/db.js';
import { authenticate, ownerOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

// All routes require owner
router.use(authenticate, ownerOnly);

/**
 * GET /api/expenses
 * Get all expenses with filters
 */
router.get('/', async (req, res, next) => {
  try {
    const { from_date, to_date, limit = 100, offset = 0 } = req.query;

    let query = `
      SELECT id, description, amount, date, created_by, created_at
      FROM expenses
      WHERE 1=1
    `;
    const params = [];

    if (from_date) {
      query += ` AND DATE(date) >= DATE(?)`;
      params.push(from_date);
    }
    if (to_date) {
      query += ` AND DATE(date) <= DATE(?)`;
      params.push(to_date);
    }

    query += ` ORDER BY date DESC, id DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const expenses = await db.prepare(query).all(...params);

    // Get total amount
    let sumQuery = `SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE 1=1`;
    const sumParams = [];
    if (from_date) {
      sumQuery += ` AND DATE(date) >= DATE(?)`;
      sumParams.push(from_date);
    }
    if (to_date) {
      sumQuery += ` AND DATE(date) <= DATE(?)`;
      sumParams.push(to_date);
    }

    const { total } = await db.prepare(sumQuery).get(...sumParams);

    res.json({
      success: true,
      data: expenses,
      meta: {
        total_amount: total,
        limit: parseInt(limit),
        offset: parseInt(offset)
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/expenses
 * Create expense
 */
router.post('/', async (req, res, next) => {
  try {
    const { description, amount, date } = req.body;

    if (!description || !amount) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Keterangan dan nominal harus diisi' }
      });
    }

    const result = await db.prepare(`
      INSERT INTO expenses (description, amount, date, created_by)
      VALUES (?, ?, COALESCE(?, CURRENT_TIMESTAMP), ?)
    `).run(description, amount, date, req.user.name);

    const expense = await db.prepare('SELECT * FROM expenses WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json({
      success: true,
      message: 'Pengeluaran berhasil ditambahkan',
      data: expense
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/expenses/:id
 * Update expense
 */
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { description, amount, date } = req.body;

    const expense = await db.prepare('SELECT * FROM expenses WHERE id = ?').get(id);
    if (!expense) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Pengeluaran tidak ditemukan' }
      });
    }

    await db.prepare(`
      UPDATE expenses 
      SET description = COALESCE(?, description),
          amount = COALESCE(?, amount),
          date = COALESCE(?, date),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(description, amount, date, id);

    const updated = await db.prepare('SELECT * FROM expenses WHERE id = ?').get(id);

    res.json({
      success: true,
      message: 'Pengeluaran berhasil diubah',
      data: updated
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/expenses/:id
 * Delete expense
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const expense = await db.prepare('SELECT * FROM expenses WHERE id = ?').get(id);
    if (!expense) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Pengeluaran tidak ditemukan' }
      });
    }

    await db.prepare('DELETE FROM expenses WHERE id = ?').run(id);

    res.json({
      success: true,
      message: 'Pengeluaran berhasil dihapus'
    });
  } catch (error) {
    next(error);
  }
});

export default router;
