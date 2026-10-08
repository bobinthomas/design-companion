import type { ReactNode } from "react";
import { BatteryFull, ChevronLeft, Search, Signal, Wifi } from "lucide-react";
import type { ComponentUsage, CopyRun, GapPlaceholder, LayoutVariant, UXState } from "@/lib/schemas";
import { normalizeName, resolvePlacement } from "@/lib/ux/layouts/placement";
import { columnsFor, copyFor, needsAttention, plural, sampleActions, sampleSteps, titleCase } from "@/lib/ux/preview/sample";
import { Avatar } from "./kit";
import {
  AppNotifications,
  ConfirmDialog,
  FormFooter,
  PageActions,
  RegionContent,
  Toast,
  roleOf,
  type PlacedRegion,
  type PreviewContext,
  type PreviewDevice,
  type PreviewView,
} from "./regions";

export type { PreviewDevice, PreviewView } from "./regions";

export const PREVIEW_SIZE: Record<PreviewDevice, { width: number; height: number }> = {
  desktop: { width: 1280, height: 820 },
  phone: { width: 390, height: 844 },
};

export const VIEW_LABELS: Record<PreviewView, string> = {
  populated: "With data",
  empty: "Empty",
  loading: "Loading",
  error: "Error",
  confirm: "Confirm dialog",
};

const PAGE_LEVEL = /export|import|download|new|create|add|invite|share|upload/i;

/** Regions with their resolved placement and the role that decides how they're drawn. */
export function placeRegions(variant: LayoutVariant, componentName: ReadonlyMap<string, string>): PlacedRegion[] {
  const placed: PlacedRegion[] = variant.regions.map((region, i) => {
    const usages = region.components.filter((c): c is ComponentUsage => "component" in c);
    const gaps = region.components.filter((c): c is GapPlaceholder => "gap" in c);
    const display = usages.map((u) => componentName.get(u.component) ?? u.component);
    const names = display.map(normalizeName);
    const placement = resolvePlacement(region, display);
    return { n: i + 1, region, placement, names, usages, gaps, role: roleOf(names, usages, region, placement) };
  });
  // Runs saved before placement existed: an open item in the main column pushes the list beside it.
  if (placed.some((p) => p.role === "detail" && p.placement === "main")) {
    for (const p of placed) if (p.role === "table" && p.placement === "main") p.placement = "side-start";
  }
  // Forms finish with their actions, not above them.
  if (placed.some((p) => p.role === "form") && !placed.some((p) => p.role === "table")) {
    for (const p of placed) if (p.role === "actions") p.placement = "bottom";
  }
  return placed;
}

/** Which states this direction can be previewed in. */
export function availableViews(variant: LayoutVariant, componentName: ReadonlyMap<string, string>): PreviewView[] {
  const states = new Set(variant.regions.flatMap((r) => r.components.flatMap((c) => ("component" in c ? c.states : []))));
  const dialog = variant.regions.some((r) => r.components.some((c) => "component" in c && normalizeName(componentName.get(c.component) ?? c.component) === "dialog"));
  return [
    "populated",
    ...(["empty", "loading", "error"] as const).filter((s) => states.has(s)),
    ...(dialog ? (["confirm"] as const) : []),
  ];
}

