"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BriefForm } from "@/components/analyze/BriefForm";
import { setPendingBrief } from "@/lib/session/storage";

/** The brief form on Home: hands the brief to UX Analyze, which starts the analysis. */
export function StartAnalysis() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <BriefForm
      busy={busy}
      submitLabel="Start analysis"
      onSubmit={(brief) => {
        setBusy(true);
        setPendingBrief(brief);
        router.push("/analyze");
      }}
    />
  );
}
