import type { LegislationRecord } from "./cj-rcr.types";

export function selectJurisdictionRecord(
  records: LegislationRecord[],
  jurisdiction: "Central" | "State",
) {
  return records.find(
    (record) => record.jurisdiction_level === jurisdiction && record.is_verified_source,
  );
}

export function legislationSource(record: LegislationRecord) {
  return {
    sourceBadge: `${record.short_code} · ${record.seventh_schedule_list}`,
    ...(record.source_url ? { sourceUrl: record.source_url } : {}),
    ...(record.gazette_reference ? { gazetteReference: record.gazette_reference } : {}),
    sourceNote: `${record.text_scope ?? "Gazette extract"} ${record.commencement_note ?? "Commencement not verified."}`,
  };
}
