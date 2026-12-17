// 볼트 · 렌치 규격 데이터와 계산 (M2 ~ M24, 미터 보통 나사)
// 배열은 모두 호칭 인덱스 i (SIZES / D / PITCH) 순서. null = 규격에 값 없음.
import type { Src } from "./source";

// ===================== 데이터 =====================
export const SIZES = ['M2','M2.5','M3','M4','M5','M6','M8','M10','M12','M16','M20','M24'];
export const D     = [2,2.5,3,4,5,6,8,10,12,16,20,24];
export const PITCH = [0.4,0.45,0.5,0.7,0.8,1,1.25,1.5,1.75,2,2.5,3];
// 볼트 구멍 지름 (ISO 273 중급)
export const CLEAR = [2.4,2.9,3.4,4.5,5.5,6.6,9,11,13.5,17.5,22,26];
export const CLEAR_F = [2.2,2.7,3.2,4.3,5.3,6.4,8.4,10.5,13,17,21,25];   // ISO 273 정밀 (fine)
export const CLEAR_C = [2.6,3.1,3.6,4.8,5.8,7,10,12,14.5,18.5,24,28];    // ISO 273 거침 (coarse)

// 육각머리 볼트 ISO 4014 / 4017 (KS B 1002)
export const HEX = {
  s: [4,5,5.5,7,8,10,13,16,18,24,30,36],
  k: [1.4,1.7,2,2.8,3.5,4,5.3,6.4,7.5,10,12.5,15],
  e: [4.32,5.45,6.01,7.66,8.79,11.05,14.38,17.77,20.03,26.75,33.53,39.98],
  oldS: {M10:17, M12:19} as Record<string, number>,      // KS/JIS 구규격 맞변거리
  torque: [0.35,0.65,1.3,3.0,5.9,10,25,49,85,210,410,710], // 8.8, μ≈0.12 참고 토크 (N·m)
};
// 육각구멍 접시머리 볼트 ISO 10642:2004 (M24 는 DIN 7991 참고값)
// M2 · M2.5 는 ISO 10642 / DIN 7991 범위 밖 → null (접시머리 선택 불가)
type N = number | null;
export const CSK: Record<'dk'|'dkMin'|'k'|'s'|'t'|'b', N[]> = {
  dk:   [null,null,6.72,8.96,11.20,13.44,17.92,22.40,26.88,33.60,40.32,48],
  dkMin:[null,null,5.54,7.53,9.43,11.34,15.24,19.22,23.12,29.01,36.05,null],
  k:    [null,null,1.86,2.48,3.1,3.72,4.96,6.2,7.44,8.8,10.16,14],
  s:    [null,null,2,2.5,3,4,5,6,8,10,12,14],
  t:    [null,null,1.1,1.5,1.9,2.2,3,3.6,4.3,4.8,5.6,null],
  b:    [null,null,18,20,22,24,28,32,36,44,52,null],
};
// 육각구멍붙이 볼트 (육각렌치 볼트) ISO 4762 (KS B 1003)
export const SOC = {
  dk: [3.8,4.5,5.5,7,8.5,10,13,16,18,24,30,36],
  k:  [2,2.5,3,4,5,6,8,10,12,16,20,24],
  s:  [1.5,2,2.5,3,4,5,6,8,10,14,17,19],
  t:  [1,1.1,1.3,2,2.5,3,4,5,6,8,10,12],
  b:  [16,17,18,20,22,24,28,32,36,44,52,60],
  cbD:[4.3,5,6.5,8,9.5,11,14,17.5,20,26,32,39],          // 카운터보어 지름 (JIS 관용 참고)
  cbH:[2.3,2.8,3.3,4.4,5.4,6.5,8.6,10.8,13,17.5,21.5,25.5], // 카운터보어 깊이 (참고)
  torque:[0.6,1.1,2.1,4.9,9.8,17,41,81,140,350,690,1190],  // 12.9, μ≈0.12 참고 토크 (N·m)
};
// L형 육각렌치 ISO 2936:2001 (맞변거리 s 로 찾음)
export type HexKey = { smin: number; emin: number; l1: number; l1L: N; l1X: N; l2: number };
export const HEXKEY: Record<number, HexKey> = {
  1.5:{smin:1.46, emin:1.70,  l1:46.5, l1L:63.5, l1X:91.5,  l2:15.5},
  2:  {smin:1.96, emin:2.18,  l1:52,   l1L:77,   l1X:102,   l2:18},
  2.5:{smin:2.46, emin:2.75,  l1:58.5, l1L:87.5, l1X:114.5, l2:20.5},
  3:  {smin:2.96, emin:3.31,  l1:66,   l1L:93,   l1X:129,   l2:23},
  4:  {smin:3.95, emin:4.44,  l1:74,   l1L:104,  l1X:144,   l2:29},
  5:  {smin:4.95, emin:5.58,  l1:85,   l1L:120,  l1X:165,   l2:33},
  6:  {smin:5.95, emin:6.71,  l1:96,   l1L:141,  l1X:186,   l2:38},
  8:  {smin:7.94, emin:8.97,  l1:108,  l1L:158,  l1X:208,   l2:44},
  10: {smin:9.94, emin:11.23, l1:122,  l1L:180,  l1X:234,   l2:50},
  12: {smin:11.89,emin:13.44, l1:137,  l1L:202,  l1X:262,   l2:57},
  14: {smin:13.89,emin:15.70, l1:154,  l1L:229,  l1X:294,   l2:70},
  17: {smin:16.89,emin:19.09, l1:177,  l1L:262,  l1X:337,   l2:80},
  19: {smin:18.87,emin:21.32, l1:199,  l1L:null, l1X:null,  l2:89},
};
// 탭 구멍 (미터 보통 나사 암나사, 절삭 탭)
export const TAP = {
  drill: [1.6,2.05,2.5,3.3,4.2,5,6.8,8.5,10.2,14,17.5,21],          // 탭 드릴 지름 (ISO 2306)
  td1:   [112,125,140,180,200,236,265,300,335,375,450,500],          // 내경 공차 TD1, 6H (ISO 965-1, μm)
};
export const d1min = (i: number) => D[i] - 1.082532*PITCH[i];           // 암나사 내경 D1 기준 = D − 1.0825P (ISO 965-1, 6H 의 하한)
export const d1max = (i: number) => d1min(i) + TAP.td1[i]/1000;         // D1 max, 6H (ISO 965-2)
// 최소 체결 길이 Le = k·d (관용 경험값, 규격 아님)
export type Mat = 'steel' | 'cast' | 'alu';
export const TAP_MAT: Record<Mat, {name: string; k: number}> = {steel:{name:'강', k:1.0}, cast:{name:'주철', k:1.5}, alu:{name:'알루미늄 · 연질', k:2.0}};
export const up05 = (v: number) => Math.ceil(v*2 - 1e-9) / 2;          // 0.5 mm 단위 올림
export function tapDims(i: number, mat: Mat) {
  const d = D[i], P = PITCH[i], Le = up05(TAP_MAT[mat].k * d);
  const Lt = up05(Le + 2*P);      // 완전 나사 깊이 (볼트 끝 불완전나사부 여유 ≈ 2P, 관용)
  const Ld = up05(Lt + 4*P);      // 드릴 깊이 (탭 모따기 불완전나사부 + 칩 여유 ≈ 4P, 관용)
  return {Le, Lt, Ld};
}

