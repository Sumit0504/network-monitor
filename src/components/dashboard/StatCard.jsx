import React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export default function StatCard({ title, value, subtitle, icon: Icon, accentColor = 'primary', delay = 0 }) {
  const colorMap = {
    primary: { bg: 'bg-primary/10', text: 'text-primary', border: 'border-primary/20', glow: 'glow-cyan' },
    accent: { bg: 'bg-accent/10', text: 'text-accent', border: 'border-accent/20', glow: 'glow-green' },
    destructive: { bg: 'bg-destructive/10', text: 'text-destructive', border: 'border-destructive/20', glow: 'glow-red' },
    warning: { bg: 'bg-chart-3/10', text: 'text-chart-3', border: 'border-chart-3/20', glow: 'glow-yellow' },
  };

  const colors = colorMap[accentColor] || colorMap.primary;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay * 0.1, duration: 0.4 }}
      className={cn(
        "glass-panel rounded-xl p-5 relative overflow-hidden",
        colors.glow
      )}
    >
      <div className={cn("absolute top-0 right-0 w-24 h-24 rounded-full opacity-5 -translate-y-6 translate-x-6", colors.bg)} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{title}</p>
          <p className={cn("text-2xl font-bold mt-1 font-mono", colors.text)}>{value}</p>
          {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={cn("p-2.5 rounded-lg", colors.bg)}>
            <Icon className={cn("w-5 h-5", colors.text)} />
          </div>
        )}
      </div>
    </motion.div>
  );
}