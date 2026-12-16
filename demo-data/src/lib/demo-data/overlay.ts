import { sql } from "../db";
import type { TicketPreview } from "./preview";

const OVERLAY_CAP = 80;
export const LABELED_CASES_URL = "https://labeled-cases.apps.grok.bot";
export const MERIDIAN_DESK = "https://meridian-4b89.apps.grok.bot/";

const CUSTOMERS = [
  { id: "c-northstar", name: "Northstar Bank", role: "SRE, Northstar" },
  { id: "c-brightline", name: "Brightline Health", role: "SRE, Brightline" },
  { id: "c-kestrel", name: "Kestrel Logistics", role: "SRE, Kestrel" },
  { id: "c-paperkite", name: "Paperkite", role: "SRE, Paperkite" },
  { id: "c-lumenfold", name: "Lumenfold Media", role: "SRE, Lumenfold" },
  { id: "c-harbor", name: "Harbor Municipal", role: "SRE, Harbor" },
];

const OWNERS = ["p-priya", "p-jonah", "p-samir", "p-luis", "p-amira", "p-helen"];
const CHANNELS = ["Phone", "Email", "Chat", "Portal"];

const CASE_PREFIX: Record<string, string> = {
  jira: "JD",
  salesforce: "SF",
  sap: "SAP",
  servicenow: "SN",
  zendesk: "ZD",
};