// 콤비네이션 스패너 전체 길이 (mm) – 시판품 카탈로그 값 (규격값 아님, 2026-12 조사). 없는 크기는 그 계열에 없음
export const SPANNER_MAKERS: {name: string; len: Record<number, number>}[] = [
  // GEDORE No. 7 (DIN 3113 A) — 유통사(Toolteam · Fabory · Hoffmann · Klium)에 실린 GEDORE 품번 자료
  {name:'GEDORE 7', len:{4:85, 5:92, 5.5:92, 7:110, 8:120, 10:140, 13:170, 16:200, 18:220, 24:282, 30:340, 36:460}},
  // STAHLWILLE OPEN-BOX 13 (stahlwille.com), 4 · 5 mm 는 소형 계열 OPEN-BOX 16
  {name:'STAHLWILLE 13', len:{4:85, 5:95, 5.5:100, 7:110, 8:115, 10:125, 13:160, 16:180, 18:200, 24:280, 30:330, 36:460}},
  // HAZET 600N (hazet.de "Dimension"), 5.5 mm 부터
  {name:'HAZET 600N', len:{5.5:105, 7:118.5, 8:130, 10:154.5, 13:193, 16:230.5, 18:255, 24:328, 30:405.5, 36:460}},
  // KTC MS2 (ktc.jp 카탈로그 L)
  {name:'KTC MS2', len:{4:80, 5:90, 5.5:96, 7:111, 8:126, 10:151, 13:188, 16:215, 18:241, 24:337, 30:446, 36:501}},
];
/** 맞변거리 s 의 시판 콤비네이션 스패너 길이 범위 [최소, 최대] (mm) */
export function spannerLen(s: number): [number, number] {
  const v = SPANNER_MAKERS.map(m => m.len[s]).filter((x): x is number => x != null);
  return [Math.min(...v), Math.max(...v)];
}
// 스패너 머리 최대 외형 (ISO 3318:2016 Table 1, 맞변거리 s 로 찾음, mm, 최댓값)
// b1 = 오픈 쪽 머리 폭, b2 = 링(박스) 쪽 머리 외경. 양구 · 링 · 콤비네이션 스패너 공통
export const SPANNER_HEAD: Record<number, {b1: number; b2: number}> = {
  4:{b1:15, b2:8}, 5:{b1:18, b2:10}, 5.5:{b1:19, b2:10.5}, 7:{b1:22, b2:12.5}, 8:{b1:24, b2:14},
  10:{b1:28, b2:17}, 13:{b1:34, b2:21.5}, 16:{b1:41, b2:26}, 17:{b1:42, b2:27}, 18:{b1:45, b2:29},
  19:{b1:47, b2:31}, 24:{b1:57, b2:38}, 30:{b1:70, b2:47}, 36:{b1:83, b2:56},
};
export const LENGTHS = [3,4,5,6,8,10,12,16,20,25,30,35,40,45,50,55,60,65,70,80,90,100,110,120,130,140,150,160,180,200];

