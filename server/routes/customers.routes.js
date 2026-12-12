import express from 'express';
import db from '../database/db.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticate);

/**
 * GET /api/customers
 * Get all customers with transaction stats
 */
router.get('/', async (req, res, next) => {
  try {
    const customers = await db.prepare(`
      SELECT 
        c.id,
        c.name,
        c.phone,
        COUNT(t.id) as transaction_count,
        COALESCE(SUM(t.total), 0) as total_spent,
        c.created_at
      FROM customers c
      LEFT JOIN transactions t ON t.customer_id = c.id
      GROUP BY c.id
      ORDER BY transaction_count DESC, c.name ASC
    `).all();

    res.json({
      success: true,
      data: customers
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/customers/:id
 * Get customer detail with transaction history
 */
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const customer = await db.prepare(`
      SELECT 
        c.id,
        c.name,
        c.phone,
        COUNT(t.id) as transaction_count,
        COALESCE(SUM(t.total), 0) as total_spent,
        c.created_at
      FROM customers c
      LEFT JOIN transactions t ON t.customer_id = c.id
      WHERE c.id = ?
      GROUP BY c.id
    `).get(id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Pelanggan tidak ditemukan' }
      });
    }

    // Get transaction history
    const transactions = await db.prepare(`
      SELECT 
        id, invoice_no, service_name, service_unit, qty, total, 
        status, paid, deadline, created_at
      FROM transactions
      WHERE customer_id = ?
      ORDER BY created_at DESC
    `).all(id);

    res.json({
      success: true,
      data: {
        ...customer,
        transactions
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
