import { describe, expect, it } from "vitest";
import {
  CLEAR, CLEAR_C, CLEAR_F, CSK, D, d1max, d1min, fixLength, HEX, HEXKEY, hexThread, cskThread, PITCH,
  SIZES, SOC, socThread, SPANNER_HEAD, SPANNER_MAKERS, spannerLen, TAP, tapDims, validLengths,
} from "./bolt";

const idx = (s: string) => SIZES.indexOf(s);

describe("볼트 데이터 일관성", () => {
  it("호칭별 배열 길이가 모두 같다", () => {
    const arrs = [D, PITCH, CLEAR, CLEAR_F, CLEAR_C, HEX.s, HEX.k, HEX.e, HEX.torque, ...Object.values(SOC), ...Object.values(CSK), TAP.drill, TAP.td1];
    for (const a of arrs) expect(a).toHaveLength(SIZES.length);
  });
  it("볼트 구멍 정밀 < 중급 < 거침, 모두 d 보다 크다", () => {
    SIZES.forEach((_, i) => {
      expect(CLEAR_F[i]).toBeGreaterThan(D[i]);
      expect(CLEAR[i]).toBeGreaterThan(CLEAR_F[i]);
      expect(CLEAR_C[i]).toBeGreaterThan(CLEAR[i]);
    });
  });
  it("렌치 크기마다 육각렌치 · 스패너 데이터가 있다", () => {
    for (const s of SOC.s) expect(HEXKEY[s]).toBeDefined();
    for (const s of CSK.s) if (s != null) expect(HEXKEY[s]).toBeDefined();
    for (const s of HEX.s) {
      const [lo, hi] = spannerLen(s);
      expect(Number.isFinite(lo) && lo <= hi).toBe(true);
    }
    for (const s of [...HEX.s, ...Object.values(HEX.oldS)]) expect(SPANNER_HEAD[s]).toBeDefined();
  });
  it("제조사별 스패너 길이는 크기가 커질수록 길어진다", () => {
    for (const m of SPANNER_MAKERS) {
      const v = HEX.s.map(s => m.len[s]).filter(x => x != null);
      for (let k = 1; k < v.length; k++) expect(v[k]).toBeGreaterThanOrEqual(v[k-1]);
    }
  });
  it("스패너 머리 외형은 ISO 3318 근사식 b1 ≈ 2.1s + 7, b2 ≈ 1.5s + 2 를 따른다", () => {
    for (const [s, {b1, b2}] of Object.entries(SPANNER_HEAD)) {
      expect(Math.abs(b1 - (2.1*+s + 7))).toBeLessThanOrEqual(1.5);
      expect(Math.abs(b2 - (1.5*+s + 2))).toBeLessThanOrEqual(1.5);
    }
  });
  it("탭 드릴은 암나사 내경 D1 범위 안 (6H)", () => {
    SIZES.forEach((_, i) => {
      expect(TAP.drill[i]).toBeGreaterThanOrEqual(+d1min(i).toFixed(2) - 0.01);
      expect(TAP.drill[i]).toBeLessThanOrEqual(d1max(i));
    });
  });
});

describe("볼트 계산", () => {
  it("암나사 내경 D1 (ISO 965): M8 6.647 ~ 6.912", () => {
    expect(+d1min(idx("M8")).toFixed(3)).toBe(6.647);
    expect(+d1max(idx("M8")).toFixed(3)).toBe(6.912);
  });
  it("탭 깊이: Le = k·d, 나사 = Le + 2P, 드릴 = 나사 + 4P (0.5 올림)", () => {
    expect(tapDims(idx("M8"), "steel")).toEqual({ Le: 8, Lt: 10.5, Ld: 15.5 });
    expect(tapDims(idx("M10"), "cast")).toEqual({ Le: 15, Lt: 18, Ld: 24 });
    expect(tapDims(idx("M3"), "alu")).toEqual({ Le: 6, Lt: 7, Ld: 9 });
  });
  it("나사부 길이 b", () => {
    expect(hexThread(idx("M8"), 30)).toEqual({ full: false, b: 22 });
    expect(hexThread(idx("M8"), 20)).toEqual({ full: true, b: 20 });
    expect(hexThread(idx("M8"), 150)).toEqual({ full: false, b: 28 });
    expect(socThread(idx("M8"), 40)).toEqual({ full: false, b: 28 });
    expect(cskThread(idx("M8"), 30).full).toBe(true);
    expect(cskThread(idx("M24"), 120)).toEqual({ full: false, b: 60 });   // M24: b = 2d + 12
  });
  it("길이 선택지와 보정", () => {
    expect(validLengths("hex", idx("M2"))).toEqual([3, 4, 5, 6, 8, 10, 12, 16, 20]);
    expect(fixLength("csk", idx("M3"), 3)).toBe(12);
    expect(fixLength("hex", idx("M8"), 30)).toBe(30);
  });
});
