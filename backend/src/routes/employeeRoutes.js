import express from 'express';
import {
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeStats,
  uploadEmployeeDocument,
  getEmployeeDocuments
} from '../controllers/employeeController.js';
import { authMiddleware, managerMiddleware, adminMiddleware } from '../middleware/authMiddleware.js';
import multer from 'multer';
import path from 'path';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/documents/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images and documents are allowed'));
    }
  }
});

// Apply auth middleware to all routes
router.use(authMiddleware);

// Routes
router.get('/', getEmployees);
router.get('/stats', managerMiddleware, getEmployeeStats);
router.get('/:id', getEmployee);
router.post('/', adminMiddleware, createEmployee);
router.put('/:id', managerMiddleware, updateEmployee);
router.delete('/:id', adminMiddleware, deleteEmployee);

// Document management
router.post('/:id/documents', upload.single('document'), uploadEmployeeDocument);
router.get('/:id/documents', getEmployeeDocuments);

export default router;