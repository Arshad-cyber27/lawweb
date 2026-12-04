import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeftRight, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AnalyzerProvisionCard, type ProvisionDraft } from "@/components/analyzer-provision-card";
import { AiConflictReportPanel, StatutorySideBySideDiff } from "@/components/analyzer-diff-results";
import { runConflictAnalysis, searchLegislation, updateAnalysisMeta } from "@/lib/cj-rcr.functions";
import { LEGAL_SECTORS, type ConflictAnalysisRecord, type ReviewStatus } from "@/lib/cj-rcr.types";
import { computeStatutoryDiff, validateComparisonInput } from "@/lib/diff-utils";
import { legislationSource, selectJurisdictionRecord } from "@/lib/legislation-index";

const legislationIndexQueryOptions = queryOptions({
  queryKey: ["cj-rcr", "legislation-index"],
  queryFn: () => searchLegislation({ data: {} }),
});

export const Route = createFileRoute("/analyzer")({
  loader: ({ context }) => context.queryClient.ensureQueryData(legislationIndexQueryOptions),
  head: () => ({
    meta: [
      { title: "Intelligent Conflict Analyzer — CJ-RCR" },
      {
        name: "description",
        content:
          "Compare Indian Central and State Acts, Rules, Notifications, Regulations, and Government Orders side-by-side with PDF/DOCX extraction and AI constitutional conflict resolution.",
      },
      { property: "og:title", content: "Intelligent Conflict Analyzer — CJ-RCR" },
      {
        property: "og:description",
        content:
          "Detect contradictions, overlapping obligations, licensing clashes, and Article 254 repugnancy in seconds.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ConflictAnalyzerPage,
});

function ConflictAnalyzerPage() {
  const { data: legislation } = useSuspenseQuery(legislationIndexQueryOptions);
  const queryClient = useQueryClient();
  const analyzeFn = useServerFn(runConflictAnalysis);
  const updateMetaFn = useServerFn(updateAnalysisMeta);

  const defaultCentral = selectJurisdictionRecord(legislation, "Central");
  const defaultState = selectJurisdictionRecord(legislation, "State");

  const [provisionA, setProvisionA] = useState<ProvisionDraft>(() => ({
    title: defaultCentral ? `${defaultCentral.title} — ${defaultCentral.section_number}` : "",
    instrumentType: defaultCentral?.instrument_type ?? "Central Act",
    jurisdiction: "Central (Union of India)",
    stateName: null,
    text: defaultCentral?.full_text ?? "",
    ...(defaultCentral ? legislationSource(defaultCentral) : {}),
  }));

  const [provisionB, setProvisionB] = useState<ProvisionDraft>(() => ({
    title: defaultState ? `${defaultState.title} — ${defaultState.section_number}` : "",
    instrumentType: defaultState?.instrument_type ?? "State Act",
    jurisdiction: defaultState?.state_name ?? "State",
    stateName: defaultState?.state_name ?? null,
    text: defaultState?.full_text ?? "",
    ...(defaultState ? legislationSource(defaultState) : {}),
  }));

  const [sector, setSector] = useState<string>(defaultCentral?.sector ?? "Labour & Employment");
  const [result, setResult] = useState<ConflictAnalysisRecord | null>(null);

  const diff = useMemo(
    () => computeStatutoryDiff(provisionA.text, provisionB.text),
    [provisionA.text, provisionB.text],
  );

  const presets = [
    {
      label: "DPDP Act / Tamil Nadu healthcare registration",
      a: "GAZ-DPDP-2023-S38",
      b: "GAZ-TN-HEALTH-2023-R14",
    },
    {
      label: "Central / State commencement notifications",
      a: "GAZ-DPDP-2025-N843",
      b: "GAZ-TN-PLAN-2025-N166",
    },
  ];

  const applyPreset = (codeA: string, codeB: string) => {
    const itemA = legislation.find((l) => l.short_code === codeA);
    const itemB = legislation.find((l) => l.short_code === codeB);
    if (!itemA || !itemB) return;
    setProvisionA({
      title: `${itemA.title} — ${itemA.section_number}`,
      instrumentType: itemA.instrument_type,
      jurisdiction:
        itemA.jurisdiction_level === "Central"
          ? "Central (Union of India)"
          : (itemA.state_name ?? "State"),
      stateName: itemA.state_name,
      text: itemA.full_text,
      ...legislationSource(itemA),
    });
    setProvisionB({
      title: `${itemB.title} — ${itemB.section_number}`,
      instrumentType: itemB.instrument_type,
      jurisdiction:
        itemB.jurisdiction_level === "Central"
          ? "Central (Union of India)"
          : (itemB.state_name ?? "State"),
      stateName: itemB.state_name,
      text: itemB.full_text,
      ...legislationSource(itemB),
    });
    setSector(itemA.sector);
    setResult(null);
    toast.info(`Loaded preset: ${itemA.short_code} vs. ${itemB.short_code}`);
  };

  const analyzeMutation = useMutation({
    mutationFn: () =>
      analyzeFn({
        data: {
          sourceATitle: provisionA.title,
          sourceAType: provisionA.instrumentType,
          sourceAJurisdiction: provisionA.jurisdiction,
          sourceAText: provisionA.text,
          sourceBTitle: provisionB.title,
          sourceBType: provisionB.instrumentType,
          sourceBJurisdiction: provisionB.jurisdiction,
          sourceBText: provisionB.text,
          stateName: provisionB.stateName ?? provisionA.stateName,
          sector,
        },
      }),
    onSuccess: (saved) => {
      setResult(saved);
      queryClient.invalidateQueries({ queryKey: ["cj-rcr"] });
      toast.success("AI Conflict Analysis complete and saved to live ledger.");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Conflict analysis failed.");
    },
  });

  const updateMetaMutation = useMutation({
    mutationFn: (vars: { id: string; reviewStatus?: ReviewStatus; isSavedReport?: boolean }) =>
      updateMetaFn({ data: vars }),
    onSuccess: (updated) => {
      setResult(updated);
      queryClient.invalidateQueries({ queryKey: ["cj-rcr"] });
      toast.success("Report status saved.");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Update failed.");
    },
  });

  const handleRunAnalysis = () => {
    const validationError = validateComparisonInput({
      sourceATitle: provisionA.title,
      sourceAText: provisionA.text,
      sourceBTitle: provisionB.title,
      sourceBText: provisionB.text,
    });
    if (validationError) {
      toast.error(validationError);
      return;
    }
    analyzeMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <section className="surface-midnight border-b border-navy-foreground/10 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
            CJ-RCR Centrepiece Workspace
          </p>
          <h1 className="mt-2 font-display text-3xl font-medium tracking-tight text-navy-foreground sm:text-4xl">
            Intelligent Conflict Analyzer
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-navy-muted">
            Compare Central Acts, State Acts, Rules, Notifications, Regulations, Government Orders,
            and individual sections via live legal database search, PDF/DOCX upload, or direct
            entry.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-navy-muted">
              Quick Load Pairs:
            </span>
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => applyPreset(p.a, p.b)}
                className="rounded-full border border-navy-foreground/15 bg-navy-elevated/70 px-3 py-1 text-xs text-navy-foreground transition-colors hover:border-gold hover:text-gold cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-6 px-4 pt-8 sm:px-6 lg:px-8">
        {/* Dual Provision Inputs */}
        <div className="grid gap-6 lg:grid-cols-2">
          <AnalyzerProvisionCard
            sideLabel="Provision A (Central / Primary Instrument)"
            accent="royal"
            draft={provisionA}
            onChange={setProvisionA}
            legislation={legislation}
            defaultJurisdictionFilter="Central"
          />
          <AnalyzerProvisionCard
            sideLabel="Provision B (State / Counterpart Instrument)"
            accent="gold"
            draft={provisionB}
            onChange={setProvisionB}
            legislation={legislation}
            defaultJurisdictionFilter="State"
          />
        </div>

        {/* Action Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 shadow-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-medium text-muted-foreground">Regulatory Sector:</span>
            <Select value={sector} onValueChange={setSector}>
              <SelectTrigger className="w-[220px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LEGAL_SECTORS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setProvisionA(provisionB);
                setProvisionB(provisionA);
              }}
            >
              <ArrowLeftRight className="size-3.5" /> Swap Provisions
            </Button>
          </div>

          <Button
            type="button"
            variant="royal"
            size="lg"
            disabled={analyzeMutation.isPending}
            onClick={handleRunAnalysis}
            className="min-w-[230px]"
          >
            {analyzeMutation.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Running Constitutional & Conflict AI...
              </>
            ) : (
              <>
                <Sparkles className="size-4 text-gold" /> Analyze Regulatory Conflict
              </>
            )}
          </Button>
        </div>

        {/* Live Side-by-Side Diff View */}
        {provisionA.text.trim().length > 0 && provisionB.text.trim().length > 0 && (
          <StatutorySideBySideDiff
            titleA={provisionA.title}
            titleB={provisionB.title}
            diff={diff}
          />
        )}

        {/* AI Conflict Report */}
        {result && (
          <AiConflictReportPanel
            analysis={result}
            isUpdating={updateMetaMutation.isPending}
            onToggleSave={() =>
              updateMetaMutation.mutate({
                id: result.id,
                isSavedReport: !result.is_saved_report,
              })
            }
            onChangeStatus={(status) =>
              updateMetaMutation.mutate({ id: result.id, reviewStatus: status })
            }
          />
        )}
      </div>
    </div>
  );
}
