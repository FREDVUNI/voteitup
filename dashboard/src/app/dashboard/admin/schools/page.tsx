"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../context/AuthContext";
import { useToast } from "../../../context/ToastContext";
import { apiFetch, ApiError } from "../../../lib/api";
import { Plan, PlatformSchool, SubscriptionStatus } from "../../../lib/types";
import PageLoader from "../../../components/Spinner";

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

export default function SuperAdminSchoolsPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const { showSuccess, showError } = useToast();

  const [schools, setSchools] = useState<PlatformSchool[] | null>(null);
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<number | null>(null);

  const [showNewForm, setShowNewForm] = useState(false);
  const [schoolName, setSchoolName] = useState("");
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [newPlanId, setNewPlanId] = useState<string>("");
  const [newStatus, setNewStatus] = useState<SubscriptionStatus>("ACTIVE");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
        plan: { id: number; name: string; maxVoters: number | null; maxActiveCampaigns: number | null };
      }>(`/super-admin/schools/${school.id}`, {
        method: "PATCH",
        body: JSON.stringify({ planId: Number(planId) }),
      });
      setSchools(
        (prev) =>
          prev?.map((s) =>
            s.id === school.id
              ? { ...s, plan: updated.plan, subscriptionStatus: updated.subscriptionStatus }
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

  async function handleStatusChange(
    school: PlatformSchool,
    status: SubscriptionStatus,
  ) {
    setSavingId(school.id);
    try {
      const updated = await apiFetch<{ subscriptionStatus: SubscriptionStatus }>(
        `/super-admin/schools/${school.id}`,
        { method: "PATCH", body: JSON.stringify({ subscriptionStatus: status }) },
      );
      setSchools(
        (prev) =>
          prev?.map((s) =>
            s.id === school.id
              ? { ...s, subscriptionStatus: updated.subscriptionStatus }
              : s,
          ) ?? prev,
      );
      showSuccess(`${school.name} is now ${statusLabels[status].toLowerCase()}.`);
    } catch (err) {
      showError(err instanceof ApiError ? err.message : "Could not update status.");
    } finally {
      setSavingId(null);
    }
  }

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
            {schools?.length ?? 0} total
          </span>
        </div>

        {error && <p className="text-sm text-red-600 px-5 py-4">{error}</p>}

        {!error && schools === null && <PageLoader label="Loading schools..." />}

        {schools !== null && schools.length === 0 && (
          <p className="text-sm text-gray-500 px-5 py-6">No schools yet.</p>
        )}

        {schools !== null && schools.length > 0 && plans !== null && (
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
                {schools.map((school) => (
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
                        value={school.subscriptionStatus}
                        disabled={savingId === school.id}
                        onChange={(e) =>
                          handleStatusChange(school, e.target.value as SubscriptionStatus)
                        }
                        className={`${selectClass} ${statusStyles[school.subscriptionStatus]}`}
                      >
                        {(Object.keys(statusLabels) as SubscriptionStatus[]).map((s) => (
                          <option key={s} value={s}>
                            {statusLabels[s]}
                          </option>
                        ))}
                      </select>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 px-4">
          <div className="card-surface w-full max-w-md bg-white">
            <div className="border-b border-gray-100 px-6 py-4">
              <h2 className="text-sm font-semibold text-gray-900">New School</h2>
              <p className="mt-0.5 text-xs text-gray-500">
                Creates the school and its admin account, then emails the admin
                a link to set their password.
              </p>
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
                    onChange={(e) => setNewStatus(e.target.value as SubscriptionStatus)}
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
