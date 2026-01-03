import { asyncHandler } from '../middleware/errorMiddleware.js';
import User from '../models/User.js';
import Employee from '../models/Employee.js';

// @desc    Get team network visualization data
// @route   GET /api/collaboration/network
// @access  Private
export const getTeamNetwork = asyncHandler(async (req, res) => {
  // Get team members based on user's department or role
  let teamFilter = {};
  if (req.user.role === 'manager') {
    teamFilter = { $or: [{ manager: req.user._id }, { department: req.user.department }] };
  } else if (req.user.role !== 'admin') {
    teamFilter = { department: req.user.department };
  }

  const teamMembers = await User.find(teamFilter)
    .select('firstName lastName department position avatar employeeId')
    .populate('manager', 'firstName lastName');

  // Create network nodes and connections
  const nodes = teamMembers.map(member => ({
    id: member._id,
    name: member.fullName,
    department: member.department,
    position: member.position,
    avatar: member.avatar,
    employeeId: member.employeeId,
    type: member.role || 'employee'
  }));

  // Create connections based on department and reporting structure
  const connections = [];
  teamMembers.forEach(member => {
    if (member.manager) {
      connections.push({
        source: member.manager._id,
        target: member._id,
        type: 'reports_to',
        strength: 1
      });
    }

    // Add department connections (simplified)
    const departmentPeers = teamMembers.filter(peer => 
      peer.department === member.department && 
      peer._id.toString() !== member._id.toString()
    );

    departmentPeers.forEach(peer => {
      connections.push({
        source: member._id,
        target: peer._id,
        type: 'collaborates',
        strength: 0.5
      });
    });
  });

  res.json({
    success: true,
    data: {
      nodes,
      connections: connections.slice(0, 50) // Limit connections for performance
    }
  });
});

// @desc    Get recognitions
// @route   GET /api/collaboration/recognitions
// @access  Private
export const getRecognitions = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;

  // Mock recognition data (in real app, this would be from a Recognition model)
  const recognitions = [
    {
      id: '1',
      from: { name: 'Sarah Johnson', avatar: null, department: 'Engineering' },
      to: { name: 'Mike Chen', avatar: null, department: 'Engineering' },
      type: 'peer_recognition',
      category: 'teamwork',
      message: 'Great collaboration on the API integration project!',
      badges: ['Team Player', 'Problem Solver'],
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      likes: 12,
      comments: 3
    },
    {
      id: '2',
      from: { name: 'David Wilson', avatar: null, department: 'Product' },
      to: { name: 'Emily Davis', avatar: null, department: 'Design' },
      type: 'manager_recognition',
      category: 'innovation',
      message: 'Outstanding work on the new user interface design. The user feedback has been exceptional!',
      badges: ['Innovator', 'User Champion'],
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      likes: 18,
      comments: 7
    },
    {
      id: '3',
      from: { name: 'Lisa Anderson', avatar: null, department: 'HR' },
      to: { name: 'John Smith', avatar: null, department: 'Engineering' },
      type: 'peer_recognition',
      category: 'mentorship',
      message: 'Thank you for mentoring the new team members. Your guidance has been invaluable!',
      badges: ['Mentor', 'Knowledge Sharer'],
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      likes: 15,
      comments: 5
    }
  ];

  // Filter by user's department if not admin/manager
  let filteredRecognitions = recognitions;
  if (req.user.role !== 'admin' && req.user.role !== 'manager') {
    filteredRecognitions = recognitions.filter(rec => 
      rec.from.department === req.user.department || 
      rec.to.department === req.user.department
    );
  }

  const startIndex = (page - 1) * limit;
  const paginatedRecognitions = filteredRecognitions.slice(startIndex, startIndex + limit);

  res.json({
    success: true,
    data: {
      recognitions: paginatedRecognitions,
      pagination: {
        page,
        limit,
        total: filteredRecognitions.length,
        pages: Math.ceil(filteredRecognitions.length / limit)
      }
    }
  });
});

// @desc    Create recognition
// @route   POST /api/collaboration/recognitions
// @access  Private
export const createRecognition = asyncHandler(async (req, res) => {
  const { recipientId, category, message, badges } = req.body;

  if (!recipientId || !category || !message) {
    res.status(400);
    throw new Error('Recipient, category, and message are required');
  }

  // Verify recipient exists
  const recipient = await User.findById(recipientId);
  if (!recipient) {
    res.status(404);
    throw new Error('Recipient not found');
  }

  // In a real application, you would save this to a Recognition model
  const recognition = {
    id: Date.now().toString(),
    from: {
      id: req.user._id,
      name: req.user.fullName,
      avatar: req.user.avatar,
      department: req.user.department
    },
    to: {
      id: recipient._id,
      name: recipient.fullName,
      avatar: recipient.avatar,
      department: recipient.department
    },
    type: req.user.role === 'manager' ? 'manager_recognition' : 'peer_recognition',
    category,
    message,
    badges: badges || [],
    createdAt: new Date(),
    likes: 0,
    comments: 0
  };

  res.status(201).json({
    success: true,
    message: 'Recognition created successfully',
    data: recognition
  });
});

