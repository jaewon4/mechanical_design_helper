"use client";

// 볼트 · 렌치 · 체결부 · 탭 구멍 그림 (bolt.html 의 SVG 문자열 생성 함수를 JSX 로 옮김, 좌표 계산은 그대로)
import type { ReactNode } from "react";
import { ArrowMarker, CENTER, dimText, EXT, EXT_THIN, Hatch, hexPts, hot, makeDims, STEEL, TOOL, useSvgId } from "@/components/drawing/svg";
import { CLEAR, CSK, D, HEX, PITCH, SIZES, SOC, SPANNER_HEAD, spannerLen, TAP, type BoltType, type HexKey, type Thread } from "@/lib/bolt";
import { f } from "@/lib/format";

const W = 620, H = 270, CY = 140;

function Svg({ w = W, h = H, label, children }: { w?: number; h?: number; label: string; children: ReactNode }) {
  return <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} className="drawing">{children}</svg>;
}
const caption = (x: number, y: number, text: string) => (
  <text x={x} y={y} textAnchor="middle" fontSize={12} className="muted">{text}</text>
);

/** 볼트 나사부 (측면): 몸통 + 끝 모따기 + 골지름 가는 선 + 나사 끝 선 */
function shaft(x0: number, xEnd: number, cy: number, d: number, P: number, thLen: number, sc: number) {
  const r = d/2*sc, rm = (d - 1.2269*P)/2*sc, xt = xEnd - thLen*sc, ch = Math.min(P*sc, r*0.4);
  return (
    <>
      <path d={`M${x0},${cy-r} L${xEnd-ch},${cy-r} L${xEnd},${cy-r+ch} L${xEnd},${cy+r-ch} L${xEnd-ch},${cy+r} L${x0},${cy+r} Z`} {...STEEL} />
      <line x1={xt} x2={xEnd} y1={cy-rm} y2={cy-rm} stroke="var(--steel)" strokeWidth={0.8} />
      <line x1={xt} x2={xEnd} y1={cy+rm} y2={cy+rm} stroke="var(--steel)" strokeWidth={0.8} />
      <line x1={xt} x2={xt} y1={cy-r} y2={cy+r} stroke="var(--steel)" strokeWidth={2} />
    </>
  );
}
/** 육각구멍 머리 정면도 (육각렌치 · 접시머리 볼트 공통) */
function socketFace(dimH: ReturnType<typeof makeDims>["dimH"], dimV: ReturnType<typeof makeDims>["dimV"], dk: number, s: number, ring: boolean) {
  const vx = 495, R = 58, rs = R * s / dk, cy = CY;   // 오른쪽 s 치수 글자가 들어가도록 왼쪽으로
  return (
    <>
      <circle cx={vx} cy={cy} r={R} {...STEEL} />
      {ring && <circle cx={vx} cy={cy} r={R-4} fill="none" stroke="var(--steel)" strokeWidth={0.8} />}
      <polygon points={hexPts(vx, cy, rs / Math.cos(Math.PI/6), 0)} fill="var(--card)" stroke="var(--steel)" strokeWidth={2} />
      {dimH(vx - R, vx + R, cy - R - 16, dimText("dk", f(dk)), cy, cy)}
      {dimV(vx + R + 14, cy - rs, cy + rs, dimText("s", f(s)))}
      <line x1={vx} x2={vx+R+18} y1={cy-rs} y2={cy-rs} {...EXT} />
      <line x1={vx} x2={vx+R+18} y1={cy+rs} y2={cy+rs} {...EXT} />
      {caption(vx, H-12, "머리 정면 (육각구멍)")}
    </>
  );
}

