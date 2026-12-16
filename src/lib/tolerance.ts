// IT 공차 · 끼워맞춤 (KS B 0401 / ISO 286-1, 286-2) — 500 mm 이하
// 모든 치수 허용차는 μm. 값은 기존 tolerance.html 에서 그대로 옮김.

// ---------- 치수 구간 ----------
export const FINE = [3,6,10,14,18,24,30,40,50,65,80,100,120,140,160,180,200,225,250,280,315,355,400,450,500];
export const F2M  = [0,1,2,3,3,4,4,5,5,6,6,7,7,8,8,8,9,9,9,10,10,11,11,12,12];
export const MAIN = [3,6,10,18,30,50,80,120,180,250,315,400,500];
/** 13개 주구간 값 → 25개 세분구간으로 확장 */
const M = <T,>(a: T[]): T[] => F2M.map(i => a[i]);
const N = null;

export function fineIdx(d: number): number { if(!(d > 0) || d > 500) return -1; return FINE.findIndex(b => d <= b); }

// ---------- IT 기본 공차 (μm) ---------- [등급][주구간]
export const IT_TABLE: Record<number, number[]> = {
  1:[0.8,1,1,1.2,1.5,1.5,2,2.5,3.5,4.5,6,7,8],
  2:[1.2,1.5,1.5,2,2.5,2.5,3,4,5,7,8,9,10],
  3:[2,2.5,2.5,3,4,4,5,6,8,10,12,13,15],
  4:[3,4,4,5,6,7,8,10,12,14,16,18,20],
  5:[4,5,6,8,9,11,13,15,18,20,23,25,27],
  6:[6,8,9,11,13,16,19,22,25,29,32,36,40],
  7:[10,12,15,18,21,25,30,35,40,46,52,57,63],
  8:[14,18,22,27,33,39,46,54,63,72,81,89,97],
  9:[25,30,36,43,52,62,74,87,100,115,130,140,155],
  10:[40,48,58,70,84,100,120,140,160,185,210,230,250],
  11:[60,75,90,110,130,160,190,220,250,290,320,360,400],
  12:[100,120,150,180,210,250,300,350,400,460,520,570,630],
  13:[140,180,220,270,330,390,460,540,630,720,810,890,970],
  14:[250,300,360,430,520,620,740,870,1000,1150,1300,1400,1550],
  15:[400,480,580,700,840,1000,1200,1400,1600,1850,2100,2300,2500],
  16:[600,750,900,1100,1300,1600,1900,2200,2500,2900,3200,3600,4000],
};
const IT = (g: number, mi: number) => IT_TABLE[g][mi];

