"use client";

import { EVALUATION_CATEGORIES, EVALUATION_CATEGORY_LABELS, type DecisionQuestion, type EvaluationRun, type UXEvaluation } from "@/lib/schemas";
import { AlertTriangle, Trophy } from "lucide-react";
import { Disclosure } from "@/components/ui/Disclosure";
import { DemoTag } from "@/components/ui/ModeBanner";
import { PROVIDER_LABELS, card, pct, sectionTitle } from "@/lib/client/format";
import { friendlyNotices } from "@/lib/client/notices";
import evaluationQuestions from "@knowledge/questions/evaluation.json";

export const EVALUATION_QUESTION_COUNT = evaluationQuestions.length;

const QUESTION_TEXT = new Map((evaluationQuestions as unknown as DecisionQuestion[]).map((q) => [q.id, q.question]));

export const SEVERITY_STYLES: Record<string, string> = {
  critical: "bg-rose-600 text-white",
  high: "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300",
  medium: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  low: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
};

/** Green from 85, amber from 65, red below — the same thresholds as decision confidence. */
export function scoreTone(score: number): string {
  if (score >= 85) return "text-emerald-700 dark:text-emerald-300";
  if (score >= 65) return "text-amber-700 dark:text-amber-300";
  return "text-rose-700 dark:text-rose-300";
}

function barTone(score: number): string {
  if (score >= 85) return "bg-emerald-500";
  if (score >= 65) return "bg-amber-500";
  return "bg-rose-500";
}

/** Plain-language source of an issue: the question, check, rule or gap that produced it. */
export function issueSource(issue: UXEvaluation["issues"][number], evaluation: UXEvaluation): string {
  const parts: string[] = [];
  if (issue.from.questionId) parts.push(`Question: ${QUESTION_TEXT.get(issue.from.questionId) ?? issue.from.questionId}`);
  if (issue.from.checkId) parts.push(`Check: ${evaluation.checks.find((c) => c.id === issue.from.checkId)?.label ?? issue.from.checkId}`);
  if (issue.from.ruleId) parts.push(`Rule: ${issue.from.ruleId}`);
  if (issue.from.gapId) parts.push(`Gap: ${issue.from.gapId}`);
  return parts.join(" · ");
}

export function RunMeta({ run, stale, showNotices = true }: { run: EvaluationRun; stale: boolean; showNotices?: boolean }) {
  return (
    <div className="flex flex-col gap-1 text-xs text-zinc-500 dark:text-zinc-400">
      <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        Judged by <strong className="font-medium text-zinc-700 dark:text-zinc-300">{PROVIDER_LABELS[run.provider] ?? run.provider}</strong>
        {run.provider === "mock" && <DemoTag />}
        <span>· {new Date(run.evaluatedAt).toLocaleString()}</span>
      </p>
      {showNotices && friendlyNotices(run.notices).map((n) => (
        <p key={n}>{n}</p>
      ))}
      {stale && (
        <p role="status" className="flex items-center gap-1.5 text-amber-800 dark:text-amber-300">
          <AlertTriangle aria-hidden className="h-3.5 w-3.5 shrink-0" />
          The decisions have changed since this evaluation. Evaluate again to reflect them.
        </p>
      )}
    </div>
  );
}

export function IssueList({ evaluation, limit }: { evaluation: UXEvaluation; limit?: number }) {
  const issues = limit ? evaluation.issues.slice(0, limit) : evaluation.issues;
  if (evaluation.issues.length === 0) return <p className="text-sm text-zinc-500">No issues found.</p>;
  return (
    <ul className="flex flex-col gap-2">
      {issues.map((issue, i) => (
        <li key={i} className="text-sm">
          <div className="flex items-start gap-2">
            <span className={`mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-[11px] font-semibold uppercase ${SEVERITY_STYLES[issue.severity]}`}>
              {issue.severity}
            </span>
            <div>
              <p className="font-medium text-zinc-900 dark:text-zinc-50">{issue.issue}</p>
              <p className="text-zinc-600 dark:text-zinc-400">{issue.recommendation}</p>
              <p className="text-xs text-zinc-400">
                {EVALUATION_CATEGORY_LABELS[issue.category]}
                {issue.location ? ` · ${issue.location}` : ""} · {issueSource(issue, evaluation)}
              </p>
            </div>
          </div>
        </li>
      ))}
      {limit && evaluation.issues.length > limit && (
        <li className="text-xs text-zinc-500">+ {evaluation.issues.length - limit} more</li>
      )}
    </ul>
  );
}

