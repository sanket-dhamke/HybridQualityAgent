import { sql } from "../db";
import type { TicketPreview } from "./preview";

const OVERLAY_CAP = 80;
export const LABELED_CASES_URL = "https://labeled-cases.apps.grok.bot";
export const MERIDIAN_DESK = "https://meridian-4b89.apps.grok.bot/";

const CUSTOMERS = [
  "c-northstar",
  "c-brightline",
  "c-kestrel",
  "c-paperkite",
  "c-lumenfold",
  "c-harbor",
];

const CASE_PREFIX: Record<string, string> = {
  jira: "JD",
  salesforce: "SF",
  sap: "SAP",
  servicenow: "SN",
  zendesk: "ZD",
};

/** Helios catalog fields so recommendAll / accept / record work like CS-4390. */
const HELIOS_DNA: {
  product: string;
  symptoms: string[];
  errorCodes: string[];
  telemetryIds: string[];
  queue: "L1" | "L2" | "L3" | "Engineering";
}[] = [
  {
    product: "Runtime",
    symptoms: ["control plane latency", "etcd fsync", "disk watermark"],
    errorCodes: ["ETCD-FSYNC-91"],
    telemetryIds: ["t-etcd"],
    queue: "Engineering",
  },
  {
    product: "Edge Gateway",
    symptoms: ["502", "handshake failure", "certificate rotation"],
    errorCodes: ["EDGE-TLS-014"],
    telemetryIds: ["t-tls"],
    queue: "Engineering",
  },
  {
    product: "Identity",
    symptoms: ["login loop", "scim push", "session cookie"],
    errorCodes: ["IDP-SESSION-22"],
    telemetryIds: ["t-sso"],
    queue: "L1",
  },
  {
    product: "Commerce",
    symptoms: ["usage meter", "invoice mismatch"],
    errorCodes: ["BILL-METER-08"],
    telemetryIds: ["t-meter"],
    queue: "L2",
  },
  {
    product: "Runtime",
    symptoms: ["pod eviction", "scheduling"],
    errorCodes: ["K8S-EVICT-11"],
    telemetryIds: ["t-evict"],
    queue: "L2",
  },
  {
    product: "Data",
    symptoms: ["audit export", "pipeline lag"],
    errorCodes: ["AUDIT-PIPE-04"],
    telemetryIds: ["t-audit"],
    queue: "L2",
  },
  {
    product: "Edge Gateway",
    symptoms: ["dns lookup", "resolver timeout"],
    errorCodes: ["EDGE-DNS-03"],
    telemetryIds: ["t-dns"],
    queue: "L1",
  },
  {
    product: "Identity",
    symptoms: ["api keys", "rotation"],
    errorCodes: ["IDP-KEYS-19"],
    telemetryIds: ["t-keys"],
    queue: "L2",
  },
];

/** Meridian `OpenCase` plus source-system fields for logos on the desk. */
export type MeridianDeskCase = {
  id: string;
  ticketKey: string;
  adapter: string;
  system: string;
  title: string;
  body: string;
  product: string;
  symptoms: string[];
  errorCodes: string[];
  customerId: string;
  severity: "S1" | "S2" | "S3" | "S4";
  slaHoursRemaining: number;
  openedAt: string;
  channel: string;
  queue: "L1" | "L2" | "L3" | "Engineering";
  telemetryIds: string[];
  requester: string;
  requesterRole: string;
  sourceAdapter: string;
  open: boolean;
};

export type MeridianClosedCase = {
  id: string;
  ticketKey: string;
  sourceAdapter: string;
  system: string;
  title: string;
  product: string;
  symptoms: string[];
  errorCodes: string[];
  rootCause: string;
  steps: string[];
  articleIds: string[];
  tier: "L1" | "L2" | "L3" | "Engineering";
  escalated: boolean;
  unnecessaryEscalation: boolean;
  hours: number;
  customerId: string;
  severity: MeridianDeskCase["severity"];
  resolvedBy: string;
  skills: string[];
  resolvedAt: string;
  outcome: "resolved";
};

export type MeridianOpenIssue = {
  key: string;
  url: string;
  summary: string;
  status: string;
  assignee: string | null;
  reporter: string | null;
  priority: string | null;
  caseId: string | null;
};

function deskCaseId(adapter: string, index: number): string {
  const prefix = CASE_PREFIX[adapter] || "JD";
  return `${prefix}-${String(index).padStart(4, "0")}`;
}

function severityFor(priority: string): MeridianDeskCase["severity"] {
  const text = priority.toLowerCase();
  if (
    text.includes("highest") ||
    text.includes("critical") ||
    text.includes("urgent") ||
    text.includes("very high") ||
    text.startsWith("1")
  ) {
    return "S1";
  }
  if (text.includes("high") || text.startsWith("2")) return "S2";
  if (text.includes("low") || text.startsWith("4") || text.startsWith("7") || text.startsWith("9")) {
    return "S4";
  }
  return "S3";
}

