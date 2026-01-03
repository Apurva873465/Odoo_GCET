import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  personalInfo: {
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: { type: String, default: 'India' }
    },
    emergencyContact: {
      name: String,
      relationship: String,
      phone: String,
      email: String
    },
    bankDetails: {
      accountNumber: String,
      bankName: String,
      ifscCode: String,
      accountHolderName: String
    }
  },
  workInfo: {
    workLocation: {
      type: String,
      enum: ['office', 'remote', 'hybrid'],
      default: 'office'
    },
    workSchedule: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'intern'],
      default: 'full-time'
    },
    shiftPattern: {
      type: String,
      enum: ['day', 'night', 'rotating', 'flexible'],
      default: 'day'
    },
    workingHours: {
      start: { type: String, default: '09:00' },
      end: { type: String, default: '18:00' },
      breakDuration: { type: Number, default: 60 } // in minutes
    }
  },
  performance: {
    currentRating: {
      type: Number,
      min: 1,
      max: 5,
      default: 3
    },
    goals: [{
      title: String,
      description: String,
      targetDate: Date,
      status: {
        type: String,
        enum: ['not-started', 'in-progress', 'completed', 'overdue'],
        default: 'not-started'
      },
      progress: { type: Number, min: 0, max: 100, default: 0 },
      createdAt: { type: Date, default: Date.now }
    }],
    reviews: [{
      reviewerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      period: String,
      rating: { type: Number, min: 1, max: 5 },
      feedback: String,
      strengths: [String],
      improvements: [String],
      reviewDate: { type: Date, default: Date.now }
    }]
  },
  analytics: {
    productivityScore: { type: Number, min: 0, max: 100, default: 75 },
    engagementLevel: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    burnoutRisk: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'low'
    },
    collaborationScore: { type: Number, min: 0, max: 100, default: 70 },
    learningProgress: { type: Number, min: 0, max: 100, default: 50 }
  },
  documents: [{
    name: String,
    type: {
      type: String,
      enum: ['resume', 'id-proof', 'address-proof', 'education', 'experience', 'other']
    },
    url: String,
    uploadDate: { type: Date, default: Date.now },
    verified: { type: Boolean, default: false }
  }],
  status: {
    type: String,
    enum: ['active', 'inactive', 'terminated', 'on-leave'],
    default: 'active'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Populate user data when querying
employeeSchema.pre(/^find/, function(next) {
  this.populate({
    path: 'user',
    select: 'firstName lastName email department position avatar employeeId'
  });
  next();
});

// Index for better performance
employeeSchema.index({ user: 1 });
employeeSchema.index({ 'workInfo.department': 1 });
employeeSchema.index({ status: 1 });

const Employee = mongoose.model('Employee', employeeSchema);

export default Employee;