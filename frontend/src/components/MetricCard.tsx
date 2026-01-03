'use client'

import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | React.ReactNode;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  icon: LucideIcon;
  delay?: number;
}

export default function MetricCard({ 
  title, 
  value, 
  change, 
  trend, 
  icon: Icon,
  delay = 0 
}: MetricCardProps) {
  const trendColors = {
    up: 'text-green-600',
    down: 'text-red-600',
    neutral: 'text-slate-600'
  };

  const trendBg = {
    up: 'bg-green-100',
    down: 'bg-red-100',
    neutral: 'bg-slate-100'
  };

  return (
    <motion.div
      className="relative bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl p-4 hover:border-indigo-300/60 transition-all duration-300 group shadow-sm hover:shadow-lg"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ scale: 1.02 }}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-slate-600 text-sm font-medium mb-1">{title}</p>
          <p className="text-2xl font-display font-bold text-slate-800 mb-2">{value}</p>
          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${trendBg[trend]} ${trendColors[trend]}`}>
            {change}
          </div>
        </div>
        
        <div className="flex-shrink-0 ml-4">
          <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center group-hover:bg-indigo-200 transition-colors">
            <Icon className="w-6 h-6 text-indigo-600" />
          </div>
        </div>
      </div>
      
      {/* Subtle animation line */}
      <motion.div 
        className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full"
        initial={{ width: 0 }}
        animate={{ width: '100%' }}
        transition={{ duration: 1, delay: delay + 0.5 }}
      />
    </motion.div>
  );
}