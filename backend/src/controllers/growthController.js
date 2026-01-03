import { asyncHandler } from '../middleware/errorMiddleware.js';
import User from '../models/User.js';
import Employee from '../models/Employee.js';

// @desc    Get growth dashboard
// @route   GET /api/growth/dashboard
// @access  Private
export const getGrowthDashboard = asyncHandler(async (req, res) => {
  const employee = await Employee.findOne({ user: req.user._id })
    .populate('user', 'firstName lastName skills');

  if (!employee) {
    res.status(404);
    throw new Error('Employee profile not found');
  }

  // Calculate growth metrics
  const skillsCount = req.user.skills?.length || 0;
  const completedGoals = employee.performance.goals.filter(goal => goal.status === 'completed').length;
  const totalGoals = employee.performance.goals.length;
  const goalCompletionRate = totalGoals > 0 ? (completedGoals / totalGoals * 100) : 0;

  // Mock learning progress (in real app, from LearningProgress model)
  const learningProgress = {
    coursesEnrolled: 3,
    coursesCompleted: 1,
    certificationsEarned: 2,
    learningHours: 45,
    currentStreak: 7
  };

  // Recent achievements
  const recentAchievements = [
    {
      id: '1',
      title: 'JavaScript Certification',
      type: 'certification',
      earnedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      badge: 'javascript-expert'
    },
    {
      id: '2',
      title: 'Team Collaboration Goal',
      type: 'goal',
      earnedDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      badge: 'team-player'
    }
  ];

  res.json({
    success: true,
    data: {
      overview: {
        skillsCount,
        goalCompletionRate: Math.round(goalCompletionRate),
        learningProgress: employee.analytics.learningProgress || 50,
        performanceRating: employee.performance.currentRating
      },
      learningProgress,
      recentAchievements,
      currentGoals: employee.performance.goals.filter(goal => 
        goal.status === 'in-progress' || goal.status === 'not-started'
      ).slice(0, 3)
    }
  });
});

// @desc    Get skill assessment
// @route   GET /api/growth/skills
// @access  Private
export const getSkillAssessment = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  
  // Predefined skill categories for the platform
  const skillCategories = {
    technical: [
      'JavaScript', 'Python', 'React', 'Node.js', 'MongoDB', 'SQL',
      'AWS', 'Docker', 'Git', 'API Development', 'Testing', 'DevOps'
    ],
    soft: [
      'Communication', 'Leadership', 'Problem Solving', 'Time Management',
      'Teamwork', 'Adaptability', 'Critical Thinking', 'Creativity'
    ],
    domain: [
      'Project Management', 'Data Analysis', 'UI/UX Design', 'Marketing',
      'Sales', 'Customer Service', 'Finance', 'HR Management'
    ]
  };

  // Get user's current skills
  const userSkills = user.skills || [];
  
  // Create skill assessment with recommendations
  const skillAssessment = Object.keys(skillCategories).map(category => ({
    category,
    skills: skillCategories[category].map(skillName => {
      const userSkill = userSkills.find(s => s.name === skillName);
      return {
        name: skillName,
        level: userSkill?.level || 'beginner',
        verified: userSkill?.verified || false,
        recommended: !userSkill && Math.random() > 0.7 // Random recommendation
      };
    })
  }));

  // Skill gap analysis
  const skillGaps = [
    {
      skill: 'React',
      currentLevel: 'intermediate',
      targetLevel: 'advanced',
      priority: 'high',
      learningPath: 'Advanced React Development'
    },
    {
      skill: 'Leadership',
      currentLevel: 'beginner',
      targetLevel: 'intermediate',
      priority: 'medium',
      learningPath: 'Leadership Fundamentals'
    }
  ];

  res.json({
    success: true,
    data: {
      skillAssessment,
      skillGaps,
      totalSkills: userSkills.length,
      verifiedSkills: userSkills.filter(s => s.verified).length
    }
  });
});

// @desc    Update skill assessment
// @route   PUT /api/growth/skills
// @access  Private
export const updateSkillAssessment = asyncHandler(async (req, res) => {
  const { skills } = req.body;

  if (!Array.isArray(skills)) {
    res.status(400);
    throw new Error('Skills must be an array');
  }

  const user = await User.findById(req.user._id);
  user.skills = skills.map(skill => ({
    name: skill.name,
    level: skill.level || 'beginner',
    verified: skill.verified || false
  }));

  await user.save();

  res.json({
    success: true,
    message: 'Skills updated successfully',
    data: user.skills
  });
});

