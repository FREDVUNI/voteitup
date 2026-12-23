"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { apiFetch, ApiError } from "../../lib/api";
import { Message } from "../../lib/types";
import { useAuth } from "../../context/AuthContext";
import PageLoader from "../../components/Spinner";
import MessageBubble from "../../components/MessageBubble";

const POLL_MS = 8000;

export default function VoterThread() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [body, setBody] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  function load() {
    apiFetch<{ conversationId: number; messages: Message[] }>("/messages/my-conversation")
      .then((data) => setMessages(data.messages))
      .catch(() => setError("Could not load your messages."));
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, POLL_MS);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages?.length]);

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setIsSending(true);
    setError(null);
    try {
      const message = await apiFetch<Message>("/messages/my-conversation", {
        method: "POST",
        body: JSON.stringify({ body: body.trim() }),
      });
      setMessages((prev) => [...(prev ?? []), message]);
      setBody("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not send your message.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="w-full px-4 sm:px-6 md:px-8 space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
          Messages
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Contact Your School</h1>
        <p className="mt-1 text-sm text-gray-500">
          Send a message to your school&apos;s admin team — any admin can reply here.
        </p>
      </div>

      <div className="card-surface flex flex-col" style={{ height: "65vh" }}>
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages === null && <PageLoader label="Loading messages..." />}

          {messages !== null && messages.length === 0 && (
            <p className="py-10 text-center text-sm text-gray-400">
              No messages yet — send a note to your school admin below.
            </p>
          )}

          {messages?.map((m) => (
            <MessageBubble key={m.id} message={m} isMine={m.senderId === user?.id} />
          ))}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-gray-200 p-4">
          <input
            type="text"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={isSending || !body.trim()}
            aria-label="Send message"
            className="btn-gradient shrink-0 rounded-lg p-2.5 text-white disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
        {error && <p className="px-4 pb-3 text-xs text-red-500">{error}</p>}
      </div>
    </div>
  );
}
