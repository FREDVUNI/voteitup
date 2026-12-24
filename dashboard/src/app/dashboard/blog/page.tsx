"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LayoutGrid, List, MessageCircle, Pencil, Trash2 } from "lucide-react";
import { apiFetch, ApiError } from "../../lib/api";
import { BlogPost, Paginated } from "../../lib/types";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import PageLoader, { DotsLoader } from "../../components/Spinner";
import TableSearch from "../../components/TableSearch";
import Pagination from "../../components/Pagination";
import BlogCoverPlaceholder from "../../components/BlogCoverPlaceholder";

const PAGE_SIZE = 6;

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function BlogPage() {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const isAdmin = user?.role === "SCHOOL_ADMIN";
  const [data, setData] = useState<Paginated<BlogPost> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  function load() {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(PAGE_SIZE),
    });
    if (debouncedQuery) params.set("q", debouncedQuery);
    setIsLoading(true);
    apiFetch<Paginated<BlogPost>>(`/blog?${params.toString()}`)
      .then((result) => {
        setData(result);
        setError(null);
      })
      .catch(() => setError("Could not load blog posts."))
      .finally(() => setIsLoading(false));
  }

  useEffect(load, [page, debouncedQuery]);

  const posts = data?.items ?? null;
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  async function handleDelete(post: BlogPost) {
    if (!window.confirm(`Delete "${post.title}"? This can't be undone.`)) {
      return;
    }
    setDeletingId(post.id);
    try {
      await apiFetch(`/blog/${post.id}`, { method: "DELETE" });
      showSuccess("Post deleted.");
      if (posts && posts.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        load();
      }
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

      {!isAdmin && posts !== null && (posts.length > 0 || debouncedQuery) && (
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <TableSearch
              value={query}
              onChange={setQuery}
              placeholder="Search posts..."
              className="w-full"
            />
          </div>
          <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white p-1 shrink-0">
            <button
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              title="Grid view"
              aria-pressed={viewMode === "grid"}
              className={`rounded-md p-1.5 transition-colors ${
                viewMode === "grid"
                  ? "bg-gray-900 text-white"
                  : "text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              aria-label="List view"
              title="List view"
              aria-pressed={viewMode === "list"}
              className={`rounded-md p-1.5 transition-colors ${
                viewMode === "list"
                  ? "bg-gray-900 text-white"
                  : "text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {!isAdmin ? (
        <div className="relative">
          {isLoading && posts !== null && (
            <div className="absolute inset-0 z-10 flex justify-center rounded-lg bg-white/60 pt-20 backdrop-blur-[1px]">
              <DotsLoader />
            </div>
          )}
          {error && <p className="text-red-600">{error}</p>}

          {!error && posts === null && (
            <div className="card-surface">
              <PageLoader label="Loading posts..." />
            </div>
          )}

          {posts !== null && posts.length === 0 && !debouncedQuery && (
            <p className="text-gray-500 card-surface px-5 py-6">
              No blog posts have been published yet.
            </p>
          )}

          {posts !== null && posts.length === 0 && debouncedQuery && (
            <p className="text-gray-500 card-surface px-5 py-6">
              Nothing matches &ldquo;{debouncedQuery}&rdquo;.
            </p>
          )}

          {posts !== null && posts.length > 0 && viewMode === "list" && (
            <div className="space-y-5">
              {posts.map((post) => (
                <Link
                  key={post.id}
                  href={`/dashboard/blog/${post.slug}`}
                  className="card-surface overflow-hidden block transition-shadow hover:shadow-lg"
                >
                  {post.coverImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={post.coverImageUrl}
                      alt=""
                      className="h-48 sm:h-64 w-full object-cover border-b border-gray-200"
                    />
                  ) : (
                    <BlogCoverPlaceholder
                      className="h-48 sm:h-64 w-full border-b border-gray-200"
                      iconClassName="h-9 w-9"
                    />
                  )}
                  <div className="p-5 sm:p-6">
                    <div className="flex items-center gap-2 text-xs text-gray-500 mb-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-semibold text-indigo-700">
                        {initials(post.author?.name ?? "?")}
                      </span>
                      <span className="font-medium text-gray-700">
                        {post.author?.name ?? "Unknown"}
                      </span>
                      <span>·</span>
                      <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                    </div>
                    <h2 className="text-lg font-bold text-gray-900 line-clamp-2 leading-snug">
                      {post.title}
                    </h2>
                    {post.excerpt && (
                      <p className="mt-1.5 text-sm text-gray-600 line-clamp-2">
                        {post.excerpt}
                      </p>
                    )}
                    <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-gray-500">
                      <MessageCircle className="h-4 w-4" />
                      {post._count?.comments ?? 0} comment
                      {(post._count?.comments ?? 0) === 1 ? "" : "s"}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {posts !== null && posts.length > 0 && viewMode === "grid" && (
            <div className="card-surface p-5 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-8">
                {posts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/dashboard/blog/${post.slug}`}
                    className="group block -m-2 rounded-lg p-2 transition-colors hover:bg-gray-50"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-gray-50">
                      {post.coverImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={post.coverImageUrl}
                          alt=""
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <BlogCoverPlaceholder className="h-full w-full" />
                      )}
                    </div>
                    <div className="pt-3.5">
                      <h2 className="text-base font-bold text-gray-900 line-clamp-2 leading-snug">
                        {post.title}
                      </h2>
                      {post.excerpt && (
                        <p className="mt-1.5 text-sm text-gray-500 line-clamp-2">
                          {post.excerpt}
                        </p>
                      )}
                      <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[9px] font-semibold text-indigo-700">
                          {initials(post.author?.name ?? "?")}
                        </span>
                        <span className="truncate font-medium text-gray-700">
                          {post.author?.name ?? "Unknown"}
                        </span>
                        <span>·</span>
                        <span className="shrink-0">
                          {new Date(post.createdAt).toLocaleDateString()}
                        </span>
                        <span className="ml-auto flex items-center gap-1 shrink-0">
                          <MessageCircle className="h-3.5 w-3.5" />
                          {post._count?.comments ?? 0}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
              {totalPages > 1 && (
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onChange={setPage}
                  disabled={isLoading}
                  className="-mx-5 sm:-mx-6 -mb-5 sm:-mb-6 mt-6 px-5 sm:px-6"
                />
              )}
            </div>
          )}

          {posts !== null && posts.length > 0 && viewMode === "list" && (
            <div className="card-surface">
              <Pagination
                page={page}
                totalPages={totalPages}
                onChange={setPage}
                disabled={isLoading}
              />
            </div>
          )}
        </div>
      ) : (
        <div className="card-surface overflow-hidden relative">
          {isLoading && posts !== null && (
            <div className="absolute inset-0 z-10 flex justify-center bg-white/60 pt-20 backdrop-blur-[1px]">
              <DotsLoader />
            </div>
          )}
          {posts !== null && (posts.length > 0 || debouncedQuery) && (
            <div className="px-5 py-3 border-b border-gray-200">
              <TableSearch
                value={query}
                onChange={setQuery}
                placeholder="Search posts..."
              />
            </div>
          )}

          {error && <p className="text-red-600 px-5 py-4">{error}</p>}

          {!error && posts === null && <PageLoader label="Loading posts..." />}

          {posts !== null && posts.length === 0 && !debouncedQuery && (
            <p className="text-gray-500 px-5 py-6">
              No blog posts have been created yet.
            </p>
          )}

          {posts !== null && posts.length === 0 && debouncedQuery && (
            <p className="text-gray-500 px-5 py-6">
              Nothing matches &ldquo;{debouncedQuery}&rdquo;.
            </p>
          )}

          {posts !== null && posts.length > 0 && (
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
                  {posts.map((post) => (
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
                            <BlogCoverPlaceholder
                              className="hidden sm:flex h-10 w-10 shrink-0 border border-gray-200"
                              iconClassName="h-4 w-4"
                            />
                          )}
                          <div className="min-w-0">
                            <Link
                              href={`/dashboard/blog/${post.slug}`}
                              className="block truncate text-sm font-semibold text-gray-900 hover:text-indigo-600"
                              title={post.title}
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
                              href={`/dashboard/blog/${post.slug}/edit`}
                              aria-label={`Edit ${post.title}`}
                              title={`Edit ${post.title}`}
                              className="rounded-md p-1.5 text-gray-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                            >
                              <Pencil className="h-4 w-4" />
                            </Link>
                            <button
                              onClick={() => handleDelete(post)}
                              disabled={deletingId === post.id}
                              aria-label={`Delete ${post.title}`}
                              title={`Delete ${post.title}`}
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

          <Pagination
            page={page}
            totalPages={totalPages}
            onChange={setPage}
            disabled={isLoading}
          />
        </div>
      )}
    </div>
  );
}
