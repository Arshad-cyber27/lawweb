import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Download,
  GitCompare,
  Scale,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ReviewStatusBadge, SeverityBadge } from "@/components/severity-badge";
import { downloadConflictReportMarkdown } from "@/components/analysis-report-dialog";
import type { ProvisionDiffResult } from "@/lib/diff-utils";
import { REVIEW_STATUSES, type ConflictAnalysisRecord, type ReviewStatus } from "@/lib/cj-rcr.types";
import { cn } from "@/lib/utils";

export function StatutorySideBySideDiff({
  titleA,
  titleB,
  diff,
}: {
  titleA: string;
  titleB: string;
  diff: ProvisionDiffResult;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-royal-soft text-royal">
            <GitCompare className="size-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-foreground">
              Side-by-Side Statutory Difference View
            </h3>
            <p className="text-xs text-muted-foreground">
              Lexical overlap {diff.similarityScore}% · Conflict-trigger clauses highlighted in real time
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px]">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-severity-critical/25 border border-severity-critical/50" />
            Conflict Trigger
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-gold-soft border border-gold/60" />
            Divergent Obligation
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-secondary border border-border" />
            Aligned Scope
          </span>
        </div>
      </div>

      {diff.numericDivergences.length > 0 && (
        <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
          {diff.numericDivergences.map((div) => (
            <div
              key={div.label}
              className="rounded-xl border border-severity-high/30 bg-severity-high/5 p-3 text-xs"
            >
              <p className="font-semibold text-foreground">{div.label}</p>
              <div className="mt-1.5 space-y-1 font-mono text-[11px]">
                <p className="text-royal">A: {div.valueA}</p>
                <p className="text-severity-critical">B: {div.valueB}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-secondary/25 p-4">
          <p className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-royal">
            Provision A · {titleA || "Primary Instrument"}
          </p>
          <div className="space-y-2 text-xs leading-relaxed">
            {diff.segmentsA.map((seg, i) => (
              <p
                key={i}
                className={cn(
                  "rounded-lg px-2.5 py-2",
                  seg.kind === "trigger" &&
                    "border border-severity-critical/35 bg-severity-critical/8 text-foreground",
                  seg.kind === "unique" && "border border-gold/45 bg-gold-soft/55 text-foreground",
                  seg.kind === "shared" && "bg-card/80 text-muted-foreground",
                )}
              >
                {seg.text}
              </p>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-secondary/25 p-4">
          <p className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-gold-foreground">
            Provision B · {titleB || "Counterpart Instrument"}
          </p>
          <div className="space-y-2 text-xs leading-relaxed">
            {diff.segmentsB.map((seg, i) => (
              <p
                key={i}
                className={cn(
                  "rounded-lg px-2.5 py-2",
                  seg.kind === "trigger" &&
                    "border border-severity-critical/35 bg-severity-critical/8 text-foreground",
                  seg.kind === "unique" && "border border-gold/45 bg-gold-soft/55 text-foreground",
                  seg.kind === "shared" && "bg-card/80 text-muted-foreground",
                )}
              >
                {seg.text}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AiConflictReportPanel({
  analysis,
  onToggleSave,
  onChangeStatus,
  isUpdating,
}: {
  analysis: ConflictAnalysisRecord;
  onToggleSave: () => void;
  onChangeStatus: (status: ReviewStatus) => void;
  isUpdating: boolean;
}) {
  return (
    <div className="space-y-6 rounded-2xl border border-royal/25 bg-card p-6 shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <SeverityBadge severity={analysis.severity} />
            <ReviewStatusBadge status={analysis.review_status} />
            <span className="rounded-full bg-royal-soft px-2.5 py-0.5 font-mono text-xs font-medium text-royal">
              Confidence {analysis.confidence_score}%
            </span>
          </div>
          <h2 className="font-display text-2xl font-medium text-foreground sm:text-3xl">
            {analysis.title}
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
            {analysis.executive_summary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={analysis.review_status}
            onValueChange={(val) => onChangeStatus(val as ReviewStatus)}
            disabled={isUpdating}
          >
            <SelectTrigger className="h-9 w-[185px] text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {REVIEW_STATUSES.map((st) => (
                <SelectItem key={st} value={st}>
                  {st}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            type="button"
            variant={analysis.is_saved_report ? "navy" : "outline"}
            size="sm"
            onClick={onToggleSave}
            disabled={isUpdating}
          >
            {analysis.is_saved_report ? (
              <>
                <BookmarkCheck className="size-4 text-gold" /> Saved Report
              </>
            ) : (
              <>
                <Bookmark className="size-4" /> Save Report
              </>
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => downloadConflictReportMarkdown(analysis)}
          >
            <Download className="size-4" /> Export
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-border bg-secondary/40 p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            Prevailing Authority
          </p>
          <p className="mt-1.5 text-sm font-semibold text-foreground">
            {analysis.prevailing_authority}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-secondary/40 p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            Dominant Doctrine
          </p>
          <p className="mt-1.5 text-sm font-semibold text-royal">{analysis.dominant_doctrine}</p>
        </div>
        <div className="rounded-xl border border-border bg-secondary/40 p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            Conflict Categories
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {analysis.conflict_categories.map((cat) => (
              <span
                key={cat}
                className="rounded-md bg-card px-2 py-0.5 text-[11px] font-medium text-foreground border border-border"
              >
                {cat}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <ShieldAlert className="size-4 text-severity-critical" />
          Detected Conflicts & Clause-Level Resolutions ({analysis.findings.length})
        </h3>
        <div className="grid gap-3.5">
          {analysis.findings.map((finding, idx) => (
            <div key={idx} className="rounded-xl border border-border bg-background p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
                  <AlertTriangle className="size-4 text-severity-high" />
                  {finding.category}
                </span>
                <SeverityBadge severity={finding.severity} />
              </div>
              <div className="mt-3 grid gap-2.5 md:grid-cols-2">
                <div className="rounded-lg border border-border bg-card p-3 text-xs">
                  <p className="font-mono text-[10px] uppercase text-royal">Provision A Excerpt</p>
                  <p className="mt-1 italic text-muted-foreground">"{finding.provisionAQuote}"</p>
                </div>
                <div className="rounded-lg border border-border bg-card p-3 text-xs">
                  <p className="font-mono text-[10px] uppercase text-gold-foreground">
                    Provision B Excerpt
                  </p>
                  <p className="mt-1 italic text-muted-foreground">"{finding.provisionBQuote}"</p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-foreground">{finding.explanation}</p>
              <div className="mt-3 flex items-start gap-2 rounded-lg bg-royal-soft/60 p-3 text-xs text-foreground">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-royal" />
                <p>
                  <span className="font-semibold text-royal">Resolution Pathway: </span>
                  {finding.resolution}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="surface-midnight rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-navy-foreground/12 pb-3">
          <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-gold">
            <Scale className="size-4" /> Constitutional Intelligence Verdict
          </h3>
          <span className="font-mono text-xs text-navy-muted">
            {analysis.constitutional_articles.join(" · ")}
          </span>
        </div>
        <div className="mt-4 grid gap-4 text-xs md:grid-cols-2">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-gold">
              Seventh Schedule Mapping
            </p>
            <p className="mt-1 text-sm font-medium text-navy-foreground">
              {analysis.constitutional_analysis.listClassification}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-gold">
              Doctrines Applied
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {analysis.constitutional_analysis.doctrinesApplied.map((doc) => (
                <span
                  key={doc}
                  className="rounded-md border border-gold/30 bg-navy-elevated px-2 py-0.5 text-[11px] text-navy-foreground"
                >
                  {doc}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-gold">
              Article 246 Legislative Competence
            </p>
            <p className="mt-1 leading-relaxed text-navy-foreground/90">
              {analysis.constitutional_analysis.article246Analysis}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-gold">
              Article 254 Repugnancy Assessment
            </p>
            <p className="mt-1 leading-relaxed text-navy-foreground/90">
              {analysis.constitutional_analysis.article254Repugnancy}
            </p>
          </div>
        </div>
        <div className="mt-4 grid gap-3 border-t border-navy-foreground/12 pt-4 text-xs md:grid-cols-2">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-navy-muted">
              Controlling Supreme Court Precedents
            </p>
            <ul className="mt-1.5 space-y-1 text-gold">
              {analysis.constitutional_analysis.precedents.map((p) => (
                <li key={p}>• {p}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-gold/25 bg-navy-elevated/70 p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-gold">
              Enterprise Compliance Directive
            </p>
            <p className="mt-1 leading-relaxed text-navy-foreground">
              {analysis.constitutional_analysis.complianceRecommendation}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}