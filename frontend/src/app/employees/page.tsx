'use client'

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  Search, 
  Filter, 
  Plus,
  Mail,
  Phone,
  MapPin,
  Calendar,
  TrendingUp,
  Award,
  Clock,
  Loader2
} from 'lucide-react';

import AtmosphericBackground from '@/components/AtmosphericBackground';
import ParticleBackground from '@/components/ParticleBackground';
import Navigation from '@/components/Navigation';
import DashboardCard from '@/components/DashboardCard';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import { employeeAPI } from '@/lib/api';

interface Employee {
  _id: string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
    department: string;
    position: string;
    employeeId: string;
    avatar?: string;
    phone?: string;
  };
  status: string;
  performance?: {
    currentRating: number;
  };
  createdAt: string;
  skills?: string[];
}

interface EmployeeStats {
  totalEmployees: number;
  statusStats: Array<{ _id: string; count: number }>;
  departmentStats: Array<{ _id: string; count: number; avgSalary: number }>;
  performanceStats: Array<{ _id: string; count: number }>;
  recentHires: number;
}

export default function EmployeesPage() {
  const { user } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [stats, setStats] = useState<EmployeeStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');

  useEffect(() => {
    // Only fetch data if user is authenticated
    if (user) {
      fetchEmployees();
      fetchStats();
    }
  }, [user, searchTerm, selectedDepartment]);

  const fetchEmployees = async () => {
    try {
      const params: any = { limit: 50 };
      if (searchTerm) params.search = searchTerm;
      if (selectedDepartment) params.department = selectedDepartment;
      
      const response = await employeeAPI.getAll(params);
      if (response.data.success) {
        setEmployees(response.data.data.employees);
      }
    } catch (error) {
      console.error('Failed to fetch employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await employeeAPI.getStats();
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch employee stats:', error);
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const getPerformanceScore = (employee: Employee) => {
    return employee.performance?.currentRating ? Math.round(employee.performance.currentRating * 20) : 85;
  };

  const activeEmployees = stats?.statusStats.find(s => s._id === 'active')?.count || 0;
  const avgPerformance = employees.length > 0 
    ? Math.round(employees.reduce((acc, emp) => acc + getPerformanceScore(emp), 0) / employees.length)
    : 0;
  const topPerformers = employees.filter(emp => getPerformanceScore(emp) >= 90).length;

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
              <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-cyber-500 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-display font-bold bg-gradient-to-r from-primary-300 to-cyber-300 bg-clip-text text-transparent">
                  Employee Hub
                </h1>
                <p className="text-neural-400 font-medium">Manage your workforce intelligence</p>
              </div>
            </div>
            
            <motion.button 
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-colors duration-200 flex items-center space-x-2"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => alert('Add Employee functionality coming soon!')}
            >
              <Plus className="w-4 h-4" />
              <span>Add Employee</span>
            </motion.button>
          </div>
        </motion.div>

        {/* Search and Filters */}
        <motion.div 
          className="mb-8 flex flex-col sm:flex-row gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neural-400" />
            <input 
              type="text" 
              placeholder="Search employees..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-neural-800/50 backdrop-blur-md border border-neural-600/30 rounded-xl text-neural-100 placeholder-neural-400 focus:border-primary-500/50 focus:outline-none transition-colors shadow-sm"
            />
          </div>
          
          <select 
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="px-6 py-3 bg-neural-800/50 hover:bg-neural-700/50 text-neural-200 rounded-xl font-medium transition-colors duration-200 border border-neural-600/30 shadow-sm"
          >
            <option value="">All Departments</option>
            <option value="Engineering">Engineering</option>
            <option value="Product">Product</option>
            <option value="Design">Design</option>
            <option value="Analytics">Analytics</option>
            <option value="Marketing">Marketing</option>
            <option value="Sales">Sales</option>
          </select>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <motion.div 
            className="bg-neural-800/30 backdrop-blur-md border border-primary-500/20 rounded-xl p-4 shadow-sm"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-neural-400 text-sm">Total Employees</p>
                <p className="text-2xl font-bold text-primary-400">
                  {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : (stats?.totalEmployees || 0)}
                </p>
              </div>
              <Users className="w-8 h-8 text-primary-400" />
            </div>
          </motion.div>

          <motion.div 
            className="bg-neural-800/30 backdrop-blur-md border border-cyber-500/20 rounded-xl p-4 shadow-sm"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-neural-400 text-sm">Active Today</p>
                <p className="text-2xl font-bold text-cyber-400">
                  {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : activeEmployees}
                </p>
              </div>
              <Clock className="w-8 h-8 text-cyber-400" />
            </div>
          </motion.div>

          <motion.div 
            className="bg-neural-800/30 backdrop-blur-md border border-accent-500/20 rounded-xl p-4 shadow-sm"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-neural-400 text-sm">Avg Performance</p>
                <p className="text-2xl font-bold text-accent-400">
                  {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : `${avgPerformance}%`}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-accent-400" />
            </div>
          </motion.div>

          <motion.div 
            className="bg-neural-800/30 backdrop-blur-md border border-green-500/20 rounded-xl p-4 shadow-sm"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-neural-400 text-sm">Top Performers</p>
                <p className="text-2xl font-bold text-green-400">
                  {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : topPerformers}
                </p>
              </div>
              <Award className="w-8 h-8 text-green-400" />
            </div>
          </motion.div>
        </div>

        {/* Employee Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary-400" />
            <span className="ml-2 text-neural-400">Loading employees...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {employees.map((employee, index) => (
              <motion.div
                key={employee._id}
                className="bg-neural-800/30 backdrop-blur-md border border-neural-600/30 rounded-2xl p-6 hover:border-primary-500/40 transition-all duration-300 group shadow-sm"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                whileHover={{ y: -5 }}
              >
                <div className="flex items-start space-x-4">
                  {/* Avatar */}
                  <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-cyber-500 rounded-xl flex items-center justify-center text-white font-bold text-lg">
                    {employee.user.avatar || getInitials(employee.user.firstName, employee.user.lastName)}
                  </div>
                  
                  {/* Employee Info */}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xl font-semibold text-neural-100">
                        {employee.user.firstName} {employee.user.lastName}
                      </h3>
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                        employee.status === 'active' 
                          ? 'bg-green-500/20 text-green-400' 
                          : employee.status === 'remote'
                          ? 'bg-blue-500/20 text-blue-400'
                          : 'bg-neural-500/20 text-neural-400'
                      }`}>
                        {employee.status}
                      </div>
                    </div>
                    
                    <p className="text-neural-200 font-medium mb-1">{employee.user.position}</p>
                    <p className="text-neural-400 text-sm mb-4">{employee.user.department}</p>
                    
                    {/* Performance Bar */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-neural-400">Performance</span>
                        <span className="text-sm font-semibold text-primary-400">
                          {getPerformanceScore(employee)}%
                        </span>
                      </div>
                      <div className="w-full bg-neural-700 rounded-full h-2">
                        <motion.div 
                          className="bg-gradient-to-r from-primary-500 to-cyber-500 h-2 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${getPerformanceScore(employee)}%` }}
                          transition={{ delay: 1 + index * 0.1, duration: 1 }}
                        />
                      </div>
                    </div>
                    
                    {/* Skills */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {(employee.skills || [employee.user.department, 'Collaboration', 'Problem Solving']).slice(0, 3).map((skill, skillIndex) => (
                        <span 
                          key={skillIndex}
                          className="px-2 py-1 bg-neural-700/50 text-neural-300 text-xs rounded-lg"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                    
                    {/* Contact Actions */}
                    <div className="flex items-center space-x-3">
                      <button 
                        className="p-2 bg-primary-500/20 hover:bg-primary-500/30 rounded-lg transition-colors"
                        onClick={() => window.open(`mailto:${employee.user.email}`, '_blank')}
                      >
                        <Mail className="w-4 h-4 text-primary-400" />
                      </button>
                      <button 
                        className="p-2 bg-cyber-500/20 hover:bg-cyber-500/30 rounded-lg transition-colors"
                        onClick={() => employee.user.phone && window.open(`tel:${employee.user.phone}`, '_blank')}
                      >
                        <Phone className="w-4 h-4 text-cyber-400" />
                      </button>
                      <button 
                        className="p-2 bg-accent-500/20 hover:bg-accent-500/30 rounded-lg transition-colors"
                        onClick={() => alert('Calendar integration coming soon!')}
                      >
                        <Calendar className="w-4 h-4 text-accent-400" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {employees.length === 0 && !loading && (
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-neural-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-neural-200 mb-2">No employees found</h3>
            <p className="text-neural-400">Try adjusting your search criteria or filters.</p>
          </div>
        )}
      </main>
    </div>
    </ProtectedRoute>
  );
}