"use client";

// 키 · 키홈 · 조립 단면 그림 (key.html 의 SVG 문자열 생성 함수를 JSX 로 옮김, 좌표 계산은 그대로)
import type { ReactNode } from "react";
import { ArrowMarker, CENTER, dimText, EXT_THIN, Hatch, hot, makeDims, TOOL, useSvgId } from "@/components/drawing/svg";
import { f } from "@/lib/format";
import { edge, tTol, type Edge, type Key, type Shape } from "@/lib/key";

const caption = (x: number, y: number, text: string, fs = 12) => (
  <text x={x} y={y} textAnchor="middle" fontSize={fs} className="muted">{text}</text>
);

/** 키 평면도 + 끝면도 */
export function KeySvg({ K, L, shape }: { K: Key; L: number; shape: Shape }) {
  const ar = useSvgId("ar"), { dimH, dimV } = makeDims(ar);
  const W = 620, H = 230, cy = 110;
  const sc = Math.min(360 / L, 110 / K.b), x0 = 70, x1 = x0 + L*sc, hb = K.b/2*sc;
  const rx = shape === "round" ? hb : Math.min(3, hb*0.15);
  const extY = cy - hb + (shape === "round" ? hb : 0);
  // 끝면도 (b × h)
  const s2 = Math.min(90 / K.b, 90 / K.h), vx = 500, bw = K.b/2*s2, hh = K.h/2*s2, c = Math.max(2, edge(K.b).s[1]*s2);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`평행 키 ${K.b}×${K.h}×${L} 그림`} className="drawing">
      <defs><ArrowMarker id={ar} /></defs>
      <line x1={x0-10} x2={x1+10} y1={cy} y2={cy} {...CENTER} />
      <rect x={x0} y={cy-hb} width={x1-x0} height={2*hb} rx={rx} {...TOOL} />
      {dimH(x0, x1, cy - hb - 22, dimText("L", L), extY, extY)}
      {dimV(x0 - 14, cy - hb, cy + hb, dimText("b", K.b), -1)}
      <path
        d={`M${vx-bw+c},${cy-hh} L${vx+bw-c},${cy-hh} L${vx+bw},${cy-hh+c} L${vx+bw},${cy+hh-c} L${vx+bw-c},${cy+hh} L${vx-bw+c},${cy+hh} L${vx-bw},${cy+hh-c} L${vx-bw},${cy-hh+c} Z`}
        {...TOOL}
      />
      {dimH(vx - bw, vx + bw, cy - hh - 18, dimText("b", K.b), cy - hh, cy - hh)}
      {dimV(vx + bw + 14, cy - hh, cy + hh, dimText("h", K.h))}
      {caption((x0+x1)/2, H-10, `평면 (${shape === "round" ? "A형 양끝 둥근" : "B형 양끝 네모"})`)}
      {caption(vx, H-10, "끝면 (모따기 s)")}
    </svg>
  );
}

/**
 * 키홈 확대도: 축 키홈(왼쪽) · 보스 키홈(오른쪽), 점선 = 키.
 * 두 그림을 같은 좌표계(가로 620)로 그리고 viewBox 로 반씩 잘라 두 SVG 로 낸다.
 * 한 줄에 두 그림이 들어가 축소되므로 치수 글자를 키우고(17), 해칭 위에서도 읽히게 halo 를 준다.
 */
