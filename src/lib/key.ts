// 평행 키 · 키홈 규격 데이터와 계산 (ISO 773 / KS B 1311 / DIN 6885-1)
import { f } from "./format";
import type { Src } from "./source";

// ===================== 데이터 =====================
// 평행 키 및 키홈 ISO 773 / KS B 1311 / DIN 6885-1 (mm)
// d: 적용 축 지름 (dMin 초과 ~ dMax 이하, 규격에서 '참고' 값) · t1: 축 키홈 깊이 · t2: 보스 키홈 깊이 · L: 키 길이 범위
export type Key = { b: number; h: number; dMin: number; dMax: number; t1: number; t2: number; Lmin: number; Lmax: number };
export const KEYS: Key[] = ([
  // b,  h, dMin, dMax,  t1,   t2,  Lmin, Lmax
  [ 2,  2,   6,   8,  1.2,  1.0,    6,   20],
  [ 3,  3,   8,  10,  1.8,  1.4,    6,   36],
  [ 4,  4,  10,  12,  2.5,  1.8,    8,   45],
  [ 5,  5,  12,  17,  3.0,  2.3,   10,   56],
  [ 6,  6,  17,  22,  3.5,  2.8,   14,   70],
  [ 8,  7,  22,  30,  4.0,  3.3,   18,   90],
  [10,  8,  30,  38,  5.0,  3.3,   22,  110],
  [12,  8,  38,  44,  5.0,  3.3,   28,  140],
  [14,  9,  44,  50,  5.5,  3.8,   36,  160],
  [16, 10,  50,  58,  6.0,  4.3,   45,  180],
  [18, 11,  58,  65,  7.0,  4.4,   50,  200],
  [20, 12,  65,  75,  7.5,  4.9,   56,  220],
  [22, 14,  75,  85,  9.0,  5.4,   63,  250],
  [25, 14,  85,  95,  9.0,  5.4,   70,  280],
  [28, 16,  95, 110, 10.0,  6.4,   80,  320],
  [32, 18, 110, 130, 11.0,  7.4,   90,  360],
  [36, 20, 130, 150, 12.0,  8.4,  100,  400],
  [40, 22, 150, 170, 13.0,  9.4,  100,  400],
  [45, 25, 170, 200, 15.0, 10.4,  110,  450],
  [50, 28, 200, 230, 17.0, 11.4,  125,  500],
] as const).map(([b, h, dMin, dMax, t1, t2, Lmin, Lmax]) => ({b, h, dMin, dMax, t1, t2, Lmin, Lmax}));
// 키 길이 표준 계열 (ISO 773 / KS B 1311)
export const LSERIES = [6,8,10,12,14,16,18,20,22,25,28,32,36,40,45,50,56,63,70,80,90,100,110,125,140,160,180,200,220,250,280,320,360,400,450,500];
// 키홈 깊이 t1 · t2 허용차 (+값 / 0) — b 2~6: +0.1, 8~28: +0.2, 32~50: +0.3
export const tTol = (b: number) => b <= 6 ? 0.1 : b <= 28 ? 0.2 : 0.3;
// 키 모따기 s · 키홈 바닥 반지름 r (min, max) — ISO 773
export type Edge = { s: [number, number]; r: [number, number] };
export function edge(b: number): Edge {
  if(b <= 3)  return {s:[0.16,0.25], r:[0.08,0.16]};
  if(b <= 6)  return {s:[0.25,0.40], r:[0.16,0.25]};
  if(b <= 18) return {s:[0.40,0.60], r:[0.25,0.40]};
  if(b <= 28) return {s:[0.60,0.80], r:[0.40,0.60]};
  if(b <= 40) return {s:[1.00,1.20], r:[0.70,1.00]};
  return {s:[1.60,2.00], r:[1.20,1.60]};
}

