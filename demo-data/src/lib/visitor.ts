import { randomBytes } from "node:crypto";
import { AsyncLocalStorage } from "node:async_hooks";

export const VISITOR_COOKIE = "lc_visitor";
const VISITOR_RE = /^[a-f0-9]{64}$/;

const als = new AsyncLocalStorage<string>();

export type Visitor = { id: string; isNew: boolean };

export function visitorFromRequest(request: Request): Visitor {
  const raw = cookieValue(request.headers.get("cookie") || "", VISITOR_COOKIE);
  if (raw && VISITOR_RE.test(raw)) return { id: raw, isNew: false };
  return { id: randomBytes(32).toString("hex"), isNew: true };
}

export function runWithVisitor<T>(id: string, fn: () => Promise<T>): Promise<T> {
  return als.run(id, fn);
}

export function requireVisitorId(): string {
  const id = als.getStore();
  if (!id || !VISITOR_RE.test(id)) {
    throw new Error("This request has no visitor cookie.");
  }
  return id;
}

export function visitorCookieHeader(id: string): string {
  const secure = Boolean(process.env.CURSOR_APP_ID);
  const parts = [
    `${VISITOR_COOKIE}=${id}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=2592000",
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function jsonForVisitor(
  visitor: Visitor,
  body: unknown,
  init?: { status?: number; cookies?: string[] },
): Response {
  const headers = new Headers({ "cache-control": "private, no-store" });
  if (visitor.isNew) headers.append("Set-Cookie", visitorCookieHeader(visitor.id));
  for (const cookie of init?.cookies || []) headers.append("Set-Cookie", cookie);
  return Response.json(body, { status: init?.status ?? 200, headers });
}

export function cookieValue(header: string, name: string): string {
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=").trim();
  }
  return "";
}
