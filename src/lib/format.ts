/** 소수 셋째 자리까지, 끝의 0은 지움. null 은 "—" (규격에 값 없음) */
export const f = (v: number | null | undefined) => (v == null ? "—" : String(+v.toFixed(3)));
