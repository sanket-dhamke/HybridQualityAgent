import { createHash } from "node:crypto";
import { sql } from "./db";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 12;

export async function allowChatBurst(ip: string): Promise<boolean> {
  const rateKey = createHash("sha256").update(ip || "unknown").digest("hex").slice(0, 40);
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
  if (row.hits >= MAX_HITS) return false;
  await sql("update chat_rate set hits = hits + 1 where rate_key = $1", [rateKey]);
  return true;
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for") || "";
  const first = forwarded.split(",")[0]?.trim();
  return first || request.headers.get("x-real-ip") || "unknown";
}