// ISO 286-2 공차 (μm) — 치수 구간: ~3, 3~6, 6~10, 10~18, 18~30, 30~50 (키홈 폭 · 키 폭 · 키 높이용)
export const RNG = [3,6,10,18,30,50];
export const rIdx = (n: number) => RNG.findIndex(u => n <= u);
export type Dev = readonly [up: number, lo: number];
export type TolClass = 'h9' | 'h11' | 'H9' | 'D10' | 'N9' | 'JS9' | 'P9';
export const TOL: Record<TolClass, Dev[]> = {
  h9:  [[0,-25],[0,-30],[0,-36],[0,-43],[0,-52],[0,-62]],
  h11: [[0,-60],[0,-75],[0,-90],[0,-110],[0,-130],[0,-160]],
  H9:  [[25,0],[30,0],[36,0],[43,0],[52,0],[62,0]],
  D10: [[60,20],[78,30],[98,40],[120,50],[149,65],[180,80]],
  N9:  [[-4,-29],[0,-30],[0,-36],[0,-43],[0,-52],[0,-62]],
  JS9: [[12.5,-12.5],[15,-15],[18,-18],[21.5,-21.5],[26,-26],[31,-31]],
  P9:  [[-6,-31],[-12,-42],[-15,-51],[-18,-61],[-22,-74],[-26,-88]],
};
// 키 길이 공차 h14 (ISO 286-2, μm) — 구간 상한 3 ~ 500
export const H14_RNG = [3,6,10,18,30,50,80,120,180,250,315,400,500];
export const H14 = [250,300,360,430,520,620,740,870,1000,1150,1300,1400,1550];
export const tol = (cls: TolClass, n: number) => TOL[cls][rIdx(n)];

// 끼워맞춤 종류 (ISO 773 / KS B 1311)
export type FitKey = 'free' | 'normal' | 'close';
export const FITS: Record<FitKey, {name: string; shaft: TolClass; hub: TolClass; desc: string}> = {
  free:   {name:'활동형', shaft:'H9', hub:'D10', desc:'보스가 축 방향으로 미끄러지는 경우 (슬라이딩 기어, 클러치 등). 키는 축에 고정하고 보스 쪽에 틈새를 줍니다.'},
  normal: {name:'보통형', shaft:'N9', hub:'JS9', desc:'일반적인 고정 체결. 키를 축 홈에 가볍게 눌러 넣고 보스는 미끄럼 끼워맞춤으로 조립합니다.'},
  close:  {name:'조임형', shaft:'P9', hub:'P9', desc:'정역회전 · 충격 하중이 있는 경우. 축 · 보스 모두 죔새가 생겨 압입 조립합니다.'},
};

// ===================== 적용 규격 =====================
const KEY_STD = 'ISO 773 / KS B 1311 / DIN 6885-1';
const IT_SRC: Src = ['std', 'ISO 286-2 (KS B 0401)', '공차 등급 h9 · h11 · h14 · H9 · D10 · N9 · JS9 · P9 의 치수 허용차'];
export const SRC: Record<'key'|'grv'|'sec'|'tbl', Src[]> = {
  key: [
    ['std', KEY_STD, '키 호칭 b×h · 길이 L 범위 · 모따기 s · 키 모양 (양끝 둥근형 A / 양끝 네모형 B)'],
    ['std', 'ISO 773', '키 폭 b 공차 h9 · 키 높이 h 공차 h9 (정사각형) / h11 (직사각형) · 길이 L 공차 h14'],
    ['std', 'ISO 773 / KS B 1311', '키 길이 표준 계열'],
    IT_SRC,
  ],
  grv: [
    ['std', KEY_STD, '축 키홈 깊이 t1 · 보스 키홈 깊이 t2 · 깊이 허용차 · 키홈 바닥 반지름 r'],
    ['std', 'ISO 773 / KS B 1311', '키홈 폭 공차 — 활동형 H9 / D10 · 보통형 N9 / JS9 · 조임형 P9 / P9'],
    IT_SRC,
    ['calc', '계산', '키와 키홈 사이 틈새 · 죔새 (키 폭 h9 기준)'],
  ],
  sec: [
    ['std', KEY_STD, '적용 축 지름 범위 (규격표의 참고 값)'],
    ['calc', '계산', '도면 치수 d − t1 · d + t2 와 허용차'],
    ['calc', '계산 (일반 설계식)', '전단 응력 τ = 2T / (d·b·l) · 면압 p = 2T / (d·hc·l), hc = min(t1, h − t1), 유효 길이 l = L − b (A형) / L (B형)'],
    ['ref', '사용자 입력', '허용 전단 응력 τa · 허용 면압 pa — 기본값은 예시일 뿐, 재료 · 하중 조건에 맞게 입력'],
  ],
  tbl: [
    ['std', KEY_STD, 'b×h · 적용 축 지름(참고) · t1 · t2 · 깊이 허용차 · s · r · L 범위'],
    ['std', 'ISO 773 / KS B 1311', '선택한 끼워맞춤의 키홈 폭 공차'], IT_SRC,
  ],
};

