"use client";

import { useEffect, useRef, useState } from "react";
import posthog from "posthog-js";
import { ArrowRight, ClipboardCheck, FileText, LayoutTemplate, Microscope, Scale } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { BriefForm } from "@/components/analyze/BriefForm";
import { DecisionList } from "@/components/analyze/DecisionList";
import { DecisionInspector } from "@/components/analyze/DecisionInspector";
import { LayoutDirections } from "@/components/analyze/LayoutDirections";
import { QuestionsTable } from "@/components/analyze/QuestionsTable";
import { SolutionPanel } from "@/components/analyze/SolutionPanel";
import { StateReview } from "@/components/analyze/StateReview";
import { DemoTag, ModeBanner } from "@/components/ui/ModeBanner";
import { StatusDot } from "@/components/ui/StatusDot";
import { Stepper, type Step } from "@/components/ui/Stepper";
import { requestAnalysis, requestEvaluation, requestLayouts, requestState } from "@/lib/client/api";
import { PROVIDER_LABELS, primaryButton, secondaryButton } from "@/lib/client/format";
import { friendlyNotices } from "@/lib/client/notices";
import {
  acceptDecision,
  addOverride,
  createSession,
  decisionsChangedSince,
  isAccepted,
  removeOverride,
  reopenGap,
  sessionLabel,
  settleGap,
  withAnalysis,
  withEvaluation,
  withLayouts,
  withState,
  type AnalysisSession,
} from "@/lib/session/session";
import { deleteSession, downloadSession, loadSessions, saveSession, takePendingBrief } from "@/lib/session/storage";
import type { ConfidenceBand, DecisionQuestion, DecisionType, GapResolutionKind, LayoutBrainstorm } from "@/lib/schemas";
import analysisQuestions from "@knowledge/questions/analysis.json";

// The question set is static knowledge; import the file directly rather than
// the validating loader, which would pull every knowledge file into the page.
const QUESTIONS = analysisQuestions as unknown as DecisionQuestion[];

type StepId = "problem" | "decisions" | "layouts" | "evaluate";

const BANDS: ConfidenceBand[] = ["needs-review", "uncertain", "proceed"];

/** Furthest step a session has output for: where to land when opening it. */
function furthestStep(session: AnalysisSession | null): StepId {
  if (!session?.outcome) return "problem";
  if (session.evaluations.length > 0) return "evaluate";
  if (session.layouts.length > 0) return "layouts";
  return "decisions";
}

/** What in this session isn't real output, in a few words each, for the page's one demo banner. */
function demoAreas(session: AnalysisSession): string[] {
  const areas: string[] = [];
  if (session.stateSource?.kind === "demo") areas.push("The problem is a prepared example");
  if (session.decisionModel?.provider === "mock") areas.push("decisions use keyword-based judgments");
  if (session.layouts[0]?.source === "draft") areas.push("layouts are drafted from rules");
  if (session.evaluations[0]?.provider === "mock") areas.push("scores use demo judgments");
  return areas.map((a, i) => (i === 0 ? a : a.charAt(0).toLowerCase() + a.slice(1)));
}

