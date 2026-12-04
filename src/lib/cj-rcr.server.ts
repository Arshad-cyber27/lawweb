import { createClient } from "@supabase/supabase-js";
import { getCookie, setCookie } from "@tanstack/react-start/server";
import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import type { Database, Json } from "@/integrations/supabase/types";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type {
  ConflictAnalysisRecord,
  ConflictFinding,
  ConstitutionalBreakdown,
  ConstitutionalEvaluationRecord,
  ConstitutionalPageData,
  ConstitutionalProvisionRecord,
  DashboardPayload,
  InstrumentType,
  LandmarkCase,
  LandingStatsData,
  LegislationRecord,
  RegulatoryUpdateRecord,
  ReviewStatus,
  StateCoverageItem,
} from "./cj-rcr.types";

const SESSION_COOKIE_NAME = "cj_rcr_sid";
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function readWorkspaceSessionId(): string | null {
  try {
    const value = getCookie(SESSION_COOKIE_NAME);
    return value && UUID_PATTERN.test(value) ? value : null;
  } catch {
    return null;
  }
}

function ensureWorkspaceSessionId(): string {
  const existing = readWorkspaceSessionId();
  if (existing) return existing;
  const nextId = crypto.randomUUID();
  try {
    setCookie(SESSION_COOKIE_NAME, nextId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  } catch {
    // Ignore if invoked outside an HTTP response context
  }
  return nextId;
}

function createServerPublicClient() {
  const url = process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"];
  const key =
    process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) {
    throw new Error("Database configuration is missing on the server.");
  }
  const isOpaque = key.startsWith("sb_publishable_") || key.startsWith("sb_secret_");
  return createClient<Database>(url, key, {
    global: {
      fetch: (input, init) => {
        const headers = new Headers(
          typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
        );
        if (init?.headers) {
          new Headers(init.headers).forEach((v, k) => headers.set(k, v));
        }
        if (isOpaque && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
}

function mapLegislation(
  row: Database["public"]["Tables"]["legislation"]["Row"],
): LegislationRecord {
  return {
    ...row,
    jurisdiction_level: row.jurisdiction_level as "Central" | "State",
    instrument_type: row.instrument_type as InstrumentType,
    seventh_schedule_list: row.seventh_schedule_list as
      "Union List" | "State List" | "Concurrent List",
    status: row.status as "Active" | "Amended" | "Under Review",
  };
}

function mapAnalysis(
  row: Database["public"]["Tables"]["conflict_analyses"]["Row"],
): ConflictAnalysisRecord {
  const findings = Array.isArray(row.findings)
    ? (row.findings as unknown as ConflictFinding[])
    : [];
  const constitutional =
    row.constitutional_analysis && typeof row.constitutional_analysis === "object"
      ? (row.constitutional_analysis as unknown as ConstitutionalBreakdown)
      : {
          listClassification: "Pending classification",
          article246Analysis: "",
          article254Repugnancy: "",
          doctrinesApplied: [],
          precedents: [],
          complianceRecommendation: "",
        };
  return {
    ...row,
    severity: row.severity as ConflictAnalysisRecord["severity"],
    review_status: row.review_status as ReviewStatus,
    findings,
    constitutional_analysis: constitutional,
  };
}

function mapUpdate(
  row: Database["public"]["Tables"]["regulatory_updates"]["Row"],
): RegulatoryUpdateRecord {
  return {
    ...row,
    jurisdiction_level: row.jurisdiction_level as "Central" | "State",
    impact_level: row.impact_level as "High" | "Medium" | "Low",
  };
}

function buildStateCoverage(
  legislation: LegislationRecord[],
  analyses: ConflictAnalysisRecord[],
  updates: RegulatoryUpdateRecord[],
): StateCoverageItem[] {
  const map = new Map<string, StateCoverageItem>();
  const ensure = (state: string) => {
    let entry = map.get(state);
    if (!entry) {
      entry = { state, legislationCount: 0, conflictCount: 0, criticalCount: 0, updatesCount: 0 };
      map.set(state, entry);
    }
    return entry;
  };

  for (const item of legislation) {
    if (item.state_name) ensure(item.state_name).legislationCount += 1;
  }
  for (const a of analyses) {
    if (a.state_name) {
      const entry = ensure(a.state_name);
      entry.conflictCount += 1;
      if (a.severity === "Critical") entry.criticalCount += 1;
    }
  }
  for (const u of updates) {
    if (u.state_name) ensure(u.state_name).updatesCount += 1;
  }

  return Array.from(map.values()).sort(
    (a, b) => b.conflictCount + b.legislationCount - (a.conflictCount + a.legislationCount),
  );
}

export async function fetchLandingStatsServer(): Promise<LandingStatsData> {
  const db = createServerPublicClient();
  const [legRes, analysisRes, updateRes, constRes, totalRes, centralRes, stateRes] =
    await Promise.all([
      db.from("legislation").select("*").eq("is_verified_source", true).limit(1000),
      db
        .from("conflict_analyses")
        .select("*")
        .eq("is_public_sample", false)
        .limit(1000)
        .order("created_at", { ascending: false }),
      db
        .from("regulatory_updates")
        .select("*")
        .eq("is_verified_source", true)
        .limit(100)
        .order("published_date", { ascending: false }),
      db.from("constitutional_provisions").select("id", { count: "exact", head: true }),
      db
        .from("legislation")
        .select("id", { count: "exact", head: true })
        .eq("is_verified_source", true),
      db
        .from("legislation")
        .select("id", { count: "exact", head: true })
        .eq("is_verified_source", true)
        .eq("jurisdiction_level", "Central"),
      db
        .from("legislation")
        .select("id", { count: "exact", head: true })
        .eq("is_verified_source", true)
        .eq("jurisdiction_level", "State"),
    ]);

  const legislation = (legRes.data ?? []).map(mapLegislation);
  const analyses = (analysisRes.data ?? []).map(mapAnalysis);
  const updates = (updateRes.data ?? []).map(mapUpdate);

  const centralCount = centralRes.count ?? 0;
  const stateCount = stateRes.count ?? 0;
  const pendingReviews = analyses.filter(
    (a) => a.review_status === "Pending Review" || a.review_status === "Under Counsel Review",
  ).length;
  const savedReports = analyses.filter((a) => a.is_saved_report).length;

  return {
    totalLegislation: totalRes.count ?? 0,
    centralCount,
    stateCount,
    totalConflicts: analyses.length,
    pendingReviews,
    savedReports,
    updatesCount: updates.length,
    constitutionalCount: constRes.count ?? 0,
    stateCoverage: buildStateCoverage(legislation, analyses, updates),
    featuredAnalyses: analyses.slice(0, 3),
  };
}

export async function fetchDashboardPayloadServer(): Promise<DashboardPayload> {
  const db = createServerPublicClient();
  const sessionId = readWorkspaceSessionId();
  const analysesQuery = sessionId
    ? supabaseAdmin
        .from("conflict_analyses")
        .select("*")
        .eq("owner_session_id", sessionId)
        .eq("is_public_sample", false)
        .limit(1000)
        .order("created_at", { ascending: false })
    : db
        .from("conflict_analyses")
        .select("*")
        .eq("is_public_sample", false)
        .limit(1000)
        .order("created_at", { ascending: false });

  const [legRes, analysisRes, updateRes, totalRes, centralRes, stateRes] = await Promise.all([
    db
      .from("legislation")
      .select("*")
      .eq("is_verified_source", true)
      .limit(1000)
      .order("effective_date", { ascending: false }),
    analysesQuery,
    db
      .from("regulatory_updates")
      .select("*")
      .eq("is_verified_source", true)
      .limit(100)
      .order("published_date", { ascending: false }),
    db
      .from("legislation")
      .select("id", { count: "exact", head: true })
      .eq("is_verified_source", true),
    db
      .from("legislation")
      .select("id", { count: "exact", head: true })
      .eq("is_verified_source", true)
      .eq("jurisdiction_level", "Central"),
    db
      .from("legislation")
      .select("id", { count: "exact", head: true })
      .eq("is_verified_source", true)
      .eq("jurisdiction_level", "State"),
  ]);

  const legislation = (legRes.data ?? []).map(mapLegislation);
  const analyses = (analysisRes.data ?? []).map(mapAnalysis);
  const updates = (updateRes.data ?? []).map(mapUpdate);

  const centralRegulations = centralRes.count ?? 0;
  const stateRegulations = stateRes.count ?? 0;
  const pendingReviewsList = analyses.filter(
    (a) => a.review_status === "Pending Review" || a.review_status === "Under Counsel Review",
  );
  const savedReportsList = analyses.filter((a) => a.is_saved_report);
  const resolvedCount = analyses.filter((a) => a.review_status === "Resolved").length;
  const complianceReadinessScore =
    analyses.length > 0
      ? Math.round(
          ((resolvedCount * 100 +
            analyses.filter((a) => a.review_status === "Under Counsel Review").length * 60 +
            analyses.filter((a) => a.review_status === "Pending Review").length * 35) /
            (analyses.length * 100)) *
            100,
        )
      : 100;

  const severityCounts = { Critical: 0, High: 0, Moderate: 0, Low: 0 };
  for (const a of analyses) {
    severityCounts[a.severity] = (severityCounts[a.severity] ?? 0) + 1;
  }
  const severityBreakdown = [
    { name: "Critical", count: severityCounts.Critical },
    { name: "High", count: severityCounts.High },
    { name: "Moderate", count: severityCounts.Moderate },
    { name: "Low", count: severityCounts.Low },
  ];

  const sectorMap = new Map<string, { sector: string; conflicts: number; statutes: number }>();
  for (const l of legislation) {
    const cur = sectorMap.get(l.sector) ?? { sector: l.sector, conflicts: 0, statutes: 0 };
    cur.statutes += 1;
    sectorMap.set(l.sector, cur);
  }
  for (const a of analyses) {
    const cur = sectorMap.get(a.sector) ?? { sector: a.sector, conflicts: 0, statutes: 0 };
    cur.conflicts += 1;
    sectorMap.set(a.sector, cur);
  }
  const sectorBreakdown = Array.from(sectorMap.values()).sort(
    (a, b) => b.conflicts + b.statutes - (a.conflicts + a.statutes),
  );

  const scheduleCounts = { "Union List": 0, "State List": 0, "Concurrent List": 0 };
  for (const l of legislation) {
    scheduleCounts[l.seventh_schedule_list] = (scheduleCounts[l.seventh_schedule_list] ?? 0) + 1;
  }
  const scheduleBreakdown = [
    { name: "Union List (List I)", count: scheduleCounts["Union List"] },
    { name: "State List (List II)", count: scheduleCounts["State List"] },
    { name: "Concurrent List (List III)", count: scheduleCounts["Concurrent List"] },
  ];

  return {
    metrics: {
      totalLegislation: totalRes.count ?? 0,
      centralRegulations,
      stateRegulations,
      conflictsDetected: analyses.length,
      pendingLegalReviews: pendingReviewsList.length,
      regulatoryUpdates: updates.length,
      savedReports: savedReportsList.length,
      resolvedCount,
      complianceReadinessScore,
    },
    severityBreakdown,
    sectorBreakdown,
    scheduleBreakdown,
    stateCoverage: buildStateCoverage(legislation, analyses, updates),
    recentAnalyses: analyses,
    savedReportsList,
    pendingReviewsList,
    regulatoryUpdates: updates,
  };
}

export async function searchLegislationServer(filters: {
  query?: string;
  jurisdiction?: string;
  instrumentType?: string;
  sector?: string;
}): Promise<LegislationRecord[]> {
  const db = createServerPublicClient();
  let req = db
    .from("legislation")
    .select("*")
    .eq("is_verified_source", true)
    .limit(1000)
    .order("enacted_year", { ascending: false });

  if (filters.jurisdiction && filters.jurisdiction !== "All") {
    req = req.eq("jurisdiction_level", filters.jurisdiction);
  }
  if (filters.instrumentType && filters.instrumentType !== "All") {
    req = req.eq("instrument_type", filters.instrumentType);
  }
  if (filters.sector && filters.sector !== "All") {
    req = req.eq("sector", filters.sector);
  }

  const { data, error } = await req;
  if (error) throw new Error(`Failed to query legislation index: ${error.message}`);

  const rows = (data ?? []).map(mapLegislation);
  const q = filters.query?.trim().toLowerCase();
  if (!q) return rows;

  return rows.filter(
    (r) =>
      r.title.toLowerCase().includes(q) ||
      r.short_code.toLowerCase().includes(q) ||
      r.section_number.toLowerCase().includes(q) ||
      r.sector.toLowerCase().includes(q) ||
      (r.state_name?.toLowerCase().includes(q) ?? false) ||
      r.summary.toLowerCase().includes(q) ||
      r.full_text.toLowerCase().includes(q),
  );
}

export async function fetchConstitutionalDataServer(): Promise<ConstitutionalPageData> {
  const db = createServerPublicClient();
  const sessionId = readWorkspaceSessionId();
  const evaluationsQuery = sessionId
    ? supabaseAdmin
        .from("constitutional_evaluations")
        .select("*")
        .or(`is_public_sample.eq.true,owner_session_id.eq.${sessionId}`)
        .order("created_at", { ascending: false })
        .limit(12)
    : db
        .from("constitutional_evaluations")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(12);

  const [provRes, legRes, evalRes] = await Promise.all([
    db.from("constitutional_provisions").select("*").order("article_number", { ascending: true }),
    db
      .from("legislation")
      .select("*")
      .eq("is_verified_source", true)
      .limit(1000)
      .order("seventh_schedule_list", { ascending: true }),
    evaluationsQuery,
  ]);

  const provisions: ConstitutionalProvisionRecord[] = (provRes.data ?? []).map((row) => ({
    id: row.id,
    article_number: row.article_number,
    title: row.title,
    category: row.category,
    constitutional_text: row.constitutional_text,
    plain_interpretation: row.plain_interpretation,
    key_doctrines: row.key_doctrines,
    conflict_resolution_rule: row.conflict_resolution_rule,
    landmark_cases: Array.isArray(row.landmark_cases)
      ? (row.landmark_cases as unknown as LandmarkCase[])
      : [],
  }));

  const evaluations: ConstitutionalEvaluationRecord[] = (evalRes.data ?? []).map((row) => ({
    ...row,
    doctrines_applied: Array.isArray(row.doctrines_applied)
      ? (row.doctrines_applied as unknown as Array<{ name: string; application: string }>)
      : [],
    precedents_cited: Array.isArray(row.precedents_cited)
      ? (row.precedents_cited as unknown as Array<{
          caseName: string;
          citation: string;
          relevance: string;
        }>)
      : [],
  }));

  return {
    provisions,
    legislation: (legRes.data ?? []).map(mapLegislation),
    evaluations,
  };
}

interface AiConflictPayload {
  title: string;
  severity: "Critical" | "High" | "Moderate" | "Low";
  conflictCategories: string[];
  constitutionalArticles: string[];
  dominantDoctrine: string;
  prevailingAuthority: string;
  confidenceScore: number;
  executiveSummary: string;
  findings: ConflictFinding[];
  constitutionalAnalysis: ConstitutionalBreakdown;
}

export async function runConflictAnalysisServer(input: {
  sourceATitle: string;
  sourceAType: string;
  sourceAJurisdiction: string;
  sourceAText: string;
  sourceBTitle: string;
  sourceBType: string;
  sourceBJurisdiction: string;
  sourceBText: string;
  stateName: string | null;
  sector: string;
}): Promise<ConflictAnalysisRecord> {
  const schema: Record<string, unknown> = {
    type: "object",
    additionalProperties: false,
    required: [
      "title",
      "severity",
      "conflictCategories",
      "constitutionalArticles",
      "dominantDoctrine",
      "prevailingAuthority",
      "confidenceScore",
      "executiveSummary",
      "findings",
      "constitutionalAnalysis",
    ],
    properties: {
      title: { type: "string" },
      severity: { type: "string", enum: ["Critical", "High", "Moderate", "Low"] },
      conflictCategories: {
        type: "array",
        items: {
          type: "string",
          enum: [
            "Direct Contradiction",
            "Overlapping Obligation",
            "Licensing Conflict",
            "Reporting Difference",
            "Jurisdictional Overlap",
            "Regulatory Inconsistency",
          ],
        },
      },
      constitutionalArticles: { type: "array", items: { type: "string" } },
      dominantDoctrine: { type: "string" },
      prevailingAuthority: {
        type: "string",
        enum: [
          "Central Legislation",
          "State Legislation",
          "Harmonious Coexistence",
          "Requires Judicial / Presidential Clarification",
        ],
      },
      confidenceScore: { type: "integer", minimum: 50, maximum: 99 },
      executiveSummary: { type: "string" },
      findings: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: [
            "category",
            "severity",
            "provisionAQuote",
            "provisionBQuote",
            "explanation",
            "resolution",
          ],
          properties: {
            category: { type: "string" },
            severity: { type: "string", enum: ["Critical", "High", "Moderate", "Low"] },
            provisionAQuote: { type: "string" },
            provisionBQuote: { type: "string" },
            explanation: { type: "string" },
            resolution: { type: "string" },
          },
        },
      },
      constitutionalAnalysis: {
        type: "object",
        additionalProperties: false,
        required: [
          "listClassification",
          "article246Analysis",
          "article254Repugnancy",
          "doctrinesApplied",
          "precedents",
          "complianceRecommendation",
        ],
        properties: {
          listClassification: { type: "string" },
          article246Analysis: { type: "string" },
          article254Repugnancy: { type: "string" },
          doctrinesApplied: { type: "array", items: { type: "string" } },
          precedents: { type: "array", items: { type: "string" } },
          complianceRecommendation: { type: "string" },
        },
      },
    },
  };

  let rawJson = "";
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      reasoning: { effort: "low" },
      instructions:
        "You are CJ-RCR, an authoritative Indian constitutional and regulatory legal intelligence engine. Analyze conflicts between two Indian legal instruments (Central vs State Acts, Rules, Notifications, Regulations, Government Orders, or legal sections). Ground every finding in the exact text provided, Indian Constitutional Articles (245, 246, 248, 253, 254, 301-304), Seventh Schedule Lists (Union/State/Concurrent), constitutional doctrines (Pith & Substance, Repugnancy, Occupied Field, Harmonious Construction, Territorial Nexus), and real Supreme Court of India precedents. Produce crisp, practical enterprise compliance resolutions.",
      input: [
        {
          role: "user",
          content: `Compare these two Indian regulatory provisions and return a structured conflict analysis JSON.

PROVISION A:
- Title: ${input.sourceATitle}
- Type: ${input.sourceAType}
- Jurisdiction: ${input.sourceAJurisdiction}
- Text: ${input.sourceAText}

PROVISION B:
- Title: ${input.sourceBTitle}
- Type: ${input.sourceBType}
- Jurisdiction: ${input.sourceBJurisdiction}
- Text: ${input.sourceBText}

Sector: ${input.sector}
Affected State: ${input.stateName ?? "Pan-India / Multi-State"}`,
        },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "cj_rcr_conflict_analysis",
          schema,
          strict: true,
        },
      },
    });

    for await (const event of stream) {
      if (event.type === "response.output_text.delta") {
        rawJson += event.delta;
      }
    }
  } catch (err) {
    if (err instanceof GatewayError) {
      console.error("[CJ-RCR AI GatewayError]", {
        code: err.code,
        status: err.httpStatus,
        outcome: err.outcome,
      });
      throw new Error(
        err.httpStatus === 402
          ? "AI workspace credits are exhausted. Please top up credits to run live conflict analysis."
          : "The AI legal analysis service is temporarily unavailable. Please retry in a moment.",
      );
    }
    throw err;
  }

  const parsed = JSON.parse(rawJson) as AiConflictPayload;
  const sessionId = ensureWorkspaceSessionId();

  const { data, error } = await supabaseAdmin
    .from("conflict_analyses")
    .insert({
      title: parsed.title,
      source_a_title: input.sourceATitle,
      source_a_type: input.sourceAType,
      source_a_jurisdiction: input.sourceAJurisdiction,
      source_a_text: input.sourceAText,
      source_b_title: input.sourceBTitle,
      source_b_type: input.sourceBType,
      source_b_jurisdiction: input.sourceBJurisdiction,
      source_b_text: input.sourceBText,
      state_name: input.stateName,
      sector: input.sector,
      severity: parsed.severity,
      conflict_categories: parsed.conflictCategories,
      constitutional_articles: parsed.constitutionalArticles,
      dominant_doctrine: parsed.dominantDoctrine,
      prevailing_authority: parsed.prevailingAuthority,
      confidence_score: parsed.confidenceScore,
      executive_summary: parsed.executiveSummary,
      findings: parsed.findings as unknown as NonNullable<Json>,
      constitutional_analysis: parsed.constitutionalAnalysis as unknown as NonNullable<Json>,
      review_status: "Pending Review",
      is_saved_report: false,
      is_public_sample: false,
      owner_session_id: sessionId,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(`Could not save conflict analysis: ${error?.message ?? "Unknown error"}`);
  }

  return mapAnalysis(data);
}

