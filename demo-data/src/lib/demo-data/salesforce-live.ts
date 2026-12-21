import { AsyncLocalStorage } from "node:async_hooks";
import { DEMO_LABEL, isOpen, type GeneratedCase } from "./factory";
import { formatMeridianPath, pathAlreadyPosted } from "./meridian-path";
import {
  clearSalesforceCaseMap,
  deleteSalesforceCaseRow,
  loadSalesforceCaseMap,
  saveSalesforceCaseRow,
  type VisitorSalesforce,
} from "./salesforce-session";
import {
  parseSoapLogin,
  soapLoginErrorIsInvalidLogin,
  soapLoginPasswords,
  xmlEscape,
} from "./salesforce-soap";

const TIMEOUT_MS = 20_000;
const API = "/services/data/v59.0";
const credsAls = new AsyncLocalStorage<LiveStore>();

type LiveStore = {
  creds: VisitorSalesforce;
  session?: { instanceUrl: string; sessionId: string; account: string };
};

function safeSalesforceError(status: number, detail: string, action: string): string {
  const cleaned = detail
    .replace(/token|authorization|bearer|password|sessionid|api[_-]?key/gi, "redacted")
    .slice(0, 180);
  return `${action} HTTP ${status}${cleaned ? `: ${cleaned}` : ""}. Password not shown.`;
}

export { parseSoapLogin };

export function runWithSalesforceCreds<T>(
  creds: VisitorSalesforce | null,
  fn: () => Promise<T>,
): Promise<T> {
  if (!creds) return fn();
  return credsAls.run({ creds }, fn);
}

function liveStore(): LiveStore | null {
  return credsAls.getStore() || null;
}

export function salesforceLiveConfigured(): boolean {
  return liveStore() != null;
}

function creds(): VisitorSalesforce {
  const store = liveStore();
  if (!store) throw new Error("Connect Salesforce first. Password not shown.");
  return store.creds;
}

function demoMarker(index: number): string {
  return `${DEMO_LABEL}-idx-${index}`;
}

function caseDescription(item: GeneratedCase): string {
  return `${item.description}\n\n${demoMarker(item.index)}`;
}

function sfPriority(priority: string): string {
  if (priority === "Highest" || priority === "High") return "High";
  if (priority === "Low" || priority === "Lowest") return "Low";
  return "Medium";
}

function sfStatus(item: GeneratedCase): string {
  if (!item.open) return "Closed";
  return item.status === "In Progress" ? "Working" : "New";
}

function soapLoginEnvelope(username: string, secret: string): string {
  return (
    `<?xml version="1.0" encoding="utf-8"?>` +
    `<env:Envelope xmlns:xsd="http://www.w3.org/2001/XMLSchema" ` +
    `xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" ` +
    `xmlns:env="http://schemas.xmlsoap.org/soap/envelope/">` +
    `<env:Body><n1:login xmlns:n1="urn:partner.soap.sforce.com">` +
    `<n1:username>${xmlEscape(username)}</n1:username>` +
    `<n1:password>${xmlEscape(secret)}</n1:password>` +
    `</n1:login></env:Body></env:Envelope>`
  );
}

async function soapLogin(): Promise<{ instanceUrl: string; sessionId: string; account: string }> {
  const store = liveStore();
  if (!store) throw new Error("Connect Salesforce first. Password not shown.");
  if (store.session) return store.session;
  const { username, password, token, loginHost } = store.creds;
  const url = `https://${loginHost}/services/Soap/u/59.0`;
  const secrets = soapLoginPasswords(password, token);
  let lastError = "Salesforce did not accept those credentials. Password not shown.";
  for (const secret of secrets) {
    let response: Response;
    try {
      response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "text/xml; charset=UTF-8",
          SOAPAction: "login",
          "User-Agent": "HybridQualityAgent-demo-data",
        },
        body: soapLoginEnvelope(username, secret),
        signal: AbortSignal.timeout(TIMEOUT_MS),
        cache: "no-store",
      });
    } catch (error) {
      const name = error instanceof Error ? error.constructor.name : "Error";
      throw new Error(`Salesforce is not reachable (${name}). Password not shown.`);
    }
    const xml = await response.text();
    const parsed = parseSoapLogin(xml);
    if (!("error" in parsed)) {
      store.session = parsed;
      return parsed;
    }
    lastError = parsed.error;
    if (!soapLoginErrorIsInvalidLogin(parsed.error)) throw new Error(parsed.error);
  }
  throw new Error(lastError);
}