export default function AnalyzePage() {
  const [sessions, setSessions] = useState<AnalysisSession[]>([]);
  const [session, setSession] = useState<AnalysisSession | null>(null);
  const [busy, setBusy] = useState<null | "state" | "decide" | "policy" | "layouts" | "evaluate">(null);
  const [error, setError] = useState<string | null>(null);
  const [inspecting, setInspecting] = useState<DecisionType | null>(null);
  const [step, setStep] = useState<StepId>("problem");
  const [layoutRunId, setLayoutRunId] = useState<string | null>(null);
  const stepperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = loadSessions();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrating from localStorage after mount
    setSessions(stored);
    // A brief typed on Home starts the analysis right away.
    const pending = takePendingBrief();
    if (pending) void describe(pending);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, []);

  function goTo(next: StepId) {
    setStep(next);
    stepperRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function open(next: AnalysisSession | null) {
    setSession(next);
    setInspecting(null);
    setLayoutRunId(null);
    setStep(furthestStep(next));
  }

  function commit(next: AnalysisSession) {
    setSession(next);
    saveSession(next);
    setSessions(loadSessions());
  }

  async function run<T>(kind: NonNullable<typeof busy>, task: () => Promise<T>): Promise<T | undefined> {
    setBusy(kind);
    setError(null);
    try {
      return await task();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Try again in a moment.");
      return undefined;
    } finally {
      setBusy(null);
    }
  }

  async function describe(brief: string) {
    await run("state", async () => {
      const next = createSession(brief);
      const extraction = await requestState(brief, next.id);
      const described = withState(next, extraction.state, { kind: extraction.source, model: extraction.model, notices: extraction.notices });
      commit(described);
      posthog.capture("analysis_created", { state_source: extraction.source });
      setStep("problem");
    });
  }

  /** Re-runs policy (or the decision model too, when `fresh`) for an updated session. */
  async function analyze(next: AnalysisSession, fresh: boolean) {
    await run(fresh ? "decide" : "policy", async () => {
      const updated = withAnalysis(next, await requestAnalysis(next, fresh));
      commit(updated);
      posthog.capture("decision_analysis_completed", {
        decision_count: updated.outcome?.decisions.length ?? 0,
        fresh_analysis: fresh,
        provider: updated.decisionModel?.provider,
      });
      if (fresh) goTo("decisions");
    });
  }

  async function brainstorm(current: AnalysisSession, instruction: string) {
    await run("layouts", async () => {
      const next = withLayouts(current, await requestLayouts(current, instruction));
      commit(next);
      posthog.capture("layout_brainstorm_completed", {
        variant_count: next.layouts[0]?.output.variants.length ?? 0,
        source: next.layouts[0]?.source,
      });
      setLayoutRunId(null);
    });
  }

  async function evaluateDirections(current: AnalysisSession, layoutRun: LayoutBrainstorm) {
    await run("evaluate", async () => {
      const subjects = layoutRun.output.variants.map((variant) => ({ kind: "direction" as const, variant, layoutRunId: layoutRun.id }));
      const next = withEvaluation(current, await requestEvaluation(current, subjects));
      commit(next);
      posthog.capture("layout_evaluation_completed", {
        direction_count: subjects.length,
        provider: next.evaluations[0]?.provider,
      });
    });
  }

  const outcome = session?.outcome ?? null;
  const inspected = inspecting && outcome ? outcome.decisions.find((d) => d.decision === inspecting) : undefined;

  const steps: Step<StepId>[] = [
    { id: "problem", label: "Problem", icon: FileText, status: session?.state ? "done" : "todo", hint: session?.state?.product },
    {
      id: "decisions",
      label: "Decisions",
      icon: Scale,
      status: outcome ? "done" : "locked",
      hint: outcome ? `${outcome.decisions.length} decisions` : undefined,
    },
    {
      id: "layouts",
      label: "Layouts",
      icon: LayoutTemplate,
      status: !outcome ? "locked" : session && session.layouts.length > 0 ? "done" : "todo",
      hint: session?.layouts[0] ? `${session.layouts[0].output.variants.length} directions` : undefined,
    },
    {
      id: "evaluate",
      label: "Evaluate",
      icon: ClipboardCheck,
      status: !outcome || !session?.layouts.length ? "locked" : session.evaluations.length > 0 ? "done" : "todo",
      hint: session?.evaluations.length ? "Scored" : undefined,
    },
  ];
  // Never show a step whose input doesn't exist (e.g. after re-describing the problem).
  const current = steps.find((s) => s.id === step)?.status === "locked" ? "problem" : step;
  const bandCounts = outcome
    ? BANDS.map((band) => ({ band, count: outcome.decisions.filter((d) => d.band === band).length })).filter((b) => b.count > 0)
    : [];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-6 py-10">
      <PageHeader
        icon={Microscope}
        title="UX Analyze"
        description="From a problem to decisions, layouts and scores."
        actions={
        <>
          {sessions.length > 0 && (
            <select
              aria-label="Previous analyses"
              value={session?.id ?? ""}
              onChange={(e) => open(sessions.find((s) => s.id === e.target.value) ?? null)}
              className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value="">New analysis</option>
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {sessionLabel(s)}
                </option>
              ))}
            </select>
          )}
          {session && (
            <>
              <button
                type="button"
                className={secondaryButton}
                onClick={() => {
                  downloadSession(session);
                  posthog.capture("analysis_exported");
                }}
              >
                Export trace
              </button>
              <button
                type="button"
                className={secondaryButton}
                onClick={() => {
                  deleteSession(session.id);
                  setSessions(loadSessions());
                  open(null);
                }}
              >
                Delete
              </button>
            </>
          )}
        </>
        }
      />

      {session && (
        <ModeBanner
          areas={demoAreas(session)}
          details={friendlyNotices(
            session.stateSource?.notices,
            session.decisionModel?.notices,
            session.layouts[0]?.notices,
            session.evaluations[0]?.notices
          )}
        />
      )}

      {error && (
        <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </p>
      )}

      <div ref={stepperRef} className="sticky top-12 z-[5] -mx-2 scroll-mt-16 bg-zinc-50 px-2 py-2 dark:bg-black">
        <Stepper label="Analysis steps" steps={steps} current={current} onSelect={goTo} />
      </div>

      {current === "problem" && !session?.state && (
        <BriefForm key={session?.id ?? "new"} initial={session?.brief} busy={busy === "state"} onSubmit={describe} />
      )}

      {current === "problem" && session?.state && session.stateSource && (
        <StateReview
          state={session.state}
          source={session.stateSource}
          decided={Boolean(outcome)}
          busy={busy === "decide"}
          questionCount={QUESTIONS.length}
          onChange={(state) => commit(withState(session, state, { kind: "edited", model: "designer", notices: [] }))}
          onDecide={() => analyze(session, true)}
          onContinue={() => goTo("decisions")}
        />
      )}

      {current === "decisions" && session && outcome && session.decisionModel && (
        <>
          <section aria-labelledby="decisions-title" className="flex flex-col gap-3">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="flex flex-col gap-1">
                <h2 id="decisions-title" className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                  UX decisions <span className="text-sm font-normal text-zinc-400">({outcome.decisions.length})</span>
                </h2>
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  {bandCounts.map((b) => (
                    <StatusDot key={b.band} band={b.band} count={b.count} />
                  ))}
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    · {session.accepted.length} accepted · {session.overrides.length} overridden
                  </span>
                </p>
              </div>
              <p className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                Judged by {PROVIDER_LABELS[session.decisionModel.provider] ?? session.decisionModel.provider}
                {session.decisionModel.provider === "mock" && <DemoTag />}
              </p>
            </div>
            {outcome.warnings.map((w) => (
              <p key={w} role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                {w}
              </p>
            ))}
            <DecisionList
              decisions={outcome.decisions}
              isAccepted={(d) => isAccepted(session, d.decision, d.result.choice)}
              onAccept={(d) => commit(acceptDecision(session, d.decision, d.result.choice))}
              onAcceptAll={(ds) => commit(ds.reduce((s, d) => acceptDecision(s, d.decision, d.result.choice), session))}
              onInspect={(d) => setInspecting(d.decision)}
            />
          </section>

          <SolutionPanel
            outcome={outcome}
            busy={busy !== null}
            onSettleGap={(gapId, kind: GapResolutionKind, reason) => analyze(settleGap(session, { gapId, kind, reason }), false)}
            onReopenGap={(gapId) => analyze(reopenGap(session, gapId), false)}
          />

          {session.results && <QuestionsTable questions={QUESTIONS} results={session.results} />}

          <div>
            <button type="button" className={primaryButton} onClick={() => goTo("layouts")}>
              {session.layouts.length > 0 ? "See layouts" : "Next: layouts"}
              <ArrowRight aria-hidden className="h-4 w-4" />
            </button>
          </div>
        </>
      )}

      {(current === "layouts" || current === "evaluate") && session && outcome && (
        <LayoutDirections
          key={`${session.id}-${current}`}
          view={current}
          selectedRunId={layoutRunId}
          onSelectRun={setLayoutRunId}
          onNext={() => goTo("evaluate")}
          state={session.state!}
          copy={session.copy[0]}
          outcome={outcome}
          runs={session.layouts}
          evaluations={session.evaluations}
          stale={(basedOn) => decisionsChangedSince(session, basedOn)}
          busy={busy === "layouts"}
          evaluating={busy === "evaluate"}
          onGenerate={(instruction) => brainstorm(session, instruction)}
          onEvaluate={(layoutRun) => evaluateDirections(session, layoutRun)}
        />
      )}

      {inspected && session && (
        <DecisionInspector
          key={inspected.id + inspected.result.choice}
          decision={inspected}
          busy={busy !== null}
          onClose={() => setInspecting(null)}
          onOverride={(choice, reason) => analyze(addOverride(session, { decision: inspected.decision, choice, reason }), false)}
          onRemoveOverride={() => analyze(removeOverride(session, inspected.decision), false)}
        />
      )}
    </main>
  );
}
