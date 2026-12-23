"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, MailOpen } from "lucide-react";
import { apiFetch, ApiError } from "../../../lib/api";
import { ContactMessage } from "../../../lib/types";
import { useAuth } from "../../../context/AuthContext";
import { useToast } from "../../../context/ToastContext";
import PageLoader from "../../../components/Spinner";
import Pagination from "../../../components/Pagination";
import TableSearch from "../../../components/TableSearch";

type Filter = "ALL" | "UNREAD";
const PAGE_SIZE = 10;

export default function ContactMessagesPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const { showError } = useToast();

  const [messages, setMessages] = useState<ContactMessage[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("ALL");
  const [query, setQuery] = useState("");
  const [markingId, setMarkingId] = useState<number | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!isLoading && user?.role !== "SUPER_ADMIN") {
      router.replace("/dashboard");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user?.role === "SUPER_ADMIN") {
      apiFetch<ContactMessage[]>("/super-admin/contact-messages")
        .then(setMessages)
        .catch(() => setError("Could not load contact messages."));
    }
  }, [user]);

  const unreadCount = useMemo(
    () => messages?.filter((m) => !m.readAt).length ?? 0,
    [messages],
  );

  const filtered = useMemo(() => {
    if (!messages) return [];
    const byStatus =
      filter === "UNREAD" ? messages.filter((m) => !m.readAt) : messages;
    const q = query.trim().toLowerCase();
    if (!q) return byStatus;
    return byStatus.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q),
    );
  }, [messages, filter, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  const visible = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  function handleFilterChange(f: Filter) {
    setFilter(f);
    setPage(1);
  }

  function handleQueryChange(q: string) {
    setQuery(q);
    setPage(1);
  }

  async function handleMarkRead(message: ContactMessage) {
    if (message.readAt) return;
    setMarkingId(message.id);
    try {
      const updated = await apiFetch<ContactMessage>(
        `/super-admin/contact-messages/${message.id}/read`,
        { method: "PATCH" },
      );
      setMessages(
        (prev) =>
          prev?.map((m) => (m.id === updated.id ? updated : m)) ?? prev,
      );
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : "Could not mark as read.";
      showError(msg);
    } finally {
      setMarkingId(null);
    }
  }

  return (
    <div className="w-full px-4 sm:px-6 md:px-8 space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
          Super Admin
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Contact Messages
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Submissions from the public &ldquo;Contact Us&rdquo; form on the
          marketing site.
        </p>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold text-gray-900 shrink-0">
            Inbox
          </h2>
          <span className="text-xs text-gray-500 tabular-nums shrink-0">
            {messages?.length ?? 0} total
            {unreadCount > 0 ? ` · ${unreadCount} unread` : ""}
          </span>
        </div>

        {messages !== null && messages.length > 0 && (
          <div className="px-5 py-3 border-b border-gray-200 flex flex-wrap items-center gap-3">
            <div className="flex gap-1.5">
              {(["ALL", "UNREAD"] as Filter[]).map((f) => (
                <button
                  key={f}
                  onClick={() => handleFilterChange(f)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    filter === f
                      ? "bg-gray-900 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {f === "ALL" ? "All" : `Unread (${unreadCount})`}
                </button>
              ))}
            </div>
            <TableSearch
              value={query}
              onChange={handleQueryChange}
              placeholder="Search messages..."
              className="w-full sm:w-64 sm:ml-auto"
            />
          </div>
        )}

        {error && <p className="text-sm text-red-600 px-5 py-4">{error}</p>}

        {!error && messages === null && (
          <PageLoader label="Loading messages..." />
        )}

        {messages !== null && messages.length === 0 && (
          <p className="text-sm text-gray-500 px-5 py-6">
            No contact messages yet.
          </p>
        )}

        {messages !== null && messages.length > 0 && filtered.length === 0 && (
          <p className="text-sm text-gray-500 px-5 py-6">
            {query.trim()
              ? `Nothing matches "${query.trim()}".`
              : "Nothing matches this filter."}
          </p>
        )}

        {visible.length > 0 && (
          <ul className="divide-y divide-gray-100">
            {visible.map((m) => (
              <li
                key={m.id}
                className={`px-5 py-4 ${!m.readAt ? "bg-indigo-50/40" : ""}`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      !m.readAt
                        ? "bg-indigo-100 text-indigo-700"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    {!m.readAt ? (
                      <Mail className="h-4 w-4" />
                    ) : (
                      <MailOpen className="h-4 w-4" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <p className="text-sm font-semibold text-gray-900">
                        {m.name}{" "}
                        <a
                          href={`mailto:${m.email}`}
                          className="font-normal text-indigo-600 hover:underline"
                        >
                          &lt;{m.email}&gt;
                        </a>
                      </p>
                      <p className="text-xs text-gray-400 tabular-nums shrink-0">
                        {new Date(m.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <p className="mt-1.5 text-sm text-gray-700 whitespace-pre-wrap">
                      {m.message}
                    </p>
                    <div className="mt-2 flex items-center gap-3">
                      <a
                        href={`mailto:${m.email}`}
                        className="text-xs font-medium text-indigo-600 hover:underline"
                      >
                        Reply by email
                      </a>
                      {!m.readAt && (
                        <button
                          onClick={() => handleMarkRead(m)}
                          disabled={markingId === m.id}
                          className="text-xs font-medium text-gray-500 hover:text-gray-900 disabled:opacity-50"
                        >
                          {markingId === m.id
                            ? "Marking..."
                            : "Mark as read"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>
    </div>
  );
}
