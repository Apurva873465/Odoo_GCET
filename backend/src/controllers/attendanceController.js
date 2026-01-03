import { asyncHandler } from '../middleware/errorMiddleware.js';
import { validationResult } from 'express-validator';
import Attendance from '../models/Attendance.js';
import User from '../models/User.js';
import Employee from '../models/Employee.js';
import { startOfDay, endOfDay, subDays, format } from 'date-fns';

// @desc    Check in employee
// @route   POST /api/attendance/checkin
// @access  Private
export const checkIn = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400);
    throw new Error(errors.array().map(err => err.msg).join(', '));
  }

  const { location, method = 'manual', notes } = req.body;
  const today = startOfDay(new Date());

  // Check if already checked in today
  const existingAttendance = await Attendance.findOne({
    employee: req.user._id,
    date: today
  });

  if (existingAttendance && existingAttendance.checkIn.time) {
    res.status(400);
    throw new Error('Already checked in today');
  }

  const checkInData = {
    time: new Date(),
    method,
    deviceInfo: {
      ip: req.ip,
      userAgent: req.get('User-Agent')
    }
  };

  if (location && location.coordinates) {
    checkInData.location = {
      type: 'Point',
      coordinates: location.coordinates
    };
  }

  let attendance;
  if (existingAttendance) {
    // Update existing record
    existingAttendance.checkIn = checkInData;
    existingAttendance.status = 'present';
    if (notes) existingAttendance.notes = notes;
    attendance = await existingAttendance.save();
  } else {
    // Create new attendance record
    attendance = await Attendance.create({
      employee: req.user._id,
      date: today,
      checkIn: checkInData,
      status: 'present',
      notes,
      workingHours: {
        scheduled: 480 // 8 hours default
      }
    });
  }

  // Check for late arrival
  const employee = await Employee.findOne({ user: req.user._id });
  if (employee && employee.workInfo.workingHours.start) {
    const [startHour, startMinute] = employee.workInfo.workingHours.start.split(':');
    const scheduledStart = new Date(today);
    scheduledStart.setHours(parseInt(startHour), parseInt(startMinute), 0, 0);

    if (checkInData.time > scheduledStart) {
      attendance.status = 'late';
      attendance.anomalies.push({
        type: 'late-arrival',
        description: `Checked in ${Math.round((checkInData.time - scheduledStart) / (1000 * 60))} minutes late`,
        severity: 'medium'
      });
      await attendance.save();
    }
  }

  res.json({
    success: true,
    message: 'Checked in successfully',
    data: attendance
  });
});

// @desc    Check out employee
// @route   POST /api/attendance/checkout
// @access  Private
export const checkOut = asyncHandler(async (req, res) => {
  const { location, notes } = req.body;
  const today = startOfDay(new Date());

  const attendance = await Attendance.findOne({
    employee: req.user._id,
    date: today
  });

  if (!attendance || !attendance.checkIn.time) {
    res.status(400);
    throw new Error('No check-in record found for today');
  }

  if (attendance.checkOut.time) {
    res.status(400);
    throw new Error('Already checked out today');
  }

  const checkOutData = {
    time: new Date(),
    method: 'manual'
  };

  if (location && location.coordinates) {
    checkOutData.location = {
      type: 'Point',
      coordinates: location.coordinates
    };
  }

  attendance.checkOut = checkOutData;
  if (notes) attendance.notes = notes;

  await attendance.save();

  res.json({
    success: true,
    message: 'Checked out successfully',
    data: attendance
  });
});

// @desc    Start break
// @route   POST /api/attendance/break/start
// @access  Private
export const markBreak = asyncHandler(async (req, res) => {
  const { type = 'personal' } = req.body;
  const today = startOfDay(new Date());

  const attendance = await Attendance.findOne({
    employee: req.user._id,
    date: today
  });

  if (!attendance || !attendance.checkIn.time) {
    res.status(400);
    throw new Error('Please check in first');
  }

  // Check if there's an ongoing break
  const ongoingBreak = attendance.breaks.find(b => b.startTime && !b.endTime);
  if (ongoingBreak) {
    res.status(400);
    throw new Error('Break already in progress');
  }

  attendance.breaks.push({
    startTime: new Date(),
    type
  });

  await attendance.save();

  res.json({
    success: true,
    message: 'Break started',
    data: attendance
  });
});

// @desc    End break
// @route   POST /api/attendance/break/end
// @access  Private
export const endBreak = asyncHandler(async (req, res) => {
  const today = startOfDay(new Date());

  const attendance = await Attendance.findOne({
    employee: req.user._id,
    date: today
  });

  if (!attendance) {
    res.status(400);
    throw new Error('No attendance record found');
  }

  const ongoingBreak = attendance.breaks.find(b => b.startTime && !b.endTime);
  if (!ongoingBreak) {
    res.status(400);
    throw new Error('No ongoing break found');
  }

  ongoingBreak.endTime = new Date();
  ongoingBreak.duration = Math.round((ongoingBreak.endTime - ongoingBreak.startTime) / (1000 * 60));

  await attendance.save();

  res.json({
    success: true,
    message: 'Break ended',
    data: attendance
  });
});

// @desc    Get attendance for specific date
// @route   GET /api/attendance/:date?
// @access  Private
export const getAttendance = asyncHandler(async (req, res) => {
  const date = req.params.date ? new Date(req.params.date) : new Date();
  const targetDate = startOfDay(date);

  const attendance = await Attendance.findOne({
    employee: req.user._id,
    date: targetDate
  });

  res.json({
    success: true,
    data: attendance
  });
});

