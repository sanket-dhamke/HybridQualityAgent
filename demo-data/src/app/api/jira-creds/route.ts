import { allowSameOriginWrite } from "@/lib/csrf";
import { runWithJiraCreds, verifyLive } from "@/lib/demo-data/jira-live";
import {
  clearVisitorJira,
  loadVisitorJira,
  parseJiraInput,
  publicJiraStatus,
  saveVisitorJira,
} from "@/lib/demo-data/jira-session";
import { jsonForVisitor, runWithVisitor, visitorFromRequest } from "@/lib/visitor";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const visitor = visitorFromRequest(request);
  const creds = await runWithVisitor(visitor.id, () => loadVisitorJira());
  return jsonForVisitor(visitor, publicJiraStatus(creds));
}

export async function DELETE(request: Request) {
  if (!allowSameOriginWrite(request)) {
    return Response.json({ error: "Cross-site writes are blocked." }, { status: 403 });
  }
  const visitor = visitorFromRequest(request);
  await runWithVisitor(visitor.id, () => clearVisitorJira());
  return jsonForVisitor(visitor, publicJiraStatus(null));
}

export async function POST(request: Request) {
  if (!allowSameOriginWrite(request)) {
    return Response.json({ error: "Cross-site writes are blocked." }, { status: 403 });
  }
  const visitor = visitorFromRequest(request);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonForVisitor(visitor, { error: "Send JSON credentials." }, { status: 400 });
  }
  const parsed = parseJiraInput((body || {}) as Record<string, string>);
  if (!parsed) {
    return jsonForVisitor(
      visitor,
      { error: "Need an https atlassian.net site, email, and API token." },
      { status: 400 },
    );
  }
  const checked = await runWithVisitor(visitor.id, () =>
    runWithJiraCreds(parsed, async () => {
      const verify = await verifyLive();
      if (!verify.ok || !verify.projectOk) {
        return { error: verify.error || "Jira did not accept those credentials." };
      }
      await saveVisitorJira(parsed);
      return {
        ...publicJiraStatus(parsed),
        account: verify.account,
        labeled: verify.labeled,
      };
    }),
  );
  if ("error" in checked) {
    return jsonForVisitor(visitor, checked, { status: 400 });
  }
  return jsonForVisitor(visitor, checked);
}
