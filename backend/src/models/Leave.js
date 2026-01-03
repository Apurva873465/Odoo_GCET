import mongoose from 'mongoose';

const leaveSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  leaveType: {
    type: String,
    enum: ['annual', 'sick', 'maternity', 'paternity', 'emergency', 'personal', 'compensatory'],
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  totalDays: {
    type: Number,
    required: true
  },
  reason: {
    type: String,
    required: true,
    maxlength: 500
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'cancelled'],
    default: 'pending'
  },
  appliedDate: {
    type: Date,
    default: Date.now
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedDate: Date,
  rejectionReason: String,
  documents: [{
    name: String,
    url: String,
    uploadDate: { type: Date, default: Date.now }
  }],
  isHalfDay: {
    type: Boolean,
    default: false
  },
  halfDayPeriod: {
    type: String,
    enum: ['morning', 'afternoon'],
    required: function() { return this.isHalfDay; }
  },
  emergencyContact: {
    name: String,
    phone: String,
    relationship: String
  },
  workHandover: {
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    instructions: String,
    urgentTasks: [String]
  },
  leaveBalance: {
    before: Number,
    after: Number
  }
}, {
  timestamps: true
});

// Index for better query performance
leaveSchema.index({ employee: 1, startDate: 1 });
leaveSchema.index({ status: 1 });
leaveSchema.index({ leaveType: 1 });

// Calculate total days before saving
leaveSchema.pre('save', function(next) {
  if (this.startDate && this.endDate) {
    const start = new Date(this.startDate);
    const end = new Date(this.endDate);
    const timeDiff = end.getTime() - start.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;
    
    this.totalDays = this.isHalfDay ? 0.5 : daysDiff;
  }
  next();
});

// Static method to check leave conflicts
leaveSchema.statics.checkConflicts = async function(employeeId, startDate, endDate, excludeId = null) {
  const query = {
    employee: employeeId,
    status: { $in: ['pending', 'approved'] },
    $or: [
      { startDate: { $lte: endDate }, endDate: { $gte: startDate } }
    ]
  };
  
  if (excludeId) {
    query._id = { $ne: excludeId };
  }
  
  return this.find(query);
};

// Static method to get leave balance
leaveSchema.statics.getLeaveBalance = async function(employeeId, leaveType, year = new Date().getFullYear()) {
  const startOfYear = new Date(year, 0, 1);
  const endOfYear = new Date(year, 11, 31);
  
  const usedLeaves = await this.aggregate([
    {
      $match: {
        employee: mongoose.Types.ObjectId(employeeId),
        leaveType: leaveType,
        status: 'approved',
        startDate: { $gte: startOfYear, $lte: endOfYear }
      }
    },
    {
      $group: {
        _id: null,
        totalDays: { $sum: '$totalDays' }
      }
    }
  ]);
  
  const usedDays = usedLeaves.length > 0 ? usedLeaves[0].totalDays : 0;
  
  // Default leave entitlements (can be made configurable)
  const entitlements = {
    annual: 21,
    sick: 12,
    personal: 5,
    emergency: 3,
    compensatory: 10
  };
  
  const entitled = entitlements[leaveType] || 0;
  const remaining = entitled - usedDays;
  
  return {
    entitled,
    used: usedDays,
    remaining: Math.max(0, remaining)
  };
};

const Leave = mongoose.model('Leave', leaveSchema);

export default Leave;