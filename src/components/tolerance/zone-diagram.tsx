"use client";

import { useId } from "react";
import { fmtNum, um, type Dev, type Fit } from "@/lib/tolerance";

/** SVG url(#id) 에 쓸 수 있게 useId 값을 영숫자로 정리 */
export const useSvgId = (prefix: string) => prefix + useId().replace(/[^a-zA-Z0-9_-]/g, "");

function niceTicks(min: number, max: number, n: number) {
  const raw = (max - min) / n, mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 5, 10].map(m => m * mag).find(s => s >= raw)!;
  const out: number[] = [];
  for (let t = Math.ceil(min / step) * step; t <= max; t += step) out.push(+t.toFixed(6));
  return out;
}

/** 공차역 다이어그램: 0선 기준 μm, 구멍(파랑 사선) · 축(주황) · 틈새/죔새 화살표 */
export function ZoneDiagram({ h, s, f, hz, sz }: { h: Dev; s: Dev; f: Fit; hz: string; sz: string }) {
  const hatch = useSvgId("hatch"), arr = useSvgId("arr");
  const W = 640, H = 380, top = 40, bot = H - 40;
  const vals = [0, h.up, h.lo, s.up, s.lo];
  let vmax = Math.max(...vals), vmin = Math.min(...vals);
  const span = Math.max(vmax - vmin, 1), pad = span * 0.18;
  vmax += pad; vmin -= pad;
  const y = (v: number) => top + (vmax - v) / (vmax - vmin) * (bot - top);
  const hx = 110, sx = 250, bw = 110;
  const ax1 = 455, ax2 = 535;

  const guide = ({ yy, x1 }: { yy: number; x1: number }) => (
    <line x1={x1} x2={ax2 + 8} y1={yy} y2={yy} stroke="var(--muted-foreground)" strokeDasharray="3 3" />
  );
  const arrow = ({ x, v1, v2, label, val }: { x: number; v1: number; v2: number; label: string; val: number }) => {
    const y1 = y(v1), y2 = y(v2);
    const col = val >= 0 ? "var(--clear)" : "var(--inter)";
    const lab = (val >= 0 ? "틈새 " : "죔새 ") + fmtNum(Math.abs(val));
    return (
      <>
        {Math.abs(y2 - y1) > 4 && (
          <line x1={x} x2={x} y1={y1} y2={y2} stroke={col} strokeWidth={2} markerStart={`url(#${arr})`} markerEnd={`url(#${arr})`} />
        )}
        <text x={x + 8} y={(y1 + y2) / 2 + 4} fontSize={11} fontWeight={700} style={{ fill: col }}>{label} {lab}</text>
      </>
    );
  };

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="공차역 다이어그램" className="drawing">
      <defs>
        <pattern id={hatch} width={8} height={8} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={8} height={8} fill="var(--hole-soft)" />
          <line x1={0} y1={0} x2={0} y2={8} stroke="var(--hole)" strokeWidth={2} />
        </pattern>
        <marker id={arr} viewBox="0 0 10 10" refX={5} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="var(--foreground)" />
        </marker>
      </defs>
      {niceTicks(vmin, vmax, 6).map(t => (
        <g key={t}>
          <line x1={60} x2={W - 20} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeWidth={1} />
          <text x={52} y={y(t) + 4} textAnchor="end" fontSize={11} className="muted">{t > 0 ? "+" : ""}{t}</text>
        </g>
      ))}
      <text x={14} y={top - 16} fontSize={11} className="muted">μm</text>
      {/* 0선 */}
      <line x1={60} x2={W - 20} y1={y(0)} y2={y(0)} stroke="var(--foreground)" strokeWidth={2} />
      <text x={W - 8} y={y(0) - 6} textAnchor="end" fontSize={12} fontWeight={700}>0선</text>
      {/* 구멍 */}
      <rect x={hx} y={y(h.up)} width={bw} height={Math.max(y(h.lo) - y(h.up), 1)} fill={`url(#${hatch})`} stroke="var(--hole)" strokeWidth={2} />
      <text x={hx + bw / 2} y={y(h.up) - 8} textAnchor="middle" fontSize={13} fontWeight={700} style={{ fill: "var(--hole)" }}>구멍 {hz}</text>
      <text x={hx - 6} y={y(h.up) + 4} textAnchor="end" fontSize={11} style={{ fill: "var(--hole)" }}>ES {um(h.up)}</text>
      <text x={hx - 6} y={y(h.lo) + 4} textAnchor="end" fontSize={11} style={{ fill: "var(--hole)" }}>EI {um(h.lo)}</text>
      {/* 축 */}
      <rect x={sx} y={y(s.up)} width={bw} height={Math.max(y(s.lo) - y(s.up), 1)} fill="var(--shaft-soft)" stroke="var(--shaft)" strokeWidth={2} />
      <text x={sx + bw / 2} y={y(s.lo) + 18} textAnchor="middle" fontSize={13} fontWeight={700} style={{ fill: "var(--shaft)" }}>축 {sz}</text>
      <text x={sx + bw + 6} y={y(s.up) + 4} fontSize={11} style={{ fill: "var(--shaft)" }}>es {um(s.up)}</text>
      <text x={sx + bw + 6} y={y(s.lo) + 4} fontSize={11} style={{ fill: "var(--shaft)" }}>ei {um(s.lo)}</text>
      {/* 틈새/죔새 화살표 */}
      {guide({ yy: y(h.up), x1: hx + bw })}{guide({ yy: y(h.lo), x1: hx + bw })}
      {guide({ yy: y(s.up), x1: sx + bw })}{guide({ yy: y(s.lo), x1: sx + bw })}
      {arrow({ x: ax1, v1: h.lo, v2: s.up, label: f.minClear >= 0 ? "최소" : "최대", val: f.minClear })}
      {arrow({ x: ax2, v1: h.up, v2: s.lo, label: f.maxClear >= 0 ? "최대" : "최소", val: f.maxClear })}
    </svg>
  );
}
