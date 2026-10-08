import type { LucideIcon } from "lucide-react";
import {
  Bell,
  ChevronsRight,
  Compass,
  Filter,
  FormInput,
  LayoutPanelLeft,
  ListChecks,
  MousePointerClick,
  PanelRight,
  Search,
  ShieldAlert,
  Table2,
} from "lucide-react";
import type { DecisionType } from "@/lib/schemas";

/** One icon per decision type, so a list of decisions can be scanned without reading labels. */
export const DECISION_ICONS: Record<DecisionType, LucideIcon> = {
  layout: LayoutPanelLeft,
  navigation: Compass,
  dataPresentation: Table2,
  detailView: PanelRight,
  selection: MousePointerClick,
  search: Search,
  filtering: Filter,
  bulkActions: ListChecks,
  pagination: ChevronsRight,
  actionConfirmation: ShieldAlert,
  statusFeedback: Bell,
  formStructure: FormInput,
};
