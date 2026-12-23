"use client";

import { useEffect, useRef, useState } from "react";
import { apiFetch } from "../../lib/api";
import { Message } from "../../lib/types";
import { useAuth } from "../../context/AuthContext";
import PageLoader from "../../components/Spinner";
import MessageBubble from "../../components/MessageBubble";
import MessageComposer from "../../components/MessageComposer";

const POLL_MS = 8000;

export default function SchoolSupportThread() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  function load() {
    apiFetch<{ conversationId: number; messages: Message[] }>("/support/my-conversation")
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

  async function handleSend(payload: { body?: string; attachmentUrl?: string }) {
    const message = await apiFetch<Message>("/support/my-conversation", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setMessages((prev) => [...(prev ?? []), message]);
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-500">
        Message the VoteItUp team directly — billing questions, bugs, or help
        with your plan.
      </p>

      <div className="card-surface flex flex-col" style={{ height: "60vh" }}>
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages === null && <PageLoader label="Loading messages..." />}
          {error && <p className="text-center text-sm text-red-500">{error}</p>}

          {messages !== null && messages.length === 0 && (
            <p className="py-10 text-center text-sm text-gray-400">
              No messages yet — send a note to VoteItUp support below.
            </p>
          )}

          {messages?.map((m) => (
            <MessageBubble key={m.id} message={m} isMine={m.senderId === user?.id} />
          ))}
          <div ref={bottomRef} />
        </div>

        <MessageComposer onSend={handleSend} uploadUrl="/support/attachments" />
      </div>
    </div>
  );
}
