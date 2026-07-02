import React from "react";

import {

  Server,
  Router,
  Wifi,
  AlertTriangle

} from "lucide-react";

import {

  motion

} from "framer-motion";

import {

  cn

} from "@/lib/utils";

import {

  useNavigate

} from "react-router-dom";

// =====================================================
// DEVICE NODE
// =====================================================

function DeviceNode({

  sw,
  x,
  y

}) {

  const navigate =
    useNavigate();

  // =====================================================
  // STATUS COLORS
  // =====================================================

  const statusStyles = {

    ONLINE:
      "border-green-500/40 bg-green-500/10 text-green-400",

    OFFLINE:
      "border-red-500/40 bg-red-500/10 text-red-400",

    WARNING:
      "border-yellow-500/40 bg-yellow-500/10 text-yellow-400",

    CRITICAL:
      "border-red-500/40 bg-red-500/10 text-red-400"
  };

  const statusDots = {

    ONLINE:
      "bg-green-400",

    OFFLINE:
      "bg-red-400",

    WARNING:
      "bg-yellow-400",

    CRITICAL:
      "bg-red-400"
  };

  // =====================================================
  // ICON
  // =====================================================

  const Icon =
    sw.switch_type === "CORE"
      ? Server
      : Router;

  // =====================================================
  // UI
  // =====================================================

  return (

    <motion.div

      initial={{
        scale: 0,
        opacity: 0
      }}

      animate={{
        scale: 1,
        opacity: 1
      }}

      transition={{
        type: "spring",
        stiffness: 200
      }}

      whileHover={{
        scale: 1.08
      }}

      onClick={() =>
        navigate(
          `/switch/${sw.switch_id}`
        )
      }

      className="absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2"
      style={{
        left: `${x}%`,
        top: `${y}%`
      }}
    >

      <div
        className={cn(
          "relative rounded-2xl border-2 p-4 backdrop-blur-xl transition-all duration-300 shadow-lg",
          statusStyles[sw.status]
        )}
      >

        {/* STATUS DOT */}

        <span
          className={cn(
            "absolute -top-1 -right-1 w-3 h-3 rounded-full animate-pulse",
            statusDots[sw.status]
          )}
        />

        {/* ICON */}

        <Icon className="w-7 h-7 mx-auto" />

      </div>

      {/* LABEL */}

      <div className="mt-2 text-center">

        <p className="text-xs font-bold text-white">

          {sw.switch_name}

        </p>

        <p className="text-[10px] text-muted-foreground font-mono">

          {sw.ip_address}

        </p>

      </div>

    </motion.div>
  );
}

// =====================================================
// MAIN TOPOLOGY
// =====================================================

export default function NetworkTopology({

  switches = []

}) {

  // =====================================================
  // FILTER
  // =====================================================

  const coreSwitch =
    switches.find(

      (s) =>
        s.switch_type === "CORE"
    );

  const edgeSwitches =
    switches.filter(

      (s) =>
        s.switch_type === "EDGE"
    );

  // =====================================================
  // UI
  // =====================================================

  return (

    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">

      {/* HEADER */}

      <div className="flex items-center justify-between mb-6">

        <div>

          <h3 className="text-sm font-semibold text-white uppercase tracking-wider flex items-center gap-2">

            <Wifi className="w-4 h-4 text-cyan-400" />

            Network Topology

          </h3>

          <p className="text-xs text-muted-foreground mt-1">

            Real-time switch connectivity map

          </p>

        </div>

        <div className="text-xs text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-1 rounded-lg">

          LIVE

        </div>

      </div>

      {/* TOPOLOGY AREA */}

      <div className="relative h-[350px] rounded-xl overflow-hidden bg-gradient-to-br from-background to-secondary/20 border border-border/30">

        {/* GRID */}

        <div className="absolute inset-0 opacity-10">

          <div className="w-full h-full bg-[linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] bg-[size:40px_40px]" />

        </div>

        {/* CONNECTION LINES - SVG */}

        <svg
          className="absolute inset-0 w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
        >

          {coreSwitch &&
            edgeSwitches.map((sw, i) => {

              const x =
                edgeSwitches.length === 1
                  ? 50
                  : 15 +
                    (
                      i *
                      70
                    ) /
                      (
                        edgeSwitches.length - 1
                      );

              return (

                <line
                  key={sw.switch_id}

                  x1="50%"
                  y1="22%"

                  x2={`${x}%`}
                  y2="75%"

                  stroke="cyan"

                  strokeOpacity="0.3"

                  strokeWidth="2"

                  strokeDasharray="6 6"
                />
              );
            })}

        </svg>

        {/* CORE NODE */}

        {coreSwitch && (

          <DeviceNode
            sw={coreSwitch}

            x={50}
            y={20}
          />
        )}

        {/* EDGE NODES */}

        {edgeSwitches.map((sw, i) => {

          const x =
            edgeSwitches.length === 1
              ? 50
              : 15 +
                (
                  i *
                  70
                ) /
                  (
                    edgeSwitches.length - 1
                  );

          return (

            <DeviceNode
              key={sw.switch_id}

              sw={sw}

              x={x}
              y={78}
            />
          );
        })}

        {/* EMPTY */}

        {switches.length === 0 && (

          <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">

            <AlertTriangle className="w-10 h-10 mb-3 opacity-40" />

            <p className="text-sm">

              No switches discovered

            </p>

          </div>
        )}

      </div>

    </div>
  );
}