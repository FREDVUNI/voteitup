"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiFetch, ApiError } from "../../lib/api";
import { Voter } from "../../lib/types";
import { useAuth } from "../../context/AuthContext";

export default function SettingsPage() {
  const { user, school } = useAuth();
  const isAdmin = user?.role === "SCHOOL_ADMIN";

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const [voters, setVoters] = useState<Voter[] | null>(null);
  const [votersError, setVotersError] = useState<string | null>(null);
  const [voterName, setVoterName] = useState("");
  const [voterEmail, setVoterEmail] = useState("");
  const [voterPassword, setVoterPassword] = useState("");
  const [voterFormError, setVoterFormError] = useState<string | null>(null);
  const [isAddingVoter, setIsAddingVoter] = useState(false);

  function loadVoters() {
    apiFetch<Voter[]>("/users/voters")
      .then(setVoters)
      .catch(() => setVotersError("Could not load voters."));
  }

  useEffect(() => {
    if (isAdmin) loadVoters();
  }, [isAdmin]);

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(false);
    setIsSavingPassword(true);
    try {
      await apiFetch("/users/me/password", {
        method: "PATCH",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword("");
      setNewPassword("");
      setPasswordSuccess(true);
    } catch (err) {
      setPasswordError(
        err instanceof ApiError ? err.message : "Could not update password",
      );
    } finally {
      setIsSavingPassword(false);
    }
  }

  async function handleAddVoter(e: FormEvent) {
    e.preventDefault();
    setVoterFormError(null);
    setIsAddingVoter(true);
    try {
      await apiFetch("/users/voters", {
        method: "POST",
        body: JSON.stringify({
          name: voterName,
          email: voterEmail,
          password: voterPassword,
        }),
      });
      setVoterName("");
      setVoterEmail("");
      setVoterPassword("");
      loadVoters();
    } catch (err) {
      setVoterFormError(
        err instanceof ApiError ? err.message : "Could not add voter",
      );
    } finally {
      setIsAddingVoter(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 md:px-8 space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>

      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium mb-4">Account</h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-gray-500">Name</dt>
            <dd className="text-gray-900">{user?.name}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Email</dt>
            <dd className="text-gray-900">{user?.email}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Role</dt>
            <dd className="text-gray-900">
              {user?.role === "SCHOOL_ADMIN" ? "School Admin" : "Voter"}
            </dd>
          </div>
          <div>
            <dt className="text-gray-500">School</dt>
            <dd className="text-gray-900">{school?.name}</dd>
          </div>
        </dl>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium mb-4">Change Password</h2>
        <form onSubmit={handleChangePassword} className="space-y-3 max-w-sm">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Current password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              New password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>
          {passwordError && (
            <p className="text-sm text-red-600">{passwordError}</p>
          )}
          {passwordSuccess && (
            <p className="text-sm text-green-700">Password updated.</p>
          )}
          <button
            type="submit"
            disabled={isSavingPassword}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-medium rounded-md px-4 py-2"
          >
            {isSavingPassword ? "Saving..." : "Update Password"}
          </button>
        </form>
      </div>

      {isAdmin && (
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium mb-4">Voters</h2>

          {votersError && <p className="text-sm text-red-600 mb-3">{votersError}</p>}

          {voters === null ? (
            <p className="text-sm text-gray-500">Loading...</p>
          ) : voters.length === 0 ? (
            <p className="text-sm text-gray-500 mb-4">
              No voter accounts yet. Add students below so they can log in and
              vote.
            </p>
          ) : (
            <ul className="divide-y divide-gray-200 mb-4">
              {voters.map((voter) => (
                <li key={voter.id} className="py-2 flex justify-between text-sm">
                  <span className="text-gray-900">{voter.name}</span>
                  <span className="text-gray-500">{voter.email}</span>
                </li>
              ))}
            </ul>
          )}

          <form
            onSubmit={handleAddVoter}
            className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end border-t border-gray-100 pt-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Name
              </label>
              <input
                type="text"
                required
                value={voterName}
                onChange={(e) => setVoterName(e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                type="email"
                required
                value={voterEmail}
                onChange={(e) => setVoterEmail(e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Temporary password
              </label>
              <input
                type="text"
                required
                minLength={8}
                value={voterPassword}
                onChange={(e) => setVoterPassword(e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              />
            </div>
            <div className="sm:col-span-3">
              {voterFormError && (
                <p className="text-sm text-red-600 mb-2">{voterFormError}</p>
              )}
              <button
                type="submit"
                disabled={isAddingVoter}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-medium rounded-md px-4 py-2 text-sm"
              >
                {isAddingVoter ? "Adding..." : "Add Voter"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
