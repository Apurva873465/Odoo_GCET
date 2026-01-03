'use client'

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  DollarSign, 
  Calculator, 
  FileText, 
  Clock, 
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Calendar,
  Users,
  PieChart,
  Download,
  Settings,
  Loader2
} from 'lucide-react';

import AtmosphericBackground from '@/components/AtmosphericBackground';
import ParticleBackground from '@/components/ParticleBackground';
import FloatingElements from '@/components/FloatingElements';
import Navigation from '@/components/Navigation';
import DashboardCard from '@/components/DashboardCard';
import ProtectedRoute from '@/components/ProtectedRoute';
import { employeeAPI, analyticsAPI } from '@/lib/api';

interface PayrollEmployee {
  _id: string;
  user: {
    firstName: string;
    lastName: string;
    position: string;
    salary: number;
    email: string;
  };
  baseSalary: number;
  overtime: number;
  bonuses: number;
  deductions: number;
  netPay: number;
  status: string;
}

interface PayrollSummary {
  totalEmployees: number;
  totalPayroll: number;
  averageSalary: number;
  overtimeCosts: number;
  bonusPool: number;
  totalDeductions: number;
}

export default function PayrollPage() {
  const [employees, setEmployees] = useState<PayrollEmployee[]>([]);
  const [summary, setSummary] = useState<PayrollSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPayrollData();
  }, []);

  const fetchPayrollData = async () => {
    try {
      // Fetch employees and calculate payroll data
      const employeesResponse = await employeeAPI.getAll({ limit: 50 });
      const statsResponse = await employeeAPI.getStats();
      
      if (employeesResponse.data.success && statsResponse.data.success) {
        const employeeData = employeesResponse.data.data.employees;
        const stats = statsResponse.data.data;
        
        // Transform employee data to payroll format
        const payrollEmployees: PayrollEmployee[] = employeeData.map((emp: any) => {
          const baseSalary = emp.user.salary || 75000;
          const overtime = Math.floor(Math.random() * 5000); // Simulated overtime
          const bonuses = Math.floor(Math.random() * 8000); // Simulated bonuses
          const deductions = Math.floor(baseSalary * 0.15); // 15% deductions
          const netPay = baseSalary + overtime + bonuses - deductions;
          
          return {
            _id: emp._id,
            user: emp.user,
            baseSalary,
            overtime,
            bonuses,
            deductions,
            netPay,
            status: Math.random() > 0.7 ? 'pending' : Math.random() > 0.3 ? 'processed' : 'review'
          };
        });
        
        setEmployees(payrollEmployees);
        
        // Calculate summary
        const totalPayroll = payrollEmployees.reduce((sum, emp) => sum + emp.netPay, 0);
        const averageSalary = totalPayroll / payrollEmployees.length;
        const overtimeCosts = payrollEmployees.reduce((sum, emp) => sum + emp.overtime, 0);
        const bonusPool = payrollEmployees.reduce((sum, emp) => sum + emp.bonuses, 0);
        const totalDeductions = payrollEmployees.reduce((sum, emp) => sum + emp.deductions, 0);
        
        setSummary({
          totalEmployees: payrollEmployees.length,
          totalPayroll,
          averageSalary,
          overtimeCosts,
          bonusPool,
          totalDeductions
        });
      }
    } catch (error) {
      console.error('Failed to fetch payroll data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRunPayroll = () => {
    alert('Payroll processing initiated! This would integrate with your payroll system.');
  };

  const handleExport = () => {
    alert('Exporting payroll data... This would generate a CSV/PDF report.');
  };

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
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-cyan-500 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-display font-bold bg-gradient-to-r from-primary-300 to-cyber-300 bg-clip-text text-transparent">
                    Payroll Intelligence
                  </h1>
                  <p className="text-neural-400 font-medium">Smart payroll management and insights</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <motion.button 
                  className="px-4 py-2 bg-neural-700/50 hover:bg-neural-600/50 text-neural-200 rounded-lg font-medium transition-colors duration-200 border border-neural-600/30 flex items-center space-x-2"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleExport}
                >
                  <Download className="w-4 h-4" />
                  <span>Export</span>
                </motion.button>
                
                <motion.button 
                  className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-lg font-medium transition-colors duration-200 flex items-center space-x-2"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleRunPayroll}
                >
                  <Calculator className="w-4 h-4" />
                  <span>Run Payroll</span>
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Payroll Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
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
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : (summary?.totalEmployees || 0)}
                  </p>
                  <p className="text-sm text-slate-400">Total Employees</p>
                </div>
              </div>
              <p className="text-xs text-green-400">All active employees</p>
            </motion.div>

            <motion.div 
              className="bg-slate-800/30 backdrop-blur-md border border-cyan-500/20 rounded-xl p-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center justify-between mb-4">
                <DollarSign className="w-8 h-8 text-cyan-400" />
                <div className="text-right">
                  <p className="text-2xl font-bold text-cyan-300">
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 
                      summary ? `$${(summary.totalPayroll / 1000000).toFixed(2)}M` : '$0M'
                    }
                  </p>
                  <p className="text-sm text-slate-400">Total Payroll</p>
                </div>
              </div>
              <p className="text-xs text-green-400">+3.2% vs last month</p>
            </motion.div>

            <motion.div 
              className="bg-slate-800/30 backdrop-blur-md border border-orange-500/20 rounded-xl p-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center justify-between mb-4">
                <TrendingUp className="w-8 h-8 text-orange-400" />
                <div className="text-right">
                  <p className="text-2xl font-bold text-orange-300">
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 
                      summary ? `$${(summary.averageSalary / 1000).toFixed(0)}K` : '$0K'
                    }
                  </p>
                  <p className="text-sm text-slate-400">Average Salary</p>
                </div>
              </div>
              <p className="text-xs text-green-400">Market competitive</p>
            </motion.div>

            <motion.div 
              className="bg-slate-800/30 backdrop-blur-md border border-green-500/20 rounded-xl p-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
            >
              <div className="flex items-center justify-between mb-4">
                <Clock className="w-8 h-8 text-green-400" />
                <div className="text-right">
                  <p className="text-2xl font-bold text-green-300">
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 
                      summary ? `$${(summary.overtimeCosts / 1000).toFixed(0)}K` : '$0K'
                    }
                  </p>
                  <p className="text-sm text-slate-400">Overtime Costs</p>
                </div>
              </div>
              <p className="text-xs text-yellow-400">Monitor trends</p>
            </motion.div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            
            {/* Payroll Processing Queue */}
            <DashboardCard title="Payroll Processing Queue" delay={0.5}>
              <div className="space-y-4">
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
                    <span className="ml-2 text-slate-400">Loading payroll data...</span>
                  </div>
                ) : (
                  employees.slice(0, 4).map((employee, index) => (
                    <motion.div
                      key={employee._id}
                      className="p-4 bg-slate-700/30 rounded-lg border border-slate-600/20 hover:border-indigo-500/30 transition-all duration-300"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.7 + index * 0.1 }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h4 className="font-semibold text-slate-200">
                            {employee.user.firstName} {employee.user.lastName}
                          </h4>
                          <p className="text-sm text-slate-400">{employee.user.position}</p>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                          employee.status === 'processed' 
                            ? 'bg-green-500/20 text-green-400' 
                            : employee.status === 'pending'
                            ? 'bg-yellow-500/20 text-yellow-400'
                            : 'bg-orange-500/20 text-orange-400'
                        }`}>
                          {employee.status}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 mb-3">
                        <div>
                          <p className="text-xs text-slate-400">Base Salary</p>
                          <p className="text-sm font-semibold text-slate-200">
                            ${employee.baseSalary.toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-400">Net Pay</p>
                          <p className="text-sm font-semibold text-indigo-300">
                            ${employee.netPay.toLocaleString()}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Overtime: ${employee.overtime.toLocaleString()}</span>
                        <span>Bonuses: ${employee.bonuses.toLocaleString()}</span>
                        <span>Deductions: ${employee.deductions.toLocaleString()}</span>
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
                  onClick={() => alert('View all employees payroll details')}
                >
                  <FileText className="w-4 h-4" />
                  <span>View All Employees</span>
                </motion.button>
              </div>
            </DashboardCard>

            {/* Payroll Analytics */}
            <DashboardCard title="Payroll Analytics & Compliance" delay={0.6}>
              <div className="space-y-6">
                
                {/* Cost Breakdown */}
                <div className="p-4 bg-slate-700/30 rounded-lg">
                  <h4 className="font-semibold text-slate-200 mb-4 flex items-center space-x-2">
                    <PieChart className="w-5 h-5 text-indigo-400" />
                    <span>Cost Breakdown</span>
                  </h4>
                  <div className="space-y-3">
                    {summary && (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-slate-400">Base Salaries</span>
                          <span className="text-sm font-semibold text-slate-200">
                            ${(summary.totalPayroll / 1000000).toFixed(2)}M (78%)
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-slate-400">Bonuses</span>
                          <span className="text-sm font-semibold text-slate-200">
                            ${(summary.bonusPool / 1000).toFixed(0)}K (12%)
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-slate-400">Overtime</span>
                          <span className="text-sm font-semibold text-slate-200">
                            ${(summary.overtimeCosts / 1000).toFixed(0)}K (8%)
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-slate-400">Deductions</span>
                          <span className="text-sm font-semibold text-red-300">
                            -${(summary.totalDeductions / 1000).toFixed(0)}K (2%)
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Compliance Status */}
                <div className="p-4 bg-slate-700/30 rounded-lg">
                  <h4 className="font-semibold text-slate-200 mb-4 flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                    <span>Compliance Status</span>
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-400">Tax Calculations</span>
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        <span className="text-sm text-green-400">Compliant</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-400">Labor Law Adherence</span>
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        <span className="text-sm text-green-400">Verified</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-400">Overtime Regulations</span>
                      <div className="flex items-center space-x-2">
                        <AlertCircle className="w-4 h-4 text-yellow-400" />
                        <span className="text-sm text-yellow-400">Review Needed</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    className="p-3 bg-indigo-600/20 border border-indigo-500/30 rounded-lg text-indigo-300 hover:bg-indigo-600/30 transition-all duration-200 flex items-center justify-center space-x-2"
                    onClick={() => alert('Schedule payroll processing')}
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Schedule</span>
                  </button>
                  <button 
                    className="p-3 bg-cyan-600/20 border border-cyan-500/30 rounded-lg text-cyan-300 hover:bg-cyan-600/30 transition-all duration-200 flex items-center justify-center space-x-2"
                    onClick={() => alert('Configure payroll settings')}
                  >
                    <Settings className="w-4 h-4" />
                    <span>Configure</span>
                  </button>
                </div>
              </div>
            </DashboardCard>
          </div>

          {/* AI Payroll Insights */}
          <DashboardCard title="AI Payroll Intelligence" delay={0.7}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-4 bg-gradient-to-br from-indigo-500/10 to-cyan-500/10 rounded-lg border border-indigo-500/20">
                <div className="flex items-center space-x-3 mb-3">
                  <TrendingUp className="w-6 h-6 text-indigo-400" />
                  <h4 className="font-semibold text-indigo-300">Cost Optimization</h4>
                </div>
                <p className="text-sm text-slate-300 mb-3">
                  Overtime costs increased 15% this quarter. Consider flexible scheduling 
                  or temporary staff to optimize labor costs.
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    Potential Savings: ${summary ? (summary.overtimeCosts * 0.2 / 1000).toFixed(0) : '24'}K
                  </span>
                  <button 
                    className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs rounded-lg transition-colors"
                    onClick={() => alert('Optimization recommendations will be implemented')}
                  >
                    Optimize
                  </button>
                </div>
              </div>

              <div className="p-4 bg-gradient-to-br from-cyan-500/10 to-orange-500/10 rounded-lg border border-cyan-500/20">
                <div className="flex items-center space-x-3 mb-3">
                  <AlertCircle className="w-6 h-6 text-cyan-400" />
                  <h4 className="font-semibold text-cyan-300">Compliance Alert</h4>
                </div>
                <p className="text-sm text-slate-300 mb-3">
                  New labor regulations effective next month. Update overtime calculation 
                  rules and employee classifications.
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Deadline: Jan 31</span>
                  <button 
                    className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-white text-xs rounded-lg transition-colors"
                    onClick={() => alert('Compliance updates will be applied')}
                  >
                    Update
                  </button>
                </div>
              </div>

              <div className="p-4 bg-gradient-to-br from-orange-500/10 to-pink-500/10 rounded-lg border border-orange-500/20">
                <div className="flex items-center space-x-3 mb-3">
                  <Calculator className="w-6 h-6 text-orange-400" />
                  <h4 className="font-semibold text-orange-300">Bonus Recommendations</h4>
                </div>
                <p className="text-sm text-slate-300 mb-3">
                  Performance-based bonus pool utilization at 67%. Consider additional 
                  recognition for top performers this quarter.
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    Available: ${summary ? ((summary.bonusPool * 0.33) / 1000).toFixed(0) : '62'}K
                  </span>
                  <button 
                    className="px-3 py-1 bg-orange-600 hover:bg-orange-500 text-white text-xs rounded-lg transition-colors"
                    onClick={() => alert('Bonus allocation will be processed')}
                  >
                    Allocate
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