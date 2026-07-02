import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Monitor,
  FileText,
  AlertTriangle,
  Settings,
  Radio,
  ChevronLeft,
  ChevronRight,
  Bot,
  LogOut,
  Play,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

//                                                                    ^^^  add Bot

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/monitoring', label: 'Monitoring', icon: Monitor },
  { path: '/logs', label: 'System Logs', icon: FileText },
  { path: '/alerts', label: 'Alerts', icon: AlertTriangle },
  { path: '/settings', label: 'Settings', icon: Settings },
  { path: "/assistant",  icon: Bot,              label: "AI Assistant" },
];

export default function Sidebar({ collapsed, onToggle }) {
  const location = useLocation();
  const [running, setRunning] = useState(false);
  const [toast, setToast] = useState('');

  const handleRunNow = async () => {
    if (running) return;
    setRunning(true);
    setToast('');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/monitor/run', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setToast('✅ Cycle triggered!');
      } else {
        setToast(`❌ ${data.error || 'Failed'}`);
      }
    } catch {
      setToast('❌ Network error');
    } finally {
      setRunning(false);
      setTimeout(() => setToast(''), 4000);
    }
  };

  return (
    <aside className={cn(
      "fixed left-0 top-0 h-full z-50 flex flex-col transition-all duration-300 border-r border-border/50",
      "bg-sidebar",
      collapsed ? "w-16" : "w-60"
    )}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-border/50">
        <div className="relative flex-shrink-0">
          <Radio className="w-7 h-7 text-primary" />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-accent rounded-full animate-pulse-glow" />
        </div>
        {!collapsed && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
            className="overflow-hidden"
          >
            <h1 className="text-sm font-bold tracking-wide text-foreground">NET MONITOR</h1>
            <p className="text-[10px] font-mono text-muted-foreground tracking-widest">CISCO INFRA v2.0</p>
          </motion.div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative",
                isActive 
                  ? "bg-primary/10 text-primary" 
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              )}
            >
              {isActive && (
                <motion.div 
                  layoutId="sidebar-active"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-primary rounded-r-full"
                />
              )}
              <item.icon className={cn("w-5 h-5 flex-shrink-0", isActive && "drop-shadow-[0_0_6px_hsl(185_80%_50%/0.6)]")} />
              {!collapsed && (
                <span className="text-sm font-medium truncate">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Run Now button */}
      <div className="px-2 mb-1">
        <button
          onClick={handleRunNow}
          disabled={running}
          title="Run monitoring cycle now"
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group",
            "text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10",
            running && "opacity-60 cursor-not-allowed"
          )}
        >
          {running
            ? <Loader2 className="w-5 h-5 flex-shrink-0 animate-spin" />
            : <Play className="w-5 h-5 flex-shrink-0" />
          }
          {!collapsed && (
            <span className="text-sm font-medium truncate">
              {running ? 'Running…' : 'Run Now'}
            </span>
          )}
        </button>
        {!collapsed && toast && (
          <p className="text-[11px] px-3 pb-1 text-muted-foreground">{toast}</p>
        )}
      </div>

      {/* Logout button */}
      <button
        onClick={() => {
          localStorage.removeItem("token");
          localStorage.removeItem("username");
          localStorage.removeItem("role");
          window.location.href = "/login";
        }}
        className={cn(
          "flex items-center gap-3 px-3 py-2.5 mx-2 mb-2 rounded-lg transition-all duration-200 group text-red-400 hover:text-red-300 hover:bg-red-500/10"
        )}
      >
        <LogOut className="w-5 h-5 flex-shrink-0" />
        {!collapsed && (
          <span className="text-sm font-medium truncate">Logout</span>
        )}
      </button>

      {/* Collapse toggle */}
      <button 
        onClick={onToggle}
        className="flex items-center justify-center h-12 border-t border-border/50 text-muted-foreground hover:text-foreground transition-colors"
      >
        {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>
    </aside>
  );
}