// ===================== 계산 =====================
/** μm → mm 허용차 문자열 (+0.021 / −0.007 / 0) */
export const mm = (um: number) => um === 0 ? '0' : (um > 0 ? '+' : '−') + String(+(Math.abs(um)/1000).toFixed(4));
/** 허용차 쌍 표기: 대칭이면 ±, 아니면 "위 / 아래" (mm) */
export const devTxt = ([up, lo]: Dev) => up === -lo ? `±${String(+(up/1000).toFixed(4))}` : `${mm(up)} / ${mm(lo)}`;
/** 축 지름 d 에 맞는 키 인덱스 (dMin < d ≤ dMax), 없으면 -1 */
export const keyFor = (d: number) => KEYS.findIndex(r => d > r.dMin && d <= r.dMax);
/** 키 높이 공차: 정사각형 h9, 직사각형 h11 */
export const hCls = (K: Key): TolClass => K.b === K.h ? 'h9' : 'h11';
export const h14 = (L: number) => H14[H14_RNG.findIndex(u => L <= u)];

export const validLengths = (K: Key) => LSERIES.filter(L => L >= K.Lmin && L <= K.Lmax);
/** L 이 이 키의 길이 범위에 없으면 1.5d 에 가장 가까운 표준 길이로 바꿈 */
export function fixLength(K: Key, d: number, L: number) {
  const ls = validLengths(K);
  if(ls.includes(L)) return L;
  const target = 1.5 * d;
  return ls.reduce((a, b) => Math.abs(b - target) < Math.abs(a - target) ? b : a);
}
/** 키(h9)와 키홈 사이 틈새/죔새 (μm) */
export function fitText(grv: Dev, key: Dev) {
  const maxC = grv[0] - key[1], minC = grv[1] - key[0];
  if(minC >= 0) return `틈새 ${f(minC)} ~ ${f(maxC)}`;
  if(maxC <= 0) return `죔새 ${f(-maxC)} ~ ${f(-minC)}`;
  return `틈새 최대 ${f(maxC)} · 죔새 최대 ${f(-minC)}`;
}

export type Shape = 'round' | 'square';
/**
 * 강도 검토: 전단 τ = 2T/(d·b·l), 면압 p = 2T/(d·hc·l)
 * T: N·m, ta · pa: MPa. 입력이 양수가 아니거나 유효 길이가 0 이하면 null.
 */
export function strength(K: Key, d: number, shape: Shape, L: number, Tnm: number, ta: number, pa: number) {
  const T = Tnm * 1000;   // N·mm
  const l = shape === 'round' ? L - K.b : L, hc = Math.min(K.t1, K.h - K.t1);
  if(!(T > 0) || !(ta > 0) || !(pa > 0) || l <= 0) return null;
  const tau = 2*T / (d*K.b*l), p = 2*T / (d*hc*l);
  const lReq = Math.max(2*T / (d*K.b*ta), 2*T / (d*hc*pa)), LReq = lReq + (shape === 'round' ? K.b : 0);
  const fit = LSERIES.find(x => x >= LReq && x >= K.Lmin && x <= K.Lmax);
  return {l, hc, tau, p, LReq, fit, ok: tau <= ta && p <= pa};
}