// ===================== 적용 규격 (섹션별) =====================
export type BoltType = 'hex' | 'soc' | 'csk';
const PITCH_SRC: Src = ['std', 'ISO 261 / 262 (KS B 0201)', '나사 피치 P — 미터 보통 나사'];
const HOLE_SRC: Src  = ['std', 'ISO 273', '볼트 구멍 지름 — 정밀 / 중급 / 거침'];
const KEY_SRC: Src   = ['std', 'ISO 2936:2001', 'L형 육각렌치 s(min) · e(min) · 긴 팔 l1(표준/롱/엑스트라롱) · 짧은 팔 l2'];
export const SRC: Record<'bolt'|'wr'|'hole'|'tbl', Record<BoltType, Src[]>> = {
  bolt: {
    hex: [
      ['std', 'ISO 4014 (부분나사) / ISO 4017 (전나사), KS B 1002', '맞변거리 s · 머리 높이 k · 대각거리 e(min)'],
      ['std', 'ISO 4014', '나사부 길이 b = 2d + 6 (L ≤ 125), 2d + 12 (125 < L ≤ 200) · 전나사 판정'],
      PITCH_SRC, ['std', 'ISO 273', '볼트 구멍 (중급)'],
    ],
    soc: [
      ['std', 'ISO 4762 (KS B 1003)', '머리 지름 dk(max) · 머리 높이 k(max) · 육각구멍 s · 구멍 깊이 t(min) · 나사부 길이 b'],
      PITCH_SRC, ['std', 'ISO 273', '볼트 구멍 (중급)'],
    ],
    csk: [
      ['std', 'ISO 10642:2004', '머리 지름 dk(이론 max / 실제 min) · 머리 높이 k(max) · 육각구멍 s · 구멍 깊이 t(min) · 나사부 길이 b · 접시 각도 90° (M3 ~ M20, M2 · M2.5 는 규격 없음)'],
      ['ref', 'DIN 7991', 'M24 머리 치수 (ISO 10642 범위 밖) — t, b, dk(min) 값 없음'],
      ['calc', '계산', 'M24 나사부 길이 b = 2d + 12'],
      PITCH_SRC, ['std', 'ISO 273', '볼트 구멍 (중급)'],
    ],
  },
  wr: {
    hex: [
      ['std', 'ISO 4014 / 4017', '렌치 호칭 = 볼트 맞변거리 s, 물리는 대각 e(min)'],
      ['ref', 'KS / JIS 구규격', 'M10 = 17 mm, M12 = 19 mm 맞변거리'],
      ['std', 'ISO 3318:2016', '스패너 머리 최대 외형 — 오픈 쪽 머리 폭 b1 · 링 쪽 외경 b2 (양구 · 링 · 콤비네이션 스패너)'],
      ['ref', '시판품 카탈로그', '콤비네이션 스패너 전체 길이 — GEDORE 7 · STAHLWILLE 13 · HAZET 600N · KTC MS2 의 최소 ~ 최대 (규격값 아님)'],
      ['ref', '일반 참고표', '체결 토크 — 강도 구분 8.8, 마찰계수 μ ≈ 0.12 (규격값 아님)'],
    ],
    soc: [
      ['std', 'ISO 4762', '렌치 호칭 = 볼트 육각구멍 s'], KEY_SRC,
      ['ref', '일반 참고표', '체결 토크 — 강도 구분 12.9, 마찰계수 μ ≈ 0.12 (규격값 아님)'],
    ],
    csk: [
      ['std', 'ISO 10642', '렌치 호칭 = 볼트 육각구멍 s (M24 는 DIN 7991)'], KEY_SRC,
    ],
  },
  hole: {
    hex: [
      HOLE_SRC,
      ['std', 'ISO 4014 / 4017', '그림의 머리 대각 e · 머리 높이 k'],
    ],
    soc: [
      HOLE_SRC,
      ['ref', 'JIS 관용 참고값', '카운터보어 지름 D · 깊이 H (특정 규격 원문과 대조하지 않음)'],
      ['std', 'ISO 4762', '머리 지름 dk(max) · 머리 높이 k(max)'],
      ['calc', '계산', '머리 묻힘 H − k · 머리 옆 틈새 (D − dk) / 2'],
    ],
    csk: [
      HOLE_SRC,
      ['std', 'ISO 10642', '머리 지름 dk(이론 max / 실제 min) · 머리 높이 k(max)'],
      ['calc', '계산 (ISO 10642 기준)', '카운터싱크 지름 Dcs = dk 이론 max, 각도 90° (별도 카운터싱크 규격표 아님)'],
      ['calc', '계산', '원뿔 깊이 (Dcs − d1) / 2 · 머리 최대 들어감 (Dcs − dk min) / 2'],
    ],
  },
  tbl: {
    hex: [
      ['std', 'ISO 4014 / 4017', '렌치 s · 머리 높이 k · 대각 e(min)'], PITCH_SRC, HOLE_SRC,
      ['ref', '일반 참고표', '참고 토크 (8.8, μ ≈ 0.12)'],
    ],
    soc: [
      ['std', 'ISO 4762', '머리 지름 dk · 머리 높이 k · 육각렌치 s · 구멍 깊이 t'], PITCH_SRC,
      ['std', 'ISO 2936', 'L렌치 l1 × l2 (표준 길이)'], ['std', 'ISO 273', '볼트 구멍 (중급)'],
      ['ref', 'JIS 관용 참고값', '카운터보어 D × H'], ['ref', '일반 참고표', '참고 토크 (12.9, μ ≈ 0.12)'],
    ],
    csk: [
      ['std', 'ISO 10642', '머리 지름 dk(이론 max) · 머리 높이 k · 육각렌치 s · 구멍 깊이 t (M24 는 DIN 7991)'], PITCH_SRC,
      ['std', 'ISO 2936', 'L렌치 l1 × l2 (표준 길이)'], ['std', 'ISO 273', '볼트 구멍 (중급)'],
      ['calc', '계산', '카운터싱크 지름 = dk 이론 max, 90°'],
    ],
  },
};
export const TAP_SRC: Src[] = [
  ['std', 'ISO 2306', '탭 드릴 지름 (미터 보통 나사, 절삭 탭)'],
  ['std', 'ISO 965-1 / 965-2', '암나사 내경 D1 = D − 1.0825P (min) · 공차역 6H 의 D1 max'],
  PITCH_SRC,
  ['ref', '관용 경험값', '최소 체결 길이 Le — 강 1.0d · 주철 1.5d · 알루미늄/연질 2.0d (규격값 아님)'],
  ['calc', '관용 경험식', '완전 나사 깊이 = Le + 2P · 드릴 깊이 = 완전 나사 깊이 + 4P (0.5 mm 단위 올림)'],
  ['ref', '관용', '드릴 끝 각 118° · 입구 모따기 90° × ϕ(1.0 ~ 1.05)D'],
];

