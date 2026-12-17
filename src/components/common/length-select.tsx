"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

/** 길이 L 선택 (mm) */
export function LengthSelect({ lengths, value, onChange, label }: {
  lengths: number[]; value: number; onChange: (L: number) => void; label: string;
}) {
  const items = lengths.map(v => ({ value: String(v), label: `${v} mm` }));
  return (
    <Select items={items} value={String(value)} onValueChange={v => v && onChange(+v)}>
      <SelectTrigger className="w-28 tabular-nums" aria-label={label}><SelectValue /></SelectTrigger>
      <SelectContent>{items.map(i => <SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>)}</SelectContent>
    </Select>
  );
}
