'use client'

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface DashboardCardProps {
  title: string;
  children: ReactNode;
  className?: string;
  delay?: number;
}

export default function DashboardCard({ 
  title, 
  children, 
  className = '', 
  delay = 0 
}: DashboardCardProps) {
  return (
    <motion.div
      className={`
        relative bg-neural-800/30 backdrop-blur-md border border-neural-600/30 
        rounded-2xl p-6 hover:border-primary-500/40 transition-all duration-300
        hover:shadow-xl hover:shadow-primary-500/20 group
        ${className}
      `}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay }}
      whileHover={{ y: -5 }}
    >
      {/* Subtle glow effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-cyber-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <div className="relative z-10">
        <h3 className="text-lg font-display font-semibold text-neural-100 mb-4 group-hover:text-primary-300 transition-colors">
          {title}
        </h3>
        {children}
      </div>
      
      {/* Corner accent */}
      <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-primary-500/20 to-transparent rounded-tr-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </motion.div>
  );
}