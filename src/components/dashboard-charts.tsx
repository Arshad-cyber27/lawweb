import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DashboardPayload } from "@/lib/cj-rcr.types";

const SEVERITY_COLORS: Record<string, string> = {
  Critical: "var(--severity-critical)",
  High: "var(--severity-high)",
  Moderate: "var(--royal)",
  Low: "var(--severity-resolved)",
};

const SCHEDULE_COLORS = ["var(--navy-deep)", "var(--gold)", "var(--royal)"];

export function DashboardCharts({ data }: { data: DashboardPayload }) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm lg:col-span-2">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-royal">
              Sector Intelligence
            </p>
            <h3 className="text-base font-semibold text-foreground">
              Indexed Legislation vs. Active Conflicts by Sector
            </h3>
          </div>
        </div>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data.sectorBreakdown.slice(0, 7)}
              margin={{ top: 8, right: 12, left: 16, bottom: 38 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="sector"
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                angle={-18}
                textAnchor="end"
                interval={0}
              />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  borderColor: "var(--border)",
                  borderRadius: "10px",
                  fontSize: "12px",
                }}
              />
              <Bar
                dataKey="statutes"
                name="Indexed Statutes"
                fill="var(--navy-deep)"
                radius={[6, 6, 0, 0]}
              />
              <Bar
                dataKey="conflicts"
                name="Conflicts Detected"
                fill="var(--royal)"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-sm">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-royal">
            Risk & Federal Split
          </p>
          <h3 className="text-base font-semibold text-foreground">Conflict Severity Distribution</h3>
        </div>

        <div className="h-[168px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data.severityBreakdown}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={44}
                outerRadius={68}
                paddingAngle={3}
              >
                {data.severityBreakdown.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={SEVERITY_COLORS[entry.name] ?? "var(--royal)"}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  borderColor: "var(--border)",
                  borderRadius: "10px",
                  fontSize: "12px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-2 border-t border-border pt-3">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            Seventh Schedule Allocation
          </p>
          <div className="grid grid-cols-3 gap-2">
            {data.scheduleBreakdown.map((item, idx) => (
              <div key={item.name} className="rounded-lg bg-secondary/60 px-2.5 py-2">
                <div className="flex items-center gap-1.5">
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: SCHEDULE_COLORS[idx] }}
                  />
                  <span className="truncate text-[10px] text-muted-foreground">
                    {item.name.split(" ")[0]}
                  </span>
                </div>
                <p className="mt-1 font-mono text-sm font-semibold text-foreground">{item.count}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}