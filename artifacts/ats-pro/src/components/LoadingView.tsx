import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ScanSearch, FileText, Sparkles, Send } from 'lucide-react';

interface LoadingViewProps {
  type: 'analyze' | 'rewrite' | 'coverLetter';
}

export function LoadingView({ type }: LoadingViewProps) {
  const [textIndex, setTextIndex] = useState(0);

  const texts = {
    analyze: [
      "Connecting to ATS algorithm...",
      "Extracting keywords from job description...",
      "Scanning your CV for matches...",
      "Calculating your applicant score...",
      "Almost done..."
    ],
    rewrite: [
      "Booting up AI editor...",
      "Injecting missing keywords...",
      "Optimizing phrasing for ATS parsers...",
      "Polishing professional tone...",
      "Finalizing your new CV..."
    ],
    coverLetter: [
      "Analyzing your unique experience...",
      "Aligning with job requirements...",
      "Crafting a compelling narrative...",
      "Formatting as a professional letter...",
      "Applying final touches..."
    ]
  };

  const currentTexts = texts[type];
  const Icon = type === 'analyze' ? ScanSearch : type === 'rewrite' ? FileText : Send;

  useEffect(() => {
    const interval = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % currentTexts.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [currentTexts.length]);

  return (
    <div className="flex flex-col items-center justify-center py-20 min-h-[50vh]">
      <motion.div
        animate={{ 
          scale: [1, 1.2, 1],
          rotate: [0, 180, 360]
        }}
        transition={{ 
          duration: 3, 
          ease: "easeInOut", 
          repeat: Infinity 
        }}
        className="w-24 h-24 rounded-full bg-gradient-to-tr from-primary/20 to-accent/20 border border-primary/30 flex items-center justify-center mb-8 shadow-[0_0_50px_rgba(168,85,247,0.2)]"
      >
        <Sparkles className="w-10 h-10 text-primary animate-pulse" />
      </motion.div>
      
      <div className="h-8 overflow-hidden relative w-full max-w-md text-center">
        <motion.p
          key={textIndex}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
          className="text-lg font-medium text-foreground absolute inset-0"
        >
          {currentTexts[textIndex]}
        </motion.p>
      </div>
      
      <div className="w-64 h-1.5 bg-white/5 rounded-full mt-6 overflow-hidden">
        <motion.div 
          className="h-full bg-gradient-to-r from-primary to-accent"
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 10, ease: "linear" }}
        />
      </div>
    </div>
  );
}
