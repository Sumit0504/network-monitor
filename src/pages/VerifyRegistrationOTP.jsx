import React, { useState } from "react";

import { useNavigate } from "react-router-dom";

export default function VerifyRegistrationOTP() {

  const navigate = useNavigate();

  const [otp, setOtp] = useState("");

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const email = localStorage.getItem(
    "pendingVerificationEmail"
  );

  const handleVerify = async (e) => {

    e.preventDefault();

    setLoading(true);

    setError("");

    try {

      const response = await fetch(
        "/api/auth/verify-registration-otp",
        {
          method: "POST",

          headers: {
            "Content-Type":
            "application/json"
          },

          body: JSON.stringify({

            email,
            otp

          })
        }
      );

      const data = await response.json();

      if (response.ok) {

        localStorage.setItem(
          "token",
          data.access_token
        );

        localStorage.setItem(
          "username",
          data.username
        );

        localStorage.setItem(
          "role",
          data.role
        );

        localStorage.removeItem(
          "pendingVerificationEmail"
        );

        navigate("/");

      } else {

        setError(
          data.error ||
          "OTP verification failed"
        );
      }

    } catch (err) {

      setError(
        "Server connection failed"
      );

    } finally {

      setLoading(false);
    }
  };

  return (

    <div className="max-w-md mx-auto mt-20">

      <h2>
        Verify Email
      </h2>

      <p>
        OTP sent to:
        {email}
      </p>

      {error && (

        <p>
          {error}
        </p>
      )}

      <form
        onSubmit={handleVerify}
      >

        <input

          type="text"

          maxLength="6"

          value={otp}

          onChange={(e)=>
            setOtp(
              e.target.value
            )
          }

          placeholder="Enter OTP"

          required
        />

        <button
          type="submit"
          disabled={loading}
        >

          {loading
            ? "Verifying..."
            : "Verify OTP"}

        </button>

      </form>

    </div>
  );
}