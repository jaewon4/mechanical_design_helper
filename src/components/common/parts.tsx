// 도구 페이지 공용 UI 조각 (볼트 · 키 페이지)
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SRC_TAG, type Src, type SrcKind } from "@/lib/source";

/*
 * 글 속 문자기호 표시: 이름표 · 표 머리글에 섞인 기호(t1, dk, d − t1 …)를 이탤릭 + 아래첨자로 바꿔
 * 한글 · 수치와 구분한다. 오인을 막으려고 이 사이트에서 쓰는 기호만 목록으로 정해 둔다.
 */
const SYMS = new Set([
  "b", "h", "L", "l", "s", "r", "t", "d", "e", "k", "P", "D", "H", "T", "p", "τ",
  "t1", "t2", "l1", "l2", "b1", "b2", "d1", "D1", "dk", "Dcs", "Le", "hc", "τa", "pa",
]);
// 앞뒤가 영문 · 한글 · 숫자가 아닌 낱말만 (6H 의 H, min 같은 낱말은 건드리지 않음).
// 다만 d · P 는 계수가 붙어도 기호다 (2d, 1.5d, 0.5P)
const SYM_RE = /(?<![A-Za-zτ가-힣])([A-Za-zτ][A-Za-z0-9]*)(?![A-Za-z0-9가-힣])/g;
const COEF_OK = new Set(["d", "P"]);
/** 기호 하나: 첫 글자 이탤릭, 나머지 아래첨자 */
export function Sym({ s }: { s: string }) {
  return (
    <span className="whitespace-nowrap">
      <i>{s[0]}</i>
      {s.length > 1 && <sub className="text-[0.75em] not-italic">{s.slice(1)}</sub>}
    </span>
  );
}
/** 치수 뒤 공차 기호 (12N9 의 N9): 수치보다 가늘고 작게, 살짝 띄워서 */
export function Cls({ c }: { c: string }) {
  return <span className="ml-[0.15em] text-[0.8em] font-medium">{c}</span>;
}
/** 글 속 기호를 <Sym> 으로 바꿔 돌려준다 */
export function symText(text: string): ReactNode {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(SYM_RE)) {
    if (!SYMS.has(m[1]) || (/\d/.test(text[m.index - 1] ?? "") && !COEF_OK.has(m[1]))) continue;
    out.push(text.slice(last, m.index), <Sym key={m.index} s={m[1]} />);
    last = m.index + m[1].length;
  }
  if (!out.length) return text;
  out.push(text.slice(last));
  return out;
}

/** 표제란 한 칸: 작은 이름표 + 내용 */
export function TitleCell({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("px-3 py-2", className)}>
      <div className="text-[0.7rem] leading-none text-muted-foreground">{label}</div>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

/** 페이지 머리말: 도면 표제란 모양 (명칭 · 규격 · 적용 범위 · 단위) + 설명 */
export function PageHeader({ title, std, range, children }: { title: string; std: string; range: string; children: ReactNode }) {
  return (
    <header>
      <div className="title-block grid gap-px sm:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <TitleCell label="명칭" className="py-3 sm:row-span-2">
          <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        </TitleCell>
        <TitleCell label="규격" className="text-sm font-semibold">{std}</TitleCell>
        <div className="grid grid-cols-[minmax(0,1fr)_auto]">
          <TitleCell label="적용 범위" className="text-sm font-semibold tabular-nums">{range}</TitleCell>
          <TitleCell label="단위" className="border-l border-foreground/45 text-sm font-semibold">mm</TitleCell>
        </div>
      </div>
      <p className="mt-3 max-w-[72ch] text-sm leading-relaxed text-muted-foreground">{children}</p>
    </header>
  );
}

/** [이름, 값, 단위?, 판정?] — 판정 ok = 파랑, ng = 주황 */
export type KvItem = readonly [label: string, value: ReactNode, unit?: string, tone?: "ok" | "ng"];
/** 이름 · 값 칸 묶음 (표제란처럼 선으로 나눈 칸) */
export function KvGrid({ items, className }: { items: KvItem[]; className?: string }) {
  return (
    <div className={cn("grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] border-t border-l border-foreground/25", className)}>
      {items.map(([k, v, u, tone]) => (
        <div key={k} className="border-r border-b border-foreground/25 px-3 py-2">
          <div className="text-xs text-muted-foreground">{symText(k)}</div>
          <div className={cn("text-lg font-bold tabular-nums", tone === "ok" && "text-primary", tone === "ng" && "text-tool")}>
            {v}
            {u && <small className="ml-1 text-xs font-medium text-muted-foreground">{symText(u)}</small>}
          </div>
        </div>
      ))}
    </div>
  );
}

/** 핵심 값 강조 상자 (주황) */
export function Hero({ big, children }: { big: ReactNode; children: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-sm border-2 border-tool bg-tool-soft px-4 py-3">
      <span className="text-3xl font-bold text-tool tabular-nums">{big}</span>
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
      <span className="text-sm text-muted-foreground">{symText(label)}</span>
      {children}
    </div>
  );
}

/** 여러 개 중 하나를 고르는 버튼 묶음 */
export function Segmented<T extends string>({ value, options, onChange, label }: {
  value: T; options: readonly { value: T; label: ReactNode }[]; onChange: (v: T) => void; label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap rounded-sm border border-input bg-card">
      {options.map(o => {
        const on = o.value === value;
        return (
          <button
            key={o.value} type="button" role="radio" aria-checked={on} onClick={() => onChange(o.value)}
            className={cn(
              "border-l border-input px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors first:border-l-0 hover:bg-muted hover:text-foreground",
              on && "bg-primary font-semibold text-primary-foreground hover:bg-primary hover:text-primary-foreground",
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
      <li className="mb-0.5 font-semibold text-foreground">적용 규격</li>
      {list.map(([k, std, what], i) => (
        <li key={i} className="leading-relaxed">
          <span className={cn("mr-1.5 inline-block rounded-sm px-1.5 text-[0.7rem] leading-normal font-bold", TAG_CLS[k])}>{SRC_TAG[k]}</span>
          <b className="text-foreground">{std}</b> — {symText(what)}
        </li>
      ))}
    </ul>
  );
}

/** 규격표 행: 선택한 행은 파란 배경, 클릭하면 그 호칭으로 바뀜 */
export const rowCls = (sel: boolean, disabled = false) =>
  cn(disabled ? "cursor-default opacity-50" : "cursor-pointer", sel && "bg-primary/10 hover:bg-primary/10 [&>td:first-child]:font-extrabold [&>td:first-child]:text-primary");
