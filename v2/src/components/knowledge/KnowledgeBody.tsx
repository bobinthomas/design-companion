/**
 * Renders a knowledge entry's DSL body ("WHEN  …", "REQUIRE  …", "- item")
 * as labelled rows instead of a monospace dump. Unknown lines stay as text.
 */

const KEYWORD_STYLES: Record<string, string> = {
  WHEN: "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300",
  "FITS WHEN": "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300",
  OR: "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300",
  AND: "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300",
  REQUIRE: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
  NEEDS: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
  TRUE: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
  PROVIDES: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
  AVOID: "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300",
  FALSE: "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300",
  PREFER: "bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300",
  RECOMMEND: "bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300",
  RECOMMENDATION: "bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300",
  ISSUE: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
};
const DEFAULT_STYLE = "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400";

/** The rule's effect (REQUIRE / AVOID / PREFER / RECOMMEND), for a tag on the collapsed entry. */
export function effectOf(body: string): { keyword: string; style: string } | null {
  const m = body.match(/^(REQUIRE|AVOID|PREFER|RECOMMEND)\b/m);
  return m ? { keyword: m[1], style: KEYWORD_STYLES[m[1]] } : null;
}

type Block =
  | { kind: "row"; keyword: string; value: string }
  | { kind: "heading"; text: string }
  | { kind: "item"; text: string }
  | { kind: "text"; text: string };

function parse(body: string): Block[] {
  return body.split("\n").flatMap((raw): Block[] => {
    const line = raw.trimEnd();
    if (!line.trim()) return [];
    // "RULE id [..]" / "PATTERN id [..]" headers repeat the entry's title and id.
    if (/^(RULE|PATTERN) \S+/.test(line)) return [];
    const row = line.match(/^([A-Z][A-Z ]*?[A-Z])\s{2,}(.+)$/) ?? line.match(/^(OR|AND|WHEN|AVOID|REQUIRE|PREFER)\s+(.+)$/);
    if (row) return [{ kind: "row", keyword: row[1], value: row[2] }];
    if (/^[A-Z][A-Z ]+$/.test(line)) return [{ kind: "heading", text: line }];
    if (line.startsWith("- ")) return [{ kind: "item", text: line.slice(2) }];
    return [{ kind: "text", text: line }];
  });
}

export function KnowledgeBody({ body }: { body: string }) {
  return (
    <div className="flex flex-col gap-1.5 text-sm">
      {parse(body).map((b, i) => {
        switch (b.kind) {
          case "row":
            return (
              <div key={i} className="grid grid-cols-[6.5rem_1fr] items-start gap-3">
                <span className={`justify-self-start rounded px-1.5 py-0.5 text-[11px] font-semibold tracking-wide ${KEYWORD_STYLES[b.keyword] ?? DEFAULT_STYLE}`}>
                  {b.keyword}
                </span>
                <span className="text-zinc-700 dark:text-zinc-300">{b.value}</span>
              </div>
            );
          case "heading":
            return (
              <p key={i} className="mt-2 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                {b.text.toLowerCase()}
              </p>
            );
          case "item":
            return (
              <p key={i} className="flex gap-2 pl-1 text-zinc-700 dark:text-zinc-300">
                <span aria-hidden className="text-zinc-400">
                  •
                </span>
                {b.text}
              </p>
            );
          default:
            return (
              <p key={i} className="text-zinc-700 dark:text-zinc-300">
                {b.text}
              </p>
            );
        }
      })}
    </div>
  );
}
