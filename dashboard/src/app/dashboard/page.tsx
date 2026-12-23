"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText,
  Users,
  PlusCircle,
  PenSquare,
  BarChart3,
  GraduationCap,
  Settings,
  School,
  Vote,
} from "lucide-react";
import { apiFetch } from "../lib/api";
import { BlogPost, Campaign, Paginated, Poll, PlatformStats, Voter } from "../lib/types";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";
import BarChart from "../components/BarChart";
import LineChart from "../components/LineChart";
import PieChart from "../components/PieChart";
import Pagination from "../components/Pagination";
import { DotsLoader } from "../components/Spinner";

const TOP_SCHOOLS_PAGE_SIZE = 10;

function SuperAdminOverview() {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [topSchoolsPage, setTopSchoolsPage] = useState(1);

  function load() {
    setError(null);
    apiFetch<PlatformStats>("/admin/analytics")
      .then(setStats)
      .catch(() => setError("Could not load platform analytics."));
  }

  useEffect(() => {
    load();
  }, []);

  const isLoading = stats === null && !error;

  const tiles: {
    name: string;
    stat: number | undefined;
    icon: typeof School;
    href?: string;
  }[] = [
    { name: "Schools", stat: stats?.totalSchools, icon: School },
    { name: "Users", stat: stats?.totalUsers, icon: Users, href: "/dashboard/admin/users" },
    { name: "Campaigns", stat: stats?.totalCampaigns, icon: BarChart3 },
    { name: "Votes Cast", stat: stats?.totalVotes, icon: Vote },
  ];

  const signupSeries = (stats?.signupsByDay ?? []).map((d) => ({
    label: new Date(d.date).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    value: d.count,
  }));

  const topSchoolsSeries = (stats?.topSchools ?? []).slice(0, 5).map((s) => ({
    label: s.name,
    value: s.users,
  }));

  const allSchools = stats?.topSchools ?? [];
  const topSchoolsTotalPages = Math.max(1, Math.ceil(allSchools.length / TOP_SCHOOLS_PAGE_SIZE));
  const visibleSchools = allSchools.slice(
    (topSchoolsPage - 1) * TOP_SCHOOLS_PAGE_SIZE,
    topSchoolsPage * TOP_SCHOOLS_PAGE_SIZE,
  );

  return (
    <div className="w-full px-4 sm:px-6 md:px-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
          Overview
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Platform Overview
        </h1>
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-3 rounded-md bg-red-50 border border-red-100 px-4 py-3">
          <p className="text-red-600 text-sm">{error}</p>
          <button
            onClick={load}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
          >
            Try again
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        {tiles.map((item) => {
          const content = (
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50">
                <item.icon className="h-5 w-5 text-indigo-600" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 truncate">
                  {item.name}
                </p>
                <p className="text-2xl font-bold text-gray-900 tabular-nums">
                  {isLoading ? "…" : item.stat}
                </p>
              </div>
            </div>
          );
          return item.href ? (
            <Link
              key={item.name}
              href={item.href}
              className="card-surface p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
            >
              {content}
            </Link>
          ) : (
            <div key={item.name} className="card-surface p-5">
              {content}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card-surface p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-4">
            Users by Role
          </h2>
          {isLoading ? (
            <div className="flex justify-center py-6"><DotsLoader /></div>
          ) : (
            <PieChart
              items={[
                { label: "Voters", value: stats!.usersByRole.VOTER, colorClass: "bg-gray-400" },
                { label: "School Admins", value: stats!.usersByRole.SCHOOL_ADMIN, colorClass: "bg-indigo-500" },
                { label: "Super Admins", value: stats!.usersByRole.SUPER_ADMIN, colorClass: "bg-amber-500" },
              ]}
            />
          )}
        </div>
        <div className="card-surface p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-4">
            Campaigns by Status
          </h2>
          {isLoading ? (
            <div className="flex justify-center py-6"><DotsLoader /></div>
          ) : (
            <PieChart
              items={[
                { label: "Draft", value: stats!.campaignsByStatus.DRAFT, colorClass: "bg-gray-400" },
                { label: "Active", value: stats!.campaignsByStatus.ACTIVE, colorClass: "bg-green-500" },
                { label: "Closed", value: stats!.campaignsByStatus.CLOSED, colorClass: "bg-red-500" },
              ]}
            />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {topSchoolsSeries.length > 0 && (
          <div className="card-surface p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-4">
              Top Schools by Users
            </h2>
            <BarChart data={topSchoolsSeries} />
          </div>
        )}
        {signupSeries.length > 0 && (
          <div className="card-surface p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-4">
              Platform Signups (last 14 days)
            </h2>
            <LineChart data={signupSeries} />
          </div>
        )}
      </div>

      {stats && allSchools.length > 0 && (
        <div className="card-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between gap-4">
            <h2 className="text-sm font-semibold text-gray-900">All Schools</h2>
            <span className="text-xs text-gray-500 tabular-nums shrink-0">
              {allSchools.length} total
            </span>
          </div>
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  School
                </th>
                <th scope="col" className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Users
                </th>
                <th scope="col" className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Campaigns
                </th>
                <th scope="col" className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Blog Posts
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {visibleSchools.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 text-sm font-medium text-gray-900">{s.name}</td>
                  <td className="px-5 py-3 text-right text-sm text-gray-500 tabular-nums">{s.users}</td>
                  <td className="px-5 py-3 text-right text-sm text-gray-500 tabular-nums">{s.campaigns}</td>
                  <td className="px-5 py-3 text-right text-sm text-gray-500 tabular-nums">{s.posts}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={topSchoolsPage} totalPages={topSchoolsTotalPages} onChange={setTopSchoolsPage} />
        </div>
      )}
    </div>
  );
}

function timeAgo(dateString: string): string {
  const diffMs = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function DashboardOverview() {
  const { user } = useAuth();
  const isAdmin = user?.role === "SCHOOL_ADMIN";
  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  const [campaigns, setCampaigns] = useState<Campaign[] | null>(null);
  const [voters, setVoters] = useState<Voter[] | null>(null);
  const [posts, setPosts] = useState<BlogPost[] | null>(null);
  const [polls, setPolls] = useState<Poll[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  function loadDashboardData() {
    setError(null);
    Promise.all([
      apiFetch<Campaign[]>("/campaigns"),
      isAdmin ? apiFetch<Voter[]>("/users/voters") : Promise.resolve([]),
      apiFetch<Paginated<BlogPost>>("/blog?pageSize=100"),
      isAdmin ? apiFetch<Poll[]>("/polls") : Promise.resolve([]),
    ])
      .then(([c, v, p, pl]) => {
        setCampaigns(c);
        setVoters(v);
        setPosts(p.items);
        setPolls(pl);
      })
      .catch(() => setError("Could not load your dashboard data."));
  }

  useEffect(() => {
    if (!isSuperAdmin) {
      loadDashboardData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, isSuperAdmin]);

  if (isSuperAdmin) {
    return <SuperAdminOverview />;
  }

  const isLoading = campaigns === null || voters === null || posts === null;

  const activeCampaigns = (campaigns ?? []).filter((c) => c.status === "ACTIVE");

  const stats = isAdmin
    ? [
        {
          name: "Campaigns",
          stat: campaigns?.length ?? "—",
          icon: Users,
          href: "/dashboard/campaigns",
        },
        {
          name: "Voters",
          stat: voters?.length ?? "—",
          icon: Users,
          href: "/dashboard/voters",
        },
        {
          name: "Published Posts",
          stat: posts?.filter((p) => p.published).length ?? "—",
          icon: FileText,
          href: "/dashboard/blog",
        },
      ]
    : [
        {
          name: "Active Campaigns",
          stat: activeCampaigns.length,
          icon: Users,
          href: "/dashboard/campaigns",
        },
        {
          name: "Total Campaigns",
          stat: campaigns?.length ?? "—",
          icon: Users,
          href: "/dashboard/campaigns",
        },
      ];

  const votesByCampaign = (campaigns ?? [])
    .map((campaign) => ({
      label: campaign.title,
      value: (polls ?? [])
        .filter((poll) => poll.campaign?.id === campaign.id)
        .reduce(
          (sum, poll) =>
            sum + poll.options.reduce((s, o) => s + (o._count?.votes ?? 0), 0),
          0,
        ),
    }))
    .filter((d) => d.value > 0)
    .slice(0, 6);

  const voterSignupSeries = (() => {
    if (!voters || voters.length === 0) return [];
    const days = 14;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const buckets: { label: string; value: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const day = new Date(today);
      day.setDate(day.getDate() - i);
      const cutoff = new Date(day);
      cutoff.setHours(23, 59, 59, 999);
      const cumulative = voters.filter(
        (v) => new Date(v.createdAt) <= cutoff,
      ).length;
      buckets.push({
        label: day.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
        value: cumulative,
      });
    }
    return buckets;
  })();

  const recentActivity = [
    ...(campaigns ?? []).map((c) => ({
      key: `campaign-${c.id}`,
      icon: Users,
      title: "Campaign created",
      detail: c.title,
      createdAt: c.createdAt,
    })),
    ...(posts ?? []).map((p) => ({
      key: `post-${p.id}`,
      icon: FileText,
      title: p.published ? "Blog post published" : "Blog post drafted",
      detail: p.title,
      createdAt: p.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <div className="w-full px-4 sm:px-6 md:px-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
          Overview
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          {isAdmin ? `Welcome back, ${user?.name ?? ""}` : "Your Dashboard"}
        </h1>
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-3 rounded-md bg-red-50 border border-red-100 px-4 py-3">
          <p className="text-red-600 text-sm">{error}</p>
          <button
            onClick={loadDashboardData}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
          >
            Try again
          </button>
        </div>
      )}

      <div
        className={`grid grid-cols-1 gap-5 sm:grid-cols-2 mb-6 ${
          isAdmin ? "lg:grid-cols-3" : ""
        }`}
      >
        {stats.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className="card-surface p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50">
                <item.icon className="h-5 w-5 text-indigo-600" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 truncate">
                  {item.name}
                </p>
                <p className="text-2xl font-bold text-gray-900 tabular-nums">
                  {isLoading ? "…" : item.stat}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {isAdmin && (votesByCampaign.length > 0 || voterSignupSeries.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {votesByCampaign.length > 0 && (
            <div className="card-surface p-6">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-4">
                Votes by Campaign
              </h2>
              <BarChart data={votesByCampaign} />
            </div>
          )}
          {voterSignupSeries.length > 0 && (
            <div className="card-surface p-6">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-4">
                Voter Signups (last 14 days)
              </h2>
              <LineChart data={voterSignupSeries} />
            </div>
          )}
        </div>
      )}

      {isAdmin ? (
        <div className="card-surface p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            <Link
              href="/dashboard/campaigns/new"
              className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors"
            >
              <PlusCircle className="h-4 w-4 shrink-0 text-indigo-600" />
              Create New Campaign
            </Link>
            <Link
              href="/dashboard/blog/new"
              className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors"
            >
              <PenSquare className="h-4 w-4 shrink-0 text-indigo-600" />
              Write Blog Post
            </Link>
            <Link
              href="/dashboard/polls"
              className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors"
            >
              <BarChart3 className="h-4 w-4 shrink-0 text-indigo-600" />
              View Results
            </Link>
            <Link
              href="/dashboard/voters"
              className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors"
            >
              <GraduationCap className="h-4 w-4 shrink-0 text-indigo-600" />
              Manage Voters
            </Link>
            <Link
              href="/dashboard/settings"
              className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors"
            >
              <Settings className="h-4 w-4 shrink-0 text-indigo-600" />
              Manage Settings
            </Link>
          </div>
        </div>
      ) : (
        <div className="card-surface p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-4">
            Vote Now
          </h2>
          {isLoading ? (
            <div className="flex justify-center py-6"><DotsLoader /></div>
          ) : activeCampaigns.length === 0 ? (
            <p className="text-sm text-gray-500">
              There are no active campaigns to vote in right now.
            </p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {activeCampaigns.map((campaign) => (
                <li key={campaign.id}>
                  <Link
                    href={`/dashboard/campaigns/${campaign.slug}`}
                    className="flex items-center justify-between gap-4 py-3 px-2 -mx-2 rounded-lg group hover:bg-gray-50 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 group-hover:text-indigo-600">
                        {campaign.title}
                      </p>
                      {campaign.description && (
                        <p className="text-sm text-gray-500 truncate">
                          {campaign.description}
                        </p>
                      )}
                    </div>
                    <StatusBadge status={campaign.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="mt-6 card-surface p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-4">
          Recent Activity
        </h2>
        {isLoading ? (
          <div className="flex justify-center py-6"><DotsLoader /></div>
        ) : recentActivity.length === 0 ? (
          <p className="text-sm text-gray-500">
            {isAdmin
              ? "Nothing has happened yet — create your first campaign to get started."
              : "Nothing has happened yet."}
          </p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {recentActivity.map((item) => (
              <li key={item.key} className="py-3">
                <div className="flex space-x-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50">
                    <item.icon className="h-4 w-4 text-indigo-600" />
                  </div>
                  <div className="flex-1 space-y-0.5 min-w-0">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-sm font-medium text-gray-900 truncate">
                        {item.title}
                      </h3>
                      <p className="text-xs text-gray-500 shrink-0 tabular-nums">
                        {timeAgo(item.createdAt)}
                      </p>
                    </div>
                    <p className="text-sm text-gray-500 truncate">{item.detail}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
