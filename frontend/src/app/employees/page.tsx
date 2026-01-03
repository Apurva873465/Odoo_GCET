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
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [stats, setStats] = useState<EmployeeStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');

  useEffect(() => {
    fetchEmployees();
    fetchStats();
  }, [searchTerm, selectedDepartment]);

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
      <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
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
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-display font-bold bg-gradient-to-r from-indigo-600 to-cyan-600 bg-clip-text text-transparent">
                  Employee Hub
                </h1>
                <p className="text-slate-600 font-medium">Manage your workforce intelligence</p>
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
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search employees..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white/70 backdrop-blur-md border border-slate-300 rounded-xl text-slate-800 placeholder-slate-500 focus:border-indigo-500 focus:outline-none transition-colors shadow-sm"
            />
          </div>
          
          <select 
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="px-6 py-3 bg-white/70 hover:bg-white/80 text-slate-700 rounded-xl font-medium transition-colors duration-200 border border-slate-300 shadow-sm"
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
            className="bg-white/60 backdrop-blur-md border border-indigo-200 rounded-xl p-4 shadow-sm"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">Total Employees</p>
                <p className="text-2xl font-bold text-indigo-600">
                  {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : (stats?.totalEmployees || 0)}
                </p>
              </div>
              <Users className="w-8 h-8 text-indigo-500" />
            </div>
          </motion.div>

          <motion.div 
            className="bg-white/60 backdrop-blur-md border border-cyan-200 rounded-xl p-4 shadow-sm"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">Active Today</p>
                <p className="text-2xl font-bold text-cyan-600">
                  {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : activeEmployees}
                </p>
              </div>
              <Clock className="w-8 h-8 text-cyan-500" />
            </div>
          </motion.div>

          <motion.div 
            className="bg-white/60 backdrop-blur-md border border-orange-200 rounded-xl p-4 shadow-sm"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">Avg Performance</p>
                <p className="text-2xl font-bold text-orange-600">
                  {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : `${avgPerformance}%`}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-orange-500" />
            </div>
          </motion.div>

          <motion.div 
            className="bg-white/60 backdrop-blur-md border border-green-200 rounded-xl p-4 shadow-sm"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">Top Performers</p>
                <p className="text-2xl font-bold text-green-600">
                  {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : topPerformers}
                </p>
              </div>
              <Award className="w-8 h-8 text-green-500" />
            </div>
          </motion.div>
        </div>

        {/* Employee Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
            <span className="ml-2 text-slate-600">Loading employees...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {employees.map((employee, index) => (
              <motion.div
                key={employee._id}
                className="bg-white/60 backdrop-blur-md border border-slate-200 rounded-2xl p-6 hover:border-indigo-300 transition-all duration-300 group shadow-sm"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                whileHover={{ y: -5 }}
              >
                <div className="flex items-start space-x-4">
                  {/* Avatar */}
                  <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-cyan-500 rounded-xl flex items-center justify-center text-white font-bold text-lg">
                    {employee.user.avatar || getInitials(employee.user.firstName, employee.user.lastName)}
                  </div>
                  
                  {/* Employee Info */}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xl font-semibold text-slate-800">
                        {employee.user.firstName} {employee.user.lastName}
                      </h3>
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                        employee.status === 'active' 
                          ? 'bg-green-100 text-green-700' 
                          : employee.status === 'remote'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}>
                        {employee.status}
                      </div>
                    </div>
                    
                    <p className="text-slate-700 font-medium mb-1">{employee.user.position}</p>
                    <p className="text-slate-600 text-sm mb-4">{employee.user.department}</p>
                    
                    {/* Performance Bar */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-slate-600">Performance</span>
                        <span className="text-sm font-semibold text-indigo-600">
                          {getPerformanceScore(employee)}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2">
                        <motion.div 
                          className="bg-gradient-to-r from-indigo-500 to-cyan-500 h-2 rounded-full"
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
                          className="px-2 py-1 bg-slate-100 text-slate-700 text-xs rounded-lg"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                    
                    {/* Contact Actions */}
                    <div className="flex items-center space-x-3">
                      <button 
                        className="p-2 bg-indigo-100 hover:bg-indigo-200 rounded-lg transition-colors"
                        onClick={() => window.open(`mailto:${employee.user.email}`, '_blank')}
                      >
                        <Mail className="w-4 h-4 text-indigo-600" />
                      </button>
                      <button 
                        className="p-2 bg-cyan-100 hover:bg-cyan-200 rounded-lg transition-colors"
                        onClick={() => employee.user.phone && window.open(`tel:${employee.user.phone}`, '_blank')}
                      >
                        <Phone className="w-4 h-4 text-cyan-600" />
                      </button>
                      <button 
                        className="p-2 bg-orange-100 hover:bg-orange-200 rounded-lg transition-colors"
                        onClick={() => alert('Calendar integration coming soon!')}
                      >
                        <Calendar className="w-4 h-4 text-orange-600" />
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
            <Users className="w-16 h-16 text-slate-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-700 mb-2">No employees found</h3>
            <p className="text-slate-600">Try adjusting your search criteria or filters.</p>
          </div>
        )}
      </main>
    </div>
    </ProtectedRoute>
  );
}