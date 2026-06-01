
import React, {

  useEffect,
  useState

} from "react";

import {

  useParams

} from "react-router-dom";

import {

  Activity,
  Cpu,
  MemoryStick,
  Thermometer,
  Network

} from "lucide-react";

import {

  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid

} from "recharts";

import PortVisualizer from "@/components/monitoring/PortVisualizer";


export default function SwitchDetails() {

  // =====================================================
  // PARAMS
  // =====================================================

  const { id } = useParams();

  // =====================================================
  // STATE
  // =====================================================

  const [history, setHistory] =
    useState([]);

  const [switchData, setSwitchData] =
    useState(null);

  const [interfaces, setInterfaces] =
    useState([]);
  
  const [alerts, setAlerts] =
    useState([]);

  const [searchTerm, setSearchTerm] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("ALL");
  

  // =====================================================
  // FETCH SWITCH INFO
  // =====================================================

  useEffect(() => {

    fetch(
      "http://127.0.0.1:5000/api/switches"
    )
      .then((res) => res.json())

      .then((data) => {

        const sw = data.find(
          (s) =>
            s.switch_id === Number(id)
        );

        setSwitchData(sw);
      })

      .catch((err) => {

        console.error(err);
      });

  }, [id]);

  // =====================================================
  // FETCH HISTORY + INTERFACES
  // =====================================================

  useEffect(() => {

    const fetchData = async () => {

      try {

        // =====================================
        // HEALTH HISTORY
        // =====================================

        try {
        
          const historyRes = await fetch(
            `http://127.0.0.1:5000/api/health-history/${id}`
          );
        
          if (historyRes.ok) {
          
            const historyData =
              await historyRes.json();
          
            const formatted =
              historyData.map((item) => ({
              
                ...item,
              
                time:
                  new Date(
                    item.checked_at
                  ).toLocaleTimeString([], {
                  
                    hour: "2-digit",
                    minute: "2-digit"
                  })
              }));
            
            setHistory(formatted);
            
          } else {
          
            console.warn(
              "Health history route not found"
            );
          }
        
        } catch (err) {
        
          console.error(
            "Health History Error:",
            err
          );
        }


        // =====================================
        // INTERFACES
        // =====================================

        const intRes = await fetch(
        
          `http://127.0.0.1:5000/api/interfaces/${id}`
        
        );

        const intData =
          await intRes.json();

        setInterfaces(intData);
        console.log("INTERFACES:", intData);

        // =====================================
        // ALERTS
        // =====================================

        const alertRes = await fetch(
          "http://127.0.0.1:5000/api/alerts"
        );

        const alertData =
          await alertRes.json();

        const switchAlerts =
          alertData.filter(
          
            (alert) =>
            
              alert.switch_id ===
              Number(id)

              &&

              !alert.resolved
          );
        
        setAlerts(switchAlerts);

      } catch (err) {

        console.error(err);
      }
    };

    fetchData();

    const interval = setInterval(
      fetchData,
      5000
    );

    return () =>
      clearInterval(interval);

  }, [id]);

  // =====================================================
  // LOADING
  // =====================================================

  if (!switchData) {

    return (

      <div className="p-6 text-muted-foreground">

        Loading switch...

      </div>
    );
  }


  // =====================================================
  // FILTERED INTERFACES
  // =====================================================

  const filteredInterfaces = interfaces.filter((port) => {

    const interfaceName =
    (port.interface_name || "")
    .toLowerCase();

    // SEARCH

    const matchesSearch =
      interfaceName
        .toLowerCase()
        .includes(
          (searchTerm || "")
            .toLowerCase()
        );

    // STATUS FILTER

    const matchesStatus =
      statusFilter === "ALL"
        ? true
        : port.operational_status ===
          statusFilter;

    return (
      matchesSearch &&
      matchesStatus
    );
  });

  // =====================================================
  // SORTED INTERFACES
  // =====================================================

  
  const sortedInterfaces = [
  
    ...filteredInterfaces
  
  ].sort((a, b) =>
  
    (a.interface_name || "").localeCompare(
    
      (b.interface_name || ""),
    
      undefined,
    
      {
        numeric: true
      }
    )
  );

  // =====================================================
  // PORT COUNTS
  // =====================================================

  const upPorts = sortedInterfaces.filter(

    (p) =>
      p.operational_status === "UP"

  ).length;

  const downPorts = sortedInterfaces.filter(

    (p) =>
      p.operational_status === "DOWN"

  ).length;


  return (

    <div className="space-y-6 p-6">

      {/* ===================================================== */}
      {/* HEADER */}
      {/* ===================================================== */}

      <div className="flex items-center justify-between">

        <div>

          <h1 className="text-2xl font-bold text-white flex items-center gap-2">

            <Activity className="w-6 h-6 text-cyan-400" />

            {switchData.switch_name}

          </h1>

          <p className="text-muted-foreground mt-1">

            {switchData.ip_address}

          </p>


          <div
            className={`mt-2 inline-flex px-2 py-1 rounded-md text-xs font-semibold
            
            ${
              switchData.status === "ONLINE"
            
                ? "bg-green-500/20 text-green-400"
            
              : switchData.status === "WARNING"
            
                ? "bg-yellow-500/20 text-yellow-400"
            
              : switchData.status === "CRITICAL"
            
                ? "bg-red-500/20 text-red-400"
            
              : "bg-muted text-muted-foreground"
            }`}
          >
          
            {switchData.status}
          
          </div>

        </div>

        <div className="px-3 py-1 rounded-lg bg-cyan-500/10 text-cyan-400 text-sm border border-cyan-500/20">

          {switchData.switch_type}

        </div>

      </div>

      {/* ===================================================== */}
      {/* METRICS */}
      {/* ===================================================== */}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

        {/* CPU */}

        <div className="glass-panel rounded-xl p-4">

          <div className="flex items-center gap-2 mb-2">

            <Cpu className="w-5 h-5 text-cyan-400" />

            <p className="text-sm text-muted-foreground">

              CPU Usage

            </p>

          </div>

          <p className="text-3xl font-bold text-white">

            {history.at(-1)?.cpu_usage || 0}%

          </p>

        </div>

        {/* MEMORY */}

        <div className="glass-panel rounded-xl p-4">

          <div className="flex items-center gap-2 mb-2">

            <MemoryStick className="w-5 h-5 text-green-400" />

            <p className="text-sm text-muted-foreground">

              Memory Usage

            </p>

          </div>

          <p className="text-3xl font-bold text-white">

            {history.at(-1)?.memory_usage || 0}%

          </p>

        </div>

        {/* TEMP */}

        <div className="glass-panel rounded-xl p-4">

          <div className="flex items-center gap-2 mb-2">

            <Thermometer className="w-5 h-5 text-red-400" />

            <p className="text-sm text-muted-foreground">

              Temperature

            </p>

          </div>

          <p className="text-3xl font-bold text-white">

            {history.at(-1)?.temperature || 0}°C

          </p>

        </div>

        {/* PORTS */}

        <div className="glass-panel rounded-xl p-4">

          <div className="flex items-center gap-2 mb-2">

            <Network className="w-5 h-5 text-yellow-400" />

            <p className="text-sm text-muted-foreground">

              Active Ports

            </p>

          </div>

          <p className="text-3xl font-bold text-white">

            {upPorts}

          </p>

          <p className="text-xs text-muted-foreground mt-1">

            {downPorts} down

          </p>

        </div>

      </div>

      {/* ===================================================== */}
      {/* PERFORMANCE CHART */}
      {/* ===================================================== */}

      <div className="glass-panel rounded-xl p-6">

        <h2 className="text-lg font-semibold text-white mb-6">

          Performance History

        </h2>

        <div className="h-[400px]">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <LineChart data={history || []}>

              <CartesianGrid
                strokeDasharray="3 3"
                opacity={0.15}
              />

              <XAxis dataKey="time" />

              <YAxis />

              <Tooltip />

              {/* CPU */}

              <Line
                type="monotone"
                dataKey="cpu_usage"
                stroke="#22d3ee"
                strokeWidth={3}
                dot={false}
              />

              {/* MEMORY */}

              <Line
                type="monotone"
                dataKey="memory_usage"
                stroke="#22c55e"
                strokeWidth={3}
                dot={false}
              />

              {/* TEMP */}

              <Line
                type="monotone"
                dataKey="temperature"
                stroke="#ef4444"
                strokeWidth={3}
                dot={false}
              />

            </LineChart>

          </ResponsiveContainer>

        </div>

      </div>

      {/* ===================================================== */}
      {/* ACTIVE ALERTS */}
      {/* ===================================================== */}

      <div className="glass-panel rounded-xl p-6">

        <h2 className="text-lg font-semibold text-white mb-6">

          Active Alerts

        </h2>

        {!alerts || alerts.length === 0 ? (
        
          <div className="text-sm text-muted-foreground">
          
            No active alerts
        
          </div>

        ) : (
        
          <div className="space-y-3">
          
            {alerts.map((alert) => (
            
              <div
                key={alert.alert_id}
            
                className={`rounded-lg border p-4
                
                ${
                  alert.severity === "CRITICAL"
                
                    ? "bg-red-500/10 border-red-500/30"
                
                  : "bg-yellow-500/10 border-yellow-500/30"
                }`}
              >
              
                <div className="flex items-center justify-between">
              
                  <div>
              
                    <p className="font-semibold text-white">
              
                      {alert.metric_type}
              
                    </p>
              
                    <p className="text-sm text-muted-foreground mt-1">
              
                      {alert.message}
              
                    </p>
              
                  </div>
              
                  <div
                    className={`text-xs px-2 py-1 rounded
                    
                    ${
                      alert.severity === "CRITICAL"
                    
                        ? "bg-red-500 text-white"
                    
                        : "bg-yellow-500 text-black"
                    }`}
                  >
                  
                    {alert.severity}
                  
                  </div>
                  
                </div>
                  
              </div>
            ))}

          </div>
        )}

      </div>

      {/* ===================================================== */}
      {/* PORT VISUALIZATION */}
      {/* ===================================================== */}
              
      <PortVisualizer
        ports={sortedInterfaces}
      />

      {/* ===================================================== */}
      {/* INTERFACES */}
      {/* ===================================================== */}

      <div className="glass-panel rounded-xl p-6">

        <h2 className="text-lg font-semibold text-white mb-6">

          Interfaces

        </h2>

        {/* SEARCH + FILTER */}
            
      <div className="flex flex-col md:flex-row gap-4 mb-6">
            
        {/* SEARCH */}
            
        <input
          type="text"
            
          placeholder="Search interface..."
            
          value={searchTerm}
            
          onChange={(e) =>
            setSearchTerm(
              e.target.value
            )
          }
        
          className="flex-1 bg-secondary/40 border border-border rounded-lg px-4 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-cyan-500"
        />
      
        {/* FILTER BUTTONS */}
        
        <div className="flex gap-2">
        
          {[
            "ALL",
            "UP",
            "DOWN",
            "EMPTY"
          ].map((status) => (
          
            <button
              key={status}
          
              onClick={() =>
                setStatusFilter(status)
              }
            
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all
              
              ${
                statusFilter === status
              
                  ? "bg-cyan-500 text-white"
              
                  : "bg-secondary/40 text-muted-foreground hover:bg-secondary"
              }`}
            >
            
              {status}
            
            </button>
          ))}
      
        </div>
        
      </div>

        <div className="grid grid-cols-3 gap-4 mb-6">

          {/* UP */}

          <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 text-center">

            <p className="text-2xl font-bold text-green-400">

              {upPorts}

            </p>

            <p className="text-xs text-muted-foreground mt-1">

              Ports UP

            </p>

          </div>

          {/* DOWN */}

          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 text-center">

            <p className="text-2xl font-bold text-red-400">

              {downPorts}

            </p>

            <p className="text-xs text-muted-foreground mt-1">

              Ports DOWN

            </p>

          </div>

          {/* TOTAL */}

          <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-lg p-4 text-center">

            <p className="text-2xl font-bold text-cyan-400">

              {sortedInterfaces.length}

            </p>

            <p className="text-xs text-muted-foreground mt-1">

              Total Ports

            </p>

          </div>

        </div>

        {sortedInterfaces.length === 0 ? (

          <p className="text-muted-foreground text-sm">

            No interfaces found

          </p>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-sm">

              <thead>

                <tr className="border-b border-border/30 text-muted-foreground">

                  <th className="text-left py-3">

                    Port

                  </th>

                  <th className="text-left py-3">

                    Status

                  </th>

                  <th className="text-left py-3">

                    Last Changed

                  </th>

                </tr>

              </thead>

              <tbody>

                {sortedInterfaces.map((port) => (

                  <tr
                    key={port.interface_id}
                    className="border-b border-border/10 hover:bg-secondary/20 transition-colors"
                  >

                    {/* PORT */}

                    <td className="py-3 font-mono text-white">

                      {port.interface_name}

                    </td>

                    {/* STATUS */}

                    <td className="py-3">

                      <span
                        className={`px-2 py-1 rounded text-xs font-semibold

                        ${
                          port.operational_status === "UP"
                            ? "bg-green-500/20 text-green-400"

                          : port.operational_status === "DOWN"
                            ? "bg-red-500/20 text-red-400"

                          : "bg-muted text-muted-foreground"
                        }`}
                      >

                        {port.operational_status}

                      </span>

                    </td>

                    {/* TIME */}

                    <td className="py-3 text-muted-foreground text-xs">

                      {port.last_changed

                        ? new Date(
                            port.last_changed
                          ).toLocaleString()
                        
                        : "--"}

                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        )}

      </div>

    </div>
  );
}