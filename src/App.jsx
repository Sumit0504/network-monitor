import { Toaster } from "@/components/ui/toaster";

import {
  QueryClientProvider
} from "@tanstack/react-query";

import {
  queryClientInstance
} from "@/lib/query-client";

import {
  Route,
  Routes
} from "react-router-dom";

import {
  useEffect,
  useRef
} from "react";

import PageNotFound from "./lib/PageNotFound";

import socket from "@/lib/socket";

import ProtectedRoute from "@/components/ProtectedRoute";

// =====================================================
// AUTH PAGES
// =====================================================

import Login from "@/pages/Login";

import Register from "@/pages/Register";

import ForgotPassword from "@/pages/ForgotPassword";

import ResetPassword from "@/pages/ResetPassword";

// =====================================================
// APP PAGES
// =====================================================

import AppLayout from "@/components/layout/AppLayout";

import Dashboard from "@/pages/Dashboard";

import CoreSwitch from "@/pages/CoreSwitch";

import Monitoring from "@/pages/Monitoring";

import Logs from "@/pages/Logs";

import Alerts from "@/pages/Alerts";

import Settings from "@/pages/Settings";

import SwitchDetails from "@/pages/SwitchDetails";

// =====================================================
// APP
// =====================================================

function App() {

  // =====================================================
  // PREVENT DUPLICATE ALERTS
  // =====================================================

  const shownAlerts = useRef(
    new Set()
  );

  // =====================================================
  // LIVE ALERT CHECKING
  // =====================================================

useEffect(() => {

  // =====================================================
  // SOCKET CONNECTED
  // =====================================================

  socket.on("connect", () => {

    console.log(
      "⚡ Socket Connected:",
      socket.id
    );
  });

  // =====================================================
  // SOCKET DISCONNECTED
  // =====================================================

  socket.on("disconnect", () => {

    console.log(
      "❌ Socket Disconnected"
    );
  });

  // =====================================================
  // SOCKET RECONNECTED
  // =====================================================

  socket.on("reconnect", () => {

    console.log(
      "🔄 Socket Reconnected"
    );
  });

  // =====================================================
  // LIVE ALERT EVENT
  // =====================================================

  socket.on("new_alert", (alert) => {

    console.log(
      "🚨 LIVE ALERT:",
      alert
    );

    // =====================================
    // UNIQUE ALERT KEY
    // =====================================

    const alertKey =
    `${alert.switch_id}-${alert.metric_type}-${alert.temperature}`;

    // =====================================
    // PREVENT DUPLICATES
    // =====================================

    if (
      shownAlerts.current.has(alertKey)
    ) {
      return;
    }

    shownAlerts.current.add(
      alertKey
    );

    // =====================================
    // NON-BLOCKING ALERT
    // =====================================

    alert(

      `🚨 ${alert.metric_type}\n\n${alert.message}`

    );
  });

  // =====================================================
  // LIVE SWITCH STATUS
  // =====================================================

  socket.on(
    "switch_status",
    (data) => {

      console.log(
        "🖧 SWITCH STATUS:",
        data
      );
    }
  );

  // =====================================================
  // LIVE HEALTH UPDATE
  // =====================================================
  
  socket.on(
    "health_update",
    (data) => {
    
      console.log(
        "📡 LIVE HEALTH:",
        data
      );
    
      // =====================================
      // FUTURE:
      // update dashboard state here
      // =====================================
    }
  );

  // =====================================================
  // LIVE LOGS
  // =====================================================

  socket.on(
    "new_log",
    (log) => {

      console.log(
        "📜 NEW LOG:",
        log
      );
    }
  );

  // =====================================================
  // CLEANUP
  // =====================================================

  return () => {

    socket.off("connect");

    socket.off("disconnect");

    socket.off("reconnect");

    socket.off("new_alert");

    socket.off("switch_status");

    socket.off("new_log");

    socket.off("health_update");
  };

}, []);

  // =====================================================
  // UI
  // =====================================================

  return (

    <QueryClientProvider
      client={queryClientInstance}
    >

      <Routes>

        {/* ================================= */}
        {/* PUBLIC ROUTES */}
        {/* ================================= */}

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />

        {/* ================================= */}
        {/* PROTECTED ROUTES */}
        {/* ================================= */}

        <Route
          element={<ProtectedRoute />}
        >

          <Route
            element={<AppLayout />}
          >

            <Route
              path="/"
              element={<Dashboard />}
            />

            <Route
              path="/core-switch"
              element={<CoreSwitch />}
            />

            <Route
              path="/monitoring"
              element={<Monitoring />}
            />

            <Route
              path="/switch/:id"
              element={<SwitchDetails />}
            />

            <Route
              path="/logs"
              element={<Logs />}
            />

            <Route
              path="/alerts"
              element={<Alerts />}
            />

            <Route
              path="/settings"
              element={<Settings />}
            />

          </Route>

        </Route>

        {/* ================================= */}
        {/* FALLBACK */}
        {/* ================================= */}

        <Route
          path="*"
          element={<PageNotFound />}
        />

      </Routes>

      <Toaster />

    </QueryClientProvider>
  );
}

export default App;