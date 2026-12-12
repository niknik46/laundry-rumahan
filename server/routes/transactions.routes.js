import express from 'express';
import db from '../database/db.js';
import { authenticate, ownerOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticate);

/**
 * GET /api/transactions
 * Get all transactions with filters
 */
router.get('/', async (req, res, next) => {
  try {
    const { status, paid, search, from_date, to_date, limit = 100, offset = 0 } = req.query;

    let query = `
      SELECT 
        id, invoice_no, customer_id, customer_name, customer_phone,
        service_name, service_unit, qty, discount, total,
        status, paid, notes, deadline, created_by, created_at, updated_at
      FROM transactions
      WHERE 1=1
    `;
    const params = [];

    // Filter by status
    if (status !== undefined && status !== 'all') {
      if (status === 'late') {
        query += ` AND status < 4 AND DATE(deadline) <= DATE('now')`;
      } else if (status === 'proc') {
        query += ` AND status IN (1, 2)`;
      } else {
        query += ` AND status = ?`;
        params.push(parseInt(status));
      }
    }

    // Filter by paid
    if (paid !== undefined) {
      query += ` AND paid = ?`;
      params.push(paid === 'true' ? 1 : 0);
    }

    // Search by name or invoice
    if (search) {
      query += ` AND (LOWER(customer_name) LIKE LOWER(?) OR LOWER(invoice_no) LIKE LOWER(?))`;
      params.push(`%${search}%`, `%${search}%`);
    }

    // Date range
    if (from_date) {
      query += ` AND DATE(created_at) >= DATE(?)`;
      params.push(from_date);
    }
    if (to_date) {
      query += ` AND DATE(created_at) <= DATE(?)`;
      params.push(to_date);
    }

    // Sort: completed last, then by deadline
    query += ` ORDER BY 
      CASE WHEN status = 4 THEN 1 ELSE 0 END,
      CASE WHEN status = 4 THEN created_at ELSE deadline END DESC
    `;

    // Pagination
    query += ` LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const transactions = await db.prepare(query).all(...params);

    // Get total count
    let countQuery = `SELECT COUNT(*) as count FROM transactions WHERE 1=1`;
    const countParams = [];
    if (status !== undefined && status !== 'all') {
      if (status === 'late') {
        countQuery += ` AND status < 4 AND DATE(deadline) <= DATE('now')`;
      } else if (status === 'proc') {
        countQuery += ` AND status IN (1, 2)`;
      } else {
        countQuery += ` AND status = ?`;
        countParams.push(parseInt(status));
      }
    }
    if (paid !== undefined) {
      countQuery += ` AND paid = ?`;
      countParams.push(paid === 'true' ? 1 : 0);
    }
    if (search) {
      countQuery += ` AND (LOWER(customer_name) LIKE LOWER(?) OR LOWER(invoice_no) LIKE LOWER(?))`;
      countParams.push(`%${search}%`, `%${search}%`);
    }
    if (from_date) {
      countQuery += ` AND DATE(created_at) >= DATE(?)`;
      countParams.push(from_date);
    }
    if (to_date) {
      countQuery += ` AND DATE(created_at) <= DATE(?)`;
      countParams.push(to_date);
    }

    const { count } = await db.prepare(countQuery).get(...countParams);

    res.json({
      success: true,
      data: transactions,
      meta: {
        total: count,
        limit: parseInt(limit),
        offset: parseInt(offset)
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/transactions/stats
 * Get transaction statistics
 */
router.get('/stats', async (req, res, next) => {
  try {
    const stats = {
      queue: await db.prepare('SELECT COUNT(*) as count FROM transactions WHERE status = 0').get().count,
      process: await db.prepare('SELECT COUNT(*) as count FROM transactions WHERE status IN (1, 2)').get().count,
      ready: await db.prepare('SELECT COUNT(*) as count FROM transactions WHERE status = 3').get().count,
      late: await db.prepare(`SELECT COUNT(*) as count FROM transactions WHERE status < 4 AND DATE(deadline) <= DATE('now')`).get().count,
      completed: await db.prepare('SELECT COUNT(*) as count FROM transactions WHERE status = 4').get().count
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/transactions/:id
 * Get single transaction
 */
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const transaction = await db.prepare(`
      SELECT * FROM transactions WHERE id = ?
    `).get(id);

    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Transaksi tidak ditemukan' }
      });
    }

    res.json({
      success: true,
      data: transaction
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/transactions
 * Create new transaction
 */
router.post('/', async (req, res, next) => {
  try {
    const {
      customer_name,
      customer_phone,
      service_name,
      service_unit,
      qty,
      discount = 0,
      total,
      paid = false,
      notes = '',
      deadline
    } = req.body;

    // Validation
    if (!customer_name || !service_name || !service_unit || !qty || !total || !deadline) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Field wajib harus diisi' }
      });
    }

    // Get or create customer
    let customer = await db.prepare('SELECT id FROM customers WHERE LOWER(name) = LOWER(?)').get(customer_name);
    
    if (!customer) {
      const result = await db.prepare('INSERT INTO customers (name, phone) VALUES (?, ?)').run(customer_name, customer_phone || null);
      customer = { id: result.lastInsertRowid };
    } else if (customer_phone) {
      // Update phone if provided and customer exists
      await db.prepare('UPDATE customers SET phone = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(customer_phone, customer.id);
    }

    // Generate invoice number
    const lastTransaction = await db.prepare('SELECT invoice_no FROM transactions ORDER BY id DESC LIMIT 1').get();
    let invoiceNo = 'LD-0001';
    
    if (lastTransaction) {
      const lastNum = parseInt(lastTransaction.invoice_no.split('-')[1]);
      invoiceNo = 'LD-' + String(lastNum + 1).padStart(4, '0');
    }

    // Insert transaction
    const result = await db.prepare(`
      INSERT INTO transactions (
        invoice_no, customer_id, customer_name, customer_phone,
        service_name, service_unit, qty, discount, total,
        status, paid, notes, deadline, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)
    `).run(
      invoiceNo, customer.id, customer_name, customer_phone || null,
      service_name, service_unit, qty, discount, total,
      paid ? 1 : 0, notes, deadline, req.user.name
    );

    const transaction = await db.prepare('SELECT * FROM transactions WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json({
      success: true,
      message: 'Transaksi berhasil dibuat',
      data: transaction
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/transactions/:id
 * Update transaction
 */
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      customer_name,
      customer_phone,
      service_name,
      service_unit,
      qty,
      discount,
      total,
      paid,
      notes,
      deadline
    } = req.body;

    const transaction = await db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);
    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Transaksi tidak ditemukan' }
      });
    }

    // Update transaction
    await db.prepare(`
      UPDATE transactions 
      SET customer_name = COALESCE(?, customer_name),
          customer_phone = COALESCE(?, customer_phone),
          service_name = COALESCE(?, service_name),
          service_unit = COALESCE(?, service_unit),
          qty = COALESCE(?, qty),
          discount = COALESCE(?, discount),
          total = COALESCE(?, total),
          paid = COALESCE(?, paid),
          notes = COALESCE(?, notes),
          deadline = COALESCE(?, deadline),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      customer_name, customer_phone, service_name, service_unit,
      qty, discount, total, paid !== undefined ? (paid ? 1 : 0) : null,
      notes, deadline, id
    );

    // Update customer if name changed
    if (customer_name && transaction.customer_id) {
      await db.prepare('UPDATE customers SET name = ?, phone = COALESCE(?, phone), updated_at = CURRENT_TIMESTAMP WHERE id = ?')
        .run(customer_name, customer_phone, transaction.customer_id);
    }

    const updated = await db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);

    res.json({
      success: true,
      message: 'Transaksi berhasil diubah',
      data: updated
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/transactions/:id/status
 * Update transaction status
 */
router.patch('/:id/status', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (status === undefined || status < 0 || status > 4) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Status harus 0-4' }
      });
    }

    const transaction = await db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);
    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Transaksi tidak ditemukan' }
      });
    }

    await db.prepare('UPDATE transactions SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(status, id);

    const updated = await db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);

    res.json({
      success: true,
      message: 'Status transaksi berhasil diubah',
      data: updated
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/transactions/:id/payment
 * Mark transaction as paid/unpaid
 */
router.patch('/:id/payment', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { paid } = req.body;

    if (paid === undefined) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Field paid harus diisi' }
      });
    }

    const transaction = await db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);
    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Transaksi tidak ditemukan' }
      });
    }

    await db.prepare('UPDATE transactions SET paid = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(paid ? 1 : 0, id);

    const updated = await db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);

    res.json({
      success: true,
      message: `Transaksi ditandai ${paid ? 'lunas' : 'belum bayar'}`,
      data: updated
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/transactions/:id
 * Delete transaction (owner only)
 */
router.delete('/:id', ownerOnly, async (req, res, next) => {
  try {
    const { id } = req.params;

    const transaction = await db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);
    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Transaksi tidak ditemukan' }
      });
    }

    await db.prepare('DELETE FROM transactions WHERE id = ?').run(id);

    res.json({
      success: true,
      message: 'Transaksi berhasil dihapus'
    });
  } catch (error) {
    next(error);
  }
});

export default router;
