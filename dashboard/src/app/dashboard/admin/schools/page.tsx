"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../context/AuthContext";
import { useToast } from "../../../context/ToastContext";
import { apiFetch, ApiError } from "../../../lib/api";
import { Plan, PlatformSchool, SubscriptionStatus } from "../../../lib/types";
import PageLoader from "../../../components/Spinner";
import TableSearch from "../../../components/TableSearch";

const statusLabels: Record<SubscriptionStatus, string> = {
  ACTIVE: "Active",
  TRIALING: "Trialing",
  COMPLIMENTARY: "Complimentary",
  CANCELED: "Canceled",
};

const statusStyles: Record<SubscriptionStatus, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700",
  TRIALING: "bg-amber-50 text-amber-700",
  COMPLIMENTARY: "bg-indigo-50 text-indigo-700",
  CANCELED: "bg-gray-100 text-gray-500",
};

const selectClass =
  "rounded-md border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-700 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500";

function usageLabel(used: number, limit: number | null) {
  return limit === null ? `${used} / unlimited` : `${used} / ${limit}`;
}

function toDateInputValue(iso: string | null): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function expiryBadge(school: PlatformSchool) {
  if (school.subscriptionStatus === "ACTIVE" || school.subscriptionStatus === "CANCELED") {
    return <span className="text-gray-400">—</span>;
  }
  if (!school.expiresAt) {
    return <span className="text-gray-500">No end date</span>;
  }
  const expiresAt = new Date(school.expiresAt);
  const formatted = expiresAt.toLocaleDateString();
  if (school.isExpired) {
    return (
      <span className="inline-flex items-center rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
        Expired {formatted}
      </span>
    );
  }
  const daysLeft = (expiresAt.getTime() - Date.now()) / MS_PER_DAY;
  if (daysLeft <= 3) {
    return (
      <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
        Ends {formatted}
      </span>
    );
  }
  return <span className="text-gray-500">{formatted}</span>;
}

