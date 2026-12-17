// 아이콘 · 링크 미리보기 이미지 생성 (한 번 돌려서 나온 파일을 커밋한다. 빌드 때는 돌지 않음)
//   node scripts/make-icons.mjs
// 만드는 파일 (아이콘은 Next.js 메타데이터 파일 규칙으로 src/app/ 최상위, 미리보기는 public/):
//   icon.svg            브라우저 탭 아이콘 (벡터)
//   favicon.ico         16 · 32 · 48 px PNG 를 담은 ICO (icon.svg 를 못 쓰는 브라우저 · 검색엔진용)
//   apple-icon.png      180 px, iOS 홈 화면
//   public/og.png       1200 × 630, 카카오톡 · 슬랙 등 링크 미리보기 (og:image, src/lib/site.ts 의 OG 에서 지정)
// sharp 는 next 의존성으로 설치된 것을 쓴다. 한글은 Windows 의 맑은 고딕으로 그린다
// (사이트 글꼴 IBM Plex Sans KR 이 시스템에 있으면 그것을 먼저 쓴다).
import { writeFileSync } from "node:fs";
import sharp from "sharp";

const OUT = new URL("../src/app/", import.meta.url), PUB = new URL("../public/", import.meta.url);
const INK = "#18202c", PAPER = "#f4f5f7", BLUE = "#1f4fc4", MUTED = "#5a6473", TOOL = "#e07a10";
const FONT = "'IBM Plex Sans KR', 'Malgun Gothic', sans-serif";

/** 3각법 투상 기호 (메뉴줄 로고와 같은 모양, 44 × 22 좌표) */
const mark = (stroke, sw, center) => `
  <circle cx="9" cy="11" r="8" fill="none" stroke="${stroke}" stroke-width="${sw}"/>
  <circle cx="9" cy="11" r="4" fill="none" stroke="${stroke}" stroke-width="${sw}"/>
  <polygon points="23,7 41,3 41,19 23,15" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
  ${center ? `<g stroke="${center}" stroke-width="0.7" stroke-dasharray="4 1.5 1 1.5">
    <line x1="0" y1="11" x2="44" y2="11"/><line x1="9" y1="1" x2="9" y2="21"/></g>` : ""}`;

// ---------- 아이콘: 제도용 파랑 바탕 + 흰 투상 기호 (작은 크기에서도 보이도록 굵게, 중심선 없음) ----------
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="4" fill="${BLUE}"/>
  <g transform="translate(2.2 9.2) scale(0.63)">${mark("#fff", 2.6)}</g>
</svg>
`;
writeFileSync(new URL("icon.svg", OUT), icon);

const png = (svg, size) => sharp(Buffer.from(svg), { density: 72 * size / 32 }).resize(size, size).png().toBuffer();

// favicon.ico: PNG 를 그대로 담는 ICO (Vista 이후 모든 브라우저 지원)
const sizes = [16, 32, 48];
const imgs = await Promise.all(sizes.map((s) => png(icon, s)));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
let off = head.length;
sizes.forEach((s, k) => {
  const e = 6 + 16 * k;
  head.writeUInt8(s, e); head.writeUInt8(s, e + 1); head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
  head.writeUInt32LE(imgs[k].length, e + 8); head.writeUInt32LE(off, e + 12);
  off += imgs[k].length;
});
writeFileSync(new URL("favicon.ico", OUT), Buffer.concat([head, ...imgs]));

// apple-icon: iOS 가 모서리를 둥글게 자르므로 꽉 찬 사각형
const apple = icon.replace('rx="4"', 'rx="0"');
writeFileSync(new URL("apple-icon.png", OUT), await png(apple, 180));

// ---------- 링크 미리보기: 도면 용지 (모눈 + 테두리 + 표제란) ----------
const W = 1200, H = 630, M = 36;            // 테두리 안쪽 여백
const grid = [];
for (let x = 0; x <= W; x += 20) grid.push(`<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${INK}" stroke-opacity="${x % 100 ? 0.045 : 0.085}"/>`);
for (let y = 0; y <= H; y += 20) grid.push(`<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${INK}" stroke-opacity="${y % 100 ? 0.045 : 0.085}"/>`);
const tools = [
  ["공차 · 끼워맞춤", "ISO 286 · KS B 0401"],
  ["볼트 · 렌치", "ISO 4014 · 4762 · 3318"],
  ["키 · 키홈", "ISO 773 · KS B 1311"],
];
const tbY = 446, cw = (W - 2 * M) / 4;   // 표제란 (아래 한 줄, 4칸)
const cells = tools.map(([name, std], k) => {
  const x = M + k * cw;
  return `<text x="${x + 24}" y="${tbY + 30}" font-size="18" fill="${MUTED}">부품 ${k + 1}</text>
    <text x="${x + 24}" y="${tbY + 74}" font-size="34" font-weight="700" fill="${INK}">${name}</text>
    <text x="${x + 24}" y="${tbY + 112}" font-size="20" fill="${MUTED}">${std}</text>`;
}).join("");
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="${FONT}">
  <rect width="${W}" height="${H}" fill="${PAPER}"/>
  ${grid.join("")}
  <rect x="${M}" y="${M}" width="${W - 2 * M}" height="${H - 2 * M}" fill="#fff" fill-opacity="0.55" stroke="${INK}" stroke-width="5"/>
  <g transform="translate(96 128) scale(4.6)">${mark(INK, 1.4, BLUE)}</g>
  <text x="356" y="112" font-size="24" fill="${MUTED}">KS · ISO · DIN 규격 도우미</text>
  <text x="352" y="190" font-size="76" font-weight="700" fill="${INK}">Mechanical</text>
  <text x="352" y="270" font-size="76" font-weight="700" fill="${INK}">Design Helper</text>
  <text x="96" y="358" font-size="34" fill="${INK}">설계할 때 자주 찾는 규격을 바로 계산하고 그림으로 확인합니다.</text>
  <rect x="96" y="388" width="64" height="6" fill="${TOOL}"/>
  <line x1="${M}" y1="${tbY}" x2="${W - M}" y2="${tbY}" stroke="${INK}" stroke-width="3"/>
  ${[1, 2, 3].map((k) => `<line x1="${M + k * cw}" y1="${tbY}" x2="${M + k * cw}" y2="${H - M}" stroke="${INK}" stroke-width="1.5"/>`).join("")}
  ${cells}
  <text x="${M + 3 * cw + 24}" y="${tbY + 30}" font-size="18" fill="${MUTED}">주소</text>
  <text x="${M + 3 * cw + 24}" y="${tbY + 76}" font-size="36" font-weight="700" fill="${BLUE}">wonni.shop</text>
  <text x="${M + 3 * cw + 24}" y="${tbY + 112}" font-size="20" fill="${MUTED}">단위 mm · 3각법</text>
</svg>`;
writeFileSync(new URL("og.png", PUB), await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toBuffer());

console.log("icon.svg, favicon.ico, apple-icon.png, public/og.png 생성 완료");
