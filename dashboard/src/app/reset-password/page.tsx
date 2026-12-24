"use client";

import { FormEvent, Suspense, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams, useRouter } from "next/navigation";
import { apiFetch, ApiError } from "../lib/api";
import { LANDING_URL } from "../lib/config";
import PasswordInput from "../components/PasswordInput";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDone, setIsDone] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError("This reset link is missing its token. Please request a new one.");
      return;
    }
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }

    setIsSubmitting(true);
    try {
      await apiFetch("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, newPassword }),
      });
      setIsDone(true);
      setTimeout(() => router.replace("/login"), 2500);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-app-wash px-4">
      <div className="w-full max-w-md">
        <Link
          href={LANDING_URL}
          className="flex items-center justify-center gap-3 mb-8 text-gray-700 hover:text-indigo-600 transition"
        >
          <Image
            src="/images/logo-icon.png"
            alt="VoteItUp logo"
            width={56}
            height={56}
            className="h-14 w-14"
          />
          <span className="text-2xl font-bold">VoteItUp</span>
        </Link>
        <div className="card-surface p-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Choose a new password
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Make it at least 8 characters.
          </p>

          {isDone ? (
            <div className="mt-6 rounded-lg bg-green-50 border border-green-100 px-4 py-3">
              <p className="text-sm text-green-800">
                Your password has been reset. Taking you to log in...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              {!token && (
                <p className="text-sm text-red-600" role="alert">
                  This link is missing its reset token. Please request a new
                  one from the{" "}
                  <Link href="/forgot-password" className="underline">
                    forgot password
                  </Link>{" "}
                  page.
                </p>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  New password
                </label>
                <PasswordInput
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    setError(null);
                  }}
                  className="mt-1.5 block w-full rounded-lg border border-gray-300 pl-3.5 pr-10 py-2.5 text-sm shadow-sm placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="At least 8 characters"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Confirm new password
                </label>
                <PasswordInput
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setError(null);
                  }}
                  className="mt-1.5 block w-full rounded-lg border border-gray-300 pl-3.5 pr-10 py-2.5 text-sm shadow-sm placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="Re-enter your new password"
                />
              </div>

              {error && (
                <p className="text-sm text-red-600" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full btn-gradient disabled:opacity-60 text-white font-semibold rounded-lg py-2.5 transition-transform hover:-translate-y-0.5"
              >
                {isSubmitting ? "Resetting..." : "Reset password"}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-gray-500">
            <Link href="/login" className="text-indigo-600 hover:underline">
              Back to log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
