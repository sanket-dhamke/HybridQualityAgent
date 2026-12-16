import { randomBytes } from "node:crypto";
import { sql } from "./db";
import { cookieValue } from "./visitor";

export const SESSION_COOKIE = "lc_desk";
const TOKEN_RE = /^[a-f0-9]{64}$/;

export function sessionFromRequest(request: Request): string | null {
  const raw = cookieValue(request.headers.get("cookie") || "", SESSION_COOKIE);
  if (raw && TOKEN_RE.test(raw)) return raw;
  return null;
}

export function sessionCookieHeader(token: string): string {
  const secure = Boolean(process.env.CURSOR_APP_ID);
  const parts = [
    `${SESSION_COOKIE}=${token}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=604800",
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function clearSessionCookieHeader(): string {
  const secure = Boolean(process.env.CURSOR_APP_ID);
  const parts = [`${SESSION_COOKIE}=`, "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export async function createDeskSession(): Promise<string> {
  const token = randomBytes(32).toString("hex");
  await sql("insert into desk_session (token, created_at) values ($1, now())", [token]);
  return token;
}

export async function deskSessionIsValid(token: string | null): Promise<boolean> {
  if (!token || !TOKEN_RE.test(token)) return false;
  await sql("delete from desk_session where created_at < now() - interval '7 days'");
  const rows = await sql<{ token: string }>(
    "select token from desk_session where token = $1 and created_at > now() - interval '7 days'",
    [token],
  );
  return Boolean(rows[0]);
}

export async function destroyDeskSession(token: string | null): Promise<void> {
  if (!token || !TOKEN_RE.test(token)) return;
  await sql("delete from desk_session where token = $1", [token]);
}

export async function requestIsSignedIn(request: Request): Promise<boolean> {
  return deskSessionIsValid(sessionFromRequest(request));
}
