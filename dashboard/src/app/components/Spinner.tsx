export function DotsLoader({ className = "" }: { className?: string }) {
  return (
    <span className={`dots-loader text-indigo-600 ${className}`} role="status" aria-label="Loading">
      <span />
      <span />
      <span />
    </span>
  );
}

export default function PageLoader({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-gray-500">
      <DotsLoader />
      <span className="text-sm">{label}</span>
    </div>
  );
}
