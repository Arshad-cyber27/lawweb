import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { LogIn, LogOut, Menu, Scale, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { useAccount } from "@/components/account-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/" as const, label: "Platform" },
  { to: "/dashboard" as const, label: "Dashboard" },
  { to: "/analyzer" as const, label: "Conflict Analyzer" },
  { to: "/constitutional" as const, label: "Constitutional Engine" },
];

export function CjRcrShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, loading, signOut } = useAccount();
  const accountControl = user ? (
    <Button variant="hero-outline" size="sm" disabled={loading} onClick={async () => {
      try { await signOut(); setMobileOpen(false); }
      catch { toast.error("Could not sign out. Please try again."); }
    }}><LogOut className="size-3.5" />Sign out</Button>
  ) : (
    <Button asChild variant="hero-outline" size="sm" disabled={loading}>
      <Link to="/auth" onClick={() => setMobileOpen(false)}><LogIn className="size-3.5" />Sign in</Link>
    </Button>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="glass-nav sticky top-0 z-50">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="flex size-9 items-center justify-center rounded-lg border border-gold/40 bg-navy-elevated text-gold shadow-sm transition-colors group-hover:border-gold">
              <Scale className="size-4.5" />
            </div>
            <div className="leading-tight">
              <span className="block font-mono text-sm font-semibold tracking-[0.14em] text-navy-foreground">
                CJ-RCR
              </span>
              <span className="hidden text-[10px] tracking-wide text-navy-muted sm:block">
                Legal Intelligence Platform
              </span>
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-navy-surface text-gold"
                      : "text-navy-muted hover:bg-navy-elevated/70 hover:text-navy-foreground",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            {accountControl}
            <Button asChild variant="gold" size="sm">
              <Link to="/analyzer">
                <Sparkles className="size-3.5" /> Start Analyzing
              </Link>
            </Button>
          </div>

          <Button
            variant="ghost"
            size="icon"
            type="button"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex size-9 items-center justify-center rounded-lg border border-navy-foreground/15 text-navy-foreground md:hidden"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>

        {mobileOpen && (
          <div className="border-t border-navy-foreground/10 bg-navy-deep px-4 pb-5 pt-3 md:hidden">
            <nav className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const active = pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "rounded-lg px-3 py-2.5 text-sm font-medium",
                      active ? "bg-navy-surface text-gold" : "text-navy-muted",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="mt-3">{accountControl}</div>
            <Button asChild variant="gold" className="mt-3 w-full">
              <Link to="/analyzer" onClick={() => setMobileOpen(false)}>
                <Sparkles className="size-4" /> Start Analyzing
              </Link>
            </Button>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="surface-midnight border-t border-navy-foreground/10">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-lg border border-gold/40 bg-navy-elevated text-gold">
                  <Scale className="size-4.5" />
                </div>
                <div>
                  <p className="font-mono text-sm font-semibold tracking-[0.14em] text-navy-foreground">
                    CJ-RCR
                  </p>
                  <p className="text-[11px] text-navy-muted">
                    Cross-Jurisdictional Regulation Conflict Resolver
                  </p>
                </div>
              </div>
              <p className="mt-4 max-w-sm font-display text-lg italic text-gold">
                &ldquo;Where Laws Meet Intelligence. Where Conflicts Find Clarity.&rdquo;
              </p>
              <p className="mt-3 max-w-md text-xs leading-relaxed text-navy-muted">
                Enterprise legal intelligence built for Indian General Counsel, regulatory affairs
                teams, and constitutional practitioners navigating Union and State statutes.
              </p>
            </div>

            <div className="md:col-span-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-gold">
                Platform Modules
              </p>
              <ul className="mt-3 space-y-2 text-xs text-navy-muted">
                <li>
                  <Link to="/analyzer" className="hover:text-navy-foreground transition-colors">
                    Intelligent Conflict Analyzer
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard" className="hover:text-navy-foreground transition-colors">
                    Regulatory Command Dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    to="/constitutional"
                    className="hover:text-navy-foreground transition-colors"
                  >
                    Constitutional Intelligence Engine
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-gold">
                Jurisprudential Scope
              </p>
              <p className="mt-3 text-xs leading-relaxed text-navy-muted">
                Covers Central Acts, State Acts, Central &amp; State Rules, Notifications,
                Regulations, Government Orders, Articles 245–254, Seventh Schedule Lists I–III, and
                Supreme Court constitutional precedents across India.
              </p>
            </div>
          </div>

          <div className="gold-divider my-8 h-px w-full opacity-50" />

          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-navy-muted">
            <p>© {new Date().getFullYear()} CJ-RCR Legal Intelligence. All rights reserved.</p>
            <p className="font-mono text-[11px]">
              AI-assisted legal research · Verify final opinions with enrolled Indian counsel
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}