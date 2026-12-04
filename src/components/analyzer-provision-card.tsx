import { useRef, useState } from "react";
import { Database, FileUp, Loader2, PenLine, Search, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { INDIAN_STATES, INSTRUMENT_TYPES, type LegislationRecord } from "@/lib/cj-rcr.types";
import { parseUploadedLegalFile } from "@/lib/document-parser";
import { cn } from "@/lib/utils";
import { legislationSource } from "@/lib/legislation-index";

export interface ProvisionDraft {
  title: string;
  instrumentType: string;
  jurisdiction: string;
  stateName: string | null;
  text: string;
  sourceBadge?: string;
  sourceUrl?: string;
  gazetteReference?: string;
  sourceNote?: string;
}

type InputMode = "database" | "upload" | "manual";

export function AnalyzerProvisionCard({
  sideLabel,
  accent,
  draft,
  onChange,
  legislation,
  defaultJurisdictionFilter,
}: {
  sideLabel: string;
  accent: "royal" | "gold";
  draft: ProvisionDraft;
  onChange: (next: ProvisionDraft) => void;
  legislation: LegislationRecord[];
  defaultJurisdictionFilter: "Central" | "State";
}) {
  const [mode, setMode] = useState<InputMode>("database");
  const [searchQuery, setSearchQuery] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const filtered = legislation.filter((item) => {
    const matchesSide = searchQuery.trim()
      ? true
      : item.jurisdiction_level === defaultJurisdictionFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.short_code.toLowerCase().includes(q) ||
      item.section_number.toLowerCase().includes(q) ||
      item.sector.toLowerCase().includes(q) ||
      (item.state_name?.toLowerCase().includes(q) ?? false);
    return matchesSide && matchesQuery;
  });

  const handleSelectLegislation = (item: LegislationRecord) => {
    onChange({
      title: `${item.title} — ${item.section_number}`,
      instrumentType: item.instrument_type,
      jurisdiction:
        item.jurisdiction_level === "Central"
          ? "Central (Union of India)"
          : (item.state_name ?? "State"),
      stateName: item.state_name,
      text: item.full_text,
      ...legislationSource(item),
    });
    toast.success(`Loaded ${item.short_code} into ${sideLabel}`);
  };

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const parsed = await parseUploadedLegalFile(file);
      const cleanedTitle = file.name.replace(/\.(pdf|docx|txt|md)$/i, "").replace(/[_-]+/g, " ");
      onChange({
        ...draft,
        title: draft.title.trim() ? draft.title : cleanedTitle,
        text: parsed.text.slice(0, 18000),
        sourceBadge: `${parsed.fileName} (${parsed.wordCount.toLocaleString()} words${parsed.pageCount ? ` · ${parsed.pageCount}p` : ""})`,
      });
      toast.success(`Extracted ${parsed.wordCount.toLocaleString()} words from ${parsed.fileName}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not parse uploaded document.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span
            className={cn(
              "inline-flex size-2.5 rounded-full",
              accent === "royal" ? "bg-royal" : "bg-gold",
            )}
          />
          <h3 className="text-sm font-semibold text-foreground">{sideLabel}</h3>
        </div>
        <div className="flex items-center gap-1 rounded-lg bg-secondary p-1">
          {(
            [
              { id: "database", label: "DB Search", icon: Database },
              { id: "upload", label: "PDF / DOCX", icon: FileUp },
              { id: "manual", label: "Manual", icon: PenLine },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                mode === tab.id
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <tab.icon className="size-3.5" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4 p-5">
        {mode === "database" && (
          <div className="space-y-2.5 rounded-xl border border-border bg-secondary/40 p-3.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${defaultJurisdictionFilter} Acts, Rules, Notifications, or States...`}
                className="bg-card pl-9 text-xs"
              />
            </div>
            <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
              {filtered.length === 0 ? (
                <p className="py-4 text-center text-xs text-muted-foreground">
                  No matching provisions in index. Try another keyword or switch to Manual / Upload.
                </p>
              ) : (
                filtered.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectLegislation(item)}
                    className="w-full rounded-lg border border-border/70 bg-card px-3 py-2 text-left transition-colors hover:border-royal/50 hover:bg-royal-soft/40 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-foreground">
                        {item.title}
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-royal">
                        {item.state_name ?? "Central"}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                      {item.instrument_type} · {item.section_number} · {item.sector}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {mode === "upload" && (
          <div className="rounded-xl border border-dashed border-royal/40 bg-royal-soft/25 p-5 text-center">
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.docx,.txt,.md"
              className="hidden"
              onChange={(e) => handleFileUpload(e.target.files?.[0])}
            />
            <FileUp className="mx-auto size-7 text-royal" />
            <p className="mt-2 text-sm font-semibold text-foreground">
              Upload Gazette PDF, DOCX, or Legal Draft
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Text is extracted locally in your browser before side-by-side statutory diffing.
            </p>
            <Button
              type="button"
              variant="royal"
              size="sm"
              className="mt-3"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
            >
              {uploading ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" /> Extracting text...
                </>
              ) : (
                "Select PDF or DOCX File"
              )}
            </Button>
          </div>
        )}

        {draft.sourceBadge && (
          <div className="flex items-center justify-between rounded-lg border border-gold/40 bg-gold-soft/70 px-3 py-1.5 text-xs text-gold-foreground">
            <span className="truncate font-mono text-[11px]">{draft.sourceBadge}</span>
            <button
              type="button"
              aria-label="Clear source badge"
              onClick={() => {
                const { sourceBadge: _removed, ...rest } = draft;
                onChange(rest);
              }}
              className="ml-2 opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          </div>
        )}

        {draft.sourceUrl && (
          <div className="space-y-1 text-xs text-muted-foreground">
            <a
              href={draft.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-royal underline underline-offset-4"
            >
              Original Gazette · {draft.gazetteReference}
            </a>
            <p>{draft.sourceNote}</p>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Instrument Title & Section
            </label>
            <Input
              value={draft.title}
              onChange={(e) => onChange({ ...draft, title: e.target.value })}
              placeholder="e.g., Code on Social Security, 2020 — Section 114(4)"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Legal Instrument Type
            </label>
            <Select
              value={draft.instrumentType}
              onValueChange={(val) => onChange({ ...draft, instrumentType: val })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {INSTRUMENT_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Jurisdiction / State
            </label>
            <Select
              value={draft.stateName ?? "Central (Union of India)"}
              onValueChange={(val) =>
                onChange({
                  ...draft,
                  jurisdiction: val,
                  stateName: val === "Central (Union of India)" ? null : val,
                })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Central (Union of India)">Central (Union of India)</SelectItem>
                {INDIAN_STATES.map((st) => (
                  <SelectItem key={st} value={st}>
                    {st}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-xs font-medium text-muted-foreground">
              Statutory Provision Text
            </label>
            <span className="font-mono text-[11px] text-muted-foreground">
              {draft.text.trim().length} chars
            </span>
          </div>
          <Textarea
            value={draft.text}
            onChange={(e) => onChange({ ...draft, text: e.target.value })}
            rows={6}
            placeholder="Paste statutory clause, rule, notification, or government order text..."
            className="resize-y font-sans text-xs leading-relaxed"
          />
        </div>
      </div>
    </div>
  );
}
