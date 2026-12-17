// "적용 규격" 목록 항목: [구분, 규격/출처, 적용 항목]
// 구분: std = 규격값, ref = 참고값(규격 아님), calc = 계산값
export type SrcKind = "std" | "ref" | "calc";
export type Src = readonly [SrcKind, string, string];
export const SRC_TAG: Record<SrcKind, string> = { std: "규격", ref: "참고", calc: "계산" };