// @desc    Get attendance history
// @route   GET /api/attendance/history
// @access  Private
export const getAttendanceHistory = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 30;
  const skip = (page - 1) * limit;

  const startDate = req.query.startDate ? new Date(req.query.startDate) : subDays(new Date(), 30);
  const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();

  const attendance = await Attendance.find({
    employee: req.user._id,
    date: { $gte: startOfDay(startDate), $lte: endOfDay(endDate) }
  })
    .sort({ date: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Attendance.countDocuments({
    employee: req.user._id,
    date: { $gte: startOfDay(startDate), $lte: endOfDay(endDate) }
  });

  res.json({
    success: true,
    data: {
      attendance,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
});

// @desc    Get attendance statistics
// @route   GET /api/attendance/stats
// @access  Private
export const getAttendanceStats = asyncHandler(async (req, res) => {
  const period = req.query.period || 'month'; // week, month, year
  let startDate;

  switch (period) {
    case 'week':
      startDate = subDays(new Date(), 7);
      break;
    case 'year':
      startDate = subDays(new Date(), 365);
      break;
    default:
      startDate = subDays(new Date(), 30);
  }

  const stats = await Attendance.aggregate([
    {
      $match: {
        employee: req.user._id,
        date: { $gte: startOfDay(startDate) }
      }
    },
    {
      $group: {
        _id: null,
        totalDays: { $sum: 1 },
        presentDays: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
        lateDays: { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } },
        absentDays: { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } },
        totalWorkingHours: { $sum: '$workingHours.actual' },
        totalOvertimeHours: { $sum: '$workingHours.overtime' },
        avgWorkingHours: { $avg: '$workingHours.actual' }
      }
    }
  ]);

  const attendanceRate = stats.length > 0 
    ? ((stats[0].presentDays + stats[0].lateDays) / stats[0].totalDays * 100).toFixed(2)
    : 0;

  res.json({
    success: true,
    data: {
      period,
      stats: stats[0] || {},
      attendanceRate: parseFloat(attendanceRate)
    }
  });
});

// @desc    Get team attendance (Manager/Admin)
// @route   GET /api/attendance/team
// @access  Private (Manager/Admin)
export const getTeamAttendance = asyncHandler(async (req, res) => {
  const date = req.query.date ? new Date(req.query.date) : new Date();
  const targetDate = startOfDay(date);

  // Get team members based on user role
  let teamFilter = {};
  if (req.user.role === 'manager') {
    teamFilter = { manager: req.user._id };
  } else if (req.user.role !== 'admin') {
    teamFilter = { department: req.user.department };
  }

  const teamMembers = await User.find(teamFilter).select('_id firstName lastName employeeId');
  const memberIds = teamMembers.map(member => member._id);

  const attendance = await Attendance.find({
    employee: { $in: memberIds },
    date: targetDate
  }).populate('employee', 'firstName lastName employeeId department');

  // Create a map of attendance by employee
  const attendanceMap = {};
  attendance.forEach(att => {
    attendanceMap[att.employee._id] = att;
  });

  // Include team members without attendance records
  const teamAttendance = teamMembers.map(member => ({
    employee: member,
    attendance: attendanceMap[member._id] || null,
    status: attendanceMap[member._id]?.status || 'absent'
  }));

  res.json({
    success: true,
    data: {
      date: format(targetDate, 'yyyy-MM-dd'),
      teamAttendance
    }
  });
});

// @desc    Update attendance record (Manager/Admin)
// @route   PUT /api/attendance/:id
// @access  Private (Manager/Admin)
export const updateAttendance = asyncHandler(async (req, res) => {
  const attendance = await Attendance.findById(req.params.id);

  if (!attendance) {
    res.status(404);
    throw new Error('Attendance record not found');
  }

  const updatedAttendance = await Attendance.findByIdAndUpdate(
    req.params.id,
    { ...req.body, approvedBy: req.user._id, isApproved: true },
    { new: true, runValidators: true }
  ).populate('employee', 'firstName lastName employeeId');

  res.json({
    success: true,
    message: 'Attendance updated successfully',
    data: updatedAttendance
  });
});

// @desc    Bulk import attendance
// @route   POST /api/attendance/bulk-import
// @access  Private (Manager/Admin)
export const bulkAttendanceImport = asyncHandler(async (req, res) => {
  const { attendanceData } = req.body;

  if (!Array.isArray(attendanceData) || attendanceData.length === 0) {
    res.status(400);
    throw new Error('Invalid attendance data');
  }

  const results = {
    success: 0,
    failed: 0,
    errors: []
  };

  for (const record of attendanceData) {
    try {
      const { employeeId, date, checkIn, checkOut, status } = record;

      // Find employee
      const user = await User.findOne({ employeeId });
      if (!user) {
        results.failed++;
        results.errors.push(`Employee not found: ${employeeId}`);
        continue;
      }

      // Create or update attendance
      await Attendance.findOneAndUpdate(
        { employee: user._id, date: startOfDay(new Date(date)) },
        {
          employee: user._id,
          date: startOfDay(new Date(date)),
          checkIn: { time: new Date(checkIn) },
          checkOut: { time: new Date(checkOut) },
          status,
          approvedBy: req.user._id,
          isApproved: true
        },
        { upsert: true, new: true }
      );

      results.success++;
    } catch (error) {
      results.failed++;
      results.errors.push(`Error processing record: ${error.message}`);
    }
  }

  res.json({
    success: true,
    message: 'Bulk import completed',
    data: results
  });
});