// @desc    Get learning paths
// @route   GET /api/growth/learning-paths
// @access  Private
export const getLearningPaths = asyncHandler(async (req, res) => {
  const category = req.query.category;
  const level = req.query.level;

  // Mock learning paths data
  const learningPaths = [
    {
      id: '1',
      title: 'Full Stack JavaScript Development',
      description: 'Master modern JavaScript development from frontend to backend',
      category: 'technical',
      level: 'intermediate',
      duration: '12 weeks',
      modules: 8,
      enrolled: false,
      progress: 0,
      skills: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
      instructor: 'Sarah Johnson',
      rating: 4.8,
      students: 1250,
      thumbnail: '/images/courses/fullstack-js.jpg'
    },
    {
      id: '2',
      title: 'Leadership Fundamentals',
      description: 'Develop essential leadership skills for team management',
      category: 'soft',
      level: 'beginner',
      duration: '8 weeks',
      modules: 6,
      enrolled: true,
      progress: 35,
      skills: ['Leadership', 'Communication', 'Team Management'],
      instructor: 'David Wilson',
      rating: 4.6,
      students: 890,
      thumbnail: '/images/courses/leadership.jpg'
    },
    {
      id: '3',
      title: 'Data Analysis with Python',
      description: 'Learn data analysis and visualization using Python',
      category: 'technical',
      level: 'intermediate',
      duration: '10 weeks',
      modules: 7,
      enrolled: false,
      progress: 0,
      skills: ['Python', 'Data Analysis', 'Pandas', 'Matplotlib'],
      instructor: 'Emily Davis',
      rating: 4.9,
      students: 2100,
      thumbnail: '/images/courses/data-analysis.jpg'
    },
    {
      id: '4',
      title: 'UI/UX Design Principles',
      description: 'Master user interface and user experience design',
      category: 'domain',
      level: 'beginner',
      duration: '6 weeks',
      modules: 5,
      enrolled: false,
      progress: 0,
      skills: ['UI Design', 'UX Research', 'Prototyping', 'Figma'],
      instructor: 'Lisa Anderson',
      rating: 4.7,
      students: 1560,
      thumbnail: '/images/courses/ui-ux.jpg'
    }
  ];

  let filteredPaths = learningPaths;
  
  if (category) {
    filteredPaths = filteredPaths.filter(path => path.category === category);
  }
  
  if (level) {
    filteredPaths = filteredPaths.filter(path => path.level === level);
  }

  // Add personalized recommendations
  const recommendations = learningPaths
    .filter(path => !path.enrolled)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);

  res.json({
    success: true,
    data: {
      learningPaths: filteredPaths,
      recommendations,
      categories: ['technical', 'soft', 'domain'],
      levels: ['beginner', 'intermediate', 'advanced']
    }
  });
});

// @desc    Enroll in learning path
// @route   POST /api/growth/learning-paths/:id/enroll
// @access  Private
export const enrollInLearningPath = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // In a real application, you would save this to a UserLearningPath model
  const enrollment = {
    userId: req.user._id,
    learningPathId: id,
    enrolledAt: new Date(),
    progress: 0,
    status: 'active'
  };

  res.json({
    success: true,
    message: 'Successfully enrolled in learning path',
    data: enrollment
  });
});

// @desc    Get career goals
// @route   GET /api/growth/goals
// @access  Private
export const getCareerGoals = asyncHandler(async (req, res) => {
  const employee = await Employee.findOne({ user: req.user._id });

  if (!employee) {
    res.status(404);
    throw new Error('Employee profile not found');
  }

  // Add goal categories and suggestions
  const goalSuggestions = [
    {
      category: 'skill_development',
      title: 'Master Advanced React Patterns',
      description: 'Learn advanced React concepts like hooks, context, and performance optimization'
    },
    {
      category: 'leadership',
      title: 'Lead a Cross-functional Project',
      description: 'Take ownership of a project involving multiple departments'
    },
    {
      category: 'certification',
      title: 'AWS Solutions Architect Certification',
      description: 'Earn AWS certification to advance cloud computing skills'
    }
  ];

  res.json({
    success: true,
    data: {
      goals: employee.performance.goals,
      suggestions: goalSuggestions,
      completionRate: employee.performance.goals.length > 0 
        ? (employee.performance.goals.filter(g => g.status === 'completed').length / employee.performance.goals.length * 100)
        : 0
    }
  });
});

