'use client'

import { motion } from 'framer-motion';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users,
  CheckCircle,
  XCircle,
  AlertCircle,
  Filter,
  Download,
  Plus
} from 'lucide-react';

import AtmosphericBackground from '@/components/AtmosphericBackground';
import ParticleBackground from '@/components/ParticleBackground';
import Navigation from '@/components/Navigation';
import DashboardCard from '@/components/DashboardCard';
import ProtectedRoute from '@/components/ProtectedRoute';

const attendanceData = [
  {
    id: 1,
    name: "Sarah Chen",
    avatar: "SC",
    checkIn: "09:15 AM",
    checkOut: "06:30 PM",
    status: "present",
    location: "Office",
    hours: "9h 15m",
    date: "Today"
  },
  {
    id: 2,
    name: "Marcus Johnson",
    avatar: "MJ",
    checkIn: "08:45 AM",
    checkOut: "05:45 PM",
    status: "present",
    location: "Remote",
    hours: "9h 00m",
    date: "Today"
  },
  {
    id: 3,
    name: "Elena Rodriguez",
    avatar: "ER",
    checkIn: "10:00 AM",
    checkOut: "-",
    status: "late",
    location: "Office",
    hours: "In Progress",
    date: "Today"
  },
  {
    id: 4,
    name: "David Kim",
    avatar: "DK",
    checkIn: "-",
    checkOut: "-",
    status: "absent",
    location: "-",
    hours: "-",
    date: "Today"
  }
];

