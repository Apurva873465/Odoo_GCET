'use client'

import { motion } from 'framer-motion';
import { 
  Settings, 
  User, 
  Shield, 
  Bell, 
  Palette,
  Database,
  Globe,
  Lock,
  Mail,
  Smartphone,
  Eye,
  EyeOff,
  Save,
  RefreshCw,
  Download,
  Upload
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

import AtmosphericBackground from '@/components/AtmosphericBackground';
import ParticleBackground from '@/components/ParticleBackground';
import FloatingElements from '@/components/FloatingElements';
import Navigation from '@/components/Navigation';
import DashboardCard from '@/components/DashboardCard';

export default function SettingsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [showPassword, setShowPassword] = useState(false);
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    sms: true,
    desktop: true
  });

  const handleSaveProfile = () => {
    alert('Profile changes saved successfully!');
  };

  const handleChangePhoto = () => {
    alert('Photo upload feature will be available soon.');
  };

  const handleRemovePhoto = () => {
    alert('Photo removed successfully!');
  };

  const handleEnable2FA = () => {
    alert('Two-factor authentication setup will be available soon.');
  };

  const handleRevokeSession = () => {
    if (confirm('Are you sure you want to revoke this session?')) {
      alert('Session revoked successfully!');
    }
  };

  const handleDownloadData = () => {
    alert('Your data export will begin shortly and you will receive an email when ready.');
  };

  const handleResetData = () => {
    if (confirm('Are you sure you want to reset all data? This cannot be undone.')) {
      alert('Data reset feature will be available soon.');
    }
  };

  const handleDeleteAccount = () => {
    if (confirm('Are you sure you want to delete your account? This cannot be undone.')) {
      alert('Account deletion feature will be available soon.');
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'data', label: 'Data & Privacy', icon: Database },
    { id: 'integrations', label: 'Integrations', icon: Globe }
  ];

  return (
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
              <Settings className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-display font-bold bg-gradient-to-r from-indigo-300 to-cyan-300 bg-clip-text text-transparent">
                Settings
              </h1>
              <p className="text-slate-400 font-medium">Customize your DayFlow experience</p>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Settings Navigation */}
          <motion.div
            className="lg:col-span-1"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="bg-slate-800/30 backdrop-blur-md border border-slate-600/30 rounded-2xl p-6">
              <nav className="space-y-2">
                {tabs.map((tab, index) => (
                  <motion.button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                      activeTab === tab.id
                        ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/30'
                        : 'text-slate-400 hover:text-slate-300 hover:bg-slate-700/30'
                    }`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <tab.icon className="w-5 h-5" />
                    <span className="font-medium">{tab.label}</span>
                  </motion.button>
                ))}
              </nav>
            </div>
          </motion.div>

          {/* Settings Content */}
          <div className="lg:col-span-3">
            
            {/* Profile Settings */}
            {activeTab === 'profile' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <DashboardCard title="Profile Information" delay={0}>
                  <div className="space-y-6">
                    
                    {/* Profile Picture */}
                    <div className="flex items-center space-x-6">
                      <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-cyan-500 rounded-xl flex items-center justify-center text-white text-2xl font-bold">
                        {user?.firstName?.[0]}{user?.lastName?.[0]}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-slate-200 mb-2">
                          {user?.firstName} {user?.lastName}
                        </h3>
                        <div className="flex space-x-3">
                          <button 
                            onClick={handleChangePhoto}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm transition-colors"
                          >
                            Change Photo
                          </button>
                          <button 
                            onClick={handleRemovePhoto}
                            className="px-4 py-2 bg-slate-700/50 hover:bg-slate-600/50 text-slate-300 rounded-lg text-sm transition-colors"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Form Fields */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          First Name
                        </label>
                        <input
                          type="text"
                          defaultValue={user?.firstName || ''}
                          className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/30 rounded-xl text-slate-100 focus:border-indigo-500/50 focus:outline-none transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          Last Name
                        </label>
                        <input
                          type="text"
                          defaultValue={user?.lastName || ''}
                          className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/30 rounded-xl text-slate-100 focus:border-indigo-500/50 focus:outline-none transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          Email Address
                        </label>
                        <input
                          type="email"
                          defaultValue={user?.email || ''}
                          className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/30 rounded-xl text-slate-100 focus:border-indigo-500/50 focus:outline-none transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          defaultValue=""
                          placeholder="+1 (555) 123-4567"
                          className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/30 rounded-xl text-slate-100 focus:border-indigo-500/50 focus:outline-none transition-colors"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          Job Title
                        </label>
                        <input
                          type="text"
                          defaultValue={user?.position || ''}
                          className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/30 rounded-xl text-slate-100 focus:border-indigo-500/50 focus:outline-none transition-colors"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          Bio
                        </label>
                        <textarea
                          rows={4}
                          defaultValue=""
                          placeholder="Tell us about yourself and your role at the company..."
                          className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/30 rounded-xl text-slate-100 focus:border-indigo-500/50 focus:outline-none transition-colors resize-none"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end space-x-4">
                      <button className="px-6 py-3 bg-slate-700/50 hover:bg-slate-600/50 text-slate-300 rounded-xl transition-colors">
                        Cancel
                      </button>
                      <button 
                        onClick={handleSaveProfile}
                        className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-colors flex items-center space-x-2"
                      >
                        <Save className="w-4 h-4" />
                        <span>Save Changes</span>
                      </button>
                    </div>
                  </div>
                </DashboardCard>
              </motion.div>
            )}

            {/* Security Settings */}
            {activeTab === 'security' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="space-y-6"
              >
                <DashboardCard title="Password & Authentication" delay={0}>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Current Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          className="w-full px-4 py-3 pr-12 bg-slate-700/50 border border-slate-600/30 rounded-xl text-slate-100 focus:border-indigo-500/50 focus:outline-none transition-colors"
                        />
                        <button
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300"
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          New Password
                        </label>
                        <input
                          type="password"
                          className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/30 rounded-xl text-slate-100 focus:border-indigo-500/50 focus:outline-none transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          Confirm Password
                        </label>
                        <input
                          type="password"
                          className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/30 rounded-xl text-slate-100 focus:border-indigo-500/50 focus:outline-none transition-colors"
                        />
                      </div>
                    </div>

                    <div className="p-4 bg-slate-700/30 rounded-lg">
                      <h4 className="font-semibold text-slate-200 mb-3 flex items-center space-x-2">
                        <Lock className="w-5 h-5 text-indigo-400" />
                        <span>Two-Factor Authentication</span>
                      </h4>
                      <p className="text-sm text-slate-400 mb-4">
                        Add an extra layer of security to your account with 2FA.
                      </p>
                      <button 
                        onClick={handleEnable2FA}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm transition-colors"
                      >
                        Enable 2FA
                      </button>
                    </div>
                  </div>
                </DashboardCard>

                <DashboardCard title="Active Sessions" delay={0.2}>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                          <Smartphone className="w-5 h-5 text-green-400" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-200">Current Session</p>
                          <p className="text-sm text-slate-400">Windows • Chrome • New York, NY</p>
                        </div>
                      </div>
                      <span className="text-xs text-green-400 font-medium">Active Now</span>
                    </div>
                    
                    <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-slate-500/20 rounded-lg flex items-center justify-center">
                          <Smartphone className="w-5 h-5 text-slate-400" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-200">Mobile App</p>
                          <p className="text-sm text-slate-400">iOS • iPhone 14 • 2 hours ago</p>
                        </div>
                      </div>
                      <button 
                        onClick={handleRevokeSession}
                        className="text-xs text-red-400 hover:text-red-300 font-medium"
                      >
                        Revoke
                      </button>
                    </div>
                  </div>
                </DashboardCard>
              </motion.div>
            )}

            {/* Notifications Settings */}
            {activeTab === 'notifications' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <DashboardCard title="Notification Preferences" delay={0}>
                  <div className="space-y-6">
                    
                    {/* Notification Types */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Mail className="w-5 h-5 text-indigo-400" />
                          <div>
                            <p className="font-medium text-slate-200">Email Notifications</p>
                            <p className="text-sm text-slate-400">Receive updates via email</p>
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notifications.email}
                            onChange={(e) => setNotifications({...notifications, email: e.target.checked})}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                        </label>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Bell className="w-5 h-5 text-cyan-400" />
                          <div>
                            <p className="font-medium text-slate-200">Push Notifications</p>
                            <p className="text-sm text-slate-400">Browser push notifications</p>
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notifications.push}
                            onChange={(e) => setNotifications({...notifications, push: e.target.checked})}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                        </label>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Smartphone className="w-5 h-5 text-orange-400" />
                          <div>
                            <p className="font-medium text-slate-200">SMS Notifications</p>
                            <p className="text-sm text-slate-400">Text message alerts</p>
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notifications.sms}
                            onChange={(e) => setNotifications({...notifications, sms: e.target.checked})}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                        </label>
                      </div>
                    </div>

                    {/* Notification Categories */}
                    <div className="p-4 bg-slate-700/30 rounded-lg">
                      <h4 className="font-semibold text-slate-200 mb-4">Notification Categories</h4>
                      <div className="space-y-3">
                        {[
                          'Team updates and mentions',
                          'Project deadlines and milestones',
                          'Performance reviews and feedback',
                          'System maintenance and updates',
                          'Security alerts and login attempts'
                        ].map((category, index) => (
                          <label key={index} className="flex items-center space-x-3">
                            <input
                              type="checkbox"
                              defaultChecked={index < 3}
                              className="w-4 h-4 text-indigo-600 bg-slate-700 border-slate-600 rounded focus:ring-indigo-500"
                            />
                            <span className="text-sm text-slate-300">{category}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </DashboardCard>
              </motion.div>
            )}

            {/* Data & Privacy Settings */}
            {activeTab === 'data' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="space-y-6"
              >
                <DashboardCard title="Data Management" delay={0}>
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <button className="p-6 bg-slate-700/30 rounded-lg border border-slate-600/20 hover:border-indigo-500/30 transition-all duration-200 text-left">
                        <div className="flex items-center space-x-3 mb-3">
                          <Download className="w-6 h-6 text-indigo-400" />
                          <h4 className="font-semibold text-slate-200">Export Data</h4>
                        </div>
                        <p className="text-sm text-slate-400">
                          Download a copy of all your personal data and activity.
                        </p>
                      </button>

                      <button className="p-6 bg-slate-700/30 rounded-lg border border-slate-600/20 hover:border-orange-500/30 transition-all duration-200 text-left">
                        <div className="flex items-center space-x-3 mb-3">
                          <RefreshCw className="w-6 h-6 text-orange-400" />
                          <h4 className="font-semibold text-slate-200">Clear Cache</h4>
                        </div>
                        <p className="text-sm text-slate-400">
                          Clear stored data and reset application preferences.
                        </p>
                      </button>
                    </div>

                    <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                      <h4 className="font-semibold text-red-300 mb-2">Danger Zone</h4>
                      <p className="text-sm text-slate-400 mb-4">
                        These actions are permanent and cannot be undone.
                      </p>
                      <button 
                        onClick={handleDeleteAccount}
                        className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-sm transition-colors"
                      >
                        Delete Account
                      </button>
                    </div>
                  </div>
                </DashboardCard>
              </motion.div>
            )}

            {/* Appearance Settings */}
            {activeTab === 'appearance' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <DashboardCard title="Appearance Settings" delay={0}>
                  <div className="space-y-6">
                    {/* Theme Selection */}
                    <div>
                      <h3 className="text-lg font-semibold text-slate-200 mb-4">Theme</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-4 bg-slate-700/30 rounded-lg border border-slate-600/20 hover:border-indigo-500/30 transition-all duration-200 cursor-pointer">
                          <div className="w-full h-20 bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg mb-3"></div>
                          <h4 className="font-medium text-slate-200">Dark</h4>
                          <p className="text-sm text-slate-400">Default dark theme</p>
                        </div>
                        <div className="p-4 bg-slate-700/30 rounded-lg border border-indigo-500/50 transition-all duration-200 cursor-pointer">
                          <div className="w-full h-20 bg-gradient-to-br from-indigo-600 to-cyan-600 rounded-lg mb-3"></div>
                          <h4 className="font-medium text-slate-200">Cosmic</h4>
                          <p className="text-sm text-slate-400">Current theme</p>
                        </div>
                        <div className="p-4 bg-slate-700/30 rounded-lg border border-slate-600/20 hover:border-indigo-500/30 transition-all duration-200 cursor-pointer opacity-50">
                          <div className="w-full h-20 bg-gradient-to-br from-slate-100 to-slate-300 rounded-lg mb-3"></div>
                          <h4 className="font-medium text-slate-200">Light</h4>
                          <p className="text-sm text-slate-400">Coming soon</p>
                        </div>
                      </div>
                    </div>

                    {/* Animation Settings */}
                    <div>
                      <h3 className="text-lg font-semibold text-slate-200 mb-4">Animations</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg">
                          <div>
                            <h4 className="font-medium text-slate-200">Particle Effects</h4>
                            <p className="text-sm text-slate-400">Interactive background particles</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" defaultChecked />
                            <div className="w-11 h-6 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                          </label>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg">
                          <div>
                            <h4 className="font-medium text-slate-200">Smooth Transitions</h4>
                            <p className="text-sm text-slate-400">Page and component animations</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" defaultChecked />
                            <div className="w-11 h-6 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* Display Settings */}
                    <div>
                      <h3 className="text-lg font-semibold text-slate-200 mb-4">Display</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg">
                          <div>
                            <h4 className="font-medium text-slate-200">Compact Mode</h4>
                            <p className="text-sm text-slate-400">Reduce spacing and padding</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" />
                            <div className="w-11 h-6 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                          </label>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg">
                          <div>
                            <h4 className="font-medium text-slate-200">High Contrast</h4>
                            <p className="text-sm text-slate-400">Improve accessibility</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" />
                            <div className="w-11 h-6 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </DashboardCard>
              </motion.div>
            )}

            {/* Integrations Settings */}
            {activeTab === 'integrations' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <DashboardCard title="Integrations" delay={0}>
                  <div className="space-y-6">
                    {/* Connected Apps */}
                    <div>
                      <h3 className="text-lg font-semibold text-slate-200 mb-4">Connected Applications</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg border border-green-500/20">
                          <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-green-600/20 rounded-lg flex items-center justify-center">
                              <Globe className="w-5 h-5 text-green-400" />
                            </div>
                            <div>
                              <h4 className="font-medium text-slate-200">Slack</h4>
                              <p className="text-sm text-slate-400">Team communication</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-3">
                            <span className="text-xs text-green-400 bg-green-400/10 px-2 py-1 rounded-full">Connected</span>
                            <button className="text-xs text-slate-400 hover:text-slate-300">Configure</button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg border border-slate-600/20">
                          <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-blue-600/20 rounded-lg flex items-center justify-center">
                              <Globe className="w-5 h-5 text-blue-400" />
                            </div>
                            <div>
                              <h4 className="font-medium text-slate-200">Microsoft Teams</h4>
                              <p className="text-sm text-slate-400">Video conferencing</p>
                            </div>
                          </div>
                          <button className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-sm rounded-lg transition-colors">
                            Connect
                          </button>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg border border-slate-600/20">
                          <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-orange-600/20 rounded-lg flex items-center justify-center">
                              <Globe className="w-5 h-5 text-orange-400" />
                            </div>
                            <div>
                              <h4 className="font-medium text-slate-200">Jira</h4>
                              <p className="text-sm text-slate-400">Project management</p>
                            </div>
                          </div>
                          <button className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-sm rounded-lg transition-colors">
                            Connect
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* API Access */}
                    <div>
                      <h3 className="text-lg font-semibold text-slate-200 mb-4">API Access</h3>
                      <div className="p-4 bg-slate-700/30 rounded-lg border border-slate-600/20">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h4 className="font-medium text-slate-200">API Key</h4>
                            <p className="text-sm text-slate-400">Use this key to access DayFlow API</p>
                          </div>
                          <button className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-sm rounded-lg transition-colors">
                            Generate New
                          </button>
                        </div>
                        <div className="flex items-center space-x-3">
                          <code className="flex-1 p-3 bg-slate-800/50 rounded-lg text-slate-300 font-mono text-sm">
                            df_sk_1234567890abcdef...
                          </code>
                          <button className="px-3 py-2 bg-slate-600 hover:bg-slate-500 text-slate-200 text-sm rounded-lg transition-colors">
                            Copy
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Webhooks */}
                    <div>
                      <h3 className="text-lg font-semibold text-slate-200 mb-4">Webhooks</h3>
                      <div className="space-y-4">
                        <div className="p-4 bg-slate-700/30 rounded-lg border border-slate-600/20">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-medium text-slate-200">Employee Events</h4>
                            <span className="text-xs text-green-400 bg-green-400/10 px-2 py-1 rounded-full">Active</span>
                          </div>
                          <p className="text-sm text-slate-400 mb-3">https://your-app.com/webhooks/employees</p>
                          <div className="flex space-x-2">
                            <button className="text-xs text-indigo-400 hover:text-indigo-300">Edit</button>
                            <button className="text-xs text-red-400 hover:text-red-300">Delete</button>
                          </div>
                        </div>
                        <button className="w-full p-3 bg-slate-700/30 border border-slate-600/20 rounded-lg text-slate-300 hover:bg-slate-600/30 transition-colors text-sm">
                          + Add New Webhook
                        </button>
                      </div>
                    </div>
                  </div>
                </DashboardCard>
              </motion.div>
            )}

            {/* Default view for other tabs */}
            {!['profile', 'security', 'notifications', 'data', 'appearance', 'integrations'].includes(activeTab) && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <DashboardCard title={`${tabs.find(t => t.id === activeTab)?.label} Settings`} delay={0}>
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-slate-700/50 rounded-xl flex items-center justify-center mx-auto mb-4">
                      {(() => {
                        const tab = tabs.find(t => t.id === activeTab);
                        if (tab?.icon) {
                          const IconComponent = tab.icon;
                          return <IconComponent className="w-8 h-8 text-slate-400" />;
                        }
                        return null;
                      })()}
                    </div>
                    <h3 className="text-lg font-semibold text-slate-200 mb-2">
                      {tabs.find(t => t.id === activeTab)?.label} Settings
                    </h3>
                    <p className="text-slate-400">
                      This section is coming soon. Stay tuned for more customization options!
                    </p>
                  </div>
                </DashboardCard>
              </motion.div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}