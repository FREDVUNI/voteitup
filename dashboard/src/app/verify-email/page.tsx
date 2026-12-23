"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../lib/api";
import { LANDING_URL } from "../lib/config";

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const { verifyEmail } = useAuth();
  const hasRun = useRef(false);

  const [status, setStatus] = useState<"verifying" | "done" | "error">(
    token ? "verifying" : "error",
  );
  const [error, setError] = useState<string | null>(
    token ? null : "This link is missing its verification token.",
  );

  useEffect(() => {
    if (!token || hasRun.current) return;
    hasRun.current = true;

    verifyEmail(token)
      .then(() => {
        setStatus("done");
        setTimeout(() => router.replace("/dashboard"), 1200);
      })
      .catch((err) => {
        setError(
          err instanceof ApiError ? err.message : "Something went wrong",
        );
        setStatus("error");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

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
        <div className="card-surface p-8 text-center">
          {status === "verifying" && (
            <>
              <h1 className="text-2xl font-bold text-gray-900">
                Verifying your email...
              </h1>
              <p className="mt-2 text-sm text-gray-500">One moment.</p>
            </>
          )}

          {status === "done" && (
            <>
              <h1 className="text-2xl font-bold text-gray-900">
                Email verified
              </h1>
              <div className="mt-4 rounded-lg bg-green-50 border border-green-100 px-4 py-3">
                <p className="text-sm text-green-800">
                  Taking you to your dashboard...
                </p>
              </div>
            </>
          )}

          {status === "error" && (
            <>
              <h1 className="text-2xl font-bold text-gray-900">
                Verification failed
              </h1>
              <p className="mt-2 text-sm text-red-600" role="alert">
                {error}
              </p>
              <p className="mt-4 text-sm text-gray-500">
                Need a new link?{" "}
                <Link href="/signup" className="text-indigo-600 hover:underline">
                  Sign up again
                </Link>{" "}
                to request one.
              </p>
            </>
          )}

          <p className="mt-6 text-sm text-gray-500">
            <Link href="/login" className="text-indigo-600 hover:underline">
              Back to log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailContent />
    </Suspense>
  );
}