export function HexBoltSvg({ i, L, th }: { i: number; L: number; th: Thread }) {
  const ar = useSvgId("ar"), { dimH, dimV } = makeDims(ar);
  const d = D[i], s = HEX.s[i], k = HEX.k[i], e = HEX.e[i], cy = CY;
  const sc = Math.min(315 / (L + k), 130 / e);
  const x0 = 40, xh = x0 + k*sc, xe = xh + L*sc, he = e/2*sc;
  const vx = 495, R = 55, rs = R * s / e;   // s 치수는 오른쪽 (왼쪽은 볼트 호칭 글자와 겹침)
  return (
    <Svg label={`육각머리 볼트 ${SIZES[i]}×${L} 그림`}>
      <defs><ArrowMarker id={ar} /></defs>
      <line x1={x0-10} x2={xe+12} y1={cy} y2={cy} {...CENTER} />
      <rect x={x0} y={cy-he} width={k*sc} height={2*he} {...STEEL} />
      <line x1={x0} x2={xh} y1={cy-he/2} y2={cy-he/2} stroke="var(--steel)" />
      <line x1={x0} x2={xh} y1={cy+he/2} y2={cy+he/2} stroke="var(--steel)" />
      {shaft(xh, xe, cy, d, PITCH[i], th.b, sc)}
      {dimH(xh, xe, cy - he - 22, dimText("L", L), cy - d/2*sc, cy - d/2*sc)}
      {dimH(x0, xh, cy + he + 24, dimText("k", f(k)), cy + he, cy + he)}
      {!th.full && dimH(xe - th.b*sc, xe, cy + d/2*sc + 26, dimText("b", f(th.b)), cy + d/2*sc, cy + d/2*sc)}
      {dimV(xe + 18, cy - d/2*sc, cy + d/2*sc, SIZES[i])}
      {/* 머리 정면도 */}
      <polygon points={hexPts(vx, cy, R, 0)} {...STEEL} />
      <circle cx={vx} cy={cy} r={R*d/e} fill="none" stroke="var(--steel)" strokeDasharray="4 3" />
      {dimV(vx + R + 14, cy - rs, cy + rs, dimText("s", f(s)))}
      <line x1={vx} x2={vx+R+18} y1={cy-rs} y2={cy-rs} {...EXT} />
      <line x1={vx} x2={vx+R+18} y1={cy+rs} y2={cy+rs} {...EXT} />
      {dimH(vx - R, vx + R, cy - R - 16, dimText("e", f(e)), cy, cy)}
      {caption(vx, H-12, "머리 정면")}
      {caption((x0+xe)/2, H-12, "측면")}
    </Svg>
  );
}

export function SocBoltSvg({ i, L, th }: { i: number; L: number; th: Thread }) {
  const ar = useSvgId("ar"), { dimH, dimV } = makeDims(ar);
  const d = D[i], dk = SOC.dk[i], k = SOC.k[i], s = SOC.s[i], t = SOC.t[i], cy = CY;
  const sc = Math.min(330 / (L + k), 130 / dk);
  const x0 = 50, xh = x0 + k*sc, xe = xh + L*sc, rk = dk/2*sc, r = d/2*sc, ch = Math.min(rk*0.12, 4);
  const sh = s/2*sc;
  return (
    <Svg label={`육각렌치 볼트 ${SIZES[i]}×${L} 그림`}>
      <defs><ArrowMarker id={ar} /></defs>
      <line x1={x0-10} x2={xe+12} y1={cy} y2={cy} {...CENTER} />
      <path d={`M${x0+ch},${cy-rk} L${xh},${cy-rk} L${xh},${cy+rk} L${x0+ch},${cy+rk} L${x0},${cy+rk-ch} L${x0},${cy-rk+ch} Z`} {...STEEL} />
      {shaft(xh, xe, cy, d, PITCH[i], th.b, sc)}
      <rect x={x0} y={cy-sh} width={t*sc} height={2*sh} fill="var(--card)" stroke="var(--steel)" strokeDasharray="3 2" />
      {dimH(xh, xe, cy - rk - 22, dimText("L", L), cy - r, cy - r)}
      {dimH(x0, xh, cy + rk + 24, dimText("k", f(k)), cy + rk, cy + rk)}
      {!th.full && dimH(xe - th.b*sc, xe, cy + r + 26, dimText("b", f(th.b)), cy + r, cy + r)}
      {dimV(x0 - 18, cy - rk, cy + rk, dimText("dk"), -1)}
      {dimV(xe + 18, cy - r, cy + r, SIZES[i])}
      {socketFace(dimH, dimV, dk, s, true)}
      {caption((x0+xe)/2, H-12, "측면")}
    </Svg>
  );
}

