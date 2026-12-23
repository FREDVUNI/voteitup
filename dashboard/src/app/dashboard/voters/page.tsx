"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, Trash2 } from "lucide-react";
import { apiFetch, ApiError } from "../../lib/api";
import { Voter } from "../../lib/types";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import PageLoader from "../../components/Spinner";
import TableSearch from "../../components/TableSearch";
import SortableTh from "../../components/SortableTh";

const PAGE_SIZE = 10;
type SortKey = "name" | "email" | "createdAt";

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function VotersPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const { showSuccess, showError } = useToast();

  const [voters, setVoters] = useState<Voter[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [resettingVoter, setResettingVoter] = useState<Voter | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [resetError, setResetError] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState(false);

  useEffect(() => {
    if (!isLoading && user?.role !== "SCHOOL_ADMIN") {
      router.replace("/dashboard");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user?.role === "SCHOOL_ADMIN") {
      apiFetch<Voter[]>("/users/voters")
        .then(setVoters)
        .catch(() => setError("Could not load voters."));
    }
  }, [user]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(1);
  }

  const visible = useMemo(() => {
    if (!voters) return [];
    const q = query.trim().toLowerCase();
    const filtered = q
      ? voters.filter(
          (v) =>
            v.name.toLowerCase().includes(q) ||
            v.email.toLowerCase().includes(q),
        )
      : voters;

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name") cmp = a.name.localeCompare(b.name);
      else if (sortKey === "email") cmp = a.email.localeCompare(b.email);
      else if (sortKey === "createdAt")
        cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [voters, query, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));

  const pageItems = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return visible.slice(start, start + PAGE_SIZE);
  }, [visible, page]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  async function handleDelete(voter: Voter) {
    if (
      !window.confirm(`Remove ${voter.name} (${voter.email})? This can't be undone.`)
    ) {
      return;
    }
    setDeletingId(voter.id);
    try {
      await apiFetch(`/users/voters/${voter.id}`, { method: "DELETE" });
      setVoters((prev) => prev?.filter((v) => v.id !== voter.id) ?? prev);
      showSuccess("Voter removed.");
    } catch (err) {
      showError(
        err instanceof ApiError ? err.message : "Could not remove this voter.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  function openResetPassword(voter: Voter) {
    setResettingVoter(voter);
    setNewPassword("");
    setResetError(null);
  }

  async function handleResetPassword(e: FormEvent) {
    e.preventDefault();
    if (!resettingVoter) return;
    setResetError(null);

    if (newPassword.length < 8) {
      setResetError("New password must be at least 8 characters.");
      return;
    }

    setIsResetting(true);
    try {
      await apiFetch(`/users/voters/${resettingVoter.id}/password`, {
        method: "PATCH",
        body: JSON.stringify({ newPassword }),
      });
      showSuccess(`Password reset for ${resettingVoter.name}.`);
      setResettingVoter(null);
    } catch (err) {
      setResetError(
        err instanceof ApiError ? err.message : "Could not reset password.",
      );
    } finally {
      setIsResetting(false);
    }
  }

  return (
    <div className="w-full px-4 sm:px-6 md:px-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
            Voters
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">All Voters</h1>
        </div>
        <Link
          href="/dashboard/voters/new"
          className="btn-gradient shrink-0 text-white rounded-lg px-4 py-2.5 text-sm font-semibold transition-transform hover:-translate-y-0.5"
        >
          Add Voter
        </Link>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold text-gray-900 shrink-0">Directory</h2>
          <span className="text-xs text-gray-500 tabular-nums shrink-0">
            {voters?.length ?? 0} total
          </span>
        </div>

        {voters !== null && voters.length > 0 && (
          <div className="px-5 py-3 border-b border-gray-200">
            <TableSearch
              value={query}
              onChange={(v) => {
                setQuery(v);
                setPage(1);
              }}
              placeholder="Search voters..."
            />
          </div>
        )}

        {error && <p className="text-sm text-red-600 px-5 py-4">{error}</p>}

        {!error && voters === null && <PageLoader label="Loading voters..." />}

        {voters !== null && voters.length === 0 && (
          <p className="text-sm text-gray-500 px-5 py-6">
            No voter accounts yet.{" "}
            <Link
              href="/dashboard/voters/new"
              className="text-indigo-600 hover:underline"
            >
              Add your first voter
            </Link>
            .
          </p>
        )}

        {voters !== null && voters.length > 0 && visible.length === 0 && (
          <p className="text-sm text-gray-500 px-5 py-6">
            Nothing matches &ldquo;{query}&rdquo;.
          </p>
        )}

        {visible.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <SortableTh
                      label="Name"
                      active={sortKey === "name"}
                      direction={sortDir}
                      onClick={() => toggleSort("name")}
                    />
                    <SortableTh
                      label="Email"
                      active={sortKey === "email"}
                      direction={sortDir}
                      onClick={() => toggleSort("email")}
                    />
                    <SortableTh
                      label="Joined"
                      active={sortKey === "createdAt"}
                      direction={sortDir}
                      onClick={() => toggleSort("createdAt")}
                      className="hidden sm:table-cell"
                    />
                    <th scope="col" className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pageItems.map((voter) => (
                    <tr key={voter.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                            {initials(voter.name)}
                          </span>
                          <span className="text-sm font-medium text-gray-900">
                            {voter.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-sm text-gray-500 max-w-[8rem] sm:max-w-none">
                        <p className="truncate">{voter.email}</p>
                        <p className="sm:hidden text-xs text-gray-400">
                          Joined {new Date(voter.createdAt).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="hidden sm:table-cell px-5 py-3 text-sm text-gray-500 tabular-nums">
                        {new Date(voter.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openResetPassword(voter)}
                            aria-label={`Reset password for ${voter.name}`}
                            title="Reset password"
                            className="rounded-md p-1.5 text-gray-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                          >
                            <KeyRound className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(voter)}
                            disabled={deletingId === voter.id}
                            aria-label={`Remove ${voter.name}`}
                            title="Remove voter"
                            className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-gray-200 px-5 py-3">
                <p className="text-xs text-gray-500 tabular-nums">
                  Page {page} of {totalPages}
                </p>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="rounded-md px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent"
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      onClick={() => setPage(n)}
                      className={`h-8 w-8 rounded-md text-sm font-medium transition-colors ${
                        n === page
                          ? "bg-indigo-600 text-white"
                          : "text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="rounded-md px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {resettingVoter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 px-4">
          <div className="card-surface w-full max-w-sm bg-white">
            <div className="border-b border-gray-100 px-6 py-4">
              <h2 className="text-sm font-semibold text-gray-900">
                Reset password
              </h2>
              <p className="mt-0.5 text-xs text-gray-500">
                For {resettingVoter.name} ({resettingVoter.email})
              </p>
            </div>
            <form onSubmit={handleResetPassword} noValidate className="p-6">
              <label className="block text-sm font-semibold text-gray-700">
                New password
              </label>
              <input
                type="text"
                autoFocus
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setResetError(null);
                }}
                className="mt-1.5 block w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                placeholder="At least 8 characters"
              />
              <p className="mt-1.5 text-xs text-gray-400">
                Share this with the voter — they can change it after logging in.
              </p>

              {resetError && (
                <p className="mt-3 text-sm text-red-600" role="alert">
                  {resetError}
                </p>
              )}

              <div className="mt-5 flex items-center gap-3">
                <button
                  type="submit"
                  disabled={isResetting}
                  className="btn-gradient disabled:opacity-60 text-white font-semibold rounded-lg px-4 py-2.5 text-sm transition-transform hover:-translate-y-0.5"
                >
                  {isResetting ? "Resetting..." : "Reset Password"}
                </button>
                <button
                  type="button"
                  onClick={() => setResettingVoter(null)}
                  className="text-sm font-medium text-gray-600 hover:text-gray-900"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
