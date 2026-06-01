import React from "react";

import { cn } from "@/lib/utils";

import { format } from "date-fns";

import { ScrollArea } from "@/components/ui/scroll-area";

// =====================================================
// SEVERITY STYLES
// =====================================================

const severityStyles = {

  INFO: {

    dot: "bg-cyan-400",

    text: "text-cyan-400"
  },

  WARNING: {

    dot: "bg-yellow-400",

    text: "text-yellow-400"
  },

  ERROR: {

    dot: "bg-red-400",

    text: "text-red-400"
  },

  CRITICAL: {

    dot: "bg-red-500",

    text: "text-red-500"
  }
};

// =====================================================
// COMPONENT
// =====================================================

export default function ActivityTimeline({

  logs = []

}) {

  return (

    <div className="glass-panel rounded-xl p-5">

      {/* ===================================================== */}
      {/* HEADER */}
      {/* ===================================================== */}

      <div className="flex items-center justify-between mb-4">

        <div>

          <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">

            Activity Timeline

          </h3>

          <p className="text-[11px] text-muted-foreground mt-1">

            Live monitoring events and system logs

          </p>

        </div>

        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />

      </div>

      {/* ===================================================== */}
      {/* SCROLL AREA */}
      {/* ===================================================== */}

      <ScrollArea className="h-72 pr-2">

        {/* ===================================================== */}
        {/* EMPTY STATE */}
        {/* ===================================================== */}

        {logs.length === 0 ? (

          <div className="flex flex-col items-center justify-center h-56 text-center">

            <div className="w-12 h-12 rounded-full bg-secondary/50 flex items-center justify-center mb-3">

              <div className="w-3 h-3 rounded-full bg-muted-foreground/40" />

            </div>

            <p className="text-sm text-muted-foreground">

              No recent activity

            </p>

            <p className="text-[11px] text-muted-foreground/70 mt-1">

              Logs will appear here in realtime

            </p>

          </div>

        ) : (

          <div className="space-y-4">

            {logs.map((log, index) => {

              // =============================================
              // STYLES
              // =============================================

              const severity =
                (log.severity || "INFO")
                  .toUpperCase();

              const styles =
                severityStyles[severity]
                || severityStyles.INFO;

              // =============================================
              // UNIQUE KEY
              // =============================================

              const uniqueKey =

                log.log_id
                ||

                `${log.message}-${index}`;

              return (

                <div
                  key={uniqueKey}

                  className="flex gap-3 items-start group"
                >

                  {/* ===================================== */}
                  {/* TIMELINE */}
                  {/* ===================================== */}

                  <div className="flex flex-col items-center pt-1">

                    <div
                      className={cn(

                        "w-2.5 h-2.5 rounded-full flex-shrink-0 shadow-lg",

                        styles.dot
                      )}
                    />

                    {index !== logs.length - 1 && (

                      <div className="w-px flex-1 min-h-[40px] bg-border/50 mt-1" />

                    )}

                  </div>

                  {/* ===================================== */}
                  {/* CONTENT */}
                  {/* ===================================== */}

                  <div className="flex-1 min-w-0 pb-2">

                    {/* HEADER */}

                    <div className="flex items-center gap-2 flex-wrap">

                      <span
                        className={cn(

                          "text-[10px] font-semibold uppercase tracking-wide",

                          styles.text
                        )}
                      >

                        {severity}

                      </span>

                      {log.log_type && (

                        <span className="text-[10px] px-2 py-0.5 rounded bg-secondary/60 text-muted-foreground">

                          {log.log_type}

                        </span>

                      )}

                    </div>

                    {/* MESSAGE */}

                    <p className="text-xs text-foreground leading-relaxed mt-1 break-words">

                      {log.message || "No message"}

                    </p>

                    {/* DETAILS */}

                    {log.details && (

                      <p className="text-[11px] text-muted-foreground mt-1 break-words">

                        {log.details}

                      </p>

                    )}

                    {/* TIMESTAMP */}

                    <p className="text-[10px] text-muted-foreground font-mono mt-2">

                      {log.created_at

                        ? format(

                            new Date(log.created_at),

                            "HH:mm:ss · MMM dd"
                          )

                        : "--"}

                    </p>

                  </div>

                </div>
              );
            })}

          </div>
        )}

      </ScrollArea>

    </div>
  );
}