import type { ConfidenceBand } from "@/lib/schemas";
import { BAND_LABELS } from "@/lib/client/format";

const DOT_STYLES: Record<ConfidenceBand, string> = {
  proceed: "bg-emerald-500",
  uncertain: "bg-amber-500",
  "needs-review": "bg-rose-500",
};

/**
 * A confidence band as a colored dot. The label is always present: visible
 * by default, screen-reader only with `hideLabel`, so status never relies on
 * color alone.
 */
export function StatusDot({ band, hideLabel = false, count }: { band: ConfidenceBand; hideLabel?: boolean; count?: number }) {
  const label = BAND_LABELS[band];
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400" title={hideLabel ? label : undefined}>
      <span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${DOT_STYLES[band]}`} />
      {count !== undefined && <span className="font-medium text-zinc-900 dark:text-zinc-50">{count}</span>}
      <span className={hideLabel ? "sr-only" : undefined}>{label.toLowerCase()}</span>
    </span>
  );
}
