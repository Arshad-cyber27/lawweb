import { Bookmark, BookmarkCheck, Download, Scale, ShieldAlert } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ReviewStatusBadge, SeverityBadge } from "@/components/severity-badge";
import { REVIEW_STATUSES, type ConflictAnalysisRecord, type ReviewStatus } from "@/lib/cj-rcr.types";

export function downloadConflictReportMarkdown(analysis: ConflictAnalysisRecord) {
  const lines = [
    `# CJ-RCR Conflict Resolution Report`,
    `## ${analysis.title}`,
    ``,
    `- **Severity:** ${analysis.severity}`,
    `- **Sector:** ${analysis.sector}`,
    `- **Affected Jurisdiction:** ${analysis.state_name ?? "Pan-India"}`,
    `- **Prevailing Authority:** ${analysis.prevailing_authority}`,
    `- **Dominant Constitutional Doctrine:** ${analysis.dominant_doctrine}`,
    `- **Confidence Score:** ${analysis.confidence_score}%`,
    `- **Review Status:** ${analysis.review_status}`,
    ``,
    `### Executive Summary`,
    analysis.executive_summary,
    ``,
    `### Provisions Compared`,
    `- **Provision A (${analysis.source_a_type} — ${analysis.source_a_jurisdiction}):** ${analysis.source_a_title}`,
    `  > ${analysis.source_a_text}`,
    `- **Provision B (${analysis.source_b_type} — ${analysis.source_b_jurisdiction}):** ${analysis.source_b_title}`,
    `  > ${analysis.source_b_text}`,
    ``,
    `### Detailed Conflict Findings`,
    ...analysis.findings.flatMap((f, i) => [
      `${i + 1}. **${f.category} (${f.severity})**`,
      `   - Provision A: "${f.provisionAQuote}"`,
      `   - Provision B: "${f.provisionBQuote}"`,
      `   - Analysis: ${f.explanation}`,
      `   - Resolution: ${f.resolution}`,
    ]),
    ``,
    `### Constitutional Intelligence Assessment`,
    `- **Seventh Schedule Classification:** ${analysis.constitutional_analysis.listClassification}`,
    `- **Article 246 Competence:** ${analysis.constitutional_analysis.article246Analysis}`,
    `- **Article 254 Repugnancy:** ${analysis.constitutional_analysis.article254Repugnancy}`,
    `- **Precedents:** ${analysis.constitutional_analysis.precedents.join("; ")}`,
    `- **Enterprise Compliance Recommendation:** ${analysis.constitutional_analysis.complianceRecommendation}`,
  ];

  const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `CJ-RCR-Report-${analysis.id.slice(0, 8)}.md`;
  a.click();
  URL.revokeObjectURL(url);
}

export function AnalysisReportDialog({
  analysis,
  open,
  onOpenChange,
  onToggleSave,
  onChangeStatus,
  isUpdating = false,
}: {
  analysis: ConflictAnalysisRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onToggleSave?: (analysis: ConflictAnalysisRecord) => void;
  onChangeStatus?: (analysis: ConflictAnalysisRecord, status: ReviewStatus) => void;
  isUpdating?: boolean;
}) {
  if (!analysis) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2">
            <SeverityBadge severity={analysis.severity} />
            <ReviewStatusBadge status={analysis.review_status} />
            <span className="font-mono text-xs text-muted-foreground">
              Confidence {analysis.confidence_score}%
            </span>
          </div>
          <DialogTitle className="mt-2 font-display text-2xl leading-snug text-foreground">
            {analysis.title}
          </DialogTitle>
          <DialogDescription>
            {analysis.sector} · {analysis.state_name ?? "Central / Pan-India"} ·{" "}
            {analysis.dominant_doctrine}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-secondary/45 p-3.5">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Prevailing Authority Determination
            </p>
            <p className="text-sm font-semibold text-foreground">{analysis.prevailing_authority}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onChangeStatus && (
              <Select
                value={analysis.review_status}
                onValueChange={(val) => onChangeStatus(analysis, val as ReviewStatus)}
                disabled={isUpdating}
              >
                <SelectTrigger className="h-8 w-[180px] text-xs">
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
            )}
            {onToggleSave && (
              <Button
                size="sm"
                variant={analysis.is_saved_report ? "navy" : "outline"}
                onClick={() => onToggleSave(analysis)}
                disabled={isUpdating}
              >
                {analysis.is_saved_report ? (
                  <>
                    <BookmarkCheck className="size-3.5 text-gold" /> Saved
                  </>
                ) : (
                  <>
                    <Bookmark className="size-3.5" /> Save Report
                  </>
                )}
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={() => downloadConflictReportMarkdown(analysis)}
            >
              <Download className="size-3.5" /> Export
            </Button>
          </div>
        </div>

        <div className="space-y-5 pt-1">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-royal">
              Executive Summary
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-foreground">
              {analysis.executive_summary}
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-border bg-secondary/30 p-3.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-royal">
                Provision A · {analysis.source_a_type} · {analysis.source_a_jurisdiction}
              </p>
              <p className="mt-1 text-sm font-semibold">{analysis.source_a_title}</p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {analysis.source_a_text}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-secondary/30 p-3.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-gold-foreground">
                Provision B · {analysis.source_b_type} · {analysis.source_b_jurisdiction}
              </p>
              <p className="mt-1 text-sm font-semibold">{analysis.source_b_title}</p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {analysis.source_b_text}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-royal">
              <ShieldAlert className="size-3.5" /> Conflict Findings ({analysis.findings.length})
            </h4>
            {analysis.findings.map((finding, idx) => (
              <div key={idx} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground">{finding.category}</p>
                  <SeverityBadge severity={finding.severity} />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {finding.explanation}
                </p>
                <div className="mt-3 rounded-lg bg-royal-soft/60 p-3 text-xs text-foreground">
                  <span className="font-semibold text-royal">Recommended Resolution: </span>
                  {finding.resolution}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-navy-deep/15 bg-navy-deep p-5 text-navy-foreground">
            <h4 className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-gold">
              <Scale className="size-4" /> Constitutional Intelligence Assessment
            </h4>
            <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
              <div>
                <p className="text-navy-muted">Seventh Schedule Classification</p>
                <p className="mt-0.5 font-medium text-navy-foreground">
                  {analysis.constitutional_analysis.listClassification}
                </p>
              </div>
              <div>
                <p className="text-navy-muted">Articles Engaged</p>
                <p className="mt-0.5 font-mono text-gold">
                  {analysis.constitutional_articles.join(" · ")}
                </p>
              </div>
              <div>
                <p className="text-navy-muted">Article 246 Analysis</p>
                <p className="mt-0.5 leading-relaxed text-navy-foreground/90">
                  {analysis.constitutional_analysis.article246Analysis}
                </p>
              </div>
              <div>
                <p className="text-navy-muted">Article 254 Repugnancy</p>
                <p className="mt-0.5 leading-relaxed text-navy-foreground/90">
                  {analysis.constitutional_analysis.article254Repugnancy}
                </p>
              </div>
            </div>
            {analysis.constitutional_analysis.precedents.length > 0 && (
              <div className="mt-3 border-t border-navy-foreground/10 pt-3 text-xs">
                <p className="text-navy-muted">Controlling Precedents</p>
                <p className="mt-1 font-medium text-gold">
                  {analysis.constitutional_analysis.precedents.join("  •  ")}
                </p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}