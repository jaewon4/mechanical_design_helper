// 사이트 공통 설정 — 메뉴줄과 홈 카드는 모두 이 목록 하나로 만든다.
// 새 도구 페이지를 추가할 때는 TOOLS 에 한 줄만 추가하면 된다.

/** next.config.ts 의 basePath. 사용자 도메인(wonni.shop)의 루트에서 서비스하므로 비워 둔다.
 *  저장소 기본 주소(jaewon4.github.io/저장소명/)로 되돌리려면 "/mechanical_design_helper" 로 바꾼다. */
export const BASE_PATH = "";

export type Tool = {
  /** 페이지 경로 (basePath 제외) */
  href: string;
  label: string;
  title: string;
  desc: string;
  /** 홈 부품표의 규격 칸 */
  std: string;
  icon: "tolerance" | "bolt" | "key";
};

export const TOOLS: Tool[] = [
  {
    href: "/tolerance",
    label: "공차·끼워맞춤",
    title: "공차 · 끼워맞춤",
    desc: "ϕ 지름과 끼워맞춤(H7/g6 등)을 고르면 구멍·축의 IT 공차와 틈새/죔새를 계산합니다.",
    std: "KS B 0401 · ISO 286",
    icon: "tolerance",
  },
  {
    href: "/bolt",
    label: "볼트·렌치",
    title: "볼트 · 렌치",
    desc: "육각머리 · 육각렌치 · 접시머리 볼트의 규격 치수, 맞는 렌치 크기와 렌치 치수, 볼트 구멍 · 탭 구멍 가공 치수를 보여줍니다.",
    std: "ISO 4014 · 4762 · 10642 · 2936 · 273",
    icon: "bolt",
  },
  {
    href: "/key",
    label: "키·키홈",
    title: "키 · 키홈",
    desc: "축 지름을 넣으면 평행 키 b×h, 축 · 보스 키홈 깊이와 끼워맞춤 공차(N9/JS9 등), 도면 치수, 강도 검토를 보여줍니다.",
    std: "ISO 773 · KS B 1311 · DIN 6885-1",
    icon: "key",
  },
];