async function rest(
  method: string,
  path: string,
  payload?: unknown,
): Promise<{ status: number; parsed: unknown; raw: string }> {
  const session = await soapLogin();
  const url = session.instanceUrl + path;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${session.sessionId}`,
    Accept: "application/json",
    "User-Agent": "HybridQualityAgent-demo-data",
  };
  let body: string | undefined;
  if (payload !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(payload);
  }
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (error) {
    const name = error instanceof Error ? error.constructor.name : "Error";
    throw new Error(`Salesforce is not reachable (${name}). Password not shown.`);
  }
  const raw = await response.text();
  let parsed: unknown = {};
  if (raw) {
    try {
      parsed = JSON.parse(raw) as unknown;
    } catch {
      parsed = { raw: "non-json" };
    }
  }
  return { status: response.status, parsed, raw };
}

function restError(status: number, parsed: unknown, action: string): string {
  const rows = Array.isArray(parsed) ? parsed : parsed ? [parsed] : [];
  const messages = rows
    .map((row) => {
      if (!row || typeof row !== "object") return "";
      return String((row as { message?: string }).message || "");
    })
    .filter(Boolean);
  return safeSalesforceError(status, messages.slice(0, 3).join("; "), action);
}

export async function verifySalesforceLive(): Promise<{
  ok: boolean;
  account: string;
  loginHost: string;
  error?: string;
}> {
  const host = creds().loginHost;
  try {
    const session = await soapLogin();
    return { ok: true, account: session.account, loginHost: host };
  } catch (error) {
    return {
      ok: false,
      account: "",
      loginHost: host,
      error: error instanceof Error ? error.message : "Salesforce did not accept those credentials. Password not shown.",
    };
  }
}

async function loadExistingCase(
  id: string,
): Promise<{ id: string; number: string; comments: string; status: string } | null> {
  const got = await rest(
    "GET",
    `${API}/sobjects/Case/${encodeURIComponent(id)}?fields=Id,CaseNumber,Status,Description`,
  );
  if (got.status === 404) return null;
  if (got.status >= 400) return null;
  const body = got.parsed && typeof got.parsed === "object" ? (got.parsed as Record<string, unknown>) : {};
  const comments = await rest(
    "GET",
    `${API}/query?q=${encodeURIComponent(
      `SELECT CommentBody FROM CaseComment WHERE ParentId = '${id.replace(/'/g, "")}' ORDER BY CreatedDate ASC`,
    )}`,
  );
  const records =
    comments.parsed && typeof comments.parsed === "object" && Array.isArray((comments.parsed as { records?: unknown }).records)
      ? ((comments.parsed as { records: { CommentBody?: string }[] }).records)
      : [];
  return {
    id: String(body.Id || id),
    number: String(body.CaseNumber || ""),
    status: String(body.Status || ""),
    comments: records.map((row) => String(row.CommentBody || "")).join("\n"),
  };
}

async function liveFillPath(id: string, item: GeneratedCase, key: string, existingComments = ""): Promise<void> {
  try {
    if (pathAlreadyPosted(existingComments)) return;
    await rest("POST", `${API}/sobjects/CaseComment`, {
      ParentId: id,
      CommentBody: formatMeridianPath({
        summary: item.summary,
        index: item.index,
        key,
        system: "Salesforce",
      }),
      IsPublished: true,
    });
  } catch {
    // Path fill is best-effort.
  }
}

async function liveAttach(id: string, filename: string, bytes: Buffer): Promise<void> {
  const safeName = filename.replace(/[^\w.\-]+/g, "_") || "screenshot.png";
  await rest("POST", `${API}/sobjects/ContentVersion`, {
    Title: safeName,
    PathOnClient: safeName,
    VersionData: bytes.toString("base64"),
    FirstPublishLocationId: id,
  });
}

async function liveClose(id: string): Promise<void> {
  const patched = await rest("PATCH", `${API}/sobjects/Case/${encodeURIComponent(id)}`, {
    Status: "Closed",
  });
  if (patched.status < 400) return;
}

async function liveCreate(item: GeneratedCase): Promise<{ id: string; number: string }> {
  const payload = {
    Subject: item.summary,
    Description: caseDescription(item),
    Origin: "Web",
    Priority: sfPriority(item.priority),
    Status: item.open ? sfStatus(item) : "New",
  };
  const created = await rest("POST", `${API}/sobjects/Case`, payload);
  if (created.status >= 400) throw new Error(restError(created.status, created.parsed, "Salesforce create"));
  const body = created.parsed && typeof created.parsed === "object" ? (created.parsed as { id?: string }) : {};
  const id = String(body.id || "");
  if (!id) throw new Error("Salesforce create returned no Case Id. Password not shown.");
  const got = await rest(
    "GET",
    `${API}/sobjects/Case/${encodeURIComponent(id)}?fields=Id,CaseNumber,Status`,
  );
  const fields = got.parsed && typeof got.parsed === "object" ? (got.parsed as { CaseNumber?: string }) : {};
  const number = String(fields.CaseNumber || id);
  await liveFillPath(id, item, number);
  if (item.image_png && item.image_name) {
    try {
      await liveAttach(id, item.image_name, item.image_png);
    } catch {
      // Attachment is best-effort.
    }
  }
  if (!item.open) await liveClose(id);
  return { id, number };
}

export async function liveEnsureSalesforce(cases: GeneratedCase[]): Promise<{
  created: number;
  skipped: number;
  failed: number;
  errors: string[];
  mode: string;
  total: number;
  open: number;
  closed: number;
  keys: string[];
  keysByIndex: Record<number, string>;
  idsByIndex: Record<number, string>;
}> {
  await soapLogin();
  const existing = await loadSalesforceCaseMap();
  let created = 0;
  let skipped = 0;
  let failed = 0;
  const errors: string[] = [];
  const keyByIndex = new Map<number, string>();
  const idByIndex = new Map<number, string>();
  let open = 0;
  let closed = 0;

  for (const item of cases) {
    const mapped = existing.get(item.index);
    if (mapped) {
      const live = await loadExistingCase(mapped.id);
      if (live) {
        skipped += 1;
        keyByIndex.set(item.index, live.number || mapped.number);
        idByIndex.set(item.index, live.id);
        await liveFillPath(live.id, item, live.number || mapped.number, live.comments);
        if (isOpen(live.status)) open += 1;
        else closed += 1;
        continue;
      }
      await deleteSalesforceCaseRow(item.index);
    }
    try {
      const made = await liveCreate(item);
      await saveSalesforceCaseRow({ index: item.index, id: made.id, number: made.number });
      keyByIndex.set(item.index, made.number);
      idByIndex.set(item.index, made.id);
      created += 1;
      if (item.open) open += 1;
      else closed += 1;
    } catch (error) {
      failed += 1;
      errors.push(error instanceof Error ? error.message : String(error));
    }
  }

  const orderedKeys = cases
    .map((item) => keyByIndex.get(item.index))
    .filter((key): key is string => Boolean(key));
  return {
    created,
    skipped,
    failed,
    errors: errors.slice(0, 8),
    mode: "salesforce-live",
    total: created + skipped,
    open,
    closed,
    keys: orderedKeys,
    keysByIndex: Object.fromEntries(keyByIndex),
    idsByIndex: Object.fromEntries(idByIndex),
  };
}

export async function liveResetSalesforce(): Promise<{
  deleted: number;
  failed: number;
  remaining_labeled: number;
  mode: string;
}> {
  const existing = await loadSalesforceCaseMap();
  let deleted = 0;
  let failed = 0;
  for (const row of existing.values()) {
    const { status } = await rest("DELETE", `${API}/sobjects/Case/${encodeURIComponent(row.id)}`);
    if (status === 204 || status === 200 || status === 404) deleted += 1;
    else failed += 1;
  }
  await clearSalesforceCaseMap();
  return {
    deleted,
    failed,
    remaining_labeled: failed,
    mode: "salesforce-live",
  };
}

export async function liveSalesforceCounts(): Promise<{ total: number; open: number; closed: number }> {
  const existing = await loadSalesforceCaseMap();
  let open = 0;
  let closed = 0;
  let total = 0;
  for (const row of existing.values()) {
    const live = await loadExistingCase(row.id);
    if (!live) continue;
    total += 1;
    if (isOpen(live.status)) open += 1;
    else closed += 1;
  }
  return { total, open, closed: total - open };
}
