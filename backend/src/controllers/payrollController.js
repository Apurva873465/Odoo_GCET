import { asyncHandler } from '../middleware/errorMiddleware.js';
import User from '../models/User.js';
import Employee from '../models/Employee.js';
import Attendance from '../models/Attendance.js';
import Leave from '../models/Leave.js';
import { startOfMonth, endOfMonth, format, subMonths } from 'date-fns';

// @desc    Get payroll summary
// @route   GET /api/payroll/summary
// @access  Private
export const getPayrollSummary = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const currentMonth = new Date();
  const startDate = startOfMonth(currentMonth);
  const endDate = endOfMonth(currentMonth);

  // Get user's attendance for current month
  const attendance = await Attendance.find({
    employee: userId,
    date: { $gte: startDate, $lte: endDate }
  });

  // Get user's leave records for current month
  const leaves = await Leave.find({
    employee: userId,
    status: 'approved',
    $or: [
      { startDate: { $gte: startDate, $lte: endDate } },
      { endDate: { $gte: startDate, $lte: endDate } }
    ]
  });

  // Calculate payroll components
  const user = await User.findById(userId);
  const employee = await Employee.findOne({ user: userId });

  const workingDays = attendance.length;
  const totalWorkingHours = attendance.reduce((sum, att) => sum + (att.workingHours.actual || 0), 0);
  const overtimeHours = attendance.reduce((sum, att) => sum + (att.workingHours.overtime || 0), 0);
  const leaveDays = leaves.reduce((sum, leave) => sum + leave.totalDays, 0);

  // Basic salary calculation (simplified)
  const monthlySalary = user.salary || 0;
  const dailySalary = monthlySalary / 30;
  const hourlyRate = dailySalary / 8;

  const basicPay = dailySalary * workingDays;
  const overtimePay = hourlyRate * 1.5 * overtimeHours; // 1.5x for overtime
  const leaveDeduction = dailySalary * Math.max(0, leaveDays - 2); // 2 days free leave per month

  const grossPay = basicPay + overtimePay - leaveDeduction;
  const tax = grossPay * 0.1; // Simplified 10% tax
  const netPay = grossPay - tax;

  res.json({
    success: true,
    data: {
      period: format(currentMonth, 'MMMM yyyy'),
      employee: {
        name: user.fullName,
        employeeId: user.employeeId,
        department: user.department,
        position: user.position
      },
      summary: {
        workingDays,
        totalWorkingHours: Math.round(totalWorkingHours / 60 * 100) / 100, // Convert to hours
        overtimeHours: Math.round(overtimeHours / 60 * 100) / 100,
        leaveDays,
        monthlySalary,
        basicPay: Math.round(basicPay),
        overtimePay: Math.round(overtimePay),
        leaveDeduction: Math.round(leaveDeduction),
        grossPay: Math.round(grossPay),
        tax: Math.round(tax),
        netPay: Math.round(netPay)
      }
    }
  });
});