// ===================== 계산 =====================
export const cskOk = (i: number) => CSK.dk[i] != null;   // 접시머리 규격 존재 여부 (M2 · M2.5 없음)
export const M3_IDX = SIZES.indexOf('M3');
/** 접시머리에서 고를 수 없는 호칭이면 true */
export const sizeOff = (type: BoltType, i: number) => type === 'csk' && !cskOk(i);
export const CSK_OFF_MSG = '접시머리 볼트(ISO 10642)는 M3 부터 규격이 있습니다';

export type Thread = { full: boolean; b: number };
export function hexThread(i: number, L: number): Thread {   // ISO 4014 나사부 길이 b
  const d = D[i]; const b = L <= 125 ? 2*d + 6 : 2*d + 12;
  return L <= b + 2*PITCH[i] ? {full:true, b:L} : {full:false, b};
}
export function cskThread(i: number, L: number): Thread {
  const b = CSK.b[i] ?? 2*D[i] + 12;
  const shank = L - CSK.k[i]!;
  return shank <= b ? {full:true, b:shank} : {full:false, b};
}
export function socThread(i: number, L: number): Thread {
  const b = SOC.b[i];
  return L <= b ? {full:true, b:L} : {full:false, b};
}
export const thread = (type: BoltType, i: number, L: number) =>
  type === 'hex' ? hexThread(i, L) : type === 'soc' ? socThread(i, L) : cskThread(i, L);

/** 그림용 길이 L 의 선택지 (호칭 · 종류에 따라) */
export function validLengths(type: BoltType, i: number) {
  const d = D[i];
  const min = type === 'csk' ? Math.max(8, CSK.k[i]! + d) : Math.max(d < 3 ? 3 : 6, 1.5*d);
  const max = d < 3 ? 10*d : Math.max(60, 8*d);   // M2 ≤ 20, M2.5 ≤ 25 (ISO 4762 길이 범위)
  return LENGTHS.filter(L => L >= min && L <= max);
}
/** L 이 선택지에 없으면 4d 에 가장 가까운 길이로 바꿈 */
export function fixLength(type: BoltType, i: number, L: number) {
  const ls = validLengths(type, i);
  if(ls.includes(L)) return L;
  const target = 4 * D[i];
  return ls.reduce((a, b) => Math.abs(b - target) < Math.abs(a - target) ? b : a);
}
