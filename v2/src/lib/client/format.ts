import type { ConfidenceBand, UXDecision } from "@/lib/schemas";

/** "persistent-filter-bar" → "Persistent filter bar" */
export function humanize(id: string): string {
  const text = id.replace(/-/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export const pct = (p: number) => `${Math.round(p * 100)}%`;

export const BAND_LABELS: Record<ConfidenceBand, string> = {
  proceed: "Confident",
  uncertain: "Uncertain",
  "needs-review": "Needs review",
};

export const BAND_STYLES: Record<ConfidenceBand, string> = {
  proceed: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
  uncertain: "bg-amber-50 text-amber-700 ring-amber-200/80",
  "needs-review": "bg-rose-50 text-rose-700 ring-rose-200/80",
};

/** PRD §47: make system-determined vs model-judged vs designer-chosen visible. */
export const SOURCE_LABELS: Record<UXDecision["source"], string> = {
  rule: "Determined by UX rules",
  "decision-model": "Decision-model judgment",
  designer: "Designer decision",
  default: "Default (no evidence)",
};

export const SOURCE_STYLES: Record<UXDecision["source"], string> = {
  rule: "text-blue-600",
  "decision-model": "text-sky-600",
  designer: "text-slate-900",
  default: "text-slate-500",
};

export const PROVIDER_LABELS: Record<string, string> = {
  jev: "Jev",
  llm: "Your LLM, answering as a decision model",
  mock: "Demo judgments (keyword-based)",
};

export const GAP_BEHAVIOR_LABELS: Record<string, string> = {
  block: "Blocks generation",
  "mark-net-new": "Net-new component needed",
  warn: "Warning",
  none: "Settled",
};

/**
 * Three text levels. Title for headings, body for anything people need to
 * read, meta only for labels, counts and timestamps (never for sentences).
 */
export const textTitle = "text-lg font-semibold tracking-tight text-slate-900";
export const textBody = "text-sm text-slate-600";
export const textMeta = "text-xs text-slate-500";

export const card =
  "rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]";
export const sectionTitle = "text-[11px] font-semibold uppercase tracking-wider text-slate-500";
export const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40";
export const secondaryButton =
  "inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";
export const selectClass =
  "rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15";
export const inputClass =
  "w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15";
