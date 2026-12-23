"use client";

import { useState } from "react";

interface PieItem {
  label: string;
  value: number;
  colorClass: string;
}

const COLOR_HEX: Record<string, string> = {
  "bg-gray-400": "#9ca3af",
  "bg-indigo-500": "#6366f1",
  "bg-amber-500": "#f59e0b",
  "bg-green-500": "#22c55e",
  "bg-red-500": "#ef4444",
};

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y} Z`;
}

export default function PieChart({ items }: { items: PieItem[] }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const total = Math.max(1, items.reduce((sum, item) => sum + item.value, 0));
  const hasData = items.some((item) => item.value > 0);

  let cumulative = 0;
  const slices = items.map((item, index) => {
    const pct = item.value / total;
    const startAngle = cumulative * 360;
    cumulative += pct;
    const endAngle = cumulative * 360;
    return { ...item, pct, startAngle, endAngle, index };
  });
  const fullSlice = hasData ? slices.find((s) => s.pct >= 0.9999) : undefined;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <svg
        viewBox="0 0 100 100"
        className="h-52 w-52 shrink-0"
        role="img"
        aria-label="Pie chart breakdown"
      >
        {!hasData && <circle cx="50" cy="50" r="48" fill="#f3f4f6" />}
        {hasData && fullSlice && (
          <circle cx="50" cy="50" r="48" fill={COLOR_HEX[fullSlice.colorClass] ?? "#9ca3af"} />
        )}
        {hasData &&
          !fullSlice &&
          slices.map(
            (slice) =>
              slice.value > 0 && (
                <path
                  key={slice.label}
                  d={arcPath(50, 50, 48, slice.startAngle, slice.endAngle)}
                  fill={COLOR_HEX[slice.colorClass] ?? "#9ca3af"}
                  stroke="white"
                  strokeWidth={1}
                  opacity={hovered === null || hovered === slice.index ? 1 : 0.45}
                  onMouseEnter={() => setHovered(slice.index)}
                  onMouseLeave={() => setHovered(null)}
                  style={{ transition: "opacity 0.15s ease" }}
                >
                  <title>{`${slice.label}: ${slice.value} (${Math.round(slice.pct * 100)}%)`}</title>
                </path>
              ),
          )}
      </svg>
      <div className="flex-1 w-full space-y-2">
        {items.map((item, index) => {
          const pct = Math.round((item.value / total) * 100);
          return (
            <div
              key={item.label}
              className="flex items-center justify-between rounded px-1 -mx-1 py-0.5 transition-colors"
              style={{ backgroundColor: hovered === index ? "#f9fafb" : undefined }}
              onMouseEnter={() => setHovered(index)}
              onMouseLeave={() => setHovered(null)}
            >
              <span className="flex items-center gap-2 text-base text-gray-700">
                <span className={`h-3 w-3 shrink-0 rounded-full ${item.colorClass}`} />
                {item.label}
              </span>
              <span className="tabular-nums text-lg font-semibold text-gray-700">
                {item.value} · {pct}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