/** Helios catalog so recommendAll / account / telemetry / record match CS-4390. */
const HELIOS_DNA: {
  product: string;
  symptoms: string[];
  errorCodes: string[];
  telemetryIds: string[];
  queue: "L1" | "L2" | "L3" | "Engineering";
  articleIds: string[];
  skills: string[];
  narrative: string;
  rootCause: string;
  steps: string[];
}[] = [
  {
    product: "Runtime",
    symptoms: ["control plane latency", "etcd fsync", "disk watermark"],
    errorCodes: ["ETCD-FSYNC-91"],
    telemetryIds: ["t-etcd"],
    queue: "Engineering",
    articleIds: ["KB-307"],
    skills: ["etcd"],
    narrative:
      "The control-plane graph tracks etcd wal fsync, and member b is at 91% disk. We have not failed over.",
    rootCause: "etcd disk watermark slowing wal fsync",
    steps: [
      "Attach the wal fsync chart and the disk watermark for member b.",
      "Confirm the volume is the cause and the client is not a retry storm.",
      "Hand the case to the runtime specialist with that packet attached.",
      "Expand the volume or move the member, then recheck API latency with the customer.",
    ],
  },
  {
    product: "Edge Gateway",
    symptoms: ["502", "handshake failure", "certificate rotation"],
    errorCodes: ["EDGE-TLS-014"],
    telemetryIds: ["t-tls"],
    queue: "Engineering",
    articleIds: ["KB-441"],
    skills: ["tls-pki", "ingress"],
    narrative:
      "Rotation finished overnight. Two gateway pods still present the previous leaf, and handshake failures are climbing.",
    rootCause: "stale ingress leaf after certificate rotation",
    steps: [
      "Compare the served serial on every edge pod with the rotation record.",
      "Restart only the pods still presenting the previous leaf.",
      "Recheck handshake failures on the VIP before paging further.",
    ],
  },
  {
    product: "Identity",
    symptoms: ["login loop", "scim push", "session cookie"],
    errorCodes: ["IDP-SESSION-22"],
    telemetryIds: ["t-sso"],
    queue: "L1",
    articleIds: ["KB-228"],
    skills: ["okta-scim", "sso-session"],
    narrative:
      "Sessions issued before a group push keep the old roles. The clinic workspace is looping on login.",
    rootCause: "Okta SCIM push left stale sessions in replay",
    steps: [
      "Revoke sessions issued before the group push.",
      "Force one clean login and confirm the new roles.",
      "Keep the case at L1 unless SCIM itself is failing.",
    ],
  },
  {
    product: "Commerce",
    symptoms: ["usage meter", "invoice mismatch"],
    errorCodes: ["BILL-METER-08"],
    telemetryIds: ["t-meter"],
    queue: "L2",
    articleIds: ["KB-118"],
    skills: ["usage-metering", "billing-disputes"],
    narrative:
      "The usage meter and the invoice preview disagree. Finance will dispute before they renew.",
    rootCause: "metering retries counted as real usage",
    steps: [
      "Separate metering retries from real usage.",
      "Recompute the preview and send the chart with the decision.",
      "Do not issue a credit until the spike is explained.",
    ],
  },
  {
    product: "Runtime",
    symptoms: ["pod eviction", "scheduling"],
    errorCodes: ["K8S-EVICT-11"],
    telemetryIds: ["t-evict"],
    queue: "L2",
    articleIds: ["KB-090"],
    skills: ["k8s-scheduling"],
    narrative:
      "Memory pressure met a disruption budget that blocks the drain. Night sort is delayed.",
    rootCause: "node pressure eviction against a blocking budget",
    steps: [
      "Cordon the noisy node and wait for replacement pods.",
      "Confirm the disruption budget before anyone drains further.",
      "Hand to runtime if pods stay Pending.",
    ],
  },
  {
    product: "Data",
    symptoms: ["audit export", "pipeline lag"],
    errorCodes: ["AUDIT-PIPE-04"],
    telemetryIds: ["t-audit"],
    queue: "L2",
    articleIds: ["KB-640"],
    skills: ["audit-pipeline"],
    narrative:
      "Audit exports land in a SIEM. A gap longer than a shift becomes a compliance finding.",
    rootCause: "audit collector lag on a skewed partition",
    steps: [
      "Check collector lag and rebalance the stuck partition.",
      "Confirm the September partition key is present.",
      "Escalate only if the gap crosses a shift.",
    ],
  },
  {
    product: "Edge Gateway",
    symptoms: ["dns lookup", "resolver timeout"],
    errorCodes: ["EDGE-DNS-03"],
    telemetryIds: ["t-dns"],
    queue: "L1",
    articleIds: ["KB-512"],
    skills: ["private-link", "dns"],
    narrative:
      "Private Link feeds the render farm. Short DNS flaps drop in-flight jobs.",
    rootCause: "Private Link DNS flap",
    steps: [
      "Capture SERVFAIL bursts and compare resolver TTL with the zone.",
      "Set the documented fix and recheck in-flight jobs.",
      "Keep L1 unless the zone itself is wrong.",
    ],
  },
  {
    product: "Identity",
    symptoms: ["api keys", "rotation"],
    errorCodes: ["IDP-KEYS-19"],
    telemetryIds: ["t-keys"],
    queue: "L2",
    articleIds: ["KB-077"],
    skills: ["workspace-admin"],
    narrative:
      "A workspace key rotation is blocking the ticket. Admins can mint the next key without waiting.",
    rootCause: "workspace key rotation without a clean revoke",
    steps: [
      "Mint the next key, revoke the old one, confirm from security settings.",
      "Tell the requester to retry with the new key.",
      "Leave the case at L2.",
    ],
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
  articleIds: string[];
  skills: string[];
  rootCause: string;
  steps: string[];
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
  note?: string;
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

function gaussBody(
  ticket: TicketPreview,
  dna: (typeof HELIOS_DNA)[number],
  customer: (typeof CUSTOMERS)[number],
): string {
  const fields = ticket.fields.map((field) => `${field.label}: ${field.value}`).join("\n");
  const comments = ticket.comments
    .map((comment) => `${comment.author}: ${comment.body}`)
    .join("\n");
  return [
    `${ticket.summary} opened from ${ticket.system} as ${ticket.key}. ${dna.narrative}`,
    `${customer.name} is on the line. Error ${dna.errorCodes[0]} matches the ${dna.product} signature. Telemetry ${dna.telemetryIds[0]} is attached. We have not failed over.`,
    ticket.description,
    `Source ticket ${ticket.key} · ${ticket.status} · ${ticket.priority} · assignee ${ticket.assignee} · reporter ${ticket.reporter}.`,
    fields && `Source fields\n${fields}`,
    comments && `Comments\n${comments}`,
    ticket.hasLog ? "Work log is attached on the source ticket." : "",
    ticket.hasImage ? "Screenshot is attached on the source ticket." : "",
    "Personal Meridian lab — dummy tenant. Not affiliated with GaussIQ.",
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function ticketsToDeskCases(
  tickets: TicketPreview[],
  openedAt: string | null,
): MeridianDeskCase[] {
  const stamp = openedAt || new Date().toISOString();
  const base = Date.parse(stamp) || Date.now();
  return tickets.map((ticket, index) => {
    const n = index + 1;
    const severity = severityFor(ticket.priority);
    const id = deskCaseId(ticket.adapter, n);
    const dna = HELIOS_DNA[(n - 1) % HELIOS_DNA.length];
    const customer = CUSTOMERS[(n - 1) % CUSTOMERS.length];
    const queue = severity === "S1" ? "Engineering" : dna.queue;
    return {
      id,
      ticketKey: ticket.key,
      adapter: ticket.adapter,
      sourceAdapter: ticket.adapter,
      system: ticket.system,
      title: ticket.summary,
      body: gaussBody(ticket, dna, customer),
      product: dna.product,
      symptoms: dna.symptoms,
      errorCodes: dna.errorCodes,
      customerId: customer.id,
      severity,
      slaHoursRemaining: { S1: 2, S2: 8, S3: 24, S4: 48 }[severity],
      openedAt: new Date(base - n * 7 * 60 * 1000).toISOString(),
      channel: CHANNELS[(n - 1) % CHANNELS.length],
      queue,
      telemetryIds: dna.telemetryIds,
      requester: ticket.reporter,
      requesterRole: customer.role,
      articleIds: dna.articleIds,
      skills: dna.skills,
      rootCause: dna.rootCause,
      steps: dna.steps,
      open: ticket.open,
    };
  });
}

export function deskCasesToClosed(cases: MeridianDeskCase[]): MeridianClosedCase[] {
  return cases
    .filter((item) => !item.open)
    .map((item, index) => ({
      id: item.id,
      ticketKey: item.ticketKey,
      sourceAdapter: item.sourceAdapter,
      system: item.system,
      title: item.title,
      product: item.product,
      symptoms: item.symptoms,
      errorCodes: item.errorCodes,
      rootCause: item.rootCause,
      steps: item.steps,
      articleIds: item.articleIds,
      tier: item.queue === "Engineering" ? "Engineering" : item.queue,
      escalated: item.queue === "Engineering",
      unnecessaryEscalation: false,
      hours: item.severity === "S1" ? 6 : 3,
      customerId: item.customerId,
      severity: item.severity,
      resolvedBy: OWNERS[index % OWNERS.length],
      skills: item.skills,
      resolvedAt: item.openedAt,
      outcome: "resolved",
      note: `${item.system} ${item.ticketKey} closed in the dummy tenant. Same skills and article as a live GaussIQ close.`,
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
