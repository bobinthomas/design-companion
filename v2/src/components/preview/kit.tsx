import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Check, ChevronDown, Search } from "lucide-react";
import type { Tone } from "@/lib/ux/preview/sample";

/**
 * The preview's component kit: plain, neutral product UI that stands in for
 * the design system's components. Always light and never themed by the app,
 * so a preview reads like a screenshot of the product, not of this tool.
 */

export function MockButton({
  children,
  tone = "secondary",
  icon: Icon,
  size = "md",
}: {
  children?: ReactNode;
  tone?: "primary" | "secondary" | "danger" | "ghost";
  icon?: LucideIcon;
  size?: "sm" | "md";
}) {
  const tones = {
    primary: "bg-indigo-600 text-white border-indigo-600 shadow-sm",
    secondary: "bg-white text-slate-700 border-slate-300 shadow-sm",
    danger: "bg-white text-rose-600 border-rose-300 shadow-sm",
    ghost: "bg-transparent text-slate-600 border-transparent",
  };
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border font-medium whitespace-nowrap ${tones[tone]} ${
        size === "sm" ? "h-7 px-2.5 text-xs" : "h-9 px-3.5 text-sm"
      }`}
    >
      {Icon && <Icon className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />}
      {children}
    </span>
  );
}

export function MockInput({ placeholder, icon: Icon = Search, value, className = "" }: { placeholder: string; icon?: LucideIcon | null; value?: string; className?: string }) {
  return (
    <span className={`flex h-9 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm shadow-sm ${className}`}>
      {Icon && <Icon className="h-4 w-4 shrink-0 text-slate-400" />}
      <span className={`truncate ${value ? "text-slate-900" : "text-slate-400"}`}>{value ?? placeholder}</span>
    </span>
  );
}

export function MockSelect({ label, value }: { label: string; value?: string }) {
  return (
    <span className="flex h-9 shrink-0 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm shadow-sm">
      <span className="text-slate-500">{label}</span>
      {value && <span className="font-medium text-slate-900">{value}</span>}
      <ChevronDown className="h-4 w-4 text-slate-400" />
    </span>
  );
}

const BADGE_TONES: Record<Tone, string> = {
  neutral: "bg-slate-100 text-slate-700",
  info: "bg-sky-50 text-sky-700",
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-800",
  danger: "bg-rose-50 text-rose-700",
};
const DOT_TONES: Record<Tone, string> = {
  neutral: "bg-slate-400",
  info: "bg-sky-500",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-rose-500",
};

export function MockBadge({ children, tone = "neutral" }: { children: ReactNode; tone?: Tone }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ${BADGE_TONES[tone]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${DOT_TONES[tone]}`} />
      {children}
    </span>
  );
}

export function MockCheckbox({ checked = false }: { checked?: boolean }) {
  return (
    <span
      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
        checked ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 bg-white"
      }`}
    >
      {checked && <Check className="h-3 w-3" strokeWidth={3} />}
    </span>
  );
}

export function MockRadio({ checked = false }: { checked?: boolean }) {
  return (
    <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${checked ? "border-indigo-600" : "border-slate-300"}`}>
      {checked && <span className="h-2 w-2 rounded-full bg-indigo-600" />}
    </span>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <span className={`block animate-pulse rounded bg-slate-200 ${className}`} />;
}

export function Avatar({ name, size = 24 }: { name: string; size?: number }) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2);
  const hues = ["bg-indigo-100 text-indigo-700", "bg-emerald-100 text-emerald-700", "bg-amber-100 text-amber-800", "bg-rose-100 text-rose-700", "bg-sky-100 text-sky-700"];
  const hue = hues[name.length % hues.length];
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${hue}`} style={{ width: size, height: size }}>
      {initials}
    </span>
  );
}

/** A capability the design system doesn't have, shown where it would go. */
export function GapBox({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div
      className={`flex min-h-12 items-center justify-center rounded-lg border-2 border-dashed border-amber-400 bg-amber-50/70 px-3 py-2 text-center text-xs font-medium text-amber-800 ${className}`}
    >
      Not in your design system: {label}
    </div>
  );
}
