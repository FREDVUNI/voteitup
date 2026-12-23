"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Search, Send } from "lucide-react";
import { apiFetch, ApiError } from "../../lib/api";
import { ConversationSummary, Message } from "../../lib/types";
import { useAuth } from "../../context/AuthContext";
import PageLoader from "../../components/Spinner";
import MessageBubble from "../../components/MessageBubble";

const POLL_MS = 10000;

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function AdminInbox() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<ConversationSummary[] | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [selectedVoter, setSelectedVoter] = useState<{
    id: number;
    name: string;
    email: string;
  } | null>(null);
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [body, setBody] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const visibleConversations = useMemo(() => {
    if (!conversations) return [];
    const q = query.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (c) =>
        c.voter.name.toLowerCase().includes(q) ||
        c.voter.email.toLowerCase().includes(q),
    );
  }, [conversations, query]);

  function loadConversations() {
    apiFetch<ConversationSummary[]>("/messages/conversations")
      .then(setConversations)
      .catch(() => setError("Could not load conversations."));
  }

  useEffect(() => {
    loadConversations();
    const interval = setInterval(loadConversations, POLL_MS);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages?.length]);

  function openConversation(c: ConversationSummary) {
    setSelectedId(c.id);
    setSelectedVoter(c.voter);
    setMessages(null);
    setError(null);
    apiFetch<{ conversation: unknown; messages: Message[] }>(
      `/messages/conversations/${c.id}`,
    )
      .then((data) => {
        setMessages(data.messages);
        setConversations((prev) =>
          prev?.map((cv) => (cv.id === c.id ? { ...cv, unreadCount: 0 } : cv)) ?? prev,
        );
      })
      .catch(() => setError("Could not load this conversation."));
  }

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    if (!body.trim() || !selectedId) return;
    setIsSending(true);
    setError(null);
    try {
      const message = await apiFetch<Message>(`/messages/conversations/${selectedId}`, {
        method: "POST",
        body: JSON.stringify({ body: body.trim() }),
      });
      setMessages((prev) => [...(prev ?? []), message]);
      setBody("");
      loadConversations();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not send your reply.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-500">
        Conversations with voters at your school.
      </p>

      <div className="card-surface flex overflow-hidden" style={{ height: "65vh" }}>
        <div
          className={`flex w-full shrink-0 flex-col border-r border-gray-200 sm:flex sm:w-80 ${
            selectedId ? "hidden" : "flex"
          }`}
        >
          <div className="shrink-0 border-b border-gray-200 px-4 py-3">
            <h2 className="text-sm font-semibold text-gray-900">Conversations</h2>
            {conversations !== null && conversations.length > 0 && (
              <div className="relative mt-2">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search voters..."
                  className="w-full rounded-lg border border-gray-300 py-1.5 pl-8 pr-3 text-xs text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto">
            {conversations === null && <PageLoader label="Loading conversations..." />}

            {conversations !== null && conversations.length === 0 && (
              <p className="p-4 text-sm text-gray-400">No messages from voters yet.</p>
            )}

            {conversations !== null &&
              conversations.length > 0 &&
              visibleConversations.length === 0 && (
                <p className="p-4 text-sm text-gray-400">
                  Nothing matches &ldquo;{query}&rdquo;.
                </p>
              )}

            {visibleConversations.map((c) => (
              <button
                key={c.id}
                onClick={() => openConversation(c)}
                className={`block w-full border-b border-gray-100 px-4 py-3 text-left transition-colors hover:bg-gray-50 ${
                  selectedId === c.id ? "bg-indigo-50/60" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                      {initials(c.voter.name)}
                    </span>
                    <span className="truncate text-sm font-semibold text-gray-900">
                      {c.voter.name}
                    </span>
                  </div>
                  {c.unreadCount > 0 && (
                    <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 px-1.5 text-[10px] font-semibold text-white">
                      {c.unreadCount}
                    </span>
                  )}
                </div>
                <p className="mt-1 truncate pl-[2.625rem] text-xs text-gray-500">
                  {c.lastMessage ? c.lastMessage.body : "No messages yet"}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className={`flex min-w-0 flex-1 flex-col ${selectedId ? "flex" : "hidden sm:flex"}`}>
          {!selectedId ? (
            <div className="flex flex-1 items-center justify-center text-sm text-gray-400">
              Select a conversation to view messages
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 border-b border-gray-200 px-4 py-3">
                <button
                  onClick={() => setSelectedId(null)}
                  aria-label="Back to conversations"
                  className="text-gray-400 hover:text-gray-600 sm:hidden"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-gray-900">
                    {selectedVoter?.name}
                  </p>
                  <p className="truncate text-xs text-gray-500">{selectedVoter?.email}</p>
                </div>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-5">
                {messages === null && <PageLoader label="Loading messages..." />}
                {messages?.map((m) => (
                  <MessageBubble key={m.id} message={m} isMine={m.senderId === user?.id} />
                ))}
                <div ref={bottomRef} />
              </div>

              <form
                onSubmit={handleSend}
                className="flex items-center gap-2 border-t border-gray-200 p-4"
              >
                <input
                  type="text"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Type a reply..."
                  className="flex-1 rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  disabled={isSending || !body.trim()}
                  aria-label="Send reply"
                  className="btn-gradient shrink-0 rounded-lg p-2.5 text-white disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
