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
export function makeDims(ar: string, { fs = 14, halo = false }: { fs?: number; halo?: boolean } = {}) {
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

/*
 * 치수 글자: 문자기호와 수치를 눈으로 구분한다.
 * 문자기호는 보통 굵기 이탤릭(첫 글자) + 아래첨자(나머지, 예: t1 → t₁, dk → dₖ), 그 뒤에 " = 수치"(굵게).
 * 한글 낱말(예: "나사")은 바로 세운 글씨 + 띄어쓰기 + 수치. ES · EI · es · ei 는 세운 글씨 그대로.
 */
const UPRIGHT = new Set(["ES", "EI", "es", "ei"]);
const HANGUL = /[가-힣]/;
/** 연산 기호: − + × 는 양옆을 띄우고, 괄호 · 나눗셈은 붙인다 */
const opText = (tok: string) => { const t = tok.trim(); return "−+×".includes(t) ? ` ${t} ` : t; };
/** 기호 식("d − t1")을 tspan 으로. 아래첨자 뒤에는 다음 tspan 에서 기준선을 되돌린다 */
function symTspans(expr: string, keyBase: string): { nodes: ReactNode[]; reset: boolean } {
  const nodes: ReactNode[] = [];
  let reset = false, n = 0;
  const dy = () => { const r = reset ? "-0.21em" : undefined; reset = false; return r; };
  for (const tok of expr.split(/(\s*[−+×/()]\s*)/).filter(Boolean)) {
    const k = `${keyBase}${n++}`;
    if (/^\s*[−+×/()]\s*$/.test(tok)) {
      nodes.push(<tspan key={k} dy={dy()} fontStyle="normal">{opText(tok)}</tspan>);
    } else if (UPRIGHT.has(tok) || HANGUL.test(tok)) {
      nodes.push(<tspan key={k} dy={dy()}>{tok}</tspan>);
    } else {
      nodes.push(<tspan key={k} dy={dy()} fontStyle="italic">{tok[0]}</tspan>);
      if (tok.length > 1) {
        nodes.push(<tspan key={k + "s"} dy="0.28em" fontSize="0.75em">{tok.slice(1)}</tspan>);
        reset = true;
      }
    }
  }
  return { nodes, reset };
}

/**
 * 치수 글자 만들기: dimText("t1", 5) → t₁ = 5, dimText("b", 12, "N9") → b = 12 N9 (공차 기호는 보통 굵기).
 * value 를 빼면 기호만. 기호는 보통 굵기, 수치는 굵게.
 */
export function dimText(sym: string, value?: ReactNode, tail?: ReactNode): ReactNode {
  const { nodes, reset } = symTspans(sym, "s");
  const word = HANGUL.test(sym);
  return (
    <tspan fontWeight={400}>
      {nodes}
      {value != null && (
        <>
          <tspan dy={reset ? "-0.21em" : undefined}>{word ? " " : " = "}</tspan>
          <tspan fontWeight={700}>{value}</tspan>
        </>
      )}
      {value == null && reset && <tspan dy="-0.21em" />}
      {tail != null && <tspan> {tail}</tspan>}
    </tspan>
  );
}
