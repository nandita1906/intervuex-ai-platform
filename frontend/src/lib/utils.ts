/**
 * Utility functions - cn helper for class merging.
 */

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format a date string to readable format.
 */
export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Format score to display string.
 */
export function formatScore(score: number): string {
  return score.toFixed(1);
}

/**
 * Get grade color class.
 */
export function getGradeColor(grade: string): string {
  const colors: Record<string, string> = {
    'A+': 'text-emerald-400',
    'A': 'text-emerald-500',
    'B': 'text-blue-400',
    'C': 'text-yellow-400',
    'D': 'text-orange-400',
    'F': 'text-red-400',
  };
  return colors[grade] || 'text-muted-foreground';
}

/**
 * Get score color based on value.
 */
export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-emerald-400';
  if (score >= 60) return 'text-blue-400';
  if (score >= 40) return 'text-yellow-400';
  return 'text-red-400';
}

/**
 * Get difficulty label and color.
 */
export function getDifficultyInfo(level: string): { label: string; color: string } {
  const map: Record<string, { label: string; color: string }> = {
    easy: { label: 'Easy', color: 'bg-emerald-500/20 text-emerald-400' },
    medium: { label: 'Medium', color: 'bg-yellow-500/20 text-yellow-400' },
    hard: { label: 'Hard', color: 'bg-orange-500/20 text-orange-400' },
    expert: { label: 'Expert', color: 'bg-red-500/20 text-red-400' },
  };
  return map[level] || { label: level, color: 'bg-muted text-muted-foreground' };
}
