import { Vote } from "lucide-react";

export default function BlogCoverPlaceholder({
  className = "",
  iconClassName = "h-7 w-7",
}: {
  className?: string;
  iconClassName?: string;
}) {
  return (
    <div className={`btn-gradient relative flex items-center justify-center overflow-hidden ${className}`}>
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.9) 1px, transparent 0)",
          backgroundSize: "16px 16px",
        }}
      />
      <div className="relative flex items-center justify-center rounded-full bg-white/15 p-3 backdrop-blur-sm">
        <Vote className={`text-white ${iconClassName}`} strokeWidth={1.6} />
      </div>
    </div>
  );
}
