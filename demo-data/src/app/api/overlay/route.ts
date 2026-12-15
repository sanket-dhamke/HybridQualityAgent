import {
  deskCasesToClosed,
  readOverlay,
  ticketsToDeskCases,
  ticketsToOpenIssues,
} from "@/lib/demo-data/overlay";

export const dynamic = "force-dynamic";

const ALLOW_ORIGIN = "https://meridian-4b89.apps.grok.bot";

function headers(): Headers {
  return new Headers({
    "cache-control": "no-store",
    "access-control-allow-origin": ALLOW_ORIGIN,
    "access-control-allow-methods": "GET",
    vary: "Origin",
  });
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: headers() });
}

export async function GET() {
  const overlay = await readOverlay();
  const desk = ticketsToDeskCases(overlay.tickets, overlay.updatedAt);
  const cases = desk.filter((item) => item.open);
  const closed = deskCasesToClosed(desk);
  const openIssues = ticketsToOpenIssues(overlay.tickets);
  return Response.json(
    {
      source: "labeled-cases",
      dummy: true,
      tickets: overlay.tickets,
      cases,
      closed,
      openIssues,
      updatedAt: overlay.updatedAt,
    },
    { headers: headers() },
  );
}
