'use client'

import { motion } from 'framer-motion';
import { Search, Home, ArrowLeft } from 'lucide-react';
import AtmosphericBackground from '@/components/AtmosphericBackground';
import FloatingElements from '@/components/FloatingElements';

export default function NotFound() {
  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center">
      <AtmosphericBackground />
      <FloatingElements />
      
      <div className="relative z-10 text-center max-w-lg mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* 404 Animation */}
          <motion.div
            className="mb-8"
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          >
            <h1 className="text-8xl font-display font-bold bg-gradient-to-r from-indigo-300 to-cyan-300 bg-clip-text text-transparent mb-4">
              404
            </h1>
          </motion.div>
          
          <div className="w-16 h-16 bg-slate-700/50 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Search className="w-8 h-8 text-slate-400" />
          </div>
          
          <h2 className="text-2xl font-display font-bold text-slate-100 mb-4">
            Page Not Found
          </h2>
          
          <p className="text-slate-400 mb-8 leading-relaxed">
            The page you're looking for doesn't exist in our workforce intelligence system. 
            It might have been moved, deleted, or you entered the wrong URL.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.a
              href="/"
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-colors duration-200 flex items-center justify-center space-x-2"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Home className="w-4 h-4" />
              <span>Go Home</span>
            </motion.a>
            
            <motion.button
              onClick={() => window.history.back()}
              className="px-6 py-3 bg-slate-700/50 hover:bg-slate-600/50 text-slate-200 rounded-xl font-medium transition-colors duration-200 border border-slate-600/30 flex items-center justify-center space-x-2"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Go Back</span>
            </motion.button>
          </div>
          
          {/* Suggested Pages */}
          <div className="mt-12 p-6 bg-slate-800/30 backdrop-blur-md border border-slate-600/30 rounded-2xl">
            <h3 className="text-lg font-semibold text-slate-200 mb-4">
              Popular Pages
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <a href="/employees" className="text-slate-400 hover:text-indigo-400 transition-colors">
                Employee Hub
              </a>
              <a href="/analytics" className="text-slate-400 hover:text-indigo-400 transition-colors">
                Analytics
              </a>
              <a href="/collaboration" className="text-slate-400 hover:text-indigo-400 transition-colors">
                Collaboration
              </a>
              <a href="/settings" className="text-slate-400 hover:text-indigo-400 transition-colors">
                Settings
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}