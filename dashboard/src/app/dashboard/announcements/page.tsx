"use client";

import { FormEvent, useEffect, useState } from "react";
import { Megaphone, Trash2 } from "lucide-react";
import { apiFetch, ApiError } from "../../lib/api";
import { Announcement } from "../../lib/types";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import PageLoader from "../../components/Spinner";

const SCOPE_LABEL: Record<Announcement["scope"], string> = {
  PLATFORM: "Platform-wide",
  SCHOOL: "Your school",
};

const SCOPE_COLOR: Record<Announcement["scope"], string> = {
  PLATFORM: "bg-indigo-50 text-indigo-700",
  SCHOOL: "bg-emerald-50 text-emerald-700",
};

export default function AnnouncementsPage() {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const canCompose =
    user?.role === "SUPER_ADMIN" || user?.role === "SCHOOL_ADMIN";

  const [items, setItems] = useState<Announcement[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  function load() {
    apiFetch<Announcement[]>("/announcements")
      .then((data) => {
        setItems(data);
        setError(null);
      })
      .catch(() => setError("Could not load announcements."));
  }

  useEffect(load, []);

  async function handlePost(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    setIsPosting(true);
    try {
      await apiFetch("/announcements", {
        method: "POST",
        body: JSON.stringify({ title: title.trim(), body: body.trim() }),
      });
      setTitle("");
      setBody("");
      showSuccess("Announcement posted.");
      load();
    } catch (err) {
      showError(
        err instanceof ApiError ? err.message : "Could not post the announcement.",
      );
    } finally {
      setIsPosting(false);
    }
  }

  async function handleDelete(item: Announcement) {
    if (!window.confirm(`Delete "${item.title}"? This can't be undone.`)) {
      return;
    }
    setDeletingId(item.id);
    try {
      await apiFetch(`/announcements/${item.id}`, { method: "DELETE" });
      showSuccess("Announcement deleted.");
      load();
    } catch (err) {
      showError(
        err instanceof ApiError ? err.message : "Could not delete the announcement.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="w-full px-4 sm:px-6 md:px-8 space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
          Announcements
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Announcements
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {user?.role === "SUPER_ADMIN"
            ? "Post platform-wide announcements visible to every school admin."
            : user?.role === "SCHOOL_ADMIN"
              ? "Post announcements to your school's voters, and see platform-wide updates from VoteItUp."
              : "Updates from your school and from VoteItUp."}
        </p>
      </div>

      {canCompose && (
        <div className="card-surface p-6">
          <form onSubmit={handlePost} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700">
                Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={150}
                className="mt-1.5 block w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm shadow-sm placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="Election results are in"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700">
                Message
              </label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                maxLength={2000}
                rows={3}
                className="mt-1.5 block w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm shadow-sm placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="Check the Campaigns page for this term's results."
              />
            </div>
            <button
              type="submit"
              disabled={isPosting || !title.trim() || !body.trim()}
              className="btn-gradient text-white font-semibold rounded-lg px-5 py-2.5 text-sm disabled:opacity-60 transition-transform hover:-translate-y-0.5"
            >
              {isPosting ? "Posting..." : "Post Announcement"}
            </button>
          </form>
        </div>
      )}

      <div className="card-surface overflow-hidden">
        {error && <p className="text-sm text-red-600 px-5 py-4">{error}</p>}
        {!error && items === null && (
          <PageLoader label="Loading announcements..." />
        )}
        {!error && items !== null && items.length === 0 && (
          <p className="text-sm text-gray-500 px-5 py-6">
            No announcements yet.
          </p>
        )}
        {items !== null && items.length > 0 && (
          <ul className="divide-y divide-gray-100">
            {items.map((item) => (
              <li key={item.id} className="px-5 py-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                    <Megaphone className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-gray-900">
                        {item.title}
                      </p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${SCOPE_COLOR[item.scope]}`}
                      >
                        {SCOPE_LABEL[item.scope]}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-gray-700 whitespace-pre-wrap">
                      {item.body}
                    </p>
                    <p className="mt-1.5 text-xs text-gray-400">
                      Posted by {item.authorName} ·{" "}
                      {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                  {item.canManage && (
                    <button
                      onClick={() => handleDelete(item)}
                      disabled={deletingId === item.id}
                      aria-label={`Delete ${item.title}`}
                      title={`Delete ${item.title}`}
                      className="shrink-0 rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
