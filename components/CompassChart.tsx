"use client";

import { STYLE_META, STYLE_ORDER, StyleKey } from "@/lib/data/styleMeta";

const ANGLES: Record<StyleKey, number> = { V: -90, A: 0, R: 90, K: 180 };
const CX = 100;
const CY = 100;
const MAX_R = 76;

function pt(style: StyleKey, radiusFrac: number): [number, number] {
  const rad = (ANGLES[style] * Math.PI) / 180;
  return [CX + Math.cos(rad) * MAX_R * radiusFrac, CY + Math.sin(rad) * MAX_R * radiusFrac];
}

export default function CompassChart({
  counts,
  total,
}: {
  counts: Record<StyleKey, number>;
  total: number;
}) {
  const pct: Record<StyleKey, number> = {
    V: total ? counts.V / total : 0,
    A: total ? counts.A / total : 0,
    R: total ? counts.R / total : 0,
    K: total ? counts.K / total : 0,
  };

  const polyPoints = STYLE_ORDER.map((s) => pt(s, Math.max(pct[s], 0.06)))
    .map((p) => p.join(","))
    .join(" ");

  return (
    <svg width={190} height={190} viewBox="0 0 200 200">
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <polygon
          key={f}
          points={STYLE_ORDER.map((s) => pt(s, f).join(",")).join(" ")}
          fill="none"
          stroke="#DDD5C3"
          strokeWidth={1}
        />
      ))}
      {STYLE_ORDER.map((s) => {
        const [lx, ly] = pt(s, 1);
        const [tx, ty] = pt(s, 1.14);
        return (
          <g key={s}>
            <line x1={CX} y1={CY} x2={lx} y2={ly} stroke="#DDD5C3" strokeWidth={1} />
            <text
              x={tx}
              y={ty}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={12}
              fontWeight={700}
              fill={STYLE_META[s].hex}
              fontFamily="IBM Plex Sans Arabic"
            >
              {s}
            </text>
          </g>
        );
      })}
      <polygon
        points={polyPoints}
        fill="rgba(14,90,110,0.14)"
        stroke="#0E5A6E"
        strokeWidth={2}
      />
      {STYLE_ORDER.map((s) => {
        const [x, y] = pt(s, Math.max(pct[s], 0.06));
        return <circle key={s} cx={x} cy={y} r={4} fill={STYLE_META[s].hex} />;
      })}
      <circle cx={CX} cy={CY} r={3} fill="#0E5A6E" />
    </svg>
  );
}
