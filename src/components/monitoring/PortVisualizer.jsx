import {

  useEffect,
  useRef,
  useState

} from "react";

import { cn } from "@/lib/utils";

import { motion } from "framer-motion";

import PortHistoryModal from "@/components/monitoring/PortHistoryModal";

export default function PortVisualizer({

  ports = []

}) {

  // =====================================================
  // STATE
  // =====================================================

  const [selectedPort, setSelectedPort] =
    useState(null);

  const [changedPorts, setChangedPorts] =
    useState([]);

  const previousPorts =
    useRef({});

  // =====================================================
  // DETECT PORT STATUS CHANGES
  // =====================================================

  useEffect(() => {

    if (!Array.isArray(ports)) return;

    const changed = [];

    ports.forEach((port) => {

      if (!port) return;

      const previousStatus =

        previousPorts.current[
          port.interface_id
        ];

      // STATUS CHANGED

      if (

        previousStatus &&

        previousStatus !==
          port.operational_status

      ) {

        changed.push(
          port.interface_id
        );
      }

      // STORE CURRENT STATUS

      previousPorts.current[
        port.interface_id
      ] = port.operational_status;
    });

    // UPDATE CHANGED PORTS

    if (changed.length > 0) {

      setChangedPorts(changed);

      // REMOVE FLASH AFTER 3 SEC

      const timeout = setTimeout(() => {

        setChangedPorts([]);

      }, 3000);

      return () => clearTimeout(timeout);
    }

  }, [ports]);

  // =====================================================
  // STATUS COLORS
  // =====================================================

  const getPortColor = (status) => {

    switch (status) {

      case "UP":

        return "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]";

      case "DOWN":

        return "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.4)]";

      case "EMPTY":

        return "bg-muted-foreground/20";

      default:

        return "bg-secondary";
    }
  };

  // =====================================================
  // EMPTY STATE
  // =====================================================

  if (!Array.isArray(ports)) {

    return null;
  }

  // =====================================================
  // UI
  // =====================================================

  return (

    <div className="glass-panel rounded-xl p-6">

      {/* HEADER */}

      <div className="flex items-center justify-between mb-6">

        <div>

          <h2 className="text-lg font-semibold text-white">

            Port Visualization

          </h2>

          <p className="text-xs text-muted-foreground mt-1">

            Real-time interface activity

          </p>

        </div>

        {/* LEGEND */}

        <div className="flex items-center gap-4 text-xs flex-wrap">

          <div className="flex items-center gap-1">

            <div className="w-3 h-3 rounded-sm bg-green-500"></div>

            <span className="text-muted-foreground">

              UP

            </span>

          </div>

          <div className="flex items-center gap-1">

            <div className="w-3 h-3 rounded-sm bg-red-500"></div>

            <span className="text-muted-foreground">

              DOWN

            </span>

          </div>

          <div className="flex items-center gap-1">

            <div className="w-3 h-3 rounded-sm bg-muted-foreground/20"></div>

            <span className="text-muted-foreground">

              EMPTY

            </span>

          </div>

          <div className="flex items-center gap-1">

            <div className="w-3 h-3 rounded-sm bg-yellow-400 animate-pulse"></div>

            <span className="text-muted-foreground">

              Changed

            </span>

          </div>

        </div>

      </div>

      {/* EMPTY PORTS */}

      {ports.length === 0 ? (

        <div className="text-sm text-muted-foreground text-center py-10">

          No ports available

        </div>

      ) : (

        /* PORT GRID */

        <div className="grid grid-cols-6 md:grid-cols-8 lg:grid-cols-12 gap-2">

          {ports.map((port, index) => {

            if (!port) return null;

            const isChanged =

              changedPorts.includes(
                port.interface_id
              );

            return (

              <motion.div

                key={
                  port.interface_id || index
                }

                initial={{
                  opacity: 0,
                  scale: 0.8
                }}

                animate={{
                  opacity: 1,
                  scale: 1
                }}

                transition={{
                  delay: index * 0.01
                }}

                className="group relative"
              >

                {/* PORT BLOCK */}

                <div

                  onClick={() =>
                    setSelectedPort(port)
                  }

                  className={cn(

                    "aspect-square rounded-lg flex items-center justify-center text-[10px] font-bold cursor-pointer transition-all duration-200 hover:scale-110 border border-black/20",

                    getPortColor(
                      port.operational_status
                    ),

                    isChanged &&
                      "ring-4 ring-yellow-400 animate-pulse scale-110"
                  )}
                >

                  {
                    (port.interface_name || "")
                      .split("/")
                      .pop()
                  }

                </div>

                {/* TOOLTIP */}

                <div className="absolute z-50 hidden group-hover:block bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-black border border-border px-3 py-2 text-xs shadow-xl">

                  <p className="font-semibold text-white">

                    {port.interface_name}

                  </p>

                  <p className="text-muted-foreground mt-1">

                    Status:

                    {" "}

                    {port.operational_status}

                  </p>

                </div>

              </motion.div>
            );
          })}

        </div>
      )}

      {/* MODAL */}

      <PortHistoryModal

        port={selectedPort}

        onClose={() =>
          setSelectedPort(null)
        }
      />

    </div>
  );
}