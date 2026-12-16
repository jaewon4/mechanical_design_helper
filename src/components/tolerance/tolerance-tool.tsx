"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import {
  analyzeFit, dStr, fmtNum, GRADES, HOLE_LETTERS, holeDev, mmDev, mmSize, parse, PRESETS, rangeText,
  SHAFT_LETTERS, shaftDev, TYPE_COLOR, TYPE_NAME, um, type Dev, type FitType,
} from "@/lib/tolerance";
import { SectionDiagram } from "./section-diagram";
import { ZoneDiagram } from "./zone-diagram";

const QUICK_D = [10, 16, 20, 25, 30, 40, 50, 80, 100, 150, 200];
const GRADE_ITEMS = GRADES.map(g => ({ value: String(g), label: `IT${g}` }));
const holeItems = HOLE_LETTERS.map(v => ({ value: v, label: v }));
const shaftItems = SHAFT_LETTERS.map(v => ({ value: v, label: v }));

type Zone = { hL: string; hG: number; sL: string; sG: number };

export function ToleranceTool() {
  const [dText, setDText] = useState("25");
  const [z, setZ] = useState<Zone>({ hL: "H", hG: 7, sL: "g", sG: 6 });
  const d = parseFloat(dText);
  const code = `${z.hL}${z.hG}/${z.sL}${z.sG}`;

  return (
    <main className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-5 px-4 pt-8 pb-6">
      <header>
        <p className="text-xs font-semibold tracking-wider text-primary">KS B 0401 · ISO 286 · 500 mm 이하</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight">IT 공차 · 끼워맞춤 계산기</h1>
        <p className="mt-2 text-muted-foreground">
          지름(ϕ)을 입력하고 끼워맞춤을 고르면 구멍과 축의 치수 허용차를 계산해 그림으로 보여줍니다.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold">1. 기준 치수</CardTitle>
          <CardDescription>{rangeText(d) || " "}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-2xl font-bold">
            ϕ
            <Input
              type="number" inputMode="decimal" min={0.1} max={500} step="any" value={dText}
              onChange={e => setDText(e.target.value)} aria-label="기준 치수 (mm)"
              className="h-12 w-36 text-2xl font-bold tabular-nums md:text-2xl"
            />
            <span className="text-base font-medium text-muted-foreground">mm</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_D.map(v => (
              <Button key={v} size="sm" variant={d === v ? "default" : "outline"} className="rounded-full tabular-nums" onClick={() => setDText(String(v))}>
                ϕ{v}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold">2. 끼워맞춤 선택</CardTitle>
          <CardDescription>자주 쓰는 구멍 기준 끼워맞춤을 고르거나, 아래에서 공차역을 직접 조합하세요.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5">
          <div className="grid gap-4 md:grid-cols-3">
            {(Object.entries(PRESETS) as [FitType, (typeof PRESETS)[FitType]][]).map(([key, grp]) => (
              <div key={key}>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-bold">
                  <span className="size-2.5 rounded-full" style={{ background: TYPE_COLOR[key] }} />
                  {grp.name}
                </h3>
                <div className="grid gap-1.5">
                  {grp.items.map(([h, s, desc]) => {
                    const active = code === `${h}/${s}`;
                    return (
                      <button
                        key={h + s}
                        onClick={() => { const [hL, hG] = parse(h), [sL, sG] = parse(s); setZ({ hL, hG, sL, sG }); }}
                        className={cn(
                          "rounded-lg border bg-muted/40 px-3 py-2 text-left transition hover:border-primary/60 hover:bg-muted",
                          active && "border-primary bg-primary/10 ring-1 ring-primary hover:bg-primary/10",
                        )}
                      >
                        <b className={cn("tabular-nums", active && "text-primary")}>{h}/{s}</b>
                        <span className="block text-xs text-muted-foreground">{desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3 border-t border-dashed pt-4">
            <strong className="text-sm">직접 조합</strong>
            <ZonePicker tag="구멍" color="hole" letters={holeItems} L={z.hL} G={z.hG} onChange={(hL, hG) => setZ({ ...z, hL, hG })} />
            <span className="text-muted-foreground">/</span>
            <ZonePicker tag="축" color="shaft" letters={shaftItems} L={z.sL} G={z.sG} onChange={(sL, sG) => setZ({ ...z, sL, sG })} />
            <p className="w-full text-xs text-muted-foreground">구멍은 대문자, 축은 소문자 공차역 기호입니다. 숫자는 IT 공차 등급입니다.</p>
          </div>
        </CardContent>
      </Card>

      <Result d={d} z={z} />
    </main>
  );
}

function ZonePicker({ tag, color, letters, L, G, onChange }: {
  tag: string; color: "hole" | "shaft"; letters: { value: string; label: string }[];
  L: string; G: number; onChange: (L: string, G: number) => void;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="rounded-md px-2 py-0.5 text-xs font-bold" style={{ background: `var(--${color}-soft)`, color: `var(--${color})` }}>{tag}</span>
      <Select items={letters} value={L} onValueChange={v => v && onChange(v, G)}>
        <SelectTrigger className="w-20" aria-label={`${tag} 공차역 기호`}><SelectValue /></SelectTrigger>
        <SelectContent>{letters.map(i => <SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>)}</SelectContent>
      </Select>
      <Select items={GRADE_ITEMS} value={String(G)} onValueChange={v => v && onChange(L, +v)}>
        <SelectTrigger className="w-24" aria-label={`${tag} 공차 등급`}><SelectValue /></SelectTrigger>
        <SelectContent>{GRADE_ITEMS.map(i => <SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  );
}

function Result({ d, z }: { d: number; z: Zone }) {
  const hz = z.hL + z.hG, sz = z.sL + z.sG;
  let err = "";
  if (!(d > 0) || d > 500) err = "지름은 0 초과 500 mm 이하로 입력하세요.";
  const hr = err ? null : holeDev(z.hL, z.hG, d), sr = err ? null : shaftDev(z.sL, z.sG, d);
  if (!err) err = hr?.error || sr?.error || "";
  if (err) {
    return (
      <Card><CardContent className="font-semibold" style={{ color: "var(--inter)" }}>{err}</CardContent></Card>
    );
  }
  const h = hr as Dev, s = sr as Dev, f = analyzeFit(h, s);
  const tiles: [string, number][] =
    f.type === "clear" ? [["최대 틈새", f.maxClear], ["최소 틈새", f.minClear]]
    : f.type === "inter" ? [["최대 죔새", -f.minClear], ["최소 죔새", -f.maxClear]]
    : [["최대 틈새", f.maxClear], ["최대 죔새", -f.minClear]];
  tiles.push(["끼워맞춤 변동량 (구멍 IT + 축 IT)", h.it + s.it]);

  const row = ({ name, color, zone, dev }: { name: string; color: string; zone: string; dev: Dev }) => (
    <TableRow>
      <TableCell>
        <span className="mr-2 rounded-md px-2 py-0.5 text-xs font-bold" style={{ background: `var(--${color}-soft)`, color: `var(--${color})` }}>{name}</span>
        <b>ϕ{dStr(d)} {zone}</b>
      </TableCell>
      <TableCell className="text-right">{um(dev.up)} μm<span className="block text-xs text-muted-foreground">{mmDev(dev.up)} mm</span></TableCell>
      <TableCell className="text-right">{um(dev.lo)} μm<span className="block text-xs text-muted-foreground">{mmDev(dev.lo)} mm</span></TableCell>
      <TableCell className="text-right font-bold">{mmSize(d, dev.up)}</TableCell>
      <TableCell className="text-right font-bold">{mmSize(d, dev.lo)}</TableCell>
      <TableCell className="text-right">{fmtNum(dev.it)} μm<span className="block text-xs text-muted-foreground">IT{zone.match(/\d+/)![0]}</span></TableCell>
    </TableRow>
  );

  return (
    <>
      <Card>
        <CardContent className="grid gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-3xl font-extrabold tracking-tight tabular-nums">ϕ{dStr(d)} {hz}/{sz}</span>
            <Badge className="h-7 px-3 text-sm font-bold" style={{ background: TYPE_COLOR[f.type], color: f.type === "trans" ? "#1c1c1c" : "#fff" }}>
              {TYPE_NAME[f.type]}
            </Badge>
            <span className="rounded-lg bg-muted px-3 py-1.5 text-sm tabular-nums">
              구멍 ϕ{dStr(d)} <sup>{mmDev(h.up)}</sup>/<sub>{mmDev(h.lo)}</sub> · 축 ϕ{dStr(d)} <sup>{mmDev(s.up)}</sup>/<sub>{mmDev(s.lo)}</sub>
            </span>
          </div>
          <Table className="tabular-nums">
            <TableHeader>
              <TableRow>
                <TableHead>구분</TableHead>
                <TableHead className="text-right">위 치수허용차<br />(ES / es)</TableHead>
                <TableHead className="text-right">아래 치수허용차<br />(EI / ei)</TableHead>
                <TableHead className="text-right">최대 허용치수 (mm)</TableHead>
                <TableHead className="text-right">최소 허용치수 (mm)</TableHead>
                <TableHead className="text-right">공차 (IT)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {row({ name: "구멍", color: "hole", zone: hz, dev: h })}
              {row({ name: "축", color: "shaft", zone: sz, dev: s })}
            </TableBody>
          </Table>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {tiles.map(([k, v]) => (
              <div key={k} className="rounded-xl bg-muted/60 px-4 py-3">
                <div className="text-xs text-muted-foreground">{k}</div>
                <div className="text-xl font-bold tabular-nums">
                  {fmtNum(v)} μm <small className="text-sm font-medium text-muted-foreground">({(v / 1000).toFixed(v % 1 ? 4 : 3)} mm)</small>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold">공차역 다이어그램</CardTitle>
            <CardDescription>0선(기준 치수) 기준 μm 단위. 파란 사선 = 구멍 공차역, 주황 = 축 공차역.</CardDescription>
          </CardHeader>
          <CardContent><ZoneDiagram h={h} s={s} f={f} hz={hz} sz={sz} /></CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold">조립 단면도</CardTitle>
            <CardDescription>※ 공차 크기는 보기 쉽도록 과장하여 표시했습니다.</CardDescription>
          </CardHeader>
          <CardContent><SectionDiagram d={d} h={h} s={s} f={f} hz={hz} sz={sz} /></CardContent>
        </Card>
      </div>
    </>
  );
}
