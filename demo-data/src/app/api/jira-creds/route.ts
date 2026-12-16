import { allowSameOriginWrite } from "@/lib/csrf";
import { requestIsSignedIn } from "@/lib/desk-session";
import { runWithJiraCreds, verifyLive } from "@/lib/demo-data/jira-live";
import {
  clearVisitorJira,
  envJira,
  loadVisitorJiraRow,
  parseJiraInput,
  publicJiraStatus,
  saveVisitorJira,
} from "@/lib/demo-data/jira-session";
import { jsonForVisitor, runWithVisitor, visitorFromRequest } from "@/lib/visitor";

export const dynamic = "force-dynamic";

function deny(visitor: ReturnType<typeof visitorFromRequest>) {
  return jsonForVisitor(visitor, { error: "Sign in to connect Jira." }, { status: 401 });
}

export async function GET(request: Request) {
  const visitor = visitorFromRequest(request);
  if (!(await requestIsSignedIn(request))) return deny(visitor);
  const creds = await runWithVisitor(visitor.id, () => loadVisitorJiraRow());
  return jsonForVisitor(visitor, {
    ...publicJiraStatus(creds),
    bound: Boolean(envJira()),
  });
}

export async function DELETE(request: Request) {
  if (!allowSameOriginWrite(request)) {
    return Response.json({ error: "Cross-site writes are blocked." }, { status: 403 });
  }
  const visitor = visitorFromRequest(request);
  if (!(await requestIsSignedIn(request))) return deny(visitor);
  await runWithVisitor(visitor.id, () => clearVisitorJira());
  return jsonForVisitor(visitor, { ...publicJiraStatus(null), bound: Boolean(envJira()) });
}

export async function POST(request: Request) {
  if (!allowSameOriginWrite(request)) {
    return Response.json({ error: "Cross-site writes are blocked." }, { status: 403 });
  }
  const visitor = visitorFromRequest(request);
  if (!(await requestIsSignedIn(request))) return deny(visitor);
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
        bound: Boolean(envJira()),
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
