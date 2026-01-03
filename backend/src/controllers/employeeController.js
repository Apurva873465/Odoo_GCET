import { asyncHandler } from '../middleware/errorMiddleware.js';
import User from '../models/User.js';
import Employee from '../models/Employee.js';
import Attendance from '../models/Attendance.js';

// @desc    Get all employees
// @route   GET /api/employees
// @access  Private
export const getEmployees = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  // Build filter object
  const filter = {};
  if (req.query.department) {
    filter['user.department'] = req.query.department;
  }
  if (req.query.status) {
    filter.status = req.query.status;
  }
  if (req.query.search) {
    filter.$or = [
      { 'user.firstName': { $regex: req.query.search, $options: 'i' } },
      { 'user.lastName': { $regex: req.query.search, $options: 'i' } },
      { 'user.email': { $regex: req.query.search, $options: 'i' } },
      { 'user.employeeId': { $regex: req.query.search, $options: 'i' } }
    ];
  }

  const employees = await Employee.find(filter)
    .populate('user', 'firstName lastName email department position employeeId avatar phone')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Employee.countDocuments(filter);

  res.json({
    success: true,
    data: {
      employees,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
});

// @desc    Get single employee
// @route   GET /api/employees/:id
// @access  Private
export const getEmployee = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id)
    .populate('user', '-password -refreshToken')
    .populate('performance.reviews.reviewerId', 'firstName lastName');

  if (!employee) {
    res.status(404);
    throw new Error('Employee not found');
  }

  // Get recent attendance data
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const attendanceData = await Attendance.find({
    employee: employee.user._id,
    date: { $gte: thirtyDaysAgo }
  }).sort({ date: -1 }).limit(30);

  res.json({
    success: true,
    data: {
      employee,
      recentAttendance: attendanceData
    }
  });
});

// @desc    Create new employee
// @route   POST /api/employees
// @access  Private (Admin only)
export const createEmployee = asyncHandler(async (req, res) => {
  const {
    firstName,
    lastName,
    email,
    password,
    department,
    position,
    role = 'employee',
    personalInfo,
    workInfo,
    salary
  } = req.body;

  // Check if user already exists
  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('User already exists with this email');
  }

  // Create user
  const user = await User.create({
    firstName,
    lastName,
    email,
    password,
    department,
    position,
    role,
    salary
  });

  // Create employee profile
  const employee = await Employee.create({
    user: user._id,
    personalInfo: personalInfo || {},
    workInfo: workInfo || {},
    status: 'active'
  });

  const populatedEmployee = await Employee.findById(employee._id)
    .populate('user', '-password -refreshToken');

  res.status(201).json({
    success: true,
    message: 'Employee created successfully',
    data: populatedEmployee
  });
});

// @desc    Update employee
// @route   PUT /api/employees/:id
// @access  Private (Manager/Admin)
export const updateEmployee = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id);

  if (!employee) {
    res.status(404);
    throw new Error('Employee not found');
  }

  // Update user data if provided
  if (req.body.userData) {
    await User.findByIdAndUpdate(employee.user, req.body.userData, {
      new: true,
      runValidators: true
    });
  }

  // Update employee data
  const updatedEmployee = await Employee.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true
    }
  ).populate('user', '-password -refreshToken');

  res.json({
    success: true,
    message: 'Employee updated successfully',
    data: updatedEmployee
  });
});

// @desc    Delete employee
// @route   DELETE /api/employees/:id
// @access  Private (Admin only)
export const deleteEmployee = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id);

  if (!employee) {
    res.status(404);
    throw new Error('Employee not found');
  }

  // Soft delete - mark as inactive instead of removing
  employee.status = 'terminated';
  await employee.save();

  // Also deactivate user account
  await User.findByIdAndUpdate(employee.user, { isActive: false });

  res.json({
    success: true,
    message: 'Employee deactivated successfully'
  });
});

// @desc    Get employee statistics
// @route   GET /api/employees/stats
// @access  Private (Manager/Admin)
export const getEmployeeStats = asyncHandler(async (req, res) => {
  // Total employees by status
  const statusStats = await Employee.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  // Employees by department
  const departmentStats = await Employee.aggregate([
    {
      $lookup: {
        from: 'users',
        localField: 'user',
        foreignField: '_id',
        as: 'user'
      }
    },
    {
      $unwind: '$user'
    },
    {
      $group: {
        _id: '$user.department',
        count: { $sum: 1 },
        avgSalary: { $avg: '$user.salary' }
      }
    }
  ]);

  // Performance distribution
  const performanceStats = await Employee.aggregate([
    {
      $group: {
        _id: {
          $switch: {
            branches: [
              { case: { $gte: ['$performance.currentRating', 4.5] }, then: 'Excellent' },
              { case: { $gte: ['$performance.currentRating', 3.5] }, then: 'Good' },
              { case: { $gte: ['$performance.currentRating', 2.5] }, then: 'Average' },
              { case: { $gte: ['$performance.currentRating', 1.5] }, then: 'Below Average' }
            ],
            default: 'Poor'
          }
        },
        count: { $sum: 1 }
      }
    }
  ]);

  // Recent hires (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const recentHires = await Employee.countDocuments({
    createdAt: { $gte: thirtyDaysAgo }
  });

  res.json({
    success: true,
    data: {
      statusStats,
      departmentStats,
      performanceStats,
      recentHires,
      totalEmployees: await Employee.countDocuments({ status: 'active' })
    }
  });
});

// @desc    Upload employee document
// @route   POST /api/employees/:id/documents
// @access  Private
export const uploadEmployeeDocument = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id);

  if (!employee) {
    res.status(404);
    throw new Error('Employee not found');
  }

  if (!req.file) {
    res.status(400);
    throw new Error('No file uploaded');
  }

  const document = {
    name: req.body.name || req.file.originalname,
    type: req.body.type || 'other',
    url: `/uploads/documents/${req.file.filename}`,
    uploadDate: new Date()
  };

  employee.documents.push(document);
  await employee.save();

  res.json({
    success: true,
    message: 'Document uploaded successfully',
    data: document
  });
});

// @desc    Get employee documents
// @route   GET /api/employees/:id/documents
// @access  Private
export const getEmployeeDocuments = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id);

  if (!employee) {
    res.status(404);
    throw new Error('Employee not found');
  }

  res.json({
    success: true,
    data: employee.documents
  });
});