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
      className={`group flex items-start gap-3 rounded-lg border border-stone-200/90 bg-white transition-colors hover:border-stone-300 hover:bg-stone-50/40 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700 dark:hover:bg-zinc-800/40 ${
        large ? "p-4" : "px-4 py-3.5"
      }`}
    >
      <Icon
        aria-hidden
        className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400 transition-colors group-hover:text-zinc-700 dark:text-zinc-500 dark:group-hover:text-zinc-200"
      />
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2 font-medium text-zinc-900 dark:text-zinc-100">
          {item.label}
          <ArrowRight
            aria-hidden
            className="h-3.5 w-3.5 shrink-0 text-zinc-300 transition-transform group-hover:translate-x-0.5 group-hover:text-zinc-600 dark:text-zinc-600 dark:group-hover:text-zinc-300"
          />
        </span>
        <span className="mt-0.5 block text-sm text-zinc-500 dark:text-zinc-400">{item.description}</span>
      </span>
    </Link>
  );
}

export default function Home() {
  const flow = NAV_ITEMS.filter((i) => i.group === "flow");
  const tools = NAV_ITEMS.filter((i) => i.group === "tools");

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-4 py-10 sm:px-6">
      <section className="flex flex-col gap-5">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          AI that reasons about UX before it generates it.
        </h1>
        <StartAnalysis />
      </section>

      <section aria-labelledby="how-title" className="flex flex-col gap-3">
        <h2 id="how-title" className={sectionTitle}>
          How it works
        </h2>
        <ol className="grid grid-cols-2 divide-y divide-stone-200/80 overflow-hidden rounded-lg border border-stone-200/90 bg-white sm:grid-cols-3 sm:divide-x lg:grid-cols-6 lg:divide-y-0 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
          {PIPELINE.map((p, i) => (
            <li key={p.step} className="flex flex-col gap-1 px-4 py-3">
              <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">0{i + 1}</span>
              <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{p.step}</span>
              <span
                className={
                  p.human
                    ? "text-xs font-medium text-blue-700 dark:text-blue-400"
                    : "text-xs text-zinc-500 dark:text-zinc-400"
                }
              >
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