export async function updateAnalysisMetaServer(input: {
  id: string;
  reviewStatus?: ReviewStatus;
  isSavedReport?: boolean;
}): Promise<ConflictAnalysisRecord> {
  const sessionId = readWorkspaceSessionId();
  const scopeFilter = sessionId
    ? `is_public_sample.eq.true,owner_session_id.eq.${sessionId}`
    : "is_public_sample.eq.true";

  const patch: Database["public"]["Tables"]["conflict_analyses"]["Update"] = {
    updated_at: new Date().toISOString(),
  };
  if (input.reviewStatus !== undefined) patch.review_status = input.reviewStatus;
  if (input.isSavedReport !== undefined) patch.is_saved_report = input.isSavedReport;

  const { data, error } = await supabaseAdmin
    .from("conflict_analyses")
    .update(patch)
    .eq("id", input.id)
    .or(scopeFilter)
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(`Could not update analysis record: ${error?.message ?? "Not found"}`);
  }
  return mapAnalysis(data);
}

interface AiConstitutionalEvalPayload {
  queryTitle: string;
  determinedList: string;
  repugnancyDetected: boolean;
  prevailingLaw: string;
  analysisSummary: string;
  doctrinesApplied: Array<{ name: string; application: string }>;
  precedentsCited: Array<{ caseName: string; citation: string; relevance: string }>;
}

