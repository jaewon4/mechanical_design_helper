"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TOOLS } from "@/lib/site";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const tab =
  "relative px-2.5 py-3.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground sm:px-3 " +
  "after:absolute after:inset-x-2 after:-bottom-px after:h-[3px] after:bg-transparent";
const on = "font-semibold text-foreground after:bg-foreground";

/** 3각법 투상 기호 (KS A ISO 128-30 / ISO 5456-2) — 왼쪽 측면도(동심원) + 원뿔대 정면도 */
function ProjectionMark() {
  const s = { fill: "none", stroke: "currentColor", strokeWidth: 1.6 };
  const c = { stroke: "currentColor", strokeWidth: 0.7, strokeDasharray: "4 1.5 1 1.5" };
  return (
    <svg viewBox="0 0 44 22" aria-hidden="true" className="h-[22px] w-11 flex-none">
      <circle cx={9} cy={11} r={8} {...s} />
      <circle cx={9} cy={11} r={4} {...s} />
      <polygon points="23,7 41,3 41,19 23,15" {...s} />
      <line x1={0} y1={11} x2={44} y2={11} {...c} />
      <line x1={9} y1={1} x2={9} y2={21} {...c} />
    </svg>
  );
}

export function TopNav() {
  const pathname = usePathname().replace(/(.)\/$/, "$1");   // trailingSlash 정규화: "/tolerance/" → "/tolerance"
  return (
    <nav className="sticky top-0 z-40 border-b-2 border-foreground bg-card/90 backdrop-blur supports-backdrop-filter:bg-card/80">
      {/* 좁은 화면에서는 줄바꿈 (가로 스크롤은 마지막 탭이 숨어 보이지 않음) */}
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-1 px-2 sm:px-4">
        <Link href="/" className="mr-4 hidden items-center gap-2.5 py-3 font-bold sm:flex" title="3각법">
          <ProjectionMark />
          Mechanical Design Helper
        </Link>
        <Link href="/" className={cn(tab, pathname === "/" && on)}>
          홈
        </Link>
        {TOOLS.map((t) => (
          <Link key={t.href} href={t.href} className={cn(tab, pathname === t.href && on)}>
            {t.label}
          </Link>
        ))}
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
}
