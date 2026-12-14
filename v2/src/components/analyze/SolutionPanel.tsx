"use client";

import { useState } from "react";
import { Box, CircleCheck, Puzzle } from "lucide-react";
import type { GapResolutionKind, PolicyOutcome } from "@/lib/schemas";
import {
  GAP_BEHAVIOR_LABELS,
  card,
  humanize,
  inputClass,
  primaryButton,
  secondaryButton,
  sectionTitle,
} from "@/lib/client/format";

const GAP_STYLES: Record<string, string> = {
  block: "border-rose-300 bg-rose-50 dark:border-rose-900 dark:bg-rose-950/40",
  "mark-net-new": "border-amber-300 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40",
  warn: "border-zinc-200 dark:border-zinc-800",
  none: "border-zinc-200 opacity-70 dark:border-zinc-800",
};

function GapItem({
  gap,
  busy,
  onSettle,
  onReopen,
}: {
  gap: PolicyOutcome["gaps"][number];
  busy: boolean;
  onSettle: (kind: GapResolutionKind, reason: string) => void;
  onReopen: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<GapResolutionKind>("accept-risk");
  const [reason, setReason] = useState("");
  const settleable = gap.suggestedResolutions.filter((r) => r !== "override-decision");

  return (
    <li className={`rounded-lg border p-3 text-sm ${GAP_STYLES[gap.behavior]}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-medium text-zinc-900 dark:text-zinc-50">
            {humanize(gap.capability)} <span className="font-normal text-zinc-500">· {gap.kind} · {gap.severity}</span>
          </p>
          <p className="text-zinc-600 dark:text-zinc-400">{GAP_BEHAVIOR_LABELS[gap.behavior]}</p>
          {gap.missing.length > 0 && <p className="text-xs text-zinc-500 dark:text-zinc-400">Missing: {gap.missing.join(", ")}</p>}
          {gap.resolution && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {humanize(gap.resolution.kind)}: {gap.resolution.reason}
            </p>
          )}
        </div>
        {gap.status === "open" ? (
          <button type="button" className={secondaryButton} onClick={() => setOpen((v) => !v)}>
            Resolve…
          </button>
        ) : (
          <button type="button" className={secondaryButton} disabled={busy} onClick={onReopen}>
            Reopen
          </button>
        )}
      </div>
      {open && gap.status === "open" && (
        <form
          className="mt-3 flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (reason.trim()) {
              onSettle(kind, reason.trim());
              setOpen(false);
            }
          }}
        >
          {gap.affectedDecisions.length > 0 && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Or override the {gap.affectedDecisions.map(humanize).join(" / ")} decision to an option your design system supports.
            </p>
          )}
          <select value={kind} onChange={(e) => setKind(e.target.value as GapResolutionKind)} className={inputClass}>
            {settleable.map((r) => (
              <option key={r} value={r}>
                {humanize(r)}
              </option>
            ))}
          </select>
          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason (recorded)" className={inputClass} />
          <div>
            <button type="submit" disabled={busy || !reason.trim()} className={primaryButton}>
              Record
            </button>
          </div>
        </form>
      )}
    </li>
  );
}

/** Patterns, components and design-system gaps derived from the decisions. */
export function SolutionPanel({
  outcome,
  busy,
  onSettleGap,
  onReopenGap,
}: {
  outcome: PolicyOutcome;
  busy: boolean;
  onSettleGap: (gapId: string, kind: GapResolutionKind, reason: string) => void;
  onReopenGap: (gapId: string) => void;
}) {
  const openGaps = outcome.gaps.filter((g) => g.status === "open").length;
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <section className={card} aria-labelledby="patterns-title">
        <h2 id="patterns-title" className={sectionTitle}>
          Patterns
        </h2>
        <ul className="mt-3 flex flex-col gap-2.5 text-sm">
          {outcome.patterns.map((p) => (
            <li key={p.pattern} className="flex flex-col gap-1">
              <span className="flex items-center justify-between gap-2">
                <span className={p.role === "primary" ? "font-semibold text-zinc-900 dark:text-zinc-50" : "text-zinc-700 dark:text-zinc-300"}>
                  {p.name}
                  {p.role === "primary" && <span className="ml-1.5 text-xs font-normal text-blue-700 dark:text-blue-400">primary</span>}
                </span>
                <span className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">{Math.round(p.score * 100)}%</span>
              </span>
              <span className="h-1 overflow-hidden rounded-full bg-stone-100 dark:bg-zinc-800" aria-hidden>
                <span className="block h-full rounded-full bg-blue-600 dark:bg-blue-500" style={{ width: `${Math.round(p.score * 100)}%` }} />
              </span>
            </li>
          ))}
          {outcome.patterns.length === 0 && <li className="text-zinc-500">No pattern fits strongly.</li>}
        </ul>
        {outcome.requiredStates.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">States:</span>
            {outcome.requiredStates.map((st) => (
              <span key={st} className="rounded border border-stone-200/80 bg-stone-50 px-2 py-0.5 text-xs text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                {st}
              </span>
            ))}
          </div>
        )}
      </section>

      <section className={card} aria-labelledby="components-title">
        <h2 id="components-title" className={sectionTitle}>
          Components <span className="normal-case tracking-normal">({outcome.components.length})</span>
        </h2>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {outcome.components.map((c) => (
            <li
              key={c.component}
              title={`${c.serves.map(humanize).join(", ")}${c.via.includes("composite") ? " (composed)" : ""}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1 text-xs font-medium text-zinc-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
            >
              <Box aria-hidden className="h-3.5 w-3.5 text-zinc-400" />
              {c.name}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
          From {outcome.versions.designSystem.id} {outcome.versions.designSystem.version}. Hover a component to see what it covers.
        </p>
      </section>

      <section className={card} aria-labelledby="gaps-title">
        <h2 id="gaps-title" className={sectionTitle}>
          Design-system gaps
        </h2>
        {outcome.blocked && (
          <p role="alert" className="mt-3 rounded-lg bg-rose-50 p-2.5 text-sm text-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
            Layouts are blocked until critical gaps are resolved or accepted.
          </p>
        )}
        {outcome.gaps.length === 0 ? (
          <p className="mt-3 flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-300">
            <CircleCheck aria-hidden className="h-5 w-5" />
            No gaps. Your design system covers everything.
          </p>
        ) : (
          <>
            <p className="mt-3 flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
              <Puzzle aria-hidden className="h-4 w-4 text-amber-500" />
              {openGaps > 0 ? `${openGaps} open of ${outcome.gaps.length}` : `All ${outcome.gaps.length} settled`}
            </p>
            <ul className="mt-3 flex flex-col gap-2">
              {outcome.gaps.map((g) => (
                <GapItem
                  key={g.id}
                  gap={g}
                  busy={busy}
                  onSettle={(kind, reason) => onSettleGap(g.id, kind, reason)}
                  onReopen={() => onReopenGap(g.id)}
                />
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
