"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Star, Trash2 } from "lucide-react";
import { apiFetch, ApiError } from "../../../lib/api";
import { Plan } from "../../../lib/types";
import { useAuth } from "../../../context/AuthContext";
import { useToast } from "../../../context/ToastContext";
import PageLoader from "../../../components/Spinner";
import TableSearch from "../../../components/TableSearch";

function formatPrice(cents: number, interval: string) {
  const amount = (cents / 100).toLocaleString(undefined, {
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `$${amount}/${interval === "year" ? "yr" : "mo"}`;
}

export default function PricingAdminPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const { showSuccess, showError } = useToast();

  const [plans, setPlans] = useState<Plan[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!isLoading && user?.role !== "SUPER_ADMIN") {
      router.replace("/dashboard");
    }
  }, [isLoading, user, router]);

  function load() {
    apiFetch<Plan[]>("/plans")
      .then(setPlans)
      .catch(() => setError("Could not load plans."));
  }

  useEffect(() => {
    if (user?.role === "SUPER_ADMIN") load();
  }, [user]);

  async function handleDelete(plan: Plan) {
    if (!window.confirm(`Delete the "${plan.name}" plan? This can't be undone.`)) {
      return;
    }
    setDeletingId(plan.id);
    try {
      await apiFetch(`/plans/${plan.id}`, { method: "DELETE" });
      setPlans((prev) => prev?.filter((p) => p.id !== plan.id) ?? prev);
      showSuccess("Plan deleted.");
    } catch (err) {
      showError(err instanceof ApiError ? err.message : "Could not delete plan.");
    } finally {
      setDeletingId(null);
    }
  }

  const filteredPlans = useMemo(() => {
    if (!plans) return [];
    const q = query.trim().toLowerCase();
    if (!q) return plans;
    return plans.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description?.toLowerCase().includes(q) ?? false),
    );
  }, [plans, query]);

  return (
    <div className="w-full px-4 sm:px-6 md:px-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
            Super Admin
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Pricing</h1>
          <p className="mt-1 text-sm text-gray-500">
            These plans are shown live on the public pricing page.
          </p>
        </div>
        <Link
          href="/dashboard/admin/pricing/new"
          className="btn-gradient shrink-0 text-white rounded-lg px-4 py-2.5 text-sm font-semibold transition-transform hover:-translate-y-0.5"
        >
          New Plan
        </Link>
      </div>

      <div className="card-surface overflow-hidden">
        {plans !== null && plans.length > 0 && (
          <div className="px-5 py-4 border-b border-gray-200">
            <TableSearch value={query} onChange={setQuery} placeholder="Search plans..." />
          </div>
        )}

        {error && <p className="text-red-600 px-5 py-4">{error}</p>}

        {!error && plans === null && <PageLoader label="Loading plans..." />}

        {plans !== null && plans.length === 0 && (
          <p className="text-gray-500 px-5 py-6">
            No plans yet.{" "}
            <Link
              href="/dashboard/admin/pricing/new"
              className="text-indigo-600 hover:underline"
            >
              Create your first plan
            </Link>
            .
          </p>
        )}

        {plans !== null && plans.length > 0 && filteredPlans.length === 0 && (
          <p className="text-gray-500 px-5 py-6">
            Nothing matches &ldquo;{query}&rdquo;.
          </p>
        )}

        {filteredPlans.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Plan
                  </th>
                  <th scope="col" className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Price
                  </th>
                  <th scope="col" className="hidden sm:table-cell px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Features
                  </th>
                  <th scope="col" className="hidden md:table-cell px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Limits
                  </th>
                  <th scope="col" className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredPlans.map((plan) => (
                  <tr key={plan.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-900">
                          {plan.name}
                        </span>
                        {plan.isPopular && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                            <Star className="h-3 w-3" />
                            Popular
                          </span>
                        )}
                        {plan.isDefault && (
                          <span className="inline-flex items-center rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                            Default
                          </span>
                        )}
                      </div>
                      {plan.description && (
                        <p className="text-sm text-gray-500 truncate max-w-xs">
                          {plan.description}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-gray-700 tabular-nums">
                      {formatPrice(plan.priceCents, plan.interval)}
                    </td>
                    <td className="hidden sm:table-cell px-5 py-3.5 text-sm text-gray-500">
                      {plan.features.length} feature{plan.features.length === 1 ? "" : "s"}
                    </td>
                    <td className="hidden md:table-cell px-5 py-3.5 text-xs text-gray-500 space-y-0.5">
                      <p>
                        {plan.maxVoters === null
                          ? "Unlimited voters"
                          : `${plan.maxVoters} voter${plan.maxVoters === 1 ? "" : "s"}`}
                      </p>
                      <p>
                        {plan.maxActiveCampaigns === null
                          ? "Unlimited campaigns"
                          : `${plan.maxActiveCampaigns} active campaign${plan.maxActiveCampaigns === 1 ? "" : "s"}`}
                      </p>
                      <p className="text-gray-400">
                        {[
                          plan.blogEnabled ? "Blog" : null,
                          plan.messagingEnabled ? "Messaging" : null,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "No Blog/Messaging"}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/dashboard/admin/pricing/${plan.id}/edit`}
                          aria-label={`Edit ${plan.name}`}
                          title={`Edit ${plan.name}`}
                          className="rounded-md p-1.5 text-gray-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(plan)}
                          disabled={deletingId === plan.id}
                          aria-label={`Delete ${plan.name}`}
                          title={`Delete ${plan.name}`}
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
        )}
      </div>
    </div>
  );
}
