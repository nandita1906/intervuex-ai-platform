/**
 * VoiceVisualizer - Animated waveform that shows when AI or user is speaking.
 * Displays a pulsing/waveform animation to indicate active speech.
 */

import { } from 'react';
import { motion } from 'framer-motion';

interface VoiceVisualizerProps {
  isActive: boolean;
  type: 'ai' | 'user';
  className?: string;
}

export function VoiceVisualizer({ isActive, type, className = '' }: VoiceVisualizerProps) {
  const barCount = 5;
  const color = type === 'ai' ? 'bg-violet-500' : 'bg-emerald-500';

  return (
    <div className={`flex items-center justify-center gap-1 h-8 ${className}`}>
      {Array.from({ length: barCount }).map((_, i) => (
        <motion.div
          key={i}
          className={`w-1 rounded-full ${color}`}
          animate={
            isActive
              ? {
                  height: [8, 20 + Math.random() * 12, 8, 16 + Math.random() * 16, 8],
                }
              : { height: 4 }
          }
          transition={
            isActive
              ? {
                  duration: 0.8 + Math.random() * 0.4,
                  repeat: Infinity,
                  delay: i * 0.1,
                  ease: 'easeInOut',
                }
              : { duration: 0.3 }
          }
        />
      ))}
    </div>
  );
}
