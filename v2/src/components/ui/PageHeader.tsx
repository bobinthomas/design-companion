import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

/** Page title with an icon and one line of description. Longer explanations belong in the README, not the page. */
export function PageHeader({
  title,
  description,
  icon: _Icon,
  actions,
}: {
  title: string;
  description?: string;
  icon?: LucideIcon;
  actions?: ReactNode;
}) {
  void _Icon;
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-200/80 pb-5 dark:border-zinc-800/80">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">{title}</h1>
        {description && <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