export function ticketsToDeskCases(
  tickets: TicketPreview[],
  openedAt: string | null,
): MeridianDeskCase[] {
  const stamp = openedAt || new Date().toISOString();
  return tickets.map((ticket, index) => {
    const n = index + 1;
    const severity = severityFor(ticket.priority);
    const id = deskCaseId(ticket.adapter, n);
    const dna = HELIOS_DNA[(n - 1) % HELIOS_DNA.length];
    const fieldLines = ticket.fields.map((field) => `${field.label}: ${field.value}`).join("\n");
    const commentLines = ticket.comments
      .map((comment) => `${comment.author}: ${comment.body}`)
      .join("\n");
    const body = [
      ticket.description,
      fieldLines && `Source fields\n${fieldLines}`,
      commentLines && `Comments\n${commentLines}`,
      ticket.hasLog ? "Work log attached on the dummy ticket." : "",
      ticket.hasImage ? "Screenshot attached on the dummy ticket." : "",
    ]
      .filter(Boolean)
      .join("\n\n");
    return {
      id,
      ticketKey: ticket.key,
      adapter: ticket.adapter,
      sourceAdapter: ticket.adapter,
      system: ticket.system,
      title: ticket.summary,
      body,
      product: dna.product,
      symptoms: dna.symptoms,
      errorCodes: dna.errorCodes,
      customerId: CUSTOMERS[(n - 1) % CUSTOMERS.length],
      severity,
      slaHoursRemaining: { S1: 2, S2: 8, S3: 24, S4: 48 }[severity],
      openedAt: stamp,
      channel: ticket.system,
      queue: severity === "S1" ? "Engineering" : dna.queue,
      telemetryIds: dna.telemetryIds,
      requester: ticket.reporter,
      requesterRole: "Customer",
      open: ticket.open,
    };
  });
}

export function deskCasesToClosed(cases: MeridianDeskCase[]): MeridianClosedCase[] {
  return cases
    .filter((item) => !item.open)
    .map((item) => ({
      id: item.id,
      ticketKey: item.ticketKey,
      sourceAdapter: item.sourceAdapter,
      system: item.system,
      title: item.title,
      product: item.product,
      symptoms: item.symptoms,
      errorCodes: item.errorCodes,
      rootCause: `${item.system} ticket ${item.ticketKey} was already closed in the dummy tenant.`,
      steps: [
        "Confirm the source ticket is done.",
        "Keep the same owner and skills on this desk.",
      ],
      articleIds: [],
      tier: item.queue === "Engineering" ? "Engineering" : item.queue,
      escalated: item.queue === "Engineering",
      unnecessaryEscalation: false,
      hours: 3,
      customerId: item.customerId,
      severity: item.severity,
      resolvedBy: "p-priya",
      skills: [],
      resolvedAt: item.openedAt,
      outcome: "resolved",
    }));
}

export function ticketsToOpenIssues(tickets: TicketPreview[]): MeridianOpenIssue[] {
  const cases = ticketsToDeskCases(tickets, null);
  return tickets.map((ticket, index) => {
    const desk = cases[index];
    return {
      key: ticket.key,
      url: `${MERIDIAN_DESK}cases/${desk.id}`,
      summary: ticket.summary,
      status: ticket.status,
      assignee: ticket.assignee || null,
      reporter: ticket.reporter || null,
      priority: ticket.priority || null,
      caseId: desk.id,
    };
  });
}

export async function writeOverlay(tickets: TicketPreview[]): Promise<void> {
  const clipped = tickets.slice(0, OVERLAY_CAP);
  await sql(
    `insert into demo_overlay (id, tickets, updated_at)
     values (1, $1::jsonb, now())
     on conflict (id) do update set tickets = excluded.tickets, updated_at = now()`,
    [JSON.stringify(clipped)],
  );
}

export async function clearOverlay(): Promise<void> {
  await sql(
    `insert into demo_overlay (id, tickets, updated_at)
     values (1, '[]'::jsonb, now())
     on conflict (id) do update set tickets = '[]'::jsonb, updated_at = now()`,
  );
}

export async function readOverlay(): Promise<{ tickets: TicketPreview[]; updatedAt: string | null }> {
  const rows = await sql<{ tickets: TicketPreview[] | string; updated_at: string | Date }>(
    "select tickets, updated_at from demo_overlay where id = 1",
  );
  const row = rows[0];
  if (!row) return { tickets: [], updatedAt: null };
  let tickets: TicketPreview[] = [];
  if (Array.isArray(row.tickets)) tickets = row.tickets;
  else if (typeof row.tickets === "string") {
    try {
      const parsed = JSON.parse(row.tickets) as unknown;
      if (Array.isArray(parsed)) tickets = parsed as TicketPreview[];
    } catch {
      tickets = [];
    }
  }
  const updatedAt =
    row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at || "");
  return { tickets: tickets.slice(0, OVERLAY_CAP), updatedAt: updatedAt || null };
}
