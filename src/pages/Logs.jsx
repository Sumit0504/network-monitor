import React, {
  useEffect,
  useState
} from "react";

import {
  FileText,
  Search,
  Filter
} from "lucide-react";

import { Input } from "@/components/ui/input";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";

import { Badge } from "@/components/ui/badge";

import { ScrollArea } from "@/components/ui/scroll-area";

import { motion } from "framer-motion";

import { cn } from "@/lib/utils";

import { format } from "date-fns";

// =====================================================
// STYLES
// =====================================================

const severityStyles = {

  INFO:
    "bg-primary/10 text-primary border-primary/20",

  WARNING:
    "bg-chart-3/10 text-chart-3 border-chart-3/20",

  ERROR:
    "bg-destructive/10 text-destructive border-destructive/20",

  CRITICAL:
    "bg-destructive/10 text-destructive border-destructive/20",
};

const typeLabels = {

  HEALTH: "Health",

  INTERFACE: "Interface",

  ALERT: "Alert",

  SYSTEM: "System",

  CONFIG: "Config",
};

export default function Logs() {

  // =====================================================
  // STATE
  // =====================================================

  const [searchTerm, setSearchTerm] =
    useState("");

  const [severityFilter, setSeverityFilter] =
    useState("all");

  const [typeFilter, setTypeFilter] =
    useState("all");

  const [logs, setLogs] = useState([]);

  const [loading, setLoading] =
    useState(true);

  // =====================================================
  // FETCH LOGS
  // =====================================================

  useEffect(() => {

    const fetchLogs = async () => {

      try {

        const response = await fetch(
          "http://127.0.0.1:5000/api/logs"
        );

        const data = await response.json();

        setLogs(data);

      } catch (err) {

        console.error(
          "Error fetching logs:",
          err
        );

      } finally {

        setLoading(false);
      }
    };

    // FIRST FETCH
    fetchLogs();

    // AUTO REFRESH
    const interval = setInterval(
      fetchLogs,
      10000
    );

    return () =>
      clearInterval(interval);

  }, []);

  // =====================================================
  // FILTER LOGS
  // =====================================================

  const filteredLogs = logs.filter(
    (log) => {

      const matchSearch =

        !searchTerm ||

        log.message
          ?.toLowerCase()
          .includes(
            searchTerm.toLowerCase()
          );

      const matchSeverity =

        severityFilter === "all" ||

        log.severity === severityFilter;

      const matchType =

        typeFilter === "all" ||

        log.log_type === typeFilter;

      return (

        matchSearch &&
        matchSeverity &&
        matchType
      );
    }
  );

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

          <FileText className="w-5 h-5 text-primary" />

          System Logs

        </h2>

        <p className="text-sm text-muted-foreground mt-0.5">

          Consolidated event history and audit trail

        </p>

      </motion.div>

      {/* FILTERS */}

      <div className="flex flex-wrap gap-3 items-center">

        {/* SEARCH */}

        <div className="relative flex-1 min-w-48">

          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />

          <Input
            placeholder="Search logs..."

            value={searchTerm}

            onChange={(e) =>
              setSearchTerm(
                e.target.value
              )
            }

            className="pl-9 bg-secondary/50 border-border/50 text-sm"
          />

        </div>

        {/* SEVERITY */}

        <Select
          value={severityFilter}
          onValueChange={
            setSeverityFilter
          }
        >

          <SelectTrigger className="w-36 bg-secondary/50 border-border/50">

            <Filter className="w-3.5 h-3.5 mr-2 text-muted-foreground" />

            <SelectValue placeholder="Severity" />

          </SelectTrigger>

          <SelectContent>

            <SelectItem value="all">
              All Severity
            </SelectItem>

            <SelectItem value="INFO">
              Info
            </SelectItem>

            <SelectItem value="WARNING">
              Warning
            </SelectItem>

            <SelectItem value="ERROR">
              Error
            </SelectItem>

            <SelectItem value="CRITICAL">
              Critical
            </SelectItem>

          </SelectContent>

        </Select>

        {/* TYPE */}

        <Select
          value={typeFilter}
          onValueChange={setTypeFilter}
        >

          <SelectTrigger className="w-36 bg-secondary/50 border-border/50">

            <SelectValue placeholder="Type" />

          </SelectTrigger>

          <SelectContent>

            <SelectItem value="all">
              All Types
            </SelectItem>

            <SelectItem value="HEALTH">
              Health
            </SelectItem>

            <SelectItem value="INTERFACE">
              Interface
            </SelectItem>

            <SelectItem value="ALERT">
              Alert
            </SelectItem>

            <SelectItem value="SYSTEM">
              System
            </SelectItem>

            <SelectItem value="CONFIG">
              Config
            </SelectItem>

          </SelectContent>

        </Select>

      </div>

      {/* TABLE */}

      <motion.div
        initial={{
          opacity: 0,
          y: 20
        }}

        animate={{
          opacity: 1,
          y: 0
        }}

        className="glass-panel rounded-xl overflow-hidden"
      >

        <ScrollArea className="h-[calc(100vh-16rem)]">

          <table className="w-full text-sm">

            {/* HEADER */}

            <thead className="sticky top-0 bg-card z-10">

              <tr className="text-muted-foreground text-xs uppercase tracking-wider border-b border-border/50">

                <th className="text-left py-3 px-4 font-medium">

                  Time

                </th>

                <th className="text-left py-3 px-4 font-medium">

                  Severity

                </th>

                <th className="text-left py-3 px-4 font-medium">

                  Type

                </th>

                <th className="text-left py-3 px-4 font-medium">

                  Switch

                </th>

                <th className="text-left py-3 px-4 font-medium">

                  Message

                </th>

              </tr>

            </thead>

            {/* BODY */}

            <tbody className="divide-y divide-border/20">

              {/* LOADING */}

              {loading && (

                <tr>

                  <td
                    colSpan={5}

                    className="text-center py-12 text-muted-foreground"
                  >

                    Loading logs...

                  </td>

                </tr>
              )}

              {/* EMPTY */}

              {!loading &&
                filteredLogs.length === 0 && (

                <tr>

                  <td
                    colSpan={5}

                    className="text-center py-12 text-muted-foreground"
                  >

                    No logs found

                  </td>

                </tr>
              )}

              {/* LOGS */}

              {filteredLogs.map(
                (log, index) => (

                <tr
                  key={index}

                  className="hover:bg-secondary/20 transition-colors"
                >

                  {/* TIME */}

                  <td className="py-3 px-4 font-mono text-xs text-muted-foreground whitespace-nowrap">

                    {log.created_at
                      ? format(
                          new Date(
                            log.created_at
                          ),
                          "MMM dd HH:mm:ss"
                        )
                      : "--"}

                  </td>

                  {/* SEVERITY */}

                  <td className="py-3 px-4">

                    <Badge
                      variant="outline"

                      className={cn(
                        "text-[10px] uppercase",

                        severityStyles[
                          log.severity
                        ]
                      )}
                    >

                      {log.severity}

                    </Badge>

                  </td>

                  {/* TYPE */}

                  <td className="py-3 px-4 text-xs text-muted-foreground">

                    {typeLabels[
                      log.log_type
                    ] || log.log_type}

                  </td>

                  {/* SWITCH */}

                  <td className="py-3 px-4 text-xs">

                    <div className="font-medium text-foreground">

                      {log.switch_name ||
                        "Unknown"}

                    </div>

                    <div className="text-muted-foreground">

                      {log.ip_address ||
                        "--"}

                    </div>

                  </td>

                  {/* MESSAGE */}

                  <td className="py-3 px-4 text-foreground max-w-md">

                    {log.message}

                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </ScrollArea>

      </motion.div>

    </div>
  );
}