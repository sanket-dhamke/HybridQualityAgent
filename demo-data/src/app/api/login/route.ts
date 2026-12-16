import { allowSameOriginWrite } from "@/lib/csrf";
import { checkDeskLogin } from "@/lib/desk-gate";
import { createDeskSession, sessionCookieHeader } from "@/lib/desk-session";
import { allowLoginBurst } from "@/lib/rate-limit";
import { jsonForVisitor, visitorFromRequest } from "@/lib/visitor";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!allowSameOriginWrite(request)) {
    return Response.json({ error: "Cross-site writes are blocked." }, { status: 403 });
  }
  const visitor = visitorFromRequest(request);
  if (!(await allowLoginBurst(visitor.id))) {
    return jsonForVisitor(
      visitor,
      { error: "Too many sign-in tries. Wait a few minutes." },
      { status: 429 },
    );
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonForVisitor(visitor, { error: "Send JSON credentials." }, { status: 400 });
  }
  const username =
    body && typeof body === "object" && "username" in body
      ? String((body as { username?: unknown }).username || "")
      : "";
  const password =
    body && typeof body === "object" && "password" in body
      ? String((body as { password?: unknown }).password || "")
      : "";
  if (!checkDeskLogin(username, password)) {
    return jsonForVisitor(visitor, { error: "Sign-in did not match." }, { status: 401 });
  }
  const token = await createDeskSession();
  return jsonForVisitor(visitor, { signedIn: true }, { cookies: [sessionCookieHeader(token)] });
}