// @desc    Get collaboration insights
// @route   GET /api/collaboration/insights
// @access  Private
export const getCollaborationInsights = asyncHandler(async (req, res) => {
  // Get team collaboration metrics
  const teamSize = await User.countDocuments({ 
    department: req.user.department, 
    isActive: true 
  });

  // Mock collaboration insights (in real app, calculate from actual data)
  const insights = {
    teamDynamics: {
      collaborationScore: 78,
      communicationFrequency: 'High',
      crossFunctionalProjects: 5,
      knowledgeSharingIndex: 82
    },
    recognitionMetrics: {
      totalRecognitions: 24,
      peerRecognitions: 18,
      managerRecognitions: 6,
      topCategories: ['teamwork', 'innovation', 'problem-solving']
    },
    networkAnalysis: {
      connectionDensity: 0.65,
      centralNodes: ['Sarah Johnson', 'Mike Chen', 'Emily Davis'],
      isolatedMembers: 0,
      departmentBridges: 3
    },
    trends: {
      collaborationTrend: '+12%',
      recognitionTrend: '+8%',
      knowledgeSharingTrend: '+15%',
      period: 'Last 30 days'
    }
  };

  res.json({
    success: true,
    data: insights
  });
});

// @desc    Get team projects
// @route   GET /api/collaboration/projects
// @access  Private
export const getTeamProjects = asyncHandler(async (req, res) => {
  // Mock project data (in real app, from Project model)
  const projects = [
    {
      id: '1',
      name: 'API Integration Enhancement',
      description: 'Improving the performance and reliability of our core API integrations',
      status: 'in_progress',
      priority: 'high',
      startDate: new Date('2024-01-15'),
      endDate: new Date('2024-02-28'),
      progress: 65,
      team: [
        { id: '1', name: 'Sarah Johnson', role: 'Lead Developer', avatar: null },
        { id: '2', name: 'Mike Chen', role: 'Backend Developer', avatar: null },
        { id: '3', name: 'Emily Davis', role: 'QA Engineer', avatar: null }
      ],
      milestones: [
        { name: 'Requirements Analysis', completed: true, date: '2024-01-20' },
        { name: 'Core Development', completed: true, date: '2024-02-05' },
        { name: 'Testing Phase', completed: false, date: '2024-02-15' },
        { name: 'Deployment', completed: false, date: '2024-02-25' }
      ]
    },
    {
      id: '2',
      name: 'User Experience Redesign',
      description: 'Complete overhaul of the user interface for better user experience',
      status: 'planning',
      priority: 'medium',
      startDate: new Date('2024-02-01'),
      endDate: new Date('2024-04-15'),
      progress: 25,
      team: [
        { id: '4', name: 'David Wilson', role: 'Product Manager', avatar: null },
        { id: '5', name: 'Lisa Anderson', role: 'UX Designer', avatar: null },
        { id: '6', name: 'John Smith', role: 'Frontend Developer', avatar: null }
      ],
      milestones: [
        { name: 'User Research', completed: true, date: '2024-02-10' },
        { name: 'Wireframing', completed: false, date: '2024-02-25' },
        { name: 'Prototyping', completed: false, date: '2024-03-15' },
        { name: 'Implementation', completed: false, date: '2024-04-10' }
      ]
    }
  ];

  res.json({
    success: true,
    data: projects
  });
});

// @desc    Create team project
// @route   POST /api/collaboration/projects
// @access  Private (Manager/Admin)
export const createTeamProject = asyncHandler(async (req, res) => {
  const { name, description, startDate, endDate, teamMembers, priority = 'medium' } = req.body;

  if (!name || !description || !startDate || !endDate) {
    res.status(400);
    throw new Error('Name, description, start date, and end date are required');
  }

  // In a real application, you would save this to a Project model
  const project = {
    id: Date.now().toString(),
    name,
    description,
    status: 'planning',
    priority,
    startDate: new Date(startDate),
    endDate: new Date(endDate),
    progress: 0,
    team: teamMembers || [],
    milestones: [],
    createdBy: req.user._id,
    createdAt: new Date()
  };

  res.status(201).json({
    success: true,
    message: 'Project created successfully',
    data: project
  });
});

