"use client";

import { useEffect, useState } from "react";
import {
  PROVIDERS,
  PROVIDER_CONSOLE_URLS,
  PROVIDER_DEFAULT_MODELS,
  PROVIDER_KEY_PLACEHOLDERS,
  PROVIDER_LABELS,
  type Provider,
} from "@/lib/ai/providers";
import { clearSettings, loadSettings, saveSettings } from "@/lib/ai/clientSettings";
import { Cpu, Lock, Settings } from "lucide-react";
import { CloudflareSettings } from "@/components/CloudflareSettings";
import { PageHeader } from "@/components/ui/PageHeader";
import { card, inputClass, primaryButton, secondaryButton, sectionTitle } from "@/lib/client/format";

export default function SettingsPage() {
  const [provider, setProvider] = useState<Provider>("anthropic");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [savedProvider, setSavedProvider] = useState<Provider | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    const existing = loadSettings();
    if (existing) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrating from localStorage after mount, not derived render state
      setProvider(existing.provider);
      setApiKey(existing.apiKey);
      setModel(existing.model ?? "");
      setSavedProvider(existing.provider);
    }
  }, []);

  function handleSave() {
    if (!apiKey.trim()) return;
    saveSettings({ provider, apiKey: apiKey.trim(), model: model.trim() || undefined });
    setSavedProvider(provider);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  }

  function handleClear() {
    clearSettings();
    setApiKey("");
    setModel("");
    setSavedProvider(null);
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-6 py-10">
      <PageHeader icon={Settings} title="Settings" description="Without keys everything still runs, with demo data for the AI steps." />

      <section className={`${card} flex flex-col gap-5`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-md border border-stone-200 bg-stone-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
              <Cpu aria-hidden className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-medium text-zinc-900 dark:text-zinc-50">Language model</h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">Reads your brief, drafts layouts and writes copy.</p>
            </div>
          </div>
          <span className={savedProvider ? "inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300" : "inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"}>
            <span className={`h-1.5 w-1.5 rounded-full ${savedProvider ? "bg-emerald-500" : "bg-zinc-400"}`} />
            {savedProvider ? `Connected · ${PROVIDER_LABELS[savedProvider]}` : "Not set"}
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <span className={sectionTitle}>
            Provider
          </span>
          <div className="flex flex-wrap gap-2">
            {PROVIDERS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setProvider(p)}
                className={`rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
                  provider === p
                    ? "border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-500/15 dark:text-blue-300"
                    : "border-stone-200 text-zinc-600 hover:border-stone-300 dark:border-zinc-700 dark:text-zinc-400"
                }`}
              >
                {PROVIDER_LABELS[p]}
              </button>
            ))}
          </div>
          <a
            href={PROVIDER_CONSOLE_URLS[provider]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-blue-700 underline decoration-blue-200 underline-offset-2 hover:decoration-blue-400 dark:text-blue-400 dark:decoration-blue-800"
          >
            Get an API key from {PROVIDER_LABELS[provider]} →
          </a>
        </div>

        <label className="flex flex-col gap-2">
          <span className={sectionTitle}>
            API key
          </span>
          <div className="flex items-center gap-2">
            <input
              type={showKey ? "text" : "password"}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={PROVIDER_KEY_PLACEHOLDERS[provider]}
              autoComplete="off"
              spellCheck={false}
              className={`${inputClass} font-mono`}
            />
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              className={`${secondaryButton} shrink-0 py-2 text-xs`}
            >
              {showKey ? "Hide" : "Show"}
            </button>
          </div>
        </label>

        <label className="flex flex-col gap-2">
          <span className={sectionTitle}>
            Model <span className="normal-case tracking-normal text-zinc-400">(optional override)</span>
          </span>
          <input
            type="text"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder={PROVIDER_DEFAULT_MODELS[provider]}
            spellCheck={false}
            className={`${inputClass} font-mono`}
          />
          <span className="text-xs text-zinc-500 dark:text-zinc-400">Blank uses {PROVIDER_DEFAULT_MODELS[provider]}.</span>
        </label>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSave}
            disabled={!apiKey.trim()}
            className={primaryButton}
          >
            {justSaved ? "Saved" : "Save"}
          </button>
          {savedProvider ? (
            <button
              type="button"
              onClick={handleClear}
              className="text-sm text-zinc-500 underline decoration-zinc-300 underline-offset-2 hover:text-zinc-700 dark:text-zinc-400 dark:decoration-zinc-700 dark:hover:text-zinc-200"
            >
              Remove saved key
            </button>
          ) : null}
        </div>
      </section>

      <CloudflareSettings />

      <p className="flex items-start gap-2 text-xs text-zinc-500 dark:text-zinc-400">
        <Lock aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Keys stay in this browser. They&apos;re sent only with the requests that need them, never stored or logged on the server.
      </p>
    </main>
  );
}
