import { allowSameOriginWrite } from "@/lib/csrf";
import { requestIsSignedIn } from "@/lib/desk-session";
import { runWithJiraCreds } from "@/lib/demo-data/jira-live";
import { loadJiraForLive } from "@/lib/demo-data/jira-session";
import { runWithSalesforceCreds } from "@/lib/demo-data/salesforce-live";
import { loadSalesforceForLive } from "@/lib/demo-data/salesforce-session";
import { demoRequestMutates, route } from "@/lib/demo-data/router";
import { allowChatBurst } from "@/lib/rate-limit";
import { jsonForVisitor, runWithVisitor, visitorFromRequest } from "@/lib/visitor";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_QUESTION = 2000;

export async function POST(request: Request) {
  if (!allowSameOriginWrite(request)) {
    return Response.json({ error: "Cross-site writes are blocked." }, { status: 403 });
  }
  const visitor = visitorFromRequest(request);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonForVisitor(visitor, { error: "Send JSON { question }." }, { status: 400 });
  }
  const question =
    body && typeof body === "object" && "question" in body
      ? String((body as { question?: unknown }).question || "")
      : "";
  if (question.length > MAX_QUESTION) {
    return jsonForVisitor(visitor, { error: "Question is too long." }, { status: 400 });
  }
  const signedIn = await requestIsSignedIn(request);
  if (demoRequestMutates(question) && !signedIn) {
    return jsonForVisitor(
      visitor,
      { error: "Sign in to connect, create, seed, or reset tickets. Public chat stays dummy fixtures only." },
      { status: 401 },
    );
  }
  if (demoRequestMutates(question) && !(await allowChatBurst(visitor.id))) {
    return jsonForVisitor(
      visitor,
      { error: "Too many create/reset/seed requests. Wait a few minutes." },
      { status: 429 },
    );
  }
  const result = await runWithVisitor(visitor.id, async () => {
    const jira = signedIn ? await loadJiraForLive() : null;
    const salesforce = signedIn ? await loadSalesforceForLive() : null;
    return runWithJiraCreds(jira, () => runWithSalesforceCreds(salesforce, () => route(question)));
  });
  return jsonForVisitor(visitor, result);
}
