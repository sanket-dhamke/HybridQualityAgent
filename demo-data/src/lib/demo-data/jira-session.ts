import { sql } from "../db";
import { openSecret, sealSecret } from "../secret-box";
import { requireVisitorId } from "../visitor";

export const LIVE_MAX_CASES = 20;

export type VisitorJira = {
  site: string;
  email: string;
  token: string;
  projectKey: string;
};

export type PublicJiraStatus = {
  configured: boolean;
  site: string;
  email: string;
  projectKey: string;
};

function normalizeSite(raw: string): string {
  const text = raw.trim().replace(/\/+$/, "");
  if (!text) return "";
  try {
    const url = new URL(text.includes("://") ? text : `https://${text}`);
    if (url.protocol !== "https:") return "";
    if (!url.hostname.endsWith(".atlassian.net")) return "";
    return url.origin;
  } catch {
    return "";
  }
}

export function parseJiraInput(body: {
  site?: string;
  email?: string;
  token?: string;
  projectKey?: string;
}): VisitorJira | null {
  const site = normalizeSite(String(body.site || ""));
  const email = String(body.email || "").trim();
  const token = String(body.token || "").trim();
  const projectKey = (String(body.projectKey || "MER").trim().toUpperCase() || "MER");
  if (!site || !email || !token) return null;
  return { site, email, token, projectKey };
}

export async function loadVisitorJiraRow(): Promise<VisitorJira | null> {
  const visitorId = requireVisitorId();
  const rows = await sql<{ site: string; email: string; token: string; project_key: string }>(
    "select site, email, token, project_key from visitor_jira where visitor_id = $1",
    [visitorId],
  );
  const row = rows[0];
  if (!row) return null;
  let token: string;
  try {
    token = await openSecret(row.token);
  } catch {
    return null;
  }
  const creds = {
    site: row.site,
    email: row.email,
    token,
    projectKey: row.project_key || "MER",
  };
  if (!row.token.startsWith("v1:")) {
    await saveVisitorJira(creds);
  }
  return creds;
}

export async function loadJiraForLive(): Promise<VisitorJira | null> {
  return loadVisitorJiraRow();
}

export async function saveVisitorJira(creds: VisitorJira): Promise<void> {
  const visitorId = requireVisitorId();
  const token = await sealSecret(creds.token);
  await sql(
    `insert into visitor_jira (visitor_id, site, email, token, project_key, updated_at)
     values ($1, $2, $3, $4, $5, now())
     on conflict (visitor_id) do update set
       site = excluded.site,
       email = excluded.email,
       token = excluded.token,
       project_key = excluded.project_key,
       updated_at = now()`,
    [visitorId, creds.site, creds.email, token, creds.projectKey],
  );
}

export async function clearVisitorJira(): Promise<void> {
  const visitorId = requireVisitorId();
  await sql("delete from visitor_jira where visitor_id = $1", [visitorId]);
}

export function publicJiraStatus(creds: VisitorJira | null): PublicJiraStatus {
  if (!creds) {
    return { configured: false, site: "", email: "", projectKey: "MER" };
  }
  return {
    configured: true,
    site: creds.site,
    email: creds.email,
    projectKey: creds.projectKey,
  };
}