/** Score bars for some categories; hover a row for the evidence behind it. */
function CategoryBars({ evaluation, categories }: { evaluation: UXEvaluation; categories: readonly (typeof EVALUATION_CATEGORIES)[number][] }) {
  return (
    <ul className="mt-2 grid gap-x-6 gap-y-2 sm:grid-cols-2">
      {categories.map((c) => {
        const s = evaluation.categories[c];
        const basis = [
          ...s.evidence.map((e) => `${e.question} (${e.type === "noul" ? pct(Number(e.value)) : `level ${Number(e.value).toFixed(1)}`})`),
          ...s.checks.map((id) => {
            const check = evaluation.checks.find((x) => x.id === id);
            return check ? `${check.passed ? "✓" : "✗"} ${check.label}` : id;
          }),
        ];
        return (
          <li key={c} className="text-sm" title={basis.join("\n")}>
            <div className="flex justify-between gap-2">
              <span className="text-zinc-700 dark:text-zinc-300">{EVALUATION_CATEGORY_LABELS[c]}</span>
              <span className={`tabular-nums ${scoreTone(s.score)}`}>{s.score}</span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800" aria-hidden>
              <div className={`h-1.5 rounded-full ${barTone(s.score)}`} style={{ width: `${s.score}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** One subject in full: overall score, 12 categories with their evidence, issues, checks. */
export function EvaluationReport({ evaluation, label }: { evaluation: UXEvaluation; label: string }) {
  const weak = EVALUATION_CATEGORIES.filter((c) => evaluation.categories[c].score < 85);
  return (
    <article className={`${card} flex flex-col gap-5`} aria-label={`Evaluation of ${label}`}>
      <header className="flex items-baseline justify-between gap-3">
        <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">{label}</h3>
        <p className={`text-3xl font-semibold tabular-nums ${scoreTone(evaluation.overallScore)}`}>
          {evaluation.overallScore}
          <span className="text-sm font-normal text-zinc-400">/100</span>
        </p>
      </header>

      <section>
        <p className={sectionTitle}>Issues</p>
        <div className="mt-2">
          <IssueList evaluation={evaluation} />
        </div>
      </section>

      {weak.length > 0 && (
        <section>
          <p className={sectionTitle}>Needs work</p>
          <CategoryBars evaluation={evaluation} categories={weak} />
        </section>
      )}

      <Disclosure summary={weak.length > 0 ? `All 12 categories (${EVALUATION_CATEGORIES.length - weak.length} score 85+)` : "All 12 categories score 85+"}>
        <CategoryBars evaluation={evaluation} categories={EVALUATION_CATEGORIES} />
      </Disclosure>

      {evaluation.checks.length > 0 && (
        <Disclosure summary={`Checks in code (${evaluation.checks.filter((c) => c.passed).length}/${evaluation.checks.length} passed)`}>
          <ul className="flex flex-col gap-1 text-sm">
            {evaluation.checks.map((c) => (
              <li key={c.id} className={c.passed ? "text-zinc-600 dark:text-zinc-400" : "text-rose-700 dark:text-rose-300"}>
                {c.passed ? "✓" : "✗"} {c.label}
                {c.detail && <span className="text-xs text-zinc-500"> — {c.detail}</span>}
              </li>
            ))}
          </ul>
        </Disclosure>
      )}
    </article>
  );
}

/** PRD §46 Compare Solutions: every category side by side, best in each row marked. */
export function CompareTable({ run }: { run: EvaluationRun }) {
  const label = (id: string) => run.subjects.find((s) => s.id === id)?.label ?? id;
  const rows: { key: string; name: string; scores: number[] }[] = [
    { key: "overall", name: "Overall", scores: run.evaluations.map((e) => e.overallScore) },
    ...EVALUATION_CATEGORIES.map((c) => ({ key: c, name: EVALUATION_CATEGORY_LABELS[c], scores: run.evaluations.map((e) => e.categories[c].score) })),
    { key: "issues", name: "Critical / high issues", scores: run.evaluations.map((e) => e.issues.filter((i) => i.severity === "critical" || i.severity === "high").length) },
  ];

  return (
    <div className={`${card} overflow-x-auto p-0`}>
      <table className="w-full min-w-[28rem] text-sm">
        <caption className="sr-only">Evaluation scores by category for each direction; the best in each row is marked.</caption>
        <thead>
          <tr className="border-b border-zinc-200 text-left dark:border-zinc-800">
            <th scope="col" className="p-3 font-medium text-zinc-500">Category</th>
            {run.evaluations.map((e) => (
              <th key={e.subjectId} scope="col" className="p-3 text-right font-medium text-zinc-900 dark:text-zinc-50">
                {label(e.subjectId)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const best = row.key === "issues" ? Math.min(...row.scores) : Math.max(...row.scores);
            const spread = Math.max(...row.scores) !== Math.min(...row.scores);
            return (
              <tr key={row.key} className={`border-b border-zinc-100 last:border-0 dark:border-zinc-900 ${row.key === "overall" ? "font-semibold" : ""}`}>
                <th scope="row" className="p-3 text-left font-normal text-zinc-700 dark:text-zinc-300">
                  {row.name}
                </th>
                {row.scores.map((score, i) => (
                  <td key={i} className={`p-3 text-right tabular-nums ${row.key === "issues" ? "" : scoreTone(score)}`}>
                    {score}
                    {spread && score === best && run.evaluations.length > 1 && (
                      <span className="ml-1 text-xs text-blue-700 dark:text-blue-400" aria-label="best">
                        ★
                      </span>
                    )}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Comparison led by the answer: who leads and where the others fall short,
 * then only the categories where scores differ. Ties fold into the full table.
 */
export function CompareSummary({ run }: { run: EvaluationRun }) {
  const label = (id: string) => run.subjects.find((s) => s.id === id)?.label ?? id;
  const evals = run.evaluations;
  if (evals.length < 2) return <CompareTable run={run} />;

  const top = Math.max(...evals.map((e) => e.overallScore));
  const leaders = evals.filter((e) => e.overallScore === top);
  const rows = EVALUATION_CATEGORIES.map((c) => ({ key: c, name: EVALUATION_CATEGORY_LABELS[c], scores: evals.map((e) => e.categories[c].score) }));
  const differing = rows.filter((r) => Math.max(...r.scores) !== Math.min(...r.scores));
  const ties = rows.length - differing.length;

  const headline =
    leaders.length === evals.length
      ? `All ${evals.length} directions tie at ${top}`
      : `${leaders.map((e) => label(e.subjectId)).join(" and ")} ${leaders.length > 1 ? "lead" : "leads"} with ${top}`;
  const trailing = evals
    .filter((e) => e.overallScore !== top)
    .map((e) => {
      const i = evals.indexOf(e);
      const weakest = differing
        .map((r) => ({ name: r.name, score: r.scores[i], gap: Math.max(...r.scores) - r.scores[i] }))
        .sort((a, b) => b.gap - a.gap)[0];
      return `${label(e.subjectId)} scores ${e.overallScore}${weakest && weakest.gap > 0 ? `, mostly on ${weakest.name.toLowerCase()} (${weakest.score})` : ""}.`;
    });

  return (
    <div className={`${card} flex flex-col gap-5`}>
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800/70 dark:bg-blue-500/15 dark:text-blue-300">
          <Trophy aria-hidden className="h-4.5 w-4.5" />
        </span>
        <div>
          <p className="text-base font-semibold text-zinc-900 dark:text-zinc-50">{headline}</p>
          {trailing.map((t) => (
            <p key={t} className="text-sm text-zinc-600 dark:text-zinc-400">
              {t}
            </p>
          ))}
        </div>
      </div>

      {differing.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[28rem] text-sm">
            <caption className="sr-only">Categories where the directions score differently.</caption>
            <thead>
              <tr className="text-left">
                <th scope="col" className={`pb-2 font-medium ${sectionTitle}`}>
                  Where they differ
                </th>
                {evals.map((e) => (
                  <th key={e.subjectId} scope="col" className="pb-2 pl-4 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    {label(e.subjectId)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {differing.map((row) => (
                <tr key={row.key}>
                  <th scope="row" className="py-1.5 pr-2 text-left font-normal text-zinc-700 dark:text-zinc-300">
                    {row.name}
                  </th>
                  {row.scores.map((score, i) => (
                    <td key={i} className="py-1.5 pl-4">
                      <span className="flex items-center gap-2">
                        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800" aria-hidden>
                          <span className={`block h-full rounded-full ${barTone(score)}`} style={{ width: `${score}%` }} />
                        </span>
                        <span className={`w-7 text-right text-xs font-medium tabular-nums ${scoreTone(score)}`}>{score}</span>
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Disclosure
        summary={ties > 0 ? `${ties} ${ties === 1 ? "category scores" : "categories score"} the same · full table` : "Full table"}
      >
        <CompareTable run={run} />
      </Disclosure>
    </div>
  );
}
