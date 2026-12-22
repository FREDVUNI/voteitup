"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileText, Users } from "lucide-react";
import { apiFetch } from "../lib/api";
import { BlogPost, Campaign, Voter } from "../lib/types";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";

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

  const [campaigns, setCampaigns] = useState<Campaign[] | null>(null);
  const [voters, setVoters] = useState<Voter[] | null>(null);
  const [posts, setPosts] = useState<BlogPost[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  function loadDashboardData() {
    setError(null);
    Promise.all([
      apiFetch<Campaign[]>("/campaigns"),
      isAdmin ? apiFetch<Voter[]>("/users/voters") : Promise.resolve([]),
      apiFetch<BlogPost[]>("/blog"),
    ])
      .then(([c, v, p]) => {
        setCampaigns(c);
        setVoters(v);
        setPosts(p);
      })
      .catch(() => setError("Could not load your dashboard data."));
  }

  useEffect(() => {
    loadDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  const isLoading = campaigns === null || voters === null || posts === null;

  const activeCampaigns = (campaigns ?? []).filter((c) => c.status === "ACTIVE");

  const stats = isAdmin
    ? [
        { name: "Campaigns", stat: campaigns?.length ?? "—", icon: Users },
        { name: "Voters", stat: voters?.length ?? "—", icon: Users },
        {
          name: "Published Posts",
          stat: posts?.filter((p) => p.published).length ?? "—",
          icon: FileText,
        },
      ]
    : [
        { name: "Active Campaigns", stat: activeCampaigns.length, icon: Users },
        { name: "Total Campaigns", stat: campaigns?.length ?? "—", icon: Users },
      ];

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">
        Dashboard Overview
      </h1>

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

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 mb-8">
        {stats.map((item) => (
          <div
            key={item.name}
            className="bg-white overflow-hidden shadow rounded-lg"
          >
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <item.icon className="h-6 w-6 text-gray-400" aria-hidden="true" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {item.name}
                    </dt>
                    <dd>
                      <div className="text-lg font-medium text-gray-900">
                        {isLoading ? "…" : item.stat}
                      </div>
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isAdmin ? (
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href="/dashboard/campaigns/new"
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-md px-4 py-2 text-center text-sm font-medium"
            >
              Create New Campaign
            </Link>
            <Link
              href="/dashboard/blog/new"
              className="bg-purple-600 hover:bg-purple-700 text-white rounded-md px-4 py-2 text-center text-sm font-medium"
            >
              Write Blog Post
            </Link>
            <Link
              href="/dashboard/polls"
              className="bg-violet-600 hover:bg-violet-700 text-white rounded-md px-4 py-2 text-center text-sm font-medium"
            >
              View Results
            </Link>
            <Link
              href="/dashboard/settings"
              className="bg-slate-700 hover:bg-slate-800 text-white rounded-md px-4 py-2 text-center text-sm font-medium"
            >
              Manage Settings
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Vote Now
          </h2>
          {isLoading ? (
            <p className="text-sm text-gray-500">Loading...</p>
          ) : activeCampaigns.length === 0 ? (
            <p className="text-sm text-gray-500">
              There are no active campaigns to vote in right now.
            </p>
          ) : (
            <ul className="divide-y divide-gray-200">
              {activeCampaigns.map((campaign) => (
                <li key={campaign.id} className="py-4">
                  <Link
                    href={`/dashboard/campaigns/${campaign.id}`}
                    className="flex items-center justify-between group"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900 group-hover:text-indigo-600">
                        {campaign.title}
                      </p>
                      {campaign.description && (
                        <p className="text-sm text-gray-500">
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

      <div className="mt-8 bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          Recent Activity
        </h2>
        {isLoading ? (
          <p className="text-sm text-gray-500">Loading...</p>
        ) : recentActivity.length === 0 ? (
          <p className="text-sm text-gray-500">
            {isAdmin
              ? "Nothing has happened yet — create your first campaign to get started."
              : "Nothing has happened yet."}
          </p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {recentActivity.map((item) => (
              <li key={item.key} className="py-4">
                <div className="flex space-x-3">
                  <item.icon className="h-6 w-6 rounded-full text-gray-400" />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-medium">{item.title}</h3>
                      <p className="text-sm text-gray-500">
                        {timeAgo(item.createdAt)}
                      </p>
                    </div>
                    <p className="text-sm text-gray-500">{item.detail}</p>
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