export function GrooveSvgs({ K, E, d, shaftCls, hubCls }: { K: Key; E: Edge; d: number; shaftCls: string; hubCls: string }) {
  const ar = useSvgId("ar"), hA = useSvgId("hatchA"), hB = useSvgId("hatchB"), clipS = useSvgId("clipS"), clipH = useSvgId("clipH");
  const { dimH, dimV } = makeDims(ar, { fs: 17, halo: true });
  const H = 240, sc = 90 / K.b, bw = 45, R = d/2*sc;
  const rr = Math.max(1.5, (E.r[0] + E.r[1])/2*sc), tt = tTol(K.b);
  const keyDash = { fill: "none", stroke: "var(--tool)", strokeWidth: 1.5, strokeDasharray: "5 3" };
  const leader = (x: number, y: number, dx: number, dy: number, label: ReactNode) => (
    <>
      <line x1={x} y1={y} x2={x+dx} y2={y+dy} stroke="var(--muted-foreground)" strokeWidth={0.7} />
      <text x={x+dx+(dx < 0 ? -3 : 3)} y={y+dy+4} textAnchor={dx < 0 ? "end" : "start"} fontSize={14} className="muted halo">{label}</text>
    </>
  );
  const ext = (x1: number, x2: number, y: number) => <line x1={x1} x2={x2} y1={y} y2={y} {...EXT_THIN} />;
  const tolTxt = (x: number, y: number) => <text x={x} y={y} fontSize={14} className="muted halo">+{f(tt)} / 0</text>;
  const rTxt = dimText("r", `${f(E.r[0])}~${f(E.r[1])}`);
  const defs = <defs><ArrowMarker id={ar} /><Hatch id={hA} /><Hatch id={hB} dir="\" /></defs>;

  // ── 축 키홈
  const s = (() => {
    const cx = 160, yTop = 110, cy = yTop + R, yc = cy - Math.sqrt(R*R - bw*bw), yb = yTop + K.t1*sc;
    const path = `M${cx+bw},${yc} L${cx+bw},${yb-rr} Q${cx+bw},${yb} ${cx+bw-rr},${yb} L${cx-bw+rr},${yb} Q${cx-bw},${yb} ${cx-bw},${yb-rr} L${cx-bw},${yc} A${R},${R} 0 1 0 ${cx+bw},${yc} Z`;
    const xt = cx + bw + 24;
    return (
      <svg viewBox={`0 0 310 ${H}`} role="img" aria-label="축 키홈 확대도" className="drawing">
        {defs}
        <defs><clipPath id={clipS}><rect x={10} y={20} width={290} height={190} /></clipPath></defs>
        <g clipPath={`url(#${clipS})`}>
          <path d={path} fill="var(--steel-soft)" />
          <path d={path} fill={`url(#${hA})`} stroke="var(--steel)" strokeWidth={2} />
          <rect x={cx-bw} y={yb - K.h*sc} width={2*bw} height={K.h*sc} {...keyDash} />
        </g>
        <line x1={cx-bw-18} x2={cx+bw+18} y1={yTop} y2={yTop} stroke="var(--muted-foreground)" strokeDasharray="4 3" strokeWidth={0.8} />
        {dimH(cx - bw, cx + bw, 50, hot(dimText("b", K.b, shaftCls)), yc, yc)}
        {ext(cx + bw, xt + 4, yb)}{ext(cx + bw + 18, xt + 4, yTop)}
        {dimV(xt, yTop, yb, hot(dimText("t1", f(K.t1))))}
        {tolTxt(xt + 6, (yTop+yb)/2 + 18)}
        {leader(cx - bw + rr*0.3, yb - rr*0.3, -26, 26, rTxt)}
        {caption(cx, H - 10, "축 키홈", 16)}
      </svg>
    );
  })();

  // ── 보스 키홈
  const h = (() => {
    const cx = 462, yTop = 135, cy = yTop + R, yc = cy - Math.sqrt(R*R - bw*bw), yt = yTop - K.t2*sc;
    const inner = `M${cx+bw},${yc} L${cx+bw},${yt+rr} Q${cx+bw},${yt} ${cx+bw-rr},${yt} L${cx-bw+rr},${yt} Q${cx-bw},${yt} ${cx-bw},${yt+rr} L${cx-bw},${yc} A${R},${R} 0 1 0 ${cx+bw},${yc} Z`;
    const hub = `M320,72 L610,72 L610,210 L320,210 Z ${inner}`;
    const yKey = yTop - (K.h - K.t1)*sc;
    const xt = cx + bw + 24;
    return (
      <svg viewBox={`310 0 310 ${H}`} role="img" aria-label="보스 키홈 확대도" className="drawing">
        {defs}
        <defs><clipPath id={clipH}><rect x={320} y={72} width={290} height={138} /></clipPath></defs>
        <g clipPath={`url(#${clipH})`}>
          <path d={hub} fillRule="evenodd" fill="var(--steel-soft)" />
          <path d={hub} fillRule="evenodd" fill={`url(#${hB})`} stroke="var(--steel)" strokeWidth={2} />
          <rect x={cx-bw} y={yKey} width={2*bw} height={K.h*sc} {...keyDash} />
        </g>
        <line x1={cx-bw-18} x2={cx+bw+18} y1={yTop} y2={yTop} stroke="var(--muted-foreground)" strokeDasharray="4 3" strokeWidth={0.8} />
        {dimH(cx - bw, cx + bw, 50, hot(dimText("b", K.b, hubCls)), yt, yt)}
        {ext(cx + bw, xt + 4, yt)}{ext(cx + bw + 18, xt + 4, yTop)}
        {dimV(xt, yt, yTop, hot(dimText("t2", f(K.t2))))}
        {tolTxt(xt + 6, (yTop+yt)/2 + 18)}
        {leader(cx - bw + rr*0.3, yt + rr*0.3, -16, -22, rTxt)}
        {caption(cx, H - 10, "보스 키홈", 16)}
      </svg>
    );
  })();

  return <div className="grid grid-cols-2 gap-2">{s}{h}</div>;
}

