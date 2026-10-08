import type { LucideIcon } from "lucide-react";
import { BookOpen, ClipboardCheck, Layers, MessageSquareText, Microscope, Type } from "lucide-react";

export const V1_URL = "https://design-companion.bobinthomas.workers.dev";

export interface NavItem {
  href: string;
  label: string;
  /** A few words; the card on Home shows nothing else. */
  description: string;
  icon: LucideIcon;
  /** "flow" is the main analyze → evaluate → copy journey; "tools" support it. */
  group: "flow" | "tools";
}

/** Primary V2 surfaces, in user-journey order (§46). */
export const NAV_ITEMS: NavItem[] = [
  { href: "/analyze", label: "UX Analyze", description: "Problem → decisions → layouts", icon: Microscope, group: "flow" },
  { href: "/evaluate", label: "UX Evaluate", description: "Score a UI against UX rules", icon: ClipboardCheck, group: "flow" },
  { href: "/copy", label: "UI Copy", description: "Microcopy for each component", icon: Type, group: "flow" },
  { href: "/feedback", label: "Feedback Summary", description: "Research notes → UX issues", icon: MessageSquareText, group: "tools" },
  { href: "/design-system", label: "Design System", description: "Import it, see what it covers", icon: Layers, group: "tools" },
  { href: "/knowledge", label: "Knowledge", description: "Rules, patterns, components", icon: BookOpen, group: "tools" },
];
