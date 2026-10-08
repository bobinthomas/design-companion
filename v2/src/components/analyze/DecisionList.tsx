"use client";

import { useState, type ReactNode } from "react";
import { Check, ChevronDown, SlidersHorizontal } from "lucide-react";
import type { UXDecision } from "@/lib/schemas";
import { StatusDot } from "@/components/ui/StatusDot";
import { DECISION_ICONS } from "@/lib/client/icons";
import { SOURCE_LABELS, SOURCE_STYLES, humanize, pct, secondaryButton } from "@/lib/client/format";

const BAND_ORDER = { "needs-review": 0, uncertain: 1, proceed: 2 } as const;

/**
 * PRD §47: one decision per row. Category, choice and confidence are always
 * visible; who determined it and why open on demand.
 */
function DecisionRow({
  decision,
  accepted,
  onAccept,
  onInspect,
}: {
  decision: UXDecision;
  accepted: boolean;
  onAccept: () => void;
  onInspect: () => void;
}) {
  const [open, setOpen] = useState(false);
  const Icon = DECISION_ICONS[decision.decision];
  const vetoed = decision.alternatives.filter((a) => a.vetoed);
  const designer = decision.source === "designer";

  return (
    <li className="border-b border-zinc-100 last:border-0 dark:border-zinc-800">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            <Icon aria-hidden className="h-4 w-4" />
          </span>
          <span className="min-w-0">
            <span className="block text-xs text-zinc-500 dark:text-zinc-400">{decision.label}</span>
            <span className="block font-medium text-zinc-900 dark:text-zinc-50">{humanize(decision.result.choice)}</span>
          </span>
          <ChevronDown aria-hidden className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${open ? "rotate-180" : ""}`} />
          <span className="sr-only">{open ? "Hide why" : "Show why"}</span>
        </button>

        <span title={`${pct(decision.result.confidence)} confidence. A signal, not proof of correctness.`}>
          {designer ? (
            <span className="rounded-full bg-violet-100 px-2 py-0.5 text-xs font-medium text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
              Your choice
            </span>
          ) : (
            <StatusDot band={decision.band} />
          )}
        </span>

        <div className="flex items-center gap-2">
          {designer ? null : accepted ? (
            <span className="inline-flex w-[5.5rem] items-center justify-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-300">
              <Check aria-hidden className="h-4 w-4" />
              Accepted
            </span>
          ) : (
            <button type="button" onClick={onAccept} className={`${secondaryButton} w-[5.5rem]`}>
              <Check aria-hidden className="h-3.5 w-3.5" />
              Accept
            </button>
          )}
          <button type="button" onClick={onInspect} className={secondaryButton}>
            <SlidersHorizontal aria-hidden className="h-3.5 w-3.5" />
            {designer ? "Inspect" : "Change"}
          </button>
        </div>
      </div>

      {open && (
        <div className="flex flex-col gap-2 px-4 pb-4 pl-16 text-sm">
          <p className={`text-xs font-medium ${SOURCE_STYLES[decision.source]}`}>
            {SOURCE_LABELS[decision.source]} · {pct(decision.result.confidence)} confidence
          </p>
          {decision.reasons.length > 0 && (
            <ul className="flex list-disc flex-col gap-1 pl-4 text-zinc-700 dark:text-zinc-300">
              {decision.reasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          )}
          {vetoed.length > 0 && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Ruled out: {vetoed.map((a) => humanize(a.choice)).join(", ")}</p>
          )}
          {designer && decision.override && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">You overrode {humanize(decision.override.systemChoice)}</p>
          )}
        </div>
      )}
    </li>
  );
}

/**
 * Decisions split in two: the ones worth a look first (uncertain, needs
 * review), then the confident ones, which can be accepted together.
 */
export function DecisionList({
  decisions,
  isAccepted,
  onAccept,
  onAcceptAll,
  onInspect,
}: {
  decisions: UXDecision[];
  isAccepted: (d: UXDecision) => boolean;
  onAccept: (d: UXDecision) => void;
  onAcceptAll: (ds: UXDecision[]) => void;
  onInspect: (d: UXDecision) => void;
}) {
  const sorted = [...decisions].sort((a, b) => BAND_ORDER[a.band] - BAND_ORDER[b.band]);
  const review = sorted.filter((d) => d.band !== "proceed" && d.source !== "designer");
  const settled = sorted.filter((d) => d.band === "proceed" || d.source === "designer");
  const pending = settled.filter((d) => d.source !== "designer" && !isAccepted(d));

  const group = (title: string, items: UXDecision[], action?: ReactNode) =>
    items.length > 0 && (
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
            {title} <span className="font-normal text-zinc-400">({items.length})</span>
          </h3>
          {action}
        </div>
        <ul className="rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          {items.map((d) => (
            <DecisionRow
              key={d.id}
              decision={d}
              accepted={isAccepted(d)}
              onAccept={() => onAccept(d)}
              onInspect={() => onInspect(d)}
            />
          ))}
        </ul>
      </div>
    );

  return (
    <div className="flex flex-col gap-5">
      {group("Worth a look", review)}
      {group(
        "Confident",
        settled,
        pending.length > 0 && (
          <button type="button" className={secondaryButton} onClick={() => onAcceptAll(pending)}>
            <Check aria-hidden className="h-3.5 w-3.5" />
            Accept all {pending.length}
          </button>
        )
      )}
    </div>
  );
}
