"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { apiFetch, ApiError } from "../../lib/api";
import { Campaign } from "../../lib/types";
import StatusBadge from "../../components/StatusBadge";
import TableSearch from "../../components/TableSearch";
import SortableTh from "../../components/SortableTh";
import PageLoader from "../../components/Spinner";
import Pagination from "../../components/Pagination";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

const PAGE_SIZE = 10;
type SortKey = "title" | "polls" | "status";

export default function CampaignsPage() {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const isAdmin = user?.role === "SCHOOL_ADMIN";
  const [campaigns, setCampaigns] = useState<Campaign[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState<SortKey>("title");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  function load() {
    apiFetch<Campaign[]>("/campaigns")
      .then(setCampaigns)
      .catch(() => setError("Could not load campaigns."));
  }

  useEffect(load, []);

  async function handleDelete(campaign: Campaign) {
    if (
      !window.confirm(
        `Delete "${campaign.title}"? This will remove its polls and votes too. This can't be undone.`,
      )
    ) {
      return;
    }
    setDeletingId(campaign.id);
    try {
      await apiFetch(`/campaigns/${campaign.id}`, { method: "DELETE" });
      setCampaigns((prev) => prev?.filter((c) => c.id !== campaign.id) ?? prev);
      showSuccess("Campaign deleted.");
    } catch (err) {
      showError(err instanceof ApiError ? err.message : "Could not delete campaign.");
    } finally {
      setDeletingId(null);
    }
  }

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
    if (!campaigns) return [];
    const q = query.trim().toLowerCase();
    const filtered = q
      ? campaigns.filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            (c.description ?? "").toLowerCase().includes(q),
        )
      : campaigns;

    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "title") cmp = a.title.localeCompare(b.title);
      else if (sortKey === "polls")
        cmp = (a._count?.polls ?? 0) - (b._count?.polls ?? 0);
      else if (sortKey === "status") cmp = a.status.localeCompare(b.status);
      return sortDir === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [campaigns, query, sortKey, sortDir]);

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
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
            Campaigns
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            {isAdmin ? "Your Campaigns" : "Campaigns"}
          </h1>
        </div>
        {isAdmin && (
          <Link
            href="/dashboard/campaigns/new"
            className="btn-gradient shrink-0 text-white rounded-lg px-4 py-2.5 text-sm font-semibold transition-transform hover:-translate-y-0.5"
          >
            New Campaign
          </Link>
        )}
      </div>

      <div className="card-surface overflow-hidden">
        {campaigns !== null && campaigns.length > 0 && (
          <div className="px-5 py-3 border-b border-gray-200">
            <TableSearch
              value={query}
              onChange={(q) => {
                setQuery(q);
                setPage(1);
              }}
              placeholder="Search campaigns..."
            />
          </div>
        )}

        {error && <p className="text-red-600 px-5 py-4">{error}</p>}

        {!error && campaigns === null && <PageLoader label="Loading campaigns..." />}

        {campaigns !== null && campaigns.length === 0 && (
          <p className="text-gray-500 px-5 py-6">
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

        {campaigns !== null && campaigns.length > 0 && visible.length === 0 && (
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
                    label="Campaign"
                    active={sortKey === "title"}
                    direction={sortDir}
                    onClick={() => toggleSort("title")}
                  />
                  <SortableTh
                    label="Polls"
                    active={sortKey === "polls"}
                    direction={sortDir}
                    onClick={() => toggleSort("polls")}
                    className="hidden sm:table-cell"
                  />
                  <SortableTh
                    label="Status"
                    active={sortKey === "status"}
                    direction={sortDir}
                    onClick={() => toggleSort("status")}
                  />
                  {isAdmin && (
                    <th scope="col" className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pageItems.map((campaign) => (
                  <tr key={campaign.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5 max-w-[10rem] sm:max-w-md">
                      <Link
                        href={`/dashboard/campaigns/${campaign.slug}`}
                        className="text-sm font-semibold text-gray-900 hover:text-indigo-600"
                      >
                        {campaign.title}
                      </Link>
                      {campaign.description && (
                        <p className="text-sm text-gray-500 truncate">
                          {campaign.description}
                        </p>
                      )}
                    </td>
                    <td className="hidden sm:table-cell px-5 py-3.5 text-sm text-gray-500 tabular-nums">
                      {campaign._count?.polls ?? 0}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={campaign.status} />
                    </td>
                    {isAdmin && (
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/dashboard/campaigns/${campaign.slug}/edit`}
                            aria-label={`Edit ${campaign.title}`}
                            title={`Edit ${campaign.title}`}
                            className="rounded-md p-1.5 text-gray-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={() => handleDelete(campaign)}
                            disabled={deletingId === campaign.id}
                            aria-label={`Delete ${campaign.title}`}
                            title={`Delete ${campaign.title}`}
                            className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    )}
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
