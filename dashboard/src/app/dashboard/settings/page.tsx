"use client";

import { FormEvent, useEffect, useState } from "react";
import { Copy, Info, KeyRound, Mail, RefreshCw, School, ShieldCheck, Users } from "lucide-react";
import { apiFetch, ApiError } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

const inputClass =
  "mt-1.5 block w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500";
const labelClass = "block text-sm font-semibold text-gray-700";

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function roleLabel(role?: string): string {
  if (role === "SUPER_ADMIN") return "Super Admin";
  if (role === "SCHOOL_ADMIN") return "School Admin";
  return "Voter";
}

export default function SettingsPage() {
  const { user, school, refreshToken } = useAuth();
  const { showSuccess, showError } = useToast();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const isAdmin = user?.role === "SCHOOL_ADMIN";
  const [joinCode, setJoinCode] = useState<string | null>(null);
  const [isRegenerating, setIsRegenerating] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;
    apiFetch<{ joinCode: string }>("/schools/join-code")
      .then((result) => setJoinCode(result.joinCode))
      .catch(() => {});
  }, [isAdmin]);

  async function handleCopyJoinCode() {
    if (!joinCode) return;
    try {
      await navigator.clipboard.writeText(joinCode);
      showSuccess("Join code copied.");
    } catch {
      showError("Could not copy to clipboard.");
    }
  }

  async function handleRegenerateJoinCode() {
    if (
      !window.confirm(
        "Regenerate the join code? The current code will stop working immediately.",
      )
    ) {
      return;
    }
    setIsRegenerating(true);
    try {
      const result = await apiFetch<{ joinCode: string }>(
        "/schools/join-code/regenerate",
        { method: "POST" },
      );
      setJoinCode(result.joinCode);
      showSuccess("Join code regenerated.");
    } catch (err) {
      showError(
        err instanceof ApiError ? err.message : "Could not regenerate the join code.",
      );
    } finally {
      setIsRegenerating(false);
    }
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    setPasswordError(null);

    if (!currentPassword) {
      setPasswordError("Enter your current password.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation don't match.");
      return;
    }

    setIsSavingPassword(true);
    try {
      const result = await apiFetch<{ success: boolean; token: string }>(
        "/users/me/password",
        {
          method: "PATCH",
          body: JSON.stringify({ currentPassword, newPassword }),
        },
      );
      refreshToken(result.token);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showSuccess("Password updated.");
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Could not update password.";
      setPasswordError(message);
      showError(message);
    } finally {
      setIsSavingPassword(false);
    }
  }

  return (
    <div className="w-full px-4 sm:px-6 md:px-8 space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
          Account
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Settings</h1>
      </div>

      <div className="space-y-6">
        <div className="card-surface overflow-hidden">
          <div className="flex items-center gap-4 border-b border-gray-100 px-6 py-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
              {user ? initials(user.name) : ""}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {user?.name}
              </p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
            <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 shrink-0">
              <ShieldCheck className="h-3.5 w-3.5" />
              {roleLabel(user?.role)}
            </span>
          </div>
          <dl className="px-6 py-4 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <dt className="flex items-center gap-2 text-gray-500">
                <Mail className="h-4 w-4 text-gray-400" />
                Email
              </dt>
              <dd className="font-medium text-gray-900">{user?.email}</dd>
            </div>
            {school && (
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-2 text-gray-500">
                  <School className="h-4 w-4 text-gray-400" />
                  School
                </dt>
                <dd className="font-medium text-gray-900">{school.name}</dd>
              </div>
            )}
            <div className="flex items-center justify-between">
              <dt className="flex items-center gap-2 text-gray-500">
                <ShieldCheck className="h-4 w-4 text-gray-400" />
                Role
              </dt>
              <dd className="font-medium text-gray-900">{roleLabel(user?.role)}</dd>
            </div>
          </dl>
        </div>

        {isAdmin && (
          <div className="card-surface overflow-hidden">
            <div className="flex items-center gap-3 border-b border-gray-100 px-6 py-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50">
                <Users className="h-4 w-4 text-indigo-600" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-gray-900">Voter Sign-up</h2>
                <p className="text-xs text-gray-500">
                  Share this code so students can create their own account.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 p-6">
              <span className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 font-mono text-lg font-semibold tracking-[0.2em] text-gray-900">
                {joinCode ?? "......."}
              </span>
              <button
                onClick={handleCopyJoinCode}
                disabled={!joinCode}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy
              </button>
              <button
                onClick={handleRegenerateJoinCode}
                disabled={!joinCode || isRegenerating}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isRegenerating ? "animate-spin" : ""}`} />
                Regenerate
              </button>
            </div>
          </div>
        )}

        <div className="card-surface overflow-hidden">
          <div className="flex items-center gap-3 border-b border-gray-100 px-6 py-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50">
              <KeyRound className="h-4 w-4 text-indigo-600" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-gray-900">Change Password</h2>
              <p className="text-xs text-gray-500">At least 8 characters.</p>
            </div>
          </div>
          <form onSubmit={handleChangePassword} noValidate className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Current password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => {
                    setCurrentPassword(e.target.value);
                    setPasswordError(null);
                  }}
                  className={inputClass}
                  placeholder="••••••••"
                />
              </div>
              <div>
                <label className={labelClass}>New password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    setPasswordError(null);
                  }}
                  className={inputClass}
                  placeholder="At least 8 characters"
                />
              </div>
              <div>
                <label className={labelClass}>Confirm new password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setPasswordError(null);
                  }}
                  className={inputClass}
                  placeholder="Re-enter new password"
                />
              </div>
            </div>

            {passwordError && (
              <p className="mt-4 text-sm text-red-600" role="alert">
                {passwordError}
              </p>
            )}

            <button
              type="submit"
              disabled={isSavingPassword}
              className="mt-5 btn-gradient disabled:opacity-60 text-white font-semibold rounded-lg px-4 py-2.5 text-sm transition-transform hover:-translate-y-0.5"
            >
              {isSavingPassword ? "Saving..." : "Update Password"}
            </button>
          </form>
        </div>

        <div className="bg-indigo-50 border border-indigo-100 p-6">
          <div className="flex items-center gap-2 text-indigo-900">
            <Info className="h-4 w-4" />
            <h3 className="text-sm font-semibold">Changing your password</h3>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-indigo-900/80 list-disc list-inside">
            <li>Choose a password you don&apos;t use anywhere else.</li>
            <li>You&apos;ll stay signed in on this device after changing it.</li>
            <li>Forgot your current password? Log out and use &ldquo;Forgot password?&rdquo; on the login screen instead.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
