"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Info, Upload, X } from "lucide-react";
import { apiFetch, apiUpload, ApiError } from "../../../lib/api";
import { BlogPost } from "../../../lib/types";
import { useAuth } from "../../../context/AuthContext";

const inputClass =
  "mt-1.5 block w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500";
const labelClass = "block text-sm font-semibold text-gray-700";

export default function NewBlogPostPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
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
      const post = await apiFetch<BlogPost>("/blog", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          excerpt: excerpt.trim() || undefined,
          content: content.trim(),
          coverImageUrl: coverImageUrl.trim() || undefined,
          published,
        }),
      });
      router.replace(`/dashboard/blog/${post.slug}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full px-4 sm:px-6 md:px-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
          Blog
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">New Blog Post</h1>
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
              placeholder="Welcome to Student Council Elections 2026"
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
              placeholder="A short teaser shown in the posts list"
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
              placeholder="Write your post here..."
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
              Publish immediately
            </label>
          </div>
        </div>

        {error && <p className="mt-5 text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={isSubmitting || isUploadingCover}
          className="mt-6 btn-gradient disabled:opacity-60 text-white font-semibold rounded-lg px-4 py-2.5 text-sm transition-transform hover:-translate-y-0.5"
        >
          {isSubmitting ? "Saving..." : "Save Post"}
        </button>
      </form>

      <div className="bg-indigo-50 border border-indigo-100 p-6">
        <div className="flex items-center gap-2 text-indigo-900">
          <Info className="h-4 w-4" />
          <h3 className="text-sm font-semibold">Writing a post</h3>
        </div>
        <ul className="mt-3 space-y-2 text-sm text-indigo-900/80 list-disc list-inside">
          <li>The excerpt is optional — it&apos;s what shows in the posts list.</li>
          <li>A cover image makes a post stand out in the list — upload a JPG, PNG, GIF or WebP up to 5MB.</li>
          <li>Only published posts are visible to your voters.</li>
          <li>You can switch a post between draft and published any time.</li>
        </ul>
      </div>
      </div>
    </div>
  );
}
