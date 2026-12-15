import { AsyncLocalStorage } from "node:async_hooks";

export type JiraCreds = {
  baseUrl: string;
  email: string;
  token: string;
  projectKey: string;
};

const store = new AsyncLocalStorage<JiraCreds>();

export const DEFAULT_JIRA_SITE = "https://sanketdhamke.atlassian.net";
export const DEFAULT_PROJECT_KEY = "MER";
export const LIVE_MAX_CASES = 100;

export function getJiraCreds(): JiraCreds | undefined {
  return store.getStore();
}

export function runWithJiraCreds<T>(
  creds: JiraCreds | undefined,
  fn: () => Promise<T>,
): Promise<T> {
  if (!creds) return fn();
  return store.run(creds, fn);
}

export function atlassianBaseUrl(raw: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(raw.trim());
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:") return null;
  const host = parsed.hostname.toLowerCase();
  if (host.includes("..") || host === "localhost" || host.endsWith(".localhost")) return null;
  if (host === "atlassian.net" || host.endsWith(".atlassian.net")) {
    return `https://${host}`;
  }
  return null;
}

export function parseJiraCreds(body: unknown): { creds?: JiraCreds; error?: string } {
  if (!body || typeof body !== "object") return {};
  const row = body as Record<string, unknown>;
  const email = String(row.email || "").trim();
  const token = String(row.token || "").trim();
  const site = String(row.site || DEFAULT_JIRA_SITE).trim() || DEFAULT_JIRA_SITE;
  const projectKey = (String(row.projectKey || DEFAULT_PROJECT_KEY).trim() || DEFAULT_PROJECT_KEY)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 10);
  if (!email && !token) return {};
  if (!email || !email.includes("@") || email.length > 320) {
    return { error: "Enter the Atlassian account email, not the Jira site URL." };
  }
  if (!token || token.length < 8 || token.length > 256) {
    return { error: "Enter an Atlassian API token." };
  }
  const baseUrl = atlassianBaseUrl(site);
  if (!baseUrl) {
    return { error: "Jira site must be https and on atlassian.net." };
  }
  if (!projectKey) {
    return { error: "Enter a Jira project key (for example MER)." };
  }
  return { creds: { baseUrl, email, token, projectKey } };
}
