import { asyncHandler } from '../middleware/errorMiddleware.js';
import User from '../models/User.js';
import Employee from '../models/Employee.js';
import Attendance from '../models/Attendance.js';
import Leave from '../models/Leave.js';
import { startOfDay, endOfDay, subDays, subMonths, format } from 'date-fns';

// @desc    Get dashboard analytics
// @route   GET /api/analytics/dashboard
// @access  Private
export const getDashboardAnalytics = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const today = new Date();
  const thirtyDaysAgo = subDays(today, 30);

  // Personal metrics for the user
  const personalMetrics = await Promise.all([
    // Today's attendance
    Attendance.findOne({
      employee: userId,
      date: startOfDay(today)
    }),

    // This month's attendance summary
    Attendance.aggregate([
      {
        $match: {
          employee: userId,
          date: { $gte: startOfDay(subDays(today, 30)) }
        }
      },
      {
        $group: {
          _id: null,
          totalDays: { $sum: 1 },
          presentDays: { $sum: { $cond: [{ $ne: ['$status', 'absent'] }, 1, 0] } },
          totalHours: { $sum: '$workingHours.actual' },
          overtimeHours: { $sum: '$workingHours.overtime' }
        }
      }
    ]),

    // Pending leave requests
    Leave.countDocuments({
      employee: userId,
      status: 'pending'
    }),

    // Employee performance data
    Employee.findOne({ user: userId })
  ]);

  const [todayAttendance, attendanceSummary, pendingLeaves, employeeData] = personalMetrics;

  // Team metrics (if user is manager/admin)
  let teamMetrics = null;
  if (req.user.role === 'manager' || req.user.role === 'admin') {
    const teamFilter = req.user.role === 'admin' 
      ? {} 
      : { department: req.user.department };

    teamMetrics = await Promise.all([
      // Team size
      User.countDocuments({ ...teamFilter, isActive: true }),

      // Team attendance today
      Attendance.aggregate([
        {
          $lookup: {
            from: 'users',
            localField: 'employee',
            foreignField: '_id',
            as: 'employee'
          }
        },
        {
          $unwind: '$employee'
        },
        {
          $match: {
            date: startOfDay(today),
            ...(req.user.role !== 'admin' && { 'employee.department': req.user.department })
          }
        },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]),

      // Pending leave approvals
      Leave.aggregate([
        {
          $lookup: {
            from: 'users',
            localField: 'employee',
            foreignField: '_id',
            as: 'employee'
          }
        },
        {
          $unwind: '$employee'
        },
        {
          $match: {
            status: 'pending',
            ...(req.user.role !== 'admin' && { 'employee.department': req.user.department })
          }
        },
        {
          $count: 'total'
        }
      ])
    ]);
  }

  res.json({
    success: true,
    data: {
      personal: {
        todayAttendance,
        monthlyStats: attendanceSummary[0] || {},
        pendingLeaves,
        performance: employeeData?.performance || {},
        analytics: employeeData?.analytics || {}
      },
      team: teamMetrics ? {
        teamSize: teamMetrics[0],
        todayAttendance: teamMetrics[1],
        pendingApprovals: teamMetrics[2][0]?.total || 0
      } : null
    }
  });
});

