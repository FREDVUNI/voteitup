"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Search } from "lucide-react";
import { apiFetch } from "../../lib/api";
import { SupportConversationSummary, Message } from "../../lib/types";
import { useAuth } from "../../context/AuthContext";
import PageLoader from "../../components/Spinner";
import MessageBubble from "../../components/MessageBubble";
import MessageComposer from "../../components/MessageComposer";

const POLL_MS = 10000;

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function SupportInbox() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<SupportConversationSummary[] | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [selectedSchool, setSelectedSchool] = useState<{
    id: number;
    name: string;
    slug: string;
  } | null>(null);
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const visibleConversations = useMemo(() => {
    if (!conversations) return [];
    const q = query.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) => c.school.name.toLowerCase().includes(q));
  }, [conversations, query]);

  function loadConversations() {
    apiFetch<SupportConversationSummary[]>("/support/conversations")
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

  function openConversation(c: SupportConversationSummary) {
    setSelectedId(c.id);
    setSelectedSchool(c.school);
    setMessages(null);
    setError(null);
    apiFetch<{ conversation: unknown; messages: Message[] }>(
      `/support/conversations/${c.id}`,
    )
      .then((data) => {
        setMessages(data.messages);
        setConversations((prev) =>
          prev?.map((cv) => (cv.id === c.id ? { ...cv, unreadCount: 0 } : cv)) ?? prev,
        );
      })
      .catch(() => setError("Could not load this conversation."));
  }

  async function handleSend(payload: { body?: string; attachmentUrl?: string }) {
    if (!selectedId) return;
    const message = await apiFetch<Message>(`/support/conversations/${selectedId}`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setMessages((prev) => [...(prev ?? []), message]);
    loadConversations();
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-500">
        Conversations with school admins across the platform.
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
                  placeholder="Search schools..."
                  className="w-full rounded-lg border border-gray-300 py-1.5 pl-8 pr-3 text-xs text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto">
            {conversations === null && <PageLoader label="Loading conversations..." />}

            {conversations !== null && conversations.length === 0 && (
              <p className="p-4 text-sm text-gray-400">
                No messages from school admins yet.
              </p>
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
                      {initials(c.school.name)}
                    </span>
                    <span className="truncate text-sm font-semibold text-gray-900">
                      {c.school.name}
                    </span>
                  </div>
                  {c.unreadCount > 0 && (
                    <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 px-1.5 text-[10px] font-semibold text-white">
                      {c.unreadCount}
                    </span>
                  )}
                </div>
                <p className="mt-1 truncate pl-[2.625rem] text-xs text-gray-500">
                  {c.lastMessage
                    ? c.lastMessage.body || (c.lastMessage.attachmentUrl ? "📷 Photo" : "")
                    : "No messages yet"}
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
                  title="Back to conversations"
                  className="text-gray-400 hover:text-gray-600 sm:hidden"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-gray-900">
                    {selectedSchool?.name}
                  </p>
                  <p className="truncate text-xs text-gray-500">{selectedSchool?.slug}</p>
                </div>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-5">
                {messages === null && <PageLoader label="Loading messages..." />}
                {messages?.map((m) => (
                  <MessageBubble key={m.id} message={m} isMine={m.senderId === user?.id} />
                ))}
                <div ref={bottomRef} />
              </div>

              <MessageComposer
                onSend={handleSend}
                placeholder="Type a reply..."
                uploadUrl="/support/attachments"
              />
            </>
          )}
        </div>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
