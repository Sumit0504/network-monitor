import React, { useState } from "react";

import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

import { Label } from "@/components/ui/label";

import {
  Mail,
  ArrowLeft,
  Loader2,
  AlertTriangle
} from "lucide-react";

import AuthLayout from "@/components/AuthLayout";

export default function ForgotPassword() {

  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(false);

  const [sent, setSent] = useState(false);

  // =====================================================
  // HANDLE SUBMIT
  // =====================================================

  const handleSubmit = async (e) => {

    e.preventDefault();

    setLoading(true);

    // TEMP PLACEHOLDER
    setTimeout(() => {

      setLoading(false);

      setSent(true);

    }, 1000);
  };

  // =====================================================
  // UI
  // =====================================================

  return (

    <AuthLayout
      icon={Mail}

      title="Forgot Password"

      subtitle="Password recovery feature coming soon"

      footer={
        <Link
          to="/login"
          className="text-primary font-medium hover:underline"
        >

          <ArrowLeft className="w-3 h-3 inline mr-1" />

          Back to log in

        </Link>
      }
    >

      {/* WARNING */}

      <div className="mb-6 p-4 rounded-lg bg-yellow-500/10 text-yellow-500 text-sm flex items-start gap-3">

        <AlertTriangle className="w-5 h-5 mt-0.5 shrink-0" />

        <div>

          Password reset email functionality has not been connected to Flask backend yet.

        </div>

      </div>

      {/* SUCCESS */}

      {sent ? (

        <p className="text-sm text-foreground text-center">

          Reset password feature will be implemented in future updates.

        </p>

      ) : (

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >

          {/* EMAIL */}

          <div className="space-y-2">

            <Label htmlFor="email">

              Email address

            </Label>

            <div className="relative">

              <Mail
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"
                aria-hidden="true"
              />

              <Input
                id="email"

                type="email"

                autoComplete="email"

                autoFocus

                placeholder="you@example.com"

                value={email}

                onChange={(e) =>
                  setEmail(e.target.value)
                }

                className="pl-10 h-12"

                required
              />

            </div>

          </div>

          {/* BUTTON */}

          <Button
            type="submit"

            className="w-full h-12 font-medium"

            disabled={loading}
          >

            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />

                Sending...
              </>
            ) : (
              "Send reset link"
            )}

          </Button>

        </form>
      )}

    </AuthLayout>
  );
}