export const SF_LOGIN_PRODUCTION = "login.salesforce.com";
export const SF_LOGIN_SANDBOX = "test.salesforce.com";

export type VisitorSalesforce = {
  username: string;
  password: string;
  token: string;
  loginHost: string;
};

export function normalizeSalesforceLoginHost(raw: string): string {
  const text = String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/+$/, "");
  if (!text || text === "production" || text === "login" || text === SF_LOGIN_PRODUCTION) {
    return SF_LOGIN_PRODUCTION;
  }
  if (text === "sandbox" || text === "test" || text === SF_LOGIN_SANDBOX) {
    return SF_LOGIN_SANDBOX;
  }
  return "";
}

export function parseSalesforceInput(body: {
  username?: string;
  password?: string;
  token?: string;
  loginHost?: string;
}): VisitorSalesforce | null {
  const username = String(body.username || "").trim();
  const password = String(body.password || "").trim();
  const token = String(body.token || "").trim();
  const loginHost = normalizeSalesforceLoginHost(String(body.loginHost || SF_LOGIN_PRODUCTION));
  if (!username || !password || !loginHost) return null;
  return { username, password, token, loginHost };
}

function xmlText(xml: string, tag: string): string {
  const pattern = new RegExp(`<(?:[\\w-]+:)?${tag}\\b[^>]*>([\\s\\S]*?)</(?:[\\w-]+:)?${tag}>`, "i");
  const match = xml.match(pattern);
  return match ? match[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").trim() : "";
}

export function xmlEscape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function parseSoapLogin(
  xml: string,
): { sessionId: string; instanceUrl: string; account: string } | { error: string } {
  const fault = xmlText(xml, "faultstring") || xmlText(xml, "exceptionMessage");
  if (fault) {
    return { error: "Salesforce did not accept those credentials. Password not shown." };
  }
  const sessionId = xmlText(xml, "sessionId");
  const serverUrl = xmlText(xml, "serverUrl");
  if (!sessionId || !serverUrl) {
    return { error: "Salesforce login returned no session. Password not shown." };
  }
  let instanceUrl = "";
  try {
    const parsed = new URL(serverUrl);
    if (parsed.protocol !== "https:") {
      return { error: "Salesforce login returned a non-https instance. Password not shown." };
    }
    const host = parsed.hostname.toLowerCase();
    if (!host.endsWith(".salesforce.com") && !host.endsWith(".force.com")) {
      return { error: "Salesforce login returned an unexpected host. Password not shown." };
    }
    instanceUrl = parsed.origin;
  } catch {
    return { error: "Salesforce login returned a bad instance URL. Password not shown." };
  }
  const account = xmlText(xml, "userFullName") || xmlText(xml, "userName") || "Salesforce account";
  return { sessionId, instanceUrl, account };
}