/** 축 + 보스 + 키 조립 단면 */
export function SectionSvg({ K, d }: { K: Key; d: number }) {
  const ar = useSvgId("ar"), hA = useSvgId("hatchA"), hB = useSvgId("hatchB"), { dimH, dimV } = makeDims(ar, { fs: 15 });
  const W = 560, H = 350, cx = 270, cy = 180;
  const Do = 1.6*d, sc = 230 / Do;                     // 보스 외경은 그림용 (1.6d)
  const R = d/2*sc, Ro = Do/2*sc, bw = K.b/2*sc;
  const yc = cy - Math.sqrt(R*R - bw*bw);             // 키홈 옆면과 축 원주가 만나는 높이
  const yb = cy - R + K.t1*sc, yt = cy - R - K.t2*sc, yk = yb - K.h*sc;
  const shaft = `M${cx+bw},${yc} L${cx+bw},${yb} L${cx-bw},${yb} L${cx-bw},${yc} A${R},${R} 0 1 0 ${cx+bw},${yc} Z`;
  const hubIn = `M${cx+bw},${yc} L${cx+bw},${yt} L${cx-bw},${yt} L${cx-bw},${yc} A${R},${R} 0 1 0 ${cx+bw},${yc} Z`;
  const hubOut = `M${cx-Ro},${cy} A${Ro},${Ro} 0 1 0 ${cx+Ro},${cy} A${Ro},${Ro} 0 1 0 ${cx-Ro},${cy} Z`;
  // 치수: b (위), d − t1 · d + t2 (오른쪽, 축 아래 원주 기준)
  const yBot = cy + R, x1 = cx - Ro - 24, x2 = cx + Ro + 24;
  const ext = (y: number, x: number) => <line x1={cx} x2={x + (x < cx ? -4 : 4)} y1={y} y2={y} {...EXT_THIN} />;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`ϕ${f(d)} 축 키 ${K.b}×${K.h} 조립 단면도`} className="drawing">
      <defs><ArrowMarker id={ar} /><Hatch id={hA} /><Hatch id={hB} dir="\" /></defs>
      <path d={`${hubOut} ${hubIn}`} fillRule="evenodd" fill="var(--steel-soft)" />
      <path d={`${hubOut} ${hubIn}`} fillRule="evenodd" fill={`url(#${hB})`} stroke="var(--steel)" strokeWidth={2} />
      <path d={shaft} fill="var(--steel-soft)" />
      <path d={shaft} fill={`url(#${hA})`} stroke="var(--steel)" strokeWidth={2} />
      <rect x={cx-bw} y={yk} width={2*bw} height={yb-yk} {...TOOL} />
      <line x1={cx} x2={cx} y1={cy-Ro-10} y2={cy+Ro+10} {...CENTER} />
      <line x1={cx-Ro-10} x2={cx+Ro+10} y1={cy} y2={cy} {...CENTER} />
      {dimH(cx - bw, cx + bw, cy - Ro - 18, dimText("b", K.b), yt, yt)}
      {ext(yBot, x1)}{ext(yBot, x2)}{ext(yb, x1)}{ext(yt, x2)}
      {dimV(x1, yb, yBot, hot(dimText("d − t1", f(d - K.t1))), -1)}
      {dimV(x2, yt, yBot, hot(dimText("d + t2", f(d + K.t2))))}
      {dimH(cx - R, cx + R, cy + Ro + 26, `ϕ${f(d)}`, cy, cy)}
      {caption(W/2, H-8, "단면 (보스 외경은 그림용 · 주황 = 키)")}
    </svg>
  );
}
