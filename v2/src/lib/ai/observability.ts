import { PostHog } from "posthog-node";

const projectToken = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

if (process.env.NODE_ENV === "development") {
  if (!projectToken) {
    throw new Error(
      "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured"
    );
  }
  if (!host) {
    throw new Error(
      "NEXT_PUBLIC_POSTHOG_HOST variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_HOST is configured"
    );
  }
}

export const aiPosthog = projectToken && host
  ? new PostHog(projectToken, {
      host,
      privacyMode: true,
      enableExceptionAutocapture: true,
      flushAt: 1,
      flushInterval: 0,
    })
  : undefined;

export interface AiTurnContext {
  sessionId: string | null;
  traceId: string;
  distinctId?: string;
}

export function createAiTurnContext(sessionId?: string | null, distinctId?: string): AiTurnContext {
  return { sessionId: sessionId ?? null, traceId: crypto.randomUUID(), ...(distinctId ? { distinctId } : {}) };
}

export async function captureManualGeneration(
  context: AiTurnContext,
  generation: {
    provider: string;
    model: string;
    input: { role: "system" | "user"; content: string }[];
    output?: string;
    inputTokens?: number;
    outputTokens?: number;
    latency: number;
    httpStatus?: number;
    error?: string;
  }
): Promise<void> {
  if (!aiPosthog) return;

  aiPosthog.capture({
    distinctId: context.distinctId ?? context.sessionId ?? context.traceId,
    event: "$ai_generation",
    properties: {
      $process_person_profile: false,
      $ai_trace_id: context.traceId,
      $ai_session_id: context.sessionId,
      $ai_model: generation.model,
      $ai_provider: generation.provider,
      // Prompts and outputs carry visitor briefs; keep them out (matches privacyMode).
      ...(generation.inputTokens !== undefined ? { $ai_input_tokens: generation.inputTokens } : {}),
      ...(generation.outputTokens !== undefined ? { $ai_output_tokens: generation.outputTokens } : {}),
      $ai_latency: generation.latency,
      ...(generation.httpStatus !== undefined ? { $ai_http_status: generation.httpStatus } : {}),
      ...(generation.error ? { $ai_is_error: true, $ai_error: generation.error } : {}),
    },
  });
  await aiPosthog.flush();
}

export async function flushAiObservability(): Promise<void> {
  await aiPosthog?.flush();
}
