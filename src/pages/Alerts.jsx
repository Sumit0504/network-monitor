import React, {
  useEffect,
  useState
} from "react";

import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Shield
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { Badge } from "@/components/ui/badge";

import {
  Tabs,
  TabsList,
  TabsTrigger
} from "@/components/ui/tabs";

import {
  motion,
  AnimatePresence
} from "framer-motion";

import { cn } from "@/lib/utils";

import { format } from "date-fns";

// =====================================================
// SEVERITY CONFIG
// =====================================================

const severityConfig = {

  INFO: {

    color: "text-primary",

    bg: "bg-primary/10",

    border: "border-primary/20",

    icon: Shield
  },

  WARNING: {

    color: "text-chart-3",

    bg: "bg-chart-3/10",

    border: "border-chart-3/20",

    icon: AlertTriangle
  },

  CRITICAL: {

    color: "text-destructive",

    bg: "bg-destructive/10",

    border: "border-destructive/20",

    icon: AlertTriangle
  }
};

export default function Alerts() {

  // =====================================================
  // STATE
  // =====================================================

  const [tab, setTab] = useState("active");

  const [alerts, setAlerts] = useState([]);

  const [loading, setLoading] = useState(true);

  // =====================================================
  // FETCH ALERTS
  // =====================================================

  useEffect(() => {

    const fetchAlerts = async () => {

      try {

        const response = await fetch(
          "http://127.0.0.1:5000/api/alerts"
        );

        const data = await response.json();

        setAlerts(data);

      } catch (err) {

        console.error(
          "Error fetching alerts:",
          err
        );

      } finally {

        setLoading(false);
      }
    };

    // FIRST FETCH
    fetchAlerts();

    // AUTO REFRESH
    const interval = setInterval(
      fetchAlerts,
      10000
    );

    return () => clearInterval(interval);

  }, []);

  // =====================================================
  // FILTER ALERTS
  // =====================================================

  const activeAlerts = alerts.filter(
    (a) => !a.resolved
  );

  const resolvedAlerts = alerts.filter(
    (a) => a.resolved
  );

  const displayedAlerts =
    tab === "active"
      ? activeAlerts
      : resolvedAlerts;

  // =====================================================
  // RESOLVE ALERT
  // =====================================================

  const resolveAlert = async (
    alertId
  ) => {

    try {

      await fetch(

        `http://127.0.0.1:5000/api/alerts/${alertId}/resolve`,

        {
          method: "PUT"
        }
      );

      setAlerts((prev) =>

        prev.map((alert) =>

          alert.alert_id === alertId
            ? {
                ...alert,

                resolved: true,

                resolved_at:
                  new Date().toISOString()
              }
            : alert
        )
      );

    } catch (err) {

      console.error(
        "Resolve alert error:",
        err
      );
    }
  };

  // =====================================================
  // UI
  // =====================================================

  return (

    <div className="space-y-6">

      {/* HEADER */}

      <motion.div
        initial={{ opacity: 0 }}

        animate={{ opacity: 1 }}

        className="flex items-center justify-between"
      >

        <div>

          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">

            <AlertTriangle className="w-5 h-5 text-chart-3" />

            Alerts & Issues

          </h2>

          <p className="text-sm text-muted-foreground mt-0.5">

            {activeAlerts.length} active ·{" "}

            {resolvedAlerts.length} resolved

          </p>

        </div>

        {/* TABS */}

        <Tabs
          value={tab}
          onValueChange={setTab}
        >

          <TabsList className="bg-secondary/50">

            <TabsTrigger
              value="active"
              className="text-xs"
            >

              Active ({activeAlerts.length})

            </TabsTrigger>

            <TabsTrigger
              value="resolved"
              className="text-xs"
            >

              Resolved ({resolvedAlerts.length})

            </TabsTrigger>

          </TabsList>

        </Tabs>

      </motion.div>

      {/* LOADING */}

      {loading && (

        <div className="text-center py-12 text-muted-foreground">

          Loading alerts...

        </div>
      )}

      {/* CONTENT */}

      <AnimatePresence mode="popLayout">

        {/* EMPTY */}

        {displayedAlerts.length === 0 &&
          !loading && (

          <motion.div
            initial={{ opacity: 0 }}

            animate={{ opacity: 1 }}

            exit={{ opacity: 0 }}

            className="glass-panel rounded-xl p-12 text-center"
          >

            <CheckCircle2 className="w-12 h-12 text-accent mx-auto mb-3 opacity-50" />

            <p className="text-muted-foreground">

              {tab === "active"
                ? "No active alerts — all clear!"
                : "No resolved alerts yet."}

            </p>

          </motion.div>
        )}

        {/* ALERT LIST */}

        <div className="space-y-3">

          {displayedAlerts.map((alert) => {

            const config =
              severityConfig[
                alert.severity
              ] || severityConfig.WARNING;

            const Icon = config.icon;

            return (

              <motion.div
                key={alert.alert_id}

                initial={{
                  opacity: 0,
                  x: -20
                }}

                animate={{
                  opacity: 1,
                  x: 0
                }}

                exit={{
                  opacity: 0,
                  x: 20
                }}

                className={cn(
                  "glass-panel rounded-xl p-5 border-l-2",
                  config.border
                )}
              >

                <div className="flex items-start gap-4">

                  {/* ICON */}

                  <div
                    className={cn(
                      "p-2 rounded-lg flex-shrink-0",
                      config.bg
                    )}
                  >

                    <Icon
                      className={cn(
                        "w-5 h-5",
                        config.color
                      )}
                    />

                  </div>

                  {/* CONTENT */}

                  <div className="flex-1 min-w-0">

                    {/* BADGES */}

                    <div className="flex items-center gap-2 mb-1">

                      <Badge
                        variant="outline"

                        className={cn(
                          "text-[10px] uppercase",
                          config.bg,
                          config.color,
                          config.border
                        )}
                      >

                        {alert.severity}

                      </Badge>

                      {alert.metric_type && (

                        <Badge
                          variant="outline"

                          className="text-[10px] text-muted-foreground"
                        >

                          {alert.metric_type}

                        </Badge>
                      )}

                    </div>

                    {/* MESSAGE */}

                    <p className="text-sm text-foreground">

                      {alert.message}

                    </p>

                    {/* SWITCH */}

                    <p className="text-xs text-muted-foreground mt-1">

                      {alert.switch_name} • {alert.ip_address}

                    </p>

                    {/* FOOTER */}

                    <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground font-mono flex-wrap">

                      <span className="flex items-center gap-1">

                        <Clock className="w-3 h-3" />

                        {alert.created_at
                          ? format(
                              new Date(alert.created_at),
                              "MMM dd HH:mm"
                            )
                          : "--"}

                      </span>

                      {alert.metric_value && (

                        <span>

                          Value: {alert.metric_value}

                        </span>
                      )}

                      {alert.resolved_at && (

                        <span>

                          Resolved:{" "}

                          {format(
                            new Date(alert.resolved_at),
                            "MMM dd HH:mm"
                          )}

                        </span>
                      )}

                    </div>

                  </div>

                  {/* BUTTON */}

                  {!alert.resolved && (

                    <Button
                      size="sm"

                      variant="outline"

                      className="flex-shrink-0 text-xs border-accent/30 text-accent hover:bg-accent/10"

                      onClick={() =>
                        resolveAlert(
                          alert.alert_id
                        )
                      }
                    >

                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" />

                      Resolve

                    </Button>
                  )}

                </div>

              </motion.div>
            );
          })}

        </div>

      </AnimatePresence>

    </div>
  );
}