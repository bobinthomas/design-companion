import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LayoutPreview, availableViews, placeRegions } from "@/components/preview/LayoutPreview";
import { MockDecisionProvider } from "@/lib/decision-model/adapters/mock";
import { ANALYSIS_QUESTIONS } from "@/lib/knowledge";
import { uxStateSchema, type LayoutVariant, type PolicyOutcome, type UXState } from "@/lib/schemas";
import { expenseDashboardState } from "@/lib/ux/fixtures/expense-dashboard";
import { subscriptionSignupState } from "@/lib/ux/fixtures/subscription-signup";
import { composeDirections } from "@/lib/ux/layouts/compose";
import { runPolicy } from "@/lib/ux/pipeline";
import { columnsFor, kindOf, lineItems, sampleActions, sampleRows } from "@/lib/ux/preview/sample";

async function setup(raw: unknown) {
  const state = uxStateSchema.parse(raw);
  const results = await new MockDecisionProvider().evaluate(state, ANALYSIS_QUESTIONS);
  const outcome = runPolicy({ state, questions: ANALYSIS_QUESTIONS, results });
  return { state, outcome, draft: composeDirections(state, outcome) };
}

const expense = await setup(expenseDashboardState);
const signup = await setup(subscriptionSignupState);

const names = (o: PolicyOutcome) => new Map(o.components.map((c) => [c.component, c.name]));
const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

function render(state: UXState, outcome: PolicyOutcome, variant: LayoutVariant, extra: Record<string, unknown> = {}) {
  return text(
    renderToStaticMarkup(
      createElement(LayoutPreview, { variant, state, componentName: names(outcome), gapLabel: (id: string) => id, ...extra })
    )
  );
}

describe("preview sample content", () => {
  it("reads column kinds from attribute names", () => {
    expect(columnsFor(expense.state).map((c) => c.kind)).toEqual(["person", "money", "category", "date", "status", "flag"]);
    expect(kindOf("price per serving")).toBe("money");
    expect(kindOf("meals per week")).toBe("count");
  });

  it("is deterministic, and line items add up to the row's amount", () => {
    const columns = columnsFor(expense.state);
    expect(sampleRows(columns, 5)).toEqual(sampleRows(columns, 5));
    const total = lineItems(columns, 0).reduce((sum, item) => sum + Number(item.amount.replace(/[$,]/g, "")), 0);
    expect(total).toBeCloseTo(Number(sampleRows(columns, 1)[0].amount.replace(/[$,]/g, "")), 2);
  });

  it("makes destructive actions danger buttons and the first other one primary", () => {
    expect(sampleActions(expense.state).map((a) => [a.name, a.tone])).toEqual([
      ["Approve", "primary"],
      ["Reject", "danger"],
      ["Export", "secondary"],
    ]);
  });
});

describe("layout preview", () => {
  it("draws the expense directions as real screens with the problem's own content", () => {
    const [taskFirst, exceptionFirst, focusFirst] = expense.draft.variants;
    const html = render(expense.state, expense.outcome, taskFirst);
    expect(html).toContain("Expense Management");
    expect(html).toContain("Priya Shah"); // a table row
    expect(html).toContain("3 selected"); // bulk action bar
    expect(html).toContain("Approve"); // item actions
    expect(html).toContain("Line items"); // the detail panel

    expect(render(expense.state, expense.outcome, exceptionFirst)).toContain("Needs attention");
    // Focus first puts the open item in the main column, with prev/next.
    expect(placeRegions(focusFirst, names(expense.outcome)).find((p) => p.role === "detail")?.placement).toBe("main");
    expect(render(expense.state, expense.outcome, focusFirst)).toContain("2 of 42");
  });

  it("offers every state the direction needs, and draws each", () => {
    const variant = expense.draft.variants[0];
    expect(availableViews(variant, names(expense.outcome))).toEqual(["populated", "empty", "loading", "error", "confirm"]);
    expect(render(expense.state, expense.outcome, variant, { view: "empty" })).toContain("No expense reports to review");
    expect(render(expense.state, expense.outcome, variant, { view: "error" })).toContain("Try again");
    expect(render(expense.state, expense.outcome, variant, { view: "confirm" })).toContain("Reject 3 expense reports?");
  });

  it("draws the sign-up wizard on a phone with steps, plans, fields and Continue", () => {
    const html = render(signup.state, signup.outcome, signup.draft.variants[0], { device: "phone" });
    expect(html).toContain("Step 1 of 3");
    expect(html).toContain("Classic"); // a plan option
    expect(html).toContain("Email");
    expect(html).toContain("Continue");
  });

  it("still renders runs saved before regions had a placement", () => {
    const legacy = { ...expense.draft.variants[2], regions: expense.draft.variants[2].regions.map(({ placement: _, ...r }) => r) };
    const placed = placeRegions(legacy, names(expense.outcome));
    expect(placed.find((p) => p.role === "detail")?.placement).toBe("main");
    expect(placed.find((p) => p.role === "table")?.placement).toBe("side-start");
    expect(() => render(expense.state, expense.outcome, legacy)).not.toThrow();
  });
});
