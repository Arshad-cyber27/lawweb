import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Compass, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LegalIntelligenceViz } from "@/components/legal-intelligence-viz";
import { LandingSections } from "@/components/landing-sections";
import { getLandingStats } from "@/lib/cj-rcr.functions";

const landingStatsQueryOptions = queryOptions({
  queryKey: ["cj-rcr", "landing-stats"],
  queryFn: () => getLandingStats(),
});

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(landingStatsQueryOptions),
  head: () => ({
    meta: [
      { title: "CJ-RCR — Where Laws Meet Intelligence. Where Conflicts Find Clarity." },
      {
        name: "description",
        content:
          "An advanced AI-powered platform designed to identify, analyze and resolve regulatory conflicts between Central and State legislation across India.",
      },
      {
        property: "og:title",
        content: "CJ-RCR — Cross-Jurisdictional Regulation Conflict Resolver",
      },
      {
        property: "og:description",
        content:
          "Navigate Legal Complexity. Resolve Regulatory Conflicts. With Intelligence.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { data: stats } = useSuspenseQuery(landingStatsQueryOptions);

  return (
    <div>
      {/* Hero Section */}
      <section className="surface-midnight surface-grid-navy relative overflow-hidden border-b border-navy-foreground/10">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-24">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-navy-elevated/70 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-gold">
              <Sparkles className="size-3.5" />
              Where Laws Meet Intelligence. Where Conflicts Find Clarity.
            </p>

            <h1 className="mt-6 font-display text-4xl font-medium leading-[1.08] tracking-tight text-navy-foreground sm:text-5xl lg:text-6xl">
              Navigate Legal Complexity. Resolve Regulatory Conflicts.{" "}
              <span className="text-gold">With Intelligence.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-navy-muted sm:text-lg">
              An advanced AI-powered platform designed to identify, analyze and resolve regulatory
              conflicts between Central and State legislation across India.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Button asChild variant="gold" size="lg" className="h-12 px-7 text-sm">
                <Link to="/analyzer">
                  Start Analyzing <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="hero-outline" size="lg" className="h-12 px-7 text-sm">
                <a href="#explore-platform">
                  <Compass className="size-4 text-gold" /> Explore Platform
                </a>
              </Button>
            </div>

            {/* Real Live Database Proof Strip */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-navy-foreground/12 pt-6">
              <div>
                <p className="font-mono text-2xl font-semibold text-navy-foreground">
                  {stats.totalLegislation}
                </p>
                <p className="mt-0.5 text-xs text-navy-muted">Indexed Statutes</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-gold">
                  {stats.totalConflicts}
                </p>
                <p className="mt-0.5 text-xs text-navy-muted">Mapped Conflicts</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-navy-foreground">
                  {stats.stateCoverage.length}
                </p>
                <p className="mt-0.5 text-xs text-navy-muted">Active States</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <LegalIntelligenceViz stats={stats} />
          </div>
        </div>
      </section>

      <LandingSections stats={stats} />
    </div>
  );
}