// ---------- 축 기초 허용차 ----------
// 위 치수허용차 es (a~h, 음수) — 세분구간
const SHAFT_ES: Record<string, number[]> = {
  a: [270,270,280,290,290,300,300,310,320,340,360,380,410,460,520,580,660,740,820,920,1050,1200,1350,1500,1650].map(v=>-v),
  b: [140,140,150,150,150,160,160,170,180,190,200,220,240,260,280,310,340,380,420,480,540,600,680,760,840].map(v=>-v),
  c: [60,70,80,95,95,110,110,120,130,140,150,170,180,200,210,230,240,260,280,300,330,360,400,440,480].map(v=>-v),
  d: M([20,30,40,50,65,80,100,120,145,170,190,210,230]).map(v=>-v),
  e: M([14,20,25,32,40,50,60,72,85,100,110,125,135]).map(v=>-v),
  f: M([6,10,13,16,20,25,30,36,43,50,56,62,68]).map(v=>-v),
  g: M([2,4,5,6,7,9,10,12,14,15,17,18,20]).map(v=>-v),
  h: M([0,0,0,0,0,0,0,0,0,0,0,0,0]),
};
// 아래 치수허용차 ei (m~zc, 양수) — 세분구간, null = 규정 없음
const SHAFT_EI: Record<string, (number | null)[]> = {
  m: M([2,4,6,7,8,9,11,13,15,17,20,21,23]),
  n: M([4,8,10,12,15,17,20,23,27,31,34,37,40]),
  p: M([6,12,15,18,22,26,32,37,43,50,56,62,68]),
  r: [10,15,19,23,23,28,28,34,34,41,43,51,54,63,65,68,77,80,84,94,98,108,114,126,132],
  s: [14,19,23,28,28,35,35,43,43,53,59,71,79,92,100,108,122,130,140,158,170,190,208,232,252],
  t: [N,N,N,N,N,N,41,48,54,66,75,91,104,122,134,146,166,180,196,218,240,268,294,330,360],
  u: [18,23,28,33,33,41,48,60,70,87,102,124,144,170,190,210,236,258,284,315,350,390,435,490,540],
  v: [N,N,N,N,39,47,55,68,81,102,120,146,172,202,228,252,284,310,340,385,425,475,530,595,660],
  x: [20,28,34,40,45,54,64,80,97,122,146,178,210,248,280,310,350,385,425,475,525,590,660,740,820],
  y: [N,N,N,N,N,63,75,94,114,144,174,214,254,300,340,380,425,470,520,580,650,730,820,920,1000],
  z: [26,35,42,50,60,73,88,112,136,172,210,258,310,365,415,465,520,575,640,710,790,900,1000,1100,1250],
  za:[32,42,52,64,77,98,118,148,180,226,274,335,400,470,535,600,670,740,820,920,1000,1150,1300,1450,1600],
  zb:[40,50,67,90,108,136,160,200,242,300,360,445,525,620,700,780,880,960,1050,1200,1300,1500,1650,1850,2100],
  zc:[60,80,97,130,150,188,218,274,325,405,480,585,690,800,900,1000,1150,1250,1350,1550,1700,1900,2100,2400,2600],
};
const K_EI = [0,1,1,1,2,2,2,3,3,4,4,4,5];       // k (IT4~IT7), 주구간
const J_SHAFT_EI: Record<number, number[]> = {   // j 의 ei, 주구간
  5:[-2,-2,-2,-3,-4,-5,-7,-9,-11,-13,-16,-18,-20],
  6:[-2,-2,-2,-3,-4,-5,-7,-9,-11,-13,-16,-18,-20],
  7:[-4,-4,-5,-6,-8,-10,-12,-15,-18,-21,-26,-28,-32],
};
const J_HOLE_ES: Record<number, number[]> = {    // J 의 ES, 주구간
  6:[2,5,5,6,8,10,13,16,18,22,25,29,33],
  7:[4,6,8,10,12,14,18,22,26,30,36,39,43],
  8:[6,10,12,15,20,24,28,34,41,47,55,60,66],
};

export const SHAFT_LETTERS = ['a','b','c','d','e','f','g','h','j','js','k','m','n','p','r','s','t','u','v','x','y','z','za','zb','zc'];
export const HOLE_LETTERS  = SHAFT_LETTERS.map(s => s.toUpperCase());
export const GRADES = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16];

/** 치수 허용차 (μm): up = 위(ES/es), lo = 아래(EI/ei), it = IT 공차 */
export type Dev = { up: number; lo: number; it: number; error?: undefined };
export type DevResult = Dev | { error: string };

/** 축: {up: es, lo: ei} (μm) 또는 {error} */
export function shaftDev(L: string, G: number, d: number): DevResult {
  const fi = fineIdx(d); if(fi < 0) return {error:'지름 범위(0 초과 500 이하)를 벗어났습니다.'};
  const mi = F2M[fi], it = IT(G, mi);
  if(L === 'js') return {up: it/2, lo: -it/2, it};
  if(SHAFT_ES[L]){ const es = SHAFT_ES[L][fi]; return {up: es, lo: es - it, it}; }
  let ei: number;
  if(L === 'j'){
    if(!J_SHAFT_EI[G]) return {error:'축 j 는 IT5~IT7 만 정의됩니다. (js 사용 권장)'};
    ei = J_SHAFT_EI[G][mi];
  } else if(L === 'k'){
    ei = (G >= 4 && G <= 7 && fi > 0) ? K_EI[mi] : 0;
  } else {
    const v = SHAFT_EI[L]?.[fi];
    if(v == null) return {error:`축 ${L} 는 ϕ${d} 구간에서 규정되어 있지 않습니다.`};
    ei = v;
  }
  return {up: ei + it, lo: ei, it};
}

