import { ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";

export default function SortableTh({
  label,
  active,
  direction,
  onClick,
  className = "",
}: {
  label: string;
  active: boolean;
  direction: "asc" | "desc";
  onClick: () => void;
  className?: string;
}) {
  return (
    <th scope="col" className={`px-5 py-3 text-left ${className}`}>
      <button
        onClick={onClick}
        className={`flex items-center gap-1 text-xs font-semibold uppercase tracking-wider transition-colors ${
          active ? "text-indigo-600" : "text-gray-500 hover:text-gray-700"
        }`}
      >
        {label}
        {active ? (
          direction === "asc" ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )
        ) : (
          <ChevronsUpDown className="h-3.5 w-3.5 text-gray-300" />
        )}
      </button>
    </th>
  );
}
