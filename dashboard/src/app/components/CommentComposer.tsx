"use client";

import { ChangeEvent, FormEvent, useRef, useState } from "react";
import { Image as ImageIcon, X } from "lucide-react";
import { apiUpload, ApiError } from "../lib/api";
import { useMentionAutocomplete } from "../lib/useMentionAutocomplete";
import { useMentionableUsers } from "../lib/useMentionableUsers";
import EmojiPicker from "./EmojiPicker";
import MentionDropdown from "./MentionDropdown";

interface CommentComposerProps {
  avatarInitials: string;
  onSend: (payload: { content?: string; attachmentUrl?: string }) => Promise<unknown>;
  placeholder?: string;
}

export default function CommentComposer({
  avatarInitials,
  onSend,
  placeholder = "Write a comment...",
}: CommentComposerProps) {
  const [content, setContent] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const mentionUsers = useMentionableUsers();
  const mention = useMentionAutocomplete(content, setContent, mentionUsers);

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);
    setIsUploading(true);
    try {
      const { url } = await apiUpload<{ url: string }>("/blog/comment-attachments", file);
      setAttachmentUrl(url);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't upload that image");
    } finally {
      setIsUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!content.trim() && !attachmentUrl) return;

    setIsPosting(true);
    setError(null);
    try {
      await onSend({
        content: content.trim() || undefined,
        attachmentUrl: attachmentUrl ?? undefined,
      });
      setContent("");
      setAttachmentUrl(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not post your comment.");
    } finally {
      setIsPosting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
        {avatarInitials}
      </span>
      <div className="flex-1 min-w-0">
        {attachmentUrl && (
          <div className="relative mb-2 inline-block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={attachmentUrl}
              alt="Attachment preview"
              className="h-20 w-20 rounded-lg border border-gray-200 object-cover"
            />
            <button
              type="button"
              onClick={() => setAttachmentUrl(null)}
              aria-label="Remove attachment"
              title="Remove attachment"
              className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-gray-900 text-white hover:bg-gray-700"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
        <div className="relative">
          <textarea
            ref={textareaRef}
            rows={2}
            value={content}
            onChange={mention.handleChange}
            onClick={mention.handleClick}
            onKeyDown={(e) => mention.handleKeyDown(e, textareaRef.current)}
            placeholder={isUploading ? "Uploading image..." : placeholder}
            className="block w-full resize-none rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          {mention.isOpen && (
            <MentionDropdown
              suggestions={mention.suggestions}
              activeIndex={mention.activeIndex}
              onSelect={(user) => mention.select(user, textareaRef.current)}
              position="below"
            />
          )}
        </div>
        <div className="mt-2 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/gif,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              aria-label="Attach image"
              title="Attach image"
              className="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 disabled:opacity-50"
            >
              <ImageIcon className="h-4 w-4" />
            </button>
            <EmojiPicker onSelect={(emoji) => setContent((prev) => prev + emoji)} />
          </div>
          <div className="flex items-center gap-3">
            {error && <p className="text-xs text-red-500">{error}</p>}
            <button
              type="submit"
              disabled={isPosting || isUploading || (!content.trim() && !attachmentUrl)}
              className="btn-gradient shrink-0 rounded-lg px-4 py-2 text-xs font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:opacity-50"
            >
              {isPosting ? "Posting..." : "Post Comment"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