export async function runConstitutionalEvaluationServer(input: {
  centralSubject: string;
  stateSubject: string;
  presidentialAssent: boolean;
}): Promise<ConstitutionalEvaluationRecord> {
  const schema: Record<string, unknown> = {
    type: "object",
    additionalProperties: false,
    required: [
      "queryTitle",
      "determinedList",
      "repugnancyDetected",
      "prevailingLaw",
      "analysisSummary",
      "doctrinesApplied",
      "precedentsCited",
    ],
    properties: {
      queryTitle: { type: "string" },
      determinedList: { type: "string" },
      repugnancyDetected: { type: "boolean" },
      prevailingLaw: { type: "string" },
      analysisSummary: { type: "string" },
      doctrinesApplied: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["name", "application"],
          properties: {
            name: { type: "string" },
            application: { type: "string" },
          },
        },
      },
      precedentsCited: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["caseName", "citation", "relevance"],
          properties: {
            caseName: { type: "string" },
            citation: { type: "string" },
            relevance: { type: "string" },
          },
        },
      },
    },
  };

  let rawJson = "";
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      reasoning: { effort: "low" },
      instructions:
        "You are CJ-RCR's Indian Constitutional Intelligence Engine. Evaluate legislative competence and constitutional repugnancy under Articles 245, 246, 248, 253, 254, 301-304 and the Seventh Schedule of the Constitution of India. Explicitly account for whether the State law received Presidential Assent under Article 254(2) and the Parliamentary Proviso. Cite real, accurate Supreme Court of India constitutional precedents.",
      input: [
        {
          role: "user",
          content: `Evaluate constitutional competence and repugnancy between these two legislative provisions:

Central Provision / Subject: ${input.centralSubject}
State Provision / Subject: ${input.stateSubject}
Did the State Law receive Presidential Assent under Article 254(2)?: ${input.presidentialAssent ? "YES" : "NO"}`,
        },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "cj_rcr_constitutional_eval",
          schema,
          strict: true,
        },
      },
    });

    for await (const event of stream) {
      if (event.type === "response.output_text.delta") {
        rawJson += event.delta;
      }
    }
  } catch (err) {
    if (err instanceof GatewayError) {
      console.error("[CJ-RCR Constitutional GatewayError]", {
        code: err.code,
        status: err.httpStatus,
      });
      throw new Error(
        err.httpStatus === 402
          ? "AI workspace credits are exhausted. Please top up credits to run live constitutional evaluation."
          : "Constitutional AI evaluation is temporarily unavailable. Please retry shortly.",
      );
    }
    throw err;
  }

  const parsed = JSON.parse(rawJson) as AiConstitutionalEvalPayload;
  const sessionId = ensureWorkspaceSessionId();

  const { data, error } = await supabaseAdmin
    .from("constitutional_evaluations")
    .insert({
      query_title: parsed.queryTitle,
      central_subject: input.centralSubject,
      state_subject: input.stateSubject,
      presidential_assent: input.presidentialAssent,
      determined_list: parsed.determinedList,
      repugnancy_detected: parsed.repugnancyDetected,
      prevailing_law: parsed.prevailingLaw,
      analysis_summary: parsed.analysisSummary,
      doctrines_applied: parsed.doctrinesApplied as unknown as NonNullable<Json>,
      precedents_cited: parsed.precedentsCited as unknown as NonNullable<Json>,
      is_public_sample: false,
      owner_session_id: sessionId,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(
      `Could not save constitutional evaluation: ${error?.message ?? "Unknown error"}`,
    );
  }

  return {
    ...data,
    doctrines_applied: parsed.doctrinesApplied,
    precedents_cited: parsed.precedentsCited,
  };
}