// @desc    Set career goal
// @route   POST /api/growth/goals
// @access  Private
export const setCareerGoal = asyncHandler(async (req, res) => {
  const { title, description, targetDate, category } = req.body;

  if (!title || !description || !targetDate) {
    res.status(400);
    throw new Error('Title, description, and target date are required');
  }

  const employee = await Employee.findOne({ user: req.user._id });

  if (!employee) {
    res.status(404);
    throw new Error('Employee profile not found');
  }

  const newGoal = {
    title,
    description,
    targetDate: new Date(targetDate),
    status: 'not-started',
    progress: 0,
    category: category || 'general',
    createdAt: new Date()
  };

  employee.performance.goals.push(newGoal);
  await employee.save();

  res.status(201).json({
    success: true,
    message: 'Career goal set successfully',
    data: newGoal
  });
});

// @desc    Update career goal
// @route   PUT /api/growth/goals/:id
// @access  Private
export const updateCareerGoal = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  const employee = await Employee.findOne({ user: req.user._id });

  if (!employee) {
    res.status(404);
    throw new Error('Employee profile not found');
  }

  const goal = employee.performance.goals.id(id);
  if (!goal) {
    res.status(404);
    throw new Error('Goal not found');
  }

  // Update goal properties
  Object.keys(updates).forEach(key => {
    if (key !== '_id') {
      goal[key] = updates[key];
    }
  });

  await employee.save();

  res.json({
    success: true,
    message: 'Goal updated successfully',
    data: goal
  });
});

// @desc    Get certifications
// @route   GET /api/growth/certifications
// @access  Private
export const getCertifications = asyncHandler(async (req, res) => {
  // Mock certifications data (in real app, from UserCertification model)
  const certifications = [
    {
      id: '1',
      name: 'AWS Solutions Architect Associate',
      issuer: 'Amazon Web Services',
      earnedDate: new Date('2023-08-15'),
      expiryDate: new Date('2026-08-15'),
      credentialId: 'AWS-SAA-2023-001',
      status: 'active',
      verificationUrl: 'https://aws.amazon.com/verification/001'
    },
    {
      id: '2',
      name: 'Certified Scrum Master',
      issuer: 'Scrum Alliance',
      earnedDate: new Date('2023-06-10'),
      expiryDate: new Date('2025-06-10'),
      credentialId: 'CSM-2023-456',
      status: 'active',
      verificationUrl: 'https://scrumalliance.org/verification/456'
    }
  ];

  // Available certifications to pursue
  const availableCertifications = [
    {
      id: 'cert-1',
      name: 'Google Cloud Professional Developer',
      issuer: 'Google Cloud',
      category: 'cloud',
      difficulty: 'intermediate',
      estimatedTime: '3 months',
      cost: '$200',
      description: 'Design, build, and deploy applications on Google Cloud Platform'
    },
    {
      id: 'cert-2',
      name: 'PMP - Project Management Professional',
      issuer: 'PMI',
      category: 'management',
      difficulty: 'advanced',
      estimatedTime: '6 months',
      cost: '$555',
      description: 'Globally recognized project management certification'
    }
  ];

  res.json({
    success: true,
    data: {
      earned: certifications,
      available: availableCertifications,
      totalEarned: certifications.length,
      activeCount: certifications.filter(c => c.status === 'active').length
    }
  });
});

// @desc    Add certification
// @route   POST /api/growth/certifications
// @access  Private
export const addCertification = asyncHandler(async (req, res) => {
  const { name, issuer, earnedDate, expiryDate, credentialId, verificationUrl } = req.body;

  if (!name || !issuer || !earnedDate) {
    res.status(400);
    throw new Error('Name, issuer, and earned date are required');
  }

  // In a real application, you would save this to a UserCertification model
  const certification = {
    id: Date.now().toString(),
    name,
    issuer,
    earnedDate: new Date(earnedDate),
    expiryDate: expiryDate ? new Date(expiryDate) : null,
    credentialId,
    verificationUrl,
    status: 'pending_verification',
    addedBy: req.user._id,
    addedAt: new Date()
  };

  res.status(201).json({
    success: true,
    message: 'Certification added successfully',
    data: certification
  });
});

