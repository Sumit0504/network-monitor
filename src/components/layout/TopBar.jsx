import React, {
  useState,
  useEffect
} from "react";

import {
  Bell,
  Wifi,
  Clock
} from "lucide-react";

import { Badge } from "@/components/ui/badge";

export default function TopBar() {

  // =====================================================
  // CLOCK
  // =====================================================

  const [time, setTime] =
    useState(new Date());

  useEffect(() => {

    const interval = setInterval(() => {

      setTime(new Date());

    }, 1000);

    return () =>
      clearInterval(interval);

  }, []);

  // =====================================================
  // TEMP ALERT STATE
  // =====================================================

  const alerts = [];

  const unresolvedCount =
    alerts.length;

  // =====================================================
  // UI
  // =====================================================

  return (

    <header className="h-16 border-b border-border/50 flex items-center justify-between px-6 glass-panel sticky top-0 z-40">

      {/* LEFT */}

      <div className="flex items-center gap-3">

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/10 border border-accent/20">

          <Wifi className="w-3.5 h-3.5 text-accent" />

          <span className="text-xs font-mono text-accent font-medium">

            LIVE

          </span>

          <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse-glow" />

        </div>

      </div>

      {/* RIGHT */}

      <div className="flex items-center gap-4">

        {/* CLOCK */}

        <div className="flex items-center gap-2 text-muted-foreground">

          <Clock className="w-4 h-4" />

          <span className="text-sm font-mono">

            {time.toLocaleTimeString(
              "en-US",
              {
                hour12: false
              }
            )}

          </span>

        </div>

        {/* ALERTS */}

        <div className="relative">

          <Bell className="w-5 h-5 text-muted-foreground" />

          {unresolvedCount > 0 && (

            <Badge className="absolute -top-2 -right-2 h-4 min-w-4 flex items-center justify-center p-0 px-1 text-[10px] bg-destructive text-destructive-foreground border-0">

              {unresolvedCount}

            </Badge>
          )}

        </div>

      </div>

    </header>
  );
}