export function CskBoltSvg({ i, L, th }: { i: number; L: number; th: Thread }) {
  const ar = useSvgId("ar"), { dimH, dimV } = makeDims(ar);
  const d = D[i], dk = CSK.dk[i]!, k = CSK.k[i]!, s = CSK.s[i]!, cy = CY;
  const sc = Math.min(330 / L, 130 / dk);
  const x0 = 50, xh = x0 + k*sc, xe = x0 + L*sc, rk = dk/2*sc, r = d/2*sc;
  const tD = (CSK.t[i] ?? k*0.6) * sc, sh = s/2*sc;
  return (
    <Svg label={`접시머리 볼트 ${SIZES[i]}×${L} 그림`}>
      <defs><ArrowMarker id={ar} /></defs>
      <line x1={x0-10} x2={xe+12} y1={cy} y2={cy} {...CENTER} />
      {shaft(xh - 1, xe, cy, d, PITCH[i], th.b, sc)}
      <path d={`M${x0},${cy-rk} L${xh},${cy-r} L${xh},${cy+r} L${x0},${cy+rk} Z`} {...STEEL} />
      <rect x={x0} y={cy-sh} width={tD} height={2*sh} fill="var(--card)" stroke="var(--steel)" strokeDasharray="3 2" />
      {dimH(x0, xe, cy - rk - 22, dimText("L", L), cy - rk, cy - r)}
      {dimH(x0, xh, cy + rk + 24, dimText("k", f(k)), cy + rk, cy + r)}
      {!th.full && dimH(xe - th.b*sc, xe, cy + r + 26, dimText("b", f(th.b)), cy + r, cy + r)}
      {dimV(x0 - 18, cy - rk, cy + rk, dimText("dk"), -1)}
      <text x={x0 + k*sc/2 + 18} y={cy - rk + 4} fontSize={11} className="muted">90°</text>
      {dimV(xe + 18, cy - r, cy + r, SIZES[i])}
      {socketFace(dimH, dimV, dk, s, false)}
      {caption((x0+xe)/2, H-12, "측면")}
    </Svg>
  );
}

/** 콤비네이션 스패너 개략도: 왼쪽 오픈 쪽(입)이 볼트 육각의 두 맞변을 물고, 오른쪽은 링(12각) 쪽.
 *  머리 외형 b1 · b2 는 ISO 3318 최댓값으로 그린다. */
