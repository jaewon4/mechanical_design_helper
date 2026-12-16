import { ArrowRightIcon } from "lucide-react";
import { ToolLink } from "@/components/nav-link";
import { TOOLS, type Tool } from "@/lib/site";

function ToolIcon({ icon }: { icon: Tool["icon"] }) {
  const steel = { fill: "var(--steel-soft)", stroke: "var(--steel)", strokeWidth: 2 };
  const tool = { fill: "var(--tool-soft)", stroke: "var(--tool)", strokeWidth: 2 };
  return (
    <svg viewBox="0 0 92 92" aria-hidden="true" className="size-20 flex-none">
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

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-4 pt-12 pb-10">
      <p className="text-xs font-semibold tracking-wider text-primary">KS · ISO · DIN 규격 빠른 찾기</p>
      <h1 className="mt-1 text-4xl font-extrabold tracking-tight">기계설계 도우미</h1>
      <p className="mt-2 mb-8 text-lg text-muted-foreground">설계할 때 자주 찾는 규격을 바로 계산하고 그림으로 확인하세요.</p>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map(t => (
          <ToolLink
            key={t.href}
            tool={t}
            className="group flex items-center gap-5 rounded-2xl bg-card p-6 ring-1 ring-foreground/10 transition hover:-translate-y-0.5 hover:shadow-lg hover:ring-primary/60"
          >
            <ToolIcon icon={t.icon} />
            <div>
              <h2 className="text-lg font-bold">{t.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t.desc}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-primary">
                열기 <ArrowRightIcon className="size-4 transition group-hover:translate-x-0.5" />
              </span>
            </div>
          </ToolLink>
        ))}
      </div>
    </main>
  );
}
