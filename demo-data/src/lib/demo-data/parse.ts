export const MAX_CASES = 10;
export const DEFAULT_CASES = 10;
export const ADAPTER_NAMES = ["jira", "salesforce", "sap", "servicenow", "zendesk"] as const;

export type AdapterName = (typeof ADAPTER_NAMES)[number];
export type Intent = "create" | "seed" | "reset" | "connect";

export type ParsedBatch = {
  adapter: AdapterName;
  count: number;
  extras: string[];
  extras_count: number | null;
  priority: string | null;
  open_count: number;
  closed_count: number;
  evidence_closed: number;
  evidence_open: number;
};

export type ParsedRequest = {
  intent: Intent;
  count: number;
  extras: string[];
  adapter: AdapterName | "mixed";
  show_open_count: boolean;
  raw: string;
  batches: ParsedBatch[];
  priority: string | null;
  extras_count: number | null;
};

const RESET =
  /^(?:please )?(?:reset|wipe|erase|clear|delete)\b.+\b(?:meridian|demo|env)\b|\breset meridian\b|\breset the meridian env\b/i;
const CONNECT =
  /^(?:please )?connect(?:\s+(?:to\s+)?(?:jira|salesforce|both|live)(?:\s+and\s+(?:jira|salesforce))?)?$/i;
const SEED = /\b(?:re)?seed\b/i;
const CREATE =
  /\b(?:create|make|generate|add|load|ingest)\s+\d+\s+(?:jira[- ]like\s+)?(?:cases?|tickets?)\b|\bjira[- ]like\b|\bload\s+jira\b|\bload\s+salesforce\b|\bingestion\b|\bten engineers\b|\b\d+\s+engineers?\b/i;
const LOG = /\blogs?\b/i;
const IMAGE = /\b(?:images?|screenshots?|attachments?|photos?|png)\b/i;
const EVIDENCE = /evid(?:en|an)[a-z]*/i;
const ADAPTER_TOKEN =
  /service\s*now|servicenow|salesforce|\bsfdc\b|zendesk|jira[- ]?like|\bjira\b|\batlassian\b|\bsap\b/gi;
const ADAPTER_ALT =
  "(?:service\\s*now|servicenow|salesforce|sfdc|zendesk|jira[- ]?like|jira|atlassian|sap)";
const SLASH_GROUP = new RegExp(
  `(\\d{1,4})\\s+(${ADAPTER_ALT}(?:\\s*[/,]+\\s*${ADAPTER_ALT})+)`,
  "gi",
);
const COUNTED_ADAPTER = new RegExp(
  `(\\d{1,4})\\s+${ADAPTER_ALT}\\b|${ADAPTER_ALT}\\s+(\\d{1,4})\\b`,
  "gi",
);
const OPEN_N = new RegExp(
  `(\\d{1,4})\\s+(?:${ADAPTER_ALT}\\s+)?(?:cases?|tickets?|incidents?)?\\s*(?:in\\s+)?(?:an?\\s+)?open\\b`,
  "gi",
);
const CLOSED_N = new RegExp(
  `(\\d{1,4})\\s+(?:${ADAPTER_ALT}\\s+)?(?:cases?|tickets?|incidents?)?\\s*(?:in\\s+)?(?:an?\\s+)?clos(?:ed|e)\\b`,
  "gi",
);
const EXTRAS_COUNT =
  /(?:for|on)\s+(\d{1,4})\s+(?:of\s+(?:them|these|this)|cases?\s+out\s+of)|(\d{1,4})\s+(?:cases?\s+)?(?:must\s+(?:have|be)|out\s+of\s+this)/i;
const EVIDENCE_LINK = new RegExp(
  `(?:out\\s+of\\s+)?clos(?:ed|e)\\s+(\\d{1,4}).{0,80}evid(?:en|an)[a-z]*.{0,60}(\\d{1,4})\\s+open` +
    `|(\\d{1,4})\\s+clos(?:ed|e).{0,80}evid(?:en|an)[a-z]*.{0,60}(\\d{1,4})\\s+open`,
  "i",
);
const PRIORITY = /\b(p0|p1|p2|p3|p4|blocker|critical|highest|high|medium|low|lowest)\b/i;
const PRIORITY_MAP: Record<string, string> = {
  p0: "Highest",
  blocker: "Highest",
  critical: "Highest",
  highest: "Highest",
  p1: "High",
  high: "High",
  p2: "Medium",
  medium: "Medium",
  p3: "Low",
  low: "Low",
  p4: "Lowest",
  lowest: "Lowest",
};

export function normalizeAdapter(token: string): AdapterName | null {
  const blob = (token || "").toLowerCase().replace(/\s+/g, "");
  if (blob === "servicenow") return "servicenow";
  if (blob === "salesforce" || blob === "sfdc") return "salesforce";
  if (blob === "zendesk") return "zendesk";
  if (blob === "jira" || blob === "jiralike" || blob === "atlassian") return "jira";
  if (blob === "sap") return "sap";
  return null;
}

