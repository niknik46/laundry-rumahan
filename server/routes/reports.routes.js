import express from 'express';
import db from '../database/db.js';
import { authenticate, ownerOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

// All routes require owner
router.use(authenticate, ownerOnly);

/**
 * GET /api/reports/dashboard
 * Get dashboard summary for today
 */
router.get('/dashboard', async (req, res, next) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    // Today's transactions
    const transactions = await db.prepare(`
      SELECT COUNT(*) as count, 
             COALESCE(SUM(total), 0) as total_amount,
             COALESCE(SUM(CASE WHEN paid = 1 THEN total ELSE 0 END), 0) as paid_amount
      FROM transactions
      WHERE DATE(created_at) = DATE(?)
    `).get(today);

    // Volume by unit
    const volumes = await db.prepare(`
      SELECT service_unit as unit, COALESCE(SUM(qty), 0) as total_qty
      FROM transactions
      WHERE DATE(created_at) = DATE(?)
      GROUP BY service_unit
    `).all(today);

    const volumeMap = {};
    volumes.forEach(v => {
      volumeMap[v.unit] = v.total_qty;
    });

    res.json({
      success: true,
      data: {
        date: today,
        transaction_count: transactions.count,
        total_amount: transactions.total_amount,
        paid_amount: transactions.paid_amount,
        unpaid_amount: transactions.total_amount - transactions.paid_amount,
        volumes: {
          kg: volumeMap.kg || 0,
          pcs: volumeMap.pcs || 0,
          m: volumeMap.m || 0
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/reports/financial
 * Get financial report for a period
 */
router.get('/financial', async (req, res, next) => {
  try {
    const { period = 'today' } = req.query;
    
    let fromDate, toDate;
    const now = new Date();
    
    switch (period) {
      case 'today':
        fromDate = toDate = now.toISOString().split('T')[0];
        break;
      case 'week':
        fromDate = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        toDate = now.toISOString().split('T')[0];
        break;
      case 'month':
        fromDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
        toDate = now.toISOString().split('T')[0];
        break;
      default:
        fromDate = toDate = now.toISOString().split('T')[0];
    }

    // Income (paid transactions)
    const income = await db.prepare(`
      SELECT 
        COUNT(*) as transaction_count,
        COALESCE(SUM(total), 0) as income_amount
      FROM transactions
      WHERE paid = 1 AND DATE(created_at) >= DATE(?) AND DATE(created_at) <= DATE(?)
    `).get(fromDate, toDate);

    // Unpaid
    const unpaid = await db.prepare(`
      SELECT COALESCE(SUM(total), 0) as unpaid_amount
      FROM transactions
      WHERE paid = 0 AND DATE(created_at) >= DATE(?) AND DATE(created_at) <= DATE(?)
    `).get(fromDate, toDate);

    // Expenses
    const expenses = await db.prepare(`
      SELECT COALESCE(SUM(amount), 0) as expense_amount
      FROM expenses
      WHERE DATE(date) >= DATE(?) AND DATE(date) <= DATE(?)
    `).get(fromDate, toDate);

    // Net profit
    const netProfit = income.income_amount - expenses.expense_amount;

    res.json({
      success: true,
      data: {
        period: {
          from: fromDate,
          to: toDate,
          label: period
        },
        transaction_count: income.transaction_count,
        income: income.income_amount,
        expenses: expenses.expense_amount,
        net_profit: netProfit,
        unpaid: unpaid.unpaid_amount
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/reports/transactions
 * Get transaction summary by period
 */
router.get('/transactions', async (req, res, next) => {
  try {
    const { period = 'month' } = req.query;
    
    let fromDate;
    const now = new Date();
    
    switch (period) {
      case 'week':
        fromDate = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        break;
      case 'month':
        fromDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
        break;
      case 'year':
        fromDate = new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0];
        break;
      default:
        fromDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    }

    // Status breakdown
    const statusBreakdown = await db.prepare(`
      SELECT 
        status,
        COUNT(*) as count,
        COALESCE(SUM(total), 0) as total_amount
      FROM transactions
      WHERE DATE(created_at) >= DATE(?)
      GROUP BY status
      ORDER BY status
    `).all(fromDate);

    // Service breakdown
    const serviceBreakdown = await db.prepare(`
      SELECT 
        service_name,
        COUNT(*) as count,
        COALESCE(SUM(qty), 0) as total_qty,
        COALESCE(SUM(total), 0) as total_amount
      FROM transactions
      WHERE DATE(created_at) >= DATE(?)
      GROUP BY service_name
      ORDER BY count DESC
    `).all(fromDate);

    // Top customers
    const topCustomers = await db.prepare(`
      SELECT 
        customer_name,
        COUNT(*) as transaction_count,
        COALESCE(SUM(total), 0) as total_spent
      FROM transactions
      WHERE DATE(created_at) >= DATE(?)
      GROUP BY customer_id, customer_name
      ORDER BY transaction_count DESC, total_spent DESC
      LIMIT 10
    `).all(fromDate);

    res.json({
      success: true,
      data: {
        period: {
          from: fromDate,
          to: now.toISOString().split('T')[0]
        },
        by_status: statusBreakdown,
        by_service: serviceBreakdown,
        top_customers: topCustomers
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
