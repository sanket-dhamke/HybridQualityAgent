import { allowSameOriginWrite } from "@/lib/csrf";
import {
  clearSessionCookieHeader,
  destroyDeskSession,
  sessionFromRequest,
} from "@/lib/desk-session";
import { jsonForVisitor, visitorFromRequest } from "@/lib/visitor";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!allowSameOriginWrite(request)) {
    return Response.json({ error: "Cross-site writes are blocked." }, { status: 403 });
  }
  const visitor = visitorFromRequest(request);
  await destroyDeskSession(sessionFromRequest(request));
  return jsonForVisitor(visitor, { signedIn: false }, { cookies: [clearSessionCookieHeader()] });
}
