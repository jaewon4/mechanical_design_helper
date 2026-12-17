"use client";

import { useState, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Field, Hero, KvGrid, Note, PageHeader, rowCls, Segmented, SourceList, Sym, symText, type KvItem } from "@/components/common/parts";
import { LengthSelect } from "@/components/common/length-select";
import { cn } from "@/lib/utils";
import { f } from "@/lib/format";
import {
  CLEAR, CLEAR_C, CLEAR_F, CSK, CSK_OFF_MSG, D, d1max, d1min, fixLength, HEX, HEXKEY, M3_IDX, PITCH, SIZES, sizeOff, SOC,
  SPANNER_HEAD, spannerLen, SRC, TAP, TAP_MAT, TAP_SRC, tapDims, thread, validLengths, type BoltType, type Mat,
} from "@/lib/bolt";
import { CskBoltSvg, HexBoltSvg, HexKeySvg, HoleSvg, SocBoltSvg, SpannerSvg, TapSvg } from "./drawings";

type TapKind = "blind" | "thru";
type State = { type: BoltType; i: number; L: number; mat: Mat; tapKind: TapKind };

const TYPES = [
  { value: "hex", label: "육각머리 볼트" },
  { value: "soc", label: "육각렌치 볼트 (육각구멍붙이)" },
  { value: "csk", label: "접시머리 볼트 (육각구멍)" },
] as const;
const MATS = [{ value: "steel", label: "강" }, { value: "cast", label: "주철" }, { value: "alu", label: "알루미늄 · 연질" }] as const;
const TAP_KINDS = [{ value: "blind", label: "막힌 구멍" }, { value: "thru", label: "관통 구멍" }] as const;

const phi = (v: number | null) => "ϕ" + f(v);
const r3 = (v: number) => f(+v.toFixed(3));

export function BoltTool() {
  const [st, setSt] = useState<State>({ type: "hex", i: 6, L: 30, mat: "steel", tapKind: "blind" });
  const { type, i, L } = st;

  const selectSize = (j: number) => {
    if (sizeOff(type, j)) return;
    setSt(s => ({ ...s, i: j, L: fixLength(s.type, j, s.L) }));
  };
  const selectType = (t: BoltType) => setSt(s => {
    const j = sizeOff(t, s.i) ? M3_IDX : s.i;
    return { ...s, type: t, i: j, L: fixLength(t, j, s.L) };
  });

  const th = thread(type, i, L);
  const stdLbl =
    type === "hex" ? (th.full ? "전나사 (ISO 4017)" : "부분나사 (ISO 4014)")
    : type === "soc" ? (th.full ? "전나사" : "부분나사 (ISO 4762)")
    : (th.full ? "전나사" : "부분나사") + " · L은 머리 윗면부터의 전체 길이";

  return (
    <main className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-5 px-4 pt-8 pb-6">
      <PageHeader title="볼트 · 렌치 규격" std="ISO 4014 · 4762 · 10642 · 2936 · 273" range="M2 ~ M24 (보통 나사)">
        육각머리 · 육각렌치 · 접시머리 볼트의 종류와 호칭 크기를 고르면 머리 치수와 함께 맞는 렌치 크기, 렌치 치수,
        볼트 구멍 · 탭 구멍 가공 치수를 보여줍니다.
      </PageHeader>

      <Card>
        <CardContent className="grid gap-4">
          <Segmented label="볼트 종류" value={type} options={TYPES} onChange={selectType} />
          <Field label="호칭">
            <div className="flex flex-wrap gap-1.5">
              {SIZES.map((s, j) => (
                <Button
                  key={s} size="sm" variant={j === i ? "default" : "outline"} className="min-w-14 font-bold tabular-nums"
                  disabled={sizeOff(type, j)} title={sizeOff(type, j) ? CSK_OFF_MSG : undefined} onClick={() => selectSize(j)}
                >
                  {s}
                </Button>
              ))}
            </div>
          </Field>
          <Field label="길이 L (그림용)">
            <LengthSelect label="볼트 길이 L" lengths={validLengths(type, i)} value={L} onChange={v => setSt(s => ({ ...s, L: v }))} />
            <Badge variant="secondary">{stdLbl}</Badge>
          </Field>
        </CardContent>
      </Card>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2">
        <BoltCard type={type} i={i} L={L} />
        <WrenchCard type={type} i={i} />
      </div>

      <HoleCard type={type} i={i} />
      <TapCard st={st} setSt={setSt} selectSize={selectSize} />
      <SpecTable type={type} i={i} selectSize={selectSize} />
    </main>
  );
}

