import { requireIdentity } from "../../../../cursor/identity";
import { allowSameOriginWrite } from "@/lib/csrf";
import { route } from "@/lib/demo-data/router";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_QUESTION = 2000;

export async function POST(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  if (!allowSameOriginWrite(request) && identity.kind !== "key") {
    return Response.json({ error: "Cross-site writes are blocked." }, { status: 403 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send JSON { question }." }, { status: 400 });
  }
  const question =
    body && typeof body === "object" && "question" in body
      ? String((body as { question?: unknown }).question || "")
      : "";
  if (question.length > MAX_QUESTION) {
    return Response.json({ error: "Question is too long." }, { status: 400 });
  }
  const result = await route(question);
  return Response.json(result, { headers: { "cache-control": "private, no-store" } });
}
