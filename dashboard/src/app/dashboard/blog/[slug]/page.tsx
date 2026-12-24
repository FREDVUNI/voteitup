"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Trash2 } from "lucide-react";
import { apiFetch, ApiError } from "../../../lib/api";
import { BlogPost, Comment } from "../../../lib/types";
import { useAuth } from "../../../context/AuthContext";
import PageLoader from "../../../components/Spinner";
import CommentComposer from "../../../components/CommentComposer";
import EmojiPicker from "../../../components/EmojiPicker";

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const isAdmin = user?.role === "SCHOOL_ADMIN";
  const [post, setPost] = useState<BlogPost | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [comments, setComments] = useState<Comment[] | null>(null);
  const [commentError, setCommentError] = useState<string | null>(null);
  const [deletingCommentId, setDeletingCommentId] = useState<number | null>(null);

  useEffect(() => {
    apiFetch<BlogPost>(`/blog/slug/${slug}`)
      .then((loadedPost) => {
        setPost(loadedPost);
        return apiFetch<Comment[]>(`/blog/${loadedPost.id}/comments`);
      })
      .then(setComments)
      .catch(() => {
        setError((prev) => prev ?? "Could not load this post.");
        setComments((prev) => prev ?? []);
      });
  }, [slug]);

  async function handleSendComment(payload: { content?: string; attachmentUrl?: string }) {
    if (!post) return;
    setCommentError(null);
    try {
      const comment = await apiFetch<Comment>(`/blog/${post.id}/comments`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setComments((prev) => [...(prev ?? []), comment]);
    } catch (err) {
      setCommentError(
        err instanceof ApiError ? err.message : "Could not post your comment.",
      );
      throw err;
    }
  }

  async function handleDeleteComment(commentId: number) {
    if (!window.confirm("Delete this comment?") || !post) return;
    setDeletingCommentId(commentId);
    try {
      await apiFetch(`/blog/${post.id}/comments/${commentId}`, { method: "DELETE" });
      setComments((prev) => prev?.filter((c) => c.id !== commentId) ?? prev);
    } catch (err) {
      setCommentError(
        err instanceof ApiError ? err.message : "Could not delete that comment.",
      );
    } finally {
      setDeletingCommentId(null);
    }
  }

  async function handleToggleReaction(commentId: number, emoji: string) {
    if (!post) return;
    try {
      const reactions = await apiFetch<Comment["reactions"]>(
        `/blog/${post.id}/comments/${commentId}/reactions`,
        { method: "POST", body: JSON.stringify({ emoji }) },
      );
      setComments(
        (prev) =>
          prev?.map((c) => (c.id === commentId ? { ...c, reactions } : c)) ?? prev,
      );
    } catch {
      setCommentError("Could not update that reaction.");
    }
  }

  if (error) {
    return <p className="max-w-3xl mx-auto px-4 text-red-600">{error}</p>;
  }
  if (!post) {
    return <PageLoader label="Loading post..." />;
  }

  return (
    <div className="w-full px-4 sm:px-6 md:px-8">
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
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-semibold text-gray-900 line-clamp-2 break-words">
                {post.title}
              </h1>
              <p className="text-sm text-gray-400 mt-1">
                {post.author?.name ?? "Unknown"} ·{" "}
                {new Date(post.createdAt).toLocaleDateString()}
                {!post.published && " · Draft"}
              </p>
            </div>
            {isAdmin && (
              <Link
                href={`/dashboard/blog/${post.slug}/edit`}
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

      <div className="mt-6 card-surface p-6">
        <h2 className="text-base font-bold text-gray-900 mb-5">
          Comments{comments ? ` (${comments.length})` : ""}
        </h2>

        <CommentComposer
          avatarInitials={initials(user?.name ?? "?")}
          onSend={handleSendComment}
        />
        {commentError && <p className="mt-2 text-xs text-red-500">{commentError}</p>}

        <div className="mt-6 space-y-5 border-t border-gray-100 pt-5">
          {comments === null && (
            <p className="text-sm text-gray-400">Loading comments...</p>
          )}
          {comments !== null && comments.length === 0 && (
            <p className="py-4 text-center text-sm text-gray-400">
              No comments yet — be the first to comment.
            </p>
          )}
          {comments?.map((comment) => {
            const canDelete = isAdmin || comment.authorId === user?.id;
            return (
              <div key={comment.id} className="group flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                  {initials(comment.author.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-gray-900">
                      {comment.author.name}
                    </span>
                    {comment.author.role === "SCHOOL_ADMIN" && (
                      <span className="inline-flex items-center rounded-full bg-gray-900 px-2 py-0.5 text-[10px] font-medium text-white">
                        Admin
                      </span>
                    )}
                    <span className="text-xs text-gray-400">
                      {new Date(comment.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  {comment.content && (
                    <p className="mt-0.5 whitespace-pre-wrap text-sm text-gray-700">
                      {comment.content}
                    </p>
                  )}
                  {comment.attachmentUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={comment.attachmentUrl}
                      alt="Comment attachment"
                      className="mt-2 max-h-56 rounded-lg border border-gray-200 object-cover"
                    />
                  )}

                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {comment.reactions.map((reaction) => (
                      <button
                        key={reaction.emoji}
                        onClick={() => handleToggleReaction(comment.id, reaction.emoji)}
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs transition-colors ${
                          reaction.reactedByMe
                            ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                            : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                        }`}
                      >
                        <span>{reaction.emoji}</span>
                        <span className="tabular-nums">{reaction.count}</span>
                      </button>
                    ))}
                    <EmojiPicker
                      onSelect={(emoji) => handleToggleReaction(comment.id, emoji)}
                    />
                  </div>
                </div>
                {canDelete && (
                  <button
                    onClick={() => handleDeleteComment(comment.id)}
                    disabled={deletingCommentId === comment.id}
                    aria-label="Delete comment"
                    title="Delete comment"
                    className="shrink-0 rounded-md p-1.5 text-gray-300 opacity-0 transition-opacity hover:bg-red-50 hover:text-red-600 disabled:opacity-50 group-hover:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
