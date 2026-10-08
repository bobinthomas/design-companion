import type { LucideIcon } from "lucide-react";
import { Check, Lock } from "lucide-react";

export type StepStatus = "done" | "todo" | "locked";

export interface Step<T extends string> {
  id: T;
  label: string;
  icon: LucideIcon;
  status: StepStatus;
  /** Short result shown under the label, e.g. "10 decisions". */
  hint?: string;
}

/** Horizontal progress through a flow. Locked steps can't be opened until the previous one produces output. */
export function Stepper<T extends string>({
  steps,
  current,
  onSelect,
  label,
}: {
  steps: Step<T>[];
  current: T;
  onSelect: (id: T) => void;
  label: string;
}) {
  return (
    <nav aria-label={label}>
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {steps.map((step, i) => {
          const active = step.id === current;
          const locked = step.status === "locked";
          const Icon = step.status === "done" && !active ? Check : locked ? Lock : step.icon;
          return (
            <li key={step.id}>
              <button
                type="button"
                disabled={locked}
                aria-current={active ? "step" : undefined}
                onClick={() => onSelect(step.id)}
                className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors disabled:cursor-not-allowed ${
                  active
                    ? "border-violet-300 bg-violet-50 dark:border-violet-700 dark:bg-violet-500/10"
                    : "border-zinc-200 bg-white hover:border-zinc-300 disabled:opacity-50 disabled:hover:border-zinc-200 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700 dark:disabled:hover:border-zinc-800"
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    active
                      ? "bg-violet-600 text-white dark:bg-violet-500"
                      : step.status === "done"
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                        : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
                  }`}
                >
                  <Icon aria-hidden className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-zinc-900 dark:text-zinc-50">
                    <span className="sr-only">Step {i + 1}: </span>
                    {step.label}
                    {step.status === "done" && <span className="sr-only"> (done)</span>}
                  </span>
                  {step.hint && <span className="block truncate text-xs text-zinc-500 dark:text-zinc-400">{step.hint}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
