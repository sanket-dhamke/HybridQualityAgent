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
  requestSalesforceToken,
  restErrorMessage,
  SalesforceError,
  salesforceFetch,
  type SalesforceSession,
} from "./salesforce-oauth";

const API = "/services/data/v59.0";
const credsAls = new AsyncLocalStorage<LiveStore>();

type LiveStore = {
  creds: VisitorSalesforce;
  session?: Promise<SalesforceSession>;
};

export function runWithSalesforceCreds<T>(
  creds: VisitorSalesforce | null,
  fn: () => Promise<T>,
): Promise<T> {
  if (!creds) return fn();
  return credsAls.run({ creds }, fn);
}

export function salesforceLiveConfigured(): boolean {
  return credsAls.getStore() != null;
}

function liveStore(): LiveStore {
  const store = credsAls.getStore();
  if (!store) throw new SalesforceError("Connect Salesforce first.");
  return store;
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

function signIn(store: LiveStore): Promise<SalesforceSession> {
  return (store.session ??= requestSalesforceToken(store.creds));
}

async function rest(
  method: string,
  path: string,
  payload?: unknown,
): Promise<{ status: number; parsed: unknown }> {
  const store = liveStore();
  const send = async (session: SalesforceSession) =>
    salesforceFetch(session.instanceUrl + path, {
      method,
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        Accept: "application/json",
        "User-Agent": "HybridQualityAgent-demo-data",
        ...(payload === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: payload === undefined ? undefined : JSON.stringify(payload),
    });

  const used = signIn(store);
  let response = await send(await used);
  if (response.status === 401) {
    if (store.session === used) store.session = undefined;
    response = await send(await signIn(store));
  }
  const parsed: unknown = await response.json().catch(() => ({}));
  return { status: response.status, parsed };
}

function restError(status: number, parsed: unknown, action: string): SalesforceError {
  return new SalesforceError(restErrorMessage(status, parsed, action, liveStore().creds));
}

/** Signs in and checks that the run-as user can create Cases, so Connect never passes on a token alone. */
export async function verifySalesforceLive(): Promise<{
  ok: boolean;
  loginHost: string;
  error?: string;
}> {
  const { loginHost } = liveStore().creds;
  try {
    const got = await rest("GET", `${API}/sobjects/Case`);
    if (got.status >= 400) throw restError(got.status, got.parsed, "Salesforce Case check");
    const describe = (got.parsed as { objectDescribe?: { createable?: boolean } }).objectDescribe;
    if (!describe) throw new SalesforceError("Salesforce did not return its Case settings. Try again.");
    if (describe.createable === false) {
      throw new SalesforceError(
        "Signed in, but the run-as user cannot create Cases. Give that user Create access to Cases.",
      );
    }
    return { ok: true, loginHost };
  } catch (error) {
    return {
      ok: false,
      loginHost,
      error: error instanceof SalesforceError ? error.message : "Salesforce sign-in did not finish. Try again.",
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
  if (got.status >= 400) throw restError(got.status, got.parsed, "Salesforce Case read");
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
  if (created.status >= 400) throw restError(created.status, created.parsed, "Salesforce Case create");
  const body = created.parsed && typeof created.parsed === "object" ? (created.parsed as { id?: string }) : {};
  const id = String(body.id || "");
  if (!id) throw new SalesforceError("Salesforce Case create returned no Case Id.");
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
  await signIn(liveStore());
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
    try {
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
      const made = await liveCreate(item);
      await saveSalesforceCaseRow({ index: item.index, id: made.id, number: made.number });
      keyByIndex.set(item.index, made.number);
      idByIndex.set(item.index, made.id);
      created += 1;
      if (item.open) open += 1;
      else closed += 1;
    } catch (error) {
      failed += 1;
      errors.push(error instanceof SalesforceError ? error.message : "Salesforce Case create did not finish.");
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
    const live = await loadExistingCase(row.id).catch(() => null);
    if (!live) continue;
    total += 1;
    if (isOpen(live.status)) open += 1;
    else closed += 1;
  }
  return { total, open, closed: total - open };
}
