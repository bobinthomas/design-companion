"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SETTINGS_CHANGED_EVENT, loadSettings } from "@/lib/ai/clientSettings";
import { PROVIDER_LABELS, type Provider } from "@/lib/ai/providers";
import { NAV_ITEMS, V1_URL } from "@/lib/nav";

export function AppHeader() {
  const pathname = usePathname();
  const [activeProvider, setActiveProvider] = useState<Provider | null>(null);

  useEffect(() => {
    const refresh = () => setActiveProvider(loadSettings()?.provider ?? null);
    refresh();
    window.addEventListener(SETTINGS_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(SETTINGS_CHANGED_EVENT, refresh);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-10 border-b border-stone-200/90 bg-white/95 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/95">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50"
        >
          Design Companion
          <span className="rounded border border-stone-200 bg-stone-100 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            V2
          </span>
        </Link>

        <nav className="flex flex-wrap items-center gap-x-1 gap-y-1 text-sm">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "rounded-md bg-stone-100 px-2.5 py-1 font-medium text-zinc-950 dark:bg-zinc-800 dark:text-zinc-50"
                    : "rounded-md px-2.5 py-1 text-zinc-500 transition-colors hover:bg-stone-100/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-100"
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 text-xs">
          <a
            href={V1_URL}
            className="text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            V1
          </a>
          <Link
            href="/settings"
            className="inline-flex items-center gap-1.5 rounded-md border border-stone-200 bg-stone-50 px-2.5 py-1 font-medium text-zinc-700 transition-colors hover:border-stone-300 hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${activeProvider ? "bg-emerald-500" : "bg-zinc-400 dark:bg-zinc-500"}`}
            />
            {activeProvider ? `Live · ${PROVIDER_LABELS[activeProvider]}` : "Demo mode"}
          </Link>
        </div>
      </div>
    </header>
  );
}
