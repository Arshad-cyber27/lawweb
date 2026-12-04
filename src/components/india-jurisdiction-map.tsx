import { useState } from "react";
import { MapPin, AlertTriangle, FileText } from "lucide-react";
import type { StateCoverageItem } from "@/lib/cj-rcr.types";
import { cn } from "@/lib/utils";

interface StatePin {
  state: string;
  code: string;
  x: number;
  y: number;
}

const STATE_PINS: StatePin[] = [
  { state: "Delhi", code: "DL", x: 146, y: 128 },
  { state: "Rajasthan", code: "RJ", x: 108, y: 164 },
  { state: "Uttar Pradesh", code: "UP", x: 192, y: 156 },
  { state: "Gujarat", code: "GJ", x: 86, y: 214 },
  { state: "West Bengal", code: "WB", x: 266, y: 204 },
  { state: "Maharashtra", code: "MH", x: 122, y: 266 },
  { state: "Telangana", code: "TS", x: 168, y: 294 },
  { state: "Karnataka", code: "KA", x: 132, y: 332 },
  { state: "Tamil Nadu", code: "TN", x: 164, y: 374 },
  { state: "Kerala", code: "KL", x: 132, y: 386 },
];

export function IndiaJurisdictionMap({
  coverage,
  dark = false,
  onSelectState,
}: {
  coverage: StateCoverageItem[];
  dark?: boolean;
  onSelectState?: (state: string | null) => void;
}) {
  const coverageMap = new Map(coverage.map((c) => [c.state, c]));
  const defaultState = coverage[0]?.state ?? "Maharashtra";
  const [selectedState, setSelectedState] = useState<string>(defaultState);

  const activeStats = coverageMap.get(selectedState) ?? {
    state: selectedState,
    legislationCount: 0,
    conflictCount: 0,
    criticalCount: 0,
    updatesCount: 0,
  };

  const handlePick = (state: string) => {
    setSelectedState(state);
    onSelectState?.(state);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-center">
      <div
        className={cn(
          "relative flex items-center justify-center rounded-2xl border p-4",
          dark
            ? "glass-navy border-navy-foreground/12"
            : "border-border bg-secondary/40",
        )}
      >
        <svg
          viewBox="0 0 360 440"
          className="h-auto w-full max-w-[330px]"
          role="img"
          aria-label="Interactive India state regulatory jurisdiction map"
        >
          {/* Stylized architectural silhouette of India */}
          <path
            d="M142 30 L176 42 L198 70 L186 98 L210 116 L248 134 L296 124 L328 144 L318 178 L294 186 L284 218 L254 226 L232 260 L204 294 L188 334 L178 378 L152 414 L132 404 L118 364 L106 312 L88 268 L62 232 L64 198 L82 184 L74 150 L108 118 L122 86 L124 54 Z"
            fill={dark ? "var(--navy-surface)" : "var(--royal-soft)"}
            stroke={dark ? "var(--gold)" : "var(--royal)"}
            strokeOpacity={dark ? "0.35" : "0.38"}
            strokeWidth="1.6"
          />

          {/* Federal radial arcs from New Delhi to State capitals */}
          {STATE_PINS.filter((p) => p.state !== "Delhi").map((pin) => {
            const info = coverageMap.get(pin.state);
            const isActive = pin.state === selectedState;
            return (
              <line
                key={`arc-${pin.code}`}
                x1={146}
                y1={128}
                x2={pin.x}
                y2={pin.y}
                stroke={
                  info && info.criticalCount > 0
                    ? "var(--severity-critical)"
                    : isActive
                      ? "var(--gold)"
                      : "var(--royal-bright)"
                }
                strokeOpacity={isActive ? "0.9" : "0.28"}
                strokeWidth={isActive ? "1.8" : "1"}
                strokeDasharray="3 4"
              />
            );
          })}

          {/* Interactive state markers */}
          {STATE_PINS.map((pin) => {
            const info = coverageMap.get(pin.state);
            const hasCritical = (info?.criticalCount ?? 0) > 0;
            const hasData = (info?.legislationCount ?? 0) + (info?.conflictCount ?? 0) > 0;
            const isSelected = pin.state === selectedState;

            return (
              <g
                key={pin.code}
                transform={`translate(${pin.x}, ${pin.y})`}
                onClick={() => handlePick(pin.state)}
                className="cursor-pointer"
              >
                {isSelected && (
                  <circle
                    r="16"
                    fill={hasCritical ? "var(--severity-critical)" : "var(--gold)"}
                    fillOpacity="0.22"
                  />
                )}
                <circle
                  r={isSelected ? "9" : hasData ? "7" : "5.5"}
                  fill={
                    hasCritical
                      ? "var(--severity-critical)"
                      : hasData
                        ? "var(--royal-bright)"
                        : "var(--muted-foreground)"
                  }
                  stroke={isSelected ? "var(--gold)" : dark ? "var(--navy-deep)" : "var(--card)"}
                  strokeWidth="2"
                />
                <text
                  y="-12"
                  textAnchor="middle"
                  fill={dark ? "var(--navy-foreground)" : "var(--foreground)"}
                  className="font-mono text-[9.5px] font-semibold"
                >
                  {pin.code}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="space-y-4">
        <div
          className={cn(
            "rounded-2xl border p-5",
            dark
              ? "glass-navy border-navy-foreground/15"
              : "border-border bg-card shadow-sm",
          )}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex size-9 items-center justify-center rounded-lg bg-royal/15 text-royal-bright">
                <MapPin className="size-4" />
              </div>
              <div>
                <p
                  className={cn(
                    "font-mono text-[10px] uppercase tracking-widest",
                    dark ? "text-gold" : "text-royal",
                  )}
                >
                  Selected Jurisdiction
                </p>
                <h4
                  className={cn(
                    "text-lg font-semibold",
                    dark ? "text-navy-foreground" : "text-foreground",
                  )}
                >
                  {activeStats.state}
                </h4>
              </div>
            </div>
            {activeStats.criticalCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-severity-critical/15 px-2.5 py-1 text-xs font-semibold text-severity-critical">
                <AlertTriangle className="size-3" />
                {activeStats.criticalCount} Critical
              </span>
            )}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            <div
              className={cn(
                "rounded-xl p-3",
                dark ? "bg-navy-deep/70" : "bg-secondary/70",
              )}
            >
              <p className={cn("text-xs", dark ? "text-navy-muted" : "text-muted-foreground")}>
                Indexed Laws
              </p>
              <p
                className={cn(
                  "mt-1 font-mono text-xl font-semibold",
                  dark ? "text-navy-foreground" : "text-foreground",
                )}
              >
                {activeStats.legislationCount}
              </p>
            </div>
            <div
              className={cn(
                "rounded-xl p-3",
                dark ? "bg-navy-deep/70" : "bg-secondary/70",
              )}
            >
              <p className={cn("text-xs", dark ? "text-navy-muted" : "text-muted-foreground")}>
                Conflicts
              </p>
              <p
                className={cn(
                  "mt-1 font-mono text-xl font-semibold",
                  dark ? "text-gold" : "text-royal",
                )}
              >
                {activeStats.conflictCount}
              </p>
            </div>
            <div
              className={cn(
                "rounded-xl p-3",
                dark ? "bg-navy-deep/70" : "bg-secondary/70",
              )}
            >
              <p className={cn("text-xs", dark ? "text-navy-muted" : "text-muted-foreground")}>
                Updates
              </p>
              <p
                className={cn(
                  "mt-1 font-mono text-xl font-semibold",
                  dark ? "text-navy-foreground" : "text-foreground",
                )}
              >
                {activeStats.updatesCount}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {coverage.map((item) => {
            const active = item.state === selectedState;
            return (
              <button
                key={item.state}
                type="button"
                onClick={() => handlePick(item.state)}
                className={cn(
                  "flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-all cursor-pointer",
                  active
                    ? dark
                      ? "border-gold bg-navy-surface text-navy-foreground"
                      : "border-royal bg-royal-soft text-foreground font-semibold"
                    : dark
                      ? "border-navy-foreground/10 bg-navy-elevated/50 text-navy-muted hover:border-navy-foreground/30"
                      : "border-border bg-card text-muted-foreground hover:border-royal/40",
                )}
              >
                <span className="truncate">{item.state}</span>
                <span className="ml-2 inline-flex items-center gap-0.5 font-mono text-[11px]">
                  <FileText className="size-3 opacity-70" />
                  {item.conflictCount}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}