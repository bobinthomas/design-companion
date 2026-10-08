import type { LayoutRegion, RegionPlacement } from "@/lib/schemas";

/** Lowercase letters only: "Data Table" and "data-table" both become "datatable". */
export const normalizeName = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");

const OVERLAY = new Set(["dialog", "toast", "popover", "tooltip"]);
const TOP = new Set(["searchfield", "select", "combobox", "tabs", "topnav", "breadcrumb", "segmentedcontrol", "datepicker", "stepper"]);
const ACTIONS = new Set(["button", "iconbutton", "menu"]);

/**
 * Where a region goes. Runs generated since placement existed carry it;
 * older ones get a best guess from the region's name and components.
 */
export function resolvePlacement(region: LayoutRegion, componentNames: readonly string[]): RegionPlacement {
  if (region.placement) return region.placement;
  const name = region.name.toLowerCase();
  const comps = componentNames.map(normalizeName);
  const all = (set: Set<string>) => comps.length > 0 && comps.every((c) => set.has(c));
  if (/feedback|confirm|notif|toast|dialog|modal/.test(name) && comps.some((c) => OVERLAY.has(c))) return "overlay";
  if (all(OVERLAY)) return "overlay";
  if (comps.includes("sidebarnav")) return "side-start";
  if (/open item|focus/.test(name)) return "main";
  if (/detail|drawer|side|preview|inspector/.test(name) || comps.includes("drawer")) return "side-end";
  if (/search|filter|attention|progress|navigation/.test(name) || all(TOP)) return "top";
  if (/bulk|action/.test(name) || all(ACTIONS)) return "top";
  return "main";
}