// @desc    Get workforce analytics
// @route   GET /api/analytics/workforce
// @access  Private (Manager/Admin)
export const getWorkforceAnalytics = asyncHandler(async (req, res) => {
  const period = req.query.period || 'month';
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

  // Department-wise employee distribution
  const departmentStats = await User.aggregate([
    { $match: { isActive: true } },
    {
      $group: {
        _id: '$department',
        count: { $sum: 1 },
        avgSalary: { $avg: '$salary' },
        roles: { $push: '$role' }
      }
    }
  ]);

  // Role distribution
  const roleStats = await User.aggregate([
    { $match: { isActive: true } },
    {
      $group: {
        _id: '$role',
        count: { $sum: 1 }
      }
    }
  ]);

  // Hiring trends
  const hiringTrends = await User.aggregate([
    {
      $match: {
        hireDate: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$hireDate' },
          month: { $month: '$hireDate' }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  // Age distribution
  const ageStats = await User.aggregate([
    {
      $match: {
        dateOfBirth: { $exists: true },
        isActive: true
      }
    },
    {
      $addFields: {
        age: {
          $floor: {
            $divide: [
              { $subtract: [new Date(), '$dateOfBirth'] },
              365.25 * 24 * 60 * 60 * 1000
            ]
          }
        }
      }
    },
    {
      $group: {
        _id: {
          $switch: {
            branches: [
              { case: { $lt: ['$age', 25] }, then: '18-24' },
              { case: { $lt: ['$age', 35] }, then: '25-34' },
              { case: { $lt: ['$age', 45] }, then: '35-44' },
              { case: { $lt: ['$age', 55] }, then: '45-54' }
            ],
            default: '55+'
          }
        },
        count: { $sum: 1 }
      }
    }
  ]);

  res.json({
    success: true,
    data: {
      departmentStats,
      roleStats,
      hiringTrends,
      ageStats,
      totalEmployees: await User.countDocuments({ isActive: true })
    }
  });
});

// @desc    Get performance analytics
// @route   GET /api/analytics/performance
// @access  Private (Manager/Admin)
export const getPerformanceAnalytics = asyncHandler(async (req, res) => {
  // Performance distribution
  const performanceDistribution = await Employee.aggregate([
    {
      $group: {
        _id: {
          $switch: {
            branches: [
              { case: { $gte: ['$performance.currentRating', 4.5] }, then: 'Excellent' },
              { case: { $gte: ['$performance.currentRating', 3.5] }, then: 'Good' },
              { case: { $gte: ['$performance.currentRating', 2.5] }, then: 'Average' }
            ],
            default: 'Below Average'
          }
        },
        count: { $sum: 1 },
        avgRating: { $avg: '$performance.currentRating' }
      }
    }
  ]);

  // Department-wise performance
  const departmentPerformance = await Employee.aggregate([
    {
      $lookup: {
        from: 'users',
        localField: 'user',
        foreignField: '_id',
        as: 'user'
      }
    },
    { $unwind: '$user' },
    {
      $group: {
        _id: '$user.department',
        avgRating: { $avg: '$performance.currentRating' },
        count: { $sum: 1 },
        topPerformers: {
          $sum: { $cond: [{ $gte: ['$performance.currentRating', 4.0] }, 1, 0] }
        }
      }
    }
  ]);

  // Goal completion rates
  const goalStats = await Employee.aggregate([
    { $unwind: '$performance.goals' },
    {
      $group: {
        _id: '$performance.goals.status',
        count: { $sum: 1 }
      }
    }
  ]);

  res.json({
    success: true,
    data: {
      performanceDistribution,
      departmentPerformance,
      goalStats
    }
  });
});

// @desc    Get attendance analytics
// @route   GET /api/analytics/attendance
// @access  Private (Manager/Admin)
export const getAttendanceAnalytics = asyncHandler(async (req, res) => {
  const period = req.query.period || 'month';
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

  // Overall attendance trends
  const attendanceTrends = await Attendance.aggregate([
    {
      $match: {
        date: { $gte: startOfDay(startDate) }
      }
    },
    {
      $group: {
        _id: {
          date: { $dateToString: { format: '%Y-%m-%d', date: '$date' } }
        },
        totalEmployees: { $sum: 1 },
        presentCount: { $sum: { $cond: [{ $ne: ['$status', 'absent'] }, 1, 0] } },
        lateCount: { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } },
        avgWorkingHours: { $avg: '$workingHours.actual' }
      }
    },
    { $sort: { '_id.date': 1 } }
  ]);

  // Department-wise attendance
  const departmentAttendance = await Attendance.aggregate([
    {
      $match: {
        date: { $gte: startOfDay(startDate) }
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
        totalDays: { $sum: 1 },
        presentDays: { $sum: { $cond: [{ $ne: ['$status', 'absent'] }, 1, 0] } },
        avgWorkingHours: { $avg: '$workingHours.actual' },
        totalOvertimeHours: { $sum: '$workingHours.overtime' }
      }
    }
  ]);

  // Punctuality analysis
  const punctualityStats = await Attendance.aggregate([
    {
      $match: {
        date: { $gte: startOfDay(startDate) },
        'checkIn.time': { $exists: true }
      }
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  res.json({
    success: true,
    data: {
      attendanceTrends,
      departmentAttendance,
      punctualityStats
    }
  });
});

// @desc    Get engagement analytics
// @route   GET /api/analytics/engagement
// @access  Private (Manager/Admin)
export const getEngagementAnalytics = asyncHandler(async (req, res) => {
  // Engagement level distribution
  const engagementDistribution = await Employee.aggregate([
    {
      $group: {
        _id: '$analytics.engagementLevel',
        count: { $sum: 1 }
      }
    }
  ]);

  // Collaboration scores
  const collaborationStats = await Employee.aggregate([
    {
      $group: {
        _id: null,
        avgCollaboration: { $avg: '$analytics.collaborationScore' },
        highCollaborators: {
          $sum: { $cond: [{ $gte: ['$analytics.collaborationScore', 80] }, 1, 0] }
        },
        lowCollaborators: {
          $sum: { $cond: [{ $lte: ['$analytics.collaborationScore', 50] }, 1, 0] }
        }
      }
    }
  ]);

  res.json({
    success: true,
    data: {
      engagementDistribution,
      collaborationStats: collaborationStats[0] || {}
    }
  });
});

// @desc    Get burnout analytics
// @route   GET /api/analytics/burnout
// @access  Private (Manager/Admin)
export const getBurnoutAnalytics = asyncHandler(async (req, res) => {
  // Burnout risk distribution
  const burnoutRiskStats = await Employee.aggregate([
    {
      $group: {
        _id: '$analytics.burnoutRisk',
        count: { $sum: 1 }
      }
    }
  ]);

  // High-risk employees by department
  const departmentRiskStats = await Employee.aggregate([
    {
      $match: {
        'analytics.burnoutRisk': 'high'
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: 'user',
        foreignField: '_id',
        as: 'user'
      }
    },
    { $unwind: '$user' },
    {
      $group: {
        _id: '$user.department',
        highRiskCount: { $sum: 1 }
      }
    }
  ]);

  // Overtime correlation with burnout
  const overtimeCorrelation = await Attendance.aggregate([
    {
      $match: {
        date: { $gte: subDays(new Date(), 30) },
        'workingHours.overtime': { $gt: 0 }
      }
    },
    {
      $group: {
        _id: '$employee',
        totalOvertime: { $sum: '$workingHours.overtime' },
        avgOvertime: { $avg: '$workingHours.overtime' }
      }
    },
    {
      $lookup: {
        from: 'employees',
        localField: '_id',
        foreignField: 'user',
        as: 'employee'
      }
    },
    { $unwind: '$employee' },
    {
      $group: {
        _id: '$employee.analytics.burnoutRisk',
        avgOvertime: { $avg: '$avgOvertime' },
        count: { $sum: 1 }
      }
    }
  ]);

  res.json({
    success: true,
    data: {
      burnoutRiskStats,
      departmentRiskStats,
      overtimeCorrelation
    }
  });
});

// @desc    Get productivity analytics
// @route   GET /api/analytics/productivity
// @access  Private (Manager/Admin)
export const getProductivityAnalytics = asyncHandler(async (req, res) => {
  // Productivity score distribution
  const productivityDistribution = await Employee.aggregate([
    {
      $group: {
        _id: {
          $switch: {
            branches: [
              { case: { $gte: ['$analytics.productivityScore', 90] }, then: 'Excellent' },
              { case: { $gte: ['$analytics.productivityScore', 75] }, then: 'Good' },
              { case: { $gte: ['$analytics.productivityScore', 60] }, then: 'Average' }
            ],
            default: 'Below Average'
          }
        },
        count: { $sum: 1 },
        avgScore: { $avg: '$analytics.productivityScore' }
      }
    }
  ]);

  // Department productivity comparison
  const departmentProductivity = await Employee.aggregate([
    {
      $lookup: {
        from: 'users',
        localField: 'user',
        foreignField: '_id',
        as: 'user'
      }
    },
    { $unwind: '$user' },
    {
      $group: {
        _id: '$user.department',
        avgProductivity: { $avg: '$analytics.productivityScore' },
        count: { $sum: 1 }
      }
    }
  ]);

  res.json({
    success: true,
    data: {
      productivityDistribution,
      departmentProductivity
    }
  });
});

// @desc    Get department analytics
// @route   GET /api/analytics/department
// @access  Private (Manager/Admin)
export const getDepartmentAnalytics = asyncHandler(async (req, res) => {
  const department = req.query.department;

  if (!department) {
    res.status(400);
    throw new Error('Department parameter is required');
  }

  // Department overview
  const departmentOverview = await User.aggregate([
    { $match: { department, isActive: true } },
    {
      $group: {
        _id: null,
        totalEmployees: { $sum: 1 },
        avgSalary: { $avg: '$salary' },
        roles: { $push: '$role' }
      }
    }
  ]);

  // Performance metrics
  const performanceMetrics = await Employee.aggregate([
    {
      $lookup: {
        from: 'users',
        localField: 'user',
        foreignField: '_id',
        as: 'user'
      }
    },
    { $unwind: '$user' },
    { $match: { 'user.department': department } },
    {
      $group: {
        _id: null,
        avgPerformance: { $avg: '$performance.currentRating' },
        avgProductivity: { $avg: '$analytics.productivityScore' },
        avgEngagement: { $avg: '$analytics.collaborationScore' }
      }
    }
  ]);

  res.json({
    success: true,
    data: {
      department,
      overview: departmentOverview[0] || {},
      performance: performanceMetrics[0] || {}
    }
  });
});

// @desc    Get predictive analytics
// @route   GET /api/analytics/predictive
// @access  Private (Manager/Admin)
export const getPredictiveAnalytics = asyncHandler(async (req, res) => {
  // Attrition risk prediction (simplified)
  const attritionRisk = await Employee.aggregate([
    {
      $lookup: {
        from: 'users',
        localField: 'user',
        foreignField: '_id',
        as: 'user'
      }
    },
    { $unwind: '$user' },
    {
      $addFields: {
        riskScore: {
          $add: [
            { $cond: [{ $eq: ['$analytics.burnoutRisk', 'high'] }, 40, 0] },
            { $cond: [{ $lt: ['$analytics.engagementLevel', 'medium'] }, 30, 0] },
            { $cond: [{ $lt: ['$performance.currentRating', 3] }, 20, 0] },
            { $cond: [{ $lt: ['$analytics.productivityScore', 60] }, 10, 0] }
          ]
        }
      }
    },
    {
      $group: {
        _id: {
          $switch: {
            branches: [
              { case: { $gte: ['$riskScore', 70] }, then: 'High Risk' },
              { case: { $gte: ['$riskScore', 40] }, then: 'Medium Risk' }
            ],
            default: 'Low Risk'
          }
        },
        count: { $sum: 1 }
      }
    }
  ]);

  // Performance trend prediction
  const performanceTrend = await Employee.aggregate([
    {
      $match: {
        'performance.reviews': { $exists: true, $ne: [] }
      }
    },
    {
      $addFields: {
        recentReviews: {
          $slice: [
            { $sortArray: { input: '$performance.reviews', sortBy: { reviewDate: -1 } } },
            2
          ]
        }
      }
    },
    {
      $addFields: {
        trend: {
          $cond: {
            if: { $gte: [{ $size: '$recentReviews' }, 2] },
            then: {
              $subtract: [
                { $arrayElemAt: ['$recentReviews.rating', 0] },
                { $arrayElemAt: ['$recentReviews.rating', 1] }
              ]
            },
            else: 0
          }
        }
      }
    },
    {
      $group: {
        _id: {
          $switch: {
            branches: [
              { case: { $gt: ['$trend', 0.5] }, then: 'Improving' },
              { case: { $lt: ['$trend', -0.5] }, then: 'Declining' }
            ],
            default: 'Stable'
          }
        },
        count: { $sum: 1 }
      }
    }
  ]);

  res.json({
    success: true,
    data: {
      attritionRisk,
      performanceTrend
    }
  });
});

// @desc    Export analytics report
// @route   GET /api/analytics/export/:type
// @access  Private (Manager/Admin)
export const exportAnalyticsReport = asyncHandler(async (req, res) => {
  const { type } = req.params;
  const format = req.query.format || 'json';

  let data;
  switch (type) {
    case 'workforce':
      data = await getWorkforceData();
      break;
    case 'attendance':
      data = await getAttendanceData();
      break;
    case 'performance':
      data = await getPerformanceData();
      break;
    default:
      res.status(400);
      throw new Error('Invalid report type');
  }

  if (format === 'csv') {
    // Convert to CSV format (simplified)
    const csv = convertToCSV(data);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${type}-report.csv"`);
    res.send(csv);
  } else {
    res.json({
      success: true,
      data,
      exportedAt: new Date().toISOString()
    });
  }
});

// Helper functions for export
const getWorkforceData = async () => {
  return await User.find({ isActive: true })
    .select('firstName lastName email department position hireDate salary')
    .lean();
};

const getAttendanceData = async () => {
  const thirtyDaysAgo = subDays(new Date(), 30);
  return await Attendance.find({
    date: { $gte: startOfDay(thirtyDaysAgo) }
  })
    .populate('employee', 'firstName lastName employeeId')
    .lean();
};

const getPerformanceData = async () => {
  return await Employee.find()
    .populate('user', 'firstName lastName department')
    .select('performance analytics')
    .lean();
};

const convertToCSV = (data) => {
  if (!data || data.length === 0) return '';
  
  const headers = Object.keys(data[0]).join(',');
  const rows = data.map(row => 
    Object.values(row).map(value => 
      typeof value === 'string' ? `"${value}"` : value
    ).join(',')
  );
  
  return [headers, ...rows].join('\n');
};