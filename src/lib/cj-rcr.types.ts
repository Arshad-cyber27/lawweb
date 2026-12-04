export const INSTRUMENT_TYPES = [
  "Central Act",
  "State Act",
  "Central Rule",
  "State Rule",
  "Notification",
  "Regulation",
  "Government Order",
  "Legal Section",
] as const;

export type InstrumentType = (typeof INSTRUMENT_TYPES)[number];

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;

export const LEGAL_SECTORS = [
  "FinTech & Payments",
  "Labour & Employment",
  "Environment & Energy",
  "Healthcare & Pharma",
  "Data & Digital Commerce",
  "Real Estate & Urban",
  "Gaming & Digital Media",
  "Agriculture & Food",
  "Taxation & Trade",
] as const;

export const REVIEW_STATUSES = [
  "Pending Review",
  "Under Counsel Review",
  "Resolved",
  "Escalated",
] as const;

export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export interface LegislationRecord {
  id: string;
  title: string;
  short_code: string;
  jurisdiction_level: "Central" | "State";
  state_name: string | null;
  instrument_type: InstrumentType;
  section_number: string;
  sector: string;
  seventh_schedule_list: "Union List" | "State List" | "Concurrent List";
  schedule_entry: string;
  enacted_year: number;
  effective_date: string;
  status: "Active" | "Amended" | "Under Review";
  summary: string;
  full_text: string;
  created_at: string;
  is_verified_source: boolean;
  source_url: string | null;
  gazette_reference: string | null;
  published_date: string | null;
  commencement_date: string | null;
  commencement_note: string | null;
  text_scope: string | null;
}

export interface ConflictFinding {
  category: string;
  severity: "Critical" | "High" | "Moderate" | "Low";
  provisionAQuote: string;
  provisionBQuote: string;
  explanation: string;
  resolution: string;
}

export interface ConstitutionalBreakdown {
  listClassification: string;
  article246Analysis: string;
  article254Repugnancy: string;
  doctrinesApplied: string[];
  precedents: string[];
  complianceRecommendation: string;
}

export interface ConflictAnalysisRecord {
  id: string;
  title: string;
  source_a_title: string;
  source_a_type: string;
  source_a_jurisdiction: string;
  source_a_text: string;
  source_b_title: string;
  source_b_type: string;
  source_b_jurisdiction: string;
  source_b_text: string;
  state_name: string | null;
  sector: string;
  severity: "Critical" | "High" | "Moderate" | "Low";
  conflict_categories: string[];
  constitutional_articles: string[];
  dominant_doctrine: string;
  prevailing_authority: string;
  confidence_score: number;
  executive_summary: string;
  findings: ConflictFinding[];
  constitutional_analysis: ConstitutionalBreakdown;
  review_status: ReviewStatus;
  is_saved_report: boolean;
  created_at: string;
  updated_at: string;
}

export interface RegulatoryUpdateRecord {
  id: string;
  title: string;
  authority: string;
  jurisdiction_level: "Central" | "State";
  state_name: string | null;
  sector: string;
  impact_level: "High" | "Medium" | "Low";
  published_date: string;
  summary: string;
  conflict_risk: boolean;
  created_at: string;
}

export interface LandmarkCase {
  caseName: string;
  citation: string;
  year: number;
  holding: string;
}

export interface ConstitutionalProvisionRecord {
  id: string;
  article_number: string;
  title: string;
  category: string;
  constitutional_text: string;
  plain_interpretation: string;
  key_doctrines: string[];
  conflict_resolution_rule: string;
  landmark_cases: LandmarkCase[];
}

export interface ConstitutionalEvaluationRecord {
  id: string;
  query_title: string;
  central_subject: string;
  state_subject: string;
  presidential_assent: boolean;
  determined_list: string;
  repugnancy_detected: boolean;
  prevailing_law: string;
  analysis_summary: string;
  doctrines_applied: Array<{ name: string; application: string }>;
  precedents_cited: Array<{ caseName: string; citation: string; relevance: string }>;
  created_at: string;
}

export interface StateCoverageItem {
  state: string;
  legislationCount: number;
  conflictCount: number;
  criticalCount: number;
  updatesCount: number;
}

export interface LandingStatsData {
  totalLegislation: number;
  centralCount: number;
  stateCount: number;
  totalConflicts: number;
  pendingReviews: number;
  savedReports: number;
  updatesCount: number;
  constitutionalCount: number;
  stateCoverage: StateCoverageItem[];
  featuredAnalyses: ConflictAnalysisRecord[];
}

export interface DashboardPayload {
  metrics: {
    totalLegislation: number;
    centralRegulations: number;
    stateRegulations: number;
    conflictsDetected: number;
    pendingLegalReviews: number;
    regulatoryUpdates: number;
    savedReports: number;
    resolvedCount: number;
    complianceReadinessScore: number;
  };
  severityBreakdown: Array<{ name: string; count: number }>;
  sectorBreakdown: Array<{ sector: string; conflicts: number; statutes: number }>;
  scheduleBreakdown: Array<{ name: string; count: number }>;
  stateCoverage: StateCoverageItem[];
  recentAnalyses: ConflictAnalysisRecord[];
  savedReportsList: ConflictAnalysisRecord[];
  pendingReviewsList: ConflictAnalysisRecord[];
  regulatoryUpdates: RegulatoryUpdateRecord[];
}

export interface ConstitutionalPageData {
  provisions: ConstitutionalProvisionRecord[];
  legislation: LegislationRecord[];
  evaluations: ConstitutionalEvaluationRecord[];
}
