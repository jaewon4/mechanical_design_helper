import { describe, expect, it } from "vitest";
import { analyzeFit, holeDev, shaftDev, type Dev } from "./tolerance";

// ISO 286-2 표 값 (μm): [d, 공차역 기호, 등급, [위, 아래]] — 대문자는 구멍, 소문자는 축
// 새 사례는 이 목록에 추가한다.
const cases: [number, string, number, [number, number]][] = [
  [25,'H',7,[21,0]],[25,'g',6,[-7,-20]],[25,'k',6,[15,2]],[25,'p',6,[35,22]],[25,'j',6,[9,-4]],
  [50,'H',7,[25,0]],[50,'f',7,[-25,-50]],[100,'s',6,[93,71]],[8,'K',7,[5,-10]],
  [25,'N',7,[-7,-28]],[25,'M',7,[0,-21]],[25,'P',7,[-14,-35]],[40,'H',8,[39,0]],[40,'d',9,[-80,-142]],
  [150,'r',6,[90,65]],[90,'S',7,[-58,-93]],[25,'K',6,[2,-11]],[25,'js',6,[6.5,-6.5]],[60,'u',6,[106,87]],[2,'N',9,[-4,-29]],[25,'N',9,[0,-52]],
];

const isHole = (L: string) => L === L.toUpperCase() && L !== L.toLowerCase();

describe("ISO 286-2 치수 허용차", () => {
  it.each(cases)("ϕ%s %s%s", (d, L, G, [up, lo]) => {
    const r = isHole(L) ? holeDev(L, G, d) : shaftDev(L, G, d);
    expect(r).toMatchObject({ up, lo });
  });
});

describe("오류와 끼워맞춤 판정", () => {
  it("규정 없는 구간은 오류", () => {
    expect(shaftDev("t", 6, 10)).toHaveProperty("error");
    expect(holeDev("J", 9, 25)).toHaveProperty("error");
    expect(shaftDev("h", 7, 600)).toHaveProperty("error");
  });
  it("H7/g6 은 헐거운, H7/k6 은 중간, H7/p6 은 억지 (ϕ25)", () => {
    const h = holeDev("H", 7, 25) as Dev;
    expect(analyzeFit(h, shaftDev("g", 6, 25) as Dev).type).toBe("clear");
    expect(analyzeFit(h, shaftDev("k", 6, 25) as Dev).type).toBe("trans");
    expect(analyzeFit(h, shaftDev("p", 6, 25) as Dev).type).toBe("inter");
  });
});
