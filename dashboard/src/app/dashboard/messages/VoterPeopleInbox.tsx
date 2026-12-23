"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Search, Send, UserPlus, X } from "lucide-react";
import { apiFetch, ApiError } from "../../lib/api";
import { DirectConversationSummary, DirectoryPeer, Message } from "../../lib/types";
import { useAuth } from "../../context/AuthContext";
import PageLoader from "../../components/Spinner";
import MessageBubble from "../../components/MessageBubble";

const POLL_MS = 8000;

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function VoterPeopleInbox() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<DirectConversationSummary[] | null>(null);
  const [directory, setDirectory] = useState<DirectoryPeer[] | null>(null);
  const [mode, setMode] = useState<"conversations" | "directory">("conversations");
  const [query, setQuery] = useState("");
  const [selectedPeer, setSelectedPeer] = useState<DirectoryPeer | null>(null);
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [body, setBody] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  function loadConversations() {
    apiFetch<DirectConversationSummary[]>("/messages/direct")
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

  const visibleConversations = useMemo(() => {
    if (!conversations) return [];
    const q = query.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (c) =>
        c.peer.name.toLowerCase().includes(q) ||
        c.peer.email.toLowerCase().includes(q),
    );
  }, [conversations, query]);

  const visibleDirectory = useMemo(() => {
    if (!directory) return [];
    const q = query.trim().toLowerCase();
    if (!q) return directory;
    return directory.filter(
      (p) =>
        p.name.toLowerCase().includes(q) || p.email.toLowerCase().includes(q),
    );
  }, [directory, query]);

  function openCompose() {
    setMode("directory");
    setQuery("");
    if (directory === null) {
      apiFetch<DirectoryPeer[]>("/messages/directory")
        .then(setDirectory)
        .catch(() => setError("Could not load other voters."));
    }
  }

  function closeCompose() {
    setMode("conversations");
    setQuery("");
  }

  function openPeer(peer: DirectoryPeer) {
    setSelectedPeer(peer);
    setMessages(null);
    setError(null);
    setMode("conversations");
    apiFetch<{ conversationId: number; peer: DirectoryPeer; messages: Message[] }>(
      `/messages/direct/${peer.id}`,
    )
      .then((data) => {
        setMessages(data.messages);
        setConversations((prev) =>
          prev?.map((c) => (c.peer.id === peer.id ? { ...c, unreadCount: 0 } : c)) ?? prev,
        );
      })
      .catch(() => setError("Could not load this conversation."));
  }

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    if (!body.trim() || !selectedPeer) return;
    setIsSending(true);
    setError(null);
    try {
      const message = await apiFetch<Message>(`/messages/direct/${selectedPeer.id}`, {
        method: "POST",
        body: JSON.stringify({ body: body.trim() }),
      });
      setMessages((prev) => [...(prev ?? []), message]);
      setBody("");
      loadConversations();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not send your message.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-500">
        Message other voters at your school directly.
      </p>

      <div className="card-surface flex overflow-hidden" style={{ height: "65vh" }}>
        <div
          className={`flex w-full shrink-0 flex-col border-r border-gray-200 sm:flex sm:w-80 ${
            selectedPeer ? "hidden" : "flex"
          }`}
        >
          <div className="shrink-0 border-b border-gray-200 px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-gray-900">
                {mode === "directory" ? "Find a voter" : "Conversations"}
              </h2>
              {mode === "directory" ? (
                <button
                  onClick={closeCompose}
                  aria-label="Cancel"
                  className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={openCompose}
                  aria-label="New message"
                  title="New message"
                  className="rounded-md p-1 text-indigo-600 hover:bg-indigo-50"
                >
                  <UserPlus className="h-4 w-4" />
                </button>
              )}
            </div>
            <div className="relative mt-2">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={mode === "directory" ? "Search by name..." : "Search conversations..."}
                className="w-full rounded-lg border border-gray-300 py-1.5 pl-8 pr-3 text-xs text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {mode === "directory" ? (
              <>
                {directory === null && <PageLoader label="Loading voters..." />}
                {directory !== null && directory.length === 0 && (
                  <p className="p-4 text-sm text-gray-400">
                    No other voters at your school yet.
                  </p>
                )}
                {directory !== null &&
                  directory.length > 0 &&
                  visibleDirectory.length === 0 && (
                    <p className="p-4 text-sm text-gray-400">
                      Nothing matches &ldquo;{query}&rdquo;.
                    </p>
                  )}
                {visibleDirectory.map((peer) => (
                  <button
                    key={peer.id}
                    onClick={() => openPeer(peer)}
                    className="flex w-full items-center gap-2.5 border-b border-gray-100 px-4 py-3 text-left transition-colors hover:bg-gray-50"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                      {initials(peer.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-900">
                        {peer.name}
                      </p>
                      <p className="truncate text-xs text-gray-500">{peer.email}</p>
                    </div>
                  </button>
                ))}
              </>
            ) : (
              <>
                {conversations === null && <PageLoader label="Loading conversations..." />}
                {conversations !== null && conversations.length === 0 && (
                  <p className="p-4 text-sm text-gray-400">
                    No conversations yet — tap{" "}
                    <UserPlus className="inline h-3.5 w-3.5 align-text-bottom" /> to message a
                    voter.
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
                    onClick={() => openPeer(c.peer)}
                    className={`block w-full border-b border-gray-100 px-4 py-3 text-left transition-colors hover:bg-gray-50 ${
                      selectedPeer?.id === c.peer.id ? "bg-indigo-50/60" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                          {initials(c.peer.name)}
                        </span>
                        <span className="truncate text-sm font-semibold text-gray-900">
                          {c.peer.name}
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
              </>
            )}
          </div>
        </div>

        <div className={`flex min-w-0 flex-1 flex-col ${selectedPeer ? "flex" : "hidden sm:flex"}`}>
          {!selectedPeer ? (
            <div className="flex flex-1 items-center justify-center text-sm text-gray-400">
              Select a conversation, or message a new voter
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 border-b border-gray-200 px-4 py-3">
                <button
                  onClick={() => setSelectedPeer(null)}
                  aria-label="Back to conversations"
                  className="text-gray-400 hover:text-gray-600 sm:hidden"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-gray-900">
                    {selectedPeer.name}
                  </p>
                  <p className="truncate text-xs text-gray-500">{selectedPeer.email}</p>
                </div>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-5">
                {messages === null && <PageLoader label="Loading messages..." />}
                {messages !== null && messages.length === 0 && (
                  <p className="py-10 text-center text-sm text-gray-400">
                    No messages yet — say hello to {selectedPeer.name.split(" ")[0]}.
                  </p>
                )}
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
            </>
          )}
        </div>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