function SectionCard({ title, children, className }: { title: ReactNode; children: ReactNode; className?: string }) {
  return (
    <Card className={className}>
      <CardHeader className="border-b"><CardTitle className="text-base font-bold">{title}</CardTitle></CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function BoltCard({ type, i, L }: { type: BoltType; i: number; L: number }) {
  const th = thread(type, i, L), size = SIZES[i];
  const thKv: KvItem = ["나사부 길이 b", th.full ? "전나사" : f(th.b), th.full ? "" : "mm"];
  const clearKv: KvItem = ["볼트 구멍 (중급)", phi(CLEAR[i]), "mm"];
  let title: string, items: KvItem[], svg: ReactNode;
  if (type === "hex") {
    title = `육각머리 볼트 ${size}×${L}`;
    items = [
      ["나사 피치 P", f(PITCH[i]), "mm"], ["맞변거리 s", f(HEX.s[i]), "mm"], ["머리 높이 k", f(HEX.k[i]), "mm"],
      ["대각거리 e (min)", f(HEX.e[i]), "mm"], thKv, clearKv,
    ];
    svg = <HexBoltSvg i={i} L={L} th={th} />;
  } else if (type === "soc") {
    title = `육각렌치 볼트 ${size}×${L}`;
    items = [
      ["나사 피치 P", f(PITCH[i]), "mm"], ["머리 지름 dk (max)", f(SOC.dk[i]), "mm"], ["머리 높이 k (max)", f(SOC.k[i]), "mm"],
      ["육각구멍 s", f(SOC.s[i]), "mm"], ["구멍 깊이 t (min)", f(SOC.t[i]), "mm"], thKv, clearKv,
    ];
    svg = <SocBoltSvg i={i} L={L} th={th} />;
  } else {
    title = `육각구멍 접시머리 볼트 ${size}×${L}`;
    items = [
      ["나사 피치 P", f(PITCH[i]), "mm"], ["머리 지름 dk (이론 max)", f(CSK.dk[i]), "mm"],
      ["머리 높이 k (max)", f(CSK.k[i]), "mm"], ["접시 각도", "90°", ""],
      ["육각구멍 s", f(CSK.s[i]), "mm"], ["구멍 깊이 t (min)", f(CSK.t[i]), CSK.t[i] == null ? "" : "mm"], clearKv,
    ];
    svg = <CskBoltSvg i={i} L={L} th={th} />;
  }
  return (
    <SectionCard title={title}>
      <KvGrid items={items} />
      <div className="mt-3">{svg}</div>
      <SourceList list={SRC.bolt[type]} />
    </SectionCard>
  );
}

function WrenchCard({ type, i }: { type: BoltType; i: number }) {
  const size = SIZES[i];
  let hero: ReactNode, items: KvItem[], svg: ReactNode;
  if (type === "hex") {
    const s = HEX.s[i], sh = SPANNER_HEAD[s];
    hero = <Hero big={`${f(s)} mm`}>스패너 · 소켓 렌치<br /><b>{size}</b> 육각머리 볼트용</Hero>;
    items = [
      ["렌치 호칭 (입 벌림)", f(s), "mm"], ["물리는 볼트 대각 e", f(HEX.e[i]), "mm"],
      ["소켓", `${f(s)} mm`, "6각/12각"], ["콤비 스패너 길이", spannerLen(s).map(f).join(" ~ "), "mm (시판 범위)"],
      ["스패너 머리 폭 b1 (오픈 쪽)", f(sh.b1), "mm 이하"], ["스패너 링 외경 b2", f(sh.b2), "mm 이하"],
      ["참고 체결 토크", f(HEX.torque[i]), "N·m (8.8)"],
      ...(HEX.oldS[size] ? [["KS/JIS 구규격", f(HEX.oldS[size]), "mm 렌치"] as const] : []),
    ];
    svg = <SpannerSvg s={s} e={HEX.e[i]} size={size} />;
  } else {
    const s = (type === "soc" ? SOC.s[i] : CSK.s[i])!, hk = HEXKEY[s];
    hero = <Hero big={`${f(s)} mm`}>L형 육각렌치 (육각 키)<br /><b>{size}</b> {type === "soc" ? "육각렌치" : "접시머리"} 볼트용</Hero>;
    items = [
      ["맞변거리 s", f(s), `mm (min ${f(hk.smin)})`], ["대각거리 e (min)", f(hk.emin), "mm"],
      ["긴 팔 l1 (표준)", f(hk.l1), "mm"], ["긴 팔 l1 (롱)", f(hk.l1L), hk.l1L == null ? "" : "mm"],
      ["긴 팔 l1 (엑스트라롱)", f(hk.l1X), hk.l1X == null ? "" : "mm"], ["짧은 팔 l2", f(hk.l2), "mm"],
      ...(type === "soc" ? [["참고 체결 토크", f(SOC.torque[i]), "N·m (12.9)"] as const] : []),
    ];
    svg = <HexKeySvg s={s} hk={hk} />;
  }
  return (
    <SectionCard title="맞는 렌치">
      {hero}
      <KvGrid items={items} />
      <div className="mt-3">{svg}</div>
      <SourceList list={SRC.wr[type]} />
    </SectionCard>
  );
}

/** 체결부 가공: 볼트 구멍 · 카운터보어 · 카운터싱크 */
function HoleCard({ type, i }: { type: BoltType; i: number }) {
  const size = SIZES[i], dh = CLEAR[i];
  let title: string, hero: ReactNode, items: KvItem[], note: ReactNode;
  if (type === "soc") {
    const D_ = SOC.cbD[i], Hc = SOC.cbH[i];
    title = `카운터보어 가공 — ${size} 육각렌치 볼트`;
    hero = <Hero big={`ϕ${f(D_)} × ${f(Hc)}`}>카운터보어 지름 × 깊이<br />볼트 구멍 ϕ{f(dh)} 관통</Hero>;
    items = [
      ["카운터보어 지름 D", phi(D_), "mm"], ["카운터보어 깊이 H", f(Hc), "mm"],
      ["볼트 구멍 d1 (중급)", phi(dh), "mm"], ["머리 지름 dk (max)", f(SOC.dk[i]), "mm"],
      ["머리 높이 k (max)", f(SOC.k[i]), "mm"], ["머리 묻힘 H − k", f(Hc - SOC.k[i]), "mm"],
      ["머리 옆 틈새 (D − dk)/2", f((D_ - SOC.dk[i]) / 2), "mm"],
    ];
    note = <>도면 지시 예: <b>ϕ{f(dh)} 관통, 카운터보어 ϕ{f(D_)} 깊이 {f(Hc)}</b>. 카운터보어 치수는 JIS 관용 참고값입니다. 와셔를 넣는 경우 와셔 외경·두께만큼 지름과 깊이를 늘리세요.</>;
  } else if (type === "csk") {
    const Dcs = CSK.dk[i]!, c = (Dcs - dh) / 2;
    const sink = CSK.dkMin[i] == null ? null : (Dcs - CSK.dkMin[i]!) / 2;
    title = `카운터싱크 가공 — ${size} 접시머리 볼트`;
    hero = <Hero big={`ϕ${f(Dcs)} × 90°`}>카운터싱크 지름 × 각도<br />볼트 구멍 ϕ{f(dh)} 관통</Hero>;
    items = [
      ["카운터싱크 지름 Dcs", phi(Dcs), "mm"], ["카운터싱크 각도", "90°", ""],
      ["원뿔 깊이 (Dcs − d1)/2", f(c), "mm"], ["볼트 구멍 d1 (중급)", phi(dh), "mm"],
      ["머리 지름 dk (이론 max)", f(Dcs), "mm"], ["머리 지름 dk (실제 min)", f(CSK.dkMin[i]), CSK.dkMin[i] == null ? "" : "mm"],
      ["머리 높이 k (max)", f(CSK.k[i]), "mm"], ["머리 최대 들어감", f(sink), sink == null ? "" : "mm"],
    ];
    note = <>도면 지시 예: <b>ϕ{f(dh)} 관통, 카운터싱크 ϕ{f(Dcs)} × 90°</b>. Dcs 를 머리 지름 이론 최대값(dk theoretical max)으로 잡으면 머리 윗면이 표면과 같거나 약간 아래에 놓입니다. 90° 원뿔이므로 머리를 0.5 mm 더 묻으려면 Dcs 를 1 mm 크게 하면 됩니다.</>;
  } else {
    title = `볼트 구멍 — ${size} 육각머리 볼트`;
    hero = <Hero big={`ϕ${f(dh)}`}>볼트 구멍 (ISO 273 중급)<br />육각머리는 보통 카운터보어 없이 사용</Hero>;
    items = [["볼트 구멍 d1 (중급)", phi(dh), "mm"], ["대각거리 e (min)", f(HEX.e[i]), "mm"], ["머리 높이 k", f(HEX.k[i]), "mm"]];
    note = <>육각머리 볼트를 묻어야 할 때는 소켓 렌치가 들어가도록 카운터보어 지름을 <b>사용할 소켓의 외경 이상</b>으로 잡으세요 (소켓 외경은 제조사 카탈로그 확인). 머리를 묻을 일이 많으면 육각렌치 볼트가 유리합니다.</>;
  }
  return (
    <SectionCard title={title}>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
        <HoleSvg i={i} type={type} />
        <div>
          {hero}
          <KvGrid items={items} />
          <KvGrid className="mt-2" items={[
            ["볼트 구멍 정밀 (ISO 273)", phi(CLEAR_F[i]), "mm"], ["볼트 구멍 중급", phi(CLEAR[i]), "mm"], ["볼트 구멍 거침", phi(CLEAR_C[i]), "mm"],
          ]} />
          <Note>{note}</Note>
          <SourceList list={SRC.hole[type]} />
        </div>
      </div>
    </SectionCard>
  );
}

/** 탭 구멍: 탭 드릴 · 암나사 내경 · 나사/드릴 깊이 */
function TapCard({ st, setSt, selectSize }: {
  st: State; setSt: (fn: (s: State) => State) => void; selectSize: (j: number) => void;
}) {
  const { type, i, mat, tapKind } = st, size = SIZES[i], d = D[i], P = PITCH[i];
  const { Le, Lt, Ld } = tapDims(i, mat), dr = TAP.drill[i], blind = tapKind === "blind";
  const items: KvItem[] = [
    ["탭 드릴 지름", phi(dr), "mm"], ["나사 피치 P", f(P), "mm"],
    ["내경 D1 (6H) min", r3(d1min(i)), "mm"], ["내경 D1 (6H) max", r3(d1max(i)), "mm"],
    ["최소 체결 길이 Le", f(Le), `mm (${TAP_MAT[mat].k}d)`],
    ...(blind
      ? [["완전 나사 깊이", f(Lt), "mm"], ["드릴 깊이", f(Ld), "mm"], ["드릴 끝 각", "118°", ""]] as const
      : [["최소 판 두께", f(Le), "mm (= Le)"]] as const),
    ["입구 모따기 90°", `ϕ${f(d)} ~ ${f(+(1.05 * d).toFixed(1))}`, "mm"],
  ];
  const head = ["호칭", "피치 P", "탭 드릴", "내경 D1 (6H)", `체결 길이 Le (${TAP_MAT[mat].name})`, "완전 나사 깊이", "드릴 깊이"];
  return (
    <SectionCard title={`탭 구멍 (암나사) 가공 — ${size}×${f(P)}`}>
      <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Field label="상대 재질"><Segmented label="상대 재질" value={mat} options={MATS} onChange={m => setSt(s => ({ ...s, mat: m }))} /></Field>
        <Field label="구멍"><Segmented label="탭 구멍 종류" value={tapKind} options={TAP_KINDS} onChange={k => setSt(s => ({ ...s, tapKind: k }))} /></Field>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
        <TapSvg i={i} Le={Le} Lt={Lt} Ld={Ld} blind={blind} />
        <div>
          <Hero big={phi(dr)}>탭 드릴 지름 (ISO 2306)<br /><b>{size}</b> 절삭 탭, 암나사 6H</Hero>
          <KvGrid items={items} />
          <Note>
            {blind
              ? <>도면 지시 예: <b>{size}-6H 나사 깊이 {f(Lt)}, 드릴 ϕ{f(dr)} 깊이 {f(Ld)}</b>. </>
              : <>도면 지시 예: <b>{size}-6H 관통</b> (드릴 ϕ{f(dr)}). 판 두께가 <Sym s="Le" /> 보다 얇으면 너트를 쓰거나 판 재질·두께를 다시 검토하세요. </>}
            체결 길이와 깊이 여유는 관용 경험값이며, 볼트 길이는 나사 바닥에 닿지 않도록 <b>체결 길이 ≤ 볼트 물림 길이 &lt; 완전 나사 깊이</b> 로 고르세요.
            전조 탭(롤 탭)은 드릴 지름이 더 크므로(대략 <Sym s="D" /> − 0.5<Sym s="P" />) 공구 제조사 표를 따르세요.
          </Note>
          <SourceList list={TAP_SRC} />
        </div>
      </div>
      <Table className="mt-4 min-w-[680px] tabular-nums">
        <TableHeader>
          <TableRow>{head.map((h, c) => <TableHead key={h} className={cn(c > 0 && "text-right")}>{symText(h)}</TableHead>)}</TableRow>
        </TableHeader>
        <TableBody>
          {SIZES.map((s, j) => {
            const t = tapDims(j, mat), off = sizeOff(type, j);
            return (
              <TableRow key={s} className={rowCls(j === i, off)} title={off ? CSK_OFF_MSG + " (선택 불가)" : undefined} onClick={() => selectSize(j)}>
                <TableCell>{s}</TableCell>
                <TableCell className="text-right">{f(PITCH[j])}</TableCell>
                <TableCell className="text-right font-bold text-tool">{phi(TAP.drill[j])}</TableCell>
                <TableCell className="text-right">{r3(d1min(j))} ~ {r3(d1max(j))}</TableCell>
                <TableCell className="text-right">{f(t.Le)}</TableCell>
                <TableCell className="text-right">{f(t.Lt)}</TableCell>
                <TableCell className="text-right">{f(t.Ld)}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </SectionCard>
  );
}

/** 볼트 종류별 전체 규격표. hot = 렌치 크기 열 (주황 강조) */
function SpecTable({ type, i, selectSize }: { type: BoltType; i: number; selectSize: (j: number) => void }) {
  let title: string, head: string[], hot: number, note: ReactNode;
  let rows: ((string | number)[] | null)[];
  if (type === "hex") {
    title = "육각머리 볼트 전체 규격표 (ISO 4014 / 4017)";
    head = ["호칭", "피치 P", "렌치 s", "머리 높이 k", "대각 e (min)", "볼트 구멍 정밀/중급/거침", "참고 토크 (8.8)"];
    hot = 2;
    rows = SIZES.map((s, j) => [s, PITCH[j], HEX.s[j], HEX.k[j], HEX.e[j], `ϕ${f(CLEAR_F[j])} / ${f(CLEAR[j])} / ${f(CLEAR_C[j])}`, HEX.torque[j] + " N·m"]);
    note = <><b>렌치 <Sym s="s" /></b> 가 스패너/소켓 크기입니다. KS·JIS 구규격 볼트는 M10 = 17 mm, M12 = 19 mm 렌치를 씁니다. 토크는 강도 8.8, 마찰계수 약 0.12 기준 참고값입니다.</>;
  } else if (type === "soc") {
    title = "육각렌치 볼트 전체 규격표 (ISO 4762 / KS B 1003)";
    head = ["호칭", "피치 P", "머리 지름 dk", "머리 높이 k", "육각렌치 s", "구멍 깊이 t", "L렌치 l1 × l2", "볼트 구멍", "카운터보어 D × H (참고)", "참고 토크 (12.9)"];
    hot = 4;
    rows = SIZES.map((s, j) => {
      const k = HEXKEY[SOC.s[j]];
      return [s, PITCH[j], SOC.dk[j], SOC.k[j], SOC.s[j], SOC.t[j], `${f(k.l1)} × ${f(k.l2)}`, phi(CLEAR[j]), `ϕ${f(SOC.cbD[j])} × ${f(SOC.cbH[j])}`, SOC.torque[j] + " N·m"];
    });
    note = <><b>육각렌치 <Sym s="s" /></b> 가 L형 육각렌치 크기입니다. 육각렌치 볼트는 보통 강도 12.9 로 공급되어 토크는 12.9, 마찰계수 약 0.12 기준 참고값입니다. 카운터보어 치수는 JIS 관용 참고값입니다.</>;
  } else {
    title = "육각구멍 접시머리 볼트 전체 규격표 (ISO 10642)";
    head = ["호칭", "피치 P", "머리 지름 dk", "머리 높이 k", "육각렌치 s", "구멍 깊이 t", "L렌치 l1 × l2", "볼트 구멍", "카운터싱크 × 90°"];
    hot = 4;
    rows = SIZES.map((s, j) => {
      if (sizeOff("csk", j)) return null;
      const k = HEXKEY[CSK.s[j]!];
      return [s, PITCH[j], CSK.dk[j]!, CSK.k[j]!, CSK.s[j]!, f(CSK.t[j]), `${f(k.l1)} × ${f(k.l2)}`, phi(CLEAR[j]), phi(CSK.dk[j])];
    });
    note = <><b>육각렌치 <Sym s="s" /></b> 가 L형 육각렌치 크기입니다. M24 는 ISO 10642 범위 밖이라 DIN 7991 참고값이고, M2 · M2.5 는 규격이 없어 표에서 뺐습니다. 접시머리 볼트는 머리 형상 때문에 하중 능력이 낮으므로(ISO 10642 &quot;reduced loadability&quot;) 일반 볼트 토크를 그대로 적용하지 마세요.</>;
  }
  return (
    <SectionCard title={title}>
      <Table className="min-w-[680px] tabular-nums">
        <TableHeader>
          <TableRow>{head.map((h, c) => <TableHead key={h} className={cn(c > 0 && "text-right")}>{symText(h)}</TableHead>)}</TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r, j) => r && (
            <TableRow key={j} className={rowCls(j === i)} onClick={() => selectSize(j)}>
              {r.map((c, n) => (
                <TableCell key={n} className={cn(n > 0 && "text-right", n === hot && "font-bold text-tool")}>
                  {typeof c === "number" ? f(c) : c}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Note>{note}</Note>
      <SourceList list={SRC.tbl[type]} />
    </SectionCard>
  );
}
