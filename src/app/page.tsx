import Link from "next/link";
import { PageHeader } from "@/components/common/parts";
import { TOOLS, type Tool } from "@/lib/site";

function ToolIcon({ icon }: { icon: Tool["icon"] }) {
  const steel = { fill: "var(--steel-soft)", stroke: "var(--steel)", strokeWidth: 2 };
  const tool = { fill: "var(--tool-soft)", stroke: "var(--tool)", strokeWidth: 2 };
  return (
    <svg viewBox="0 0 92 92" aria-hidden="true" className="size-16 flex-none sm:size-20">
      {icon === "tolerance" && (
        <>
          <rect x={6} y={18} width={80} height={20} rx={3} {...steel} />
          <rect x={6} y={54} width={80} height={20} rx={3} {...steel} />
          <rect x={0} y={40} width={92} height={12} rx={2} {...tool} />
          <line x1={46} y1={4} x2={46} y2={88} stroke="var(--primary)" strokeDasharray="6 3 2 3" />
        </>
      )}
      {icon === "bolt" && (
        <>
          <polygon points="46,6 70,20 70,40 46,54 22,40 22,20" {...steel} />
          <circle cx={46} cy={30} r={10} fill="none" stroke="var(--steel)" strokeWidth={2} />
          <path d="M30 60 L62 60 L62 68 L30 68 Z M30 72 L62 72 L62 80 L30 80 Z" {...tool} />
        </>
      )}
      {icon === "key" && (
        <>
          <path d="M32,20 L60,20 L60,26 A30,30 0 1 1 32,26 Z" {...steel} />
          <rect x={32} y={12} width={28} height={20} rx={2} {...tool} />
          <line x1={46} y1={4} x2={46} y2={90} stroke="var(--primary)" strokeDasharray="6 3 2 3" />
        </>
      )}
    </svg>
  );
}

/** 품번 풍선 (부품 번호를 원 안에 쓰는 도면 기호) */
function Balloon({ n }: { n: number }) {
  return (
    <span className="grid size-8 flex-none place-items-center rounded-full border-[1.5px] border-foreground text-sm font-semibold tabular-nums">
      {n}
    </span>
  );
}

const ROW = "grid grid-cols-[2.5rem_4rem_minmax(0,1fr)] items-center gap-x-4 px-4 sm:grid-cols-[3rem_5rem_minmax(0,1fr)_15rem]";

export default function Home() {
  return (
    <main className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-8 px-4 pt-8 pb-6">
      <PageHeader title="Mechanical Design Helper" std="KS · ISO · DIN" range="공차 · 끼워맞춤, 볼트 · 렌치, 키 · 키홈">
        설계할 때 자주 찾는 규격을 바로 계산하고 그림으로 확인하세요. 아래 부품표에서 도구를 고르세요.
      </PageHeader>

      {/* 부품표: 한 줄이 한 도구 */}
      <section aria-label="도구 목록" className="title-block grid gap-px">
        <div className={`${ROW} py-1.5 text-[0.7rem] text-muted-foreground`}>
          <span>품번</span>
          <span>그림</span>
          <span>품명 · 내용</span>
          <span className="hidden sm:block">규격</span>
        </div>
        {TOOLS.map((t, n) => (
          <Link
            key={t.href}
            href={t.href}
            className={`${ROW} group py-4 transition-colors hover:bg-muted focus-visible:relative focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary`}
          >
            <Balloon n={n + 1} />
            <ToolIcon icon={t.icon} />
            <div>
              <h2 className="text-lg font-bold underline-offset-4 group-hover:underline">{t.title}</h2>
              <p className="mt-1 max-w-[60ch] text-sm leading-relaxed text-muted-foreground">{t.desc}</p>
              <p className="mt-2 text-xs font-medium text-muted-foreground sm:hidden">{t.std}</p>
            </div>
            <span className="hidden text-sm font-medium sm:block">{t.std}</span>
          </Link>
        ))}
      </section>
    </main>
  );
}
