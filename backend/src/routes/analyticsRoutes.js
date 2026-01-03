import express from 'express';
import {
  getDashboardAnalytics,
  getWorkforceAnalytics,
  getPerformanceAnalytics,
  getAttendanceAnalytics,
  getEngagementAnalytics,
  getBurnoutAnalytics,
  getProductivityAnalytics,
  getDepartmentAnalytics,
  getPredictiveAnalytics,
  exportAnalyticsReport
} from '../controllers/analyticsController.js';
import { authMiddleware, managerMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

// Dashboard analytics (accessible to all authenticated users)
router.get('/dashboard', getDashboardAnalytics);

// Detailed analytics (Manager/Admin access)
router.get('/workforce', managerMiddleware, getWorkforceAnalytics);
router.get('/performance', managerMiddleware, getPerformanceAnalytics);
router.get('/attendance', managerMiddleware, getAttendanceAnalytics);
router.get('/engagement', managerMiddleware, getEngagementAnalytics);
router.get('/burnout', managerMiddleware, getBurnoutAnalytics);
router.get('/productivity', managerMiddleware, getProductivityAnalytics);
router.get('/department', managerMiddleware, getDepartmentAnalytics);
router.get('/predictive', managerMiddleware, getPredictiveAnalytics);

// Export functionality
router.get('/export/:type', managerMiddleware, exportAnalyticsReport);

export default router;