import React, {

  useEffect,
  useState

} from "react";

import {

  X,
  Fan

} from "lucide-react";

import { motion, AnimatePresence } from "framer-motion";

export default function FanModal({

  open,

  onClose,

  switchData

}) {

  // =====================================================
  // STATE
  // =====================================================

  const [fans, setFans] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  // =====================================================
  // FETCH FAN DATA
  // =====================================================

  useEffect(() => {

    if (!open || !switchData)
      return;

    const fetchFans = async () => {

      try {

        setLoading(true);

        const response = await fetch(

          `http://127.0.0.1:5000/api/fans/${switchData.switch_id}`
        );

        const data =
          await response.json();

        setFans(data);

      } catch (err) {

        console.error(
          "Fan fetch error:",
          err
        );

      } finally {

        setLoading(false);
      }
    };

    fetchFans();

  }, [open, switchData]);

  // =====================================================
  // CLOSE IF ESC PRESSED
  // =====================================================

  useEffect(() => {

    const handleKeyDown = (e) => {

      if (e.key === "Escape") {

        onClose();
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {

      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };

  }, [onClose]);

  // =====================================================
  // DONT RENDER
  // =====================================================

  if (!open)
    return null;

  // =====================================================
  // UI
  // =====================================================

  return (

    <AnimatePresence>

      <motion.div

        initial={{
          opacity: 0
        }}

        animate={{
          opacity: 1
        }}

        exit={{
          opacity: 0
        }}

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

          transition={{
            duration: 0.2
          }}

          className="w-full max-w-4xl rounded-2xl border border-border bg-background shadow-2xl overflow-hidden"
        >

          {/* HEADER */}

          <div className="flex items-center justify-between px-6 py-4 border-b border-border">

            <div className="flex items-center gap-3">

              <div className="p-2 rounded-lg bg-primary/10">

                <Fan className="w-5 h-5 text-primary" />

              </div>

              <div>

                <h2 className="text-lg font-bold text-white">

                  Fan Status

                </h2>

                <p className="text-xs text-muted-foreground">

                  {switchData?.switch_name}

                </p>

              </div>

            </div>

            {/* CLOSE */}

            <button

              onClick={onClose}

              className="p-2 rounded-lg hover:bg-secondary transition-all"
            >

              <X className="w-4 h-4 text-muted-foreground" />

            </button>

          </div>

          {/* CONTENT */}

          <div className="p-6">

            {/* LOADING */}

            {loading ? (

              <div className="flex items-center justify-center py-16">

                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>

              </div>

            ) : fans.length === 0 ? (

              <div className="text-center py-12">

                <Fan className="w-10 h-10 mx-auto text-muted-foreground mb-3" />

                <p className="text-muted-foreground text-sm">

                  No fan data found

                </p>

              </div>

            ) : (

              <div className="overflow-x-auto">

                <table className="w-full text-sm">

                  <thead>

                    <tr className="border-b border-border/30 text-muted-foreground">

                      <th className="text-left py-3">

                        Chassis

                      </th>

                      <th className="text-left py-3">

                        Fan

                      </th>

                      <th className="text-left py-3">

                        Status

                      </th>

                      <th className="text-left py-3">

                        Speed

                      </th>

                      <th className="text-left py-3">

                        Airflow

                      </th>

                    </tr>

                  </thead>

                  <tbody>

                    {fans.map((fan) => (

                      <tr

                        key={fan.fan_id}

                        className="border-b border-border/10 hover:bg-secondary/20 transition-all"
                      >

                        {/* CHASSIS */}

                        <td className="py-4 font-mono text-white">

                          {fan.chassis || "--"}

                        </td>

                        {/* FAN */}

                        <td className="py-4 text-white font-semibold">

                          FAN {fan.fan_number}

                        </td>

                        {/* STATUS */}

                        <td className="py-4">

                          <span

                            className={`px-2 py-1 rounded-md text-xs font-semibold

                            ${
                              fan.functional_status === "OK"

                                ? "bg-green-500/20 text-green-400"

                              : fan.functional_status === "FAILED"

                                ? "bg-red-500/20 text-red-400"

                              : "bg-yellow-500/20 text-yellow-400"
                            }`}
                          >

                            {fan.functional_status}

                          </span>

                        </td>

                        {/* SPEED */}

                        <td className="py-4 text-cyan-400 font-mono">

                          {fan.speed || "--"}

                        </td>

                        {/* AIRFLOW */}

                        <td className="py-4 text-muted-foreground">

                          {fan.airflow || "--"}

                        </td>

                      </tr>
                    ))}

                  </tbody>

                </table>

              </div>
            )}

          </div>

        </motion.div>

      </motion.div>

    </AnimatePresence>
  );
}