export default function SuperAdminSchoolsPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const { showSuccess, showError } = useToast();

  const [schools, setSchools] = useState<PlatformSchool[] | null>(null);
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [query, setQuery] = useState("");

  const [showNewForm, setShowNewForm] = useState(false);
  const [schoolName, setSchoolName] = useState("");
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [newPlanId, setNewPlanId] = useState<string>("");
  const [newStatus, setNewStatus] = useState<SubscriptionStatus>("ACTIVE");
  const [newExpiresAt, setNewExpiresAt] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [pendingStatusEdit, setPendingStatusEdit] = useState<{
    schoolId: number;
    status: SubscriptionStatus;
    expiresAt: string;
  } | null>(null);

  useEffect(() => {
    if (!isLoading && user?.role !== "SUPER_ADMIN") {
      router.replace("/dashboard");
    }
  }, [isLoading, user, router]);

  function load() {
    apiFetch<PlatformSchool[]>("/super-admin/schools")
      .then(setSchools)
      .catch(() => setError("Could not load schools."));
    apiFetch<Plan[]>("/plans")
      .then((loaded) => {
        setPlans(loaded);
        setNewPlanId((prev) => prev || loaded.find((p) => p.isDefault)?.id.toString() || loaded[0]?.id.toString() || "");
      })
      .catch(() => setError("Could not load plans."));
  }

  useEffect(() => {
    if (user?.role === "SUPER_ADMIN") load();
  }, [user]);

  function openNewForm() {
    setSchoolName("");
    setAdminName("");
    setAdminEmail("");
    setNewStatus("ACTIVE");
    setNewExpiresAt("");
    setFormError(null);
    setShowNewForm(true);
  }

  async function handleCreateSchool(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!schoolName.trim() || !adminName.trim() || !adminEmail.trim()) {
      setFormError("Please fill in every field.");
      return;
    }
    if (!newPlanId) {
      setFormError("Please choose a plan.");
      return;
    }
    if (newStatus === "TRIALING" && !newExpiresAt) {
      setFormError("Trialing schools need an end date.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await apiFetch<{ message: string }>(
        "/super-admin/schools",
        {
          method: "POST",
          body: JSON.stringify({
            schoolName: schoolName.trim(),
            adminName: adminName.trim(),
            adminEmail: adminEmail.trim(),
            planId: Number(newPlanId),
            subscriptionStatus: newStatus,
            ...((newStatus === "TRIALING" || newStatus === "COMPLIMENTARY") && newExpiresAt
              ? { expiresAt: new Date(newExpiresAt).toISOString() }
              : {}),
          }),
        },
      );
      showSuccess(result.message);
      setShowNewForm(false);
      load();
    } catch (err) {
      setFormError(
        err instanceof ApiError ? err.message : "Could not create school.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handlePlanChange(school: PlatformSchool, planId: string) {
    setSavingId(school.id);
    try {
      const updated = await apiFetch<{
        id: number;
        subscriptionStatus: SubscriptionStatus;
        expiresAt: string | null;
        isExpired: boolean;
        plan: { id: number; name: string; maxVoters: number | null; maxActiveCampaigns: number | null };
      }>(`/super-admin/schools/${school.id}`, {
        method: "PATCH",
        body: JSON.stringify({ planId: Number(planId) }),
      });
      setSchools(
        (prev) =>
          prev?.map((s) =>
            s.id === school.id
              ? {
                  ...s,
                  plan: updated.plan,
                  subscriptionStatus: updated.subscriptionStatus,
                  expiresAt: updated.expiresAt,
                  isExpired: updated.isExpired,
                }
              : s,
          ) ?? prev,
      );
      showSuccess(`${school.name} moved to the ${updated.plan.name} plan.`);
    } catch (err) {
      showError(err instanceof ApiError ? err.message : "Could not update plan.");
    } finally {
      setSavingId(null);
    }
  }

  function handleStatusSelect(school: PlatformSchool, status: SubscriptionStatus) {
    if (status === "TRIALING" || status === "COMPLIMENTARY") {
      setPendingStatusEdit({
        schoolId: school.id,
        status,
        expiresAt: toDateInputValue(school.expiresAt),
      });
      return;
    }
    setPendingStatusEdit(null);
    handleStatusChange(school, status);
  }

  async function handleStatusChange(
    school: PlatformSchool,
    status: SubscriptionStatus,
    expiresAt?: string,
  ) {
    if (status === "TRIALING" && !expiresAt) {
      showError("Trialing schools need an end date.");
      return;
    }
    setSavingId(school.id);
    try {
      const updated = await apiFetch<{
        subscriptionStatus: SubscriptionStatus;
        expiresAt: string | null;
        isExpired: boolean;
      }>(`/super-admin/schools/${school.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          subscriptionStatus: status,
          ...(expiresAt ? { expiresAt: new Date(expiresAt).toISOString() } : {}),
        }),
      });
      setSchools(
        (prev) =>
          prev?.map((s) =>
            s.id === school.id
              ? {
                  ...s,
                  subscriptionStatus: updated.subscriptionStatus,
                  expiresAt: updated.expiresAt,
                  isExpired: updated.isExpired,
                }
              : s,
          ) ?? prev,
      );
      setPendingStatusEdit(null);
      showSuccess(`${school.name} is now ${statusLabels[status].toLowerCase()}.`);
    } catch (err) {
      showError(err instanceof ApiError ? err.message : "Could not update status.");
    } finally {
      setSavingId(null);
    }
  }

  const filteredSchools = useMemo(() => {
    if (!schools) return [];
    const q = query.trim().toLowerCase();
    if (!q) return schools;
    return schools.filter(
      (s) => s.name.toLowerCase().includes(q) || s.slug.toLowerCase().includes(q),
    );
  }, [schools, query]);

  return (
    <div className="w-full px-4 sm:px-6 md:px-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
            Super Admin
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Schools</h1>
          <p className="mt-1 text-sm text-gray-500">
            Every school on the platform, its plan and subscription status.
          </p>
        </div>
        <button
          onClick={openNewForm}
          className="btn-gradient shrink-0 text-white rounded-lg px-4 py-2.5 text-sm font-semibold transition-transform hover:-translate-y-0.5"
        >
          + New School
        </button>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold text-gray-900 shrink-0">Directory</h2>
          <span className="text-xs text-gray-500 tabular-nums shrink-0">
            {filteredSchools.length} total
          </span>
        </div>

        {schools !== null && schools.length > 0 && (
          <div className="px-5 py-3 border-b border-gray-200">
            <TableSearch value={query} onChange={setQuery} placeholder="Search schools..." />
          </div>
        )}

        {error && <p className="text-sm text-red-600 px-5 py-4">{error}</p>}

        {!error && schools === null && <PageLoader label="Loading schools..." />}

        {schools !== null && schools.length === 0 && (
          <p className="text-sm text-gray-500 px-5 py-6">No schools yet.</p>
        )}

        {schools !== null && schools.length > 0 && filteredSchools.length === 0 && (
          <p className="text-sm text-gray-500 px-5 py-6">
            Nothing matches &ldquo;{query}&rdquo;.
          </p>
        )}

        {schools !== null && filteredSchools.length > 0 && plans !== null && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    School
                  </th>
                  <th scope="col" className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Plan
                  </th>
                  <th scope="col" className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Status
                  </th>
                  <th scope="col" className="hidden sm:table-cell px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Expires
                  </th>
                  <th scope="col" className="hidden md:table-cell px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Voters
                  </th>
                  <th scope="col" className="hidden md:table-cell px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Active Campaigns
                  </th>
                  <th scope="col" className="hidden lg:table-cell px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Created
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredSchools.map((school) => (
                  <tr key={school.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3">
                      <p className="text-sm font-medium text-gray-900">{school.name}</p>
                      <p className="text-xs text-gray-400">{school.slug}</p>
                    </td>
                    <td className="px-5 py-3">
                      <select
                        value={school.plan.id}
                        disabled={savingId === school.id}
                        onChange={(e) => handlePlanChange(school, e.target.value)}
                        className={selectClass}
                      >
                        {plans.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3">
                      <select
                        value={pendingStatusEdit?.schoolId === school.id ? pendingStatusEdit.status : school.subscriptionStatus}
                        disabled={savingId === school.id}
                        onChange={(e) =>
                          handleStatusSelect(school, e.target.value as SubscriptionStatus)
                        }
                        className={`${selectClass} ${statusStyles[school.subscriptionStatus]}`}
                      >
                        {(Object.keys(statusLabels) as SubscriptionStatus[]).map((s) => (
                          <option key={s} value={s}>
                            {statusLabels[s]}
                          </option>
                        ))}
                      </select>
                      {pendingStatusEdit?.schoolId === school.id && (
                        <div className="mt-2 flex items-center gap-1.5">
                          <input
                            type="date"
                            autoFocus
                            value={pendingStatusEdit.expiresAt}
                            onChange={(e) =>
                              setPendingStatusEdit({ ...pendingStatusEdit, expiresAt: e.target.value })
                            }
                            className="rounded-md border border-gray-300 px-1.5 py-1 text-xs text-gray-700 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                          />
                          <button
                            type="button"
                            disabled={savingId === school.id}
                            onClick={() =>
                              handleStatusChange(school, pendingStatusEdit.status, pendingStatusEdit.expiresAt)
                            }
                            className="rounded-md bg-indigo-600 px-2 py-1 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingStatusEdit(null)}
                            className="text-xs font-medium text-gray-500 hover:text-gray-700"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </td>
                    <td className="hidden sm:table-cell px-5 py-3 text-sm">
                      {expiryBadge(school)}
                    </td>
                    <td className="hidden md:table-cell px-5 py-3 text-sm text-gray-500 tabular-nums">
                      {usageLabel(school.voterCount, school.plan.maxVoters)}
                    </td>
                    <td className="hidden md:table-cell px-5 py-3 text-sm text-gray-500 tabular-nums">
                      {usageLabel(school.activeCampaignCount, school.plan.maxActiveCampaigns)}
                    </td>
                    <td className="hidden lg:table-cell px-5 py-3 text-sm text-gray-500 tabular-nums">
                      {new Date(school.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showNewForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 px-4"
          onClick={() => setShowNewForm(false)}
        >
          <div
            className="card-surface w-full max-w-md bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b border-gray-100 px-6 py-4 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-gray-900">New School</h2>
                <p className="mt-0.5 text-xs text-gray-500">
                  Creates the school and its admin account, then emails the admin
                  a link to set their password.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewForm(false)}
                aria-label="Close"
                title="Close"
                className="shrink-0 rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
                  <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleCreateSchool} noValidate className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700">
                  School name
                </label>
                <input
                  type="text"
                  autoFocus
                  value={schoolName}
                  onChange={(e) => {
                    setSchoolName(e.target.value);
                    setFormError(null);
                  }}
                  className="mt-1.5 block w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  placeholder="Riverside Academy"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700">
                  Admin name
                </label>
                <input
                  type="text"
                  value={adminName}
                  onChange={(e) => {
                    setAdminName(e.target.value);
                    setFormError(null);
                  }}
                  className="mt-1.5 block w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  placeholder="Pat Principal"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700">
                  Admin email
                </label>
                <input
                  type="email"
                  value={adminEmail}
                  onChange={(e) => {
                    setAdminEmail(e.target.value);
                    setFormError(null);
                  }}
                  className="mt-1.5 block w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  placeholder="pat.principal@example.com"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700">
                    Plan
                  </label>
                  <select
                    value={newPlanId}
                    onChange={(e) => setNewPlanId(e.target.value)}
                    className="mt-1.5 block w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  >
                    {plans?.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700">
                    Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => {
                      setNewStatus(e.target.value as SubscriptionStatus);
                      setFormError(null);
                    }}
                    className="mt-1.5 block w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  >
                    {(Object.keys(statusLabels) as SubscriptionStatus[]).map((s) => (
                      <option key={s} value={s}>
                        {statusLabels[s]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {(newStatus === "TRIALING" || newStatus === "COMPLIMENTARY") && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700">
                    End date{newStatus === "COMPLIMENTARY" ? " (optional)" : ""}
                  </label>
                  <input
                    type="date"
                    value={newExpiresAt}
                    onChange={(e) => {
                      setNewExpiresAt(e.target.value);
                      setFormError(null);
                    }}
                    className="mt-1.5 block w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                  {newStatus === "COMPLIMENTARY" && (
                    <p className="mt-1 text-xs text-gray-500">
                      Leave blank for an indefinite complimentary grant.
                    </p>
                  )}
                </div>
              )}

              {formError && (
                <p className="text-sm text-red-600" role="alert">
                  {formError}
                </p>
              )}

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-gradient disabled:opacity-60 text-white font-semibold rounded-lg px-4 py-2.5 text-sm transition-transform hover:-translate-y-0.5"
                >
                  {isSubmitting ? "Creating..." : "Create School"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowNewForm(false)}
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
