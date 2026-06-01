import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Home, Terminal, ArrowLeft } from 'lucide-react';

export default function PageNotFound() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-background text-foreground font-sans overflow-hidden">
      {/* Background glowing effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[100px] animate-pulse-glow" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-destructive/10 rounded-full blur-[100px] animate-pulse-glow" style={{ animationDelay: '1s' }} />

      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />

      <div className="glass-panel relative z-10 max-w-md w-full mx-4 p-8 rounded-xl border border-border glow-red text-center">
        {/* Terminal Header */}
        <div className="flex items-center gap-2 px-4 py-2 bg-muted/50 border-b border-border rounded-t-lg text-xs font-mono text-muted-foreground -mx-8 -mt-8 mb-6">
          <Terminal className="w-3.5 h-3.5 text-destructive" />
          <span>SYSTEM_ERROR_LOG</span>
          <div className="ml-auto flex gap-1.5">
            <span className="w-2 h-2 rounded-full bg-destructive/40" />
            <span className="w-2 h-2 rounded-full bg-yellow-500/40" />
            <span className="w-2 h-2 rounded-full bg-green-500/40" />
          </div>
        </div>

        {/* Icon */}
        <div className="inline-flex p-4 bg-destructive/10 rounded-full border border-destructive/20 text-destructive mb-6 animate-bounce">
          <AlertTriangle className="w-12 h-12" />
        </div>

        {/* Status */}
        <h1 className="text-6xl font-black tracking-widest font-mono text-transparent bg-clip-text bg-gradient-to-r from-destructive to-amber-500 mb-2">
          404
        </h1>
        <h2 className="text-xl font-bold mb-4 tracking-tight">
          ROUTE_NOT_FOUND
        </h2>

        {/* Description */}
        <p className="text-sm text-muted-foreground mb-8 leading-relaxed font-mono bg-muted/30 p-4 rounded border border-border/50 text-left">
          <span className="text-destructive font-bold">&gt; ERROR:</span> Requested node could not be resolved in the network topology. The route is invalid or has been decommissioned.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/"
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 border border-primary/20"
          >
            <Home className="w-4 h-4" />
            <span>Return to Dashboard</span>
          </Link>
          <button
            onClick={() => window.history.back()}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-secondary text-secondary-foreground font-semibold rounded-lg hover:bg-secondary/80 hover:text-foreground transition-all border border-border"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go Back</span>
          </button>
        </div>
      </div>
    </div>
  );
}
