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
        className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors ${
          active
            ? "bg-[#e6f0eb] font-medium text-[#174e3f]"
            : "text-[#4a5b54] hover:bg-[#f4f7f5] hover:text-[#14221d]"
        }`}
      >
        <Icon aria-hidden className={`h-4 w-4 shrink-0 ${active ? "text-[#174e3f]" : "text-[#6f7f78]"}`} />
        <span className="truncate">{item.label}</span>
      </Link>
    );
  };

  return (
    <div className="flex min-h-screen flex-1 flex-col md:flex-row">
      {/* Desktop left sidebar */}
      <aside className="hidden w-56 shrink-0 flex-col border-r border-[#d6e3dc] bg-white md:sticky md:top-0 md:flex md:h-screen">
        <div className="flex h-14 items-center gap-2 border-b border-[#eaece8] px-4">
          <Link href="/" className="flex items-center gap-2 text-sm font-semibold tracking-tight text-[#14221d]">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#174e3f] text-white">
              <Compass aria-hidden className="h-4 w-4" />
            </span>
            <span>Design Companion</span>
          </Link>
        </div>

        <nav aria-label="Primary" className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4">
          <div className="flex flex-col gap-1">
            <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#6f7f78]">Main flow</p>
            {flow.map(renderLink)}
          </div>
          <div className="flex flex-col gap-1">
            <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#6f7f78]">Tools</p>
            {tools.map(renderLink)}
          </div>
        </nav>

        <div className="flex flex-col gap-1 border-t border-[#eaece8] p-3 text-sm">
          <Link
            href="/settings"
            aria-current={pathname.startsWith("/settings") ? "page" : undefined}
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2 transition-colors ${
              pathname.startsWith("/settings")
                ? "bg-[#e6f0eb] font-medium text-[#174e3f]"
                : "text-[#4a5b54] hover:bg-[#f4f7f5] hover:text-[#14221d]"
            }`}
          >
            <Settings aria-hidden className="h-4 w-4 shrink-0 text-[#6f7f78]" />
            <span>Settings</span>
          </Link>
          <a
            href={V1_URL}
            className="flex items-center justify-between rounded-xl px-3 py-2 text-xs text-[#5f7069] transition-colors hover:bg-[#f4f7f5] hover:text-[#14221d]"
          >
            <span>Open V1</span>
            <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
          </a>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 border-b border-[#d6e3dc] bg-white/95 backdrop-blur-xs">
          <div className="flex h-14 items-center justify-between gap-4 px-4 sm:px-8">
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-2 text-sm font-semibold text-[#14221d] md:hidden">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#174e3f] text-white">
                  <Compass aria-hidden className="h-3.5 w-3.5" />
                </span>
                <span>Design Companion</span>
              </Link>
              <span className="hidden text-sm font-medium text-[#4a5b54] md:inline">{currentLabel}</span>
            </div>

            <div className="flex items-center gap-2.5 text-xs">
              <span className="rounded-full bg-[#f3f3ef] px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#5f7069]">
                V2
              </span>
              <Link
                href="/settings"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#d0ddd6] bg-[#f4f7f5] px-3 py-1 font-medium text-[#14221d] transition-colors hover:border-[#b5c9be] hover:bg-[#e6f0eb]"
              >
                <span className={`h-1.5 w-1.5 rounded-full ${activeProvider ? "bg-[#174e3f]" : "bg-[#7a8982]"}`} />
                {activeProvider ? `Live · ${PROVIDER_LABELS[activeProvider]}` : "Demo mode"}
              </Link>
            </div>
          </div>

          {/* Mobile horizontal nav */}
          <nav className="flex items-center gap-1 overflow-x-auto border-t border-[#eaece8] px-4 py-2 text-xs md:hidden">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`shrink-0 rounded-full px-3 py-1 transition-colors ${
                    active ? "bg-[#e6f0eb] font-medium text-[#174e3f]" : "text-[#4a5b54] hover:bg-[#f4f7f5]"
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
