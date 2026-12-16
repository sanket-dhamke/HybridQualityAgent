import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { sql } from "./db";

const PREFIX = "v1:";
const KEY_NAME = "jira_wrap_key";

async function wrapKey(): Promise<Buffer> {
  const existing = await sql<{ value: string }>("select value from app_kv where name = $1", [KEY_NAME]);
  if (existing[0]?.value && /^[a-f0-9]{64}$/.test(existing[0].value)) {
    return Buffer.from(existing[0].value, "hex");
  }
  const generated = randomBytes(32);
  await sql(
    `insert into app_kv (name, value, updated_at) values ($1, $2, now())
     on conflict (name) do nothing`,
    [KEY_NAME, generated.toString("hex")],
  );
  const stored = await sql<{ value: string }>("select value from app_kv where name = $1", [KEY_NAME]);
  const hex = stored[0]?.value;
  if (!hex || !/^[a-f0-9]{64}$/.test(hex)) {
    throw new Error("Could not load the credential wrap key.");
  }
  return Buffer.from(hex, "hex");
}

export async function sealSecret(plaintext: string): Promise<string> {
  const key = await wrapKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const packed = Buffer.concat([iv, cipher.getAuthTag(), encrypted]);
  return PREFIX + packed.toString("base64url");
}

export async function openSecret(packed: string): Promise<string> {
  if (!packed.startsWith(PREFIX)) return packed;
  const key = await wrapKey();
  const buf = Buffer.from(packed.slice(PREFIX.length), "base64url");
  if (buf.length < 29) throw new Error("Stored credential is not readable.");
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const encrypted = buf.subarray(28);
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}
