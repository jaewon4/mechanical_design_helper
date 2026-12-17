import type { Metadata } from "next";
import { IBM_Plex_Sans_KR } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { TopNav } from "@/components/top-nav";
import { ROOT_META } from "@/lib/site";
import "./globals.css";

// 한글 글리프는 subsets 에 없어서 preload 를 끄고 unicode-range 조각으로 필요한 만큼 받는다
const plexKr = IBM_Plex_Sans_KR({
  variable: "--font-plex-kr",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  preload: false,
  display: "swap",
});

// 아이콘(icon.svg · favicon.ico · apple-icon.png)은 src/app/ 의 파일 규칙으로, 링크 미리보기 이미지는
// public/og.png 를 ROOT_META · pageMeta 에서 지정한다 (모두 scripts/make-icons.mjs 로 생성)
export const metadata: Metadata = ROOT_META;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" suppressHydrationWarning className={`${plexKr.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {/* 시스템 다크 모드를 따르고, 메뉴줄 버튼으로 바꿀 수 있음 (html 에 .dark 클래스) */}
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <TopNav />
          <div className="flex-1">{children}</div>
          {/* 도면의 주기(注記)란 */}
          <footer className="mx-auto w-full max-w-6xl px-4 pt-6 pb-10">
            <div className="flex gap-3 border-t-2 border-foreground pt-3 text-xs leading-relaxed text-muted-foreground">
              <span className="font-semibold text-foreground">주</span>
              <ol className="list-decimal pl-4">
                <li>참고용 도구입니다. 설계 확정 시에는 해당 KS / ISO 원문과 제조사 카탈로그를 확인하세요.</li>
                <li>따로 표시하지 않은 치수의 단위는 mm 입니다.</li>
              </ol>
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
