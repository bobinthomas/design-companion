"use client";

import { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { EXPENSE_DASHBOARD_BRIEF } from "@/lib/ux/fixtures/expense-dashboard";
import { SUBSCRIPTION_SIGNUP_BRIEF } from "@/lib/ux/fixtures/subscription-signup";
import { card, inputClass, primaryButton } from "@/lib/client/format";

const EXAMPLES = [
  { label: "Expense review dashboard", brief: EXPENSE_DASHBOARD_BRIEF },
  { label: "Meal-kit sign-up on mobile", brief: SUBSCRIPTION_SIGNUP_BRIEF },
];

export function BriefForm({
  initial,
  busy,
  onSubmit,
  submitLabel = "Describe the problem",
}: {
  initial?: string;
  busy: boolean;
  onSubmit: (brief: string) => void;
  submitLabel?: string;
}) {
  const [brief, setBrief] = useState(initial ?? "");
  const tooShort = brief.trim().length < 12;

  return (
    <form
      className={`${card} flex flex-col gap-3`}
      onSubmit={(e) => {
        e.preventDefault();
        if (!tooShort) onSubmit(brief.trim());
      }}
    >
      <label htmlFor="brief" className="font-medium text-zinc-900 dark:text-zinc-50">
        What are you designing?
      </label>
      <textarea
        id="brief"
        value={brief}
        onChange={(e) => setBrief(e.target.value)}
        rows={3}
        placeholder="Who it's for, what they need to get done, and their context. e.g. Managers review and approve their team's expenses every day…"
        className={inputClass}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <Sparkles aria-hidden className="h-3.5 w-3.5" />
          <span>Try:</span>
          {EXAMPLES.map((example) => (
            <button
              key={example.label}
              type="button"
              title={example.brief}
              onClick={() => setBrief(example.brief)}
              className="rounded-full border border-zinc-200 px-2.5 py-1 hover:border-violet-300 hover:text-violet-700 dark:border-zinc-700 dark:hover:border-violet-700 dark:hover:text-violet-300"
            >
              {example.label}
            </button>
          ))}
        </div>
        <button type="submit" disabled={busy || tooShort} className={primaryButton}>
          {busy ? "Describing the problem…" : submitLabel}
          {!busy && <ArrowRight aria-hidden className="h-4 w-4" />}
        </button>
      </div>
    </form>
  );
}
