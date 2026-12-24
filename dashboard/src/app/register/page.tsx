"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../lib/api";
import { LANDING_URL } from "../lib/config";
import PasswordInput from "../components/PasswordInput";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const { registerSchool } = useAuth();
  const router = useRouter();
  const [schoolName, setSchoolName] = useState("");
  const [adminName, setAdminName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (honeypot) {
      // Silently drop likely-bot submissions (hidden field real users never fill in).
      return;
    }
    if (!schoolName.trim()) {
      setError("Please enter your school's name.");
      return;
    }
    if (!adminName.trim()) {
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
    if (!agreedToTerms) {
      setError("Please accept the Terms of Service and Privacy Policy to continue.");
      return;
    }

    setIsSubmitting(true);
    try {
      await registerSchool({ schoolName, adminName, email, password });
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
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
        <h1 className="text-2xl font-bold text-gray-900">
          Register your school
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Creates your school&apos;s account and your admin login.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              School name
            </label>
            <input
              type="text"
              value={schoolName}
              onChange={(e) => {
                setSchoolName(e.target.value);
                setError(null);
              }}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              placeholder="Riverside High School"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Your name
            </label>
            <input
              type="text"
              value={adminName}
              onChange={(e) => {
                setAdminName(e.target.value);
                setError(null);
              }}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              placeholder="Ada Admin"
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

          <div className="flex items-start gap-2">
            <input
              id="agree-terms"
              type="checkbox"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <label htmlFor="agree-terms" className="text-sm text-gray-600">
              I agree to the{" "}
              <a
                href={`${LANDING_URL}/terms`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 hover:underline"
              >
                Terms of Service
              </a>{" "}
              and{" "}
              <a
                href={`${LANDING_URL}/privacy`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 hover:underline"
              >
                Privacy Policy
              </a>
              .
            </label>
          </div>

          {error && (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting || !agreedToTerms}
            className="w-full btn-gradient disabled:opacity-60 text-white font-semibold rounded-lg py-2 transition-transform hover:-translate-y-0.5"
          >
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Already registered?{" "}
          <Link href="/login" className="text-indigo-600 hover:underline">
            Log in
          </Link>
        </p>
        </div>
      </div>
    </div>
  );
}
