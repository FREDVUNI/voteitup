interface LineDatum {
  label: string;
  value: number;
}

export default function LineChart({
  data,
  height = 180,
}: {
  data: LineDatum[];
  height?: number;
}) {
  const width = 600;
  const padding = 28;
  const max = Math.max(1, ...data.map((d) => d.value));
  const innerW = width - padding * 2;
  const innerH = height - padding * 2;

  const points = data.map((d, i) => {
    const x = padding + (data.length === 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
    const y = padding + innerH - (d.value / max) * innerH;
    return { x, y, ...d };
  });

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${padding + innerH} L ${points[0].x} ${padding + innerH} Z`;

  const labelStep = Math.max(1, Math.ceil(points.length / 7));

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ height }}>
        <defs>
          <linearGradient id="lineFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgb(79 70 229)" stopOpacity="0.25" />
            <stop offset="100%" stopColor="rgb(79 70 229)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75, 1].map((f) => (
          <line
            key={f}
            x1={padding}
            x2={width - padding}
            y1={padding + innerH * (1 - f)}
            y2={padding + innerH * (1 - f)}
            stroke="rgb(229 231 235)"
            strokeWidth="1"
          />
        ))}

        <path d={areaPath} fill="url(#lineFill)" />
        <path d={linePath} fill="none" stroke="rgb(79 70 229)" strokeWidth="2.5" />

        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3" fill="rgb(79 70 229)" />
        ))}

        {points.map((p, i) =>
          i % labelStep === 0 || i === points.length - 1 ? (
            <text
              key={`label-${i}`}
              x={p.x}
              y={height - 6}
              textAnchor="middle"
              className="fill-gray-400"
              style={{ fontSize: 10 }}
            >
              {p.label}
            </text>
          ) : null,
        )}
      </svg>
    </div>
  );
}
