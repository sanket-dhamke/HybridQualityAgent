import { createHash } from "node:crypto";
import { sql } from "./db";

const WINDOW_MS = 10 * 60 * 1000;
const VISITOR_MAX = 12;
const LOGIN_VISITOR_MAX = 8;
const LOGIN_USER_MAX = 20;

export async function allowChatBurst(visitorId: string): Promise<boolean> {
  await sql("delete from chat_rate where window_start < now() - interval '1 hour'");
  return bump(`chat:${visitorId}`, VISITOR_MAX);
}

export async function allowLoginBurst(visitorId: string): Promise<boolean> {
  await sql("delete from chat_rate where window_start < now() - interval '1 hour'");
  if (!(await bump(`login:visitor:${visitorId}`, LOGIN_VISITOR_MAX))) return false;
  return bump("login:user:admin", LOGIN_USER_MAX);
}

async function bump(rawKey: string, maxHits: number): Promise<boolean> {
  const rateKey = createHash("sha256").update(rawKey).digest("hex").slice(0, 40);
  const now = Date.now();
  const rows = await sql<{ window_start: string | Date; hits: number }>(
    "select window_start, hits from chat_rate where rate_key = $1",
    [rateKey],
  );
  const row = rows[0];
  const start = row ? new Date(row.window_start).getTime() : 0;
  if (!row || now - start > WINDOW_MS) {
    await sql(
      `insert into chat_rate (rate_key, window_start, hits)
       values ($1, $2, 1)
       on conflict (rate_key) do update set window_start = excluded.window_start, hits = 1`,
      [rateKey, new Date(now).toISOString()],
    );
    return true;
  }
  if (row.hits >= maxHits) return false;
  await sql("update chat_rate set hits = hits + 1 where rate_key = $1", [rateKey]);
  return true;
}
