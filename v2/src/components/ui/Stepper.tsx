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
      <ol className="grid grid-cols-2 overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:grid-cols-4 sm:divide-x sm:divide-slate-100">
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
                className={`relative flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left transition-colors disabled:cursor-not-allowed ${
                  active
                    ? "bg-blue-50/60"
                    : "hover:bg-slate-50/70 disabled:opacity-45 disabled:hover:bg-transparent"
                }`}
              >
                {active && (
                  <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-blue-600" />
                )}
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-medium ${
                    active
                      ? "bg-blue-600 text-white"
                      : step.status === "done"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {step.status === "done" && !active ? (
                    <Icon aria-hidden className="h-3.5 w-3.5" />
                  ) : locked ? (
                    <Icon aria-hidden className="h-3 w-3" />
                  ) : (
                    `0${i + 1}`
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-slate-900">
                    <span className="sr-only">Step {i + 1}: </span>
                    {step.label}
                    {step.status === "done" && <span className="sr-only"> (done)</span>}
                  </span>
                  {step.hint && <span className="block truncate text-xs text-slate-500">{step.hint}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
