"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "../../lib/api";
import { Poll } from "../../lib/types";
import StatusBadge from "../../components/StatusBadge";

export default function PollsPage() {
  const [polls, setPolls] = useState<Poll[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Poll[]>("/polls")
      .then(setPolls)
      .catch(() => setError("Could not load polls."));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Polls</h1>

      <div className="bg-white shadow rounded-lg p-4">
        {error && <p className="text-red-600">{error}</p>}
        {!error && polls === null && <p className="text-gray-500">Loading...</p>}
        {polls !== null && polls.length === 0 && (
          <p className="text-gray-500">
            No polls yet. Open a campaign to add one.
          </p>
        )}
        {polls !== null && polls.length > 0 && (
          <ul className="divide-y divide-gray-200">
            {polls.map((poll) => {
              const totalVotes = poll.options.reduce(
                (sum, o) => sum + (o._count?.votes ?? 0),
                0,
              );
              return (
                <li key={poll.id} className="py-4">
                  <Link
                    href={`/dashboard/campaigns/${poll.campaign?.id}`}
                    className="flex items-center justify-between group"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900 group-hover:text-indigo-600">
                        {poll.question}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {poll.campaign?.title} · {totalVotes} vote
                        {totalVotes === 1 ? "" : "s"}
                      </p>
                    </div>
                    {poll.campaign && <StatusBadge status={poll.campaign.status} />}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
