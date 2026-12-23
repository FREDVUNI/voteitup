"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ImageIcon, Pencil, Trash2 } from "lucide-react";
import { apiFetch, ApiError } from "../../lib/api";
import { BlogPost } from "../../lib/types";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import PageLoader from "../../components/Spinner";
import TableSearch from "../../components/TableSearch";

export default function BlogPage() {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const isAdmin = user?.role === "SCHOOL_ADMIN";
  const [posts, setPosts] = useState<BlogPost[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    apiFetch<BlogPost[]>("/blog")
      .then(setPosts)
      .catch(() => setError("Could not load blog posts."));
  }, []);

  const visiblePosts = posts?.filter((p) => isAdmin || p.published) ?? null;

  const filteredPosts = useMemo(() => {
    if (!visiblePosts) return [];
    const q = query.trim().toLowerCase();
    if (!q) return visiblePosts;
    return visiblePosts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.excerpt ?? "").toLowerCase().includes(q),
    );
  }, [visiblePosts, query]);

  async function handleDelete(post: BlogPost) {
    if (!window.confirm(`Delete "${post.title}"? This can't be undone.`)) {
      return;
    }
    setDeletingId(post.id);
    try {
      await apiFetch(`/blog/${post.id}`, { method: "DELETE" });
      setPosts((prev) => prev?.filter((p) => p.id !== post.id) ?? prev);
      showSuccess("Post deleted.");
    } catch (err) {
      showError(err instanceof ApiError ? err.message : "Could not delete post.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="w-full px-4 sm:px-6 md:px-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
            Blog
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Blog Posts</h1>
        </div>
        {isAdmin && (
          <Link
            href="/dashboard/blog/new"
            className="btn-gradient shrink-0 text-white rounded-lg px-4 py-2.5 text-sm font-semibold transition-transform hover:-translate-y-0.5"
          >
            New Post
          </Link>
        )}
      </div>

      <div className="card-surface overflow-hidden">
        {visiblePosts !== null && visiblePosts.length > 0 && (
          <div className="px-5 py-3 border-b border-gray-200">
            <TableSearch
              value={query}
              onChange={setQuery}
              placeholder="Search posts..."
            />
          </div>
        )}

        {error && <p className="text-red-600 px-5 py-4">{error}</p>}

        {!error && visiblePosts === null && <PageLoader label="Loading posts..." />}

        {visiblePosts !== null && visiblePosts.length === 0 && (
          <p className="text-gray-500 px-5 py-6">
            No blog posts have been created yet.
          </p>
        )}

        {visiblePosts !== null && visiblePosts.length > 0 && filteredPosts.length === 0 && (
          <p className="text-gray-500 px-5 py-6">
            Nothing matches &ldquo;{query}&rdquo;.
          </p>
        )}

        {filteredPosts.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    scope="col"
                    className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                  >
                    Title
                  </th>
                  <th
                    scope="col"
                    className="hidden sm:table-cell px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                  >
                    Author
                  </th>
                  <th
                    scope="col"
                    className="hidden md:table-cell px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                  >
                    Date
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                  >
                    Status
                  </th>
                  {isAdmin && (
                    <th scope="col" className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredPosts.map((post) => (
                  <tr key={post.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5 max-w-[10rem] sm:max-w-md">
                      <div className="flex items-center gap-3">
                        {post.coverImageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={post.coverImageUrl}
                            alt=""
                            className="hidden sm:block h-10 w-10 shrink-0 rounded object-cover border border-gray-200"
                          />
                        ) : (
                          <span className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded bg-gray-50 border border-gray-200 text-gray-300">
                            <ImageIcon className="h-4 w-4" />
                          </span>
                        )}
                        <div className="min-w-0">
                          <Link
                            href={`/dashboard/blog/${post.id}`}
                            className="text-sm font-semibold text-gray-900 hover:text-indigo-600"
                          >
                            {post.title}
                          </Link>
                          <p className="sm:hidden text-xs text-gray-500">
                            {post.author?.name ?? "Unknown"} ·{" "}
                            {new Date(post.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden sm:table-cell px-5 py-3.5 text-sm text-gray-500">
                      {post.author?.name ?? "Unknown"}
                    </td>
                    <td className="hidden md:table-cell px-5 py-3.5 text-sm text-gray-500 tabular-nums">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          post.published
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {post.published ? "Published" : "Draft"}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/dashboard/blog/${post.id}/edit`}
                            aria-label={`Edit ${post.title}`}
                            className="rounded-md p-1.5 text-gray-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={() => handleDelete(post)}
                            disabled={deletingId === post.id}
                            aria-label={`Delete ${post.title}`}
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
      </div>
    </div>
  );
}
