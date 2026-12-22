"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "../../lib/api";
import { Campaign } from "../../lib/types";
import StatusBadge from "../../components/StatusBadge";
import { useAuth } from "../../context/AuthContext";

export default function CampaignsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "SCHOOL_ADMIN";
  const [campaigns, setCampaigns] = useState<Campaign[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Campaign[]>("/campaigns")
      .then(setCampaigns)
      .catch(() => setError("Could not load campaigns."));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Campaigns</h1>
        {isAdmin && (
          <Link
            href="/dashboard/campaigns/new"
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-md px-4 py-2 text-sm font-medium"
          >
            New Campaign
          </Link>
        )}
      </div>

      <div className="bg-white shadow rounded-lg p-4">
        {error && <p className="text-red-600">{error}</p>}
        {!error && campaigns === null && (
          <p className="text-gray-500">Loading...</p>
        )}
        {campaigns !== null && campaigns.length === 0 && (
          <p className="text-gray-500">
            {isAdmin ? (
              <>
                You have no campaigns yet.{" "}
                <Link
                  href="/dashboard/campaigns/new"
                  className="text-indigo-600 hover:underline"
                >
                  Create your first one
                </Link>
                .
              </>
            ) : (
              "There are no campaigns yet."
            )}
          </p>
        )}
        {campaigns !== null && campaigns.length > 0 && (
          <ul className="divide-y divide-gray-200">
            {campaigns.map((campaign) => (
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
                    <p className="text-xs text-gray-400 mt-1">
                      {campaign._count?.polls ?? 0} poll
                      {campaign._count?.polls === 1 ? "" : "s"}
                    </p>
                  </div>
                  <StatusBadge status={campaign.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
