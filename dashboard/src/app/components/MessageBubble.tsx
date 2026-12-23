import { Message } from "../lib/types";

export default function MessageBubble({
  message,
  isMine,
}: {
  message: Message;
  isMine: boolean;
}) {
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
            className={`max-h-64 w-full rounded-lg object-cover ${message.body ? "mb-2" : ""}`}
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
    </div>
  );
}
