import { MentionableUser } from "../lib/types";

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

interface MentionDropdownProps {
  suggestions: MentionableUser[];
  activeIndex: number;
  onSelect: (user: MentionableUser) => void;
  position?: "above" | "below";
}

export default function MentionDropdown({
  suggestions,
  activeIndex,
  onSelect,
  position = "below",
}: MentionDropdownProps) {
  if (suggestions.length === 0) return null;

  return (
    <div
      className={`absolute left-0 z-20 w-64 max-w-[90vw] rounded-lg border border-gray-200 bg-white py-1 shadow-lg ${
        position === "above" ? "bottom-full mb-1" : "top-full mt-1"
      }`}
    >
      {suggestions.map((u, i) => (
        <button
          type="button"
          key={u.id}
          onMouseDown={(e) => {
            e.preventDefault();
            onSelect(u);
          }}
          className={`flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm ${
            i === activeIndex
              ? "bg-indigo-50 text-indigo-700"
              : "text-gray-700 hover:bg-gray-50"
          }`}
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-semibold text-indigo-700">
            {initials(u.name)}
          </span>
          <span className="min-w-0">
            <span className="block truncate font-medium">{u.name}</span>
            <span className="block truncate text-[11px] text-gray-400">
              {u.role === "SCHOOL_ADMIN" ? "Admin" : "Voter"}
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}
