"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Monitor, Smartphone, SquareDashed, X } from "lucide-react";
import type { CopyRun, LayoutVariant, UXState } from "@/lib/schemas";
import { LayoutPreview, PREVIEW_SIZE, VIEW_LABELS, availableViews, placeRegions, type PreviewDevice, type PreviewView } from "./LayoutPreview";
import { ScaledFrame } from "./ScaledFrame";

const PLACEMENT_LABELS: Record<string, string> = {
  top: "Top",
  main: "Main",
  "side-start": "Left",
  "side-end": "Right",
  bottom: "Bottom",
  overlay: "Floating",
};

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; icon?: typeof Monitor }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-full border border-zinc-200 bg-zinc-100 p-0.5 dark:border-zinc-700 dark:bg-zinc-800">
      {options.map((o) => {
        const Icon = o.icon;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              value === o.value
                ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-950 dark:text-zinc-50"
                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            }`}
          >
            {Icon && <Icon aria-hidden className="h-3.5 w-3.5" />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Full-size preview of the layout directions, with device, state and region controls. */
export function PreviewDialog({
  variants,
  index,
  onIndex,
  onClose,
  state,
  componentName,
  gapLabel,
  copy,
  initialDevice,
}: {
  variants: LayoutVariant[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  state: UXState;
  componentName: ReadonlyMap<string, string>;
  gapLabel: (gapId: string) => string;
  copy?: CopyRun;
  initialDevice: PreviewDevice;
}) {
  const variant = variants[index];
  const [device, setDevice] = useState<PreviewDevice>(initialDevice);
  const [view, setView] = useState<PreviewView>("populated");
  const [outlines, setOutlines] = useState(false);
  const [highlight, setHighlight] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const views = availableViews(variant, componentName);
  const shownView = views.includes(view) ? view : "populated";
  const placed = placeRegions(variant, componentName);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && index < variants.length - 1) onIndex(index + 1);
      if (e.key === "ArrowLeft" && index > 0) onIndex(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, variants.length, onClose, onIndex]);

  return (
    <div className="fixed inset-0 z-40 flex bg-black/60 p-3 sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="preview-title"
        onClick={(e) => e.stopPropagation()}
        className="flex min-h-0 w-full flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
      >
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              aria-label="Previous direction"
              disabled={index === 0}
              onClick={() => onIndex(index - 1)}
              className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100 disabled:opacity-30 dark:hover:bg-zinc-800"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h2 id="preview-title" className="truncate font-semibold text-zinc-900 dark:text-zinc-50">
                {variant.title}
              </h2>
              <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                Direction {index + 1} of {variants.length} · {variant.summary}
              </p>
            </div>
            <button
              type="button"
              aria-label="Next direction"
              disabled={index === variants.length - 1}
              onClick={() => onIndex(index + 1)}
              className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100 disabled:opacity-30 dark:hover:bg-zinc-800"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Segmented
              label="Device"
              value={device}
              onChange={setDevice}
              options={[
                { value: "desktop", label: "Desktop", icon: Monitor },
                { value: "phone", label: "Phone", icon: Smartphone },
              ]}
            />
            <Segmented label="State" value={shownView} onChange={setView} options={views.map((v) => ({ value: v, label: VIEW_LABELS[v] }))} />
            <button
              type="button"
              aria-pressed={outlines}
              onClick={() => setOutlines((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                outlines
                  ? "border-violet-300 bg-violet-50 text-violet-700 dark:border-violet-700 dark:bg-violet-500/10 dark:text-violet-300"
                  : "border-zinc-200 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
              }`}
            >
              <SquareDashed aria-hidden className="h-3.5 w-3.5" />
              Show regions
            </button>
            <button
              ref={closeRef}
              type="button"
              aria-label="Close preview"
              onClick={onClose}
              className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </header>

        <div className="flex min-h-0 flex-1">
          <ScaledFrame
            fit="contain"
            width={PREVIEW_SIZE[device].width}
            height={PREVIEW_SIZE[device].height}
            className="min-h-0 min-w-0 flex-1 bg-zinc-100 p-6 dark:bg-zinc-950"
          >
            <div className={`h-full w-full overflow-hidden shadow-xl ring-1 ring-black/10 ${device === "phone" ? "rounded-[2.5rem]" : "rounded-xl"}`}>
              <LayoutPreview
                variant={variant}
                state={state}
                componentName={componentName}
                gapLabel={gapLabel}
                copy={copy}
                view={shownView}
                device={device}
                highlight={highlight}
                outlines={outlines}
              />
            </div>
          </ScaledFrame>

          <aside className="hidden w-72 shrink-0 flex-col gap-3 overflow-y-auto border-l border-zinc-200 p-4 lg:flex dark:border-zinc-800" aria-label="Regions">
            <p className="text-xs font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400">Regions</p>
            <ol className="flex flex-col gap-1">
              {placed.map((p) => (
                <li key={p.n}>
                  <button
                    type="button"
                    onMouseEnter={() => setHighlight(p.n)}
                    onMouseLeave={() => setHighlight(null)}
                    onFocus={() => setHighlight(p.n)}
                    onBlur={() => setHighlight(null)}
                    className={`flex w-full items-start gap-2.5 rounded-lg p-2 text-left transition-colors ${
                      highlight === p.n ? "bg-violet-50 dark:bg-violet-500/10" : "hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
                    }`}
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-600 text-[11px] font-semibold text-white">{p.n}</span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-50">{p.region.name}</span>
                        <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                          {PLACEMENT_LABELS[p.placement]}
                        </span>
                      </span>
                      <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                        {[...p.usages.map((u) => componentName.get(u.component) ?? u.component), ...p.gaps.map((g) => `${gapLabel(g.gap)} (missing)`)].join(", ")}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <p className="mt-auto text-xs text-zinc-500 dark:text-zinc-400">
              Sample content comes from your analysis{copy ? " and your latest UI copy" : ""}. Components stand in for your design system&apos;s.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
