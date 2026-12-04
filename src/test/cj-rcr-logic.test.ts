import { describe, expect, it } from "vitest";
import { computeStatutoryDiff, validateComparisonInput } from "@/lib/diff-utils";

describe("CJ-RCR statutory diff and comparison validation", () => {
  it("detects percentage and timeline divergences between Central and State statutes", () => {
    const central =
      "Aggregators shall contribute 1% to 2% of annual turnover capped at 5% of worker payouts, filed within 30 days of fiscal year close.";
    const state =
      "Aggregators shall pay a welfare fee of 2% per transaction within 5 days of calendar month end, notwithstanding any other regulation.";

    const diff = computeStatutoryDiff(central, state);

    expect(diff.numericDivergences.length).toBeGreaterThanOrEqual(2);
    expect(diff.numericDivergences.some((d) => d.label.includes("Percentage"))).toBe(true);
    expect(diff.numericDivergences.some((d) => d.label.includes("Timelines"))).toBe(true);
    expect(diff.triggerTermsB.some((t) => /notwithstanding/i.test(t))).toBe(true);
  });

  it("rejects empty or underspecified provisions before calling AI analysis", () => {
    expect(
      validateComparisonInput({
        sourceATitle: "Ab",
        sourceAText: "Short clause",
        sourceBTitle: "State Act",
        sourceBText: "This provision has enough text to pass the minimum character check cleanly.",
      }),
    ).toMatch(/Provision A/i);

    expect(
      validateComparisonInput({
        sourceATitle: "Central DPDP Act Section 16",
        sourceAText:
          "The Central Government may restrict transfer of personal data outside India by notification.",
        sourceBTitle: "State Health Order Clause 4",
        sourceBText:
          "All digital health records shall be mirrored strictly within the State and no transfer is permitted.",
      }),
    ).toBeNull();
  });
});