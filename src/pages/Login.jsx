import React, { useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

import { Label } from "@/components/ui/label";

import {
  LogIn,
  Mail,
  Lock,
  Loader2
} from "lucide-react";

import AuthLayout from "@/components/AuthLayout";

import GoogleIcon from "@/components/GoogleIcon";

export default function Login() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);

  // =====================================================
  // LOGIN HANDLER
  // =====================================================

  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");

    setLoading(true);

    try {

      const response = await fetch(
        "/api/auth/login",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            email: email.trim(),
            password: password.trim()
          })
        }
      );

      const data = await response.json();

      console.log("LOGIN RESPONSE:", data);

      // =============================================
      // SUCCESS
      // =============================================

      if (response.ok) {

        // SAVE TOKEN
        localStorage.setItem(
          "token",
          data.access_token
        );

        // SAVE USER INFO
        localStorage.setItem(
          "username",
          data.username
        );

        localStorage.setItem(
          "role",
          data.role
        );

        console.log("✅ LOGIN SUCCESS");

        // REDIRECT
        navigate("/");

      } else {

        setError(
          data.error || "Invalid email or password"
        );
      }

    } catch (err) {

      console.error(err);

      setError("Server connection failed");

    } finally {

      setLoading(false);
    }
  };

  // =====================================================
  // GOOGLE LOGIN TEMP
  // =====================================================

  const handleGoogle = () => {

    alert("Google login not implemented yet");
  };

  // =====================================================
  // UI
  // =====================================================

  return (

    <AuthLayout
      icon={LogIn}

      title="Welcome back"

      subtitle="Log in to your account"

      footer={
        <>
          Don't have an account?{" "}

          <Link
            to="/register"
            className="text-primary font-medium hover:underline"
          >
            Create one
          </Link>
        </>
      }
    >

      {/* GOOGLE BUTTON */}

      <Button
        variant="outline"
        className="w-full h-12 text-sm font-medium mb-6"
        onClick={handleGoogle}
      >

        <GoogleIcon className="w-5 h-5 mr-2" />

        Continue with Google

      </Button>

      {/* DIVIDER */}

      <div className="relative mb-6">

        <div className="absolute inset-0 flex items-center">

          <div className="w-full border-t border-border" />

        </div>

        <div className="relative flex justify-center text-xs uppercase">

          <span className="bg-card px-3 text-muted-foreground">
            or
          </span>

        </div>

      </div>

      {/* ERROR */}

      {error && (

        <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">

          {error}

        </div>
      )}

      {/* FORM */}

      <form
        onSubmit={handleSubmit}
        className="space-y-4"
      >

        {/* EMAIL */}

        <div className="space-y-2">

          <Label htmlFor="email">
            Email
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

        {/* PASSWORD */}

        <div className="space-y-2">

          <div className="flex items-center justify-between">

            <Label htmlFor="password">
              Password
            </Label>

          </div>

          <div className="relative">

            <Lock
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"
              aria-hidden="true"
            />

            <Input
              id="password"

              type="password"

              autoComplete="current-password"

              placeholder="••••••••"

              value={password}

              onChange={(e) =>
                setPassword(e.target.value)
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

              Logging in...
            </>
          ) : (
            "Log in"
          )}

        </Button>

      </form>

    </AuthLayout>
  );
}