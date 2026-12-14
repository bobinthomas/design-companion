"use client";

import { useState } from "react";
import { AlertTriangle, ArrowRight, Maximize2 } from "lucide-react";
import { DemoTag } from "@/components/ui/ModeBanner";
import { Disclosure } from "@/components/ui/Disclosure";
import { StatusDot } from "@/components/ui/StatusDot";
import { LayoutPreview, PREVIEW_SIZE, type PreviewDevice } from "@/components/preview/LayoutPreview";
import { PreviewDialog } from "@/components/preview/PreviewDialog";
import { ScaledFrame } from "@/components/preview/ScaledFrame";
import type { CopyRun, DirectionCheck, EvaluationRun, LayoutBrainstorm, LayoutVariant, PolicyOutcome, UXEvaluation, UXState } from "@/lib/schemas";
import {
  CompareSummary,
  EVALUATION_QUESTION_COUNT,
  EvaluationReport,
  IssueList,
  RunMeta,
  scoreTone,
} from "@/components/evaluate/EvaluationReport";
import {
  card,
  humanize,
  inputClass,
  pct,
  primaryButton,
  secondaryButton,
  sectionTitle,
  selectClass,
} from "@/lib/client/format";

interface Lookups {
  componentName: Map<string, string>;
  /** "Bulk action bar" for a gap id, for placeholders. */
  gapLabel: (gapId: string) => string;
  ruleCode: Map<string, string>;
  decision: Map<string, { label: string; choice: string }>;
  gapCapability: Map<string, string>;
}

function lookups(outcome: PolicyOutcome): Lookups {
  const gapCapability = new Map(outcome.gaps.map((g) => [g.id, g.capability]));
  return {
    componentName: new Map(outcome.components.map((c) => [c.component, c.name])),
    gapLabel: (id) => humanize(gapCapability.get(id) ?? id),
    ruleCode: new Map(outcome.rulesFired.map((r) => [r.ruleId, r.code])),
    decision: new Map(outcome.decisions.map((d) => [d.decision, { label: d.label, choice: d.result.choice }])),
    gapCapability: new Map(outcome.gaps.map((g) => [g.id, g.capability])),
  };
}

function List({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <p className={sectionTitle}>{title}</p>
      <ul className="mt-1 flex list-disc flex-col gap-0.5 pl-4 text-sm text-zinc-700 dark:text-zinc-300">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  );
}

