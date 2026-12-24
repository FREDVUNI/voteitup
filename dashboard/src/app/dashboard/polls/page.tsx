"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiFetch } from "../../lib/api";
import { Poll } from "../../lib/types";
import StatusBadge from "../../components/StatusBadge";
import TableSearch from "../../components/TableSearch";
import SortableTh from "../../components/SortableTh";
import PageLoader from "../../components/Spinner";
import Pagination from "../../components/Pagination";

const PAGE_SIZE = 10;
type SortKey = "question" | "campaign" | "votes";

export default function PollsPage() {
  const [polls, setPolls] = useState<Poll[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState<SortKey>("question");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  useEffect(() => {
    apiFetch<Poll[]>("/polls")
      .then(setPolls)
      .catch(() => setError("Could not load polls."));
  }, []);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(1);
  }

  function totalVotes(poll: Poll) {
    return poll.options.reduce((sum, o) => sum + (o._count?.votes ?? 0), 0);
  }

  const visible = useMemo(() => {
    if (!polls) return [];
    const q = query.trim().toLowerCase();
    const filtered = q
      ? polls.filter(
          (p) =>
            p.question.toLowerCase().includes(q) ||
            (p.campaign?.title ?? "").toLowerCase().includes(q),
        )
      : polls;

    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "question") cmp = a.question.localeCompare(b.question);
      else if (sortKey === "campaign")
        cmp = (a.campaign?.title ?? "").localeCompare(b.campaign?.title ?? "");
      else if (sortKey === "votes") cmp = totalVotes(a) - totalVotes(b);
      return sortDir === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [polls, query, sortKey, sortDir]);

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
          Polls
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">All Polls</h1>
      </div>

      <div className="card-surface overflow-hidden">
        {polls !== null && polls.length > 0 && (
          <div className="px-5 py-3 border-b border-gray-200">
            <TableSearch
              value={query}
              onChange={(q) => {
                setQuery(q);
                setPage(1);
              }}
              placeholder="Search polls..."
            />
          </div>
        )}

        {error && <p className="text-red-600 px-5 py-4">{error}</p>}

        {!error && polls === null && <PageLoader label="Loading polls..." />}

        {polls !== null && polls.length === 0 && (
          <p className="text-gray-500 px-5 py-6">
            No polls yet. Open a campaign to add one.
          </p>
        )}

        {polls !== null && polls.length > 0 && visible.length === 0 && (
          <p className="text-gray-500 px-5 py-6">
            Nothing matches &ldquo;{query}&rdquo;.
          </p>
        )}

        {visible.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <SortableTh
                    label="Question"
                    active={sortKey === "question"}
                    direction={sortDir}
                    onClick={() => toggleSort("question")}
                  />
                  <SortableTh
                    label="Campaign"
                    active={sortKey === "campaign"}
                    direction={sortDir}
                    onClick={() => toggleSort("campaign")}
                    className="hidden sm:table-cell"
                  />
                  <SortableTh
                    label="Votes"
                    active={sortKey === "votes"}
                    direction={sortDir}
                    onClick={() => toggleSort("votes")}
                    className="hidden md:table-cell"
                  />
                  <th
                    scope="col"
                    className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                  >
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pageItems.map((poll) => (
                  <tr key={poll.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5 max-w-[10rem] sm:max-w-md">
                      <Link
                        href={`/dashboard/campaigns/${poll.campaign?.slug}`}
                        className="text-sm font-semibold text-gray-900 hover:text-indigo-600"
                      >
                        {poll.question}
                      </Link>
                      <p className="sm:hidden text-xs text-gray-500 truncate">
                        {poll.campaign?.title}
                      </p>
                    </td>
                    <td className="hidden sm:table-cell px-5 py-3.5">
                      <span className="inline-block rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700">
                        {poll.campaign?.title}
                      </span>
                    </td>
                    <td className="hidden md:table-cell px-5 py-3.5 text-sm text-gray-500 tabular-nums">
                      {totalVotes(poll)}
                    </td>
                    <td className="px-5 py-3.5">
                      {poll.campaign && (
                        <StatusBadge status={poll.campaign.status} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>
    </div>
  );
}
