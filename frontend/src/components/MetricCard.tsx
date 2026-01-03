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
    up: 'text-green-400',
    down: 'text-red-400',
    neutral: 'text-neural-400'
  };

  const trendBg = {
    up: 'bg-green-500/20',
    down: 'bg-red-500/20',
    neutral: 'bg-neural-500/20'
  };

  return (
    <motion.div
      className="relative bg-neural-800/30 backdrop-blur-md border border-neural-600/30 rounded-xl p-4 hover:border-primary-500/40 transition-all duration-300 group"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ scale: 1.02 }}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-neural-400 text-sm font-medium mb-1">{title}</p>
          <p className="text-2xl font-display font-bold text-neural-100 mb-2">{value}</p>
          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${trendBg[trend]} ${trendColors[trend]}`}>
            {change}
          </div>
        </div>
        
        <div className="flex-shrink-0 ml-4">
          <div className="w-12 h-12 bg-primary-500/20 rounded-lg flex items-center justify-center group-hover:bg-primary-500/30 transition-colors">
            <Icon className="w-6 h-6 text-primary-400" />
          </div>
        </div>
      </div>
      
      {/* Subtle animation line */}
      <motion.div 
        className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-primary-500 to-cyber-400 rounded-full"
        initial={{ width: 0 }}
        animate={{ width: '100%' }}
        transition={{ duration: 1, delay: delay + 0.5 }}
      />
    </motion.div>
  );
}