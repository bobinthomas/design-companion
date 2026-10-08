import type { CopyRun, CopySlot, UXState } from "@/lib/schemas";

/**
 * Sample content for layout previews, derived from the UX state so a preview
 * of an expense dashboard shows expense reports, amounts and Approve/Reject,
 * not lorem ipsum. Deterministic: the same state always gives the same rows,
 * so previews don't shuffle between renders or screenshots.
 */

export type ColumnKind = "person" | "money" | "date" | "status" | "flag" | "category" | "count" | "id" | "text";

export interface SampleColumn {
  key: string;
  label: string;
  kind: ColumnKind;
}

export type Tone = "neutral" | "info" | "success" | "warning" | "danger";

export interface SampleAction {
  name: string;
  label: string;
  tone: "primary" | "secondary" | "danger";
}

const PEOPLE = ["Priya Shah", "Marcus Lee", "Elena García", "Tom Becker", "Aisha Khan", "Jonas Weber", "Sofia Rossi", "Daniel Kim", "Grace Okafor", "Leo Martin"];
const STATUSES = ["Pending", "Flagged", "Pending", "Approved", "Pending", "Rejected", "In review", "Pending", "Approved", "Flagged"];
const FLAGS = ["Over limit", "", "Missing receipt", "", "", "Duplicate?", "", "", "Weekend", ""];
const CATEGORIES = ["Travel", "Meals", "Software", "Office", "Training", "Travel", "Meals", "Lodging", "Software", "Travel"];
const MONEY = [1240, 86.4, 412.75, 39.99, 2310, 158.2, 74, 980.5, 23.1, 645];
const SMALL_MONEY = [8.99, 7.49, 10.99, 6.99, 9.49, 11.49, 7.99, 8.49, 12.99, 6.49];
const COUNTS = [3, 4, 5, 3, 2, 4, 5, 3, 4, 3];
const PEOPLE_COUNTS = [2, 2, 4, 4, 6, 2, 4, 2, 2, 4];
const DAYS = [2, 2, 1, 1, 30, 29, 29, 28, 27, 27];
const MONTHS = ["Sep", "Oct"];

