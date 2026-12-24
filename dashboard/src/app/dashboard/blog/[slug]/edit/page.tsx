"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Info, Upload, X } from "lucide-react";
import { apiFetch, apiUpload, ApiError } from "../../../../lib/api";
import { BlogPost } from "../../../../lib/types";
import { useAuth } from "../../../../context/AuthContext";
import PageLoader from "../../../../components/Spinner";

const inputClass =
  "mt-1.5 block w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500";
const labelClass = "block text-sm font-semibold text-gray-700";

export default function EditBlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const [post, setPost] = useState<BlogPost | null>(null);
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [coverImageError, setCoverImageError] = useState<string | null>(null);
  const [published, setPublished] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleCoverImageChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setCoverImageError(null);
    setIsUploadingCover(true);
    try {
      const { url } = await apiUpload<{ url: string }>("/blog/cover-image", file);
      setCoverImageUrl(url);
    } catch (err) {
      setCoverImageError(
        err instanceof ApiError ? err.message : "Couldn't upload that image",
      );
    } finally {
      setIsUploadingCover(false);
    }
  }

  function handleRemoveCoverImage() {
    setCoverImageUrl("");
    setCoverImageError(null);
  }

  useEffect(() => {
    if (!isLoading && user?.role !== "SCHOOL_ADMIN") {
      router.replace("/dashboard/blog");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    apiFetch<BlogPost>(`/blog/slug/${slug}`)
      .then((p) => {
        setPost(p);
        setTitle(p.title);
        setExcerpt(p.excerpt ?? "");
        setContent(p.content);
        setCoverImageUrl(p.coverImageUrl ?? "");
        setPublished(p.published);
      })
      .catch(() => setError("Could not load this post."));
  }, [slug]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!post) return;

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
      await apiFetch(`/blog/${post.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: title.trim(),
          excerpt: excerpt.trim() || undefined,
          content: content.trim(),
          coverImageUrl: coverImageUrl.trim() || undefined,
          published,
        }),
      });
      router.replace(`/dashboard/blog/${slug}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this post? This cannot be undone.") || !post) return;
    try {
      await apiFetch(`/blog/${post.id}`, { method: "DELETE" });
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
              onChange={(e) => {
                setTitle(e.target.value);
                setError(null);
              }}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Excerpt (optional)</label>
            <input
              type="text"
              value={excerpt}
              onChange={(e) => {
                setExcerpt(e.target.value);
                setError(null);
              }}
              className={inputClass}
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Cover image (optional)</label>
            <div className="mt-1.5">
              {coverImageUrl ? (
                <div className="relative inline-block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverImageUrl}
                    alt="Cover preview"
                    className="h-32 w-auto max-w-full rounded-lg object-cover border border-gray-200"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveCoverImage}
                    aria-label="Remove cover image"
                    title="Remove cover image"
                    className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-gray-900 text-white hover:bg-gray-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <label className="flex h-24 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 text-sm text-gray-500 hover:border-indigo-400 hover:text-indigo-600">
                  {isUploadingCover ? (
                    "Uploading..."
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      Click to upload an image
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/gif,image/webp"
                    onChange={handleCoverImageChange}
                    disabled={isUploadingCover}
                    className="hidden"
                  />
                </label>
              )}
            </div>
            {coverImageError && (
              <p className="mt-1.5 text-xs text-red-500">{coverImageError}</p>
            )}
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Content</label>
            <textarea
              rows={10}
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                setError(null);
              }}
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
            disabled={isSubmitting || isUploadingCover}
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
        <ul className="mt-3 space-y-2 text-sm text-indigo-900/80 list-disc list-inside">
          <li>Unchecking Published hides the post from voters right away.</li>
          <li>Deleting a post can&apos;t be undone.</li>
          <li>The excerpt is optional — it&apos;s what shows in the posts list.</li>
          <li>Keep titles short and clear — they show as-is on the public blog.</li>
          <li>Replacing the cover image removes the old one from the post.</li>
        </ul>
      </div>
      </div>
    </div>
  );
}