// @desc    Get mentorship opportunities
// @route   GET /api/growth/mentorship
// @access  Private
export const getMentorshipOpportunities = asyncHandler(async (req, res) => {
  // Mock mentorship opportunities
  const opportunities = [
    {
      id: '1',
      type: 'mentor',
      title: 'Technical Leadership Mentor',
      description: 'Share your technical expertise with junior developers',
      skills: ['JavaScript', 'React', 'Node.js', 'Leadership'],
      timeCommitment: '2 hours/week',
      duration: '6 months',
      mentees: 2,
      status: 'available'
    },
    {
      id: '2',
      type: 'mentee',
      title: 'Product Management Mentorship',
      description: 'Learn product strategy and user research techniques',
      mentor: 'David Wilson',
      skills: ['Product Strategy', 'User Research', 'Analytics'],
      timeCommitment: '1 hour/week',
      duration: '4 months',
      status: 'available'
    },
    {
      id: '3',
      type: 'peer',
      title: 'Design System Study Group',
      description: 'Collaborative learning group for design systems',
      participants: ['Emily Davis', 'John Smith', 'Lisa Anderson'],
      skills: ['Design Systems', 'Component Libraries', 'Figma'],
      timeCommitment: '1.5 hours/week',
      duration: '8 weeks',
      status: 'forming'
    }
  ];

  // Current mentorship relationships
  const currentMentorships = [
    {
      id: 'rel-1',
      type: 'mentoring',
      mentee: 'Alex Chen',
      program: 'JavaScript Fundamentals',
      startDate: new Date('2024-01-15'),
      nextSession: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      progress: 60
    }
  ];

  res.json({
    success: true,
    data: {
      opportunities,
      currentMentorships,
      stats: {
        totalOpportunities: opportunities.length,
        activeMentorships: currentMentorships.length,
        completedPrograms: 2
      }
    }
  });
});

// @desc    Get performance insights
// @route   GET /api/growth/insights
// @access  Private
export const getPerformanceInsights = asyncHandler(async (req, res) => {
  const employee = await Employee.findOne({ user: req.user._id });

  if (!employee) {
    res.status(404);
    throw new Error('Employee profile not found');
  }

  // Generate AI-powered insights (mock data)
  const insights = {
    strengths: [
      {
        area: 'Technical Skills',
        score: 85,
        description: 'Strong proficiency in JavaScript and React development',
        evidence: 'Consistently delivers high-quality code with minimal bugs'
      },
      {
        area: 'Collaboration',
        score: 78,
        description: 'Excellent team player with strong communication skills',
        evidence: 'Positive feedback from team members and successful project deliveries'
      }
    ],
    improvementAreas: [
      {
        area: 'Leadership',
        score: 45,
        description: 'Opportunity to develop leadership and mentoring skills',
        recommendation: 'Consider taking on a mentorship role or leading a small project'
      },
      {
        area: 'Public Speaking',
        score: 38,
        description: 'Could benefit from improving presentation and public speaking skills',
        recommendation: 'Join Toastmasters or volunteer for team presentations'
      }
    ],
    careerPath: {
      currentLevel: 'Mid-level Developer',
      nextLevel: 'Senior Developer',
      timeToPromotion: '12-18 months',
      keyRequirements: [
        'Lead a major project',
        'Mentor junior developers',
        'Improve system architecture skills'
      ]
    },
    recommendations: [
      {
        type: 'learning',
        title: 'Advanced React Patterns Course',
        priority: 'high',
        estimatedTime: '4 weeks'
      },
      {
        type: 'project',
        title: 'Lead the API refactoring initiative',
        priority: 'medium',
        estimatedTime: '2 months'
      },
      {
        type: 'certification',
        title: 'AWS Solutions Architect',
        priority: 'medium',
        estimatedTime: '3 months'
      }
    ]
  };

  res.json({
    success: true,
    data: insights
  });
});