const lower = (s: string) => s.toLowerCase();
export const titleCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function kindOf(attribute: string): ColumnKind {
  const a = lower(attribute);
  if (/flag|warning|issue|risk|violation/.test(a)) return "flag";
  if (/status|state|stage/.test(a)) return "status";
  if (/amount|price|cost|total|fee|budget|salary|revenue|spend/.test(a)) return "money";
  if (/date|time|submitted|created|updated|due|when/.test(a)) return "date";
  if (/employee|user|name|customer|owner|author|assignee|manager|requester|person/.test(a)) return "person";
  if (/category|type|kind|department|group|team|region/.test(a)) return "category";
  if (/count|number of|qty|quantity|per week|servings|seats|items|meals/.test(a)) return "count";
  if (/\bid\b|reference|\bref\b|code|#/.test(a)) return "id";
  return "text";
}

export function columnsFor(state: UXState, max = 6): SampleColumn[] {
  return state.data.attributes.slice(0, max).map((a) => ({ key: a, label: titleCase(a), kind: kindOf(a) }));
}

/** "expense report" → "EXP" */
function prefixOf(entity: string): string {
  const letters = entity.replace(/[^a-z]/gi, "").toUpperCase();
  return (letters.slice(0, 3) || "ITM").padEnd(3, "X");
}

export function entityTitle(state: UXState): string {
  return titleCase(state.data.entity || "item");
}

export function plural(word: string): string {
  if (/[^aeiou]y$/i.test(word)) return word.slice(0, -1) + "ies";
  if (/(s|x|ch|sh)$/i.test(word)) return word + "es";
  return word + "s";
}

/** A short name for row i: "EXP-1042", or a plan name for plans. */
export function itemName(state: UXState, i: number): string {
  if (/plan|tier|package/i.test(state.data.entity)) return ["Classic", "Family", "Veggie", "Premium", "Starter"][i % 5];
  return `${prefixOf(state.data.entity)}-${1042 + i * 7}`;
}

function money(value: number): string {
  return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function cellValue(column: SampleColumn, i: number): string {
  const k = i % 10;
  switch (column.kind) {
    case "person":
      return PEOPLE[k];
    case "money":
      return money(/per|unit|each/i.test(column.key) ? SMALL_MONEY[k] : MONEY[k]);
    case "date":
      return `${DAYS[k] > 20 ? MONTHS[0] : MONTHS[1]} ${DAYS[k]}`;
    case "status":
      return STATUSES[k];
    case "flag":
      return FLAGS[k];
    case "category":
      return CATEGORIES[k];
    case "count":
      // People-like counts (servings, seats) get their own sequence, so two count columns don't mirror each other.
      return String((/serving|people|person|seat|guest/i.test(column.key) ? PEOPLE_COUNTS : COUNTS)[k]);
    case "id":
      return `#${4810 + i * 3}`;
    default:
      return `${titleCase(column.key)} ${String.fromCharCode(65 + k)}`;
  }
}

export function sampleRows(columns: SampleColumn[], count: number): Record<string, string>[] {
  return Array.from({ length: count }, (_, i) => Object.fromEntries(columns.map((c) => [c.key, cellValue(c, i)])));
}

export function statusTone(value: string): Tone {
  const v = lower(value);
  if (/approved|paid|active|done|complete|success/.test(v)) return "success";
  if (/flag|over|missing|duplicate|overdue|risk/.test(v)) return "warning";
  if (/reject|fail|error|blocked|cancel/.test(v)) return "danger";
  if (/review|progress/.test(v)) return "info";
  return "neutral";
}

const DANGER = /reject|delete|remove|cancel|archive|revoke|decline|deny/i;

function slotText(copy: CopyRun | undefined, match: (slot: CopySlot) => boolean): string | undefined {
  const slot = copy?.slots.find(match);
  return slot ? copy?.copy[slot.id]?.text : undefined;
}

/** Copy for one action ("Reject") or the screen, from the latest UI Copy run when there is one. */
export function copyFor(copy: CopyRun | undefined, target: string | "screen", kind: CopySlot["kind"]): string | undefined {
  if (!copy) return undefined;
  const t = copy.targets.find((x) => (target === "screen" ? x.kind === "screen" : x.kind === "action" && lower(x.name) === lower(target)));
  // Copy is written as templates ("Reject {count} expense reports?"); previews show 3 selected.
  return t ? slotText(copy, (s) => s.target === t.id && s.kind === kind)?.replace(/\{count\}/g, "3") : undefined;
}

/** The state's actions as buttons: the first non-destructive one is primary, destructive ones are danger. */
export function sampleActions(state: UXState, copy?: CopyRun): SampleAction[] {
  let primaryTaken = false;
  return state.actions.map((a) => {
    const target = copy?.targets.find((t) => t.kind === "action" && lower(t.name) === lower(a.name));
    const danger = target?.risk?.destructive ?? DANGER.test(a.name);
    const tone = danger ? "danger" : primaryTaken ? "secondary" : "primary";
    if (tone === "primary") primaryTaken = true;
    return { name: a.name, label: copyFor(copy, a.name, "button") ?? a.name, tone };
  });
}

export interface SampleField {
  label: string;
  placeholder: string;
  wide?: boolean;
}

/** Form fields that fit the problem's tasks and actions, e.g. email and card for a sign-up that takes payment. */
export function sampleFields(state: UXState): SampleField[] {
  const text = lower([state.summary, state.goal.primary, ...state.tasks.map((t) => t.name), ...state.actions.map((a) => a.name)].join(" "));
  const fields: SampleField[] = [];
  if (/sign up|signup|account|register/.test(text)) fields.push({ label: "Email", placeholder: "you@example.com" }, { label: "Password", placeholder: "••••••••" });
  if (/deliver|address|ship/.test(text)) fields.push({ label: "Delivery address", placeholder: "12 Market Street", wide: true }, { label: "Postcode", placeholder: "N1 7GU" });
  if (/pay|card|subscribe|checkout|billing/.test(text)) fields.push({ label: "Card number", placeholder: "4242 4242 4242 4242", wide: true });
  if (/promo|discount|coupon/.test(text)) fields.push({ label: "Promo code", placeholder: "FRESH20" });
  if (fields.length === 0) {
    for (const c of columnsFor(state, 4)) fields.push({ label: c.label, placeholder: cellValue(c, 0) || c.label });
  }
  return fields;
}

/** Up to four step names from the tasks: "Choose a plan by comparing plans" → "Choose a plan". */
export function sampleSteps(state: UXState): string[] {
  return state.tasks.slice(0, 4).map((t) => {
    const short = t.name.split(/\s+(?:by|and|with|for|from)\s+/i)[0];
    return short.split(/\s+/).slice(0, 4).join(" ");
  });
}

/** A one-line, specific description of item i for lists: "3 meals · 2 servings · $8.99". */
export function itemSummary(columns: SampleColumn[], i: number): string {
  return columns
    .slice(0, 3)
    .map((c) => {
      const v = cellValue(c, i);
      return c.kind === "count" ? `${v} ${c.key.replace(/^(number of )/i, "")}` : v;
    })
    .filter(Boolean)
    .join(" · ");
}

/** Rows a "needs attention" preset keeps: anything flagged or carrying a policy flag. */
export function needsAttention(columns: SampleColumn[], i: number): boolean {
  return columns.some((c) => (c.kind === "flag" && cellValue(c, i) !== "") || (c.kind === "status" && cellValue(c, i) === "Flagged"));
}

const LINE_ITEMS: Record<string, string[]> = {
  Travel: ["Flight", "Hotel, 2 nights", "Taxi"],
  Lodging: ["Hotel, 3 nights", "City tax", "Breakfast"],
  Meals: ["Client dinner", "Drinks", "Service"],
  Software: ["Annual licence", "Extra seats", "VAT"],
  Office: ["Monitor arm", "Cables", "Delivery"],
  Training: ["Course fee", "Materials", "Exam"],
};

/** Three line items for row i whose amounts add up to its total. */
export function lineItems(columns: SampleColumn[], i: number): { label: string; amount: string }[] {
  const amount = columns.find((c) => c.kind === "money");
  if (!amount) return [];
  const total = Number(cellValue(amount, i).replace(/[$,]/g, ""));
  const category = columns.find((c) => c.kind === "category");
  const labels = LINE_ITEMS[category ? cellValue(category, i) : ""] ?? ["Item 1", "Item 2", "Item 3"];
  const first = Math.round(total * 68) / 100;
  const second = Math.round(total * 29) / 100;
  const parts = [first, second, Math.round((total - first - second) * 100) / 100];
  return labels.map((label, k) => ({ label, amount: `$${parts[k].toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` }));
}
