import React, {

  useEffect,
  useState

} from "react";

import SwitchCard from "@/components/monitoring/SwitchCard";

import { motion } from "framer-motion";

import {

  Monitor,
  Activity,
  AlertTriangle,
  Server,
  Network

} from "lucide-react";

import socket from "@/lib/socket";

export default function Monitoring() {

  // =====================================================
  // STATE
  // =====================================================

  const [switches, setSwitches] =
    useState([]);

  const [healthData, setHealthData] =
    useState([]);

  const [interfaces, setInterfaces] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  // =====================================================
  // FETCH DATA
  // =====================================================

  useEffect(() => {

    const fetchMonitoringData = async () => {

      try {

        // =====================================
        // FETCH SWITCHES
        // =====================================

        const switchRes = await fetch(
          "/api/switches"
        );

        const switchesData =
          await switchRes.json();

        // =====================================
        // FETCH STATUS / HEALTH
        // =====================================

        const healthRes = await fetch(
          "/api/switch-status"
        );

        const healthJson =
          await healthRes.json();

        // =====================================
        // FETCH INTERFACES
        // =====================================

        const intRes = await fetch(
          "/api/interfaces"
        );

        const intJson =
          await intRes.json();

        // =====================================
        // UPDATE STATE
        // =====================================

        setSwitches(switchesData);

        setHealthData(healthJson);

        setInterfaces(intJson);

      } catch (err) {

        console.error(
          "Monitoring fetch error:",
          err
        );

      } finally {

        setLoading(false);
      }
    };

    // =====================================
    // LIVE SOCKET SWITCH STATUS
    // =====================================

    socket.on(
      "switch_status",
      (data) => {
      
        console.log(
          "🖧 LIVE STATUS:",
          data
        );
      
        setSwitches((prev) =>
        
          prev.map((sw) =>
          
            sw.ip_address === data.ip

              ? {
                  ...sw,
                  status: data.status
                }
              
              : sw
          )
        );
      }
    );

    // INITIAL FETCH

    fetchMonitoringData();

    // AUTO REFRESH

    const interval = setInterval(
      fetchMonitoringData,
      5000
    );

    return () =>{
      clearInterval(interval);
      socket.off("switch_status");}

  }, []);

  // =====================================================
  // GET HEALTH
  // =====================================================

  const getLatestHealth = (switchId) => {

    return healthData.find(
      (h) => h.switch_id === switchId
    );
  };

  // =====================================================
  // MERGED SWITCHES WITH LIVE STATUS
  // =====================================================

  const mergedSwitches = switches.map((sw) => {
    const health = getLatestHealth(sw.switch_id);
    return {
      ...sw,
      ...health
    };
  });

  // =====================================================
  // FILTER SWITCH TYPES
  // =====================================================

  const edgeSwitches = mergedSwitches.filter(
    (s) => s.switch_type === "EDGE"
  );

  const coreSwitches = mergedSwitches.filter(
    (s) => s.switch_type === "CORE"
  );

  // =====================================================
  // GET PORTS
  // =====================================================

  const getSwitchPorts = (switchId) => {

    return interfaces.filter(
      (p) => p.switch_id === switchId
    );
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {

    return (

      <div className="p-6 text-muted-foreground">

        Loading monitoring...

      </div>
    );
  }

  // =====================================================
  // LIVE SUMMARY
  // =====================================================

  const onlineCount =
    mergedSwitches.filter(
      (s) => s.status !== "OFFLINE"
    ).length;

  const criticalCount =
    mergedSwitches.filter(
      (s) => s.status === "CRITICAL"
    ).length;

  const warningCount =
    mergedSwitches.filter(
      (s) => s.status === "WARNING"
    ).length;

  const totalPorts =
    interfaces.length;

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

        <h2 className="text-xl font-bold text-foreground flex items-center gap-2">

          <Monitor className="w-5 h-5 text-primary" />

          Network Monitoring

        </h2>

        <p className="text-sm text-muted-foreground mt-0.5">

          Live device health and port status

        </p>

      </motion.div>

      {/* ========================================= */}
      {/* LIVE NETWORK SUMMARY */}
      {/* ========================================= */}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">

        {/* ONLINE */}

        <div className="glass-panel rounded-xl p-4">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-muted-foreground">

                Online Devices

              </p>

              <h3 className="text-3xl font-bold text-green-400 mt-1">

                {onlineCount}

              </h3>

            </div>

            <Activity className="w-8 h-8 text-green-400" />

          </div>

        </div>

        {/* WARNING */}

        <div className="glass-panel rounded-xl p-4">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-muted-foreground">

                Warning Devices

              </p>

              <h3 className="text-3xl font-bold text-yellow-400 mt-1">

                {warningCount}

              </h3>

            </div>

            <AlertTriangle className="w-8 h-8 text-yellow-400" />

          </div>

        </div>

        {/* CRITICAL */}

        <div className="glass-panel rounded-xl p-4">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-muted-foreground">

                Critical Devices

              </p>

              <h3 className="text-3xl font-bold text-red-400 mt-1">

                {criticalCount}

              </h3>

            </div>

            <Server className="w-8 h-8 text-red-400" />

          </div>

        </div>

        {/* PORTS */}

        <div className="glass-panel rounded-xl p-4">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-muted-foreground">

                Total Interfaces

              </p>

              <h3 className="text-3xl font-bold text-cyan-400 mt-1">

                {totalPorts}

              </h3>

            </div>

            <Network className="w-8 h-8 text-cyan-400" />

          </div>

        </div>

      </div>

      {/* ========================================= */}
      {/* CORE SWITCHES */}
      {/* ========================================= */}

      {coreSwitches.length > 0 && (

        <div>

          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">

            Core Infrastructure

          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">

            {coreSwitches.map((sw, i) => (

              <SwitchCard
                key={sw.switch_id}

                sw={sw}

                health={getLatestHealth(
                  sw.switch_id
                )}

                ports={getSwitchPorts(
                  sw.switch_id
                )}

                delay={i}
              />

            ))}

          </div>

        </div>
      )}

      {/* ========================================= */}
      {/* EDGE SWITCHES */}
      {/* ========================================= */}

      <div>

        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">

          Edge Switches

        </h3>

        {edgeSwitches.length === 0 ? (

          <div className="glass-panel rounded-xl p-8 text-center text-muted-foreground text-sm">

            No edge switches discovered yet.

          </div>

        ) : (

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">

            {edgeSwitches.map((sw, i) => (

              <SwitchCard
                key={sw.switch_id}

                sw={sw}

                health={getLatestHealth(
                  sw.switch_id
                )}

                ports={getSwitchPorts(
                  sw.switch_id
                )}

                delay={i}
              />

            ))}

          </div>
        )}

      </div>

    </div>
  );
}