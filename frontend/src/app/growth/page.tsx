'use client'

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  GraduationCap, 
  Target, 
  TrendingUp, 
  Award,
  BookOpen,
  Users,
  Clock,
  Star,
  ArrowRight,
  Play,
  CheckCircle,
  Loader2
} from 'lucide-react';

import AtmosphericBackground from '@/components/AtmosphericBackground';
import ParticleBackground from '@/components/ParticleBackground';
import Navigation from '@/components/Navigation';
import DashboardCard from '@/components/DashboardCard';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';

interface Skill {
  name: string;
  level: number;
  target: number;
  category: string;
}

interface LearningPath {
  id: number;
  title: string;
  description: string;
  progress: number;
  duration: string;
  modules: number;
  completed: number;
  category: string;
}

interface Achievement {
  title: string;
  desc: string;
  icon: string;
  earned: boolean;
}

export default function GrowthPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [learningPaths, setLearningPaths] = useState<LearningPath[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  useEffect(() => {
    // Simulate API calls with user-specific data
    setTimeout(() => {
      // Generate skills based on user's department/position
      const userSkills = generateUserSkills(user?.department || 'Engineering');
      setSkills(userSkills);
      
      // Generate learning paths
      const paths = generateLearningPaths(user?.department || 'Engineering');
      setLearningPaths(paths);
      
      // Generate achievements
      const userAchievements = generateAchievements();
      setAchievements(userAchievements);
      
      setLoading(false);
    }, 1000);
  }, [user]);

  const generateUserSkills = (department: string): Skill[] => {
    const baseSkills = [
      { name: 'Communication', level: 85, target: 95, category: 'Soft Skills' },
      { name: 'Problem Solving', level: 78, target: 90, category: 'Soft Skills' },
      { name: 'Team Leadership', level: 65, target: 85, category: 'Leadership' },
      { name: 'Time Management', level: 82, target: 90, category: 'Soft Skills' },
    ];

    const departmentSkills: Record<string, Skill[]> = {
      Engineering: [
        { name: 'React Development', level: 85, target: 95, category: 'Technical' },
        { name: 'System Design', level: 70, target: 85, category: 'Technical' },
        { name: 'API Development', level: 88, target: 95, category: 'Technical' },
      ],
      Product: [
        { name: 'Product Strategy', level: 80, target: 90, category: 'Technical' },
        { name: 'Market Analysis', level: 75, target: 85, category: 'Technical' },
        { name: 'User Research', level: 70, target: 80, category: 'Technical' },
      ],
      Design: [
        { name: 'UI/UX Design', level: 90, target: 95, category: 'Technical' },
        { name: 'Prototyping', level: 85, target: 90, category: 'Technical' },
        { name: 'Design Systems', level: 75, target: 85, category: 'Technical' },
      ],
      Analytics: [
        { name: 'Data Analysis', level: 88, target: 95, category: 'Technical' },
        { name: 'Machine Learning', level: 70, target: 85, category: 'Technical' },
        { name: 'Statistical Modeling', level: 82, target: 90, category: 'Technical' },
      ]
    };

    return [...baseSkills, ...(departmentSkills[department] || departmentSkills.Engineering)];
  };

  const generateLearningPaths = (department: string): LearningPath[] => {
    const basePaths = [
      {
        id: 1,
        title: 'Leadership Fundamentals',
        description: 'Essential leadership and management skills',
        progress: 40,
        duration: '2 months',
        modules: 6,
        completed: 2,
        category: 'Leadership'
      },
      {
        id: 2,
        title: 'Communication Excellence',
        description: 'Advanced communication and presentation skills',
        progress: 60,
        duration: '1 month',
        modules: 4,
        completed: 2,
        category: 'Soft Skills'
      }
    ];

    const departmentPaths: Record<string, LearningPath[]> = {
      Engineering: [
        {
          id: 3,
          title: 'Senior Developer Track',
          description: 'Advanced technical skills for senior roles',
          progress: 65,
          duration: '3 months',
          modules: 8,
          completed: 5,
          category: 'Technical'
        },
        {
          id: 4,
          title: 'System Architecture',
          description: 'Design scalable and maintainable systems',
          progress: 25,
          duration: '4 months',
          modules: 10,
          completed: 2,
          category: 'Technical'
        }
      ],
      Product: [
        {
          id: 3,
          title: 'Product Management Mastery',
          description: 'Strategic product development and management',
          progress: 55,
          duration: '3 months',
          modules: 7,
          completed: 4,
          category: 'Technical'
        }
      ],
      Design: [
        {
          id: 3,
          title: 'Advanced UX Design',
          description: 'User-centered design methodologies',
          progress: 70,
          duration: '2 months',
          modules: 6,
          completed: 4,
          category: 'Technical'
        }
      ],
      Analytics: [
        {
          id: 3,
          title: 'AI & Machine Learning',
          description: 'Introduction to AI and ML concepts',
          progress: 30,
          duration: '4 months',
          modules: 12,
          completed: 3,
          category: 'Technical'
        }
      ]
    };

    return [...basePaths, ...(departmentPaths[department] || departmentPaths.Engineering)];
  };

  const generateAchievements = (): Achievement[] => {
    return [
      { title: 'Team Player', desc: 'Collaborated on 5+ projects', icon: '🤝', earned: true },
      { title: 'Quick Learner', desc: 'Completed 3 courses this month', icon: '🚀', earned: true },
      { title: 'Innovation Leader', desc: 'Proposed 2 implemented features', icon: '💡', earned: true },
      { title: 'Mentor', desc: 'Mentored 2 junior team members', icon: '👨‍🏫', earned: false },
      { title: 'Problem Solver', desc: 'Resolved 10+ critical issues', icon: '🔧', earned: true },
      { title: 'Knowledge Sharer', desc: 'Led 3 knowledge sharing sessions', icon: '📚', earned: false },
    ];
  };

  const skillsCompleted = skills.filter(skill => skill.level >= skill.target).length;
  const totalLearningHours = learningPaths.reduce((acc, path) => acc + (path.completed * 8), 0);
  const earnedAchievements = achievements.filter(a => a.earned).length;
  const growthScore = Math.round((skillsCompleted / skills.length) * 100) || 85;

  return (
    <ProtectedRoute>
      <div className="min-h-screen relative overflow-hidden">
        <AtmosphericBackground />
        <ParticleBackground />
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
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-cyan-500 rounded-xl flex items-center justify-center">
                  <GraduationCap className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-display font-bold bg-gradient-to-r from-primary-300 to-cyber-300 bg-clip-text text-transparent">
                    Growth & Learning
                  </h1>
                  <p className="text-neural-400 font-medium">Accelerate your career development</p>
                </div>
              </div>
              
              <motion.button 
                className="px-6 py-3 bg-primary-600 hover:bg-primary-500 text-white rounded-xl font-medium transition-colors duration-200 flex items-center space-x-2"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => alert('Browse courses functionality coming soon!')}
              >
                <BookOpen className="w-4 h-4" />
                <span>Browse Courses</span>
              </motion.button>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <motion.div 
              className="bg-slate-800/30 backdrop-blur-md border border-indigo-500/20 rounded-xl p-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Skills Mastered</p>
                  <p className="text-2xl font-bold text-indigo-300">
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : skillsCompleted}
                  </p>
                </div>
                <Target className="w-8 h-8 text-indigo-400" />
              </div>
            </motion.div>

            <motion.div 
              className="bg-slate-800/30 backdrop-blur-md border border-cyan-500/20 rounded-xl p-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Learning Hours</p>
                  <p className="text-2xl font-bold text-cyan-300">
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : `${totalLearningHours}h`}
                  </p>
                </div>
                <Clock className="w-8 h-8 text-cyan-400" />
              </div>
            </motion.div>

            <motion.div 
              className="bg-slate-800/30 backdrop-blur-md border border-orange-500/20 rounded-xl p-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Achievements</p>
                  <p className="text-2xl font-bold text-orange-300">
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : earnedAchievements}
                  </p>
                </div>
                <Award className="w-8 h-8 text-orange-400" />
              </div>
            </motion.div>

            <motion.div 
              className="bg-slate-800/30 backdrop-blur-md border border-green-500/20 rounded-xl p-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Growth Score</p>
                  <p className="text-2xl font-bold text-green-300">
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : growthScore}
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-400" />
              </div>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Skills Assessment */}
            <DashboardCard title="Skills Assessment" delay={0.5}>
              <div className="space-y-4">
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
                    <span className="ml-2 text-slate-400">Loading skills...</span>
                  </div>
                ) : (
                  skills.map((skill, index) => (
                    <motion.div
                      key={index}
                      className="p-4 bg-slate-700/30 rounded-lg"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + index * 0.1 }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h4 className="font-semibold text-slate-200">{skill.name}</h4>
                          <p className="text-xs text-slate-400">{skill.category}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-slate-200">{skill.level}%</p>
                          <p className="text-xs text-slate-400">Target: {skill.target}%</p>
                        </div>
                      </div>
                      
                      <div className="relative">
                        <div className="w-full bg-slate-600 rounded-full h-2">
                          <motion.div 
                            className="bg-gradient-to-r from-indigo-500 to-cyan-500 h-2 rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${skill.level}%` }}
                            transition={{ delay: 0.8 + index * 0.1, duration: 1 }}
                          />
                        </div>
                        <div 
                          className="absolute top-0 h-2 w-1 bg-orange-400 rounded-full"
                          style={{ left: `${skill.target}%` }}
                        />
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </DashboardCard>

            {/* Achievements */}
            <DashboardCard title="Achievements & Badges" delay={0.6}>
              <div className="grid grid-cols-2 gap-4">
                {loading ? (
                  <div className="col-span-2 flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
                    <span className="ml-2 text-slate-400">Loading achievements...</span>
                  </div>
                ) : (
                  achievements.map((achievement, index) => (
                    <motion.div
                      key={index}
                      className={`p-4 rounded-lg border ${
                        achievement.earned 
                          ? 'bg-gradient-to-br from-indigo-500/10 to-cyan-500/10 border-indigo-500/20' 
                          : 'bg-slate-700/30 border-slate-600/30'
                      }`}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.7 + index * 0.1 }}
                    >
                      <div className="text-center">
                        <div className="text-2xl mb-2">{achievement.icon}</div>
                        <h4 className={`font-semibold text-sm mb-1 ${
                          achievement.earned ? 'text-indigo-300' : 'text-slate-400'
                        }`}>
                          {achievement.title}
                        </h4>
                        <p className="text-xs text-slate-400">{achievement.desc}</p>
                        {achievement.earned && (
                          <CheckCircle className="w-4 h-4 text-green-400 mx-auto mt-2" />
                        )}
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </DashboardCard>
          </div>

          {/* Learning Paths */}
          <DashboardCard title="Active Learning Paths" delay={0.8}>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
                <span className="ml-2 text-slate-400">Loading learning paths...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {learningPaths.map((path, index) => (
                  <motion.div
                    key={path.id}
                    className="p-6 bg-slate-700/30 rounded-xl border border-slate-600/30 hover:border-indigo-500/30 transition-colors group"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.9 + index * 0.1 }}
                    whileHover={{ y: -5 }}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="font-semibold text-slate-100 mb-2">{path.title}</h3>
                        <p className="text-sm text-slate-400 mb-3">{path.description}</p>
                        
                        <div className="flex items-center space-x-4 text-xs text-slate-400 mb-4">
                          <span className="flex items-center space-x-1">
                            <Clock className="w-3 h-3" />
                            <span>{path.duration}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <BookOpen className="w-3 h-3" />
                            <span>{path.completed}/{path.modules} modules</span>
                          </span>
                        </div>
                      </div>
                      
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                        path.category === 'Technical' ? 'bg-indigo-500/20 text-indigo-300' :
                        path.category === 'Leadership' ? 'bg-orange-500/20 text-orange-300' :
                        'bg-cyan-500/20 text-cyan-300'
                      }`}>
                        {path.category}
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-slate-400">Progress</span>
                        <span className="text-sm font-semibold text-slate-200">{path.progress}%</span>
                      </div>
                      <div className="w-full bg-slate-600 rounded-full h-2">
                        <motion.div 
                          className="bg-gradient-to-r from-indigo-500 to-cyan-500 h-2 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${path.progress}%` }}
                          transition={{ delay: 1.2 + index * 0.1, duration: 1 }}
                        />
                      </div>
                    </div>
                    
                    <button 
                      className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 rounded-lg transition-colors group-hover:bg-indigo-600 group-hover:text-white"
                      onClick={() => alert(`Continue learning: ${path.title}`)}
                    >
                      <Play className="w-4 h-4" />
                      <span>Continue Learning</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </DashboardCard>

          {/* Recommendations */}
          <motion.div 
            className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0 }}
          >
            <DashboardCard title="AI Recommendations" delay={1.1}>
              <div className="space-y-4">
                <div className="p-4 bg-gradient-to-r from-indigo-500/10 to-cyan-500/10 rounded-lg border border-indigo-500/20">
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-indigo-500/20 rounded-lg flex items-center justify-center">
                      <Target className="w-4 h-4 text-indigo-400" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-indigo-300 mb-1">
                        Focus on {user?.department === 'Engineering' ? 'System Design' : 'Leadership Skills'}
                      </h4>
                      <p className="text-sm text-slate-300 mb-2">
                        Based on your {user?.position || 'role'}, developing these skills will boost your career progression by 40%.
                      </p>
                      <button 
                        className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                        onClick={() => alert('Starting recommended learning path...')}
                      >
                        Start Learning →
                      </button>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 bg-gradient-to-r from-orange-500/10 to-cyan-500/10 rounded-lg border border-orange-500/20">
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center">
                      <Users className="w-4 h-4 text-orange-400" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-orange-300 mb-1">Mentorship Opportunity</h4>
                      <p className="text-sm text-slate-300 mb-2">
                        Your collaboration scores suggest you're ready to mentor junior team members.
                      </p>
                      <button 
                        className="text-xs text-orange-400 hover:text-orange-300 transition-colors"
                        onClick={() => alert('Exploring mentorship opportunities...')}
                      >
                        Explore Options →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </DashboardCard>

            <DashboardCard title="Upcoming Milestones" delay={1.2}>
              <div className="space-y-4">
                <div className="flex items-center space-x-4 p-3 bg-slate-700/30 rounded-lg">
                  <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-cyan-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                    Q1
                  </div>
                  <div>
                    <p className="font-semibold text-slate-200">
                      {user?.department === 'Engineering' ? 'Senior Developer Review' : 'Performance Review'}
                    </p>
                    <p className="text-sm text-slate-400">Complete 2 more learning paths</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4 p-3 bg-slate-700/30 rounded-lg">
                  <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                    Q2
                  </div>
                  <div>
                    <p className="font-semibold text-slate-200">Leadership Opportunity</p>
                    <p className="text-sm text-slate-400">Leadership certification required</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4 p-3 bg-slate-700/30 rounded-lg">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-cyan-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                    Q3
                  </div>
                  <div>
                    <p className="font-semibold text-slate-200">Mentorship Program</p>
                    <p className="text-sm text-slate-400">Eligible to mentor junior developers</p>
                  </div>
                </div>
              </div>
            </DashboardCard>
          </motion.div>
        </main>
      </div>
    </ProtectedRoute>
  );
}