"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  FiLock,
  FiArrowRight,
  FiArrowLeft,
  FiClock,
  FiCheckCircle,
} from "react-icons/fi";
  const page=()=>{

  return(<Suspense>
<ResetPasswordPage />

  </Suspense>)
}

 function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // 15 minutes
  const RESET_TIME = 15 * 60;

  const [timeLeft, setTimeLeft] = useState(RESET_TIME);

  /*
   * =========================
   * 15 MINUTE TOKEN TIMER
   * =========================
   */
  useEffect(() => {
    if (!token) {
      return;
    }

    const expiresAtKey = `password-reset-expiry-${token}`;

    let expiresAt = localStorage.getItem(expiresAtKey);

    if (!expiresAt) {
      expiresAt = String(Date.now() + RESET_TIME * 1000);
      localStorage.setItem(expiresAtKey, expiresAt);
    }

    const expiryTime = Number(expiresAt);

    const updateTimer = () => {
      const remaining = Math.max(
        0,
        Math.floor((expiryTime - Date.now()) / 1000)
      );

      setTimeLeft(remaining);

      if (remaining <= 0) {
        localStorage.removeItem(expiresAtKey);

        router.replace("/");
      }
    };

    updateTimer();

    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [token, router]);

  /*
   * =========================
   * FORMAT TIMER
   * =========================
   */
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      secs
    ).padStart(2, "0")}`;
  };

  /*
   * =========================
   * RESET PASSWORD
   * =========================
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!token) {
      setError("This password reset link is invalid or missing.");
      return;
    }

    if (timeLeft <= 0) {
      router.replace("/");
      return;
    }

    if (!password || !confirmPassword) {
      setError("Please enter both password fields.");
      return;
    }

    if (password.length < 8 || password.length > 72) {
      setError("Password must be between 8 and 72 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const apiUrl =
        process.env.NEXT_PUBLIC_SERVER_URL ||
        "http://localhost:8000/api/v1/user/auth";

      const response = await fetch(
        `${apiUrl}/auth/resetpassword`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token,
            password,
            confirmPassword,
          }),
        }
      );

      const contentType =
        response.headers.get("content-type") || "";

      let data;

      if (contentType.includes("application/json")) {
        data = await response.json();
      } else {
        const text = await response.text();

        console.error(
          "Reset password API returned:",
          text
        );

        throw new Error(
          `Server returned an invalid response (${response.status})`
        );
      }

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "Unable to reset password."
        );
      }

      // Remove local expiry once successfully used
      localStorage.removeItem(
        `password-reset-expiry-${token}`
      );

      setMessage(
        data?.message ||
          "Password reset successfully."
      );

      setPassword("");
      setConfirmPassword("");

      /*
       * Redirect after successful reset
       */
      setTimeout(() => {
        router.replace("/");
      }, 1500);

    } catch (err) {
      console.error(
        "Reset password error:",
        err
      );

      setError(
        err?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[80vh] flex items-center justify-center p-4 sm:p-6">

      {/* Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-white/[0.05] rounded-full blur-3xl" />

        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-[#467B23]/20 rounded-full blur-3xl" />
      </div>

      {/* Modal */}
      <div className="relative w-full max-w-md">

        <div className="relative bg-white w-full rounded-3xl shadow-2xl border border-[#01193B]/10 overflow-hidden">

          {/* Header */}
          <div className="pt-8 px-6 sm:px-8 pb-5 text-center">

            {/* Logo */}
            <div className="flex justify-center mb-5">
          
            </div>

            <h3 className="text-2xl font-semibold text-[#01193B] tracking-tight">
              Reset Password
            </h3>

            <p className="text-xs sm:text-sm text-[#01193B]/60 mt-1">
              Create a new password for your account
            </p>

          </div>

          {/* Timer */}
          {token && timeLeft > 0 && (
            <div className="px-6 sm:px-8 mb-5">
              <div className="flex items-center justify-between bg-[#F8FAFC] border border-[#01193B]/10 rounded-2xl px-4 py-3">

                <div className="flex items-center gap-2">
                  <FiClock
                    size={16}
                    className={
                      timeLeft <= 60
                        ? "text-red-500"
                        : "text-[#01193B]/50"
                    }
                  />

                  <span className="text-xs font-medium text-[#01193B]/60">
                    Link expires in
                  </span>
                </div>

                <span
                  className={`text-sm font-bold tabular-nums ${
                    timeLeft <= 60
                      ? "text-red-500"
                      : "text-[#01193B]"
                  }`}
                >
                  {formatTime(timeLeft)}
                </span>

              </div>
            </div>
          )}

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="px-6 sm:px-8 pb-8 space-y-4"
          >

            {/* Invalid Token */}
            {!token && (
              <div className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600">
                This password reset link is invalid or missing.
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {/* Success */}
            {message && (
              <div className="rounded-xl bg-green-50 border border-green-100 px-4 py-3 text-sm text-[#467B23] flex items-center gap-2">
                <FiCheckCircle size={16} />
                <span>{message}</span>
              </div>
            )}

            {/* New Password */}
            <div>

              <label className="text-[11px] font-bold text-[#01193B]/50 uppercase tracking-wider mb-2 block">
                New Password
              </label>

              <div className="flex items-center bg-[#F8FAFC] px-4 py-3.5 rounded-2xl border border-[#01193B]/10 focus-within:border-[#467B23] transition-colors">

                <FiLock
                  size={18}
                  className="text-[#01193B]/40 shrink-0 mr-3"
                />

                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  disabled={
                    loading ||
                    !token ||
                    timeLeft <= 0
                  }
                  className="bg-transparent border-none outline-none w-full text-sm text-[#01193B] placeholder:text-[#01193B]/30"
                />

              </div>

            </div>

            {/* Confirm Password */}
            <div>

              <label className="text-[11px] font-bold text-[#01193B]/50 uppercase tracking-wider mb-2 block">
                Confirm Password
              </label>

              <div className="flex items-center bg-[#F8FAFC] px-4 py-3.5 rounded-2xl border border-[#01193B]/10 focus-within:border-[#467B23] transition-colors">

                <FiLock
                  size={18}
                  className="text-[#01193B]/40 shrink-0 mr-3"
                />

                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) =>
                    setConfirmPassword(
                      e.target.value
                    )
                  }
                  disabled={
                    loading ||
                    !token ||
                    timeLeft <= 0
                  }
                  className="bg-transparent border-none outline-none w-full text-sm text-[#01193B] placeholder:text-[#01193B]/30"
                />

              </div>

            </div>

            {/* Requirement */}
            <p className="text-[11px] text-[#01193B]/40">
              Password must be between 8 and 72 characters.
            </p>

            {/* Submit */}
            <button
              type="submit"
              disabled={
                loading ||
                !token ||
                timeLeft <= 0
              }
              className="
                w-full
                py-4
                rounded-2xl
                text-xs
                font-semibold
                uppercase
                tracking-wider
                text-white
                transition-all
                shadow-md
                flex
                items-center
                justify-center
                gap-2
                mt-2
                bg-[#01193B]
                hover:bg-[#022454]
                disabled:opacity-70
                disabled:cursor-not-allowed
              "
            >
              {loading
                ? "Processing..."
                : timeLeft <= 0
                ? "Link Expired"
                : "Reset Password"}

              {!loading &&
                timeLeft > 0 && (
                  <FiArrowRight size={16} />
                )}
            </button>

            {/* Back to Login */}
            <div className="text-center pt-2">

              <button
                type="button"
                onClick={() => router.push("/")}
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#467B23] hover:underline"
              >
                <FiArrowLeft size={14} />
                Back to Home
              </button>

            </div>

          </form>

        </div>

        <p className="text-center text-[11px] text-white/50 mt-5">
          Your password reset link is valid for 15 minutes.
        </p>

      </div>

    </main>
  );
}


export default page