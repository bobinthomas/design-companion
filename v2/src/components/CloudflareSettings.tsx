"use client";

import { useEffect, useState } from "react";
import { Scale } from "lucide-react";
import {
  clearCloudflareSettings,
  loadCloudflareSettings,
  saveCloudflareSettings,
} from "@/lib/ai/clientSettings";
import { card, inputClass, primaryButton, secondaryButton, sectionTitle } from "@/lib/client/format";

interface QuotaResponse {
  available: boolean;
  limit?: number;
  remaining?: number;
}

const monoInputClass = `${inputClass} font-mono`;

export function CloudflareSettings() {
  const [accountId, setAccountId] = useState("");
  const [apiToken, setApiToken] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [saved, setSaved] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [quota, setQuota] = useState<QuotaResponse | null>(null);

  useEffect(() => {
    const existing = loadCloudflareSettings();
    if (existing) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrating from localStorage after mount, not derived render state
      setAccountId(existing.accountId);
      setApiToken(existing.apiToken);
      setSaved(true);
    }
    fetch("/api/decision-model/quota")
      .then((res) => (res.ok ? (res.json() as Promise<QuotaResponse>) : null))
      .then(setQuota)
      .catch(() => setQuota(null));
  }, []);

  function handleSave() {
    if (!accountId.trim() || !apiToken.trim()) return;
    saveCloudflareSettings({ accountId: accountId.trim(), apiToken: apiToken.trim() });
    setSaved(true);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  }

  function handleClear() {
    clearCloudflareSettings();
    setAccountId("");
    setApiToken("");
    setSaved(false);
  }

  const status = saved
    ? "Your account · no limit"
    : quota?.available
      ? `Shared · ${quota.remaining} of ${quota.limit} left today`
      : "Not set";

  return (
    <section className={`${card} flex flex-col gap-5`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-stone-200 bg-stone-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
            <Scale aria-hidden className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-medium text-zinc-900 dark:text-zinc-50">Decision model (Jev)</h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Answers the UX questions, on Cloudflare Workers AI.</p>
          </div>
        </div>
        <span className={saved || quota?.available ? "inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300" : "inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"}>
          <span className={`h-1.5 w-1.5 rounded-full ${saved || quota?.available ? "bg-emerald-500" : "bg-zinc-400"}`} />
          {status}
        </span>
      </div>

      <label className="flex flex-col gap-2">
        <span className={sectionTitle}>
          Cloudflare account ID
        </span>
        <input
          type="text"
          value={accountId}
          onChange={(e) => setAccountId(e.target.value)}
          placeholder="32-character account ID"
          autoComplete="off"
          spellCheck={false}
          className={monoInputClass}
        />
      </label>

      <label className="flex flex-col gap-2">
        <span className={sectionTitle}>
          API token <span className="normal-case tracking-normal text-zinc-400">(Workers AI read permission)</span>
        </span>
        <div className="flex items-center gap-2">
          <input
            type={showToken ? "text" : "password"}
            value={apiToken}
            onChange={(e) => setApiToken(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            className={monoInputClass}
          />
          <button
            type="button"
            onClick={() => setShowToken((v) => !v)}
            className={`${secondaryButton} shrink-0 py-2 text-xs`}
          >
            {showToken ? "Hide" : "Show"}
          </button>
        </div>
        <a
          href="https://dash.cloudflare.com/profile/api-tokens"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-blue-700 underline decoration-blue-200 underline-offset-2 hover:decoration-blue-400 dark:text-blue-400 dark:decoration-blue-800"
        >
          Create a Cloudflare API token →
        </a>
      </label>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={!accountId.trim() || !apiToken.trim()}
          className={primaryButton}
        >
          {justSaved ? "Saved" : "Save"}
        </button>
        {saved ? (
          <button
            type="button"
            onClick={handleClear}
            className="text-sm text-zinc-500 underline decoration-zinc-300 underline-offset-2 hover:text-zinc-700 dark:text-zinc-400 dark:decoration-zinc-700 dark:hover:text-zinc-200"
          >
            Remove saved account
          </button>
        ) : null}
      </div>
    </section>
  );
}
