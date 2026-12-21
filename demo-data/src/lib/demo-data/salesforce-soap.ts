export const SF_LOGIN_PRODUCTION = "login.salesforce.com";
export const SF_LOGIN_SANDBOX = "test.salesforce.com";

export type VisitorSalesforce = {
  username: string;
  password: string;
  token: string;
  loginHost: string;
};

const SUB = "[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?";
const MY_DOMAIN = new RegExp(`^${SUB}\\.my\\.salesforce\\.com$`);
const SANDBOX_MY_DOMAIN = new RegExp(`^${SUB}(?:--${SUB})?\\.sandbox\\.my\\.salesforce\\.com$`);
const LIGHTNING = new RegExp(`^(${SUB})\\.lightning\\.force\\.com$`);
const SANDBOX_LIGHTNING = new RegExp(`^(${SUB}(?:--${SUB})?)\\.sandbox\\.lightning\\.force\\.com$`);

function hostText(raw: string): string {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/[?#].*$/, "")
    .replace(/\/.*$/, "");
}

export function salesforceLoginHostLooksLikeLightning(raw: string): boolean {
  return /\.lightning\.force\.com$/.test(hostText(raw));
}

export function normalizeSalesforceLoginHost(raw: string): string {
  const text = hostText(raw);
  if (!text || text === "production" || text === "login" || text === SF_LOGIN_PRODUCTION) {
    return SF_LOGIN_PRODUCTION;
  }
  if (text === "sandbox" || text === "test" || text === SF_LOGIN_SANDBOX) {
    return SF_LOGIN_SANDBOX;
  }
  const sandboxLightning = text.match(SANDBOX_LIGHTNING);
  if (sandboxLightning) return `${sandboxLightning[1]}.sandbox.my.salesforce.com`;
  const lightning = text.match(LIGHTNING);
  if (lightning) return `${lightning[1]}.my.salesforce.com`;
  if (MY_DOMAIN.test(text) || SANDBOX_MY_DOMAIN.test(text)) return text;
  return "";
}

/** Lightning address-bar hosts are the UI, not Partner SOAP login. */
export function explainSalesforceLoginHost(raw: string, mapped: string): string {
  if (!salesforceLoginHostLooksLikeLightning(raw)) return "";
  if (mapped) {
    return ` SOAP login uses ${mapped}, not a Lightning UI host. Paste My Domain from Setup (*.my.salesforce.com).`;
  }
  return " That is a Lightning UI host, not SOAP login. Paste My Domain from Setup (*.my.salesforce.com), not the address bar.";
}

export function parseSalesforceHostError(raw: string): string | null {
  if (normalizeSalesforceLoginHost(raw)) return null;
  if (!hostText(raw)) return null;
  if (!salesforceLoginHostLooksLikeLightning(raw) && !/lightning/i.test(String(raw || ""))) return null;
  return "That is a Lightning UI host, not SOAP login. Paste the My Domain host from Setup (your-domain.my.salesforce.com), not the browser address bar. Password not shown.";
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

/** SOAP login password is password+token. Do not retry password-only when a token was pasted. */
export function soapLoginPasswords(password: string, token: string): string[] {
  const pass = String(password ?? "");
  const tok = String(token ?? "").trim();
  const out: string[] = [];
  const push = (value: string) => {
    if (value !== "" && !out.includes(value)) out.push(value);
  };
  if (tok) {
    push(pass + tok);
    if (pass.endsWith(tok) && pass.length > tok.length) {
      push(pass);
    }
  } else {
    push(pass);
  }
  return out;
}

export function soapLoginErrorIsInvalidLogin(message: string): boolean {
  return /INVALID_LOGIN/i.test(message);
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
  if (!/<(?:\w+:)?(?:Envelope|loginResponse|Fault|exceptionCode|faultstring)\b/i.test(String(xml || ""))) {
    return {
      error:
        "That login host did not answer Salesforce SOAP login. Paste My Domain (*.my.salesforce.com) from Setup, not a Lightning UI host (*.lightning.force.com). Password not shown.",
    };
  }
  const fault = xmlText(xml, "faultstring") || xmlText(xml, "exceptionMessage");
  const rawCode = xmlText(xml, "exceptionCode") || xmlText(xml, "faultcode");
  const code = rawCode.replace(/^.*:/, "").trim();
  if (fault || code) {
    if (/LOGIN_MUST_USE_SECURITY_TOKEN/i.test(code) || /LOGIN_MUST_USE_SECURITY_TOKEN/i.test(fault)) {
      return {
        error:
          "Salesforce requires a security token from this IP. Paste it in Security token only, not in Password. Password not shown.",
      };
    }
    if (
      /INVALID_OPERATION_WITH_EXPIRED_PASSWORD|PASSWORD_LOCKOUT/i.test(code) ||
      /INVALID_OPERATION_WITH_EXPIRED_PASSWORD|PASSWORD_LOCKOUT/i.test(fault)
    ) {
      return { error: "Salesforce password is expired or locked. Reset it in Salesforce. Password not shown." };
    }
    if (/INVALID_LOGIN/i.test(code) || /INVALID_LOGIN/i.test(fault)) {
      return {
        error:
          "Salesforce INVALID_LOGIN (Invalid Password). Type the Salesforce password only — do not glue the token onto it. Reset the security token after a password change. Password not shown.",
      };
    }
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
