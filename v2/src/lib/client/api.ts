"use client";

import posthog from "posthog-js";
import { loadCloudflareSettings, loadSettings } from "@/lib/ai/clientSettings";
import { activeDesignSystem } from "@/lib/design-system/client-storage";
import type { AnalysisResponse } from "@/lib/ux/analyze";
import type { StateExtraction } from "@/lib/ux/state/extract";
import type { AnalysisSession } from "@/lib/session/session";
import type { EvaluationRun, EvaluationSubjectInput, LayoutBrainstorm } from "@/lib/schemas";

/** The active imported design system, when one is chosen; the server defaults to the bundled one. */
function designSystem() {
  const ds = activeDesignSystem();
  return ds ? { designSystem: ds } : {};
}

/** Credentials saved in Settings, attached to every request that may use them. */
export function credentials() {
  const llm = loadSettings();
  const cloudflare = loadCloudflareSettings();
  const posthogDistinctId = posthog.get_distinct_id();
  return {
    ...(llm ? { clientConfig: llm } : {}),
    ...(cloudflare ? { cloudflare } : {}),
    ...(posthogDistinctId ? { posthogDistinctId } : {}),
  };
}

export async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const issue = data?.issues?.[0];
    throw new Error(issue ? `${issue.path}: ${issue.message}` : (data?.error ?? `Request failed (${res.status})`));
  }
  return data as T;
}

export function requestState(brief: string, aiSessionId: string): Promise<StateExtraction> {
  return postJson("/api/ux/state", { ...credentials(), aiSessionId, brief });
}

/**
 * Runs policy for the session (reusing earlier decision-model results unless
 * `fresh` asks for new judgments) and splits the response into the parts a
 * session stores.
 */
export async function requestAnalysis(session: AnalysisSession, fresh: boolean) {
  const a = await postJson<AnalysisResponse>("/api/ux/decide", {
    ...credentials(),
    aiSessionId: session.id,
    state: session.state,
    ...(fresh || !session.results ? {} : { results: session.results }),
    overrides: session.overrides,
    gapSettlements: session.gapSettlements,
    ...designSystem(),
  });
  return {
    results: a.results,
    decisionModel: { provider: a.decisionModel.provider, model: a.decisionModel.model, notices: a.decisionModel.notices },
    outcome: {
      decisions: a.decisions,
      requirements: a.requirements,
      requiredStates: a.requiredStates,
      patterns: a.patterns,
      components: a.components,
      resolutions: a.resolutions,
      gaps: a.gaps,
      blocked: a.blocked,
      warnings: a.warnings,
      rulesFired: a.rulesFired,
      versions: a.versions,
    },
  };
}

/** PRD §23: directions for the session's current decisions. Policy is re-run on the server, never trusted from here. */
export function requestLayouts(session: AnalysisSession, instruction?: string): Promise<LayoutBrainstorm> {
  return postJson("/api/ux/layouts", {
    ...credentials(),
    aiSessionId: session.id,
    state: session.state,
    results: session.results,
    overrides: session.overrides,
    gapSettlements: session.gapSettlements,
    ...designSystem(),
    ...(instruction?.trim() ? { instruction: instruction.trim() } : {}),
  });
}

/** PRD §27–28: evaluates up to three subjects against the session's decisions (one decision-model request). */
export function requestEvaluation(session: AnalysisSession, subjects: EvaluationSubjectInput[]): Promise<EvaluationRun> {
  return postJson("/api/ux/evaluate", {
    ...credentials(),
    aiSessionId: session.id,
    state: session.state,
    results: session.results,
    overrides: session.overrides,
    gapSettlements: session.gapSettlements,
    ...designSystem(),
    subjects,
  });
}