export function SpannerSvg({ s, e, size }: { s: number; e: number; size: string }) {
  const ar = useSvgId("ar"), jaw = useSvgId("jaw"), { dimH, dimV } = makeDims(ar);
  const { b1, b2 } = SPANNER_HEAD[s], len = spannerLen(s).map(f).join(" ~ ");
  const cx = 190, cy = 120, sc = 150 / b1;                  // 오픈 쪽 머리 폭 b1 = 150 px
  const hs = s/2*sc, R = e/2*sc, headR = b1/2*sc, hw = 0.32*s*sc;
  const r2 = b2/2*sc, xe = 600, xr = xe - r2;               // 링 쪽 중심 · 오른쪽 끝
  const xj = xr - Math.sqrt(r2*r2 - hw*hw);                 // 손잡이가 링 바깥 원과 만나는 x
  const xl = cx - Math.sqrt(headR*headR - hs*hs);           // 입 끝(왼쪽 끝)
  const xb = cx - R - 90;                                   // b1 치수선 (s 글자 왼쪽)
  // 링 안쪽 12각: 맞변 s 인 육각 두 개를 30° 돌려 겹친 꼴 (꼭짓점 a/cos30°, 오목점 a/cos15°)
  const a = hs, star = Array.from({ length: 24 }, (_, k) => {
    const ang = k * Math.PI / 12, r = k % 2 ? a / Math.cos(Math.PI/12) : a / Math.cos(Math.PI/6);
    return `${(xr + r*Math.cos(ang)).toFixed(2)},${(cy + r*Math.sin(ang)).toFixed(2)}`;
  }).join(" ");
  return (
    <Svg label={`${f(s)} mm 콤비네이션 스패너 그림`}>
      <defs>
        <ArrowMarker id={ar} />
        <mask id={jaw}>
          <rect x={0} y={0} width={W} height={H} fill="#fff" />
          <rect x={0} y={cy-hs} width={cx + R*0.5} height={2*hs} fill="#000" />
          <circle cx={cx + R*0.5} cy={cy} r={hs*0.98} fill="#000" />
          <polygon points={star} fill="#000" />
        </mask>
      </defs>
      <g mask={`url(#${jaw})`}>
        <path
          d={`M${cx},${cy-headR} A${headR},${headR} 0 0 1 ${cx + headR*0.95},${cy - hw} L${xj},${cy-hw} A${r2},${r2} 0 1 1 ${xj},${cy+hw}
            L${cx + headR*0.95},${cy + hw} A${headR},${headR} 0 1 1 ${cx},${cy-headR} Z`}
          {...TOOL}
        />
      </g>
      <polygon points={star} fill="none" stroke="var(--tool)" strokeWidth={1.2} />
      <polygon points={hexPts(cx, cy, R, 0)} {...STEEL} />
      <text x={cx} y={cy + 4} textAnchor="middle" fontSize={11} fontWeight={700}>{size}</text>
      {/* 입 벌림 s */}
      <line x1={cx - R - 34} x2={cx - R*0.5} y1={cy-hs} y2={cy-hs} {...EXT} />
      <line x1={cx - R - 34} x2={cx - R*0.5} y1={cy+hs} y2={cy+hs} {...EXT} />
      <line x1={cx - R - 26} x2={cx - R - 26} y1={cy-hs} y2={cy+hs} stroke="var(--muted-foreground)" markerStart={`url(#${ar})`} markerEnd={`url(#${ar})`} />
      <text x={cx - R - 32} y={cy + 5} textAnchor="end" fontSize={13} fontWeight={800} style={{ fill: "var(--tool)" }}>{dimText("s", f(s))}</text>
      {/* 오픈 쪽 머리 폭 b1 */}
      <line x1={xb - 4} x2={cx} y1={cy-headR} y2={cy-headR} {...EXT} />
      <line x1={xb - 4} x2={cx} y1={cy+headR} y2={cy+headR} {...EXT} />
      {dimV(xb, cy - headR, cy + headR, dimText("b1", f(b1)), -1)}
      {/* 링 쪽 외경 b2 */}
      {dimH(xr - r2, xr + r2, cy - r2 - 16, dimText("b2", f(b2)), cy, cy)}
      <text x={(cx + headR + xr - r2)/2} y={cy - hw - 8} textAnchor="middle" fontSize={13} fontWeight={700}>{f(s)} mm 콤비네이션 스패너</text>
      {dimH(xl, xe, H - 30, `전체 길이 ${len} mm (시판 범위)`, cy + hs, cy)}
      <text x={cx} y={cy - headR - 10} textAnchor="middle" fontSize={11} className="muted">입 벌림 = 볼트 맞변거리 s</text>
      {caption(cx, cy + headR + 16, "오픈 쪽")}
      {caption(xr, cy + r2 + 18, "링 쪽")}
    </Svg>
  );
}

