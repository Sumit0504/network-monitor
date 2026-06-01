import React, { useEffect, useState } from "react";

import {
  Server,
  Cpu,
  Thermometer,
  AlertTriangle,
  Activity
} from "lucide-react";

import { motion } from "framer-motion";

import StatCard from "@/components/dashboard/StatCard";

import GaugeChart from "@/components/dashboard/GaugeChart";

import NetworkTopology from "@/components/dashboard/NetworkTopology";

import PortGrid from "@/components/dashboard/PortGrid";

import ActivityTimeline from "@/components/dashboard/ActivityTimeline";

import AlertCenter from "@/components/dashboard/AlertCenter";

export default function Dashboard() {

  // =====================================================
  // STATES
  // =====================================================

  const [switches, setSwitches] = 
    useState([]);

  const [alerts, setAlerts] =
    useState([]);

  const [logs, setLogs] =
    useState([]);

  const [interfaces, setInterfaces] =
    useState([]);

  const [loading, setLoading] =
   useState(true);

  // =====================================================
  // FETCH SWITCH DATA
  // =====================================================

  useEffect(() => {

    const fetchSwitches = async () => {

      try {

        // =====================================
        // SWITCHES
        // =====================================

        const switchRes = await fetch(
          "http://127.0.0.1:5000/api/switches"
        );

        const switchData =
          await switchRes.json();

        // =====================================
        // HEALTH
        // =====================================

        const healthRes = await fetch(
          "http://127.0.0.1:5000/api/switch-status"
        );

        const healthData =
          await healthRes.json();

        // =====================================
        // ALERTS
        // =====================================

        const alertRes = await fetch(
          "http://127.0.0.1:5000/api/alerts"
        );

        const alertData =
          await alertRes.json();

        // =====================================
        // LOGS
        // =====================================

        const logRes = await fetch(
          "http://127.0.0.1:5000/api/logs"
        );

        const logData =
          await logRes.json();

        // =====================================
        // INTERFACES
        // =====================================

        const intRes = await fetch(
          "http://127.0.0.1:5000/api/interfaces"
        );

        const intData =
          await intRes.json();

        // =====================================
        // MERGE SWITCH + HEALTH
        // =====================================

        const merged =
          switchData.map((sw) => {

            const health =
              healthData.find(

                (h) =>
                  h.switch_id ===
                  sw.switch_id
              );

            return {

              ...sw,

              ...health
            };
          });

    setSwitches(merged);

    setAlerts(alertData);

    setLogs(logData);

    setInterfaces(intData);

  } catch (err) {

    console.error(
      "Error fetching dashboard:",
      err
    );

  } finally {

    setLoading(false);
  }
};

    // FIRST FETCH
    fetchSwitches();

    // AUTO REFRESH EVERY 10 SECONDS
    const interval = setInterval(
      fetchSwitches,
      10000
    );

    return () => clearInterval(interval);

  }, []);

  // =====================================================
  // CALCULATIONS
  // =====================================================

  const onlineCount = switches.filter(
    (s) => s.status === "ONLINE"
  ).length;

  const avgCpu =
    switches.length > 0
      ? Math.round(
          switches.reduce(
            (sum, sw) =>
              sum + (sw.cpu_usage || 0),
            0
          ) / switches.length
        )
      : 0;

  const avgMem =
    switches.length > 0
      ? Math.round(
          switches.reduce(
            (sum, sw) =>
              sum + (sw.memory_usage || 0),
            0
          ) / switches.length
        )
      : 0;

  const avgTemp =
    switches.length > 0
      ? Math.round(
          switches.reduce(
            (sum, sw) =>
              sum + (sw.temperature || 0),
            0
          ) / switches.length
        )
      : 0;

  const latestHealth =
    switches.length > 0
      ? switches[0]
      : {};


  const corePorts = interfaces.filter(

    (p) =>
      p.switch_type === "CORE"
  );

  // =====================================================
  // LOADING SCREEN
  // =====================================================

  if (loading) {

    return (

      <div className="flex items-center justify-center h-[70vh]">

        <div className="text-center">

          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>

          <p className="text-muted-foreground">
            Loading network data...
          </p>

        </div>

      </div>
    );
  }

  // =====================================================
  // UI
  // =====================================================

  return (

    <div className="space-y-6">

      {/* HEADER */}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >

        <h2 className="text-xl font-bold text-foreground">

          Dashboard Overview

        </h2>

        <p className="text-sm text-muted-foreground mt-0.5">

          Real-time infrastructure monitoring

        </p>

      </motion.div>

      {/* STATS */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        <StatCard
          title="Total Nodes"
          value={switches.length}
          subtitle={`${onlineCount} online`}
          icon={Server}
          accentColor="primary"
          delay={0}
        />

        <StatCard
          title="Avg CPU Load"
          value={`${avgCpu}%`}
          subtitle="Across all nodes"
          icon={Cpu}
          accentColor="accent"
          delay={1}
        />

        <StatCard
          title="Temperature"
          value={
            latestHealth.temperature
              ? `${latestHealth.temperature}°C`
              : "--"
          }
          subtitle="Latest reading"
          icon={Thermometer}
          accentColor="primary"
          delay={2}
        />

        <StatCard
          title="Active Alerts"
          value={alerts.length}
          subtitle={`${
            alerts.filter(
              (a) =>
                a.severity === "CRITICAL"
            ).length
          } critical`}
          icon={AlertTriangle}
          accentColor="accent"
          delay={3}
        />

      </div>

      {/* MAIN GRID */}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* LEFT SECTION */}

        <div className="lg:col-span-2 space-y-4">

          {/* SYSTEM LOAD */}

          <motion.div
            initial={{ opacity: 0, y: 20 }}

            animate={{ opacity: 1, y: 0 }}

            transition={{ delay: 0.3 }}

            className="glass-panel rounded-xl p-6"
          >

            <h3 className="text-sm font-semibold text-foreground mb-5 uppercase tracking-wider flex items-center gap-2">

              <Activity className="w-4 h-4 text-primary" />

              System Load

            </h3>

            <div className="flex items-center justify-around flex-wrap gap-6">

              <GaugeChart
                value={avgCpu}
                label="CPU"
                size={130}
              />

              <GaugeChart
                value={avgMem}
                label="Memory"
                size={130}
              />

              <GaugeChart
                value={avgTemp}
                label="Thermal"
                size={130}
              />

            </div>

          </motion.div>

          {/* NETWORK TOPOLOGY */}

          <NetworkTopology
            switches={switches}
          />

        </div>

        {/* RIGHT SECTION */}

        <div className="space-y-4">

          <ActivityTimeline
            logs={logs.slice(0, 10)}
          />

          <AlertCenter
            alerts={
              alerts.filter(
                (a) => !a.resolved
              )
            }
          />

          <PortGrid
            ports={corePorts}
            title="Core Switch Ports"
          />

        </div>

      </div>

      

      {/* EMPTY STATE */}

      {switches.length === 0 && (

        <div className="glass-panel rounded-xl p-8 text-center text-muted-foreground text-sm">

          No live network data connected yet.

        </div>
      )}

    </div>
  );
}