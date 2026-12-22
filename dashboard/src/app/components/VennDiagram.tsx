interface VennDiagramProps {
  labelA: string;
  labelB: string;
  onlyA: number;
  onlyB: number;
  both: number;
}

export default function VennDiagram({
  labelA,
  labelB,
  onlyA,
  onlyB,
  both,
}: VennDiagramProps) {
  const total = onlyA + onlyB + both;

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 320 200" className="w-full max-w-sm">
        <circle
          cx="130"
          cy="100"
          r="80"
          fill="rgb(79 70 229 / 0.35)"
          stroke="rgb(79 70 229)"
          strokeWidth="2"
        />
        <circle
          cx="190"
          cy="100"
          r="80"
          fill="rgb(168 85 247 / 0.35)"
          stroke="rgb(168 85 247)"
          strokeWidth="2"
        />
        <text x="85" y="100" textAnchor="middle" className="fill-indigo-900 text-[1.4rem] font-bold">
          {onlyA}
        </text>
        <text x="160" y="100" textAnchor="middle" className="fill-gray-900 text-[1.4rem] font-bold">
          {both}
        </text>
        <text x="235" y="100" textAnchor="middle" className="fill-purple-900 text-[1.4rem] font-bold">
          {onlyB}
        </text>
      </svg>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs">
        <span className="flex items-center gap-1.5 text-gray-600">
          <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
          Only &ldquo;{labelA}&rdquo;
        </span>
        <span className="flex items-center gap-1.5 text-gray-600">
          <span className="h-2.5 w-2.5 rounded-full bg-gray-700" />
          Voted in both
        </span>
        <span className="flex items-center gap-1.5 text-gray-600">
          <span className="h-2.5 w-2.5 rounded-full bg-purple-600" />
          Only &ldquo;{labelB}&rdquo;
        </span>
      </div>
      <p className="mt-2 text-xs text-gray-400">
        {total} voter{total === 1 ? "" : "s"} participated across these polls
      </p>
    </div>
  );
}
