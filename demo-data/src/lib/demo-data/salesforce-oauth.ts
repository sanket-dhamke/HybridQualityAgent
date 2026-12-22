export type VisitorSalesforce = {
  loginHost: string;
  clientId: string;
  clientSecret: string;
};

export type SalesforceSession = { instanceUrl: string; accessToken: string };

export class SalesforceError extends Error {}

const TIMEOUT_MS = 20_000;
const MAX_CREDENTIAL = 2048;
const LABEL = "[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?";
const PARTITION = "(?:\\.(?:sandbox|develop|trailblaze|scratch|demo|patch|free))?";
const MY_DOMAIN = new RegExp(`^${LABEL}${PARTITION}\\.my\\.salesforce\\.com$`);
const BROWSER_HOST = new RegExp(
  `^(${LABEL}${PARTITION})\\.(?:lightning\\.force\\.com|my\\.salesforce-setup\\.com)$`,
);
const GENERIC_LOGIN = /^(?:login|test|welcome)\.salesforce\.com$/;

const POLICIES =
  "In Salesforce open External Client App Manager > your app > Policies > Edit";

export const HOST_HELP =
  "Use the My Domain host from Salesforce Setup > My Domain. It ends in .my.salesforce.com.";

function hostText(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/[/?#].*$/, "");
}

/** Returns the My Domain host, or "" when the address is not a Salesforce org. */
export function normalizeSalesforceHost(raw: string): string {
  const text = hostText(raw);
  if (MY_DOMAIN.test(text)) return text;
  const browser = text.match(BROWSER_HOST);
  return browser ? `${browser[1]}.my.salesforce.com` : "";
}

function cleanCredential(value: unknown): string {
  return typeof value === "string" ? value.replace(/[\s\u200B-\u200D\u2060\uFEFF]/g, "") : "";
}

export function parseSalesforceInput(body: unknown): VisitorSalesforce | { error: string } {
  const input = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const rawHost = typeof input.loginHost === "string" ? input.loginHost : "";
  const clientId = cleanCredential(input.clientId);
  const clientSecret = cleanCredential(input.clientSecret);
  const missing = [
    rawHost.trim() ? "" : "My Domain host",
    clientId ? "" : "Consumer Key",
    clientSecret ? "" : "Consumer Secret",
  ].filter(Boolean);
  if (missing.length) return { error: `Missing: ${missing.join(", ")}.` };
  if (clientId.length > MAX_CREDENTIAL || clientSecret.length > MAX_CREDENTIAL) {
    return { error: "The Consumer Key or Consumer Secret is too long. Copy it again from Salesforce." };
  }
  const loginHost = normalizeSalesforceHost(rawHost);
  if (!loginHost) {
    return {
      error: GENERIC_LOGIN.test(hostText(rawHost))
        ? `This sign-in does not work on login.salesforce.com or test.salesforce.com. ${HOST_HELP}`
        : `That is not a Salesforce My Domain host. ${HOST_HELP}`,
    };
  }
  return { loginHost, clientId, clientSecret };
}

/** Drops anything long enough to be a key, secret, token or URL from text Salesforce sent back. */
export function safeDetail(value: unknown, creds?: VisitorSalesforce): string {
  let text = typeof value === "string" ? value : "";
  for (const secret of [creds?.clientSecret, creds?.clientId]) {
    if (secret) text = text.replaceAll(secret, "[hidden]");
  }
  return text.replace(/\S{25,}/g, "[hidden]").replace(/\s+/g, " ").trim().slice(0, 160);
}

/** Salesforce codes are words joined by underscores. Anything else could be an echoed credential. */
export function safeCode(value: unknown): string {
  return typeof value === "string" && /^[A-Za-z]{1,20}(?:_[A-Za-z]{1,20}){0,7}$/.test(value) ? value : "";
}

function oauthNextStep(code: string, detail: string): string {
  if (/no client credentials user/i.test(detail)) {
    return `The app has no run-as user. ${POLICIES}, select Enable Client Credentials Flow and fill in Run As (Username).`;
  }
  if (/ip restricted|login hours/i.test(detail)) {
    return `Salesforce blocked this server's IP address, or the run-as user is outside their login hours. Check Login IP Ranges and Login Hours on that user's profile. ${POLICIES} to change IP Relaxation.`;
  }
  if (/not supported (?:on|for) (?:this|the host) domain/i.test(detail)) {
    return HOST_HELP;
  }
  if (/\bapi\b.*(?:not enabled|disabled)/i.test(detail)) {
    return "The run-as user needs the API Enabled permission, and the org's edition must include API access.";
  }
  if (
    code === "unsupported_grant_type" ||
    /grant type not supported|client credentials flow.*(?:not enabled|disabled)/i.test(detail)
  ) {
    return `The client credentials flow is not enabled. Select Enable Client Credentials Flow in the app's OAuth settings. Then: ${POLICIES}, and select it there too.`;
  }
  switch (code) {
    case "invalid_client_id":
      return "Salesforce does not recognize the Consumer Key in this org. Copy it again and check that My Domain is the org where you created the app. A new app can take a few minutes to start working.";
    case "invalid_client":
      return "Salesforce did not accept the Consumer Secret. Copy it again from the app's OAuth settings.";
    case "invalid_grant":
      return `Salesforce refused the run-as user or the flow. ${POLICIES} and check Enable Client Credentials Flow and Run As. Setup > Login History may show the reason.`;
    case "inactive_user":
      return `The run-as user is inactive. Activate that user, or choose another: ${POLICIES}.`;
    case "inactive_org":
      return "The Salesforce org is locked, closed or suspended. Check that the trial has not expired.";
    case "invalid_app_access":
      return `The run-as user is not approved for this app. ${POLICIES} and check Permitted Users.`;
    case "invalid_scope":
      return 'Add the scope "Manage user data via APIs (api)" in the app\'s OAuth settings.';
    case "rate_limit_exceeded":
    case "server_error":
      return "Salesforce is limiting sign-ins or has a temporary problem. Wait a few minutes and try again.";
    default:
      return "Check the app's OAuth settings and policies. Setup > Login History may show the reason.";
  }
}

export function oauthErrorMessage(status: number, body: unknown, creds?: VisitorSalesforce): string {
  const fields = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const code = safeCode(fields.error);
  if (!code) {
    return `Salesforce sign-in failed with HTTP ${status} and no OAuth error code. ${HOST_HELP}`;
  }
  const detail = safeDetail(fields.error_description, creds);
  return `Salesforce error ${code}${detail ? ` (${detail})` : ""}. ${oauthNextStep(code, detail)}`;
}

export function restErrorMessage(
  status: number,
  body: unknown,
  action: string,
  creds?: VisitorSalesforce,
): string {
  const first = (Array.isArray(body) ? body[0] : body) as Record<string, unknown> | null | undefined;
  const code = safeCode(first?.errorCode);
  const detail = safeDetail(first?.message, creds);
  const prefix = `${action} failed: Salesforce error ${code || `HTTP ${status}`}${detail ? ` (${detail})` : ""}.`;
  switch (code) {
    case "API_DISABLED_FOR_ORG":
      return `${prefix} API access is not enabled for this org. Check Setup > Company Information: Enterprise, Unlimited, Performance and Developer editions include it.`;
    case "API_CURRENTLY_DISABLED":
      return `${prefix} Give the run-as user the API Enabled permission.`;
    case "INVALID_SESSION_ID":
      return `${prefix} Salesforce refused a new access token. Check that the app has the scope "Manage user data via APIs (api)" and that the run-as user has the API Enabled permission.`;
    case "NOT_FOUND":
    case "INVALID_TYPE":
    case "INSUFFICIENT_ACCESS":
    case "INSUFFICIENT_ACCESS_OR_READONLY":
      return `${prefix} Check that the run-as user has access to Cases.`;
    case "REQUEST_LIMIT_EXCEEDED":
      return `${prefix} The org has used its API requests for now. Try again later.`;
    default:
      return prefix;
  }
}

/**
 * All Salesforce traffic goes through here. Redirects are never followed, so the
 * secret and the access token cannot be sent to another host.
 */
export async function salesforceFetch(url: string, init: RequestInit): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    const cause = error instanceof Error ? (error.cause as { code?: string } | undefined) : undefined;
    if (cause?.code === "ENOTFOUND") {
      throw new SalesforceError(`No Salesforce org answers at that address. ${HOST_HELP}`);
    }
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new SalesforceError("Salesforce did not answer in time. Try again.");
    }
    throw new SalesforceError("Salesforce is not reachable. Try again in a few minutes.");
  }
  if (response.type === "opaqueredirect" || (response.status >= 300 && response.status < 400)) {
    throw new SalesforceError(
      `Salesforce tried to redirect to another address, so the request was stopped. ${HOST_HELP}`,
    );
  }
  return response;
}

function sessionFrom(body: unknown): SalesforceSession | null {
  const fields = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  if (typeof fields.access_token !== "string" || !fields.access_token) return null;
  try {
    const url = new URL(String(fields.instance_url));
    if (url.protocol !== "https:" || url.port || !MY_DOMAIN.test(url.hostname)) return null;
    return { accessToken: fields.access_token, instanceUrl: url.origin };
  } catch {
    return null;
  }
}

export async function requestSalesforceToken(creds: VisitorSalesforce): Promise<SalesforceSession> {
  const response = await salesforceFetch(`https://${creds.loginHost}/services/oauth2/token`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": "HybridQualityAgent-demo-data",
    },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: creds.clientId,
      client_secret: creds.clientSecret,
    }).toString(),
  });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) throw new SalesforceError(oauthErrorMessage(response.status, body, creds));
  const session = sessionFrom(body);
  if (!session) {
    throw new SalesforceError(
      `That address did not return a usable Salesforce access token. ${HOST_HELP}`,
    );
  }
  return session;
}
