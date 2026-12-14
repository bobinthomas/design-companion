import Link from "next/link";
import { FlaskConical } from "lucide-react";
import { Disclosure } from "@/components/ui/Disclosure";

/** Small inline tag marking one section's output as demo data. Details live in the page's ModeBanner. */
export function DemoTag({ label = "Demo" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded border border-amber-300/80 bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-300">
      <FlaskConical aria-hidden className="h-3 w-3" />
      {label}
    </span>
  );
}

/**
 * The page's single notice about demo data and fallbacks. `areas` says, in a
 * few words each, what isn't real; `details` holds the provider notices.
 */
export function ModeBanner({ areas, details }: { areas: string[]; details: string[] }) {
  if (areas.length === 0) return null;
  return (
    <section
      aria-label="Demo mode"
      className="flex flex-col gap-2 rounded-lg border border-amber-200/90 bg-amber-50/80 px-4 py-3 text-sm text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2">
          <FlaskConical aria-hidden className="h-4 w-4 shrink-0" />
          <span>
            <strong className="font-semibold">Demo mode.</strong> {areas.join(" · ")}
          </span>
        </p>
        <Link href="/settings" className="font-medium underline underline-offset-2">
          Add keys in Settings
        </Link>
      </div>
      {details.length > 0 && (
        <Disclosure summary={<span className="text-amber-900 dark:text-amber-200">Why</span>} className="pl-6">
          <ul className="flex list-disc flex-col gap-1 pl-4 text-amber-900/80 dark:text-amber-200/80">
            {details.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </Disclosure>
      )}
    </section>
  );
}
