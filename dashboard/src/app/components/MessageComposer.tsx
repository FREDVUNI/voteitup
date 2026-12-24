"use client";

import { ChangeEvent, FormEvent, useRef, useState } from "react";
import { Image as ImageIcon, Send, X } from "lucide-react";
import { apiUpload, ApiError } from "../lib/api";
import { useMentionAutocomplete } from "../lib/useMentionAutocomplete";
import { useMentionableUsers } from "../lib/useMentionableUsers";
import EmojiPicker from "./EmojiPicker";
import MentionDropdown from "./MentionDropdown";

interface MessageComposerProps {
  onSend: (payload: { body?: string; attachmentUrl?: string }) => Promise<unknown>;
  placeholder?: string;
  uploadUrl?: string;
}

export default function MessageComposer({
  onSend,
  placeholder = "Type a message...",
  uploadUrl = "/messages/attachments",
}: MessageComposerProps) {
  const [body, setBody] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textInputRef = useRef<HTMLInputElement>(null);
  const mentionUsers = useMentionableUsers();
  const mention = useMentionAutocomplete(body, setBody, mentionUsers);

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);
    setIsUploading(true);
    try {
      const { url } = await apiUpload<{ url: string }>(uploadUrl, file);
      setAttachmentUrl(url);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't upload that image");
    } finally {
      setIsUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!body.trim() && !attachmentUrl) return;

    setIsSending(true);
    setError(null);
    try {
      await onSend({ body: body.trim() || undefined, attachmentUrl: attachmentUrl ?? undefined });
      setBody("");
      setAttachmentUrl(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not send your message.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="border-t border-gray-200">
      {attachmentUrl && (
        <div className="px-4 pt-3">
          <div className="relative inline-block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={attachmentUrl}
              alt="Attachment preview"
              className="h-16 w-16 rounded-lg border border-gray-200 object-cover"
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
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex items-center gap-2 p-4">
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
          className="shrink-0 rounded-lg p-2.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 disabled:opacity-50"
        >
          <ImageIcon className="h-4 w-4" />
        </button>
        <div className="relative flex-1">
          <input
            ref={textInputRef}
            type="text"
            value={body}
            onChange={mention.handleChange}
            onClick={mention.handleClick}
            onKeyDown={(e) => mention.handleKeyDown(e, textInputRef.current)}
            placeholder={isUploading ? "Uploading image..." : placeholder}
            className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          {mention.isOpen && (
            <MentionDropdown
              suggestions={mention.suggestions}
              activeIndex={mention.activeIndex}
              onSelect={(user) => mention.select(user, textInputRef.current)}
              position="above"
            />
          )}
        </div>
        <EmojiPicker align="right" onSelect={(emoji) => setBody((prev) => prev + emoji)} />
        <button
          type="submit"
          disabled={isSending || isUploading || (!body.trim() && !attachmentUrl)}
          aria-label="Send message"
          title="Send message"
          className="btn-gradient shrink-0 rounded-lg p-2.5 text-white disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
      {error && <p className="px-4 pb-3 text-xs text-red-500">{error}</p>}
    </div>
  );
}
