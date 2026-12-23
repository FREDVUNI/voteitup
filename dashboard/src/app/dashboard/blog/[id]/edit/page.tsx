"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Info } from "lucide-react";
import { apiFetch, ApiError } from "../../../../lib/api";
import { BlogPost } from "../../../../lib/types";
import { useAuth } from "../../../../context/AuthContext";
import PageLoader from "../../../../components/Spinner";

const inputClass =
  "mt-1.5 block w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500";
const labelClass = "block text-sm font-semibold text-gray-700";

export default function EditBlogPostPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const [post, setPost] = useState<BlogPost | null>(null);
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [published, setPublished] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && user?.role !== "SCHOOL_ADMIN") {
      router.replace("/dashboard/blog");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    apiFetch<BlogPost>(`/blog/${id}`)
      .then((p) => {
        setPost(p);
        setTitle(p.title);
        setExcerpt(p.excerpt ?? "");
        setContent(p.content);
        setPublished(p.published);
      })
      .catch(() => setError("Could not load this post."));
  }, [id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Please enter a title.");
      return;
    }
    if (!content.trim()) {
      setError("Please write some content for the post.");
      return;
    }

    setIsSubmitting(true);
    try {
      await apiFetch(`/blog/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: title.trim(),
          excerpt: excerpt.trim() || undefined,
          content: content.trim(),
          published,
        }),
      });
      router.replace(`/dashboard/blog/${id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this post? This cannot be undone.")) return;
    try {
      await apiFetch(`/blog/${id}`, { method: "DELETE" });
      router.replace("/dashboard/blog");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete post");
    }
  }

  if (error && !post) {
    return <p className="w-full px-4 sm:px-6 md:px-8 text-red-600">{error}</p>;
  }
  if (!post) {
    return <PageLoader label="Loading post..." />;
  }

  return (
    <div className="w-full px-4 sm:px-6 md:px-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
          Blog
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Edit Post</h1>
      </div>
      <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="card-surface p-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Excerpt (optional)</label>
            <input
              type="text"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Content</label>
            <textarea
              rows={10}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="md:col-span-2">
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              Published
            </label>
          </div>
        </div>

        {error && <p className="mt-5 text-sm text-red-600">{error}</p>}

        <div className="mt-6 flex items-center justify-between">
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-gradient disabled:opacity-60 text-white font-semibold rounded-lg px-4 py-2.5 text-sm transition-transform hover:-translate-y-0.5"
          >
            {isSubmitting ? "Saving..." : "Save Changes"}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="text-sm text-red-600 hover:underline"
          >
            Delete post
          </button>
        </div>
      </form>

      <div className="bg-indigo-50 border border-indigo-100 p-6">
        <div className="flex items-center gap-2 text-indigo-900">
          <Info className="h-4 w-4" />
          <h3 className="text-sm font-semibold">Editing a post</h3>
        </div>
        <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-indigo-900/80 list-disc list-inside">
          <li>Unchecking Published hides the post from voters right away.</li>
          <li>Deleting a post can&apos;t be undone.</li>
          <li>The excerpt is optional — it&apos;s what shows in the posts list.</li>
          <li>Keep titles short and clear — they show as-is on the public blog.</li>
        </ul>
      </div>
      </div>
    </div>
  );
}
