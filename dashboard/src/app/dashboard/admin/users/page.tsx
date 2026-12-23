"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../../../lib/api";
import { PlatformUser, Role } from "../../../lib/types";
import { useAuth } from "../../../context/AuthContext";
import PageLoader from "../../../components/Spinner";
import TableSearch from "../../../components/TableSearch";
import SortableTh from "../../../components/SortableTh";

const PAGE_SIZE = 10;
type SortKey = "name" | "email" | "role" | "createdAt";

const roleStyles: Record<Role, string> = {
  SUPER_ADMIN: "bg-amber-50 text-amber-700",
  SCHOOL_ADMIN: "bg-indigo-50 text-indigo-700",
  VOTER: "bg-gray-100 text-gray-700",
};

const roleLabels: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  SCHOOL_ADMIN: "School Admin",
  VOTER: "Voter",
};

const roleFilters: { value: Role | "ALL"; label: string }[] = [
  { value: "ALL", label: "All roles" },
  { value: "SUPER_ADMIN", label: "Super Admins" },
  { value: "SCHOOL_ADMIN", label: "School Admins" },
  { value: "VOTER", label: "Voters" },
];

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function PlatformUsersPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const [users, setUsers] = useState<PlatformUser[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | "ALL">("ALL");
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  useEffect(() => {
    if (!isLoading && user?.role !== "SUPER_ADMIN") {
      router.replace("/dashboard");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user?.role === "SUPER_ADMIN") {
      apiFetch<PlatformUser[]>("/users")
        .then(setUsers)
        .catch(() => setError("Could not load users."));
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
    if (!users) return [];
    const q = query.trim().toLowerCase();
    const filtered = users.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.school?.name.toLowerCase().includes(q) ?? false)
      );
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name") cmp = a.name.localeCompare(b.name);
      else if (sortKey === "email") cmp = a.email.localeCompare(b.email);
      else if (sortKey === "role") cmp = a.role.localeCompare(b.role);
      else if (sortKey === "createdAt")
        cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [users, query, roleFilter, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));

  const pageItems = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return visible.slice(start, start + PAGE_SIZE);
  }, [visible, page]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  return (
    <div className="w-full px-4 sm:px-6 md:px-8 space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
          Super Admin
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Users</h1>
        <p className="mt-1 text-sm text-gray-500">
          Every account on the platform, across every school.
        </p>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold text-gray-900 shrink-0">Directory</h2>
          <span className="text-xs text-gray-500 tabular-nums shrink-0">
            {users?.length ?? 0} total
          </span>
        </div>

        {users !== null && users.length > 0 && (
          <div className="px-5 py-3 border-b border-gray-200 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <TableSearch
              value={query}
              onChange={(v) => {
                setQuery(v);
                setPage(1);
              }}
              placeholder="Search by name, email or school..."
            />
            <div className="flex flex-wrap gap-1.5">
              {roleFilters.map((f) => (
                <button
                  key={f.value}
                  onClick={() => {
                    setRoleFilter(f.value);
                    setPage(1);
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    roleFilter === f.value
                      ? "bg-gray-900 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && <p className="text-sm text-red-600 px-5 py-4">{error}</p>}

        {!error && users === null && <PageLoader label="Loading users..." />}

        {users !== null && users.length === 0 && (
          <p className="text-sm text-gray-500 px-5 py-6">No accounts yet.</p>
        )}

        {users !== null && users.length > 0 && visible.length === 0 && (
          <p className="text-sm text-gray-500 px-5 py-6">
            Nothing matches your filters.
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
                      className="hidden md:table-cell"
                    />
                    <SortableTh
                      label="Role"
                      active={sortKey === "role"}
                      direction={sortDir}
                      onClick={() => toggleSort("role")}
                    />
                    <th scope="col" className="hidden sm:table-cell px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      School
                    </th>
                    <SortableTh
                      label="Joined"
                      active={sortKey === "createdAt"}
                      direction={sortDir}
                      onClick={() => toggleSort("createdAt")}
                      className="hidden lg:table-cell"
                    />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pageItems.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                            {initials(u.name)}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {u.name}
                            </p>
                            <p className="md:hidden text-xs text-gray-500 truncate max-w-[10rem]">
                              {u.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="hidden md:table-cell px-5 py-3 text-sm text-gray-500">
                        {u.email}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${roleStyles[u.role]}`}
                        >
                          {roleLabels[u.role]}
                        </span>
                      </td>
                      <td className="hidden sm:table-cell px-5 py-3 text-sm text-gray-500">
                        {u.school?.name ?? "—"}
                      </td>
                      <td className="hidden lg:table-cell px-5 py-3 text-sm text-gray-500 tabular-nums">
                        {new Date(u.createdAt).toLocaleDateString()}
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
    </div>
  );
}