/** L형 육각렌치: 짧은 팔(세로) + 긴 팔(가로) + 단면 확대 */
export function HexKeySvg({ s, hk }: { s: number; hk: HexKey }) {
  const ar = useSvgId("ar"), { dimH, dimV } = makeDims(ar);
  const sc = Math.min(400 / hk.l1, 170 / hk.l2);
  const t = Math.max(6, s*sc), x0 = 40, y0 = 40;
  const xL = x0 + hk.l1*sc, yS = y0 + hk.l2*sc, rb = t*1.2;
  const vx = 500, vy = 95, R = 48, rs = R*Math.cos(Math.PI/6);   // 오른쪽 s 치수 글자 자리
  return (
    <Svg label={`${f(s)} mm L형 육각렌치 그림`}>
      <defs><ArrowMarker id={ar} /></defs>
      <path
        d={`M${x0},${y0} L${x0+t},${y0} L${x0+t},${yS-t-rb*0.3} Q${x0+t},${yS-t} ${x0+t+rb*0.3},${yS-t} L${xL},${yS-t} L${xL},${yS}
          L${x0+rb},${yS} Q${x0},${yS} ${x0},${yS-rb} Z`}
        {...TOOL}
      />
      {dimH(x0, xL, yS + 28, dimText("l1", f(hk.l1), "(표준)"), yS, yS)}
      {dimV(x0 + t + 16, y0, yS, dimText("l2", f(hk.l2)))}
      <line x1={x0+t} x2={x0+t+20} y1={y0} y2={y0} {...EXT} />
      {/* 단면 확대 */}
      <polygon points={hexPts(vx, vy, R, 0)} {...TOOL} />
      {dimV(vx + R + 12, vy - rs, vy + rs, dimText("s", f(s)))}
      <line x1={vx} x2={vx+R+16} y1={vy-rs} y2={vy-rs} {...EXT} />
      <line x1={vx} x2={vx+R+16} y1={vy+rs} y2={vy+rs} {...EXT} />
      {dimH(vx - R, vx + R, vy + rs + 26, dimText("e", f(hk.emin)), vy, vy)}
      {caption(vx, vy + rs + 52, "단면 확대")}
    </Svg>
  );
}

