import type { NextConfig } from "next";
import { BASE_PATH } from "./src/lib/site";

// GitHub Pages(https://jaewon4.github.io/mechanical_design_helper/)용 정적 내보내기.
// `next build` → out/ 에 index.html, tolerance/index.html … 이 생성된다.
// trailingSlash: /tolerance.html 과 /tolerance/ 폴더가 함께 생기면 정적 서버가 폴더 쪽으로 보내
// 페이지가 열리지 않으므로, 각 페이지를 폴더/index.html 로 낸다. (예전 주소는 public/tolerance.html 이 이동시킴)
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: BASE_PATH,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