/** 구멍: {up: ES, lo: EI} (μm) 또는 {error} — 축 기초 허용차에서 ISO 286-1 규칙으로 유도 */
export function holeDev(L: string, G: number, d: number): DevResult {
  const fi = fineIdx(d); if(fi < 0) return {error:'지름 범위(0 초과 500 이하)를 벗어났습니다.'};
  const mi = F2M[fi], it = IT(G, mi);
  const l = L.toLowerCase();
  if(l === 'js') return {up: it/2, lo: -it/2, it};
  if(SHAFT_ES[l]){ const EI = 0 - SHAFT_ES[l][fi]; return {up: EI + it, lo: EI, it}; }   // 0 − es (−0 방지)
  // Δ = ITn − IT(n−1), 3 mm 이하는 0
  const delta = (fi === 0 || G < 3) ? 0 : IT(G, mi) - IT(G - 1, mi);
  let ES: number;
  if(l === 'j'){
    if(!J_HOLE_ES[G]) return {error:'구멍 J 는 IT6~IT8 만 정의됩니다. (JS 사용 권장)'};
    ES = J_HOLE_ES[G][mi];
  } else if(l === 'k'){
    ES = (G <= 8 && fi > 0) ? -K_EI[mi] + delta : 0;
  } else if(l === 'm'){
    ES = -(SHAFT_EI.m[fi] as number) + (G <= 8 ? delta : 0);
  } else if(l === 'n'){
    ES = G <= 8 ? -(SHAFT_EI.n[fi] as number) + delta : (fi === 0 ? -4 : 0);
  } else {
    const ei = SHAFT_EI[l]?.[fi];
    if(ei == null) return {error:`구멍 ${L} 는 ϕ${d} 구간에서 규정되어 있지 않습니다.`};
    ES = -ei + (G <= 7 ? delta : 0);
  }
  return {up: ES, lo: ES - it, it};
}

export type FitType = 'clear' | 'trans' | 'inter';
export type Fit = { maxClear: number; minClear: number; type: FitType };

export function analyzeFit(h: Dev, s: Dev): Fit {
  const maxClear = h.up - s.lo;   // ES - ei
  const minClear = h.lo - s.up;   // EI - es
  const type: FitType = minClear >= 0 ? 'clear' : (maxClear <= 0 ? 'inter' : 'trans');
  return {maxClear, minClear, type};
}

// ---------- 프리셋 ----------
export const PRESETS: Record<FitType, {name: string; items: [string, string, string][]}> = {
  clear: {name:'헐거운 끼워맞춤', items:[
    ['H11','c11','큰 틈새 · 조립 쉬움, 정밀도 낮은 부품'],
    ['H9','d9','느슨한 회전 · 고온·고속 축받이'],
    ['H8','f7','보통 회전 · 윤활 미끄럼 베어링'],
    ['H7','f7','회전 · 일반 기계 축'],
    ['H7','g6','정밀 미끄럼 · 정밀 회전, 슬라이딩 핀'],
    ['H7','h6','위치결정 헐거움 · 손 조립, 분해 쉬움'],
  ]},
  trans: {name:'중간 끼워맞춤', items:[
    ['H7','js6','가벼운 중간 · 고무망치로 조립'],
    ['H7','k6','위치결정 · 기어, 풀리, 베어링 내륜'],
    ['H7','m6','약간 단단 · 분해 가능한 고정'],
    ['H7','n6','단단한 중간 · 프레스 조립'],
  ]},
  inter: {name:'억지 끼워맞춤', items:[
    ['H7','p6','가벼운 억지 · 위치결정 압입'],
    ['H7','r6','보통 억지 · 토크 전달 압입'],
    ['H7','s6','중간 억지 · 영구 결합, 수축 끼움'],
    ['H7','u6','강한 억지 · 열박음'],
  ]},
};
export const TYPE_NAME: Record<FitType, string> = {clear:'헐거운 끼워맞춤', trans:'중간 끼워맞춤', inter:'억지 끼워맞춤'};
export const TYPE_COLOR: Record<FitType, string> = {clear:'var(--clear)', trans:'var(--trans)', inter:'var(--inter)'};

/** 'H7' → ['H', 7] */
export const parse = (code: string): [string, number] => { const m = code.match(/^([A-Za-z]+)(\d+)$/)!; return [m[1], +m[2]]; };

export function rangeText(d: number): string {
  const fi = fineIdx(d); if(fi < 0) return '';
  const mi = F2M[fi];
  return mi === 0 ? '치수 구간: 3 mm 이하' : `치수 구간: ${MAIN[mi-1]} 초과 ~ ${MAIN[mi]} 이하 (mm)`;
}

// ---------- 포맷 ----------
export function fmtNum(v: number): string { return Number.isInteger(v) ? String(v) : String(+v.toFixed(1)); }
/** μm 부호 표기: +12, −7, 0 */
export const um = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '') + fmtNum(Math.abs(v));
/** μm → mm 부호 표기: +0.021, −0.0065 */
export function mmDev(v: number): string { if(v === 0) return '0'; return (v > 0 ? '+' : '−') + (Math.abs(v)/1000).toFixed(Math.abs(v)%1 ? 4 : 3); }
/** 기준 치수 + 허용차 → 허용 치수 (mm) */
export function mmSize(d: number, v: number): string { const x = d + v/1000; return (+x.toFixed(4)).toFixed(Math.abs(v)%1 ? 4 : 3); }
export const dStr = (d: number) => String(+d);