// @desc    Update team project
// @route   PUT /api/collaboration/projects/:id
// @access  Private
export const updateTeamProject = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  // In a real application, you would update the Project model
  const updatedProject = {
    id,
    ...updates,
    updatedBy: req.user._id,
    updatedAt: new Date()
  };

  res.json({
    success: true,
    message: 'Project updated successfully',
    data: updatedProject
  });
});

// @desc    Get knowledge sharing posts
// @route   GET /api/collaboration/knowledge
// @access  Private
export const getKnowledgeSharing = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const category = req.query.category;

  // Mock knowledge sharing data
  const knowledgePosts = [
    {
      id: '1',
      title: 'Best Practices for API Error Handling',
      content: 'Here are some proven strategies for handling API errors gracefully...',
      category: 'development',
      author: { name: 'Sarah Johnson', department: 'Engineering', avatar: null },
      tags: ['api', 'error-handling', 'best-practices'],
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      likes: 15,
      comments: 8,
      views: 45
    },
    {
      id: '2',
      title: 'Effective User Research Techniques',
      content: 'Learn how to conduct user research that provides actionable insights...',
      category: 'design',
      author: { name: 'Emily Davis', department: 'Design', avatar: null },
      tags: ['user-research', 'ux', 'methodology'],
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      likes: 22,
      comments: 12,
      views: 67
    },
    {
      id: '3',
      title: 'Project Management Tips for Remote Teams',
      content: 'Managing remote teams requires different strategies and tools...',
      category: 'management',
      author: { name: 'David Wilson', department: 'Product', avatar: null },
      tags: ['project-management', 'remote-work', 'leadership'],
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      likes: 18,
      comments: 6,
      views: 52
    }
  ];

  let filteredPosts = knowledgePosts;
  if (category) {
    filteredPosts = knowledgePosts.filter(post => post.category === category);
  }

  const startIndex = (page - 1) * limit;
  const paginatedPosts = filteredPosts.slice(startIndex, startIndex + limit);

  res.json({
    success: true,
    data: {
      posts: paginatedPosts,
      pagination: {
        page,
        limit,
        total: filteredPosts.length,
        pages: Math.ceil(filteredPosts.length / limit)
      }
    }
  });
});

// @desc    Create knowledge sharing post
// @route   POST /api/collaboration/knowledge
// @access  Private
export const createKnowledgePost = asyncHandler(async (req, res) => {
  const { title, content, category, tags } = req.body;

  if (!title || !content || !category) {
    res.status(400);
    throw new Error('Title, content, and category are required');
  }

  // In a real application, you would save this to a KnowledgePost model
  const knowledgePost = {
    id: Date.now().toString(),
    title,
    content,
    category,
    author: {
      id: req.user._id,
      name: req.user.fullName,
      department: req.user.department,
      avatar: req.user.avatar
    },
    tags: tags || [],
    createdAt: new Date(),
    likes: 0,
    comments: 0,
    views: 0
  };

  res.status(201).json({
    success: true,
    message: 'Knowledge post created successfully',
    data: knowledgePost
  });
});

// @desc    Get mentorship programs
// @route   GET /api/collaboration/mentorship
// @access  Private
export const getMentorshipPrograms = asyncHandler(async (req, res) => {
  // Mock mentorship data
  const mentorshipPrograms = [
    {
      id: '1',
      name: 'Technical Leadership Program',
      description: 'Develop technical leadership skills and mentor junior developers',
      type: 'technical',
      duration: '6 months',
      status: 'active',
      mentor: { name: 'Sarah Johnson', department: 'Engineering', experience: '8 years' },
      mentees: [
        { name: 'Alex Chen', department: 'Engineering', level: 'Junior' },
        { name: 'Maria Garcia', department: 'Engineering', level: 'Mid-level' }
      ],
      goals: [
        'Code review best practices',
        'Architecture design principles',
        'Team leadership skills'
      ],
      nextSession: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
    },
    {
      id: '2',
      name: 'Product Management Mentorship',
      description: 'Learn product strategy and user-centered design thinking',
      type: 'product',
      duration: '4 months',
      status: 'active',
      mentor: { name: 'David Wilson', department: 'Product', experience: '6 years' },
      mentees: [
        { name: 'Jennifer Lee', department: 'Product', level: 'Associate' }
      ],
      goals: [
        'User story writing',
        'Market research techniques',
        'Stakeholder management'
      ],
      nextSession: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
    }
  ];

  // Filter based on user's involvement
  const userPrograms = mentorshipPrograms.filter(program => 
    program.mentor.name.includes(req.user.firstName) ||
    program.mentees.some(mentee => mentee.name.includes(req.user.firstName))
  );

  res.json({
    success: true,
    data: {
      programs: userPrograms.length > 0 ? userPrograms : mentorshipPrograms,
      availablePrograms: mentorshipPrograms.filter(p => p.status === 'active'),
      userRole: req.user.role
    }
  });
});