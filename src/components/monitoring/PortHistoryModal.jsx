import React, {

  useEffect,
  useState

} from "react";

import {

  X,
  Activity,
  Clock

} from "lucide-react";

import { motion, AnimatePresence } from "framer-motion";

export default function PortHistoryModal({

  port,

  onClose

}) {

  // =====================================================
  // STATE
  // =====================================================

  const [history, setHistory] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  // =====================================================
  // FETCH HISTORY
  // =====================================================

  useEffect(() => {

    if (!port) return;

    const fetchHistory = async () => {

      try {

        setLoading(true);

        const response = await fetch(

          `http://127.0.0.1:5000/api/interface-history/${port.interface_id}`

        );

        const data =
          await response.json();

        setHistory(data);

      } catch (err) {

        console.error(
          "Failed to fetch interface history:",
          err
        );

      } finally {

        setLoading(false);
      }
    };

    fetchHistory();

  }, [port]);

  // =====================================================
  // CLOSE
  // =====================================================

  if (!port) return null;

  // =====================================================
  // UI
  // =====================================================

  return (

    <AnimatePresence>

      <motion.div

        initial={{ opacity: 0 }}

        animate={{ opacity: 1 }}

        exit={{ opacity: 0 }}

        className="fixed inset-0 z-[999] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      >

        {/* MODAL */}

        <motion.div

          initial={{
            scale: 0.9,
            opacity: 0
          }}

          animate={{
            scale: 1,
            opacity: 1
          }}

          exit={{
            scale: 0.9,
            opacity: 0
          }}

          className="w-full max-w-3xl glass-panel rounded-2xl border border-border/40 overflow-hidden"
        >

          {/* HEADER */}

          <div className="flex items-center justify-between p-6 border-b border-border/20">

            <div>

              <h2 className="text-xl font-bold text-white flex items-center gap-2">

                <Activity className="w-5 h-5 text-cyan-400" />

                {port.interface_name}

              </h2>

              <p className="text-sm text-muted-foreground mt-1">

                Interface Status History

              </p>

            </div>

            <button

              onClick={onClose}

              className="p-2 rounded-lg hover:bg-secondary/50 transition-colors"
            >

              <X className="w-5 h-5 text-muted-foreground" />

            </button>

          </div>

          {/* BODY */}

          <div className="p-6 space-y-6">

            {/* CURRENT STATUS */}

            <div className="flex items-center justify-between bg-secondary/20 rounded-xl p-4 border border-border/20">

              <div>

                <p className="text-sm text-muted-foreground">

                  Current Status

                </p>

                <div
                  className={`mt-2 inline-flex px-3 py-1 rounded-md text-xs font-semibold

                  ${
                    port.operational_status === "UP"

                      ? "bg-green-500/20 text-green-400"

                    : port.operational_status === "DOWN"

                      ? "bg-red-500/20 text-red-400"

                    : "bg-muted text-muted-foreground"
                  }`}
                >

                  {port.operational_status}

                </div>

              </div>

              <div className="text-right">

                <p className="text-sm text-muted-foreground">

                  Last Changed

                </p>

                <p className="text-sm text-white mt-2">

                  {port.last_changed

                    ? new Date(
                        port.last_changed
                      ).toLocaleString()

                    : "--"}
                </p>

              </div>

            </div>

            {/* HISTORY */}

            <div>

              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">

                <Clock className="w-4 h-4 text-cyan-400" />

                Status Timeline

              </h3>

              {loading ? (

                <div className="text-sm text-muted-foreground">

                  Loading history...

                </div>

              ) : history.length === 0 ? (

                <div className="text-sm text-muted-foreground">

                  No history available

                </div>

              ) : (

                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">

                  {history.map((log) => (

                    <motion.div

                      key={log.log_id}

                      initial={{
                        opacity: 0,
                        x: -10
                      }}

                      animate={{
                        opacity: 1,
                        x: 0
                      }}

                      className="rounded-xl border border-border/20 bg-secondary/10 p-4"
                    >

                      <div className="flex items-center justify-between">

                        <div className="flex items-center gap-3">

                          {/* PREVIOUS */}

                          <span
                            className={`px-2 py-1 rounded text-xs font-semibold

                            ${
                              log.previous_status === "UP"

                                ? "bg-green-500/20 text-green-400"

                              : "bg-red-500/20 text-red-400"
                            }`}
                          >

                            {log.previous_status}

                          </span>

                          {/* ARROW */}

                          <span className="text-muted-foreground">

                            →

                          </span>

                          {/* CURRENT */}

                          <span
                            className={`px-2 py-1 rounded text-xs font-semibold

                            ${
                              log.current_status === "UP"

                                ? "bg-green-500/20 text-green-400"

                              : "bg-red-500/20 text-red-400"
                            }`}
                          >

                            {log.current_status}

                          </span>

                        </div>

                        <div className="text-xs text-muted-foreground">

                          {log.changed_at

                            ? new Date(
                                log.changed_at
                              ).toLocaleString()

                            : "--"}
                        </div>

                      </div>

                    </motion.div>
                  ))}

                </div>
              )}

            </div>

          </div>

        </motion.div>

      </motion.div>

    </AnimatePresence>
  );
}