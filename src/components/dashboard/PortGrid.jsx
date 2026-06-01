import React from 'react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export default function PortGrid({ ports = [], title = "Ports" }) {
  const statusColors = {
    up: 'bg-accent',
    down: 'bg-destructive/60',
    empty: 'bg-muted-foreground/20',
  };

  return (
    <div className="glass-panel rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">{title}</h3>
        <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-accent" /> Up</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-destructive/60" /> Down</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-muted-foreground/20" /> Empty</span>
        </div>
      </div>
      <TooltipProvider>
        <div className="grid grid-cols-12 gap-1.5">
          {ports.map((port, i) => (
            <Tooltip key={port.id || i}>
              <TooltipTrigger>
                <div className={cn(
                  "w-full aspect-square rounded-sm transition-all duration-200 hover:scale-125 cursor-pointer",
                  statusColors[port.status] || statusColors.empty
                )} />
              </TooltipTrigger>
              <TooltipContent side="top" className="bg-card border-border text-xs font-mono">
                <p className="font-semibold">{port.port_name}</p>
                {port.alias && <p className="text-muted-foreground">{port.alias}</p>}
                <p className="capitalize">{port.status}</p>
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
      </TooltipProvider>
      {ports.length === 0 && (
        <p className="text-xs text-muted-foreground text-center py-4">No ports discovered</p>
      )}
    </div>
  );
}