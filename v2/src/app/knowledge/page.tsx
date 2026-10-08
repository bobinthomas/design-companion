import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { KnowledgeBrowser } from "@/components/knowledge/KnowledgeBrowser";
import { PageHeader } from "@/components/ui/PageHeader";
import { knowledgeSections } from "@/lib/knowledge/browse";
import { extraKnowledgeSections } from "@/lib/knowledge/extra-sections";

export const metadata: Metadata = { title: "Knowledge · Design Companion V2" };

/**
 * Every rule, pattern, question and capability every decision is built
 * from — the same knowledge the pipeline runs on, rendered at build time.
 */
export default function KnowledgePage() {
  const sections = knowledgeSections(extraKnowledgeSections());
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-10 sm:px-6">
      <PageHeader icon={BookOpen} title="Knowledge" description="The versioned rules, patterns and questions every result is built from." />
      <KnowledgeBrowser sections={sections} />
    </main>
  );
}
