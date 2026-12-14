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
      <ol className="grid grid-cols-2 overflow-hidden rounded-2xl border border-[#d6e3dc] bg-white shadow-[0_1px_3px_rgba(20,58,47,0.04)] sm:grid-cols-4 sm:divide-x sm:divide-[#eaece8]">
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
                    ? "bg-[#e6f0eb]/60"
                    : "hover:bg-[#f4f7f5] disabled:opacity-45 disabled:hover:bg-transparent"
                }`}
              >
                {active && (
                  <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-[#174e3f]" />
                )}
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-medium ${
                    active
                      ? "bg-[#174e3f] text-white"
                      : step.status === "done"
                        ? "bg-[#e6f0eb] text-[#174e3f]"
                        : "bg-[#f3f3ef] text-[#5f7069]"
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
                  <span className="block text-sm font-medium text-[#14221d]">
                    <span className="sr-only">Step {i + 1}: </span>
                    {step.label}
                    {step.status === "done" && <span className="sr-only"> (done)</span>}
                  </span>
                  {step.hint && <span className="block truncate text-xs text-[#5f7069]">{step.hint}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
