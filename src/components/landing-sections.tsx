import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Cpu,
  FileSearch,
  Gavel,
  GitCompare,
  Landmark,
  Lock,
  Scale,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { IndiaJurisdictionMap } from "@/components/india-jurisdiction-map";
import { SeverityBadge } from "@/components/severity-badge";
import type { LandingStatsData } from "@/lib/cj-rcr.types";

const CAPABILITIES = [
  {
    icon: GitCompare,
    title: "Side-by-Side Statutory Diffing",
    description:
      "Compare Central Acts, State Acts, Rules, Notifications, Regulations, and Government Orders with real-time clause divergence and numeric cap detection.",
  },
  {
    icon: Scale,
    title: "Article 246 & 254 Repugnancy Engine",
    description:
      "Automatically classify legislative competence across Union, State, and Concurrent Lists and test repugnancy including Article 254(2) Presidential Assent.",
  },
  {
    icon: FileSearch,
    title: "PDF, DOCX & Gazette Ingestion",
    description:
      "Extract clauses directly from uploaded PDF notifications, Word drafts, or search our indexed Indian statutory corpus without manual retyping.",
  },
  {
    icon: Gavel,
    title: "Supreme Court Precedent Grounding",
    description:
      "Every conflict opinion cites controlling constitutional jurisprudence — Deep Chand, M. Karunanidhi, F.N. Balsara, and Nedumpilli Finance.",
  },
  {
    icon: Building2,
    title: "Multi-State Compliance Command",
    description:
      "Monitor pending counsel reviews, track state-level gazette updates, and export structured board-ready legal conflict reports.",
  },
  {
    icon: ShieldCheck,
    title: "Licensing & Reporting Clash Alerts",
    description:
      "Isolate duplicate registrations, contradictory filing deadlines, divergent pricing caps, and overlapping financial levies before enforcement hits.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Ingest & Pair Instruments",
    detail:
      "Select from indexed Central and State statutes, upload PDF/DOCX gazettes, or paste specific sections side by side.",
  },
  {
    step: "02",
    title: "Clause-Level Divergence Scan",
    detail:
      "CJ-RCR highlights non-obstante clauses, prohibitions, licensing mandates, percentage ceilings, and reporting timeline mismatches.",
  },
  {
    step: "03",
    title: "Constitutional Competence Test",
    detail:
      "Maps both provisions to the Seventh Schedule and applies Pith & Substance, Occupied Field, and Article 254 repugnancy doctrines.",
  },
  {
    step: "04",
    title: "Counsel-Ready Resolution",
    detail:
      "Outputs prevailing authority, controlling Supreme Court precedents, actionable compliance steps, and saves directly to your dashboard.",
  },
];

const FAQS = [
  {
    q: "What types of Indian legal instruments can CJ-RCR compare?",
    a: "CJ-RCR compares Central Acts, State Acts, Central Rules, State Rules, Notifications, Regulations, Government Orders, and individual statutory sections — via our indexed database, PDF/DOCX uploads, or manual text input.",
  },
  {
    q: "How does the Constitutional Intelligence Engine handle Concurrent List conflicts?",
    a: "When both Parliament and a State Legislature act on a Seventh Schedule List III entry, CJ-RCR evaluates the three-prong Deep Chand repugnancy test, checks whether the State statute received Presidential Assent under Article 254(2), and notes Parliament's overriding proviso.",
  },
  {
    q: "Are the Dashboard figures live or static placeholders?",
    a: "Every metric on the Dashboard — indexed legislation counts, Central vs. State breakdowns, detected conflicts, pending legal reviews, saved reports, and gazette updates — is queried directly from CJ-RCR's live PostgreSQL database.",
  },
  {
    q: "How does CJ-RCR protect confidential legal drafts and uploaded documents?",
    a: "Uploaded PDF and DOCX files are parsed locally in your browser before analysis, and AI legal evaluations run through zero-data-retention model endpoints so draft compliance memos are never retained for model training.",
  },
];

