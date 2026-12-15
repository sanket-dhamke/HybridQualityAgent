import { allowSameOriginWrite } from "@/lib/csrf";
import { verifyLive } from "@/lib/demo-data/jira-live";
import { parseJiraCreds, runWithJiraCreds } from "@/lib/demo-data/jira-session";
import { allowChatBurst } from "@/lib/rate-limit";
import { jsonForVisitor, visitorFromRequest } from "@/lib/visitor";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST(request: Request) {
  if (!allowSameOriginWrite(request)) {
    return Response.json({ error: "Cross-site writes are blocked." }, { status: 403 });
  }
  const visitor = visitorFromRequest(request);
  if (!(await allowChatBurst(visitor.id))) {
    return jsonForVisitor(visitor, { error: "Too many Jira checks. Wait a few minutes." }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonForVisitor(visitor, { error: "Send JSON with email and token." }, { status: 400 });
  }
  const parsed = parseJiraCreds(body);
  if (parsed.error) {
    return jsonForVisitor(visitor, { error: parsed.error }, { status: 400 });
  }
  if (!parsed.creds) {
    return jsonForVisitor(
      visitor,
      { error: "Enter Atlassian email and API token, then click Save." },
      { status: 400 },
    );
  }
  const check = await runWithJiraCreds(parsed.creds, () => verifyLive());
  return jsonForVisitor(visitor, check);
}
