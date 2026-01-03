import express from 'express';
import {
  getPayrollSummary,
  generatePayroll,
  getPayrollHistory,
  getPayrollDetails,
  approvePayroll,
  getPayrollAnalytics,
  exportPayrollReport
} from '../controllers/payrollController.js';
import { managerMiddleware, adminMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// Routes
router.get('/summary', getPayrollSummary);
router.get('/history', getPayrollHistory);
router.get('/analytics', managerMiddleware, getPayrollAnalytics);
router.get('/export', managerMiddleware, exportPayrollReport);
router.get('/:id', getPayrollDetails);

router.post('/generate', adminMiddleware, generatePayroll);
router.put('/:id/approve', managerMiddleware, approvePayroll);

export default router;