// @desc    Generate payroll for all employees
// @route   POST /api/payroll/generate
// @access  Private (Admin only)
export const generatePayroll = asyncHandler(async (req, res) => {
  const { month, year } = req.body;
  
  if (!month || !year) {
    res.status(400);
    throw new Error('Month and year are required');
  }

  const targetDate = new Date(year, month - 1, 1);
  const startDate = startOfMonth(targetDate);
  const endDate = endOfMonth(targetDate);

  // Get all active employees
  const employees = await User.find({ isActive: true });
  const payrollData = [];

  for (const employee of employees) {
    // Get attendance data
    const attendance = await Attendance.find({
      employee: employee._id,
      date: { $gte: startDate, $lte: endDate }
    });

    // Get leave data
    const leaves = await Leave.find({
      employee: employee._id,
      status: 'approved',
      $or: [
        { startDate: { $gte: startDate, $lte: endDate } },
        { endDate: { $gte: startDate, $lte: endDate } }
      ]
    });

    // Calculate payroll
    const workingDays = attendance.length;
    const totalWorkingHours = attendance.reduce((sum, att) => sum + (att.workingHours.actual || 0), 0);
    const overtimeHours = attendance.reduce((sum, att) => sum + (att.workingHours.overtime || 0), 0);
    const leaveDays = leaves.reduce((sum, leave) => sum + leave.totalDays, 0);

    const monthlySalary = employee.salary || 0;
    const dailySalary = monthlySalary / 30;
    const hourlyRate = dailySalary / 8;

    const basicPay = dailySalary * workingDays;
    const overtimePay = hourlyRate * 1.5 * overtimeHours;
    const leaveDeduction = dailySalary * Math.max(0, leaveDays - 2);

    const grossPay = basicPay + overtimePay - leaveDeduction;
    const tax = grossPay * 0.1;
    const netPay = grossPay - tax;

    payrollData.push({
      employee: {
        id: employee._id,
        name: employee.fullName,
        employeeId: employee.employeeId,
        department: employee.department,
        position: employee.position
      },
      period: format(targetDate, 'MMMM yyyy'),
      workingDays,
      totalWorkingHours: Math.round(totalWorkingHours / 60 * 100) / 100,
      overtimeHours: Math.round(overtimeHours / 60 * 100) / 100,
      leaveDays,
      monthlySalary,
      basicPay: Math.round(basicPay),
      overtimePay: Math.round(overtimePay),
      leaveDeduction: Math.round(leaveDeduction),
      grossPay: Math.round(grossPay),
      tax: Math.round(tax),
      netPay: Math.round(netPay),
      generatedBy: req.user._id,
      generatedAt: new Date(),
      status: 'pending'
    });
  }

  // In a real application, you would save this to a Payroll collection
  // For now, we'll just return the calculated data

  res.json({
    success: true,
    message: 'Payroll generated successfully',
    data: {
      period: format(targetDate, 'MMMM yyyy'),
      totalEmployees: payrollData.length,
      totalGrossPay: payrollData.reduce((sum, p) => sum + p.grossPay, 0),
      totalNetPay: payrollData.reduce((sum, p) => sum + p.netPay, 0),
      payrollData
    }
  });
});

// @desc    Get payroll history
// @route   GET /api/payroll/history
// @access  Private
export const getPayrollHistory = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const months = parseInt(req.query.months) || 6;

  const payrollHistory = [];

  // Generate historical data for the last N months
  for (let i = 0; i < months; i++) {
    const targetDate = subMonths(new Date(), i);
    const startDate = startOfMonth(targetDate);
    const endDate = endOfMonth(targetDate);

    // Get attendance data for the month
    const attendance = await Attendance.find({
      employee: userId,
      date: { $gte: startDate, $lte: endDate }
    });

    // Get leave data for the month
    const leaves = await Leave.find({
      employee: userId,
      status: 'approved',
      $or: [
        { startDate: { $gte: startDate, $lte: endDate } },
        { endDate: { $gte: startDate, $lte: endDate } }
      ]
    });

    const workingDays = attendance.length;
    const totalWorkingHours = attendance.reduce((sum, att) => sum + (att.workingHours.actual || 0), 0);
    const overtimeHours = attendance.reduce((sum, att) => sum + (att.workingHours.overtime || 0), 0);
    const leaveDays = leaves.reduce((sum, leave) => sum + leave.totalDays, 0);

    const user = await User.findById(userId);
    const monthlySalary = user.salary || 0;
    const dailySalary = monthlySalary / 30;
    const hourlyRate = dailySalary / 8;

    const basicPay = dailySalary * workingDays;
    const overtimePay = hourlyRate * 1.5 * overtimeHours;
    const leaveDeduction = dailySalary * Math.max(0, leaveDays - 2);

    const grossPay = basicPay + overtimePay - leaveDeduction;
    const tax = grossPay * 0.1;
    const netPay = grossPay - tax;

    payrollHistory.push({
      period: format(targetDate, 'MMMM yyyy'),
      month: format(targetDate, 'yyyy-MM'),
      workingDays,
      totalWorkingHours: Math.round(totalWorkingHours / 60 * 100) / 100,
      overtimeHours: Math.round(overtimeHours / 60 * 100) / 100,
      leaveDays,
      grossPay: Math.round(grossPay),
      netPay: Math.round(netPay)
    });
  }

  res.json({
    success: true,
    data: payrollHistory.reverse() // Show oldest first
  });
});

// @desc    Get payroll details
// @route   GET /api/payroll/:id
// @access  Private
export const getPayrollDetails = asyncHandler(async (req, res) => {
  // In a real application, you would fetch from Payroll collection
  // For now, we'll generate the current month's data
  const payrollSummary = await getPayrollSummary(req, res);
  
  // Return the same data as summary for now
  res.json(payrollSummary);
});

