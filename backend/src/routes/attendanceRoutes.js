import express from 'express';
import {
  checkIn,
  checkOut,
  getAttendance,
  getAttendanceHistory,
  getAttendanceStats,
  updateAttendance,
  getTeamAttendance,
  markBreak,
  endBreak,
  bulkAttendanceImport
} from '../controllers/attendanceController.js';
import { authMiddleware, managerMiddleware } from '../middleware/authMiddleware.js';
import { body } from 'express-validator';

const router = express.Router();

// Validation middleware
const checkInValidation = [
  body('location.coordinates').optional().isArray().withMessage('Coordinates must be an array'),
  body('method').optional().isIn(['manual', 'biometric', 'qr-code', 'geofence']).withMessage('Invalid check-in method')
];

// Apply auth middleware to all routes
router.use(authMiddleware);

// Routes
router.post('/checkin', checkInValidation, checkIn);
router.post('/checkout', checkOut);
router.post('/break/start', markBreak);
router.post('/break/end', endBreak);

router.get('/history', getAttendanceHistory);
router.get('/stats', getAttendanceStats);
router.get('/team', managerMiddleware, getTeamAttendance);
router.get('/:date?', getAttendance);

router.put('/:id', managerMiddleware, updateAttendance);
router.post('/bulk-import', managerMiddleware, bulkAttendanceImport);

export default router;