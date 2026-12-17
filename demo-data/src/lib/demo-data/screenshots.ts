import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { demoPngBytes } from "./png";

export type Shot = { bytes: Buffer; name: string; mime: string };

const SHOTS: Array<{ test: RegExp; file: string }> = [
  { test: /etcd|wal|fsync|control plane/i, file: "jira-npe-stack.jpg" },
  { test: /404|not found|dns|servfail/i, file: "jira-404.jpg" },
  { test: /invoice|meter|usage|500 internal/i, file: "jira-http-500.jpg" },
  { test: /401|unauthorized|okta|scim|login|sso|cookie|session|workspace|key rotation/i, file: "jira-auth-401.jpg" },
  { test: /502|tls|handshake|certificate/i, file: "jira-tls-502.jpg" },
];

const FILES = [
  "jira-tls-502.jpg",
  "jira-npe-stack.jpg",
  "jira-auth-401.jpg",
  "jira-http-500.jpg",
  "jira-404.jpg",
];

function shotDir(): string {
  const candidates = [
    join(process.cwd(), "public", "jira-shots"),
    join(process.cwd(), "demo-data", "public", "jira-shots"),
  ];
  return candidates.find((dir) => existsSync(join(dir, FILES[0]))) || candidates[0];
}

export function screenshotFor(summary: string, index: number): Shot {
  const match = SHOTS.find((row) => row.test.test(summary));
  const file = match?.file || FILES[(index - 1) % FILES.length];
  const path = join(shotDir(), file);
  const name = file.replace(/^jira-/, `screenshot-${index}-`);
  if (existsSync(path)) {
    return { bytes: readFileSync(path), name, mime: "image/jpeg" };
  }
  return { bytes: demoPngBytes(index, 320), name: `screenshot-${index}.png`, mime: "image/png" };
}
