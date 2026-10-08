import type { ReactNode } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, Microscope } from "lucide-react";
import { primaryButton } from "@/lib/client/format";

/** A centered "nothing here yet" with one way forward. */
export function EmptyState({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: ReactNode }) {
  return (
    <section className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-zinc-300 px-6 py-12 text-center dark:border-zinc-700">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
        <Icon aria-hidden className="h-6 w-6" />
      </span>
      <p className="font-medium text-zinc-900 dark:text-zinc-50">{title}</p>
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
