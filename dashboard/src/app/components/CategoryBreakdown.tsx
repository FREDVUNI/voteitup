interface BreakdownItem {
  label: string;
  value: number;
  colorClass: string;
}

export default function CategoryBreakdown({ items }: { items: BreakdownItem[] }) {
  const total = Math.max(1, items.reduce((sum, item) => sum + item.value, 0));

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const pct = Math.round((item.value / total) * 100);
        return (
          <div key={item.label}>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-gray-700">
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${item.colorClass}`} />
                {item.label}
              </span>
              <span className="tabular-nums text-gray-500">
                {item.value} · {pct}%
              </span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded bg-gray-100">
              <div
                className={`h-full ${item.colorClass}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
