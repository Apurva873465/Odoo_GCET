import mongoose from 'mongoose';
import User from '../models/User.js';
import Employee from '../models/Employee.js';
import dotenv from 'dotenv';

dotenv.config();

const seedDemoUser = async () => {
  try {
    // Connect to MongoDB
    console.log('Connecting to MongoDB:', process.env.MONGODB_URI);
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB for seeding...');

    // Check if demo user already exists
    console.log('Checking for existing demo user...');
    const existingUser = await User.findOne({ email: 'demo@dayflow.com' });
    if (existingUser) {
      console.log('✅ Demo user already exists');
      await mongoose.disconnect();
      return;
    }
    
    console.log('Creating demo user...');

    // Create demo user
    const demoUser = await User.create({
      firstName: 'Demo',
      lastName: 'User',
      email: 'demo@dayflow.com',
      password: 'demo123',
      department: 'Engineering',
      position: 'Senior Developer',
      role: 'manager',
      salary: 95000
    });

    console.log('✅ Demo user created:', demoUser.email);

    // Create employee profile for demo user
    const demoEmployee = await Employee.create({
      user: demoUser._id,
      status: 'active',
      personalInfo: {
        address: {
          street: '123 Demo Street',
          city: 'Tech City',
          state: 'TC',
          zipCode: '12345',
          country: 'USA'
        }
      },
      workInfo: {
        workLocation: 'office',
        workSchedule: 'full-time'
      },
      performance: {
        currentRating: 4.5,
        reviews: []
      }
    });

    console.log('✅ Demo employee profile created');

    // Create some additional demo employees
    const demoEmployees = [
      {
        firstName: 'Sarah',
        lastName: 'Chen',
        email: 'sarah.chen@dayflow.com',
        password: 'demo123',
        department: 'Engineering',
        position: 'Senior Developer',
        role: 'employee',
        salary: 90000
      },
      {
        firstName: 'Marcus',
        lastName: 'Johnson',
        email: 'marcus.johnson@dayflow.com',
        password: 'demo123',
        department: 'Product',
        position: 'Product Manager',
        role: 'employee',
        salary: 88000
      },
      {
        firstName: 'Elena',
        lastName: 'Rodriguez',
        email: 'elena.rodriguez@dayflow.com',
        password: 'demo123',
        department: 'Design',
        position: 'UX Designer',
        role: 'employee',
        salary: 78000
      },
      {
        firstName: 'David',
        lastName: 'Kim',
        email: 'david.kim@dayflow.com',
        password: 'demo123',
        department: 'Analytics',
        position: 'Data Scientist',
        role: 'employee',
        salary: 92000
      }
    ];

    console.log('Creating additional demo employees...');
    for (const empData of demoEmployees) {
      const user = await User.create(empData);
      await Employee.create({
        user: user._id,
        status: 'active',
        workInfo: {
          workLocation: 'office',
          workSchedule: 'full-time'
        },
        performance: {
          currentRating: 3.5 + Math.random() * 1.5, // Random rating between 3.5-5.0
          reviews: []
        }
      });
      console.log(`✅ Created employee: ${empData.firstName} ${empData.lastName}`);
    }

    console.log('✅ Demo users created successfully!');
    console.log('📧 Demo login: demo@dayflow.com');
    console.log('🔑 Demo password: demo123');
    
  } catch (error) {
    console.error('❌ Error seeding demo data:', error);
    console.error('Stack trace:', error.stack);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    process.exit(0);
  }
};

// Run the seeding function
seedDemoUser();