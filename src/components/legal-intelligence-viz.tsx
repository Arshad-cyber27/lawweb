import { useState } from "react";
import { BookOpen, Cpu, Gavel, Landmark, MapPin, ShieldCheck } from "lucide-react";
import type { LandingStatsData } from "@/lib/cj-rcr.types";

interface NodeInfo {
  id: string;
  label: string;
  shortCode: string;
  metric: string;
  detail: string;
  icon: typeof Landmark;
  x: number;
  y: number;
}

export function LegalIntelligenceViz({ stats }: { stats: LandingStatsData }) {
  const nodes: NodeInfo[] = [
    {
      id: "central",
      label: "Central Laws",
      shortCode: "UNION / LIST I & III",
      metric: `${stats.centralCount} Indexed`,
      detail: "Parliamentary Acts, Central Rules, RBI Directions, MeitY & CPCB Notifications.",
      icon: Landmark,
      x: 112,
      y: 78,
    },
    {
      id: "state",
      label: "State Laws",
      shortCode: "STATES / LIST II & III",
      metric: `${stats.stateCount} Indexed`,
      detail: `State Acts, Rules & Executive Orders across ${stats.stateCoverage.length} active Indian jurisdictions.`,
      icon: MapPin,
      x: 428,
      y: 78,
    },
    {
      id: "constitution",
      label: "Constitutional Analysis",
      shortCode: "ART. 246 & ART. 254",
      metric: `${stats.constitutionalCount} Frameworks`,
      detail: "Seventh Schedule mapping, Pith & Substance, Occupied Field & Presidential Assent tests.",
      icon: BookOpen,
      x: 84,
      y: 298,
    },
    {
      id: "precedents",
      label: "Judicial Precedents",
      shortCode: "SUPREME COURT BENCH",
      metric: "14+ Landmarks",
      detail: "Deep Chand, M. Karunanidhi, F.N. Balsara, Forum for People's Collective Efforts & Nedumpilli Finance.",
      icon: Gavel,
      x: 456,
      y: 298,
    },
    {
      id: "resolution",
      label: "AI-Powered Resolution",
      shortCode: "CONFLICT CLARITY",
      metric: `${stats.totalConflicts} Mapped`,
      detail: "Clause-level diffing, prevailing authority determination, and counsel-ready compliance steps.",
      icon: ShieldCheck,
      x: 270,
      y: 382,
    },
  ];

  const [activeId, setActiveId] = useState<string>("resolution");
  const activeNode = nodes.find((n) => n.id === activeId) ?? nodes[4]!;

  return (
    <div className="glass-navy relative overflow-hidden rounded-2xl p-5 sm:p-6 shadow-2xl">
      <div className="mb-3 flex items-center justify-between border-b border-navy-foreground/10 pb-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex size-2 rounded-full bg-gold animate-pulse" />
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-gold">
            CJ-RCR Neural Legal Architecture
          </span>
        </div>
        <span className="font-mono text-[11px] text-navy-muted">LIVE DB TELEMETRY</span>
      </div>

      <div className="relative mx-auto w-full max-w-[540px]">
        <svg
          viewBox="0 0 540 432"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Animated diagram showing Central Laws, State Laws, Constitutional Analysis, Judicial Precedents, and AI-Powered Resolution connecting into CJ-RCR"
        >
          <defs>
            <linearGradient id="flowBlueGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--royal-bright)" stopOpacity="0.9" />
              <stop offset="100%" stopColor="var(--gold)" stopOpacity="0.95" />
            </linearGradient>
            <radialGradient id="coreHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--royal-bright)" stopOpacity="0.38" />
              <stop offset="65%" stopColor="var(--gold)" stopOpacity="0.12" />
              <stop offset="100%" stopColor="var(--navy-deep)" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Subtle orbital rings */}
          <circle
            cx="270"
            cy="210"
            r="142"
            fill="none"
            stroke="var(--navy-foreground)"
            strokeOpacity="0.08"
            strokeDasharray="4 6"
          />
          <circle
            cx="270"
            cy="210"
            r="96"
            fill="url(#coreHalo)"
            stroke="var(--gold)"
            strokeOpacity="0.18"
          />

          {/* Animated connection streams to core */}
          {nodes.map((node) => {
            const isSelected = node.id === activeId;
            return (
              <g key={`edge-${node.id}`}>
                <line
                  x1={node.x}
                  y1={node.y}
                  x2={270}
                  y2={210}
                  stroke="var(--navy-foreground)"
                  strokeOpacity="0.12"
                  strokeWidth="1.5"
                />
                <line
                  x1={node.x}
                  y1={node.y}
                  x2={270}
                  y2={210}
                  stroke="url(#flowBlueGold)"
                  strokeWidth={isSelected ? "2.6" : "1.8"}
                  strokeDasharray="6 10"
                  className="animate-orbit-dash"
                />
              </g>
            );
          })}

          {/* Central CJ-RCR Core */}
          <g transform="translate(270, 210)">
            <circle
              r="52"
              fill="var(--navy-deep)"
              stroke="var(--gold)"
              strokeWidth="1.8"
              strokeOpacity="0.85"
            />
            <circle
              r="42"
              fill="var(--navy-elevated)"
              stroke="var(--royal-bright)"
              strokeWidth="1"
              strokeOpacity="0.55"
            />
            <text
              y="-6"
              textAnchor="middle"
              fill="var(--gold)"
              className="font-mono text-[10px] font-semibold tracking-[0.16em]"
            >
              CJ-RCR
            </text>
            <text
              y="12"
              textAnchor="middle"
              fill="var(--navy-foreground)"
              className="text-[11px] font-semibold"
            >
              ENGINE
            </text>
          </g>

          {/* Interactive Nodes */}
          {nodes.map((node) => {
            const isSelected = node.id === activeId;
            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => setActiveId(node.id)}
                onMouseEnter={() => setActiveId(node.id)}
                className="cursor-pointer"
              >
                <rect
                  x="-76"
                  y="-28"
                  width="152"
                  height="56"
                  rx="12"
                  fill={isSelected ? "var(--navy-surface)" : "var(--navy-elevated)"}
                  stroke={isSelected ? "var(--gold)" : "var(--navy-foreground)"}
                  strokeOpacity={isSelected ? "0.95" : "0.18"}
                  strokeWidth={isSelected ? "1.6" : "1"}
                />
                <text
                  x="0"
                  y="-5"
                  textAnchor="middle"
                  fill={isSelected ? "var(--gold)" : "var(--navy-foreground)"}
                  className="text-[11.5px] font-semibold"
                >
                  {node.label}
                </text>
                <text
                  x="0"
                  y="14"
                  textAnchor="middle"
                  fill="var(--navy-muted)"
                  className="font-mono text-[9.5px]"
                >
                  {node.metric}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected node live telemetry strip */}
      <div className="mt-2 rounded-xl border border-navy-foreground/12 bg-navy-deep/75 p-3.5 transition-all">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-royal/25 text-gold">
            <activeNode.icon className="size-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-navy-foreground">{activeNode.label}</p>
              <span className="font-mono text-[10px] tracking-wider text-gold">
                {activeNode.shortCode}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-navy-muted">{activeNode.detail}</p>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-[11px] text-navy-muted">
        <span className="inline-flex items-center gap-1.5">
          <Cpu className="size-3.5 text-royal-bright" />
          Click any node to inspect live index
        </span>
        <span className="font-mono text-gold">{stats.totalLegislation} Statutory Records</span>
      </div>
    </div>
  );
}