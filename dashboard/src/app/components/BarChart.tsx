interface BarDatum {
  label: string;
  value: number;
}

export default function BarChart({
  data,
  height = 220,
}: {
  data: BarDatum[];
  height?: number;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <div
      className="grid gap-4 items-end"
      style={{
        height,
        gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))`,
      }}
    >
      {data.map((d) => {
        const barHeight = Math.max(4, Math.round((d.value / max) * (height - 40)));
        return (
          <div key={d.label} className="flex flex-col items-center justify-end h-full">
            <span className="text-xs font-semibold text-gray-700 tabular-nums mb-1">
              {d.value}
            </span>
            <div
              className="w-full max-w-[3.5rem] rounded-t-md bg-gradient-to-t from-indigo-600 to-indigo-400 transition-all duration-300"
              style={{ height: barHeight }}
            />
            <span className="mt-2 text-xs text-gray-500 text-center truncate max-w-[5.5rem]">
              {d.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
