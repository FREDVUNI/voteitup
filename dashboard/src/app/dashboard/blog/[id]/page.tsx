"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { apiFetch } from "../../../lib/api";
import { BlogPost } from "../../../lib/types";
import { useAuth } from "../../../context/AuthContext";
import PageLoader from "../../../components/Spinner";

export default function BlogPostPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const isAdmin = user?.role === "SCHOOL_ADMIN";
  const [post, setPost] = useState<BlogPost | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<BlogPost>(`/blog/${id}`)
      .then(setPost)
      .catch(() => setError("Could not load this post."));
  }, [id]);

  if (error) {
    return <p className="max-w-3xl mx-auto px-4 text-red-600">{error}</p>;
  }
  if (!post) {
    return <PageLoader label="Loading post..." />;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 md:px-8">
      <div className="card-surface overflow-hidden">
        {post.coverImageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.coverImageUrl}
            alt=""
            className="h-56 sm:h-72 w-full object-cover border-b border-gray-200"
          />
        )}
        <div className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">{post.title}</h1>
              <p className="text-sm text-gray-400 mt-1">
                {post.author?.name ?? "Unknown"} ·{" "}
                {new Date(post.createdAt).toLocaleDateString()}
                {!post.published && " · Draft"}
              </p>
            </div>
            {isAdmin && (
              <Link
                href={`/dashboard/blog/${post.id}/edit`}
                className="text-sm text-indigo-600 hover:underline whitespace-nowrap"
              >
                Edit
              </Link>
            )}
          </div>
          <div className="mt-6 whitespace-pre-wrap text-gray-700 leading-relaxed">
            {post.content}
          </div>
        </div>
      </div>
    </div>
  );
}
