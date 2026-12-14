import type { ReactNode } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, Microscope } from "lucide-react";
import { primaryButton } from "@/lib/client/format";

/** A centered "nothing here yet" with one way forward. */
export function EmptyState({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: ReactNode }) {
  return (
    <section className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-stone-300 bg-white/50 px-6 py-12 text-center dark:border-zinc-700 dark:bg-zinc-900/30">
      <span className="flex h-10 w-10 items-center justify-center rounded-md border border-stone-200 bg-white text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
        <Icon aria-hidden className="h-5 w-5" />
      </span>
      <p className="font-medium text-zinc-900 dark:text-zinc-100">{title}</p>
      {children}
    </section>
  );
}

/** For screens that work on a saved analysis when this browser has none yet. */
export function NeedsAnalysis({ what }: { what: string }) {
  return (
    <EmptyState icon={Microscope} title="No saved analysis yet">
      <p className="max-w-md text-sm text-zinc-500 dark:text-zinc-400">{what}</p>
      <Link href="/analyze" className={`${primaryButton} mt-2`}>
        Start an analysis
        <ArrowRight aria-hidden className="h-4 w-4" />
      </Link>
    </EmptyState>
  );
}
