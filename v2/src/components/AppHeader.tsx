"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Compass, Settings } from "lucide-react";
import { SETTINGS_CHANGED_EVENT, loadSettings } from "@/lib/ai/clientSettings";
import { PROVIDER_LABELS, type Provider } from "@/lib/ai/providers";
import { NAV_ITEMS, V1_URL } from "@/lib/nav";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [activeProvider, setActiveProvider] = useState<Provider | null>(null);

  useEffect(() => {
    const refresh = () => setActiveProvider(loadSettings()?.provider ?? null);
    refresh();
    window.addEventListener(SETTINGS_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(SETTINGS_CHANGED_EVENT, refresh);
  }, [pathname]);

  const flow = NAV_ITEMS.filter((i) => i.group === "flow");
  const tools = NAV_ITEMS.filter((i) => i.group === "tools");
  const currentItem = NAV_ITEMS.find((i) => pathname === i.href || pathname.startsWith(`${i.href}/`));
  const currentLabel =
    pathname === "/" ? "Overview" : pathname.startsWith("/settings") ? "Settings" : currentItem?.label ?? "Workspace";

  const renderLink = (item: (typeof NAV_ITEMS)[number]) => {
    const Icon = item.icon;
    const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
          active
            ? "bg-blue-50 font-medium text-blue-600"
            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
        }`}
      >
        <Icon aria-hidden className={`h-4 w-4 shrink-0 ${active ? "text-blue-600" : "text-slate-400"}`} />
        <span className="truncate">{item.label}</span>
      </Link>
    );
  };

  return (
    <div className="flex min-h-screen flex-1 flex-col md:flex-row">
      {/* Desktop left sidebar */}
      <aside className="hidden w-56 shrink-0 flex-col border-r border-slate-200/80 bg-white md:sticky md:top-0 md:flex md:h-screen">
        <div className="flex h-14 items-center gap-2 border-b border-slate-100 px-4">
          <Link href="/" className="flex items-center gap-2 text-sm font-semibold tracking-tight text-slate-900">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Compass aria-hidden className="h-4 w-4" />
            </span>
            <span>Design Companion</span>
          </Link>
        </div>

        <nav aria-label="Primary" className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4">
          <div className="flex flex-col gap-1">
            <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Main flow</p>
            {flow.map(renderLink)}
          </div>
          <div className="flex flex-col gap-1">
            <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Tools</p>
            {tools.map(renderLink)}
          </div>
        </nav>

        <div className="flex flex-col gap-1 border-t border-slate-100 p-3 text-sm">
          <Link
            href="/settings"
            aria-current={pathname.startsWith("/settings") ? "page" : undefined}
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 transition-colors ${
              pathname.startsWith("/settings")
                ? "bg-blue-50 font-medium text-blue-600"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <Settings aria-hidden className="h-4 w-4 shrink-0 text-slate-400" />
            <span>Settings</span>
          </Link>
          <a
            href={V1_URL}
            className="flex items-center justify-between rounded-lg px-3 py-2 text-xs text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-800"
          >
            <span>Open V1</span>
            <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
          </a>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs">
          <div className="flex h-14 items-center justify-between gap-4 px-4 sm:px-8">
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-2 text-sm font-semibold text-slate-900 md:hidden">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-600 text-white">
                  <Compass aria-hidden className="h-3.5 w-3.5" />
                </span>
                <span>Design Companion</span>
              </Link>
              <span className="hidden text-sm font-medium text-slate-500 md:inline">{currentLabel}</span>
            </div>

            <div className="flex items-center gap-2.5 text-xs">
              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-slate-500">
                V2
              </span>
              <Link
                href="/settings"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50/70 px-3 py-1 font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100"
              >
                <span className={`h-1.5 w-1.5 rounded-full ${activeProvider ? "bg-emerald-500" : "bg-slate-400"}`} />
                {activeProvider ? `Live · ${PROVIDER_LABELS[activeProvider]}` : "Demo mode"}
              </Link>
            </div>
          </div>

          {/* Mobile horizontal nav */}
          <nav className="flex items-center gap-1 overflow-x-auto border-t border-slate-100 px-4 py-2 text-xs md:hidden">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`shrink-0 rounded-md px-2.5 py-1 transition-colors ${
                    active ? "bg-blue-50 font-medium text-blue-600" : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>

        <div className="flex flex-1 flex-col">{children}</div>
      </div>
    </div>
  );
}

export const AppHeader = AppShell;
