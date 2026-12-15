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
  open: boolean;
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
    return {
      id,
      ticketKey: ticket.key,
      adapter: ticket.adapter,
      system: ticket.system,
      title: ticket.summary,
      body: ticket.description,
      product: ticket.system,
      symptoms: ticket.summary
        .split(/[,\-–]/)
        .map((part) => part.trim())
        .filter(Boolean)
        .slice(0, 3),
      errorCodes: [],
      customerId: CUSTOMERS[(n - 1) % CUSTOMERS.length],
      severity,
      slaHoursRemaining: { S1: 2, S2: 8, S3: 24, S4: 48 }[severity],
      openedAt: stamp,
      channel: ticket.system,
      queue: severity === "S1" ? "Engineering" : severity === "S2" ? "L1" : "L2",
      telemetryIds: [],
      requester: ticket.reporter,
      requesterRole: "Customer",
      open: ticket.open,
    };
  });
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
