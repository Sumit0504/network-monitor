import React, { useState } from "react";

import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";

import {
  Lock,
  AlertTriangle
} from "lucide-react";

import AuthLayout from "@/components/AuthLayout";

export default function ResetPassword() {

  const [message, setMessage] = useState("");

  // =====================================================
  // HANDLE RESET
  // =====================================================

  const handleSubmit = async (e) => {

    e.preventDefault();

    // TEMP PLACEHOLDER
    setMessage(
      "Password reset feature is not implemented yet."
    );
  };

  // =====================================================
  // UI
  // =====================================================

  return (

    <AuthLayout
      icon={Lock}

      title="Reset Password"

      subtitle="Feature coming soon"
    >

      {/* WARNING */}

      <div className="mb-6 p-4 rounded-lg bg-yellow-500/10 text-yellow-500 text-sm flex items-start gap-3">

        <AlertTriangle className="w-5 h-5 mt-0.5 shrink-0" />

        <div>

          Password reset functionality has not been connected to the Flask backend yet.

        </div>

      </div>

      {/* MESSAGE */}

      {message && (

        <div className="mb-4 p-3 rounded-lg bg-primary/10 text-primary text-sm">

          {message}

        </div>
      )}

      {/* BUTTON */}

      <form onSubmit={handleSubmit}>

        <Button
          type="submit"
          className="w-full h-12 font-medium"
        >

          Reset Password

        </Button>

      </form>

      {/* BACK TO LOGIN */}

      <div className="mt-6 text-center text-sm">

        <Link
          to="/login"
          className="text-primary font-medium hover:underline"
        >

          Back to Login

        </Link>

      </div>

    </AuthLayout>
  );
}