export default function AttendancePage() {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present': return 'text-green-400 bg-green-500/20';
      case 'late': return 'text-yellow-400 bg-yellow-500/20';
      case 'absent': return 'text-red-400 bg-red-500/20';
      default: return 'text-slate-400 bg-slate-500/20';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'present': return CheckCircle;
      case 'late': return AlertCircle;
      case 'absent': return XCircle;
      default: return Clock;
    }
  };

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
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-display font-bold bg-gradient-to-r from-indigo-300 to-cyan-300 bg-clip-text text-transparent">
                    Attendance & Leave
                  </h1>
                  <p className="text-slate-400 font-medium">Smart attendance tracking and management</p>
                </div>
              </div>
              
              <div className="flex space-x-4">
                <motion.button 
                  className="px-4 py-2 bg-slate-700/50 hover:bg-slate-600/50 text-slate-200 rounded-xl font-medium transition-colors duration-200 border border-slate-600/30 flex items-center space-x-2"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Download className="w-4 h-4" />
                  <span>Export</span>
                </motion.button>
                
                <motion.button 
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-colors duration-200 flex items-center space-x-2"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Plus className="w-4 h-4" />
                  <span>Manual Entry</span>
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <motion.div 
              className="bg-slate-800/30 backdrop-blur-md border border-green-500/20 rounded-xl p-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Present Today</p>
                  <p className="text-2xl font-bold text-green-300">234</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-400" />
              </div>
            </motion.div>

            <motion.div 
              className="bg-slate-800/30 backdrop-blur-md border border-yellow-500/20 rounded-xl p-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Late Arrivals</p>
                  <p className="text-2xl font-bold text-yellow-300">8</p>
                </div>
                <AlertCircle className="w-8 h-8 text-yellow-400" />
              </div>
            </motion.div>

            <motion.div 
              className="bg-slate-800/30 backdrop-blur-md border border-red-500/20 rounded-xl p-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Absent</p>
                  <p className="text-2xl font-bold text-red-300">5</p>
                </div>
                <XCircle className="w-8 h-8 text-red-400" />
              </div>
            </motion.div>

            <motion.div 
              className="bg-slate-800/30 backdrop-blur-md border border-cyan-500/20 rounded-xl p-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Remote Work</p>
                  <p className="text-2xl font-bold text-cyan-300">89</p>
                </div>
                <MapPin className="w-8 h-8 text-cyan-400" />
              </div>
            </motion.div>
          </div>

          {/* Filters */}
          <motion.div 
            className="mb-8 flex flex-col sm:flex-row gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <select className="px-4 py-3 bg-slate-700/50 border border-slate-600/30 rounded-xl text-slate-100 focus:border-indigo-500/50 focus:outline-none transition-colors">
              <option>All Departments</option>
              <option>Engineering</option>
              <option>Design</option>
              <option>Marketing</option>
              <option>HR</option>
            </select>
            
            <select className="px-4 py-3 bg-slate-700/50 border border-slate-600/30 rounded-xl text-slate-100 focus:border-indigo-500/50 focus:outline-none transition-colors">
              <option>Today</option>
              <option>This Week</option>
              <option>This Month</option>
              <option>Custom Range</option>
            </select>
            
            <button className="px-6 py-3 bg-slate-700/50 hover:bg-slate-600/50 text-slate-200 rounded-xl font-medium transition-colors duration-200 border border-slate-600/30 flex items-center space-x-2">
              <Filter className="w-4 h-4" />
              <span>More Filters</span>
            </button>
          </motion.div>

          {/* Attendance List */}
          <DashboardCard title="Today's Attendance" delay={0.6}>
            <div className="space-y-4">
              {attendanceData.map((record, index) => {
                const StatusIcon = getStatusIcon(record.status);
                return (
                  <motion.div
                    key={record.id}
                    className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg hover:bg-slate-600/30 transition-colors"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 + index * 0.1 }}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-cyan-500 rounded-lg flex items-center justify-center text-white font-bold">
                        {record.avatar}
                      </div>
                      
                      <div>
                        <h3 className="font-semibold text-slate-100">{record.name}</h3>
                        <div className="flex items-center space-x-4 text-sm text-slate-400">
                          <span className="flex items-center space-x-1">
                            <Clock className="w-4 h-4" />
                            <span>In: {record.checkIn}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <Clock className="w-4 h-4" />
                            <span>Out: {record.checkOut}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <MapPin className="w-4 h-4" />
                            <span>{record.location}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="text-slate-200 font-medium">{record.hours}</p>
                        <p className="text-xs text-slate-400">{record.date}</p>
                      </div>
                      
                      <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(record.status)}`}>
                        <StatusIcon className="w-4 h-4" />
                        <span className="capitalize">{record.status}</span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </DashboardCard>

          {/* Quick Actions */}
          <motion.div 
            className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <DashboardCard title="Leave Requests" delay={0.9}>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                  <div>
                    <p className="text-slate-200 font-medium">Pending Approvals</p>
                    <p className="text-sm text-slate-400">3 requests waiting</p>
                  </div>
                  <span className="text-2xl font-bold text-yellow-300">3</span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                  <div>
                    <p className="text-slate-200 font-medium">Approved Today</p>
                    <p className="text-sm text-slate-400">Leave applications</p>
                  </div>
                  <span className="text-2xl font-bold text-green-300">7</span>
                </div>
              </div>
            </DashboardCard>

            <DashboardCard title="Overtime Tracking" delay={1.0}>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                  <div>
                    <p className="text-slate-200 font-medium">This Week</p>
                    <p className="text-sm text-slate-400">Total overtime hours</p>
                  </div>
                  <span className="text-2xl font-bold text-orange-300">24h</span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                  <div>
                    <p className="text-slate-200 font-medium">Peak Day</p>
                    <p className="text-sm text-slate-400">Wednesday</p>
                  </div>
                  <span className="text-2xl font-bold text-cyan-300">8h</span>
                </div>
              </div>
            </DashboardCard>

            <DashboardCard title="Attendance Insights" delay={1.1}>
              <div className="space-y-3">
                <div className="p-3 bg-gradient-to-r from-indigo-500/10 to-cyan-500/10 rounded-lg border border-indigo-500/20">
                  <p className="text-sm text-indigo-300 font-medium mb-1">🎯 Peak Hours</p>
                  <p className="text-xs text-slate-300">Most productive: 9-11 AM</p>
                </div>
                
                <div className="p-3 bg-gradient-to-r from-green-500/10 to-cyan-500/10 rounded-lg border border-green-500/20">
                  <p className="text-sm text-green-300 font-medium mb-1">📈 Trend</p>
                  <p className="text-xs text-slate-300">Attendance up 5% this month</p>
                </div>
              </div>
            </DashboardCard>
          </motion.div>
        </main>
      </div>
    </ProtectedRoute>
  );
}