import { allowSameOriginWrite } from "@/lib/csrf";
import { parseJiraCreds, runWithJiraCreds } from "@/lib/demo-data/jira-session";
import { route } from "@/lib/demo-data/router";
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
  if (!(await allowChatBurst(visitor.id))) {
    return jsonForVisitor(
      visitor,
      { error: "Too many create/reset/seed requests. Wait a few minutes." },
      { status: 429 },
    );
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonForVisitor(visitor, { error: "Send JSON { question }." }, { status: 400 });
  }
  const parsedCreds = parseJiraCreds(body);
  if (parsedCreds.error) {
    return jsonForVisitor(visitor, { error: parsedCreds.error }, { status: 400 });
  }
  const question =
    body && typeof body === "object" && "question" in body
      ? String((body as { question?: unknown }).question || "")
      : "";
  if (question.length > MAX_QUESTION) {
    return jsonForVisitor(visitor, { error: "Question is too long." }, { status: 400 });
  }
  const result = await runWithVisitor(visitor.id, () =>
    runWithJiraCreds(parsedCreds.creds, () => route(question)),
  );
  return jsonForVisitor(visitor, result);
}
