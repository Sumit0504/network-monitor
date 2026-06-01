import React from "react";

import {
  AlertTriangle,
  Flame,
  Cpu
} from "lucide-react";

import { motion } from "framer-motion";

export default function AlertCenter({

  alerts = []

}) {

  // =====================================================
  // NO ALERTS
  // =====================================================

  if (alerts.length === 0) {

    return (

      <div className="glass-panel rounded-xl p-6">

        <h3 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider">

          Active Alerts

        </h3>

        <div className="text-sm text-muted-foreground text-center py-8">

          No active alerts

        </div>

      </div>
    );
  }

  // =====================================================
  // UI
  // =====================================================

  return (

    <motion.div
      initial={{
        opacity: 0,
        y: 20
      }}

      animate={{
        opacity: 1,
        y: 0
      }}

      className="glass-panel rounded-xl p-6"
    >

      {/* HEADER */}

      <div className="flex items-center justify-between mb-5">

        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">

          Active Alerts

        </h3>

        <div className="px-2 py-1 rounded-md bg-red-500/10 text-red-400 text-xs font-semibold">

          {alerts.length}

        </div>

      </div>

      {/* ALERTS */}

      <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">

        {alerts.map((alert, index) => (

          <motion.div
            key={alert.alert_id}

            initial={{
              opacity: 0,
              x: 20
            }}

            animate={{
              opacity: 1,
              x: 0
            }}

            transition={{
              delay: index * 0.05
            }}

            className={`rounded-xl border p-4

            ${
              alert.severity === "CRITICAL"

                ? "bg-red-500/10 border-red-500/30"

              : "bg-yellow-500/10 border-yellow-500/30"
            }`}
          >

            {/* TOP */}

            <div className="flex items-start justify-between gap-3">

              <div className="flex items-start gap-3">

                {/* ICON */}

                <div
                  className={`p-2 rounded-lg

                  ${
                    alert.severity === "CRITICAL"

                      ? "bg-red-500/20"

                      : "bg-yellow-500/20"
                  }`}
                >

                  {

                    alert.metric_type === "TEMPERATURE"

                      ? (

                        <Flame className="w-4 h-4 text-red-400" />

                      )

                    : alert.metric_type === "CPU"

                      ? (

                        <Cpu className="w-4 h-4 text-yellow-400" />

                      )

                    : (

                        <AlertTriangle className="w-4 h-4 text-yellow-400" />
                    )
                  }

                </div>

                {/* TEXT */}

                <div>

                  <p className="text-sm font-semibold text-white">

                    {alert.metric_type}

                  </p>

                  <p className="text-xs text-muted-foreground mt-1">

                    {alert.message}

                  </p>

                </div>

              </div>

              {/* BADGE */}

              <div
                className={`text-[10px] px-2 py-1 rounded-md font-bold

                ${
                  alert.severity === "CRITICAL"

                    ? "bg-red-500 text-white"

                    : "bg-yellow-500 text-black"
                }`}
              >

                {alert.severity}

              </div>

            </div>

            {/* FOOTER */}

            <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">

              <span>

                Value: {alert.metric_value}

              </span>

              <span>

                {
                  new Date(
                    alert.created_at
                  ).toLocaleTimeString()
                }

              </span>

            </div>

          </motion.div>
        ))}

      </div>

    </motion.div>
  );
}