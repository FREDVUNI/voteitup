"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus, Info } from "lucide-react";
import { apiFetch, ApiError } from "../../../lib/api";
import { useAuth } from "../../../context/AuthContext";
import { useToast } from "../../../context/ToastContext";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClass =
  "mt-1.5 block w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500";
const labelClass = "block text-sm font-semibold text-gray-700";

export default function NewVoterPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const { showSuccess } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && user?.role !== "SCHOOL_ADMIN") {
      router.replace("/dashboard");
    }
  }, [isLoading, user, router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Please enter the voter's name.");
      return;
    }
    if (!email.trim() || !EMAIL_PATTERN.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Temporary password must be at least 8 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      await apiFetch("/users/voters", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });
      showSuccess(`${name.trim()} was added as a voter.`);
      router.replace("/dashboard/voters");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not add voter");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full px-4 sm:px-6 md:px-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
          Voters
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Add a Voter</h1>
      </div>

      <div className="space-y-6">
        <div className="card-surface overflow-hidden">
          <div className="flex items-center gap-3 border-b border-gray-100 px-6 py-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50">
              <UserPlus className="h-4 w-4 text-indigo-600" />
            </span>
            <h2 className="text-sm font-semibold text-gray-900">Voter Details</h2>
          </div>

          <form onSubmit={handleSubmit} noValidate className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className={labelClass}>Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError(null);
                  }}
                  className={inputClass}
                  placeholder="Ada Student"
                />
              </div>
              <div>
                <label className={labelClass}>Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError(null);
                  }}
                  className={inputClass}
                  placeholder="student@school.edu"
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Temporary password</label>
                <input
                  type="text"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
                  className={inputClass}
                  placeholder="At least 8 characters"
                />
                <p className="mt-1.5 text-xs text-gray-400">
                  Share this with the student — they can change it after logging in.
                </p>
              </div>
            </div>

            {error && (
              <p className="mt-5 text-sm text-red-600" role="alert">
                {error}
              </p>
            )}

            <div className="mt-6 flex items-center gap-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-gradient disabled:opacity-60 text-white font-semibold rounded-lg px-4 py-2.5 text-sm transition-transform hover:-translate-y-0.5"
              >
                {isSubmitting ? "Adding..." : "Add Voter"}
              </button>
              <button
                type="button"
                onClick={() => router.replace("/dashboard/voters")}
                className="text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>

        <div className="bg-indigo-50 border border-indigo-100 p-6">
          <div className="flex items-center gap-2 text-indigo-900">
            <Info className="h-4 w-4" />
            <h3 className="text-sm font-semibold">Adding voters</h3>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-indigo-900/80 list-disc list-inside">
            <li>Each voter gets one login tied to your school.</li>
            <li>They can vote once per poll while a campaign is active.</li>
            <li>The temporary password is a starting point — they can change it anytime in Settings.</li>
            <li>Use their real school email so results stay easy to audit.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
