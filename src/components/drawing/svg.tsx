// 도면(SVG) 공용 도우미 — 치수선, 화살표 · 해칭 정의, 중심선 스타일
// 렌더 함수(dimH, dimV …)는 컴포넌트가 아니라 JSX 를 돌려주는 일반 함수다 (React Compiler 규칙).
import { useId, type ReactNode } from "react";

/** SVG url(#id) 에 쓸 수 있게 useId 값을 영숫자로 정리 (페이지 안에서 id 가 겹치지 않게) */
export const useSvgId = (prefix: string) => prefix + useId().replace(/[^a-zA-Z0-9_-]/g, "");

/** 치수선 화살표 */
export function ArrowMarker({ id }: { id: string }) {
  return (
    <marker id={id} viewBox="0 0 10 10" refX={5} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="var(--muted-foreground)" />
    </marker>
  );
}
/** 단면 해칭 ("/" 또는 "\" 방향) */
export function Hatch({ id, dir = "/" }: { id: string; dir?: "/" | "\\" }) {
  return (
    <pattern id={id} width={8} height={8} patternUnits="userSpaceOnUse">
      <path d={dir === "/" ? "M0,8 L8,0" : "M0,0 L8,8"} stroke="var(--steel)" strokeWidth={0.7} />
    </pattern>
  );
}

const MUTED = "var(--muted-foreground)";
/** 중심선 (일점쇄선) */
export const CENTER = { stroke: MUTED, strokeDasharray: "12 3 2 3", strokeWidth: 0.8 } as const;
/** 치수 보조선 */
export const EXT = { stroke: MUTED, strokeWidth: 0.7 } as const;
export const EXT_THIN = { stroke: MUTED, strokeWidth: 0.6 } as const;
/** 강 부품 / 공구 · 키 */
export const STEEL = { fill: "var(--steel-soft)", stroke: "var(--steel)", strokeWidth: 2 } as const;
export const TOOL = { fill: "var(--tool-soft)", stroke: "var(--tool)", strokeWidth: 2 } as const;
/** 주황으로 강조할 치수 글자 */
export const hot = (t: ReactNode) => <tspan style={{ fill: "var(--tool)" }}>{t}</tspan>;

/** 정육각형 꼭짓점 (중심 cx, cy, 외접원 반지름 R, 회전 rot°) */
export function hexPts(cx: number, cy: number, R: number, rot = 0) {
  return Array.from({ length: 6 }, (_, j) => {
    const a = (rot + 60 * j) * Math.PI / 180;
    return `${(cx + R * Math.cos(a)).toFixed(1)},${(cy + R * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
}

/**
 * 치수선 렌더 함수 묶음. ar = 화살표 marker id.
 * fs: 치수 글자 크기, halo: 해칭 위에서도 읽히도록 글자에 배경색 테두리
 */
export function makeDims(ar: string, { fs = 12, halo = false }: { fs?: number; halo?: boolean } = {}) {
  const url = `url(#${ar})`, cls = halo ? "halo" : undefined;
  /** 가로 치수선 (y 위치), ext1 · ext2 = 보조선 시작 y */
  const dimH = (x1: number, x2: number, y: number, label: ReactNode, ext1?: number | null, ext2?: number | null) => (
    <g>
      <line x1={x1} x2={x2} y1={y} y2={y} stroke={MUTED} markerStart={url} markerEnd={url} />
      <text x={(x1 + x2) / 2} y={y - 5} textAnchor="middle" fontSize={fs} fontWeight={700} className={cls}>{label}</text>
      {ext1 != null && <line x1={x1} x2={x1} y1={ext1} y2={y + 4} {...EXT} />}
      {ext2 != null && <line x1={x2} x2={x2} y1={ext2} y2={y + 4} {...EXT} />}
    </g>
  );
  /** 세로 치수선 (x 위치), side = 1 이면 글자가 오른쪽, -1 이면 왼쪽 */
  const dimV = (x: number, y1: number, y2: number, label: ReactNode, side = 1) => (
    <g>
      <line x1={x} x2={x} y1={y1} y2={y2} stroke={MUTED} markerStart={url} markerEnd={url} />
      <text x={x + side * 6} y={(y1 + y2) / 2 + 4} textAnchor={side > 0 ? "start" : "end"} fontSize={fs} fontWeight={700} className={cls}>{label}</text>
    </g>
  );
  return { dimH, dimV };
}