function adaptersIn(text: string): AdapterName[] {
  const found: AdapterName[] = [];
  const pattern = new RegExp(ADAPTER_TOKEN.source, "gi");
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text || ""))) {
    const name = normalizeAdapter(match[0]);
    if (name && !found.includes(name)) found.push(name);
  }
  return found;
}

function extrasOf(blob: string): string[] {
  const extras: string[] = [];
  const rich =
    blob.includes("comment") ||
    /\bdetails?\b/.test(blob) ||
    /\bdependenc/.test(blob) ||
    /\bengineers?\b/.test(blob) ||
    /\bskills?\b/.test(blob) ||
    /\bingest/.test(blob) ||
    /\btelemetry\b/.test(blob) ||
    /\bcomplex\b/.test(blob);
  if (rich) extras.push("comments");
  if (LOG.test(blob) || rich) extras.push("log");
  if (/\bcrm\b/.test(blob) || rich) extras.push("crm");
  if (IMAGE.test(blob) || EVIDENCE.test(blob) || rich) extras.push("image");
  if (EVIDENCE.test(blob) || /\bdependenc/.test(blob) || /\blinked\b/.test(blob)) extras.push("evidence");
  return extras;
}

function priorityOf(blob: string): string | null {
  const match = blob.match(PRIORITY);
  if (!match) return null;
  const token = match[1].toLowerCase();
  if (["high", "medium", "low"].includes(token) && !/\b(?:priority|p0|p1|p2|p3|high\s+status)\b/.test(blob)) {
    if (new RegExp(`\\bwith\\s+${token}\\b|\\b${token}\\s+priority\\b`).test(blob)) {
      return PRIORITY_MAP[token];
    }
    return null;
  }
  return PRIORITY_MAP[token] || null;
}

function clamp(value: number): number {
  return Math.min(MAX_CASES, Math.max(1, value));
}

function emptyBatch(adapter: AdapterName): ParsedBatch {
  return {
    adapter,
    count: 0,
    extras: [],
    extras_count: null,
    priority: null,
    open_count: 0,
    closed_count: 0,
    evidence_closed: 0,
    evidence_open: 0,
  };
}

function mergeBatches(batches: ParsedBatch[]): ParsedBatch[] {
  const order: AdapterName[] = [];
  const byName = new Map<AdapterName, ParsedBatch>();
  for (const batch of batches) {
    const current = byName.get(batch.adapter);
    if (!current) {
      order.push(batch.adapter);
      byName.set(batch.adapter, { ...emptyBatch(batch.adapter), ...batch });
      continue;
    }
    current.open_count += batch.open_count || 0;
    current.closed_count += batch.closed_count || 0;
    if (batch.open_count || batch.closed_count) {
      current.count = current.open_count + current.closed_count;
    } else {
      current.count += batch.count || 0;
    }
    if (batch.priority) current.priority = batch.priority;
    if (batch.extras_count) current.extras_count = batch.extras_count;
    for (const extra of batch.extras) {
      if (!current.extras.includes(extra)) current.extras.push(extra);
    }
  }
  return order.map((name) => {
    const current = byName.get(name)!;
    if (current.open_count || current.closed_count) {
      current.count = current.open_count + current.closed_count;
    }
    current.count = clamp(current.count || DEFAULT_CASES);
    return current;
  });
}

function consumed(span: [number, number], used: [number, number][]): boolean {
  const [start, end] = span;
  return used.some(([left, right]) => start >= left && end <= right);
}

