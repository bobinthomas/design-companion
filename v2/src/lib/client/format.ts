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
  proceed: "bg-[#e6f0eb] text-[#174e3f] ring-[#c5dbd0]",
  uncertain: "bg-[#f6e8d7] text-[#8a5314] ring-[#ead0b0]",
  "needs-review": "bg-rose-50 text-rose-800 ring-rose-200/80",
};

/** PRD §47: make system-determined vs model-judged vs designer-chosen visible. */
export const SOURCE_LABELS: Record<UXDecision["source"], string> = {
  rule: "Determined by UX rules",
  "decision-model": "Decision-model judgment",
  designer: "Designer decision",
  default: "Default (no evidence)",
};

export const SOURCE_STYLES: Record<UXDecision["source"], string> = {
  rule: "text-[#174e3f]",
  "decision-model": "text-[#2c6b59]",
  designer: "text-[#14221d]",
  default: "text-[#5f7069]",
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
export const textTitle = "text-lg font-semibold tracking-tight text-[#14221d]";
export const textBody = "text-sm text-[#4a5b54]";
export const textMeta = "text-xs text-[#5f7069]";

export const card =
  "rounded-2xl border border-[#d6e3dc] bg-white p-5 shadow-[0_1px_3px_rgba(20,58,47,0.04)]";
export const sectionTitle = "text-[11px] font-semibold uppercase tracking-wider text-[#5f7069]";
export const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#174e3f] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#113d31] disabled:cursor-not-allowed disabled:opacity-40";
export const secondaryButton =
  "inline-flex items-center justify-center gap-1.5 rounded-full border border-[#d0ddd6] bg-white px-4 py-1.5 text-sm font-medium text-[#14221d] transition-colors hover:border-[#b5c9be] hover:bg-[#f4f7f5] disabled:cursor-not-allowed disabled:opacity-40";
export const selectClass =
  "rounded-full border border-[#d0ddd6] bg-white px-3.5 py-1.5 text-sm text-[#14221d] focus:border-[#174e3f] focus:outline-none focus:ring-2 focus:ring-[#174e3f]/15";
export const inputClass =
  "w-full rounded-xl border border-[#e2e6e1] bg-[#f3f3ef] px-3.5 py-2.5 text-sm text-[#14221d] placeholder:text-[#7a8982] focus:border-[#174e3f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#174e3f]/15";
