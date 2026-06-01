import React, { useState } from "react";

import { useNavigate } from "react-router-dom";

import FanModal from "@/components/monitoring/FanModal";

import { cn } from "@/lib/utils";

import {
  Server,
  Thermometer,
  Fan
} from "lucide-react";

import GaugeChart from "@/components/dashboard/GaugeChart";

import { Badge } from "@/components/ui/badge";

import { motion } from "framer-motion";

// =====================================================
// STATUS COLORS
// =====================================================

const statusBadge = {

  ONLINE:
    "bg-accent/10 text-accent border-accent/20",

  OFFLINE:
    "bg-muted text-muted-foreground border-border",

  WARNING:
    "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",

  CRITICAL:
    "bg-red-500/10 text-red-400 border-red-500/30",
};

export default function SwitchCard({

  sw,

  health,

  ports = [],

  delay = 0

}) {

  const navigate = useNavigate();

  // =====================================================
  // FAN MODAL STATE
  // =====================================================

  const [showFanModal, setShowFanModal] =
    useState(false);

  // =====================================================
  // PORT STATS
  // =====================================================

  const upPorts = ports.filter(

    (p) =>
      p.operational_status === "UP"

  ).length;

  const totalPorts = ports.length;

  // =====================================================
  // OPEN SWITCH DETAILS
  // =====================================================

  const openSwitchDetails = () => {

    navigate(
      `/switch/${sw.switch_id}`
    );
  };

  // =====================================================
  // UI
  // =====================================================

  return (

    <>

      <motion.div

        initial={{
          opacity: 0,
          y: 20
        }}

        animate={{
          opacity: 1,
          y: 0
        }}

        transition={{
          delay: delay * 0.1
        }}

        onClick={openSwitchDetails}

        className={cn(

          "glass-panel rounded-xl p-5 space-y-4 cursor-pointer hover:scale-[1.02] transition-all duration-300 border",

          sw.status === "ONLINE" &&
            "border-accent/30 shadow-[0_0_20px_rgba(34,197,94,0.15)]",

          sw.status === "WARNING" &&
            "border-yellow-500/40 shadow-[0_0_20px_rgba(234,179,8,0.25)] animate-pulse",

          sw.status === "CRITICAL" &&
            "border-red-500/50 shadow-[0_0_25px_rgba(239,68,68,0.35)] animate-pulse"
        )}
      >

        {/* HEADER */}

        <div className="flex items-start justify-between">

          <div className="flex items-center gap-3">

            <div className="p-2.5 rounded-lg bg-primary/10">

              <Server className="w-5 h-5 text-primary" />

            </div>

            <div>

              <h4 className="text-sm font-bold text-foreground">

                {sw.switch_name}

              </h4>

              <p className="text-xs font-mono text-muted-foreground">

                {sw.ip_address}

              </p>

            </div>

          </div>

          <Badge
            variant="outline"

            className={cn(
              "text-[10px] uppercase",

              statusBadge[sw.status]
            )}
          >

            {sw.status}

          </Badge>

        </div>

        {/* GAUGES */}

        <div className="flex items-center justify-around">

          <GaugeChart
            value={health?.cpu_usage || 0}

            label="CPU"

            size={80}

            strokeWidth={6}
          />

          <GaugeChart
            value={health?.memory_usage || 0}

            label="Memory"

            size={80}

            strokeWidth={6}
          />

        </div>

        {/* METRICS */}

        <div className="grid grid-cols-3 gap-2 text-center">

          {/* TEMP */}

          <div className="bg-secondary/50 rounded-lg p-2">

            <Thermometer className="w-3.5 h-3.5 text-chart-3 mx-auto mb-1" />

            <p className="text-xs font-mono font-bold text-foreground">

              {health?.temperature || "--"}°C

            </p>

            <p className="text-[10px] text-muted-foreground">

              Temp

            </p>

          </div>

          {/* FAN */}

          <button

            onClick={(e) => {

              e.stopPropagation();

              setShowFanModal(true);
            }}

            className="bg-secondary/50 rounded-lg p-2 hover:bg-primary/10 transition-all"
          >

            <Fan className="w-3.5 h-3.5 text-primary mx-auto mb-1" />

            <p className="text-xs font-mono font-bold text-foreground">

              {health?.fan_status || "--"}

            </p>

            <p className="text-[10px] text-muted-foreground">

              Fan

            </p>

          </button>

          {/* PORTS */}

          <div className="bg-secondary/50 rounded-lg p-2">

            <p className="text-xs font-mono font-bold text-foreground">

              {upPorts}/{totalPorts}

            </p>

            <p className="text-[10px] text-muted-foreground mt-1">

              Ports Up

            </p>

          </div>

        </div>

        {/* MINI PORT GRID */}

        {totalPorts > 0 && (

          <div className="grid grid-cols-12 gap-1">

            {ports.slice(0, 24).map(

              (port, i) => (

                <div
                  key={
                    port.interface_id || i
                  }

                  className={cn(

                    "w-full aspect-square rounded-sm",

                    port.operational_status === "UP"

                      ? "bg-accent"

                      : port.operational_status === "DOWN"

                      ? "bg-destructive/60"

                      : "bg-muted-foreground/20"
                  )}
                />
              ))}
          </div>
        )}

      </motion.div>

      {/* FAN MODAL */}

      <FanModal

        open={showFanModal}

        onClose={() =>
          setShowFanModal(false)
        }

        switchData={sw}

      />

    </>
  );
}