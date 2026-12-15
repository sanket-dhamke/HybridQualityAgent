import { sql } from "../db";
import type { TicketPreview } from "./preview";

const OVERLAY_CAP = 80;
export const LABELED_CASES_URL = "https://labeled-cases.apps.grok.bot";
export const MERIDIAN_DESK = "https://meridian-4b89.apps.grok.bot/";

/** Shape Meridian's `JiraOpenIssue` expects on Live Jira cards. */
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

export function ticketsToOpenIssues(tickets: TicketPreview[]): MeridianOpenIssue[] {
  return tickets.map((ticket) => ({
    key: ticket.key,
    url: `${LABELED_CASES_URL}/overlay#${encodeURIComponent(ticket.key)}`,
    summary: ticket.summary,
    status: ticket.status,
    assignee: ticket.assignee || null,
    reporter: ticket.reporter || null,
    priority: ticket.priority || null,
    caseId: null,
  }));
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
