import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StartAnalysis } from "@/components/home/StartAnalysis";
import { sectionTitle } from "@/lib/client/format";
import { NAV_ITEMS, type NavItem } from "@/lib/nav";

const PIPELINE: { step: string; owner: string; human?: boolean }[] = [
  { step: "Understand", owner: "LLM" },
  { step: "Decide", owner: "UX rules" },
  { step: "Constrain", owner: "Design system" },
  { step: "Generate", owner: "LLM" },
  { step: "Validate", owner: "Evaluator" },
  { step: "Direct", owner: "You", human: true },
];

function ToolCard({ item, large }: { item: NavItem; large?: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className={`group flex items-start gap-3 rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all hover:border-blue-200 hover:shadow-sm ${
        large ? "p-4" : "px-4 py-3.5"
      }`}
    >
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-500 transition-colors group-hover:bg-blue-50 group-hover:text-blue-600">
        <Icon aria-hidden className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2 font-medium text-slate-900 group-hover:text-blue-600">
          {item.label}
          <ArrowRight
            aria-hidden
            className="h-3.5 w-3.5 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600"
          />
        </span>
        <span className="mt-0.5 block text-sm text-slate-500">{item.description}</span>
      </span>
    </Link>
  );
}

export default function Home() {
  const flow = NAV_ITEMS.filter((i) => i.group === "flow");
  const tools = NAV_ITEMS.filter((i) => i.group === "tools");

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-9 px-4 py-10 sm:px-8">
      <section className="flex flex-col gap-5">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          AI that reasons about UX before it generates it.
        </h1>
        <StartAnalysis />
      </section>

      <section aria-labelledby="how-title" className="flex flex-col gap-3">
        <h2 id="how-title" className={sectionTitle}>
          How it works
        </h2>
        <ol className="grid grid-cols-2 divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:grid-cols-3 sm:divide-x lg:grid-cols-6 lg:divide-y-0">
          {PIPELINE.map((p, i) => (
            <li key={p.step} className="flex flex-col gap-1 px-4 py-3.5">
              <span className="font-mono text-[11px] text-slate-400">0{i + 1}</span>
              <span className="text-sm font-medium text-slate-900">{p.step}</span>
              <span className={p.human ? "text-xs font-medium text-blue-600" : "text-xs text-slate-500"}>
                {p.owner}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="flow-title" className="flex flex-col gap-3">
        <h2 id="flow-title" className={sectionTitle}>
          Main flow
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {flow.map((item) => (
            <ToolCard key={item.href} item={item} large />
          ))}
        </div>
      </section>

      <section aria-labelledby="tools-title" className="flex flex-col gap-3">
        <h2 id="tools-title" className={sectionTitle}>
          Tools
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {tools.map((item) => (
            <ToolCard key={item.href} item={item} />
          ))}
        </div>
      </section>
    </main>
  );
}
