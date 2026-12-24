"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, DollarSign, TrendingUp, Users as UsersIcon } from "lucide-react";
import { apiFetch } from "../../../lib/api";
import {
  GrowthReport,
  PlatformSchool,
  PlatformUser,
  ReportCampaign,
  RevenueReport,
} from "../../../lib/types";
import { useAuth } from "../../../context/AuthContext";
import { useToast } from "../../../context/ToastContext";
import PieChart from "../../../components/PieChart";
import LineChart from "../../../components/LineChart";
import { DotsLoader } from "../../../components/Spinner";

const DAY_OPTIONS = [7, 14, 30, 90] as const;
const PLAN_COLORS = ["bg-indigo-500", "bg-amber-500", "bg-green-500", "bg-red-500", "bg-gray-400"];
const STATUS_COLORS: Record<string, string> = {
  ACTIVE: "bg-green-500",
  TRIALING: "bg-amber-500",
  COMPLIMENTARY: "bg-indigo-500",
  CANCELED: "bg-gray-400",
};

function formatCents(cents: number): string {
  return `$${(cents / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function csvValue(v: string | number | null | undefined): string {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function buildCsv(headers: string[], rows: (string | number | null)[][]): string {
  const lines = [headers.map(csvValue).join(",")];
  for (const row of rows) lines.push(row.map(csvValue).join(","));
  return lines.join("\n");
}

function downloadCsv(filename: string, csv: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function expiryLabel(item: RevenueReport["upcomingExpirations"][number]) {
  if (!item.expiresAt) return <span className="text-gray-500">No end date</span>;
  const formatted = new Date(item.expiresAt).toLocaleDateString();
  if (item.isExpired) {
    return (
      <span className="inline-flex items-center rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
        Expired {formatted}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
      Ends {formatted}
    </span>
  );
}

export default function ReportsPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const { showError } = useToast();

  const [revenue, setRevenue] = useState<RevenueReport | null>(null);
  const [revenueError, setRevenueError] = useState<string | null>(null);

  const [days, setDays] = useState<(typeof DAY_OPTIONS)[number]>(14);
  const [growth, setGrowth] = useState<GrowthReport | null>(null);
  const [growthError, setGrowthError] = useState<string | null>(null);

  const [exporting, setExporting] = useState<"schools" | "users" | "campaigns" | null>(null);

  useEffect(() => {
    if (!isLoading && user?.role !== "SUPER_ADMIN") {
      router.replace("/dashboard");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user?.role !== "SUPER_ADMIN") return;
    apiFetch<RevenueReport>("/admin/analytics/revenue")
      .then(setRevenue)
      .catch(() => setRevenueError("Could not load the revenue report."));
  }, [user]);

  useEffect(() => {
    if (user?.role !== "SUPER_ADMIN") return;
    setGrowth(null);
    apiFetch<GrowthReport>(`/admin/analytics/growth?days=${days}`)
      .then(setGrowth)
      .catch(() => setGrowthError("Could not load the growth report."));
  }, [user, days]);

  async function exportSchools() {
    setExporting("schools");
    try {
      const schools = await apiFetch<PlatformSchool[]>("/super-admin/schools");
      const csv = buildCsv(
        ["ID", "Name", "Slug", "Plan", "Status", "Expires", "Voters", "Active Campaigns", "Created"],
        schools.map((s) => [
          s.id,
          s.name,
          s.slug,
          s.plan.name,
          s.subscriptionStatus,
          s.expiresAt,
          s.voterCount,
          s.activeCampaignCount,
          s.createdAt.slice(0, 10),
        ]),
      );
      downloadCsv("schools.csv", csv);
    } catch {
      showError("Could not export schools.");
    } finally {
      setExporting(null);
    }
  }

  async function exportUsers() {
    setExporting("users");
    try {
      const users = await apiFetch<PlatformUser[]>("/users");
      const csv = buildCsv(
        ["ID", "Name", "Email", "Role", "School", "Created"],
        users.map((u) => [u.id, u.name, u.email, u.role, u.school?.name ?? "", u.createdAt.slice(0, 10)]),
      );
      downloadCsv("users.csv", csv);
    } catch {
      showError("Could not export users.");
    } finally {
      setExporting(null);
    }
  }

  async function exportCampaigns() {
    setExporting("campaigns");
    try {
      const campaigns = await apiFetch<ReportCampaign[]>("/admin/analytics/campaigns");
      const csv = buildCsv(
        ["ID", "Title", "School", "Status", "Polls", "Votes", "Created"],
        campaigns.map((c) => [
          c.id,
          c.title,
          c.schoolName,
          c.status,
          c.pollCount,
          c.voteCount,
          c.createdAt.slice(0, 10),
        ]),
      );
      downloadCsv("campaigns.csv", csv);
    } catch {
      showError("Could not export campaigns.");
    } finally {
      setExporting(null);
    }
  }

  const signupSeries = (growth?.signupsByDay ?? []).map((d) => ({
    label: new Date(d.date).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    value: d.count,
  }));
  const voteSeries = (growth?.votesByDay ?? []).map((d) => ({
    label: new Date(d.date).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    value: d.count,
  }));

  return (
    <div className="w-full px-4 sm:px-6 md:px-8 space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">Reports</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Platform Reports</h1>
      </div>

      {/* Revenue & Subscriptions */}
      <div className="card-surface p-6 space-y-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
          Revenue &amp; Subscriptions
        </h2>

        {revenueError && <p className="text-red-600 text-sm">{revenueError}</p>}

        {!revenue && !revenueError && (
          <div className="flex justify-center py-6">
            <DotsLoader />
          </div>
        )}

        {revenue && (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="flex items-center gap-4 rounded-xl border border-gray-100 p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50">
                  <DollarSign className="h-5 w-5 text-indigo-600" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">MRR</p>
                  <p className="text-2xl font-bold text-gray-900 tabular-nums">
                    {formatCents(revenue.mrrCents)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4 rounded-xl border border-gray-100 p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50">
                  <TrendingUp className="h-5 w-5 text-indigo-600" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">ARR</p>
                  <p className="text-2xl font-bold text-gray-900 tabular-nums">
                    {formatCents(revenue.arrCents)}
                  </p>
                </div>
              </div>
            </div>
            <p className="text-xs text-gray-400">
              MRR counts only schools on an Active subscription, normalized to a monthly amount.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-4">
                  Schools by Status
                </h3>
                <PieChart
                  items={(Object.keys(revenue.schoolsByStatus) as (keyof typeof revenue.schoolsByStatus)[]).map(
                    (status) => ({
                      label: status.charAt(0) + status.slice(1).toLowerCase(),
                      value: revenue.schoolsByStatus[status],
                      colorClass: STATUS_COLORS[status] ?? "bg-gray-400",
                    }),
                  )}
                />
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-4">
                  Schools by Plan
                </h3>
                <PieChart
                  items={revenue.schoolsByPlan.map((p, i) => ({
                    label: p.planName,
                    value: p.count,
                    colorClass: PLAN_COLORS[i % PLAN_COLORS.length],
                  }))}
                />
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-3">
                Trial &amp; Complimentary Expirations
              </h3>
              {revenue.upcomingExpirations.length === 0 ? (
                <p className="text-sm text-gray-500">
                  Nothing expiring in the next 30 days, and nothing already expired.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-gray-100">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                          School
                        </th>
                        <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                          Plan
                        </th>
                        <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                          Status
                        </th>
                        <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                          Expires
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {revenue.upcomingExpirations.map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-2.5 text-sm font-medium text-gray-900">{item.name}</td>
                          <td className="px-4 py-2.5 text-sm text-gray-500">{item.planName}</td>
                          <td className="px-4 py-2.5 text-sm text-gray-500">
                            {item.subscriptionStatus.charAt(0) + item.subscriptionStatus.slice(1).toLowerCase()}
                          </td>
                          <td className="px-4 py-2.5">{expiryLabel(item)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Growth & Usage */}
      <div className="card-surface p-6 space-y-5">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
            Growth &amp; Usage
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {DAY_OPTIONS.map((d) => (
              <button
                key={d}
                onClick={() => setDays(d)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  days === d ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {d}d
              </button>
            ))}
          </div>
        </div>

        {growthError && <p className="text-red-600 text-sm">{growthError}</p>}

        {!growth && !growthError && (
          <div className="flex justify-center py-6">
            <DotsLoader />
          </div>
        )}

        {growth && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-4">
                Signups
              </h3>
              <LineChart data={signupSeries} />
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-4">
                Votes Cast
              </h3>
              <LineChart data={voteSeries} />
            </div>
          </div>
        )}
      </div>

      {/* Data Exports */}
      <div className="card-surface p-6 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">Data Exports</h2>
        <p className="text-sm text-gray-500">
          Download the full, current snapshot of each dataset as a CSV file.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={exportSchools}
            disabled={exporting !== null}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60 transition-colors"
          >
            <Download className="h-4 w-4" />
            {exporting === "schools" ? "Exporting…" : "Export Schools"}
          </button>
          <button
            onClick={exportUsers}
            disabled={exporting !== null}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60 transition-colors"
          >
            <UsersIcon className="h-4 w-4" />
            {exporting === "users" ? "Exporting…" : "Export Users"}
          </button>
          <button
            onClick={exportCampaigns}
            disabled={exporting !== null}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60 transition-colors"
          >
            <Download className="h-4 w-4" />
            {exporting === "campaigns" ? "Exporting…" : "Export Campaigns"}
          </button>
        </div>
      </div>
    </div>
  );
}