export function parseRequest(question: string): ParsedRequest {
  const raw = question || "";
  const blob = raw.toLowerCase().replace(/^>\s*/, "").split(/\s+/).join(" ");
  let intent: Intent = "create";
  if (CONNECT.test(blob) && !CREATE.test(blob) && !RESET.test(blob) && !SEED.test(blob)) {
    return {
      intent: "connect",
      count: 0,
      extras: [],
      adapter: "mixed",
      show_open_count: false,
      raw,
      batches: [],
      priority: null,
      extras_count: null,
    };
  }
  if (RESET.test(blob) && !SEED.test(blob)) intent = "reset";
  else if (SEED.test(blob)) intent = "seed";
  else if (!CREATE.test(blob) && !/\bcreate\s+\d+/.test(blob) && RESET.test(blob)) intent = "reset";

  const extras = extrasOf(blob);
  const priority = priorityOf(blob);
  let extrasCount: number | null = null;
  const extrasMatch = blob.match(EXTRAS_COUNT);
  if (extrasMatch) {
    extrasCount = clamp(Number.parseInt(extrasMatch[1] || extrasMatch[2], 10));
  }

  let evidenceClosed = 0;
  let evidenceOpen = 0;
  const used: [number, number][] = [];
  if (extrasMatch && extrasMatch.index != null) {
    used.push([extrasMatch.index, extrasMatch.index + extrasMatch[0].length]);
  }
  const evidenceMatch = blob.match(EVIDENCE_LINK);
  if (evidenceMatch && evidenceMatch.index != null) {
    used.push([evidenceMatch.index, evidenceMatch.index + evidenceMatch[0].length]);
    const groups = evidenceMatch.slice(1).filter(Boolean);
    if (groups.length >= 2) {
      evidenceClosed = clamp(Number.parseInt(groups[0], 10));
      evidenceOpen = clamp(Number.parseInt(groups[1], 10));
    }
  }

  let batches: ParsedBatch[] = [];
  const slash = new RegExp(SLASH_GROUP.source, "gi");
  let match: RegExpExecArray | null;
  while ((match = slash.exec(blob))) {
    const count = clamp(Number.parseInt(match[1], 10));
    used.push([match.index, match.index + match[0].length]);
    for (const adapter of adaptersIn(match[2])) {
      const batch = emptyBatch(adapter);
      batch.count = count;
      batch.extras = [...extras];
      batch.extras_count = extrasCount;
      batch.priority = priority;
      batches.push(batch);
    }
  }

  const openHits = [...blob.matchAll(new RegExp(OPEN_N.source, "gi"))];
  const closedHits = [...blob.matchAll(new RegExp(CLOSED_N.source, "gi"))];
  for (const hit of [...openHits, ...closedHits]) {
    if (hit.index == null) continue;
    const span: [number, number] = [hit.index, hit.index + hit[0].length];
    if (consumed(span, used)) continue;
    const count = clamp(Number.parseInt(hit[1], 10));
    const nearby = blob.slice(Math.max(0, hit.index - 24), hit.index + hit[0].length + 24);
    const named = adaptersIn(nearby)[0] || adaptersIn(blob)[0] || "jira";
    used.push(span);
    const batch = emptyBatch(named);
    if (openHits.includes(hit)) batch.open_count = count;
    else batch.closed_count = count;
    batch.count = count;
    batch.extras = [...extras];
    batch.extras_count = extrasCount;
    batch.priority = priority;
    batches.push(batch);
  }

  if (!batches.length) {
    const counted = new RegExp(COUNTED_ADAPTER.source, "gi");
    while ((match = counted.exec(blob))) {
      const span: [number, number] = [match.index, match.index + match[0].length];
      if (consumed(span, used)) continue;
      const number = match[1] || match[2];
      if (!number) continue;
      const named = adaptersIn(match[0])[0];
      if (!named) continue;
      used.push(span);
      const batch = emptyBatch(named);
      batch.count = clamp(Number.parseInt(number, 10));
      batch.extras = [...extras];
      batch.extras_count = extrasCount;
      batch.priority = priority;
      batches.push(batch);
    }
  }

  if (!batches.length && intent !== "reset") {
    let count = DEFAULT_CASES;
    const number = blob.match(/\b(\d{1,4})\b/);
    if (number) count = clamp(Number.parseInt(number[1], 10));
    const named = adaptersIn(blob);
    const adapters = named.length ? named : (["jira"] as AdapterName[]);
    if (
      intent === "seed" ||
      CREATE.test(blob) ||
      /\b(?:create|make|generate|add|load|ingest|ingestion|cases?|tickets?|incidents?|engineers?)\b/.test(blob) ||
      number
    ) {
      for (const adapter of adapters) {
        const batch = emptyBatch(adapter);
        batch.count = count;
        batch.extras = [...extras];
        batch.extras_count = extrasCount;
        batch.priority = priority;
        batches.push(batch);
      }
    }
  }

  batches = mergeBatches(batches);
  for (const batch of batches) {
    if (evidenceClosed || evidenceOpen) {
      batch.evidence_closed = evidenceClosed;
      batch.evidence_open = evidenceOpen;
      if (!batch.extras.includes("evidence")) batch.extras.push("evidence");
      if (!batch.extras.includes("image")) batch.extras.push("image");
    }
  }

  const adapter: AdapterName | "mixed" = !batches.length
    ? "jira"
    : batches.length === 1
      ? batches[0].adapter
      : "mixed";
  const count = batches.length ? batches.reduce((sum, item) => sum + item.count, 0) : DEFAULT_CASES;

  return {
    intent,
    count,
    extras,
    adapter,
    show_open_count: blob.includes("open count") || blob.includes("how many"),
    raw,
    batches,
    priority,
    extras_count: extrasCount,
  };
}

export function looksLikeDemoRequest(question: string): boolean {
  const spec = parseRequest(question);
  if (spec.intent === "reset" || spec.intent === "seed" || spec.intent === "connect") return true;
  if (!spec.batches.length) return false;
  const blob = (question || "").toLowerCase().split(/\s+/).join(" ");
  return Boolean(
    CREATE.test(blob) ||
      adaptersIn(blob).length ||
      /\b(?:create|make|generate|add|load|ingest|ingestion|cases?|tickets?|incidents?|seed|engineers?)\b/.test(blob),
  );
}