// @desc    Approve payroll
// @route   PUT /api/payroll/:id/approve
// @access  Private (Manager/Admin)
export const approvePayroll = asyncHandler(async (req, res) => {
  // In a real application, you would update the Payroll record
  // For now, we'll just return a success message
  
  res.json({
    success: true,
    message: 'Payroll approved successfully',
    data: {
      approvedBy: req.user._id,
      approvedAt: new Date(),
      status: 'approved'
    }
  });
});

// @desc    Get payroll analytics
// @route   GET /api/payroll/analytics
// @access  Private (Manager/Admin)
export const getPayrollAnalytics = asyncHandler(async (req, res) => {
  const currentMonth = new Date();
  const lastMonth = subMonths(currentMonth, 1);

  // Get all active employees
  const employees = await User.find({ isActive: true });

  // Calculate current month payroll costs
  let currentMonthCost = 0;
  let lastMonthCost = 0;

  for (const employee of employees) {
    currentMonthCost += employee.salary || 0;
    lastMonthCost += employee.salary || 0; // Simplified - assuming same salary
  }

  // Department-wise cost breakdown
  const departmentCosts = await User.aggregate([
    { $match: { isActive: true } },
    {
      $group: {
        _id: '$department',
        totalSalary: { $sum: '$salary' },
        employeeCount: { $sum: 1 },
        avgSalary: { $avg: '$salary' }
      }
    }
  ]);

  // Overtime costs (simplified calculation)
  const overtimeCosts = await Attendance.aggregate([
    {
      $match: {
        date: { $gte: startOfMonth(currentMonth) },
        'workingHours.overtime': { $gt: 0 }
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: 'employee',
        foreignField: '_id',
        as: 'employee'
      }
    },
    { $unwind: '$employee' },
    {
      $group: {
        _id: '$employee.department',
        totalOvertimeHours: { $sum: '$workingHours.overtime' },
        totalOvertimeCost: {
          $sum: {
            $multiply: [
              '$workingHours.overtime',
              { $divide: [{ $multiply: ['$employee.salary', 1.5] }, 30 * 8 * 60] } // Hourly rate * 1.5
            ]
          }
        }
      }
    }
  ]);

  res.json({
    success: true,
    data: {
      summary: {
        currentMonthCost: Math.round(currentMonthCost),
        lastMonthCost: Math.round(lastMonthCost),
        costChange: Math.round(((currentMonthCost - lastMonthCost) / lastMonthCost) * 100),
        totalEmployees: employees.length
      },
      departmentCosts,
      overtimeCosts
    }
  });
});

// @desc    Export payroll report
// @route   GET /api/payroll/export
// @access  Private (Manager/Admin)
export const exportPayrollReport = asyncHandler(async (req, res) => {
  const { month, year, format: exportFormat = 'json' } = req.query;
  
  if (!month || !year) {
    res.status(400);
    throw new Error('Month and year are required');
  }

  const targetDate = new Date(year, month - 1, 1);
  
  // Generate payroll data (reuse the generation logic)
  const employees = await User.find({ isActive: true });
  const payrollData = [];

  // ... (payroll calculation logic - same as generatePayroll)

  if (exportFormat === 'csv') {
    const csv = convertPayrollToCSV(payrollData);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="payroll-${format(targetDate, 'yyyy-MM')}.csv"`);
    res.send(csv);
  } else {
    res.json({
      success: true,
      data: payrollData,
      exportedAt: new Date().toISOString()
    });
  }
});

// Helper function to convert payroll data to CSV
const convertPayrollToCSV = (data) => {
  if (!data || data.length === 0) return '';
  
  const headers = [
    'Employee ID', 'Name', 'Department', 'Position',
    'Working Days', 'Working Hours', 'Overtime Hours', 'Leave Days',
    'Basic Pay', 'Overtime Pay', 'Leave Deduction', 'Gross Pay', 'Tax', 'Net Pay'
  ].join(',');
  
  const rows = data.map(row => [
    row.employee.employeeId,
    `"${row.employee.name}"`,
    `"${row.employee.department}"`,
    `"${row.employee.position}"`,
    row.workingDays,
    row.totalWorkingHours,
    row.overtimeHours,
    row.leaveDays,
    row.basicPay,
    row.overtimePay,
    row.leaveDeduction,
    row.grossPay,
    row.tax,
    row.netPay
  ].join(','));
  
  return [headers, ...rows].join('\n');
};