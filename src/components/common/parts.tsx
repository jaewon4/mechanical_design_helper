// 도구 페이지 공용 UI 조각 (볼트 · 키 페이지)
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SRC_TAG, type Src, type SrcKind } from "@/lib/source";

/** 페이지 머리말 */
export function PageHeader({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) {
  return (
    <header>
      <p className="text-xs font-semibold tracking-wider text-primary">{eyebrow}</p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{title}</h1>
      <p className="mt-2 text-muted-foreground">{children}</p>
    </header>
  );
}

/** [이름, 값, 단위?, 판정?] — 판정 ok = 파랑, ng = 주황 */
export type KvItem = readonly [label: string, value: ReactNode, unit?: string, tone?: "ok" | "ng"];
/** 이름 · 값 타일 묶음 */
export function KvGrid({ items, className }: { items: KvItem[]; className?: string }) {
  return (
    <div className={cn("grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-2", className)}>
      {items.map(([k, v, u, tone]) => (
        <div key={k} className="rounded-xl bg-muted/60 px-3 py-2">
          <div className="text-xs text-muted-foreground">{k}</div>
          <div className={cn("text-lg font-bold tabular-nums", tone === "ok" && "text-primary", tone === "ng" && "text-tool")}>
            {v}
            {u && <small className="ml-1 text-xs font-medium text-muted-foreground">{u}</small>}
          </div>
        </div>
      ))}
    </div>
  );
}

/** 핵심 값 강조 상자 (주황) */
export function Hero({ big, children }: { big: ReactNode; children: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-tool/70 bg-tool-soft px-4 py-3">
      <span className="text-3xl font-extrabold tracking-tight text-tool tabular-nums">{big}</span>
      <span className="text-sm leading-snug">{children}</span>
    </div>
  );
}

/** 설명 글 (굵은 글씨는 본문색) */
export function Note({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("mt-2 text-xs leading-relaxed text-muted-foreground [&_b]:text-foreground", className)}>{children}</p>;
}

/** 이름표 + 입력 한 줄 */
export function Field({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-2", className)}>
      <span className="text-sm text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

/** 여러 개 중 하나를 고르는 버튼 묶음 */
export function Segmented<T extends string>({ value, options, onChange, label }: {
  value: T; options: readonly { value: T; label: ReactNode }[]; onChange: (v: T) => void; label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-xl bg-muted p-1">
      {options.map(o => {
        const on = o.value === value;
        return (
          <button
            key={o.value} type="button" role="radio" aria-checked={on} onClick={() => onChange(o.value)}
            className={cn(
              "rounded-lg px-3.5 py-1.5 text-sm font-semibold text-muted-foreground transition hover:text-foreground",
              on && "bg-background text-primary shadow-sm hover:text-primary",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

const TAG_CLS: Record<SrcKind, string> = {
  std: "bg-primary/10 text-primary",
  ref: "bg-tool-soft text-tool",
  calc: "border bg-muted text-muted-foreground",
};
/** 카드 아래 "적용 규격" 목록 */
export function SourceList({ list }: { list: Src[] }) {
  return (
    <ul className="mt-4 grid gap-1 border-t border-dashed pt-3 text-xs text-muted-foreground">
      <li className="mb-0.5 font-bold text-foreground">적용 규격</li>
      {list.map(([k, std, what], i) => (
        <li key={i} className="leading-relaxed">
          <span className={cn("mr-1.5 inline-block rounded-md px-1.5 text-[0.7rem] leading-normal font-bold", TAG_CLS[k])}>{SRC_TAG[k]}</span>
          <b className="text-foreground">{std}</b> — {what}
        </li>
      ))}
    </ul>
  );
}

/** 규격표 행: 선택한 행은 파란 배경, 클릭하면 그 호칭으로 바뀜 */
export const rowCls = (sel: boolean, disabled = false) =>
  cn(disabled ? "cursor-default opacity-50" : "cursor-pointer", sel && "bg-primary/10 hover:bg-primary/10 [&>td:first-child]:font-extrabold [&>td:first-child]:text-primary");
