"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TOOLS } from "@/lib/site";
import { ToolLink } from "@/components/nav-link";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const tab =
  "relative px-2.5 py-3 text-sm font-semibold whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground sm:px-3 " +
  "after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:rounded-full after:bg-transparent";
const on = "text-primary after:bg-primary hover:text-primary";

export function TopNav() {
  const pathname = usePathname().replace(/(.)\/$/, "$1");   // trailingSlash 정규화: "/tolerance/" → "/tolerance"
  return (
    <nav className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-backdrop-filter:bg-background/65">
      {/* 좁은 화면에서는 줄바꿈 (가로 스크롤은 마지막 탭이 숨어 보이지 않음) */}
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-1 px-2 sm:px-4">
        <Link href="/" className="mr-3 hidden items-center gap-2 py-3 font-extrabold tracking-tight sm:flex">
          <span className="grid size-7 place-items-center rounded-lg bg-primary text-xs text-primary-foreground">MD</span>
          기계설계 도우미
        </Link>
        <Link href="/" className={cn(tab, pathname === "/" && on)}>
          홈
        </Link>
        {TOOLS.map((t) => (
          <ToolLink key={t.href} tool={t} className={cn(tab, pathname === t.href && on)}>
            {t.label}
          </ToolLink>
        ))}
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
}
