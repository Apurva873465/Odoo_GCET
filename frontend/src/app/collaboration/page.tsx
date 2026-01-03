'use client'

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Network, 
  Users, 
  MessageCircle, 
  Share2, 
  Award,
  TrendingUp,
  Clock,
  Star,
  GitBranch,
  Zap,
  Heart,
  Target,
  Loader2
} from 'lucide-react';

import AtmosphericBackground from '@/components/AtmosphericBackground';
import ParticleBackground from '@/components/ParticleBackground';
import FloatingElements from '@/components/FloatingElements';
import Navigation from '@/components/Navigation';
import DashboardCard from '@/components/DashboardCard';
import ProtectedRoute from '@/components/ProtectedRoute';
import { employeeAPI } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

interface Team {
  id: number;
  name: string;
  members: string[];
  activity: string;
  connections: number;
  projects: number;
  efficiency: number;
}

interface Recognition {
  id: number;
  from: string;
  to: string;
  type: string;
  message: string;
  time: string;
  icon: any;
}

export default function CollaborationPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [teams, setTeams] = useState<Team[]>([]);
  const [recognitions, setRecognitions] = useState<Recognition[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);

  useEffect(() => {
    fetchCollaborationData();
  }, []);

  const fetchCollaborationData = async () => {
    try {
      // Fetch employees to generate team data
      const employeesResponse = await employeeAPI.getAll({ limit: 50 });
      
      if (employeesResponse.data.success) {
        const employeeData = employeesResponse.data.data.employees;
        setEmployees(employeeData);
        
        // Generate teams based on departments
        const generatedTeams = generateTeams(employeeData);
        setTeams(generatedTeams);
        
        // Generate recognitions
        const generatedRecognitions = generateRecognitions(employeeData);
        setRecognitions(generatedRecognitions);
      }
    } catch (error) {
      console.error('Failed to fetch collaboration data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateTeams = (employees: any[]): Team[] => {
    const departments = employees.reduce((acc: any, emp) => {
      const dept = emp.user.department;
      if (!acc[dept]) acc[dept] = [];
      acc[dept].push(`${emp.user.firstName} ${emp.user.lastName}`);
      return acc;
    }, {});

    return Object.entries(departments).map(([dept, members]: [string, any], index) => ({
      id: index + 1,
      name: `${dept} Team`,
      members: members.slice(0, 5), // Limit to 5 members for display
      activity: Math.random() > 0.5 ? 'High' : 'Medium',
      connections: Math.floor(Math.random() * 30) + 15,
      projects: Math.floor(Math.random() * 5) + 2,
      efficiency: Math.floor(Math.random() * 20) + 80
    }));
  };

  const generateRecognitions = (employees: any[]): Recognition[] => {
    const recognitionTypes = [
      { type: 'Code Review Excellence', icon: Award },
      { type: 'Team Collaboration', icon: Heart },
      { type: 'Innovation', icon: Zap },
      { type: 'Problem Solving', icon: Target },
      { type: 'Knowledge Sharing', icon: Share2 }
    ];

    const timeOptions = ['2 hours ago', '5 hours ago', '1 day ago', '2 days ago', '3 days ago'];
    
    return recognitionTypes.map((recType, index) => {
      const fromEmployee = employees[Math.floor(Math.random() * employees.length)];
      const toEmployee = employees[Math.floor(Math.random() * employees.length)];
      
      return {
        id: index + 1,
        from: `${fromEmployee?.user.firstName} ${fromEmployee?.user.lastName}`,
        to: `${toEmployee?.user.firstName} ${toEmployee?.user.lastName}`,
        type: recType.type,
        message: getRecognitionMessage(recType.type),
        time: timeOptions[Math.floor(Math.random() * timeOptions.length)],
        icon: recType.icon
      };
    });
  };

  const getRecognitionMessage = (type: string): string => {
    const messages: Record<string, string> = {
      'Code Review Excellence': 'Outstanding attention to detail in the recent code review.',
      'Team Collaboration': 'Amazing cross-functional work on the new feature.',
      'Innovation': 'Brilliant solution for the performance optimization challenge!',
      'Problem Solving': 'Quick thinking resolved a critical production issue.',
      'Knowledge Sharing': 'Great presentation on best practices to the team.'
    };
    return messages[type] || 'Great work on the recent project!';
  };

  const handleGiveRecognition = () => {
    alert('Recognition system coming soon! You will be able to give recognition to team members.');
  };

  // Calculate metrics
  const totalCollaborators = employees.length;
  const totalInteractions = Math.floor(totalCollaborators * 5.2); // Simulated
  const knowledgeShares = Math.floor(totalCollaborators * 0.36); // Simulated
  const totalRecognitions = recognitions.length * 31; // Simulated monthly total

  return (
    <ProtectedRoute>
      <div className="min-h-screen relative overflow-hidden">
        <AtmosphericBackground />
        <ParticleBackground />
        <FloatingElements />
        <Navigation />
        
        {/* Main Content */}
        <main className="relative z-10 ml-24 p-8">
          {/* Header */}
          <motion.div 
            className="mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <Network className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-display font-bold bg-gradient-to-r from-primary-300 to-cyber-300 bg-clip-text text-transparent">
                  Collaboration Hub
                </h1>
                <p className="text-neural-400 font-medium">Team dynamics and workplace culture insights</p>
              </div>
            </div>
          </motion.div>

          {/* Collaboration Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <motion.div 
              className="bg-slate-800/30 backdrop-blur-md border border-indigo-500/20 rounded-xl p-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
            >
              <div className="flex items-center justify-between mb-4">
                <Users className="w-8 h-8 text-indigo-400" />
                <div className="text-right">
                  <p className="text-2xl font-bold text-indigo-300">
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : totalCollaborators}
                  </p>
                  <p className="text-sm text-slate-400">Active Collaborators</p>
                </div>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <motion.div 
                  className="bg-gradient-to-r from-indigo-500 to-indigo-300 h-2 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: '92%' }}
                  transition={{ delay: 0.5, duration: 1 }}
                />
              </div>
              <p className="text-xs text-green-400 mt-2">+8% this week</p>
            </motion.div>

            <motion.div 
              className="bg-slate-800/30 backdrop-blur-md border border-cyan-500/20 rounded-xl p-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center justify-between mb-4">
                <MessageCircle className="w-8 h-8 text-cyan-400" />
                <div className="text-right">
                  <p className="text-2xl font-bold text-cyan-300">
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : totalInteractions.toLocaleString()}
                  </p>
                  <p className="text-sm text-slate-400">Team Interactions</p>
                </div>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <motion.div 
                  className="bg-gradient-to-r from-cyan-500 to-cyan-300 h-2 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: '78%' }}
                  transition={{ delay: 0.6, duration: 1 }}
                />
              </div>
              <p className="text-xs text-green-400 mt-2">+15% vs last month</p>
            </motion.div>

            <motion.div 
              className="bg-slate-800/30 backdrop-blur-md border border-orange-500/20 rounded-xl p-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center justify-between mb-4">
                <Share2 className="w-8 h-8 text-orange-400" />
                <div className="text-right">
                  <p className="text-2xl font-bold text-orange-300">
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : knowledgeShares}
                  </p>
                  <p className="text-sm text-slate-400">Knowledge Shares</p>
                </div>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <motion.div 
                  className="bg-gradient-to-r from-orange-500 to-orange-300 h-2 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: '85%' }}
                  transition={{ delay: 0.7, duration: 1 }}
                />
              </div>
              <p className="text-xs text-green-400 mt-2">+22% this quarter</p>
            </motion.div>

            <motion.div 
              className="bg-slate-800/30 backdrop-blur-md border border-green-500/20 rounded-xl p-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
            >
              <div className="flex items-center justify-between mb-4">
                <Award className="w-8 h-8 text-green-400" />
                <div className="text-right">
                  <p className="text-2xl font-bold text-green-300">
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : totalRecognitions}
                  </p>
                  <p className="text-sm text-slate-400">Recognitions</p>
                </div>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <motion.div 
                  className="bg-gradient-to-r from-green-500 to-green-300 h-2 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: '94%' }}
                  transition={{ delay: 0.8, duration: 1 }}
                />
              </div>
              <p className="text-xs text-green-400 mt-2">+31% appreciation</p>
            </motion.div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            
            {/* Team Collaboration Networks */}
            <DashboardCard title="Team Collaboration Networks" delay={0.5}>
              <div className="space-y-4">
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
                    <span className="ml-2 text-slate-400">Loading teams...</span>
                  </div>
                ) : (
                  teams.slice(0, 3).map((team, index) => (
                    <motion.div
                      key={team.id}
                      className="p-4 bg-slate-700/30 rounded-lg border border-slate-600/20 hover:border-indigo-500/30 transition-all duration-300"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.7 + index * 0.1 }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold text-slate-200">{team.name}</h4>
                        <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                          team.activity === 'High' 
                            ? 'bg-green-500/20 text-green-400' 
                            : 'bg-yellow-500/20 text-yellow-400'
                        }`}>
                          {team.activity} Activity
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4 mb-3">
                        <div className="flex -space-x-2">
                          {team.members.slice(0, 3).map((member, idx) => (
                            <div 
                              key={idx}
                              className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-cyan-500 rounded-full flex items-center justify-center text-white text-xs font-semibold border-2 border-slate-800"
                            >
                              {member.split(' ').map(n => n[0]).join('')}
                            </div>
                          ))}
                        </div>
                        <span className="text-sm text-slate-400">
                          {team.members.length > 3 ? `+${team.members.length - 3} others` : `${team.members.length} members`}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                          <p className="text-lg font-bold text-indigo-300">{team.connections}</p>
                          <p className="text-xs text-slate-400">Connections</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold text-cyan-300">{team.projects}</p>
                          <p className="text-xs text-slate-400">Projects</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold text-green-300">{team.efficiency}%</p>
                          <p className="text-xs text-slate-400">Efficiency</p>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </DashboardCard>

            {/* Recognition & Appreciation */}
            <DashboardCard title="Recognition & Appreciation" delay={0.6}>
              <div className="space-y-4">
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
                    <span className="ml-2 text-slate-400">Loading recognitions...</span>
                  </div>
                ) : (
                  recognitions.slice(0, 3).map((recognition, index) => (
                    <motion.div
                      key={recognition.id}
                      className="p-4 bg-slate-700/30 rounded-lg border border-slate-600/20"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.8 + index * 0.1 }}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-orange-500/20 to-pink-500/20 rounded-lg flex items-center justify-center">
                          <recognition.icon className="w-5 h-5 text-orange-400" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold text-slate-200">{recognition.type}</h4>
                            <span className="text-xs text-slate-400">{recognition.time}</span>
                          </div>
                          <p className="text-sm text-slate-300 mb-2">{recognition.message}</p>
                          <div className="flex items-center space-x-2 text-xs text-slate-400">
                            <span>From: <span className="text-indigo-400">{recognition.from}</span></span>
                            <span>•</span>
                            <span>To: <span className="text-cyan-400">{recognition.to}</span></span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
                
                <motion.button
                  className="w-full p-3 bg-gradient-to-r from-indigo-600/20 to-cyan-600/20 border border-indigo-500/30 rounded-lg text-indigo-300 hover:bg-indigo-600/30 transition-all duration-200 flex items-center justify-center space-x-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.2 }}
                  onClick={handleGiveRecognition}
                >
                  <Star className="w-4 h-4" />
                  <span>Give Recognition</span>
                </motion.button>
              </div>
            </DashboardCard>
          </div>

          {/* Collaboration Insights */}
          <DashboardCard title="AI Collaboration Insights" delay={0.7}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-4 bg-gradient-to-br from-indigo-500/10 to-cyan-500/10 rounded-lg border border-indigo-500/20">
                <div className="flex items-center space-x-3 mb-3">
                  <GitBranch className="w-6 h-6 text-indigo-400" />
                  <h4 className="font-semibold text-indigo-300">Cross-Team Synergy</h4>
                </div>
                <p className="text-sm text-slate-300 mb-3">
                  {user?.department || 'Engineering'} and other teams showing 40% increase in collaboration efficiency. 
                  Recommend continuing joint sprint planning sessions.
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Confidence: 94%</span>
                  <button 
                    className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs rounded-lg transition-colors"
                    onClick={() => alert('Viewing detailed collaboration metrics...')}
                  >
                    View Details
                  </button>
                </div>
              </div>

              <div className="p-4 bg-gradient-to-br from-cyan-500/10 to-orange-500/10 rounded-lg border border-cyan-500/20">
                <div className="flex items-center space-x-3 mb-3">
                  <Target className="w-6 h-6 text-cyan-400" />
                  <h4 className="font-semibold text-cyan-300">Knowledge Sharing</h4>
                </div>
                <p className="text-sm text-slate-300 mb-3">
                  Your team's documentation practices are being adopted company-wide. 
                  Consider formal knowledge sharing program.
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Impact: High</span>
                  <button 
                    className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-white text-xs rounded-lg transition-colors"
                    onClick={() => alert('Implementing knowledge sharing program...')}
                  >
                    Implement
                  </button>
                </div>
              </div>

              <div className="p-4 bg-gradient-to-br from-orange-500/10 to-pink-500/10 rounded-lg border border-orange-500/20">
                <div className="flex items-center space-x-3 mb-3">
                  <TrendingUp className="w-6 h-6 text-orange-400" />
                  <h4 className="font-semibold text-orange-300">Team Velocity</h4>
                </div>
                <p className="text-sm text-slate-300 mb-3">
                  Your team velocity increased 25% after implementing daily standups. 
                  Suggest rolling out to other teams.
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">ROI: +25%</span>
                  <button 
                    className="px-3 py-1 bg-orange-600 hover:bg-orange-500 text-white text-xs rounded-lg transition-colors"
                    onClick={() => alert('Scaling up team practices...')}
                  >
                    Scale Up
                  </button>
                </div>
              </div>
            </div>
          </DashboardCard>
        </main>
      </div>
    </ProtectedRoute>
  );
}