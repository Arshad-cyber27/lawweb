export interface DiffSegment {
  text: string;
  kind: "shared" | "unique" | "trigger";
}

export interface ProvisionDiffResult {
  segmentsA: DiffSegment[];
  segmentsB: DiffSegment[];
  similarityScore: number;
  triggerTermsA: string[];
  triggerTermsB: string[];
  numericDivergences: Array<{ label: string; valueA: string; valueB: string }>;
}

const CONFLICT_TRIGGERS = [
  /\bnotwithstanding\b/i,
  /\bprohibit(?:s|ed|ion)?\b/i,
  /\bshall not\b/i,
  /\bexclusive(?:ly)?\b/i,
  /\boverride(?:s|n)?\b/i,
  /\bsupersed(?:e|es|ing|ession)\b/i,
  /\bprevail(?:s|ing)?\b/i,
  /\bprior\s+(?:written\s+)?(?:permission|approval|consent|sanction|authorization|exemption)\b/i,
  /\bregistration\b/i,
  /\blicen[sc](?:e|ing|ed)\b/i,
  /\bnot exceeding\b/i,
  /\bmaximum\b/i,
  /\bminimum\b/i,
  /\bwithin\s+\d+\s+(?:hours|days|months|years)\b/i,
  /\b\d+(?:\.\d+)?(?:\s?%|\s+per\s?cent\b)/i,
  /\b\d+(?:\.\d+)?\s*(?:times|x)\b/i,
];

function tokenizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9%\s.-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

function splitClauses(text: string): string[] {
  return text
    .split(/(?<=[.;:])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function extractTriggerTerms(text: string): string[] {
  const matches = new Set<string>();
  for (const regex of CONFLICT_TRIGGERS) {
    const globalRegex = new RegExp(regex.source, "gi");
    let m: RegExpExecArray | null;
    while ((m = globalRegex.exec(text)) !== null) {
      const val = m[0].trim();
      if (val) matches.add(val);
    }
  }
  return Array.from(matches).slice(0, 12);
}

function extractNumericTokens(text: string): {
  percentages: string[];
  multipliers: string[];
  durations: string[];
} {
  const percentages = Array.from(
    new Set(text.match(/\b\d+(?:\.\d+)?(?:\s?%|\s+per\s?cent\b)/gi) ?? []),
  );
  const multipliers = Array.from(new Set(text.match(/\b\d+(?:\.\d+)?\s?(?:x|times)\b/gi) ?? []));
  const durations = Array.from(
    new Set(text.match(/\b\d+\s+(?:hours?|days?|months?|years?)\b/gi) ?? []),
  );
  return { percentages, multipliers, durations };
}

function classifyClause(clause: string, otherWordSet: Set<string>): DiffSegment {
  const words = tokenizeWords(clause);
  const sharedCount = words.filter((w) => otherWordSet.has(w)).length;
  const overlapRatio = words.length > 0 ? sharedCount / words.length : 0;
  const hasTrigger = CONFLICT_TRIGGERS.some((r) => r.test(clause));

  if (hasTrigger && overlapRatio < 0.72) {
    return { text: clause, kind: "trigger" };
  }
  if (overlapRatio >= 0.45) {
    return { text: clause, kind: "shared" };
  }
  return { text: clause, kind: "unique" };
}

export function computeStatutoryDiff(textA: string, textB: string): ProvisionDiffResult {
  const wordsA = new Set(tokenizeWords(textA));
  const wordsB = new Set(tokenizeWords(textB));

  const unionSize = new Set([...wordsA, ...wordsB]).size;
  let intersectionSize = 0;
  for (const w of wordsA) {
    if (wordsB.has(w)) intersectionSize++;
  }
  const similarityScore = unionSize > 0 ? Math.round((intersectionSize / unionSize) * 100) : 0;

  const clausesA = splitClauses(textA);
  const clausesB = splitClauses(textB);

  const segmentsA = clausesA.map((clause) => classifyClause(clause, wordsB));
  const segmentsB = clausesB.map((clause) => classifyClause(clause, wordsA));

  const numA = extractNumericTokens(textA);
  const numB = extractNumericTokens(textB);
  const numericDivergences: Array<{ label: string; valueA: string; valueB: string }> = [];

  if (numA.percentages.length > 0 || numB.percentages.length > 0) {
    const aStr = numA.percentages.join(", ") || "None specified";
    const bStr = numB.percentages.join(", ") || "None specified";
    if (aStr.toLowerCase() !== bStr.toLowerCase()) {
      numericDivergences.push({ label: "Percentage / Rate Thresholds", valueA: aStr, valueB: bStr });
    }
  }

  if (numA.multipliers.length > 0 || numB.multipliers.length > 0) {
    const aStr = numA.multipliers.join(", ") || "None specified";
    const bStr = numB.multipliers.join(", ") || "None specified";
    if (aStr.toLowerCase() !== bStr.toLowerCase()) {
      numericDivergences.push({ label: "Multiplier / Pricing Caps", valueA: aStr, valueB: bStr });
    }
  }

  if (numA.durations.length > 0 || numB.durations.length > 0) {
    const aStr = numA.durations.join(", ") || "None specified";
    const bStr = numB.durations.join(", ") || "None specified";
    if (aStr.toLowerCase() !== bStr.toLowerCase()) {
      numericDivergences.push({ label: "Compliance & Reporting Timelines", valueA: aStr, valueB: bStr });
    }
  }

  return {
    segmentsA,
    segmentsB,
    similarityScore,
    triggerTermsA: extractTriggerTerms(textA),
    triggerTermsB: extractTriggerTerms(textB),
    numericDivergences,
  };
}

export function validateComparisonInput(input: {
  sourceATitle: string;
  sourceAText: string;
  sourceBTitle: string;
  sourceBText: string;
}): string | null {
  if (input.sourceATitle.trim().length < 3) {
    return "Enter a title for Provision A (at least 3 characters).";
  }
  if (input.sourceAText.trim().length < 30) {
    return "Provision A text is too short — enter, search, or upload at least 30 characters of statutory text.";
  }
  if (input.sourceBTitle.trim().length < 3) {
    return "Enter a title for Provision B (at least 3 characters).";
  }
  if (input.sourceBText.trim().length < 30) {
    return "Provision B text is too short — enter, search, or upload at least 30 characters of statutory text.";
  }
  return null;
}