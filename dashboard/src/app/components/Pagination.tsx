import { DotsLoader } from "./Spinner";

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  className?: string;
  disabled?: boolean;
}

export default function Pagination({
  page,
  totalPages,
  onChange,
  className = "",
  disabled = false,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div
      className={`flex items-center justify-between gap-3 border-t border-gray-200 px-5 py-3 ${className}`}
    >
      <p className="flex items-center gap-2 text-xs text-gray-500 tabular-nums">
        Page {page} of {totalPages}
        {disabled && <DotsLoader className="scale-75" />}
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onChange(Math.max(1, page - 1))}
          disabled={disabled || page === 1}
          className="rounded-md px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent"
        >
          Previous
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            onClick={() => onChange(n)}
            disabled={disabled}
            className={`h-8 w-8 rounded-md text-sm font-medium transition-colors disabled:cursor-not-allowed ${
              n === page
                ? "bg-indigo-600 text-white disabled:opacity-70"
                : "text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent"
            }`}
          >
            {n}
          </button>
        ))}
        <button
          onClick={() => onChange(Math.min(totalPages, page + 1))}
          disabled={disabled || page === totalPages}
          className="rounded-md px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent"
        >
          Next
        </button>
      </div>
    </div>
  );
}
