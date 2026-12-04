import { cn } from "@/lib/utils";

export function SeverityBadge({
  severity,
  className,
}: {
  severity: "Critical" | "High" | "Moderate" | "Low";
  className?: string;
}) {
  const styles: Record<string, string> = {
    Critical: "bg-severity-critical/12 text-severity-critical border-severity-critical/30",
    High: "bg-severity-high/14 text-severity-high border-severity-high/30",
    Moderate: "bg-severity-moderate/12 text-severity-moderate border-severity-moderate/30",
    Low: "bg-severity-resolved/12 text-severity-resolved border-severity-resolved/30",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight",
        styles[severity] ?? styles["Moderate"],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {severity}
    </span>
  );
}

export function ReviewStatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const styles: Record<string, string> = {
    "Pending Review": "bg-gold-soft text-gold-foreground border-gold/40",
    "Under Counsel Review": "bg-royal-soft text-royal border-royal/30",
    Resolved: "bg-severity-resolved/12 text-severity-resolved border-severity-resolved/30",
    Escalated: "bg-severity-critical/12 text-severity-critical border-severity-critical/30",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        styles[status] ?? "bg-secondary text-secondary-foreground border-border",
        className,
      )}
    >
      {status}
    </span>
  );
}