function RegionFrame({
  placed,
  highlight,
  outlines,
  className = "",
  children,
}: {
  placed: PlacedRegion;
  highlight?: number | null;
  outlines?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const on = highlight === placed.n;
  return (
    <div
      data-region={placed.n}
      className={`relative rounded-lg transition-[outline-color] ${
        on ? "outline-2 outline-offset-4 outline-indigo-500" : outlines ? "outline-1 outline-offset-4 outline-slate-400 outline-dashed" : ""
      } ${className}`}
    >
      {(on || outlines) && (
        <span className="absolute -top-3.5 left-1 z-20 rounded-full bg-indigo-600 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-white shadow">
          {placed.n}
          {on && ` · ${placed.region.name}`}
        </span>
      )}
      {children}
    </div>
  );
}

interface Props {
  variant: LayoutVariant;
  state: UXState;
  componentName: ReadonlyMap<string, string>;
  gapLabel: (gapId: string) => string;
  copy?: CopyRun;
  view?: PreviewView;
  device?: PreviewDevice;
  /** Region number to outline, e.g. while hovering it in the legend. */
  highlight?: number | null;
  /** Outline and number every region. */
  outlines?: boolean;
}

/**
 * A layout direction drawn as a product screen: the design system's
 * components arranged by each region's placement and filled with sample
 * content from the UX state (and the latest UI copy, when there is one).
 */
export function LayoutPreview({ variant, state, componentName, gapLabel, copy, view = "populated", device = "desktop", highlight = null, outlines = false }: Props) {
  const placed = placeRegions(variant, componentName);
  const actions = sampleActions(state, copy);
  const columns = columnsFor(state);
  const ctx: PreviewContext = {
    state,
    copy,
    view,
    device,
    columns,
    entity: state.data.entity || "item",
    entities: plural(state.data.entity || "item"),
    pageActions: actions.filter((a) => PAGE_LEVEL.test(a.name)).map((a) => ({ ...a, tone: /new|create|add/i.test(a.name) ? "primary" : "secondary" })),
    itemActions: actions.filter((a) => !PAGE_LEVEL.test(a.name)),
    selection: placed.some((p) => p.role === "bulk"),
    detailOpen: placed.some((p) => p.role === "detail"),
    exceptionFirst: placed.some((p) => /attention|exception|flag|priority/i.test(p.region.name)),
    form: false,
    attention: Array.from({ length: 10 }, (_, i) => i).filter((i) => needsAttention(columns, i)).length,
    gapLabel,
  };

  const at = (placement: PlacedRegion["placement"]) => placed.filter((p) => p.placement === placement);
  const top = at("top");
  const topActions = top.filter((p) => p.role === "actions");
  const topRest = top.filter((p) => p.role !== "actions" && p.role !== "nav");
  const sideNav = placed.filter((p) => p.role === "nav");
  const sideStart = at("side-start").filter((p) => p.role !== "nav");
  const mains = at("main");
  const sideEnd = at("side-end");
  const bottoms = at("bottom");
  const overlays = at("overlay");
  const toast = overlays.find((p) => p.names.includes("toast"));
  const dialog = overlays.find((p) => p.names.includes("dialog"));
  const undo = overlays.some((p) => p.usages.some((u) => /undo/i.test(u.purpose)));
  const formy = placed.some((p) => p.role === "form") && !placed.some((p) => p.role === "table");
  ctx.form = formy;
  const status = ctx.columns.find((c) => c.kind === "status");

  const title =
    copyFor(copy, "screen", "screen-title") ?? (formy ? sampleSteps(state)[0] ?? state.goal.primary : titleCase(ctx.entities));
  const subtitle = formy ? undefined : ctx.exceptionFirst ? `${ctx.attention} need attention · 128 ${ctx.entities}` : `128 ${ctx.entities}${status ? " · 42 pending" : ""}`;

  const frame = (p: PlacedRegion, className = "", content?: ReactNode) => (
    <RegionFrame key={p.n} placed={p} highlight={highlight} outlines={outlines} className={className}>
      {content ?? <RegionContent ctx={ctx} placed={p} />}
    </RegionFrame>
  );
  const grows = (p: PlacedRegion) => (["table", "detail", "list"].includes(p.role) ? "flex min-h-0 flex-1 flex-col" : "");

  const showToast = toast && (view === "populated" || highlight === toast.n);
  const showDialog = dialog && (view === "confirm" || highlight === dialog.n);

  if (device === "phone") {
    const body = mains.length > 0 ? mains : sideStart;
    const primary = ctx.itemActions.find((a) => a.tone === "primary") ?? ctx.pageActions[0];
    return (
      <div className="relative flex h-full w-full flex-col overflow-hidden bg-slate-50 font-sans text-slate-900 antialiased">
        <div className="flex h-11 shrink-0 items-center justify-between px-6 text-sm font-semibold">
          <span>9:41</span>
          <span className="flex items-center gap-1">
            <Signal className="h-4 w-4" />
            <Wifi className="h-4 w-4" />
            <BatteryFull className="h-5 w-5" />
          </span>
        </div>
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4">
          <span className="flex items-center gap-2">
            {formy ? <ChevronLeft className="h-5 w-5 text-slate-500" /> : <span className="h-6 w-6 rounded-md bg-indigo-600" />}
            <span className="text-sm font-semibold">{state.product}</span>
          </span>
          {formy ? <span className="text-sm text-slate-500">Help</span> : <Avatar name="Morgan Ellis" size={28} />}
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-hidden px-4 pt-4 pb-4">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
            {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
          </div>
          {topRest.filter((p) => p.role !== "bulk").map((p) => frame(p))}
          {body.map((p) => frame(p, grows(p)))}
        </div>
        {formy && (primary || bottoms.length > 0 || topActions.length > 0) && (
          <div className="shrink-0 border-t border-slate-200 bg-white px-4 pt-3 pb-7">
            {bottoms[0] || topActions[0] ? frame((bottoms[0] ?? topActions[0])!, "", <FormFooter ctx={ctx} />) : <FormFooter ctx={ctx} />}
          </div>
        )}
        {showToast && <div className="absolute inset-x-4 bottom-28 z-10">{frame(toast!, "", <Toast ctx={ctx} undo={undo} />)}</div>}
        {showDialog && (
          <div className="absolute inset-0 z-30 flex items-end bg-slate-900/40">{frame(dialog!, "w-full", <ConfirmDialog ctx={ctx} />)}</div>
        )}
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-slate-50 font-sans text-slate-900 antialiased">
      <header className="flex h-14 shrink-0 items-center gap-6 border-b border-slate-200 bg-white px-6">
        <span className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">{state.product.charAt(0)}</span>
          <span className="text-sm font-semibold">{state.product}</span>
        </span>
        {sideNav.some((p) => p.names.includes("topnav")) && (
          <nav className="flex gap-5 text-sm">
            {["Overview", titleCase(ctx.entities), "Reports", "Settings"].map((n, i) => (
              <span key={n} className={i === 1 ? "font-semibold text-slate-900" : "text-slate-500"}>
                {n}
              </span>
            ))}
          </nav>
        )}
        <span className="flex-1" />
        {!formy && (
          <span className="flex h-8 w-56 items-center gap-2 rounded-md bg-slate-100 px-3 text-sm text-slate-400">
            <Search className="h-4 w-4" /> Jump to…
            <span className="ml-auto rounded border border-slate-300 px-1 text-[10px]">⌘K</span>
          </span>
        )}
        <AppNotifications />
        <Avatar name="Morgan Ellis" size={30} />
      </header>

      <div className="flex min-h-0 flex-1">
        {sideNav
          .filter((p) => p.names.includes("sidebarnav"))
          .map((p) =>
            frame(
              p,
              "w-56 shrink-0 rounded-none",
              <nav className="flex h-full flex-col gap-1 border-r border-slate-200 bg-white p-3 text-sm">
                {["Overview", titleCase(ctx.entities), "Reports", "People", "Settings"].map((n, i) => (
                  <span key={n} className={`rounded-md px-3 py-2 ${i === 1 ? "bg-indigo-50 font-semibold text-indigo-700" : "text-slate-600"}`}>
                    {n}
                  </span>
                ))}
              </nav>
            )
          )}

        <div className={`flex min-h-0 min-w-0 flex-1 flex-col gap-5 px-8 py-6 ${formy ? "mx-auto w-full max-w-[880px]" : ""}`}>
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
              {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
            </div>
            {topActions.map((p) => frame(p, "", <PageActions ctx={ctx} />))}
          </div>

          {topRest.map((p) => frame(p))}

          <div className="flex min-h-0 flex-1 gap-5">
            {sideStart.map((p) => frame(p, `${mains.length > 0 ? "w-[360px] shrink-0" : "flex-1"} flex min-h-0 flex-col`))}
            {mains.length > 0 && <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4">{mains.map((p) => frame(p, grows(p)))}</div>}
            {sideEnd.map((p) => frame(p, "flex min-h-0 w-[400px] shrink-0 flex-col"))}
          </div>

          {bottoms.map((p) => frame(p))}
        </div>
      </div>

      {showToast && <div className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2">{frame(toast!, "", <Toast ctx={ctx} undo={undo} />)}</div>}
      {showDialog && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-900/40">{frame(dialog!, "", <ConfirmDialog ctx={ctx} />)}</div>
      )}
    </div>
  );
}
