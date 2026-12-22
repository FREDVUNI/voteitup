"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "../../lib/api";
import { BlogPost } from "../../lib/types";
import { useAuth } from "../../context/AuthContext";

export default function BlogPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "SCHOOL_ADMIN";
  const [posts, setPosts] = useState<BlogPost[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<BlogPost[]>("/blog")
      .then(setPosts)
      .catch(() => setError("Could not load blog posts."));
  }, []);

  const visiblePosts = posts?.filter((p) => isAdmin || p.published) ?? null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Blog</h1>
        {isAdmin && (
          <Link
            href="/dashboard/blog/new"
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-md px-4 py-2 text-sm font-medium"
          >
            New Post
          </Link>
        )}
      </div>

      <div className="bg-white shadow rounded-lg p-4">
        {error && <p className="text-red-600">{error}</p>}
        {!error && visiblePosts === null && (
          <p className="text-gray-500">Loading...</p>
        )}
        {visiblePosts !== null && visiblePosts.length === 0 && (
          <p className="text-gray-500">No blog posts have been created yet.</p>
        )}
        {visiblePosts !== null && visiblePosts.length > 0 && (
          <ul className="divide-y divide-gray-200">
            {visiblePosts.map((post) => (
              <li key={post.id} className="py-4">
                <Link
                  href={`/dashboard/blog/${post.id}`}
                  className="flex items-center justify-between group"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900 group-hover:text-indigo-600">
                      {post.title}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {post.author?.name ?? "Unknown"} ·{" "}
                      {new Date(post.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      post.published
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {post.published ? "Published" : "Draft"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
