import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  BookOpen,
  CheckCircle2,
  Gavel,
  Landmark,
  Loader2,
  Scale,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getConstitutionalData,
  runConstitutionalEvaluation,
} from "@/lib/cj-rcr.functions";
import type { ConstitutionalEvaluationRecord } from "@/lib/cj-rcr.types";
import { cn } from "@/lib/utils";

const constitutionalQueryOptions = queryOptions({
  queryKey: ["cj-rcr", "constitutional"],
  queryFn: () => getConstitutionalData(),
});

export const Route = createFileRoute("/constitutional")({
  loader: ({ context }) => context.queryClient.ensureQueryData(constitutionalQueryOptions),
  head: () => ({
    meta: [
      { title: "Constitutional Intelligence Engine — CJ-RCR" },
      {
        name: "description",
        content:
          "Analyze Indian Constitutional Articles 245–254, Seventh Schedule Union/State/Concurrent Lists, repugnancy & pith-and-substance doctrines, and landmark Supreme Court precedents.",
      },
      { property: "og:title", content: "Constitutional Intelligence Engine — CJ-RCR" },
      {
        property: "og:description",
        content:
          "AI-assisted Indian constitutional competence and Article 254 repugnancy testing backed by Supreme Court jurisprudence.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ConstitutionalEnginePage,
});

function ConstitutionalEnginePage() {
  const { data } = useSuspenseQuery(constitutionalQueryOptions);
  const queryClient = useQueryClient();
  const evaluateFn = useServerFn(runConstitutionalEvaluation);

  const [selectedArticle, setSelectedArticle] = useState<string>(
    data.provisions[0]?.article_number ?? "Article 246",
  );
  const [centralSubject, setCentralSubject] = useState(
    "Digital Personal Data Protection Act, 2023 (Sections 16 & 38) — Cross-border personal data transfers permitted unless restricted by Central notification.",
  );
  const [stateSubject, setStateSubject] = useState(
    "State Digital Health Data Localization Mandate — Requires exclusive storage of clinical health records inside State borders and prohibits cross-border transfer without State Health Authority permission.",
  );
  const [presidentialAssent, setPresidentialAssent] = useState(false);
  const [latestEval, setLatestEval] = useState<ConstitutionalEvaluationRecord | null>(
    data.evaluations[0] ?? null,
  );

  const activeProvision =
    data.provisions.find((p) => p.article_number === selectedArticle) ?? data.provisions[0];

  const evalMutation = useMutation({
    mutationFn: () =>
      evaluateFn({
        data: {
          centralSubject,
          stateSubject,
          presidentialAssent,
        },
      }),
    onSuccess: (saved) => {
      setLatestEval(saved);
      queryClient.invalidateQueries({ queryKey: ["cj-rcr", "constitutional"] });
      toast.success("Constitutional competence & repugnancy evaluation complete.");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Constitutional evaluation failed.");
    },
  });

  const handleEvaluate = () => {
    if (centralSubject.trim().length < 10 || stateSubject.trim().length < 10) {
      toast.error("Provide at least 10 characters for both Central and State legislative subjects.");
      return;
    }
    evalMutation.mutate();
  };

  const listGroups = [
    {
      id: "Union List",
      label: "List I — Union List",
      rule: "Exclusive Parliamentary competence under Article 246(1). Prevails notwithstanding List II or III.",
      items: data.legislation.filter((l) => l.seventh_schedule_list === "Union List"),
    },
    {
      id: "State List",
      label: "List II — State List",
      rule: "Exclusive State Legislature competence under Article 246(3), subject to Union & Concurrent primacy.",
      items: data.legislation.filter((l) => l.seventh_schedule_list === "State List"),
    },
    {
      id: "Concurrent List",
      label: "List III — Concurrent List",
      rule: "Shared competence under Article 246(2); conflicts governed by Article 254 repugnancy & Presidential Assent.",
      items: data.legislation.filter((l) => l.seventh_schedule_list === "Concurrent List"),
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-20">
      <section className="surface-midnight border-b border-navy-foreground/10 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
            Indian Federal Jurisprudence
          </p>
          <h1 className="mt-2 font-display text-3xl font-medium tracking-tight text-navy-foreground sm:text-4xl">
            Constitutional Intelligence Engine
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-navy-muted">
            Evaluate legislative competence under Articles 245–254, map Seventh Schedule entries,
            apply Supreme Court doctrines of Pith &amp; Substance and Repugnancy, and verify
            Article 254(2) Presidential Assent effects.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-10 px-4 pt-8 sm:px-6 lg:px-8">
        {/* Interactive AI Repugnancy & Competence Simulator */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm lg:col-span-5">
            <div className="flex items-center gap-2.5 border-b border-border pb-4">
              <div className="flex size-9 items-center justify-center rounded-lg bg-royal-soft text-royal">
                <Scale className="size-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  Article 246 / 254 Competence Tester
                </h2>
                <p className="text-xs text-muted-foreground">
                  Run Deep Chand 3-prong repugnancy &amp; Seventh Schedule AI test
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                  Central Legislation / Parliamentary Subject
                </label>
                <Textarea
                  rows={3}
                  value={centralSubject}
                  onChange={(e) => setCentralSubject(e.target.value)}
                  className="text-xs leading-relaxed"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                  State Legislation / Rule / Executive Order
                </label>
                <Textarea
                  rows={3}
                  value={stateSubject}
                  onChange={(e) => setStateSubject(e.target.value)}
                  className="text-xs leading-relaxed"
                />
              </div>
              <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/45 px-4 py-3">
                <div className="pr-3">
                  <p className="text-xs font-semibold text-foreground">
                    Presidential Assent (Article 254(2))
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Was the State Act reserved for and assented to by the President of India?
                  </p>
                </div>
                <Switch
                  checked={presidentialAssent}
                  onCheckedChange={setPresidentialAssent}
                  aria-label="Presidential Assent under Article 254(2)"
                />
              </div>

              <Button
                type="button"
                variant="royal"
                className="w-full"
                disabled={evalMutation.isPending}
                onClick={handleEvaluate}
              >
                {evalMutation.isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" /> Evaluating Constitutional Validity...
                  </>
                ) : (
                  <>
                    <Sparkles className="size-4 text-gold" /> Run Constitutional Evaluation
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Evaluation Output */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm lg:col-span-7">
            {latestEval ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                          latestEval.repugnancy_detected
                            ? "border-severity-critical/30 bg-severity-critical/12 text-severity-critical"
                            : "border-severity-resolved/30 bg-severity-resolved/12 text-severity-resolved",
                        )}
                      >
                        {latestEval.repugnancy_detected ? (
                          <>
                            <ShieldAlert className="size-3.5" /> Repugnancy / Ultra Vires Detected
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="size-3.5" /> Harmonious Coexistence Possible
                          </>
                        )}
                      </span>
                      <span className="rounded-full bg-secondary px-2.5 py-0.5 font-mono text-[11px] text-foreground">
                        Art. 254(2) Assent: {latestEval.presidential_assent ? "YES" : "NO"}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-2xl font-medium text-foreground">
                      {latestEval.query_title}
                    </h3>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-border bg-secondary/40 p-3.5">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Determined Seventh Schedule List
                    </p>
                    <p className="mt-1 text-sm font-semibold text-royal">
                      {latestEval.determined_list}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-secondary/40 p-3.5">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Prevailing Legal Authority
                    </p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {latestEval.prevailing_law}
                    </p>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-foreground">
                  {latestEval.analysis_summary}
                </p>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-royal">
                      Constitutional Doctrines Applied
                    </p>
                    {latestEval.doctrines_applied.map((doc, idx) => (
                      <div key={idx} className="rounded-xl border border-border bg-background p-3">
                        <p className="text-xs font-semibold text-foreground">{doc.name}</p>
                        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                          {doc.application}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-royal">
                      Supreme Court Precedents Cited
                    </p>
                    {latestEval.precedents_cited.map((prec, idx) => (
                      <div key={idx} className="rounded-xl border border-border bg-background p-3">
                        <p className="text-xs font-semibold text-foreground">{prec.caseName}</p>
                        <p className="font-mono text-[10px] text-royal">{prec.citation}</p>
                        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                          {prec.relevance}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                Submit a Central and State provision to generate a Constitutional Opinion.
              </div>
            )}
          </div>
        </div>

        {/* Constitutional Provisions & Landmark Precedents Explorer */}
        <div className="space-y-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-royal">
              Constitutional Reference Corpus
            </p>
            <h2 className="mt-1 font-display text-2xl font-medium text-foreground sm:text-3xl">
              Key Federal Articles, Doctrines &amp; Landmark Precedents
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-2 lg:col-span-4">
              {data.provisions.map((prov) => {
                const active = prov.article_number === activeProvision?.article_number;
                return (
                  <button
                    key={prov.id}
                    type="button"
                    onClick={() => setSelectedArticle(prov.article_number)}
                    className={cn(
                      "w-full rounded-xl border p-4 text-left transition-all cursor-pointer",
                      active
                        ? "border-royal bg-navy-deep text-navy-foreground shadow-md"
                        : "border-border bg-card text-foreground hover:border-royal/40",
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          "font-mono text-xs font-semibold",
                          active ? "text-gold" : "text-royal",
                        )}
                      >
                        {prov.article_number}
                      </span>
                      <span
                        className={cn(
                          "text-[10px] uppercase tracking-wider",
                          active ? "text-navy-muted" : "text-muted-foreground",
                        )}
                      >
                        {prov.category}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold leading-snug">{prov.title}</p>
                  </button>
                );
              })}
            </div>

            {activeProvision && (
              <div className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-sm lg:col-span-8">
                <div className="border-b border-border pb-4">
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-royal">
                    {activeProvision.article_number} · {activeProvision.category}
                  </span>
                  <h3 className="mt-1 font-display text-2xl font-medium text-foreground">
                    {activeProvision.title}
                  </h3>
                </div>

                <blockquote className="rounded-xl border-l-4 border-gold bg-secondary/50 p-4 text-xs leading-relaxed text-foreground">
                  {activeProvision.constitutional_text}
                </blockquote>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-royal">
                      <BookOpen className="size-3.5" /> Practical Federal Meaning
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {activeProvision.plain_interpretation}
                    </p>
                  </div>
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-royal">
                      <Landmark className="size-3.5" /> Conflict Resolution Rule
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {activeProvision.conflict_resolution_rule}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {activeProvision.key_doctrines.map((d) => (
                    <span
                      key={d}
                      className="rounded-full border border-royal/25 bg-royal-soft px-3 py-1 text-xs font-medium text-royal"
                    >
                      {d}
                    </span>
                  ))}
                </div>

                <div className="space-y-2.5 border-t border-border pt-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-foreground">
                    <Gavel className="size-3.5 text-gold" /> Landmark Supreme Court Precedents
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {activeProvision.landmark_cases.map((c) => (
                      <div key={c.caseName} className="rounded-xl border border-border bg-background p-3.5">
                        <p className="text-xs font-semibold text-foreground">{c.caseName}</p>
                        <p className="font-mono text-[10px] text-royal">
                          {c.citation} ({c.year})
                        </p>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                          {c.holding}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Seventh Schedule Matrix mapped to Real Indexed Legislation */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <Tabs defaultValue="Union List">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-royal">
                  Seventh Schedule Classification
                </p>
                <h2 className="text-lg font-semibold text-foreground">
                  Indexed Legislation Mapped to Constitutional Lists
                </h2>
              </div>
              <TabsList>
                {listGroups.map((g) => (
                  <TabsTrigger key={g.id} value={g.id}>
                    {g.id} ({g.items.length})
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>

            {listGroups.map((g) => (
              <TabsContent key={g.id} value={g.id} className="mt-4 space-y-4">
                <p className="rounded-xl bg-secondary/50 px-4 py-2.5 text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">{g.label}: </span>
                  {g.rule}
                </p>
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {g.items.map((statute) => (
                    <div
                      key={statute.id}
                      className="rounded-xl border border-border bg-background p-4"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-mono font-semibold text-royal">
                          {statute.short_code}
                        </span>
                        <span className="text-muted-foreground">
                          {statute.state_name ?? "Central"}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-semibold leading-snug text-foreground">
                        {statute.title}
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                        {statute.schedule_entry}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                        {statute.summary}
                      </p>
                    </div>
                  ))}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>
    </div>
  );
}