export function LandingSections({ stats }: { stats: LandingStatsData }) {
  return (
    <div className="bg-background">
      {/* 1. Platform Capabilities */}
      <section id="explore-platform" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-royal">
            Platform Capabilities
          </p>
          <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
            Precision Legal Intelligence Built for Federal Complexity
          </h2>
          <p className="mt-3 text-base text-muted-foreground">
            Purpose-engineered to reconcile India&apos;s multi-tier regulatory matrix across Parliament,
            central regulators, and 28 States &amp; 8 Union Territories.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {CAPABILITIES.map((cap) => (
            <div
              key={cap.title}
              className="group rounded-2xl border border-border bg-card p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-royal/40 hover:shadow-md"
            >
              <div className="flex size-11 items-center justify-center rounded-xl bg-royal-soft text-royal transition-colors group-hover:bg-navy-deep group-hover:text-gold">
                <cap.icon className="size-5" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-foreground">{cap.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {cap.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. How CJ-RCR Works */}
      <section className="border-y border-border bg-secondary/45 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-royal">
                How CJ-RCR Works
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
                From Conflicting Clauses to Constitutional Clarity in Four Stages
              </h2>
            </div>
            <Button asChild variant="navy">
              <Link to="/analyzer">
                Launch Conflict Analyzer <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item) => (
              <div key={item.step} className="rounded-2xl border border-border bg-card p-6">
                <span className="font-mono text-xs font-semibold tracking-[0.2em] text-royal">
                  STAGE {item.step}
                </span>
                <h3 className="mt-3 text-base font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Constitutional Intelligence */}
      <section className="surface-midnight py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                Constitutional Intelligence
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-navy-foreground sm:text-4xl">
                Grounded in Articles 245–254 &amp; Seventh Schedule Jurisprudence
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-navy-muted sm:text-base">
                Ordinary text diff tools spot wording differences; CJ-RCR determines which law
                constitutionally prevails. Test Union List supremacy, Concurrent List repugnancy,
                Presidential Assent exceptions, and Article 301 freedom of inter-state commerce.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {[
                  "Article 246 Hierarchy",
                  "Article 254 Repugnancy",
                  "Pith & Substance",
                  "Occupied Field",
                  "Harmonious Construction",
                  "Territorial Nexus",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-gold/30 bg-navy-elevated/80 px-3 py-1 font-mono text-xs text-gold"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="mt-8">
                <Button asChild variant="gold">
                  <Link to="/constitutional">
                    Open Constitutional Engine <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-6">
              {[
                {
                  list: "LIST I",
                  name: "Union List",
                  entries: "Banking, RBI, Telecom, Data Residuary (Art. 248)",
                  rule: "Exclusive Parliamentary Primacy",
                },
                {
                  list: "LIST II",
                  name: "State List",
                  entries: "Public Health, Betting & Gambling, Money-Lending",
                  rule: "Exclusive State Domain (Art. 246(3))",
                },
                {
                  list: "LIST III",
                  name: "Concurrent List",
                  entries: "Labour Welfare, Real Estate, Vehicles, Food Safety",
                  rule: "Art. 254 Repugnancy & Assent Test",
                },
              ].map((col) => (
                <div key={col.list} className="glass-navy rounded-2xl p-5">
                  <p className="font-mono text-xs font-semibold tracking-[0.18em] text-gold">
                    {col.list}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold text-navy-foreground">{col.name}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-navy-muted">{col.entries}</p>
                  <p className="mt-4 border-t border-navy-foreground/10 pt-3 font-mono text-[11px] text-royal-bright">
                    {col.rule}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. AI Legal Research — Live Featured Conflicts from DB */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-royal">
              AI Legal Research
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
              Live Conflict Resolutions from the CJ-RCR Ledger
            </h2>
          </div>
          <Button asChild variant="outline">
            <Link to="/dashboard">
              View All {stats.totalConflicts} Analyses <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {stats.featuredAnalyses.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <SeverityBadge severity={item.severity} />
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {item.state_name ?? "Central"}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-semibold leading-snug text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                  {item.executive_summary}
                </p>
              </div>
              <div className="mt-5 border-t border-border pt-4 text-xs">
                <p className="font-mono text-[10px] uppercase tracking-wider text-royal">
                  {item.dominant_doctrine}
                </p>
                <p className="mt-1 font-medium text-foreground">
                  Prevailing: {item.prevailing_authority}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. India-Wide Regulatory Coverage */}
      <section className="border-y border-border bg-secondary/45 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-royal">
              India-Wide Regulatory Coverage
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
              Real-Time Statutory Telemetry Across Indian States
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Select any jurisdiction marker to inspect live database counts for State Acts, Rules,
              Government Orders, and Central conflict exposures.
            </p>
          </div>
          <IndiaJurisdictionMap coverage={stats.stateCoverage} />
        </div>
      </section>

      {/* 6. Enterprise Compliance & 7. Security and Reliability */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-8 shadow-xs">
            <div className="flex size-11 items-center justify-center rounded-xl bg-royal-soft text-royal">
              <Landmark className="size-5" />
            </div>
            <p className="mt-5 font-mono text-xs uppercase tracking-[0.18em] text-royal">
              Enterprise Compliance
            </p>
            <h3 className="mt-2 font-display text-2xl font-medium text-foreground">
              Built for Legal Ops, General Counsel &amp; Regulated Industries
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
              {[
                "Structured counsel review workflow: Pending, Under Review, Escalated, and Resolved states.",
                "Board-ready Markdown & structured statutory citation exports for external counsel sign-off.",
                "Sector coverage spanning FinTech, Labour & Gig Economy, Data Protection, Healthcare, Real Estate, and Environment.",
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-royal" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="surface-midnight rounded-2xl p-8">
            <div className="flex size-11 items-center justify-center rounded-xl border border-gold/30 bg-navy-elevated text-gold">
              <Lock className="size-5" />
            </div>
            <p className="mt-5 font-mono text-xs uppercase tracking-[0.18em] text-gold">
              Security &amp; Reliability
            </p>
            <h3 className="mt-2 font-display text-2xl font-medium text-navy-foreground">
              Zero-Retention Inference &amp; Verifiable Audit Trails
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-navy-muted">
              {[
                "Zero-data-retention AI inference ensures confidential draft statutes and opinions are never used for training.",
                "Client-side PDF and DOCX extraction keeps raw files inside your browser before clause submission.",
                "Strict schema-validated server execution with persistent PostgreSQL audit records and verifiable citations.",
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <Sparkles className="mt-0.5 size-4 shrink-0 text-gold" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 8. Frequently Asked Questions */}
      <section className="border-t border-border bg-secondary/35 py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-royal">
              Frequently Asked Questions
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium text-foreground sm:text-4xl">
              Everything Legal Teams Ask About CJ-RCR
            </h2>
          </div>

          <Accordion
            type="single"
            collapsible
            className="mt-10 rounded-2xl border border-border bg-card px-6"
          >
            {FAQS.map((item, idx) => (
              <AccordionItem key={idx} value={`faq-${idx}`}>
                <AccordionTrigger className="text-left text-sm font-semibold text-foreground sm:text-base">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          <div className="mt-14 surface-midnight rounded-2xl p-8 text-center sm:p-10">
            <div className="mx-auto flex size-11 items-center justify-center rounded-xl border border-gold/30 bg-navy-elevated text-gold">
              <Cpu className="size-5" />
            </div>
            <h3 className="mt-4 font-display text-2xl font-medium text-navy-foreground sm:text-3xl">
              Ready to Resolve Cross-Jurisdictional Conflicts?
            </h3>
            <p className="mx-auto mt-2 max-w-xl text-sm text-navy-muted">
              Upload a Gazette PDF, compare Central and State provisions side by side, and receive a
              constitutional assessment in seconds.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button asChild variant="gold" size="lg">
                <Link to="/analyzer">
                  Start Analyzing Now <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="hero-outline" size="lg">
                <Link to="/dashboard">
                  <BookOpen className="size-4" /> Open Live Dashboard
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}