/** 체결부 단면도: 판(해칭) + 구멍 형상 + 볼트(점선) */
export function HoleSvg({ i, type }: { i: number; type: BoltType }) {
  const ar = useSvgId("ar"), hatch = useSvgId("hatch"), { dimH, dimV } = makeDims(ar);
  const d = D[i], dh = CLEAR[i];
  // 구멍 반쪽 윤곽 [반지름, 깊이] — 윗면에서 아래로
  let prof: [number, number][], T: number, topW: number, headK = 0;
  if(type === 'soc'){
    const D_ = SOC.cbD[i], Hc = SOC.cbH[i];
    prof = [[D_/2, 0], [D_/2, Hc], [dh/2, Hc]]; T = Hc + 1.2*d; topW = D_;
  } else if(type === 'csk'){
    const Dcs = CSK.dk[i]!;
    prof = [[Dcs/2, 0], [dh/2, (Dcs - dh)/2]]; T = (Dcs - dh)/2 + 1.2*d; topW = Dcs;
  } else {
    prof = [[dh/2, 0]]; T = 1.5*d; topW = HEX.e[i]; headK = HEX.k[i];
  }
  prof.push([dh/2, T]);
  const tail = 0.6*d;
  const SW = 550, SH = 330, cx = 250, xL = 40, xR = 460;
  const sc = Math.min(190 / (T + tail + headK), 230 / topW);
  const y0 = 64 + headK*sc, yB = y0 + T*sc, yT = yB + tail*sc;
  const X = (r: number) => r*sc, Y = (y: number) => y0 + y*sc;
  const half = (side: number) => [`${cx + side*(cx - xL)},${y0}`, ...prof.map(([r, y]) => `${cx + side*X(r)},${Y(y)}`), `${cx + side*(cx - xL)},${yB}`].join(' ');
  // 볼트 (점선)
  const bolt = { fill: "none", stroke: "var(--tool)", strokeWidth: 1.5, strokeDasharray: "5 3" };
  const r = X(d/2);
  const xd = xR + 22;
  const extR = (x: number, y: number) => <line x1={x} x2={xd + 4} y1={y} y2={y} {...EXT_THIN} />;
  let boltShape, dims;
  if(type === 'soc'){
    const dk = X(SOC.dk[i]/2), yh = Y(SOC.cbH[i] - SOC.k[i]), yk = Y(SOC.cbH[i]);
    const D_ = SOC.cbD[i], Hc = SOC.cbH[i];
    boltShape = <>
      <rect x={cx-dk} y={yh} width={2*dk} height={yk-yh} {...bolt} />
      <path d={`M${cx-r},${yk} L${cx-r},${yT} M${cx+r},${yk} L${cx+r},${yT}`} {...bolt} />
    </>;
    dims = <>
      {dimH(cx - X(D_/2), cx + X(D_/2), y0 - 18, hot(dimText("D", `ϕ${f(D_)}`)), y0, y0)}
      {extR(cx + X(D_/2), y0)}{extR(cx + X(D_/2), Y(Hc))}
      {dimV(xd, y0, Y(Hc), hot(dimText("H", f(Hc))))}
    </>;
  } else if(type === 'csk'){
    const dk = X(CSK.dk[i]!/2), yk = Y(CSK.k[i]!);
    const Dcs = CSK.dk[i]!, c = (Dcs - dh)/2;
    boltShape = <path d={`M${cx-dk},${y0} L${cx+dk},${y0} L${cx+r},${yk} L${cx-r},${yk} Z M${cx-r},${yk} L${cx-r},${yT} M${cx+r},${yk} L${cx+r},${yT}`} {...bolt} />;
    dims = <>
      {dimH(cx - X(Dcs/2), cx + X(Dcs/2), y0 - 18, hot(dimText("Dcs", `ϕ${f(Dcs)}`)), y0, y0)}
      {extR(cx + X(Dcs/2), y0)}{extR(cx + X(dh/2), Y(c))}
      {dimV(xd, y0, Y(c), f(c))}
      <text x={cx} y={Y(c) + 16} textAnchor="middle" fontSize={12} fontWeight={700} style={{ fill: "var(--tool)" }}>90°</text>
    </>;
  } else {
    const e = X(HEX.e[i]/2), yk = y0 - HEX.k[i]*sc;
    boltShape = <>
      <rect x={cx-e} y={yk} width={2*e} height={y0-yk} {...bolt} />
      <path d={`M${cx-r},${y0} L${cx-r},${yT} M${cx+r},${y0} L${cx+r},${yT}`} {...bolt} />
    </>;
    dims = dimH(cx - X(HEX.e[i]/2), cx + X(HEX.e[i]/2), y0 - headK*sc - 18, dimText("e", f(HEX.e[i])), y0 - headK*sc, y0 - headK*sc);
  }
  return (
    <Svg w={SW} h={SH} label={`${SIZES[i]} 체결부 단면도`}>
      <defs><ArrowMarker id={ar} /><Hatch id={hatch} /></defs>
      {[-1, 1].map(side => (
        <g key={side}>
          <polygon points={half(side)} fill="var(--steel-soft)" />
          <polygon points={half(side)} fill={`url(#${hatch})`} stroke="var(--steel)" strokeWidth={2} />
        </g>
      ))}
      {boltShape}
      <line x1={cx} x2={cx} y1={y0 - headK*sc - 14} y2={yT + 10} {...CENTER} />
      {dimH(cx - X(dh/2), cx + X(dh/2), yT + 24, dimText("d1", `ϕ${f(dh)}`), yB, yB)}
      {dims}
      {caption(SW/2, SH - 8, "단면 (판 두께는 그림용 · 점선 = 볼트)")}
    </Svg>
  );
}

