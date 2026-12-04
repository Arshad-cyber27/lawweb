import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { REVIEW_STATUSES } from "./cj-rcr.types";

export const getLandingStats = createServerFn({ method: "GET" }).handler(async () => {
  const { fetchLandingStatsServer } = await import("./cj-rcr.server");
  return fetchLandingStatsServer();
});

export const getDashboardData = createServerFn({ method: "GET" }).handler(async () => {
  const { fetchDashboardPayloadServer } = await import("./cj-rcr.server");
  return fetchDashboardPayloadServer();
});

const searchLegislationSchema = z.object({
  query: z.string().max(200).optional(),
  jurisdiction: z.string().max(40).optional(),
  instrumentType: z.string().max(60).optional(),
  sector: z.string().max(80).optional(),
});

export const searchLegislation = createServerFn({ method: "POST" })
  .inputValidator((data: z.infer<typeof searchLegislationSchema>) =>
    searchLegislationSchema.parse(data),
  )
  .handler(async ({ data }) => {
    const { searchLegislationServer } = await import("./cj-rcr.server");
    const filters: {
      query?: string;
      jurisdiction?: string;
      instrumentType?: string;
      sector?: string;
    } = {};
    if (data.query !== undefined) filters.query = data.query;
    if (data.jurisdiction !== undefined) filters.jurisdiction = data.jurisdiction;
    if (data.instrumentType !== undefined) filters.instrumentType = data.instrumentType;
    if (data.sector !== undefined) filters.sector = data.sector;
    return searchLegislationServer(filters);
  });

const runAnalysisSchema = z.object({
  sourceATitle: z.string().trim().min(3).max(240),
  sourceAType: z.string().trim().min(2).max(80),
  sourceAJurisdiction: z.string().trim().min(2).max(120),
  sourceAText: z.string().trim().min(30).max(20000),
  sourceBTitle: z.string().trim().min(3).max(240),
  sourceBType: z.string().trim().min(2).max(80),
  sourceBJurisdiction: z.string().trim().min(2).max(120),
  sourceBText: z.string().trim().min(30).max(20000),
  stateName: z.string().trim().max(80).nullable(),
  sector: z.string().trim().min(2).max(100),
});

export const runConflictAnalysis = createServerFn({ method: "POST" })
  .inputValidator((data: z.infer<typeof runAnalysisSchema>) => runAnalysisSchema.parse(data))
  .handler(async ({ data }) => {
    const { runConflictAnalysisServer } = await import("./cj-rcr.server");
    return runConflictAnalysisServer(data);
  });

const updateMetaSchema = z.object({
  id: z.string().uuid(),
  reviewStatus: z.enum(REVIEW_STATUSES).optional(),
  isSavedReport: z.boolean().optional(),
});

export const updateAnalysisMeta = createServerFn({ method: "POST" })
  .inputValidator((data: z.infer<typeof updateMetaSchema>) => updateMetaSchema.parse(data))
  .handler(async ({ data }) => {
    const { updateAnalysisMetaServer } = await import("./cj-rcr.server");
    const payload: { id: string; reviewStatus?: (typeof REVIEW_STATUSES)[number]; isSavedReport?: boolean } = {
      id: data.id,
    };
    if (data.reviewStatus !== undefined) payload.reviewStatus = data.reviewStatus;
    if (data.isSavedReport !== undefined) payload.isSavedReport = data.isSavedReport;
    return updateAnalysisMetaServer(payload);
  });

export const getConstitutionalData = createServerFn({ method: "GET" }).handler(async () => {
  const { fetchConstitutionalDataServer } = await import("./cj-rcr.server");
  return fetchConstitutionalDataServer();
});

const constitutionalEvalSchema = z.object({
  centralSubject: z.string().trim().min(10).max(4000),
  stateSubject: z.string().trim().min(10).max(4000),
  presidentialAssent: z.boolean(),
});

export const runConstitutionalEvaluation = createServerFn({ method: "POST" })
  .inputValidator((data: z.infer<typeof constitutionalEvalSchema>) =>
    constitutionalEvalSchema.parse(data),
  )
  .handler(async ({ data }) => {
    const { runConstitutionalEvaluationServer } = await import("./cj-rcr.server");
    return runConstitutionalEvaluationServer(data);
  });