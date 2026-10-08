import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, Blocks, Lightbulb, Scale, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { StartAnalysis } from "@/components/home/StartAnalysis";
import { NAV_ITEMS, type NavItem } from "@/lib/nav";

const PIPELINE: { step: string; owner: string; icon: LucideIcon; human?: boolean }[] = [
  { step: "Understand", owner: "LLM", icon: Lightbulb },
  { step: "Decide", owner: "UX rules", icon: Scale },
  { step: "Constrain", owner: "Design system", icon: Blocks },
  { step: "Generate", owner: "LLM", icon: Sparkles },
  { step: "Validate", owner: "Evaluator", icon: ShieldCheck },
  { step: "Direct", owner: "You", icon: UserCheck, human: true },
];

function ToolCard({ item, large }: { item: NavItem; large?: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className={`group flex items-center gap-3 rounded-2xl border border-zinc-200 bg-white transition-colors hover:border-violet-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-violet-700 ${
        large ? "p-4" : "px-4 py-3"
      }`}
    >
      <span
        className={`flex shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300 ${
          large ? "h-10 w-10" : "h-8 w-8"
        }`}
      >
        <Icon aria-hidden className={large ? "h-5 w-5" : "h-4 w-4"} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium text-zinc-900 group-hover:text-violet-700 dark:text-zinc-50 dark:group-hover:text-violet-300">
          {item.label}
        </span>
        <span className="block text-sm text-zinc-500 dark:text-zinc-400">{item.description}</span>
      </span>
      <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-zinc-300 transition-transform group-hover:translate-x-0.5 group-hover:text-violet-500 dark:text-zinc-600" />
    </Link>
  );
}

export default function Home() {
  const flow = NAV_ITEMS.filter((i) => i.group === "flow");
  const tools = NAV_ITEMS.filter((i) => i.group === "tools");

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-10 px-6 py-12">
      <section className="flex flex-col gap-5">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          AI that reasons about UX before it generates it.
        </h1>
        <StartAnalysis />
      </section>

      <section aria-labelledby="how-title" className="flex flex-col gap-4">
        <h2 id="how-title" className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          How it works
        </h2>
        <ol className="grid grid-cols-3 gap-y-6 sm:grid-cols-6">
          {PIPELINE.map((p, i) => {
            const Icon = p.icon;
            return (
              <li key={p.step} className="relative flex flex-col items-center gap-1.5 text-center">
                {/* Connector to the next step (hidden at the end of each row). */}
                {i < PIPELINE.length - 1 && (
                  <span
                    aria-hidden
                    className={`absolute top-5 left-[calc(50%+1.5rem)] h-px w-[calc(100%-3rem)] bg-zinc-200 dark:bg-zinc-800 ${i === 2 ? "hidden sm:block" : ""}`}
                  />
                )}
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-full border ${
                    p.human
                      ? "border-violet-300 bg-violet-600 text-white dark:border-violet-500 dark:bg-violet-500"
                      : "border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                  }`}
                >
                  <Icon aria-hidden className="h-4.5 w-4.5" />
                </span>
                <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50">{p.step}</span>
                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                  {p.owner}
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="flow-title" className="flex flex-col gap-3">
        <h2 id="flow-title" className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Main flow
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {flow.map((item) => (
            <ToolCard key={item.href} item={item} large />
          ))}
        </div>
      </section>

      <section aria-labelledby="tools-title" className="flex flex-col gap-3">
        <h2 id="tools-title" className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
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
