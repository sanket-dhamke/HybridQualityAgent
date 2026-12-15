import { allowSameOriginWrite } from "@/lib/csrf";
import { parseJiraCreds, runWithJiraCreds } from "@/lib/demo-data/jira-session";
import { route } from "@/lib/demo-data/router";
import { allowChatBurst, clientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_QUESTION = 2000;

export async function POST(request: Request) {
  if (!allowSameOriginWrite(request)) {
    return Response.json({ error: "Cross-site writes are blocked." }, { status: 403 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send JSON { question }." }, { status: 400 });
  }
  const parsedCreds = parseJiraCreds(body);
  if (parsedCreds.error) {
    return Response.json({ error: parsedCreds.error }, { status: 400 });
  }
  const question =
    body && typeof body === "object" && "question" in body
      ? String((body as { question?: unknown }).question || "")
      : "";
  if (question.length > MAX_QUESTION) {
    return Response.json({ error: "Question is too long." }, { status: 400 });
  }
  if (parsedCreds.creds && !(await allowChatBurst(clientIp(request)))) {
    return Response.json(
      { error: "Too many create/reset/seed requests. Wait a few minutes." },
      { status: 429 },
    );
  }
  const result = await runWithJiraCreds(parsedCreds.creds, () => route(question));
  return Response.json(result, { headers: { "cache-control": "private, no-store" } });
}