/** One direction: a sketch first; regions, reasoning and checks open on demand. */
function DirectionCard({
  variant,
  check,
  evaluation,
  names,
  state,
  copy,
  device,
  onOpen,
}: {
  variant: LayoutVariant;
  check?: DirectionCheck;
  evaluation?: UXEvaluation;
  names: Lookups;
  state: UXState;
  copy?: CopyRun;
  device: PreviewDevice;
  onOpen: () => void;
}) {
  return (
    <article className={`${card} flex flex-col gap-4`} aria-labelledby={`direction-${variant.id}`}>
      <header className="flex flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <h3 id={`direction-${variant.id}`} className="font-semibold text-zinc-900 dark:text-zinc-50">
            {variant.title}
          </h3>
          {/* One number per direction: the evaluation score once there is one, otherwise decision confidence. */}
          {evaluation ? (
            <span className={`text-lg font-semibold tabular-nums ${scoreTone(evaluation.overallScore)}`} title="UX evaluation score">
              {evaluation.overallScore}
              <span className="text-xs font-normal text-zinc-400">/100</span>
            </span>
          ) : (
            check && (
              <span title={`${pct(check.confidence)}: mean confidence of the decisions this direction builds on`}>
                <StatusDot band={check.band} />
              </span>
            )
          )}
        </div>
        {variant.strategy !== variant.title && <p className="text-xs font-medium text-blue-700 dark:text-blue-400">{variant.strategy}</p>}
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{variant.summary}</p>
      </header>

      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open full preview of ${variant.title}`}
        className="group relative overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 text-left dark:border-zinc-800 dark:bg-zinc-950"
      >
        <ScaledFrame
          width={PREVIEW_SIZE[device].width}
          height={PREVIEW_SIZE[device].height}
          fit={device === "phone" ? "contain" : "width"}
          className={device === "phone" ? "aspect-[4/5] p-3" : ""}
        >
          <div aria-hidden inert className={`h-full w-full overflow-hidden ${device === "phone" ? "rounded-[2.5rem] ring-1 ring-black/10" : ""}`}>
            <LayoutPreview variant={variant} state={state} componentName={names.componentName} gapLabel={names.gapLabel} copy={copy} device={device} />
          </div>
        </ScaledFrame>
        <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition group-hover:bg-black/25 group-hover:opacity-100 group-focus-visible:bg-black/25 group-focus-visible:opacity-100">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-1.5 text-sm font-medium text-zinc-900 shadow-lg">
            <Maximize2 aria-hidden className="h-4 w-4" />
            Open preview
          </span>
        </span>
      </button>

      <div className="flex flex-col gap-3">
        <Disclosure summary={<>Regions and components ({variant.regions.length})</>}>
          <ol className="flex flex-col gap-2" aria-label={`${variant.title} regions, top to bottom`}>
            {variant.regions.map((r, i) => (
              <li key={`${r.name}-${i}`} className="flex gap-2 text-sm">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-[10px] font-semibold text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="font-medium text-zinc-900 dark:text-zinc-50">{r.name}</p>
                  <ul className="mt-1 flex flex-wrap gap-1">
                    {r.components.map((c, j) =>
                      "component" in c ? (
                        <li
                          key={j}
                          className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"
                          title={`${c.purpose}${c.states.length > 0 ? ` · states: ${c.states.join(", ")}` : ""}`}
                        >
                          {names.componentName.get(c.component) ?? c.component}
                          {c.variant && <span className="text-zinc-500"> ({c.variant})</span>}
                        </li>
                      ) : (
                        <li
                          key={j}
                          title={c.purpose}
                          className="rounded-md border border-dashed border-amber-400 bg-amber-50 px-1.5 py-0.5 text-xs text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200"
                        >
                          <span className="sr-only">Placeholder for a design-system gap: </span>
                          {humanize(names.gapCapability.get(c.gap) ?? c.gap)} (missing)
                        </li>
                      )
                    )}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </Disclosure>

        <Disclosure summary="Why this direction">
          <div className="flex flex-col gap-3 text-sm">
            <p className="text-zinc-700 dark:text-zinc-300">{variant.rationale}</p>
            <List title="Advantages" items={variant.advantages} />
            <List title="Trade-offs" items={variant.tradeoffs} />
            <List
              title="Builds on these decisions"
              items={variant.supportingDecisions.map((d) => {
                const info = names.decision.get(d);
                return info ? `${info.label}: ${humanize(info.choice)}` : humanize(d);
              })}
            />
            {variant.rulesApplied.length > 0 && (
              <div>
                <p className={sectionTitle}>Rules</p>
                <p className="mt-1 font-mono text-xs text-blue-700 dark:text-blue-400">
                  {variant.rulesApplied.map((r) => names.ruleCode.get(r) ?? r).join(" · ")}
                </p>
              </div>
            )}
            <List title="On phones" items={variant.mobileNotes} />
            <List title="On desktop" items={variant.desktopNotes} />
          </div>
        </Disclosure>
      </div>

      {check && (check.uncoveredDecisions.length > 0 || check.unusedComponents.length > 0) && (
        <div className="mt-auto rounded-lg bg-zinc-100 p-2.5 text-xs text-zinc-600 dark:bg-zinc-800/60 dark:text-zinc-400">
          {check.uncoveredDecisions.length > 0 && (
            <p>Doesn&apos;t show: {check.uncoveredDecisions.map((d) => names.decision.get(d)?.label ?? humanize(d)).join(", ")}</p>
          )}
          {check.unusedComponents.length > 0 && (
            <p>Leaves out: {check.unusedComponents.map((c) => names.componentName.get(c) ?? c).join(", ")}</p>
          )}
        </div>
      )}
    </article>
  );
}

/** PRD §23 Layout Brainstorm: directions inside the space the decisions define. */
export function LayoutDirections({
  outcome,
  runs,
  evaluations,
  stale,
  busy,
  evaluating,
  onGenerate,
  onEvaluate,
  view,
  selectedRunId,
  onSelectRun,
  onNext,
  state,
  copy,
}: {
  /** The analysed problem, for the previews' sample content. */
  state: UXState;
  /** The latest UI copy run, so previews use its words when there is one. */
  copy?: CopyRun;
  /** Layouts and their evaluation are separate steps of the Analyze flow. */
  view: "layouts" | "evaluate";
  /** Lifted to the page so both views show the same run. */
  selectedRunId: string | null;
  onSelectRun: (id: string | null) => void;
  /** Moves from the layouts view to the evaluate step. */
  onNext?: () => void;
  outcome: PolicyOutcome;
  runs: LayoutBrainstorm[];
  /** The session's evaluation runs, newest first. */
  evaluations: EvaluationRun[];
  /** True when the decisions changed since a run was made against them. */
  stale: (basedOn: readonly { decision: string; choice: string }[]) => boolean;
  busy: boolean;
  evaluating: boolean;
  onGenerate: (instruction: string) => void;
  onEvaluate: (run: LayoutBrainstorm) => void;
}) {
  const [instruction, setInstruction] = useState("");
  const [previewing, setPreviewing] = useState<number | null>(null);
  const device: PreviewDevice = state.context.device === "mobile" ? "phone" : "desktop";
  const run = runs.find((r) => r.id === selectedRunId) ?? runs[0];
  const names = lookups(outcome);
  const blocking = outcome.gaps.filter((g) => g.behavior === "block");
  const evaluation = run ? evaluations.find((e) => e.subjects.every((s) => s.layoutRunId === run.id)) : undefined;
  const runStale = run ? stale(run.basedOn) : false;

  return (
    <section aria-labelledby="layouts-title" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="layouts-title" className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            {view === "layouts" ? "Layout directions" : "Evaluate and compare"}
          </h2>
          <p className="max-w-2xl text-sm text-zinc-500 dark:text-zinc-400">
            {view === "layouts"
              ? "Built only from your design system. Gaps show as placeholders."
              : `${EVALUATION_QUESTION_COUNT} questions per direction, plus checks in code, across 12 UX categories.`}
          </p>
        </div>
        {runs.length > 1 && (
          <select
            aria-label="Earlier layout runs"
            value={run?.id}
            onChange={(e) => onSelectRun(e.target.value)}
            className={selectClass}
          >
            {runs.map((r, i) => (
              <option key={r.id} value={r.id}>
                {i === 0 ? "Latest" : `Earlier (${new Date(r.generatedAt).toLocaleTimeString()})`}
                {r.instruction ? ` · ${r.instruction.slice(0, 30)}` : ""}
              </option>
            ))}
          </select>
        )}
      </div>

      {view === "evaluate" ? null : blocking.length > 0 ? (
        <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
          Layouts can&apos;t be generated yet: your design system is missing{" "}
          {blocking.map((g) => humanize(g.capability).toLowerCase()).join(", ")}, which a critical rule requires. Resolve or
          accept {blocking.length === 1 ? "that gap" : "those gaps"} above, or override the{" "}
          {[...new Set(blocking.flatMap((g) => g.affectedDecisions))].map((d) => names.decision.get(d)?.label.toLowerCase() ?? d).join(" / ")}{" "}
          decision.
        </p>
      ) : (
        <form
          className={`${card} flex flex-col gap-3 sm:flex-row sm:items-end`}
          onSubmit={(e) => {
            e.preventDefault();
            onSelectRun(null);
            onGenerate(instruction);
          }}
        >
          <label className="flex flex-1 flex-col gap-1 text-sm">
            <span className="text-zinc-600 dark:text-zinc-400">Steer the directions (optional; needs an LLM)</span>
            <input
              value={instruction}
              maxLength={500}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder="e.g. Make one direction work well one-handed on a phone"
              className={inputClass}
            />
          </label>
          <button type="submit" disabled={busy} className={primaryButton}>
            {busy ? "Generating…" : runs.length > 0 ? "Generate again" : "Brainstorm layouts"}
          </button>
        </form>
      )}

      {run && (
        <>
          {view === "layouts" && (
          <>
          <div className="flex flex-col gap-1 text-xs text-zinc-500 dark:text-zinc-400">
            <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
              {run.source === "draft" ? <DemoTag label="Drafted without an LLM" /> : <span>Generated by {run.model} ·</span>}
              <span>
                {new Date(run.generatedAt).toLocaleString()} · design system {run.designSystem.id} {run.designSystem.version}
                {run.instruction && <> · steering: &ldquo;{run.instruction}&rdquo;</>}
              </span>
            </p>
            {runStale && (
              <p role="status" className="flex items-center gap-1.5 text-amber-800 dark:text-amber-300">
                <AlertTriangle aria-hidden className="h-3.5 w-3.5 shrink-0" />
                Your decisions have changed since these directions were generated. Generate again to reflect them.
              </p>
            )}
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {run.output.variants.map((v, i) => (
              <DirectionCard
                key={v.id}
                variant={v}
                check={run.checks.find((c) => c.variantId === v.id)}
                evaluation={evaluation?.evaluations.find((e) => e.subjectId === v.id)}
                names={names}
                state={state}
                copy={copy}
                device={device}
                onOpen={() => setPreviewing(i)}
              />
            ))}
          </div>
          {run.output.assumptions.length > 0 && (
            <div className={card}>
              <List title="Assumptions" items={run.output.assumptions} />
            </div>
          )}
          {onNext && (
            <div>
              <button type="button" className={primaryButton} onClick={onNext}>
                {evaluation ? "See evaluation" : "Next: evaluate"}
                <ArrowRight aria-hidden className="h-4 w-4" />
              </button>
            </div>
          )}
          </>
          )}

          {view === "evaluate" && (
          <section aria-label="Evaluation" className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Comparing {run.output.variants.map((v) => v.title).join(", ")}
              </p>
              <button
                type="button"
                className={evaluation ? secondaryButton : primaryButton}
                disabled={evaluating || busy || runStale}
                title={runStale ? "Generate the directions again first" : undefined}
                onClick={() => onEvaluate(run)}
              >
                {evaluating ? "Evaluating…" : evaluation ? "Evaluate again" : "Evaluate directions"}
              </button>
            </div>
            {evaluation && (
              <>
                <RunMeta run={evaluation} stale={stale(evaluation.basedOn)} showNotices={false} />
                <CompareSummary run={evaluation} />
                {evaluation.evaluations.some((e) => e.issues.length > 0) && (
                  <div className="flex flex-col gap-2">
                    <h3 className={sectionTitle}>Top issues</h3>
                    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                      {evaluation.evaluations
                        .filter((e) => e.issues.length > 0)
                        .map((e) => (
                          <div key={e.subjectId} className={`${card} flex flex-col gap-2`}>
                            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                              {evaluation.subjects.find((s) => s.id === e.subjectId)?.label ?? e.subjectId}
                            </p>
                            <IssueList evaluation={e} limit={2} />
                          </div>
                        ))}
                    </div>
                  </div>
                )}
                <Disclosure summary="Full reports: evidence, all issues, all checks">
                  <div className="grid gap-4 lg:grid-cols-2">
                    {evaluation.evaluations.map((e) => (
                      <EvaluationReport
                        key={e.subjectId}
                        evaluation={e}
                        label={evaluation.subjects.find((s) => s.id === e.subjectId)?.label ?? e.subjectId}
                      />
                    ))}
                  </div>
                </Disclosure>
              </>
            )}
          </section>
          )}
        </>
      )}
      {run && previewing !== null && run.output.variants[previewing] && (
        <PreviewDialog
          variants={run.output.variants}
          index={previewing}
          onIndex={setPreviewing}
          onClose={() => setPreviewing(null)}
          state={state}
          componentName={names.componentName}
          gapLabel={names.gapLabel}
          copy={copy}
          initialDevice={device}
        />
      )}
    </section>
  );
}
