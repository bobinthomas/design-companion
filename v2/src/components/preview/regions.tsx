import type { ReactNode } from "react";
import {
  AlertTriangle,
  ArrowDownUp,
  Bell,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Inbox,
  Info,
  MoreHorizontal,
  Paperclip,
  RotateCw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { ComponentUsage, CopyRun, GapPlaceholder, LayoutRegion, RegionPlacement, UXState } from "@/lib/schemas";
import {
  cellValue,
  copyFor,
  entityTitle,
  itemName,
  itemSummary,
  lineItems,
  needsAttention,
  sampleFields,
  sampleRows,
  sampleSteps,
  statusTone,
  titleCase,
  type SampleAction,
  type SampleColumn,
} from "@/lib/ux/preview/sample";
import { Avatar, GapBox, MockBadge, MockButton, MockCheckbox, MockInput, MockRadio, MockSelect, Skeleton } from "./kit";

export type PreviewView = "populated" | "empty" | "loading" | "error" | "confirm";
export type PreviewDevice = "desktop" | "phone";

export type Role =
  | "overlay"
  | "detail"
  | "nav"
  | "stepper"
  | "tabs"
  | "bulk"
  | "table"
  | "form"
  | "list"
  | "cards"
  | "toolbar"
  | "inline"
  | "actions"
  | "generic";

export interface PlacedRegion {
  /** 1-based, matching the region list. */
  n: number;
  region: LayoutRegion;
  placement: RegionPlacement;
  role: Role;
  /** Normalized component names in this region ("datatable", "button"), aligned with `usages`. */
  names: string[];
  usages: ComponentUsage[];
  gaps: GapPlaceholder[];
}

export interface PreviewContext {
  state: UXState;
  copy?: CopyRun;
  view: PreviewView;
  device: PreviewDevice;
  columns: SampleColumn[];
  /** "expense report" / "expense reports" */
  entity: string;
  entities: string;
  /** Page-level actions (export, create) for the title row; item actions (approve, reject) for rows and detail. */
  pageActions: SampleAction[];
  itemActions: SampleAction[];
  /** Some region selects rows, so tables get a checkbox column. */
  selection: boolean;
  /** Some region opens one item, so a row shows as open. */
  detailOpen: boolean;
  /** Rows the toolbar's preset filter narrows to ("Needs attention"). */
  exceptionFirst: boolean;
  /** The screen is a form or wizard (no table), so it ends in Back / Continue. */
  form: boolean;
  /** How many sample items a "needs attention" preset keeps, so every count on screen agrees. */
  attention: number;
  gapLabel: (id: string) => string;
}

const has = (names: string[], ...any: string[]) => any.some((a) => names.includes(a));

export function roleOf(names: string[], usages: readonly ComponentUsage[], region: LayoutRegion, placement: RegionPlacement): Role {
  const name = region.name.toLowerCase();
  if (placement === "overlay" && has(names, "dialog", "toast", "popover", "tooltip")) return "overlay";
  if (has(names, "drawer")) return "detail";
  if (has(names, "sidebarnav", "topnav")) return "nav";
  if (has(names, "stepper")) return "stepper";
  if (has(names, "datatable")) {
    const tableUses = usages.filter((_, i) => names[i] === "datatable");
    const selectionOnly = /bulk|select/.test(name) || tableUses.every((u) => /selection|bulk/i.test(u.purpose) && !/tabular/i.test(u.purpose));
    return selectionOnly ? "bulk" : "table";
  }
  if (has(names, "form", "textfield", "textarea", "checkbox", "radiogroup", "switch", "datepicker") && !has(names, "searchfield")) return "form";
  if (has(names, "list")) return "list";
  if (has(names, "card", "statcard", "chart")) return "cards";
  if (has(names, "searchfield", "select", "combobox", "segmentedcontrol")) return "toolbar";
  if (has(names, "tabs", "breadcrumb")) return "tabs";
  if (has(names, "inlinealert", "banner", "progress", "skeleton")) return "inline";
  if (names.length > 0 && names.every((n) => ["button", "iconbutton", "menu"].includes(n))) return "actions";
  return "generic";
}

/** "Approve" → "Approved", "Export" → "Exported" */
function past(verb: string): string {
  const w = verb.split(" ")[0];
  return /e$/i.test(w) ? `${w}d` : `${w}ed`;
}

/* ───────────────────────────── states ───────────────────────────── */

function EmptyView({ ctx, compact }: { ctx: PreviewContext; compact?: boolean }) {
  const heading = copyFor(ctx.copy, "screen", "empty-heading") ?? `No ${ctx.entities} to review`;
  const body = copyFor(ctx.copy, "screen", "empty-body") ?? `New ${ctx.entities} will appear here as soon as they're submitted.`;
  const action = copyFor(ctx.copy, "screen", "empty-action") ?? "Clear filters";
  return (
    <div className={`flex flex-col items-center justify-center gap-2 text-center ${compact ? "py-8" : "py-16"}`}>
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <Inbox className="h-6 w-6" />
      </span>
      <p className="text-sm font-semibold text-slate-900">{heading}</p>
      <p className="max-w-xs text-sm text-slate-500">{body}</p>
      <span className="mt-1">
        <MockButton>{action}</MockButton>
      </span>
    </div>
  );
}

function ErrorView({ ctx, compact }: { ctx: PreviewContext; compact?: boolean }) {
  const heading = copyFor(ctx.copy, "screen", "error-state-heading") ?? `Couldn't load ${ctx.entities}`;
  const body = copyFor(ctx.copy, "screen", "error-state-body") ?? "Something went wrong on our side. Your work is safe.";
  const action = copyFor(ctx.copy, "screen", "error-state-action") ?? "Try again";
  return (
    <div className={`flex flex-col items-center justify-center gap-2 text-center ${compact ? "py-8" : "py-16"}`}>
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-500">
        <AlertTriangle className="h-6 w-6" />
      </span>
      <p className="text-sm font-semibold text-slate-900">{heading}</p>
      <p className="max-w-xs text-sm text-slate-500">{body}</p>
      <span className="mt-1">
        <MockButton icon={RotateCw}>{action}</MockButton>
      </span>
    </div>
  );
}

/* ───────────────────────────── regions ───────────────────────────── */

function Toolbar({ ctx, placed }: { ctx: PreviewContext; placed: PlacedRegion }) {
  const filters = ctx.columns.filter((c) => ["status", "category", "person"].includes(c.kind)).slice(0, 2);
  if (ctx.device === "phone") {
    return (
      <div className="flex gap-2">
        <MockInput placeholder={`Search ${ctx.entities}`} className="flex-1" />
        <MockButton icon={SlidersHorizontal} />
      </div>
    );
  }
  const presets = ctx.exceptionFirst && /attention|exception|flag|priority/i.test(placed.region.name);
  return (
    <div className="flex flex-col gap-3">
      {presets && (
        <div className="flex items-center gap-2">
          {[
            { label: "Needs attention", count: ctx.attention, active: true },
            { label: "Pending", count: 42 },
            { label: "Approved", count: 64 },
            { label: "All", count: 128 },
          ].map((p) => (
            <span
              key={p.label}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm font-medium ${
                p.active ? "border-amber-300 bg-amber-50 text-amber-900" : "border-slate-200 bg-white text-slate-600"
              }`}
            >
              {p.active && <AlertTriangle className="h-3.5 w-3.5" />}
              {p.label}
              <span className={`rounded-full px-1.5 text-xs ${p.active ? "bg-amber-200/70" : "bg-slate-100"}`}>{p.count}</span>
              {p.active && <X className="h-3.5 w-3.5 text-amber-700" />}
            </span>
          ))}
        </div>
      )}
      <div className="flex items-center gap-2">
        <MockInput placeholder={`Search ${ctx.entities}, people or amounts`} className="w-80" />
        {filters.map((f, i) => (
          <MockSelect key={f.key} label={f.label} value={presets && i === 0 && f.kind === "status" ? "Flagged" : "All"} />
        ))}
        <MockButton tone="ghost" icon={SlidersHorizontal}>
          More filters
        </MockButton>
        <span className="flex-1" />
        <MockButton tone="ghost" icon={ArrowDownUp}>
          Newest first
        </MockButton>
      </div>
    </div>
  );
}

function BulkBar({ ctx }: { ctx: PreviewContext }) {
  if (ctx.device === "phone") return null;
  const active = ctx.view === "populated" || ctx.view === "confirm";
  if (!active) {
    return <div className="flex h-11 items-center rounded-lg border border-dashed border-slate-200 px-4 text-sm text-slate-400">Select {ctx.entities} to act on several at once</div>;
  }
  return (
    <div className="flex h-11 items-center gap-3 rounded-lg bg-indigo-600 px-4 text-sm text-white shadow-sm">
      <span className="flex h-4 w-4 items-center justify-center rounded bg-white text-indigo-600">
        <span className="h-0.5 w-2 bg-indigo-600" />
      </span>
      <span className="font-medium">3 selected</span>
      <span className="h-4 w-px bg-indigo-400" />
      {ctx.itemActions.map((a) => (
        <span key={a.name} className={`rounded-md px-2.5 py-1 font-medium ${a.tone === "danger" ? "bg-white/10 text-rose-100" : "bg-white text-indigo-700"}`}>
          {a.label}
        </span>
      ))}
      <span className="flex-1" />
      <span className="text-indigo-100">Clear selection</span>
    </div>
  );
}

function Cell({ column, value }: { column: SampleColumn; value: string }) {
  switch (column.kind) {
    case "person":
      return (
        <span className="flex items-center gap-2">
          <Avatar name={value} />
          <span className="truncate text-slate-900">{value}</span>
        </span>
      );
    case "money":
      return <span className="block text-right font-medium text-slate-900 tabular-nums">{value}</span>;
    case "status":
      return <MockBadge tone={statusTone(value)}>{value}</MockBadge>;
    case "flag":
      return value ? (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
          <AlertTriangle className="h-3.5 w-3.5" />
          {value}
        </span>
      ) : (
        <span className="text-slate-300">—</span>
      );
    case "date":
      return <span className="text-slate-500 tabular-nums">{value}</span>;
    default:
      return <span className="truncate text-slate-700">{value}</span>;
  }
}

/** Rows a preset "needs attention" filter leaves: flagged or over-limit first. */
function rowOrder(ctx: PreviewContext, count: number): number[] {
  const all = Array.from({ length: 10 }, (_, i) => i);
  if (!ctx.exceptionFirst) return all.slice(0, count);
  return all.filter((i) => needsAttention(ctx.columns, i)).slice(0, count);
}

function Table({ ctx, placed }: { ctx: PreviewContext; placed: PlacedRegion }) {
  const paginated = placed.names.includes("pagination");
  const rows = sampleRows(ctx.columns, 10);
  const order = rowOrder(ctx, 8);
  const cols = ctx.columns;
  const width = (c: SampleColumn) =>
    ({ money: "96px", date: "60px", status: "100px", person: "minmax(140px,1.3fr)", flag: "minmax(124px,1fr)", category: "minmax(80px,0.8fr)" })[
      c.kind as string
    ] ?? "minmax(0,1fr)";
  const grid = `${ctx.selection ? "20px " : ""}84px ${cols.map(width).join(" ")} 20px`;

  const body = (() => {
    if (ctx.view === "empty") return <EmptyView ctx={ctx} />;
    if (ctx.view === "error") return <ErrorView ctx={ctx} />;
    return order.map((r, i) => {
      const selected = ctx.selection && (ctx.view === "populated" || ctx.view === "confirm") && i < 3;
      const open = ctx.detailOpen && i === 1;
      return (
        <div
          key={r}
          className={`grid items-center gap-3 border-b border-slate-100 px-4 py-2.5 text-sm last:border-0 ${open ? "bg-indigo-50/70" : selected ? "bg-slate-50" : ""}`}
          style={{ gridTemplateColumns: grid }}
        >
          {ctx.selection && <MockCheckbox checked={selected} />}
          {ctx.view === "loading" ? (
            <>
              <Skeleton className="h-3.5 w-16" />
              {cols.map((c) => (
                <Skeleton key={c.key} className={`h-3.5 ${c.kind === "money" ? "ml-auto w-14" : "w-3/4"}`} />
              ))}
              <span />
            </>
          ) : (
            <>
              <span className="font-mono text-xs text-slate-500">{itemName(ctx.state, r)}</span>
              {cols.map((c) => (
                <Cell key={c.key} column={c} value={rows[r][c.key]} />
              ))}
              <MoreHorizontal className="h-4 w-4 text-slate-400" />
            </>
          )}
        </div>
      );
    });
  })();

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div
        className="grid items-center gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium tracking-wide text-slate-500 uppercase"
        style={{ gridTemplateColumns: grid }}
      >
        {ctx.selection && <MockCheckbox checked={false} />}
        <span>{entityTitle(ctx.state).split(" ")[0]}</span>
        {cols.map((c) => (
          <span key={c.key} className={`truncate ${c.kind === "money" ? "text-right" : ""}`}>
            {c.label}
          </span>
        ))}
        <span />
      </div>
      <div className="min-h-0 flex-1 overflow-hidden">{body}</div>
      {paginated && ctx.view !== "empty" && ctx.view !== "error" && (
        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-2.5 text-sm text-slate-500">
          <span>
            {ctx.exceptionFirst ? `${order.length} need attention · the rest are one filter away` : `Showing 1–8 of 128 ${ctx.entities}`}
          </span>
          {!ctx.exceptionFirst && <span className="flex items-center gap-1">
            <MockButton size="sm" icon={ChevronLeft} />
            {[1, 2, 3].map((p) => (
              <span key={p} className={`flex h-7 w-7 items-center justify-center rounded-md text-xs font-medium ${p === 1 ? "bg-indigo-600 text-white" : "text-slate-600"}`}>
                {p}
              </span>
            ))}
            <span className="px-1 text-xs">…</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-md text-xs text-slate-600">16</span>
            <MockButton size="sm" icon={ChevronRight} />
          </span>}
        </div>
      )}
    </div>
  );
}

/** A table squeezed into a side column, or on a phone: one card per item. */
function CompactList({ ctx, framed = true }: { ctx: PreviewContext; framed?: boolean }) {
  const rows = sampleRows(ctx.columns, 10);
  const person = ctx.columns.find((c) => c.kind === "person");
  const amount = ctx.columns.find((c) => c.kind === "money");
  const status = ctx.columns.find((c) => c.kind === "status");
  const order = rowOrder(ctx, 7);
  if (ctx.view === "empty") return <EmptyView ctx={ctx} compact />;
  if (ctx.view === "error") return <ErrorView ctx={ctx} compact />;
  return (
    <div className={`flex min-h-0 flex-col overflow-hidden ${framed ? "rounded-xl border border-slate-200 bg-white shadow-sm" : "gap-2"}`}>
      {order.map((r, i) => (
        <div
          key={r}
          className={`flex items-center gap-3 px-3.5 py-3 ${framed ? "border-b border-slate-100 last:border-0" : "rounded-xl border border-slate-200 bg-white shadow-sm"} ${
            ctx.detailOpen && i === 1 && framed ? "border-l-2 border-l-indigo-600 bg-indigo-50/70" : ""
          }`}
        >
          {ctx.view === "loading" ? (
            <>
              <Skeleton className="h-7 w-7 rounded-full" />
              <span className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3 w-16" />
              </span>
            </>
          ) : (
            <>
              {person && <Avatar name={rows[r][person.key]} size={30} />}
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium text-slate-900">{person ? rows[r][person.key] : itemName(ctx.state, r)}</span>
                <span className="truncate text-xs text-slate-500">
                  {itemName(ctx.state, r)}
                  {ctx.columns.find((c) => c.kind === "category") && ` · ${rows[r][ctx.columns.find((c) => c.kind === "category")!.key]}`}
                </span>
              </span>
              <span className="flex flex-col items-end gap-1">
                {amount && <span className="text-sm font-semibold text-slate-900 tabular-nums">{rows[r][amount.key]}</span>}
                {status && <MockBadge tone={statusTone(rows[r][status.key])}>{rows[r][status.key]}</MockBadge>}
              </span>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

function Detail({ ctx, placed }: { ctx: PreviewContext; placed: PlacedRegion }) {
  const wide = placed.placement === "main";
  const rows = sampleRows(ctx.columns, 10);
  const r = rowOrder(ctx, 8)[1];
  const person = ctx.columns.find((c) => c.kind === "person");
  const amount = ctx.columns.find((c) => c.kind === "money");
  const status = ctx.columns.find((c) => c.kind === "status");
  const fields = ctx.columns.filter((c) => c !== person && c !== amount && c !== status);
  const text = [...ctx.state.tasks.map((t) => t.name), ctx.state.summary].join(" ").toLowerCase();
  const attachment = /receipt|attachment|document|invoice|photo|file/.test(text);
  const lines = /line item|items|breakdown/.test(text);

  const fieldGrid = (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
      {fields.map((c) => (
        <div key={c.key}>
          <dt className="text-xs text-slate-500">{c.label}</dt>
          <dd className="mt-0.5">
            <Cell column={c} value={rows[r][c.key]} />
          </dd>
        </div>
      ))}
    </dl>
  );
  const receipt = attachment && (
    <div className="flex flex-col gap-2">
      <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
        <Paperclip className="h-3.5 w-3.5" /> Receipt
      </p>
      <div className="flex flex-col gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3">
        <span className="mx-auto h-2 w-20 rounded bg-slate-300" />
        {[0.9, 0.7, 0.8, 0.6].map((w, i) => (
          <span key={i} className="flex justify-between gap-4">
            <span className="h-1.5 rounded bg-slate-200" style={{ width: `${w * 60}%` }} />
            <span className="h-1.5 w-8 rounded bg-slate-200" />
          </span>
        ))}
        <span className="mt-1 flex justify-between border-t border-dashed border-slate-300 pt-1.5">
          <span className="h-1.5 w-10 rounded bg-slate-400" />
          <span className="h-1.5 w-10 rounded bg-slate-400" />
        </span>
      </div>
    </div>
  );
  const items = lines && amount && (
    <div className="flex flex-col gap-1.5">
      <p className="text-xs font-medium text-slate-500">Line items</p>
      {lineItems(ctx.columns, r).map((item) => (
        <span key={item.label} className="flex justify-between text-sm">
          <span className="text-slate-700">{item.label}</span>
          <span className="font-medium text-slate-900 tabular-nums">{item.amount}</span>
        </span>
      ))}
    </div>
  );

  if (ctx.view === "loading") {
    return (
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-56" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-4 w-48" />
      </div>
    );
  }
  if (ctx.view === "empty" || ctx.view === "error") {
    return (
      <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-400">
        <span className="flex flex-col items-center gap-2">
          <FileText className="h-6 w-6" />
          Select {/^[aeiou]/i.test(ctx.entity) ? "an" : "a"} {ctx.entity} to see it here
        </span>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="flex items-center gap-2">
            <span className="font-mono text-xs text-slate-500">{itemName(ctx.state, r)}</span>
            {status && <MockBadge tone={statusTone(rows[r][status.key])}>{rows[r][status.key]}</MockBadge>}
          </span>
          {amount && <span className="text-2xl font-semibold text-slate-900 tabular-nums">{rows[r][amount.key]}</span>}
          {person && (
            <span className="flex items-center gap-2 text-sm text-slate-600">
              <Avatar name={rows[r][person.key]} size={20} /> {rows[r][person.key]}
            </span>
          )}
        </div>
        {wide ? (
          <span className="flex items-center gap-1 text-sm text-slate-500">
            <MockButton size="sm" icon={ChevronLeft} />
            <span className="px-1.5">2 of {ctx.exceptionFirst ? ctx.attention : 42}</span>
            <MockButton size="sm" icon={ChevronRight} />
          </span>
        ) : (
          <X className="h-5 w-5 text-slate-400" />
        )}
      </div>
      <div className={`flex min-h-0 flex-1 gap-5 overflow-hidden px-5 py-4 ${wide ? "flex-row" : "flex-col"}`}>
        <div className="flex flex-1 flex-col gap-4">
          {fieldGrid}
          {items}
        </div>
        {receipt && <div className={wide ? "w-72 shrink-0" : ""}>{receipt}</div>}
      </div>
      {ctx.itemActions.length > 0 && (
        <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3">
          {[...ctx.itemActions].reverse().map((a) => (
            <MockButton key={a.name} tone={a.tone}>
              {a.label}
            </MockButton>
          ))}
        </div>
      )}
    </div>
  );
}

function Stepper({ ctx }: { ctx: PreviewContext }) {
  const steps = sampleSteps(ctx.state);
  if (ctx.device === "phone") {
    return (
      <div className="flex flex-col gap-1.5">
        <span className="flex justify-between text-xs font-medium text-slate-500">
          <span>
            Step 1 of {steps.length}: <span className="text-slate-900">{steps[0]}</span>
          </span>
        </span>
        <span className="flex gap-1">
          {steps.map((s, i) => (
            <span key={s} className={`h-1.5 flex-1 rounded-full ${i === 0 ? "bg-indigo-600" : "bg-slate-200"}`} />
          ))}
        </span>
      </div>
    );
  }
  return (
    <ol className="flex items-center gap-3">
      {steps.map((s, i) => (
        <li key={s} className="flex flex-1 items-center gap-3">
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
              i === 0 ? "bg-indigo-600 text-white" : "border border-slate-300 bg-white text-slate-500"
            }`}
          >
            {i + 1}
          </span>
          <span className={`text-sm whitespace-nowrap ${i === 0 ? "font-semibold text-slate-900" : "text-slate-500"}`}>{s}</span>
          {i < steps.length - 1 && <span className="h-px flex-1 bg-slate-200" />}
        </li>
      ))}
    </ol>
  );
}

function Form({ ctx, placed }: { ctx: PreviewContext; placed: PlacedRegion }) {
  const fields = sampleFields(ctx.state).slice(0, ctx.device === "phone" ? 3 : 4);
  const options = placed.names.includes("list");
  const phone = ctx.device === "phone";
  if (ctx.view === "loading") {
    return (
      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-16 w-full rounded-xl" />
        ))}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-5">
      {options && (
        <div className="flex flex-col gap-2.5">
          <p className="text-sm font-semibold text-slate-900">Choose your {ctx.entity}</p>
          <div className={`grid gap-2.5 ${phone ? "grid-cols-1" : "grid-cols-3"}`}>
            {[0, 1, 2].map((i) => {
              const price = ctx.columns.find((c) => c.kind === "money");
              return (
                <div
                  key={i}
                  className={`flex gap-3 rounded-xl border bg-white p-3.5 shadow-sm ${i === 0 ? "border-indigo-600 ring-1 ring-indigo-600" : "border-slate-200"} ${phone ? "items-center" : "flex-col"}`}
                >
                  <span className="flex items-center gap-2">
                    <MockRadio checked={i === 0} />
                    <span className="text-sm font-semibold text-slate-900">{itemName(ctx.state, i)}</span>
                    {i === 1 && !phone && <MockBadge tone="info">Popular</MockBadge>}
                  </span>
                  <span className={`text-xs text-slate-500 ${phone ? "flex-1" : ""}`}>{itemSummary(ctx.columns.filter((c) => c.kind !== "money"), i)}</span>
                  {price && (
                    <span className="text-sm font-semibold text-slate-900 tabular-nums">
                      {cellValue(price, i)}
                      <span className="text-xs font-normal text-slate-500"> /{price.key.split(" per ")[1] ?? "each"}</span>
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
      <div className={`grid gap-3 ${phone ? "grid-cols-1" : "grid-cols-2"}`}>
        {fields.map((f, i) => {
          const invalid = ctx.view === "error" && i === 0;
          return (
            <label key={f.label} className={`flex flex-col gap-1.5 ${f.wide && !phone ? "col-span-2" : ""}`}>
              <span className="text-sm font-medium text-slate-700">{f.label}</span>
              <span
                className={`flex h-10 items-center rounded-md border bg-white px-3 text-sm shadow-sm ${
                  invalid ? "border-rose-400 ring-2 ring-rose-100" : "border-slate-300"
                } ${i === 0 && ctx.view === "populated" ? "text-slate-900" : "text-slate-400"}`}
              >
                {f.placeholder}
              </span>
              {invalid && <span className="text-xs text-rose-600">Enter a valid {f.label.toLowerCase()}</span>}
            </label>
          );
        })}
      </div>
    </div>
  );
}

function List({ ctx }: { ctx: PreviewContext }) {
  return <CompactList ctx={ctx} />;
}

function Cards({ ctx, placed }: { ctx: PreviewContext; placed: PlacedRegion }) {
  const amount = ctx.columns.find((c) => c.kind === "money");
  const tiles = [
    { label: `${titleCase(ctx.entities)}`, value: "128", note: "+12 this week" },
    { label: "Pending", value: "42", note: "18 over 3 days" },
    { label: "Needs attention", value: "7", note: "Over limit or missing receipt", warn: true },
    ...(amount ? [{ label: `Total ${amount.label.toLowerCase()}`, value: "$48,210", note: "This month" }] : []),
  ];
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-4 gap-3">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">{t.label}</p>
            {ctx.view === "loading" ? <Skeleton className="mt-2 h-7 w-16" /> : <p className={`mt-1 text-2xl font-semibold tabular-nums ${t.warn ? "text-amber-600" : "text-slate-900"}`}>{t.value}</p>}
            <p className="mt-0.5 text-xs text-slate-400">{t.note}</p>
          </div>
        ))}
      </div>
      {placed.names.includes("chart") && (
        <div className="flex h-36 items-end gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          {[40, 55, 35, 70, 62, 80, 58, 90, 72, 66, 84, 76].map((h, i) => (
            <span key={i} className="flex-1 rounded-t bg-indigo-500/80" style={{ height: `${h}%` }} />
          ))}
        </div>
      )}
    </div>
  );
}

function Inline({ ctx, placed }: { ctx: PreviewContext; placed: PlacedRegion }) {
  const error = ctx.view === "error";
  const text = error
    ? copyFor(ctx.copy, "screen", "error-state-body") ?? "That didn't go through. Check the highlighted field and try again."
    : /guid/i.test(placed.region.name)
      ? ctx.state.tasks[0]?.description || `Pick the ${ctx.entity} that suits you. You can change it any time.`
      : `You can change or cancel any time before your first ${ctx.entity === "subscription plan" ? "delivery" : "charge"}.`;
  return (
    <div className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm ${error ? "border-rose-200 bg-rose-50 text-rose-800" : "border-sky-200 bg-sky-50 text-sky-900"}`}>
      {error ? <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> : <Info className="mt-0.5 h-4 w-4 shrink-0" />}
      <span>{text}</span>
    </div>
  );
}

function Tabs({ ctx }: { ctx: PreviewContext }) {
  return (
    <div className="flex gap-5 border-b border-slate-200 text-sm">
      {["All", "Pending", "Flagged", "Approved"].map((t, i) => (
        <span key={t} className={`-mb-px pb-2.5 ${i === 0 ? "border-b-2 border-indigo-600 font-semibold text-slate-900" : "text-slate-500"}`}>
          {t} {i === 0 && <span className="ml-1 rounded-full bg-slate-100 px-1.5 text-xs text-slate-600">128</span>}
        </span>
      ))}
      <span className="sr-only">{ctx.entities}</span>
    </div>
  );
}

function Generic({ placed }: { placed: PlacedRegion }) {
  return (
    <div className="flex flex-wrap gap-2 rounded-xl border border-dashed border-slate-300 bg-white p-3">
      {placed.usages.map((u, i) => (
        <span key={i} className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">
          {u.purpose}
        </span>
      ))}
    </div>
  );
}

/** Page-level buttons for the title row. */
export function PageActions({ ctx }: { ctx: PreviewContext }) {
  const actions = ctx.pageActions.length > 0 ? ctx.pageActions : ctx.itemActions;
  return (
    <span className="flex items-center gap-2">
      {actions.map((a) => (
        <MockButton key={a.name} tone={a.tone === "danger" ? "danger" : a.tone} icon={/export|download/i.test(a.name) ? Download : undefined}>
          {a.label}
        </MockButton>
      ))}
    </span>
  );
}

function placedStepper(ctx: PreviewContext): boolean {
  return ctx.state.tasks.length > 1;
}

/** Back / continue for forms and wizards. */
export function FormFooter({ ctx }: { ctx: PreviewContext }) {
  const primary = ctx.itemActions.find((a) => a.tone === "primary") ?? ctx.pageActions[0];
  const wizard = ctx.form && placedStepper(ctx);
  const secondary = ctx.itemActions.filter((a) => a !== primary && a.tone !== "danger").slice(0, 1);
  return (
    <div className={`flex items-center gap-2 ${ctx.device === "phone" ? "" : "justify-between border-t border-slate-200 pt-4"}`}>
      {ctx.device !== "phone" && (
        <span className="flex gap-2">
          {wizard && <MockButton tone="ghost" icon={ChevronLeft}>Back</MockButton>}
          {secondary.map((a) => (
            <MockButton key={a.name}>{a.label}</MockButton>
          ))}
        </span>
      )}
      <span className={ctx.device === "phone" ? "flex-1 [&>span]:w-full [&>span]:justify-center" : ""}>
        <MockButton tone="primary">{wizard ? "Continue" : primary?.label ?? "Save"}</MockButton>
      </span>
    </div>
  );
}

export function RegionContent({ ctx, placed }: { ctx: PreviewContext; placed: PlacedRegion }) {
  const narrow = placed.placement === "side-start" || placed.placement === "side-end" || ctx.device === "phone";
  let content: ReactNode;
  switch (placed.role) {
    case "toolbar":
      content = <Toolbar ctx={ctx} placed={placed} />;
      break;
    case "bulk":
      content = <BulkBar ctx={ctx} />;
      break;
    case "table":
      content = narrow ? <CompactList ctx={ctx} framed={ctx.device !== "phone"} /> : <Table ctx={ctx} placed={placed} />;
      break;
    case "list":
      content = <List ctx={ctx} />;
      break;
    case "detail":
      content = <Detail ctx={ctx} placed={placed} />;
      break;
    case "stepper":
      content = <Stepper ctx={ctx} />;
      break;
    case "form":
      content = <Form ctx={ctx} placed={placed} />;
      break;
    case "cards":
      content = <Cards ctx={ctx} placed={placed} />;
      break;
    case "inline":
      content = <Inline ctx={ctx} placed={placed} />;
      break;
    case "tabs":
      content = <Tabs ctx={ctx} />;
      break;
    case "actions":
      content = placed.placement === "bottom" ? <FormFooter ctx={ctx} /> : <PageActions ctx={ctx} />;
      break;
    case "overlay":
    case "nav":
      content = null;
      break;
    default:
      content = <Generic placed={placed} />;
  }
  return (
    <>
      {content}
      {placed.gaps.length > 0 && (
        <div className="mt-2 flex flex-col gap-2">
          {placed.gaps.map((g, i) => (
            <GapBox key={i} label={ctx.gapLabel(g.gap)} />
          ))}
        </div>
      )}
    </>
  );
}

/* ───────────────────────────── overlays ───────────────────────────── */

export function Toast({ ctx, undo }: { ctx: PreviewContext; undo: boolean }) {
  const action = ctx.itemActions.find((a) => a.tone === "primary") ?? ctx.itemActions[0] ?? ctx.pageActions[0];
  const text = (action && copyFor(ctx.copy, action.name, "success")) ?? (action ? `${past(action.name)} 3 ${ctx.entities}` : "Saved");
  return (
    <div className="flex items-center gap-3 rounded-lg bg-slate-900 px-4 py-3 text-sm text-white shadow-xl">
      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
      <span>{text}</span>
      {undo && <span className="ml-2 font-semibold text-indigo-300">{(action && copyFor(ctx.copy, action.name, "undo-action")) ?? "Undo"}</span>}
      <X className="h-4 w-4 text-slate-400" />
    </div>
  );
}

export function ConfirmDialog({ ctx }: { ctx: PreviewContext }) {
  const action = ctx.itemActions.find((a) => a.tone === "danger") ?? ctx.itemActions[0] ?? ctx.pageActions[0];
  const name = action?.name ?? "Continue";
  const description = ctx.state.actions.find((a) => a.name === name)?.description ?? "";
  const title = copyFor(ctx.copy, name, "dialog-title") ?? `${name} 3 ${ctx.entities}?`;
  const body = copyFor(ctx.copy, name, "dialog-body") ?? description;
  const confirm = copyFor(ctx.copy, name, "dialog-confirm") ?? `${name} 3 ${ctx.entities}`;
  const cancel = copyFor(ctx.copy, name, "dialog-cancel") ?? "Cancel";
  const reason = /reason/i.test(description);
  return (
    <div
      className={`flex flex-col gap-4 bg-white p-6 shadow-2xl ${ctx.device === "phone" ? "w-full rounded-t-2xl" : "w-[440px] rounded-xl"}`}
      role="presentation"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <AlertTriangle className="h-5 w-5" />
        </span>
        <div className="flex flex-col gap-1">
          <p className="text-base font-semibold text-slate-900">{title}</p>
          <p className="text-sm text-slate-600">{body}</p>
        </div>
      </div>
      {reason && (
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-slate-700">Reason</span>
          <span className="h-20 rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-400">Tell {ctx.columns.some((c) => c.kind === "person") ? "them" : "the owner"} what to fix…</span>
        </label>
      )}
      <div className="flex justify-end gap-2">
        <MockButton>{cancel}</MockButton>
        <span className="[&>span]:border-rose-600 [&>span]:bg-rose-600 [&>span]:text-white">
          <MockButton tone="danger">{confirm}</MockButton>
        </span>
      </div>
    </div>
  );
}

export function AppNotifications() {
  return <Bell className="h-5 w-5 text-slate-400" />;
}
