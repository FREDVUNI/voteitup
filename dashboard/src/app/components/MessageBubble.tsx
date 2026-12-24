import { useState } from "react";
import { createPortal } from "react-dom";
import { Message } from "../lib/types";

export default function MessageBubble({
  message,
  isMine,
}: {
  message: Message;
  isMine: boolean;
}) {
  const [isZoomed, setIsZoomed] = useState(false);

  return (
    <div className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
          isMine
            ? "rounded-br-sm bg-indigo-600 text-white"
            : "rounded-bl-sm bg-gray-100 text-gray-800"
        }`}
      >
        {message.attachmentUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={message.attachmentUrl}
            alt="Attachment"
            onClick={() => setIsZoomed(true)}
            className={`max-h-64 w-full cursor-zoom-in rounded-lg object-cover transition hover:opacity-90 ${message.body ? "mb-2" : ""}`}
          />
        )}
        {message.body && <p className="whitespace-pre-wrap">{message.body}</p>}
        <p className={`mt-1 text-[10px] ${isMine ? "text-indigo-200" : "text-gray-400"}`}>
          {new Date(message.createdAt).toLocaleString([], {
            hour: "2-digit",
            minute: "2-digit",
            month: "short",
            day: "numeric",
          })}
        </p>
      </div>

      {isZoomed &&
        message.attachmentUrl &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/80 p-4"
            onClick={() => setIsZoomed(false)}
          >
            <button
              type="button"
              onClick={() => setIsZoomed(false)}
              aria-label="Close"
              title="Close"
              className="absolute right-4 top-4 rounded-md p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-6 w-6">
                <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
              </svg>
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={message.attachmentUrl}
              alt="Attachment (full size)"
              className="max-h-[90vh] max-w-full cursor-zoom-out rounded-lg object-contain shadow-2xl"
            />
          </div>,
          document.body,
        )}
    </div>
  );
}
