"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Cls, Field, Hero, KvGrid, Note, PageHeader, rowCls, Segmented, SourceList, Sym, symText, type KvItem } from "@/components/common/parts";
import { LengthSelect } from "@/components/common/length-select";
import { cn } from "@/lib/utils";
import { f } from "@/lib/format";
import {
  devTxt, edge, FITS, fitText, fixLength, h14, hCls, KEYS, keyFor, LSERIES, SRC, strength, tol, tTol, validLengths,
  type FitKey, type Shape,
} from "@/lib/key";
import { GrooveSvgs, KeySvg, SectionSvg } from "./drawings";

type State = { k: number; d: number; fit: FitKey; shape: Shape; L: number };

const FIT_OPTS = [
  { value: "free", label: "활동형 (H9 / D10)" },
  { value: "normal", label: "보통형 (N9 / JS9)" },
  { value: "close", label: "조임형 (P9 / P9)" },
] as const;
const SHAPES = [{ value: "round", label: "양끝 둥근형 (A형)" }, { value: "square", label: "양끝 네모형 (B형)" }] as const;

function SectionCard({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <Card>
      <CardHeader className="border-b"><CardTitle className="text-base font-bold">{title}</CardTitle></CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
const H3 = ({ children }: { children: ReactNode }) => <h3 className="mt-5 mb-2 text-sm font-bold">{children}</h3>;

export function KeyTool() {
  const [st, setSt] = useState<State>({ k: 7, d: 40, fit: "normal", shape: "round", L: 56 });
  const [dText, setDText] = useState("40");
  const { k, d, fit, shape, L } = st, K = KEYS[k], F = FITS[fit], E = edge(K.b);

  // 축 지름 입력: 규격 범위 안이면 키를 바꾸고, 밖이면 경고만 (이전 값 유지)
  const dIn = parseFloat(dText);
  const dWarn = dIn > 0 && keyFor(dIn) < 0 ? "평행 키 규격의 적용 축 지름은 6 초과 ~ 230 이하입니다." : "";
  const onDiameter = (text: string) => {
    setDText(text);
    const v = parseFloat(text), j = keyFor(v);
    if (v > 0 && j >= 0) setSt(s => ({ ...s, d: v, k: j, L: fixLength(KEYS[j], v, s.L) }));
  };
  // 키 선택: 축 지름이 그 키의 범위 밖이면 범위 상한으로 맞춤
  const selectKey = (j: number) => {
    const nd = keyFor(d) === j ? d : KEYS[j].dMax;
    setDText(String(nd));
    setSt(s => ({ ...s, k: j, d: nd, L: fixLength(KEYS[j], nd, s.L) }));
  };

  const name = `${K.b}×${K.h}`, shapeName = shape === "round" ? "양끝 둥근형" : "양끝 네모형";
  const kb = tol("h9", K.b), kh = tol(hCls(K), K.h);
  const gs = tol(F.shaft, K.b), gh = tol(F.hub, K.b), tt = tTol(K.b);

  return (
    <main className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-5 px-4 pt-8 pb-6">
      <PageHeader title="키 · 키홈 규격 (평행 키)" std="ISO 773 · KS B 1311 · DIN 6885-1" range="축 지름 ϕ6 ~ 230, 키 2×2 ~ 50×28">
        축 지름을 입력하거나 키 호칭을 고르면 평행 키 치수, 축 · 보스 키홈의 폭 · 깊이 · 공차와 도면 치수, 간단한 강도 검토를
        보여줍니다.
      </PageHeader>

      <Card>
        <CardContent className="grid gap-4">
          <Field label="축 지름 d">
            <label className="flex items-center gap-2 text-2xl font-bold">
              ϕ
              <Input
                type="number" inputMode="decimal" min={6} max={230} step={1} value={dText}
                onChange={e => onDiameter(e.target.value)} aria-label="축 지름 d (mm)"
                className="h-11 w-28 text-xl font-bold tabular-nums md:text-xl"
              />
              <span className="text-base font-medium text-muted-foreground">mm</span>
            </label>
            {dWarn && <span className="text-sm font-bold text-tool">{dWarn}</span>}
          </Field>
          <Field label="키 b×h">
            <div className="flex flex-wrap gap-1.5">
              {KEYS.map((Kj, j) => (
                <Button
                  key={j} size="sm" variant={j === k ? "default" : "outline"} className="min-w-14 font-bold tabular-nums"
                  title={`축 지름 ${Kj.dMin} 초과 ~ ${Kj.dMax} 이하`} onClick={() => selectKey(j)}
                >
                  {Kj.b}×{Kj.h}
                </Button>
              ))}
            </div>
          </Field>
          <Field label="끼워맞춤">
            <Segmented label="끼워맞춤" value={fit} options={FIT_OPTS} onChange={v => setSt(s => ({ ...s, fit: v }))} />
          </Field>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Field label="키 모양">
              <Segmented label="키 모양" value={shape} options={SHAPES} onChange={v => setSt(s => ({ ...s, shape: v }))} />
            </Field>
            <Field label="키 길이 L">
              <LengthSelect label="키 길이 L" lengths={validLengths(K)} value={L} onChange={v => setSt(s => ({ ...s, L: v }))} />
            </Field>
          </div>
          <Note className="mt-0"><b>{F.name}</b>: {F.desc}</Note>
        </CardContent>
      </Card>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2">
        <SectionCard title={`평행 키 ${name}×${L} (${shapeName})`}>
          <KvGrid items={[
            ["키 폭 b", f(K.b), `mm h9 (${devTxt(kb)})`], ["키 높이 h", f(K.h), `mm ${hCls(K)} (${devTxt(kh)})`],
            ["키 길이 L", f(L), `mm h14 (0 / −${f(h14(L) / 1000)})`], ["길이 범위", `${K.Lmin} ~ ${K.Lmax}`, "mm"],
            ["모따기 s", `${f(E.s[0])} ~ ${f(E.s[1])}`, "mm"], ["적용 축 지름", `${K.dMin} 초과 ~ ${K.dMax}`, "mm (참고)"],
          ]} />
          <div className="mt-3"><KeySvg K={K} L={L} shape={shape} /></div>
          <SourceList list={SRC.key} />
        </SectionCard>

        <SectionCard title={`키홈 치수 — ${F.name} (${F.shaft} / ${F.hub})`}>
          <Hero big={<>{K.b}<Cls c={F.shaft} /> × {f(K.t1)}</>}>축 키홈 폭 × 깊이 <Sym s="t1" /><br />보스: <b>{K.b}<Cls c={F.hub} /> × {f(K.t2)}</b> (폭 × 깊이 <Sym s="t2" />)</Hero>
          <GrooveSvgs K={K} E={E} d={d} shaftCls={F.shaft} hubCls={F.hub} />
          <Note className="mt-1 mb-3">주황 점선 = 키 · 회색 점선 = 축 / 보스 구멍 원주 꼭대기 (<Sym s="t1" /> · <Sym s="t2" /> 기준)</Note>
          <KvGrid items={[
            ["축 홈 폭", <>{K.b}<Cls c={F.shaft} /></>, `(${devTxt(gs)})`], ["축 홈 깊이 t1", f(K.t1), `mm (+${f(tt)} / 0)`],
            ["보스 홈 폭", <>{K.b}<Cls c={F.hub} /></>, `(${devTxt(gh)})`], ["보스 홈 깊이 t2", f(K.t2), `mm (+${f(tt)} / 0)`],
            ["홈 바닥 반지름 r", `${f(E.r[0])} ~ ${f(E.r[1])}`, "mm"], ["키 윗면 틈새 t1 + t2 − h", f(K.t1 + K.t2 - K.h), "mm"],
            ["축 홈 ↔ 키", fitText(gs, kb), "μm"], ["보스 홈 ↔ 키", fitText(gh, kb), "μm"],
          ]} />
          <H3>키홈 폭 공차 (키 폭 b = h9)</H3>
          <Table className="text-xs tabular-nums [&_td]:whitespace-normal [&_th]:whitespace-normal [&_tr>*:first-child]:whitespace-nowrap">
            <TableHeader>
              <TableRow>
                <TableHead>끼워맞춤</TableHead><TableHead>축 홈</TableHead><TableHead>보스 홈</TableHead>
                <TableHead>축 홈 ↔ 키 (μm)</TableHead><TableHead>보스 홈 ↔ 키 (μm)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(Object.keys(FITS) as FitKey[]).map(key => {
                const G = FITS[key], a = tol(G.shaft, K.b), c = tol(G.hub, K.b);
                return (
                  <TableRow key={key} className={cn(key === fit && "bg-primary/10 font-bold hover:bg-primary/10")}>
                    <TableCell>{G.name}</TableCell>
                    <TableCell>{G.shaft} ({devTxt(a)})</TableCell>
                    <TableCell>{G.hub} ({devTxt(c)})</TableCell>
                    <TableCell>{fitText(a, kb)}</TableCell>
                    <TableCell>{fitText(c, kb)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <SourceList list={SRC.grv} />
        </SectionCard>
      </div>

      <SectionCard title={`조립 단면 · 도면 지시 — ϕ${f(d)} 축, 키 ${name}`}>
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
          <SectionSvg K={K} d={d} />
          <div>
            <KvGrid items={[
              ["축: 홈 바닥까지 d − t1", f(d - K.t1), `mm (0 / −${f(tt)})`], ["보스: 홈 바닥까지 d + t2", f(d + K.t2), `mm (+${f(tt)} / 0)`],
              ["축 홈 폭", <>{K.b}<Cls c={F.shaft} /></>, ""], ["보스 홈 폭", <>{K.b}<Cls c={F.hub} /></>, ""],
            ]} />
            <Note>
              도면 지시 예 — 축: <b>홈 폭 {K.b}<Cls c={F.shaft} />, 홈 바닥 치수 {f(d - K.t1)} (0 / −{f(tt)})</b> · 보스: <b>홈 폭 {K.b}<Cls c={F.hub} />, {f(d + K.t2)} (+{f(tt)} / 0)</b>.
              깊이는 <Sym s="t1" /> · <Sym s="t2" /> 대신 반대쪽 원주에서 잰 <Sym s="d" /> − <Sym s="t1" />, <Sym s="d" /> + <Sym s="t2" /> 로 기입하는 것이 측정하기 쉽습니다. 축 키홈 길이는 키 길이 <Sym s="L" /> 이상으로 잡으세요.
            </Note>
            <Strength st={st} />
            <SourceList list={SRC.sec} />
          </div>
        </div>
      </SectionCard>

      <SectionCard title={`평행 키 · 키홈 전체 규격표 — ${F.name} (${F.shaft} / ${F.hub})`}>
        <Table className="min-w-[760px] tabular-nums">
          <TableHeader>
            <TableRow>
              {["키 b×h", "적용 축 지름 (참고)", "축 홈 t1", "보스 홈 t2", "t 허용차", `축 홈 폭 ${F.shaft}`, `보스 홈 폭 ${F.hub}`, "모따기 s", "홈 바닥 r", "길이 L 범위"]
                .map((h, c) => <TableHead key={h} className={cn(c > 0 && "text-right")}>{symText(h)}</TableHead>)}
            </TableRow>
          </TableHeader>
          <TableBody>
            {KEYS.map((Kj, j) => {
              const Ej = edge(Kj.b);
              return (
                <TableRow key={j} className={rowCls(j === k)} onClick={() => selectKey(j)}>
                  <TableCell>{Kj.b}×{Kj.h}</TableCell>
                  <TableCell className="text-right">{Kj.dMin} 초과 ~ {Kj.dMax}</TableCell>
                  <TableCell className="text-right font-bold text-tool">{f(Kj.t1)}</TableCell>
                  <TableCell className="text-right font-bold text-tool">{f(Kj.t2)}</TableCell>
                  <TableCell className="text-right">+{f(tTol(Kj.b))}</TableCell>
                  <TableCell className="text-right">{devTxt(tol(F.shaft, Kj.b))}</TableCell>
                  <TableCell className="text-right">{devTxt(tol(F.hub, Kj.b))}</TableCell>
                  <TableCell className="text-right">{f(Ej.s[0])} ~ {f(Ej.s[1])}</TableCell>
                  <TableCell className="text-right">{f(Ej.r[0])} ~ {f(Ej.r[1])}</TableCell>
                  <TableCell className="text-right">{Kj.Lmin} ~ {Kj.Lmax}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        <Note>
          키홈 폭 허용차 단위는 mm 입니다. 적용 축 지름은 규격표의 <b>참고 값</b>으로, 전달 토크가 작으면 작은 키를, 크면 강도 검토 후
          큰 키를 써도 됩니다. 키 길이 표준 계열: {LSERIES.join(", ")}.
        </Note>
        <SourceList list={SRC.tbl} />
      </SectionCard>
    </main>
  );
}

/** 강도 검토: 전단 τ = 2T/(d·b·l), 면압 p = 2T/(d·hc·l) */
function Strength({ st }: { st: State }) {
  const [T, setT] = useState("100"), [ta, setTa] = useState("60"), [pa, setPa] = useState("100");
  const { k, d, shape, L } = st, K = KEYS[k];
  const r = strength(K, d, shape, L, +T, +ta, +pa);
  const num = (label: string, value: string, set: (v: string) => void, unit: string, min: number) => (
    <Field label={label}>
      <span className="flex items-center gap-1.5">
        <Input type="number" min={min} step={1} value={value} onChange={e => set(e.target.value)} aria-label={label} className="w-24 tabular-nums" />
        <span className="text-sm text-muted-foreground">{unit}</span>
      </span>
    </Field>
  );
  return (
    <>
      <H3>강도 검토 (전단 · 면압)</H3>
      <div className="grid gap-2">
        {num("전달 토크 T", T, setT, "N·m", 0)}
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {num("허용 전단 τa", ta, setTa, "MPa", 1)}
          {num("허용 면압 pa", pa, setPa, "MPa", 1)}
        </div>
      </div>
      {!r ? <Note>토크와 허용값을 양수로 입력하세요.</Note> : (
        <>
          <KvGrid className="mt-3" items={[
            ["유효 길이 l", f(r.l), `mm (${shape === "round" ? "L − b" : "L"})`], ["면압 높이 hc", f(r.hc), "mm"],
            ["전단 응력 τ", f(+r.tau.toFixed(1)), `MPa / ${+ta}`, r.tau <= +ta ? "ok" : "ng"],
            ["면압 p", f(+r.p.toFixed(1)), `MPa / ${+pa}`, r.p <= +pa ? "ok" : "ng"],
            ["필요 키 길이 L", f(+r.LReq.toFixed(1)), "mm 이상"],
            ["추천 표준 길이", r.fit ? f(r.fit) : "범위 초과", r.fit ? "mm" : ""],
          ] satisfies KvItem[]} />
          <Note>
            {r.ok
              ? <><b>현재 길이로 만족</b>합니다.</>
              : <><b>허용값 초과</b> — 키 길이를 늘리거나 키를 2개(180° 배치, 보통 1.5개분으로 계산) 쓰는 것을 검토하세요.</>}
            {" "}보스 길이는 보통 키 길이 이상, 대략 1.5<Sym s="d" /> 정도로 잡습니다. 허용값 기본값은 예시이며, 재료 · 하중(충격·반복) 조건에 맞게 입력하세요.
            {r.fit ? "" : " 필요 길이가 이 키의 길이 범위를 넘으니 더 큰 축 지름 / 키를 검토하세요."}
          </Note>
        </>
      )}
    </>
  );
}
