import { Toaster } from "@/components/ui/toaster";
import Assistant from "@/pages/Assistant";

import {
  QueryClientProvider,
} from "@tanstack/react-query";

import {
  queryClientInstance,
} from "@/lib/query-client";

import {
  Route,
  Routes,
} from "react-router-dom";

import PageNotFound from "./lib/PageNotFound";

import ProtectedRoute from "@/components/ProtectedRoute";

// =====================================================
// AUTH PAGES
// =====================================================

import Login from "@/pages/Login";
import Register from "@/pages/Register";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import VerifyRegistrationOTP from "@/pages/VerifyRegistrationOTP";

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
  return (
    <QueryClientProvider client={queryClientInstance}>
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
          path="/verify-registration-otp"
          element={<VerifyRegistrationOTP />}
        />
        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />

        {/* ================================= */}
        {/* PROTECTED ROUTES */}
        {/* ================================= */}

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>

            <Route
              path="/"
              element={<Dashboard />}
            />

            <Route
              path="/assistant"
              element={<Assistant />}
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