import { allowSameOriginWrite } from "@/lib/csrf";
import { verifyLive } from "@/lib/demo-data/jira-live";
import { parseJiraCreds, runWithJiraCreds } from "@/lib/demo-data/jira-session";
import { allowChatBurst, clientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST(request: Request) {
  if (!allowSameOriginWrite(request)) {
    return Response.json({ error: "Cross-site writes are blocked." }, { status: 403 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send JSON with email and token." }, { status: 400 });
  }
  const parsed = parseJiraCreds(body);
  if (parsed.error) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }
  if (!parsed.creds) {
    return Response.json(
      { error: "Enter Atlassian email and API token, then click Save." },
      { status: 400 },
    );
  }
  if (!(await allowChatBurst(clientIp(request)))) {
    return Response.json(
      { error: "Too many Jira checks. Wait a few minutes." },
      { status: 429 },
    );
  }
  const check = await runWithJiraCreds(parsed.creds, () => verifyLive());
  return Response.json(check, { headers: { "cache-control": "private, no-store" } });
}
