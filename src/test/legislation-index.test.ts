import { describe, expect, it } from "vitest";
import records from "../../db/gazette-legislation.json";
import { legislationSource, selectJurisdictionRecord } from "@/lib/legislation-index";
import type { LegislationRecord } from "@/lib/cj-rcr.types";

const corpus = records.map((record) => ({
  ...record,
  id: record.short_code,
  created_at: record.source_verified_at,
})) as LegislationRecord[];

describe("sourced gazette index", () => {
  it("selects Central and State defaults by jurisdiction, not array position", () => {
    const central = selectJurisdictionRecord(corpus, "Central");
    const state = selectJurisdictionRecord(corpus, "State");
    expect(central?.jurisdiction_level).toBe("Central");
    expect(state?.jurisdiction_level).toBe("State");
    expect(state?.state_name).toBe("Tamil Nadu");
    expect(
      selectJurisdictionRecord(
        corpus.filter((r) => r.jurisdiction_level === "Central"),
        "State",
      ),
    ).toBeUndefined();
  });
  it("does not select unverified placeholder legislation", () => {
    expect(
      selectJurisdictionRecord(
        corpus.map((r) => ({ ...r, is_verified_source: false })),
        "Central",
      ),
    ).toBeUndefined();
  });
  it("keeps unknown commencement separate from the publication date", () => {
    const act = corpus.find((r) => r.short_code === "GAZ-TN-URBAN-2025-S3");
    if (!act) throw new Error("Missing sourced Act");
    expect(act.published_date).toBe("2025-06-02");
    expect(act.commencement_date).toBeNull();
    expect(legislationSource(act).sourceUrl).toBe(
      "https://www.stationeryprinting.tn.gov.in/extraordinary/2025/252_Ex_IV_2_2025.pdf",
    );
  });
  it("preserves the notification's appointed date rather than its later publication", () => {
    const notification = corpus.find((r) => r.short_code === "GAZ-TN-PLAN-2025-N166");
    expect(notification?.commencement_date).toBe("2025-10-28");
    expect(notification?.published_date).toBe("2025-10-29");
  });
});
