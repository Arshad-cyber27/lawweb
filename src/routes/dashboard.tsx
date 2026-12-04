import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  Landmark,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DashboardCharts } from "@/components/dashboard-charts";
import { IndiaJurisdictionMap } from "@/components/india-jurisdiction-map";
import { AnalysisReportDialog } from "@/components/analysis-report-dialog";
import { ReviewStatusBadge, SeverityBadge } from "@/components/severity-badge";
import { getDashboardData, updateAnalysisMeta } from "@/lib/cj-rcr.functions";
import type { ConflictAnalysisRecord, ReviewStatus } from "@/lib/cj-rcr.types";

const dashboardQueryOptions = queryOptions({
  queryKey: ["cj-rcr", "dashboard"],
  queryFn: () => getDashboardData(),
});

export const Route = createFileRoute("/dashboard")({
  loader: ({ context }) => context.queryClient.ensureQueryData(dashboardQueryOptions),
  head: () => ({
    meta: [
      { title: "Regulatory Intelligence Dashboard — CJ-RCR" },
      {
        name: "description",
        content:
          "Live enterprise dashboard tracking indexed Indian Central and State legislation, cross-jurisdictional conflicts, legal reviews, saved reports, and regulatory updates.",
      },
      { property: "og:title", content: "Regulatory Intelligence Dashboard — CJ-RCR" },
      {
        property: "og:description",
        content:
          "Real-time database telemetry across Indian Central and State statutory conflicts and compliance reviews.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { data } = useSuspenseQuery(dashboardQueryOptions);
  const queryClient = useQueryClient();
  const updateMetaFn = useServerFn(updateAnalysisMeta);
  const [selectedAnalysis, setSelectedAnalysis] = useState<ConflictAnalysisRecord | null>(null);
  const [stateFilter, setStateFilter] = useState<string | null>(null);

  const updateMutation = useMutation({
    mutationFn: (vars: { id: string; reviewStatus?: ReviewStatus; isSavedReport?: boolean }) =>
      updateMetaFn({ data: vars }),
    onSuccess: (updated) => {
      setSelectedAnalysis((prev) => (prev && prev.id === updated.id ? updated : prev));
      queryClient.invalidateQueries({ queryKey: ["cj-rcr"] });
      toast.success("Analysis record updated in database.");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Could not update record.");
    },
  });

  const filteredAnalyses = stateFilter
    ? data.recentAnalyses.filter((a) => a.state_name === stateFilter)
    : data.recentAnalyses;

  const kpis = [
    {
      label: "Total Indexed Legislation",
      value: data.metrics.totalLegislation,
      sub: `${data.metrics.centralRegulations} Central · ${data.metrics.stateRegulations} State`,
      icon: BookOpen,
    },
    {
      label: "Conflicts Detected",
      value: data.metrics.conflictsDetected,
      sub: `${data.metrics.resolvedCount} resolved across jurisdictions`,
      icon: AlertTriangle,
    },
    {
      label: "Pending Legal Reviews",
      value: data.metrics.pendingLegalReviews,
      sub: "Awaiting counsel sign-off",
      icon: Clock,
    },
    {
      label: "Saved Reports",
      value: data.metrics.savedReports,
      sub: `${data.metrics.regulatoryUpdates} live gazette updates`,
      icon: FileCheck2,
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-20">
      <section className="surface-midnight border-b border-navy-foreground/10 py-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
              Live Database Command Center
            </p>
            <h1 className="mt-2 font-display text-3xl font-medium tracking-tight text-navy-foreground sm:text-4xl">
              Regulatory Conflict Dashboard
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-navy-muted">
              Every count, chart, and jurisdiction metric below is queried directly from CJ-RCR&apos;s
              PostgreSQL statutory ledger.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild variant="gold">
              <Link to="/analyzer">
                New Conflict Analysis <ArrowUpRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="hero-outline">
              <Link to="/constitutional">Constitutional Engine</Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-8 px-4 pt-8 sm:px-6 lg:px-8">
        {/* KPI Strip */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-2xl border border-border bg-card p-5 shadow-xs transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-muted-foreground">{kpi.label}</p>
                <div className="flex size-8 items-center justify-center rounded-lg bg-royal-soft text-royal">
                  <kpi.icon className="size-4" />
                </div>
              </div>
              <p className="mt-3 font-mono text-3xl font-semibold tracking-tight text-foreground">
                {kpi.value}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{kpi.sub}</p>
            </div>
          ))}
        </div>

        {/* Compliance Overview Banner */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-xs">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-widest text-royal">
                  Compliance Overview
                </span>
                <ShieldCheck className="size-4 text-severity-resolved" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-mono text-4xl font-semibold text-foreground">
                  {data.metrics.complianceReadinessScore}%
                </span>
                <span className="text-xs text-muted-foreground">Resolution Readiness</span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-royal transition-all"
                  style={{ width: `${data.metrics.complianceReadinessScore}%` }}
                />
              </div>
              <div className="mt-5 space-y-2.5">
                {[
                  {
                    label: "Resolved",
                    count: data.metrics.resolvedCount,
                    tone: "bg-severity-resolved",
                  },
                  {
                    label: "Under Counsel Review",
                    count: data.recentAnalyses.filter(
                      (a) => a.review_status === "Under Counsel Review",
                    ).length,
                    tone: "bg-royal",
                  },
                  {
                    label: "Pending Review",
                    count: data.recentAnalyses.filter((a) => a.review_status === "Pending Review")
                      .length,
                    tone: "bg-gold",
                  },
                  {
                    label: "Escalated",
                    count: data.recentAnalyses.filter((a) => a.review_status === "Escalated")
                      .length,
                    tone: "bg-severity-critical",
                  },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <span className={`size-2 rounded-full ${row.tone}`} />
                      {row.label}
                    </span>
                    <span className="font-mono font-semibold text-foreground">{row.count}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4 text-xs">
              <div>
                <p className="text-muted-foreground">Central Regulations</p>
                <p className="mt-0.5 flex items-center gap-1.5 font-mono text-base font-semibold text-foreground">
                  <Landmark className="size-3.5 text-royal" /> {data.metrics.centralRegulations}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">State Regulations</p>
                <p className="mt-0.5 flex items-center gap-1.5 font-mono text-base font-semibold text-foreground">
                  <Scale className="size-3.5 text-gold" /> {data.metrics.stateRegulations}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs lg:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-royal">
                  India Jurisdiction Map
                </p>
                <h2 className="text-base font-semibold text-foreground">
                  State-Wise Statutory Index & Conflict Density
                </h2>
              </div>
              {stateFilter && (
                <Button size="sm" variant="outline" onClick={() => setStateFilter(null)}>
                  Clear filter: {stateFilter}
                </Button>
              )}
            </div>
            <IndiaJurisdictionMap
              coverage={data.stateCoverage}
              onSelectState={(st) => setStateFilter(st)}
            />
          </div>
        </div>

        {/* Interactive Charts */}
        <DashboardCharts data={data} />

        {/* Analyses, Saved Reports, Pending Reviews + Regulatory Updates Timeline */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs lg:col-span-2">
            <Tabs defaultValue="recent">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                <div>
                  <h2 className="text-base font-semibold text-foreground">
                    Conflict Analyses & Counsel Queue
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {stateFilter
                      ? `Filtered to ${stateFilter} (${filteredAnalyses.length} records)`
                      : "Inspect full reports, save briefings, or update review status"}
                  </p>
                </div>
                <TabsList>
                  <TabsTrigger value="recent">Recent ({filteredAnalyses.length})</TabsTrigger>
                  <TabsTrigger value="pending">
                    Pending ({data.pendingReviewsList.length})
                  </TabsTrigger>
                  <TabsTrigger value="saved">
                    Saved Reports ({data.savedReportsList.length})
                  </TabsTrigger>
                </TabsList>
              </div>

              {(
                [
                  { key: "recent", rows: filteredAnalyses },
                  { key: "pending", rows: data.pendingReviewsList },
                  { key: "saved", rows: data.savedReportsList },
                ] as const
              ).map((tab) => (
                <TabsContent key={tab.key} value={tab.key} className="mt-4 space-y-3">
                  {tab.rows.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border py-10 text-center text-xs text-muted-foreground">
                      No records match this view yet. Run a comparison in the Conflict Analyzer to add one.
                    </div>
                  ) : (
                    tab.rows.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-background/60 p-4 transition-colors hover:border-royal/40 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <SeverityBadge severity={item.severity} />
                            <ReviewStatusBadge status={item.review_status} />
                            <span className="font-mono text-[11px] text-muted-foreground">
                              {item.state_name ?? "Central"} · {item.sector}
                            </span>
                          </div>
                          <p className="truncate text-sm font-semibold text-foreground">
                            {item.title}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Prevailing: <span className="font-medium text-foreground">{item.prevailing_authority}</span> ·{" "}
                            {item.dominant_doctrine}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            aria-label={item.is_saved_report ? "Remove from saved reports" : "Save report"}
                            onClick={() =>
                              updateMutation.mutate({
                                id: item.id,
                                isSavedReport: !item.is_saved_report,
                              })
                            }
                            disabled={updateMutation.isPending}
                          >
                            {item.is_saved_report ? (
                              <BookmarkCheck className="size-4 text-royal" />
                            ) : (
                              <Bookmark className="size-4 text-muted-foreground" />
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedAnalysis(item)}
                          >
                            <Eye className="size-3.5" /> Inspect
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </TabsContent>
              ))}
            </Tabs>
          </div>

          {/* Live Regulatory Updates Timeline */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-royal">
                  Gazette Activity Timeline
                </p>
                <h2 className="text-base font-semibold text-foreground">Regulatory Updates</h2>
              </div>
              <Bell className="size-4 text-gold" />
            </div>

            <ol className="mt-4 space-y-4">
              {data.regulatoryUpdates.map((upd) => (
                <li key={upd.id} className="relative border-l-2 border-border pl-4">
                  <span
                    className={
                      upd.conflict_risk
                        ? "absolute -left-[5px] top-1.5 size-2 rounded-full bg-severity-critical"
                        : "absolute -left-[5px] top-1.5 size-2 rounded-full bg-royal"
                    }
                  />
                  <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
                    <span className="font-mono text-muted-foreground">{upd.published_date}</span>
                    <span className="font-medium text-royal">
                      {upd.state_name ?? "Central"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold leading-snug text-foreground">
                    {upd.title}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                    {upd.summary}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2 text-[10px]">
                    <span className="rounded bg-secondary px-1.5 py-0.5 text-muted-foreground">
                      {upd.authority}
                    </span>
                    {upd.conflict_risk && (
                      <span className="inline-flex items-center gap-1 font-medium text-severity-critical">
                        <CheckCircle2 className="size-3" /> Conflict Triggered
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      <AnalysisReportDialog
        analysis={selectedAnalysis}
        open={selectedAnalysis !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedAnalysis(null);
        }}
        isUpdating={updateMutation.isPending}
        onToggleSave={(record) =>
          updateMutation.mutate({ id: record.id, isSavedReport: !record.is_saved_report })
        }
        onChangeStatus={(record, status) =>
          updateMutation.mutate({ id: record.id, reviewStatus: status })
        }
      />
    </div>
  );
}