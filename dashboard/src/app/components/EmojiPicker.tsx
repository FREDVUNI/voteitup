"use client";

import { useEffect, useRef, useState } from "react";
import { Smile } from "lucide-react";

const EMOJIS = [
  "😀", "😂", "😊", "😍", "🥳", "😎", "🤔", "😅",
  "😭", "😡", "👍", "👎", "🙌", "👏", "🙏", "💪",
  "❤️", "🔥", "🎉", "✨", "⭐", "✅", "❌", "💯",
  "🗳️", "🏆", "📣", "👀", "🤝", "😢", "😮", "🙃",
];

export default function EmojiPicker({
  onSelect,
  align = "left",
}: {
  onSelect: (emoji: string) => void;
  align?: "left" | "right";
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label="Add emoji"
        title="Add emoji"
        className={`shrink-0 rounded-lg p-2.5 transition-colors ${
          isOpen ? "bg-gray-100 text-gray-700" : "text-gray-400 hover:bg-gray-100 hover:text-gray-600"
        }`}
      >
        <Smile className="h-4 w-4" />
      </button>

      {isOpen && (
        <div
          className={`absolute bottom-full z-10 mb-2 w-64 card-surface bg-white p-2 ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          <div className="grid grid-cols-8 gap-0.5">
            {EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => {
                  onSelect(emoji);
                  setIsOpen(false);
                }}
                className="flex h-7 w-7 items-center justify-center rounded-md text-lg hover:bg-gray-100"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
