'use client'

import { motion } from 'framer-motion';
import { useMemo } from 'react';

export default function FloatingElements() {
  // Generate consistent random values that won't change between server and client
  const floatingElements = useMemo(() => {
    const elements = [];
    for (let i = 0; i < 8; i++) {
      elements.push({
        id: i,
        left: 20 + (i * 10) % 80, // Deterministic positioning
        top: 10 + (i * 15) % 80,
        duration: 10 + (i % 3) * 5,
        delay: i * 0.5,
        color: i % 3 === 0 ? 'bg-indigo-500' : i % 3 === 1 ? 'bg-cyan-500' : 'bg-orange-500'
      });
    }
    return elements;
  }, []);

  const largeElements = useMemo(() => {
    const elements = [];
    for (let i = 0; i < 4; i++) {
      elements.push({
        id: i,
        left: 25 + (i * 20),
        top: 30 + (i * 15),
        duration: 20 + (i * 2),
        delay: i * 2,
        gradient: i % 2 === 0 ? 'bg-gradient-to-br from-indigo-500 to-cyan-500' : 'bg-gradient-to-br from-cyan-500 to-orange-500'
      });
    }
    return elements;
  }, []);

  const lines = useMemo(() => {
    const lineElements = [];
    for (let i = 0; i < 6; i++) {
      lineElements.push({
        id: i,
        x1: `${10 + (i * 15)}%`,
        y1: `${20 + (i * 10)}%`,
        x2: `${30 + (i * 12)}%`,
        y2: `${40 + (i * 8)}%`,
        duration: 3 + (i * 0.5),
        delay: i * 0.8
      });
    }
    return lineElements;
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
      {/* Floating geometric shapes */}
      {floatingElements.map((element) => (
        <motion.div
          key={element.id}
          className="absolute"
          style={{
            left: `${element.left}%`,
            top: `${element.top}%`,
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, 10 - element.id, 0],
            rotate: [0, 360],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: element.duration,
            repeat: Infinity,
            ease: "easeInOut",
            delay: element.delay,
          }}
        >
          <div 
            className={`w-4 h-4 rounded-full opacity-20 ${element.color}`}
            style={{
              filter: 'blur(1px)',
            }}
          />
        </motion.div>
      ))}
      
      {/* Larger floating elements */}
      {largeElements.map((element) => (
        <motion.div
          key={`large-${element.id}`}
          className="absolute opacity-10"
          style={{
            left: `${element.left}%`,
            top: `${element.top}%`,
          }}
          animate={{
            y: [0, -50, 0],
            rotate: [0, 180, 360],
            scale: [0.8, 1.2, 0.8],
          }}
          transition={{
            duration: element.duration,
            repeat: Infinity,
            ease: "easeInOut",
            delay: element.delay,
          }}
        >
          <div 
            className={`w-16 h-16 rounded-lg ${element.gradient}`}
            style={{
              filter: 'blur(2px)',
            }}
          />
        </motion.div>
      ))}
      
      {/* Connecting lines */}
      <svg className="absolute inset-0 w-full h-full opacity-5">
        <defs>
          <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="50%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#ed7318" />
          </linearGradient>
        </defs>
        {lines.map((line) => (
          <motion.line
            key={line.id}
            x1={line.x1}
            y1={line.y1}
            x2={line.x2}
            y2={line.y2}
            stroke="url(#lineGradient)"
            strokeWidth="1"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.3 }}
            transition={{
              duration: line.duration,
              repeat: Infinity,
              repeatType: "reverse",
              delay: line.delay,
            }}
          />
        ))}
      </svg>
    </div>
  );
}