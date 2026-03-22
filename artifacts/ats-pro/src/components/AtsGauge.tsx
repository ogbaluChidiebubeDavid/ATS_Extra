import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import confetti from 'canvas-confetti';

interface AtsGaugeProps {
  score: number;
  className?: string;
}

export function AtsGauge({ score, className }: AtsGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  
  useEffect(() => {
    const controls = setTimeout(() => {
      setAnimatedScore(score);
      if (score >= 80) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#00f2fe', '#4facfe', '#667eea', '#764ba2']
        });
      }
    }, 500);
    return () => clearTimeout(controls);
  }, [score]);

  // Determine color based on score
  let colorClass = 'text-gradient-danger';
  let strokeColor = '#f43f5e'; // rose-500
  let label = 'Needs Work';
  
  if (score >= 75) {
    colorClass = 'text-gradient-success';
    strokeColor = '#10b981'; // emerald-500
    label = 'Excellent';
  } else if (score >= 40) {
    colorClass = 'text-gradient-warning';
    strokeColor = '#f59e0b'; // amber-500
    label = 'Average';
  }

  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  return (
    <div className={cn("relative flex flex-col items-center justify-center", className)}>
      <div className="relative w-48 h-48 flex items-center justify-center">
        {/* Background Track */}
        <svg className="absolute inset-0 w-full h-full -rotate-90 transform">
          <circle
            cx="96"
            cy="96"
            r={radius}
            fill="transparent"
            stroke="currentColor"
            strokeWidth="8"
            className="text-white/5"
          />
          {/* Animated Progress */}
          <motion.circle
            cx="96"
            cy="96"
            r={radius}
            fill="transparent"
            stroke={strokeColor}
            strokeWidth="8"
            strokeLinecap="round"
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            style={{ strokeDasharray: circumference }}
            className="drop-shadow-[0_0_10px_rgba(currentColor,0.5)]"
          />
        </svg>
        
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <motion.span 
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className={cn("text-5xl font-display font-bold", colorClass)}
          >
            {Math.round(animatedScore)}
          </motion.span>
          <span className="text-xs text-muted-foreground mt-1 uppercase tracking-wider font-semibold">
            ATS Score
          </span>
        </div>
      </div>
      
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className="mt-4 text-center"
      >
        <span className={cn("px-4 py-1.5 rounded-full border bg-white/5 text-sm font-medium", 
          score >= 75 ? "border-emerald-500/20 text-emerald-400" :
          score >= 40 ? "border-amber-500/20 text-amber-400" :
          "border-rose-500/20 text-rose-400"
        )}>
          {label} Match
        </span>
      </motion.div>
    </div>
  );
}
