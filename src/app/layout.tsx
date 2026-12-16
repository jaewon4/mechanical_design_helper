import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { TopNav } from "@/components/top-nav";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "기계설계 도우미", template: "%s · 기계설계 도우미" },
  description: "설계할 때 자주 찾는 규격(공차·끼워맞춤, 볼트·렌치, 키·키홈)을 바로 계산하고 그림으로 확인하세요.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {/* 시스템 다크 모드를 따르고, 메뉴줄 버튼으로 바꿀 수 있음 (html 에 .dark 클래스) */}
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <TopNav />
          <div className="flex-1">{children}</div>
          <footer className="mx-auto w-full max-w-6xl px-4 pt-4 pb-10 text-xs text-muted-foreground">
            참고용 도구입니다. 설계 확정 시에는 해당 KS / ISO 원문과 제조사 카탈로그를 확인하세요.
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
