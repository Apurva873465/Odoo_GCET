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
        relative bg-white/80 backdrop-blur-md border border-indigo-200/60 
        rounded-2xl p-6 hover:border-indigo-300/80 transition-all duration-300
        hover:shadow-xl hover:shadow-indigo-200/20 group
        ${className}
      `}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay }}
      whileHover={{ y: -5 }}
    >
      {/* Subtle glow effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-100/30 to-cyan-100/30 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <div className="relative z-10">
        <h3 className="text-lg font-display font-semibold text-slate-800 mb-4 group-hover:text-indigo-700 transition-colors">
          {title}
        </h3>
        {children}
      </div>
      
      {/* Corner accent */}
      <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-indigo-200/40 to-transparent rounded-tr-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </motion.div>
  );
}