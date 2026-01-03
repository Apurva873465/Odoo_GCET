'use client'

import { motion } from 'framer-motion';
import { 
  Users, 
  Calendar, 
  BarChart3, 
  Network, 
  GraduationCap, 
  DollarSign,
  Home,
  Settings,
  LogOut,
  User
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

const navItems = [
  { icon: Home, label: 'Dashboard', href: '/' },
  { icon: Users, label: 'Employee Hub', href: '/employees' },
  { icon: Calendar, label: 'Attendance', href: '/attendance' },
  { icon: BarChart3, label: 'Analytics', href: '/analytics' },
  { icon: Network, label: 'Collaboration', href: '/collaboration' },
  { icon: GraduationCap, label: 'Growth', href: '/growth' },
  { icon: DollarSign, label: 'Payroll Ready', href: '/payroll' },
  { icon: Settings, label: 'Settings', href: '/settings' },
];

export default function Navigation() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <motion.nav 
      className="fixed left-6 top-1/2 -translate-y-1/2 z-50"
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.2 }}
    >
      <div className="bg-white/90 backdrop-blur-md border border-indigo-200/60 rounded-2xl p-4 shadow-xl">
        {/* User Profile */}
        <motion.div
          className="mb-6 p-3 bg-slate-50 rounded-xl border border-slate-200"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex flex-col items-center text-center">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-cyan-500 rounded-lg flex items-center justify-center text-white font-bold text-sm mb-2">
              {user?.avatar || user?.name?.charAt(0) || 'U'}
            </div>
            <p className="text-xs text-slate-700 font-medium truncate w-full">{user?.name}</p>
            <p className="text-xs text-slate-500 truncate w-full">{user?.role}</p>
          </div>
        </motion.div>

        <div className="flex flex-col space-y-4">
          {navItems.map((item, index) => (
            <motion.a
              key={item.href}
              href={item.href}
              className="group relative flex items-center justify-center w-12 h-12 rounded-xl bg-slate-100 hover:bg-indigo-100 transition-all duration-300 shadow-sm hover:shadow-md"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 + 0.3 }}
            >
              <item.icon className="w-5 h-5 text-slate-600 group-hover:text-indigo-600 transition-colors" />
              
              {/* Tooltip */}
              <div className="absolute left-full ml-4 px-3 py-2 bg-slate-800 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-lg">
                {item.label}
                <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-800" />
              </div>
            </motion.a>
          ))}
          
          {/* Logout Button */}
          <motion.button
            onClick={handleLogout}
            className="group relative flex items-center justify-center w-12 h-12 rounded-xl bg-red-50 hover:bg-red-100 transition-all duration-300 mt-4 shadow-sm hover:shadow-md"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: navItems.length * 0.1 + 0.4 }}
          >
            <LogOut className="w-5 h-5 text-red-600 group-hover:text-red-700 transition-colors" />
            
            {/* Tooltip */}
            <div className="absolute left-full ml-4 px-3 py-2 bg-slate-800 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-lg">
              Logout
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-800" />
            </div>
          </motion.button>
        </div>
      </div>
    </motion.nav>
  );
}