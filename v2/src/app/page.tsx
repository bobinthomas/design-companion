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
      className={`group flex items-start gap-3 rounded-2xl border border-[#d6e3dc] bg-white shadow-[0_1px_3px_rgba(20,58,47,0.04)] transition-all hover:border-[#b5c9be] hover:shadow-sm ${
        large ? "p-4" : "px-4 py-3.5"
      }`}
    >
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#f3f3ef] text-[#174e3f] transition-colors group-hover:bg-[#e6f0eb]">
        <Icon aria-hidden className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2 font-medium text-[#14221d] group-hover:text-[#174e3f]">
          {item.label}
          <ArrowRight
            aria-hidden
            className="h-3.5 w-3.5 shrink-0 text-[#b5c9be] transition-transform group-hover:translate-x-0.5 group-hover:text-[#174e3f]"
          />
        </span>
        <span className="mt-0.5 block text-sm text-[#4a5b54]">{item.description}</span>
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
        <h1 className="text-3xl font-semibold tracking-tight text-[#14221d]">
          AI that reasons about UX before it generates it.
        </h1>
        <StartAnalysis />
      </section>

      <section aria-labelledby="how-title" className="flex flex-col gap-3">
        <h2 id="how-title" className={sectionTitle}>
          How it works
        </h2>
        <ol className="grid grid-cols-2 divide-y divide-[#eaece8] overflow-hidden rounded-2xl border border-[#d6e3dc] bg-white shadow-[0_1px_3px_rgba(20,58,47,0.04)] sm:grid-cols-3 sm:divide-x lg:grid-cols-6 lg:divide-y-0">
          {PIPELINE.map((p, i) => (
            <li key={p.step} className="flex flex-col gap-1 px-4 py-3.5">
              <span className="font-mono text-[11px] text-[#6f7f78]">0{i + 1}</span>
              <span className="text-sm font-medium text-[#14221d]">{p.step}</span>
              <span className={p.human ? "text-xs font-medium text-[#174e3f]" : "text-xs text-[#5f7069]"}>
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
