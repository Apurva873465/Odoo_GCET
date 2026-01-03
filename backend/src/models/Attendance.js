import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  checkIn: {
    time: Date,
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: [Number] // [longitude, latitude]
    },
    method: {
      type: String,
      enum: ['manual', 'biometric', 'qr-code', 'geofence'],
      default: 'manual'
    },
    deviceInfo: {
      ip: String,
      userAgent: String,
      deviceId: String
    }
  },
  checkOut: {
    time: Date,
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: [Number]
    },
    method: {
      type: String,
      enum: ['manual', 'biometric', 'qr-code', 'geofence'],
      default: 'manual'
    }
  },
  breaks: [{
    startTime: Date,
    endTime: Date,
    type: {
      type: String,
      enum: ['lunch', 'tea', 'personal', 'meeting'],
      default: 'personal'
    },
    duration: Number // in minutes
  }],
  workingHours: {
    scheduled: Number, // in minutes
    actual: Number,    // in minutes
    overtime: Number   // in minutes
  },
  status: {
    type: String,
    enum: ['present', 'absent', 'late', 'half-day', 'work-from-home'],
    default: 'present'
  },
  notes: String,
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  isApproved: {
    type: Boolean,
    default: false
  },
  anomalies: [{
    type: {
      type: String,
      enum: ['unusual-location', 'multiple-checkins', 'long-break', 'early-checkout']
    },
    description: String,
    severity: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'low'
    }
  }]
}, {
  timestamps: true
});

// Compound index for unique attendance per employee per date
attendanceSchema.index({ employee: 1, date: 1 }, { unique: true });

// Geospatial index for location-based queries
attendanceSchema.index({ 'checkIn.location': '2dsphere' });
attendanceSchema.index({ 'checkOut.location': '2dsphere' });

// Calculate working hours before saving
attendanceSchema.pre('save', function(next) {
  if (this.checkIn.time && this.checkOut.time) {
    const checkInTime = new Date(this.checkIn.time);
    const checkOutTime = new Date(this.checkOut.time);
    
    // Calculate total time in minutes
    let totalMinutes = (checkOutTime - checkInTime) / (1000 * 60);
    
    // Subtract break time
    const totalBreakTime = this.breaks.reduce((total, breakItem) => {
      if (breakItem.startTime && breakItem.endTime) {
        const breakDuration = (new Date(breakItem.endTime) - new Date(breakItem.startTime)) / (1000 * 60);
        return total + breakDuration;
      }
      return total;
    }, 0);
    
    totalMinutes -= totalBreakTime;
    
    this.workingHours.actual = Math.max(0, totalMinutes);
    
    // Calculate overtime (assuming 8 hours = 480 minutes as standard)
    const standardHours = this.workingHours.scheduled || 480;
    this.workingHours.overtime = Math.max(0, this.workingHours.actual - standardHours);
  }
  
  next();
});

// Virtual for formatted working hours
attendanceSchema.virtual('formattedWorkingHours').get(function() {
  if (!this.workingHours.actual) return '0h 0m';
  
  const hours = Math.floor(this.workingHours.actual / 60);
  const minutes = this.workingHours.actual % 60;
  return `${hours}h ${minutes}m`;
});

// Static method to get attendance summary for a period
attendanceSchema.statics.getAttendanceSummary = async function(employeeId, startDate, endDate) {
  return this.aggregate([
    {
      $match: {
        employee: mongoose.Types.ObjectId(employeeId),
        date: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: null,
        totalDays: { $sum: 1 },
        presentDays: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
        absentDays: { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } },
        lateDays: { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } },
        totalWorkingHours: { $sum: '$workingHours.actual' },
        totalOvertimeHours: { $sum: '$workingHours.overtime' }
      }
    }
  ]);
};

const Attendance = mongoose.model('Attendance', attendanceSchema);

export default Attendance;