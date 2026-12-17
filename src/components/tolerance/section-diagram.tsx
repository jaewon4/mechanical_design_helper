"use client";

import { dStr, mmDev, TYPE_COLOR, TYPE_NAME, type Dev, type Fit } from "@/lib/tolerance";
import { useSvgId } from "@/components/drawing/svg";

/** 조립 단면도: 하우징(구멍) + 축, 공차 크기는 과장해서 표시 */
export function SectionDiagram({ d, h, s, f, hz, sz }: { d: number; h: Dev; s: Dev; f: Fit; hz: string; sz: string }) {
  const hatch = useSvgId("hatch2"), arr = useSvgId("arr2");
  const W = 600, H = 380, cy = 190, R = 70;
  const maxAbs = Math.max(1, Math.abs(h.up), Math.abs(h.lo), Math.abs(s.up), Math.abs(s.lo));
  const k = 34 / maxAbs;                         // μm → px (과장)
  const r = (v: number) => R + v * k;            // 반경(px)
  const rh = r((h.up + h.lo) / 2), rs = r((s.up + s.lo) / 2);
  const hx1 = 140, hx2 = 380;                    // 하우징 폭
  const band = ({ x1, x2, v1, v2, col }: { x1: number; x2: number; v1: number; v2: number; col: string }) => (
    <>
      <rect x={x1} y={cy - r(v1)} width={x2 - x1} height={Math.max((v1 - v2) * k, 1)} fill={col} opacity={0.35} />
      <rect x={x1} y={cy + r(v2)} width={x2 - x1} height={Math.max((v1 - v2) * k, 1)} fill={col} opacity={0.35} />
    </>
  );
  const dx = 470, sxl = 80;
  const msg = { clear: "축과 구멍 사이에 항상 틈새가 있음", trans: "치수에 따라 틈새 또는 죔새 발생", inter: "항상 죔새 (붉은 영역 = 겹침)" }[f.type];
  const hole = { fill: "var(--hole)" }, shaft = { fill: "var(--shaft)" };

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="조립 단면도" className="drawing">
      <defs>
        <pattern id={hatch} width={9} height={9} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={9} height={9} fill="var(--metal)" />
          <line x1={0} y1={0} x2={0} y2={9} stroke="var(--metal-dark)" strokeWidth={1.5} />
        </pattern>
        <marker id={arr} viewBox="0 0 10 10" refX={5} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="var(--foreground)" />
        </marker>
      </defs>
      {/* 하우징 (구멍 뚫린 블록) */}
      <rect x={hx1} y={30} width={hx2 - hx1} height={cy - rh - 30} fill={`url(#${hatch})`} stroke="var(--hole)" strokeWidth={2} />
      <rect x={hx1} y={cy + rh} width={hx2 - hx1} height={H - 30 - (cy + rh)} fill={`url(#${hatch})`} stroke="var(--hole)" strokeWidth={2} />
      {/* 축 */}
      <rect x={50} y={cy - rs} width={390} height={2 * rs} rx={4} fill="var(--shaft-soft)" stroke="var(--shaft)" strokeWidth={2} />
      {/* 억지 영역 */}
      {rs > rh && (
        <>
          <rect x={hx1} y={cy - rs} width={hx2 - hx1} height={rs - rh} fill="var(--inter)" opacity={0.55} />
          <rect x={hx1} y={cy + rh} width={hx2 - hx1} height={rs - rh} fill="var(--inter)" opacity={0.55} />
        </>
      )}
      {/* 공차 범위 밴드 (구멍: 파랑, 축: 주황) */}
      {band({ x1: hx1, x2: hx2, v1: h.up, v2: h.lo, col: "var(--hole)" })}
      {band({ x1: 50, x2: hx1, v1: s.up, v2: s.lo, col: "var(--shaft)" })}
      {band({ x1: hx2, x2: 440, v1: s.up, v2: s.lo, col: "var(--shaft)" })}
      {/* 중심선 */}
      <line x1={40} x2={W - 40} y1={cy} y2={cy} stroke="var(--muted-foreground)" strokeDasharray="14 4 3 4" />
      {/* 치수선 - 구멍 (오른쪽) */}
      <line x1={hx2} x2={dx + 8} y1={cy - rh} y2={cy - rh} stroke="var(--hole)" strokeWidth={1} />
      <line x1={hx2} x2={dx + 8} y1={cy + rh} y2={cy + rh} stroke="var(--hole)" strokeWidth={1} />
      <line x1={dx} x2={dx} y1={cy - rh} y2={cy + rh} stroke="var(--hole)" strokeWidth={1.5} markerStart={`url(#${arr})`} markerEnd={`url(#${arr})`} />
      <text x={dx + 10} y={cy - 30} fontSize={14} fontWeight={700} style={hole}>ϕ{dStr(d)} {hz}</text>
      <text x={dx + 10} y={cy - 12} fontSize={12} style={hole}>{mmDev(h.up)}</text>
      <text x={dx + 10} y={cy + 4} fontSize={12} style={hole}>{mmDev(h.lo)}</text>
      {/* 치수선 - 축 (왼쪽) */}
      <line x1={sxl} x2={sxl} y1={cy - rs} y2={cy + rs} stroke="var(--shaft)" strokeWidth={1.5} markerStart={`url(#${arr})`} markerEnd={`url(#${arr})`} />
      <text x={sxl + 8} y={cy + 30} fontSize={14} fontWeight={700} style={shaft}>ϕ{dStr(d)} {sz}</text>
      <text x={sxl + 8} y={cy + 48} fontSize={12} style={shaft}>{mmDev(s.up)}</text>
      <text x={sxl + 8} y={cy + 64} fontSize={12} style={shaft}>{mmDev(s.lo)}</text>
      {/* 상태 */}
      <text x={W / 2} y={20} textAnchor="middle" fontSize={12} fontWeight={700} style={{ fill: TYPE_COLOR[f.type] }}>
        {TYPE_NAME[f.type]} — {msg}
      </text>
      <text x={hx1 + 6} y={H - 12} fontSize={12} className="muted">하우징(구멍)</text>
    </svg>
  );
}