/** 탭 구멍 단면도: 판(해칭, 드릴 벽까지) + 암나사 바깥지름(가는 선) + 118° 드릴 끝 */
export function TapSvg({ i, Le, Lt, Ld, blind }: { i: number; Le: number; Lt: number; Ld: number; blind: boolean }) {
  const ar = useSvgId("ar"), hatch = useSvgId("hatchT"), { dimH, dimV } = makeDims(ar);
  const d = D[i], dr = TAP.drill[i], R = d/2, rd = dr/2, Rc = 1.05*R;
  const cone = rd / Math.tan(59 * Math.PI/180);             // 118° 드릴 끝 원뿔 높이
  const T = blind ? Ld + cone + 0.5*d : Le;                 // 판 두께 (그림용)
  const Lth = blind ? Lt : T;                               // 나사가 깎인 깊이
  const SW = 600, SH = 330, cx = 230, xL = 40, xR = 420;
  const sc = Math.min(220 / T, 150 / d);
  const y0 = 60, yB = y0 + T*sc;
  const X = (r: number) => cx + r*sc, Xl = (r: number) => cx - r*sc, Y = (y: number) => y0 + y*sc;
  const c0 = Rc - rd;                                      // 45° 모따기 깊이
  let polys: string[];
  if(blind){
    const right: [number, number][] = [[Rc, 0], [rd, c0], [rd, Ld]];
    polys = [[`${xL},${y0}`, ...right.map(([r, y]) => `${Xl(r)},${Y(y)}`), `${cx},${Y(Ld + cone)}`,
      ...right.slice().reverse().map(([r, y]) => `${X(r)},${Y(y)}`), `${xR},${y0}`, `${xR},${yB}`, `${xL},${yB}`].join(' ')];
  } else {
    polys = [-1, 1].map(sd => {
      const xr = (r: number) => cx + sd*r*sc, xo = cx + sd*(cx - xL);
      return [`${xo},${y0}`, `${xr(Rc)},${y0}`, `${xr(rd)},${Y(c0)}`, `${xr(rd)},${yB}`, `${xo},${yB}`].join(' ');
    });
  }
  const yc = Y(Math.min(c0, Lth));
  const ext = (x1: number, y: number, x2: number) => <line x1={x1} x2={x2} y1={y} y2={y} {...EXT_THIN} />;
  const x1 = xR + 18, x2 = xR + 86;
  return (
    <Svg w={SW} h={SH} label={`${SIZES[i]} 탭 구멍 단면도`}>
      <defs><ArrowMarker id={ar} /><Hatch id={hatch} /></defs>
      {polys.map(p => (
        <g key={p}>
          <polygon points={p} fill="var(--steel-soft)" />
          <polygon points={p} fill={`url(#${hatch})`} stroke="var(--steel)" strokeWidth={2} />
        </g>
      ))}
      {/* 암나사 바깥지름 (가는 실선) + 완전 나사 끝 (굵은 선) */}
      <line x1={Xl(R)} x2={Xl(R)} y1={yc} y2={Y(Lth)} stroke="var(--tool)" strokeWidth={1} />
      <line x1={X(R)} x2={X(R)} y1={yc} y2={Y(Lth)} stroke="var(--tool)" strokeWidth={1} />
      {blind && <>
        <line x1={Xl(R)} x2={Xl(rd)} y1={Y(Lt)} y2={Y(Lt)} stroke="var(--tool)" strokeWidth={2} />
        <line x1={X(rd)} x2={X(R)} y1={Y(Lt)} y2={Y(Lt)} stroke="var(--tool)" strokeWidth={2} />
      </>}
      <line x1={cx} x2={cx} y1={y0 - 34} y2={yB + 12} {...CENTER} />
      {dimH(Xl(R), X(R), y0 - 18, `${SIZES[i]}×${f(PITCH[i])}`, y0, y0)}
      {blind ? <>
        {ext(xR, y0, x2 + 4)}{ext(X(R), Y(Lt), x1 + 4)}{ext(X(rd), Y(Ld), x2 + 4)}
        {dimV(x1, y0, Y(Lt), hot(dimText("나사", f(Lt))))}
        {dimV(x2, y0, Y(Ld), dimText("드릴", f(Ld)))}
        {dimH(Xl(rd), X(rd), (Y(Lt) + Y(Ld)) / 2 + 6, hot(`ϕ${f(dr)}`))}
        {caption(cx, Y(Ld + cone) + 18, "118°")}
      </> : <>
        {ext(xR, y0, xR + 22)}{ext(xR, yB, xR + 22)}
        {dimV(xR + 18, y0, yB, dimText("Le", f(Le)))}
        {dimH(Xl(rd), X(rd), yB + 24, hot(`ϕ${f(dr)}`), yB, yB)}
      </>}
      {caption(SW/2, SH - 8, "단면 (판 크기는 그림용 · 해칭 = 드릴 벽까지 · 주황 가는 선 = 암나사 바깥지름)")}
    </Svg>
  );
}
