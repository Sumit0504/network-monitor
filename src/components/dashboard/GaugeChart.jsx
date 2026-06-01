import React from 'react';
import { cn } from '@/lib/utils';

export default function GaugeChart({ value = 0, label, size = 120, strokeWidth = 8 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(Math.max(value, 0), 100);
  const offset = circumference - (progress / 100) * circumference;

  const getColor = (val) => {
    if (val >= 90) return 'hsl(0, 72%, 55%)';
    if (val >= 70) return 'hsl(45, 90%, 55%)';
    return 'hsl(185, 80%, 50%)';
  };

  const color = getColor(progress);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="hsl(220, 15%, 16%)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
            style={{ filter: `drop-shadow(0 0 6px ${color})` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold font-mono text-foreground">{progress}%</span>
        </div>
      </div>
      {label && <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</span>}
    </div>
  );
}