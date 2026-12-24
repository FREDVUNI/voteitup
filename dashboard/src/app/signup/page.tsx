"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { apiFetch, ApiError } from "../lib/api";
import { LANDING_URL } from "../lib/config";
import PasswordInput from "../components/PasswordInput";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function VoterSignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (honeypot) {
      // Silently drop likely-bot submissions (hidden field real users never fill in).
      return;
    }
    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (!email.trim() || !EMAIL_PATTERN.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (!joinCode.trim()) {
      setError("Please enter your school's join code.");
      return;
    }

    setIsSubmitting(true);
    try {
      await apiFetch("/auth/register-voter", {
        method: "POST",
        body: JSON.stringify({
          name,
          email,
          password,
          joinCode: joinCode.trim(),
        }),
      });
      setIsDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResend() {
    setIsResending(true);
    setResendMessage(null);
    try {
      const result = await apiFetch<{ message: string }>(
        "/auth/resend-verification",
        { method: "POST", body: JSON.stringify({ email }) },
      );
      setResendMessage(result.message);
    } catch {
      setResendMessage("Could not resend the email. Please try again shortly.");
    } finally {
      setIsResending(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-app-wash px-4 py-12">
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
          {isDone ? (
            <>
              <h1 className="text-2xl font-bold text-gray-900">Check your email</h1>
              <p className="mt-2 text-sm text-gray-600">
                We&apos;ve sent a verification link to <strong>{email}</strong>.
                Click it to finish creating your account.
              </p>
              <div className="mt-6 space-y-3">
                <button
                  onClick={handleResend}
                  disabled={isResending}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60 transition"
                >
                  {isResending ? "Resending..." : "Resend email"}
                </button>
                {resendMessage && (
                  <p className="text-sm text-gray-500">{resendMessage}</p>
                )}
              </div>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-gray-900">
                Create your voter account
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Ask your school admin for your school&apos;s join code.{" "}
                <Link href="/register" className="text-indigo-600 hover:underline">
                  Registering your school instead?
                </Link>
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Your name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setError(null);
                    }}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                    placeholder="Sam Student"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError(null);
                    }}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                    placeholder="you@school.edu"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Password
                  </label>
                  <PasswordInput
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError(null);
                    }}
                    className="mt-1 block w-full rounded-md border border-gray-300 pl-3 pr-10 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                    placeholder="At least 8 characters"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    School join code
                  </label>
                  <input
                    type="text"
                    value={joinCode}
                    onChange={(e) => {
                      setJoinCode(e.target.value.toUpperCase());
                      setError(null);
                    }}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 font-mono tracking-widest shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                    placeholder="ABC1234"
                  />
                </div>

                {/* Honeypot: hidden from real users via CSS, left blank by them, often filled in by bots. */}
                <div className="absolute -left-[9999px]" aria-hidden="true">
                  <label htmlFor="company">Company</label>
                  <input
                    id="company"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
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
                  className="w-full btn-gradient disabled:opacity-60 text-white font-semibold rounded-lg py-2 transition-transform hover:-translate-y-0.5"
                >
                  {isSubmitting ? "Creating account..." : "Create account"}
                </button>
              </form>
            </>
          )}

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link href="/login" className="text-indigo-600 hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
