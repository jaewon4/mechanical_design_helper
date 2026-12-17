import { describe, expect, it } from "vitest";
import { holeDev, shaftDev, type Dev as TolDev } from "./tolerance";
import { devTxt, fitText, H14, H14_RNG, KEYS, keyFor, LSERIES, RNG, strength, tol, type TolClass } from "./key";

describe("키 데이터 일관성", () => {
  it("적용 축 지름 구간이 빈틈없이 이어진다", () => {
    for (let i = 1; i < KEYS.length; i++) expect(KEYS[i].dMin).toBe(KEYS[i - 1].dMax);
  });
  it("길이 범위 양끝이 표준 길이 계열에 있다", () => {
    for (const K of KEYS) {
      expect(LSERIES).toContain(K.Lmin);
      expect(LSERIES).toContain(K.Lmax);
    }
  });
  it("키홈 깊이 t1 + t2 > 키 높이 h (키 윗면 틈새)", () => {
    for (const K of KEYS) expect(K.t1 + K.t2).toBeGreaterThan(K.h);
  });
});

describe("ISO 286-2 표가 공차 계산기와 같다", () => {
  const map: Record<TolClass, (n: number) => TolDev> = {
    h9: n => shaftDev("h", 9, n) as TolDev, h11: n => shaftDev("h", 11, n) as TolDev,
    H9: n => holeDev("H", 9, n) as TolDev, D10: n => holeDev("D", 10, n) as TolDev,
    N9: n => holeDev("N", 9, n) as TolDev, JS9: n => holeDev("JS", 9, n) as TolDev,
    P9: n => holeDev("P", 9, n) as TolDev,
  };
  // 키 폭 · 높이로 쓰이는 50 mm 이하 치수 전부 + 구간 경계
  const ns = [...new Set([...KEYS.flatMap(K => [K.b, K.h]), ...RNG])].filter(n => n <= 50);
  for (const cls of Object.keys(map) as TolClass[]) {
    it(cls, () => {
      for (const n of ns) {
        const r = map[cls](n);
        expect(tol(cls, n), `${cls} @ ${n}`).toEqual([r.up, r.lo]);
      }
    });
  }
  it("h14 (키 길이)", () => {
    for (const L of LSERIES) expect(-H14[H14_RNG.findIndex(u => L <= u)]).toBe((shaftDev("h", 14, L) as TolDev).lo);
  });
});

describe("키 계산", () => {
  it("축 지름 → 키", () => {
    expect(keyFor(6)).toBe(-1);
    expect(KEYS[keyFor(6.5)].b).toBe(2);
    expect(KEYS[keyFor(38)].b).toBe(10);
    expect(KEYS[keyFor(40)].b).toBe(12);
    expect(KEYS[keyFor(230)].b).toBe(50);
    expect(keyFor(231)).toBe(-1);
  });
  it("허용차 표기와 틈새/죔새", () => {
    expect(devTxt(tol("JS9", 12))).toBe("±0.0215");
    expect(devTxt(tol("N9", 2))).toBe("−0.004 / −0.029");
    expect(fitText(tol("D10", 12), tol("h9", 12))).toBe("틈새 50 ~ 163");
    expect(fitText(tol("N9", 12), tol("h9", 12))).toBe("틈새 최대 43 · 죔새 최대 43");
  });
  it("강도 검토: 12×8 키, ϕ40, L 56 (A형), 100 N·m", () => {
    const r = strength(KEYS[keyFor(40)], 40, "round", 56, 100, 60, 100)!;
    expect(r.l).toBe(44);
    expect(r.hc).toBe(3);
    expect(r.tau).toBeCloseTo(9.47, 2);
    expect(r.p).toBeCloseTo(37.88, 2);
    expect(r.ok).toBe(true);
    expect(strength(KEYS[0], 7, "round", 2, 100, 60, 100)).toBeNull();   // 유효 길이 0 이하
  });
});
