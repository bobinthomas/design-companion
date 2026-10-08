import type { LayoutVariant } from "@/lib/schemas";

type Region = LayoutVariant["regions"][number];
type Slot = "top" | "actions" | "nav" | "main" | "side" | "overlay";

const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");

const OVERLAY = new Set(["dialog", "toast", "popover", "tooltip", "banner", "inlinealert"]);
const TOP = new Set(["searchfield", "select", "combobox", "tabs", "topnav", "breadcrumb", "segmentedcontrol", "datepicker", "textfield"]);
const ACTIONS = new Set(["button", "iconbutton", "menu"]);
const ROWS = new Set(["datatable", "table", "list"]);
const TILES = new Set(["card", "statcard", "chart"]);

/**
 * Regions carry no coordinates, so the sketch places each one by what it
 * holds: filters on top, detail panels at the side, confirmations floating.
 * It's a thumbnail of the structure, not a layout spec.
 */
function slotOf(region: Region, comps: string[]): Slot {
  const name = region.name.toLowerCase();
  if (/feedback|confirm|notif|toast|dialog|modal/.test(name) || (comps.length > 0 && comps.every((c) => OVERLAY.has(c)))) return "overlay";
  if (comps.includes("sidebarnav") || /navigation|^nav/.test(name)) return "nav";
  if (/detail|open item|drawer|side|preview|inspector/.test(name) || comps.includes("drawer")) return "side";
  if (/search|filter/.test(name) || (comps.length > 0 && comps.every((c) => TOP.has(c)))) return "top";
  if (/bulk|action/.test(name) || (comps.length > 0 && comps.every((c) => ACTIONS.has(c)))) return "actions";
  return "main";
}

function Block({ n, region, comps, className = "" }: { n: number; region: Region; comps: string[]; className?: string }) {
  const gap = region.components.some((c) => "gap" in c);
  const rows = comps.some((c) => ROWS.has(c));
  const tiles = comps.some((c) => TILES.has(c));
  return (
    <div
      title={`${n}. ${region.name}: ${region.purpose}`}
      className={`flex min-h-0 min-w-0 flex-col gap-1 overflow-hidden rounded border p-1 ${
        gap
          ? "border-dashed border-amber-400 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/40"
          : "border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900"
      } ${className}`}
    >
      <span className="flex min-w-0 items-center gap-1 text-[10px] leading-tight text-zinc-600 dark:text-zinc-400">
        <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-[9px] font-semibold text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
          {n}
        </span>
        <span className="truncate">{region.name}</span>
      </span>
      {rows && (
        <span aria-hidden className="flex flex-col gap-0.5">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="h-1 rounded-sm bg-zinc-200 dark:bg-zinc-700" />
          ))}
        </span>
      )}
      {tiles && !rows && (
        <span aria-hidden className="grid grid-cols-3 gap-0.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-3 rounded-sm bg-zinc-200 dark:bg-zinc-700" />
          ))}
        </span>
      )}
    </div>
  );
}

/** A small structural sketch of a layout direction. Numbers match the region list. */
export function Wireframe({ variant, componentName }: { variant: LayoutVariant; componentName: Map<string, string> }) {
  const placed = variant.regions.map((region, i) => {
    const comps = region.components.flatMap((c) => ("component" in c ? [norm(componentName.get(c.component) ?? c.component)] : []));
    return { region, comps, n: i + 1, slot: slotOf(region, comps) };
  });
  const of = (slot: Slot) => placed.filter((p) => p.slot === slot);
  const mains = of("main");
  const sides = of("side");
  const firstMain = mains[0]?.n ?? Infinity;
  const sideLeft = sides.filter((s) => s.n < firstMain);
  const sideRight = sides.filter((s) => s.n > firstMain);
  const overlays = of("overlay");

  return (
    <div
      role="img"
      aria-label={`Sketch of ${variant.title}: ${placed.map((p) => `${p.n}. ${p.region.name}`).join(", ")}`}
      className="relative flex aspect-[16/10] flex-col gap-1 rounded-lg border border-zinc-200 bg-zinc-100 p-1.5 dark:border-zinc-800 dark:bg-zinc-950"
    >
      {of("top").map((p) => (
        <Block key={p.n} {...p} className="h-6 shrink-0" />
      ))}
      {/* Action bars share one row: they sit together above the content. */}
      {of("actions").length > 0 && (
        <div className="flex h-6 shrink-0 gap-1">
          {of("actions").map((p) => (
            <Block key={p.n} {...p} className="flex-1" />
          ))}
        </div>
      )}
      <div className="flex min-h-0 flex-1 gap-1">
        {of("nav").map((p) => (
          <Block key={p.n} {...p} className="w-1/6 shrink-0" />
        ))}
        {sideLeft.map((p) => (
          <Block key={p.n} {...p} className="w-2/5 shrink-0" />
        ))}
        {mains.length > 0 && (
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            {mains.map((p) => (
              <Block key={p.n} {...p} className="flex-1" />
            ))}
          </div>
        )}
        {sideRight.map((p) => (
          <Block key={p.n} {...p} className={mains.length > 0 ? "w-1/3 shrink-0" : "flex-1"} />
        ))}
      </div>
      {/* Floating layers (confirmations, toasts) stack up from the bottom-right corner. */}
      {overlays.map((p, i) => (
        <div key={p.n} className="absolute right-2.5 w-2/5 shadow-md" style={{ bottom: `${0.625 + i * 2.25}rem` }}>
          <Block {...p} />
        </div>
      ))}
    </div>
  );
}
