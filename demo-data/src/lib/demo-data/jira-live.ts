import { AsyncLocalStorage } from "node:async_hooks";
import type { GeneratedCase } from "./factory";
import { CLOSED_STATUSES, DEMO_LABEL, isOpen } from "./factory";
import { formatMeridianPath, pathAlreadyPosted } from "./meridian-path";
import type { VisitorJira } from "./jira-session";
import type { DemoRecord } from "./store";

const TIMEOUT_MS = 20_000;
const credsAls = new AsyncLocalStorage<VisitorJira>();

export function runWithJiraCreds<T>(creds: VisitorJira | null, fn: () => Promise<T>): Promise<T> {
  if (!creds) return fn();
  return credsAls.run(creds, fn);
}

function liveCreds(): VisitorJira | null {
  return credsAls.getStore() || null;
}

export function jiraLiveConfigured(): boolean {
  return liveCreds() != null;
}

function token(): string {
  return liveCreds()?.token || "";
}

function email(): string {
  return liveCreds()?.email || "";
}

function baseUrl(): string {
  return liveCreds()?.site || "";
}

function projectKey(): string {
  return liveCreds()?.projectKey || "";
}

export function liveProjectKey(): string {
  return projectKey();
}

function jiraErrorText(status: number, parsed: unknown, action: string): string {
  const body = parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
  const messages = Array.isArray(body.errorMessages) ? body.errorMessages.map(String) : [];
  const fieldErrors =
    body.errors && typeof body.errors === "object"
      ? Object.entries(body.errors as Record<string, unknown>).map(
          ([field, value]) => `${field}: ${String(value)}`,
        )
      : [];
  const detail = [...messages, ...fieldErrors]
    .filter((item) => item && !/token|authorization|bearer|password|api[_-]?key/i.test(item))
    .slice(0, 4)
    .join("; ");
  return `${action} HTTP ${status}${detail ? `: ${detail}` : ""}. Token not shown.`;
}

function issueType(): string {
  return (process.env.JIRA_ISSUE_TYPE || "Task").trim() || "Task";
}

function adf(text: string) {
  const lines = (text || " ").split("\n");
  return {
    type: "doc",
    version: 1,
    content: lines.map((line) => ({
      type: "paragraph",
      content: line.length ? [{ type: "text", text: line }] : [],
    })),
  };
}

function extractAdf(node: unknown): string {
  if (!node) return "";
  if (typeof node === "string") return node;
  if (typeof node !== "object") return "";
  const rec = node as { text?: string; content?: unknown[] };
  if (typeof rec.text === "string") return rec.text;
  if (Array.isArray(rec.content)) return rec.content.map(extractAdf).join("\n");
  return "";
}

function flattenComments(row?: DemoRecord): string {
  if (!row) return "";
  const fields = row.fields && typeof row.fields === "object" ? (row.fields as DemoRecord) : {};
  const comment = (row.comment || fields.comment) as { comments?: unknown } | undefined;
  const comments = Array.isArray(comment?.comments)
    ? comment.comments
    : Array.isArray(row.comments)
      ? row.comments
      : [];
  return comments
    .map((entry) => {
      if (!entry || typeof entry !== "object") return "";
      const rec = entry as { body?: unknown };
      if (typeof rec.body === "string") return rec.body;
      return extractAdf(rec.body);
    })
    .join("\n");
}

async function liveFillPath(key: string, item: GeneratedCase, existingRow?: DemoRecord): Promise<void> {
  try {
    if (pathAlreadyPosted(flattenComments(existingRow))) return;
    if (!existingRow && item.comments.some((comment) => pathAlreadyPosted(comment.body))) return;
    if (!existingRow) {
      const got = await liveRequest(
        "GET",
        `/rest/api/3/issue/${encodeURIComponent(key)}?fields=comment`,
      );
      const parsed =
        got.parsed && typeof got.parsed === "object" ? (got.parsed as DemoRecord) : undefined;
      if (pathAlreadyPosted(flattenComments(parsed))) return;
    }
    await liveRequest("POST", `/rest/api/3/issue/${encodeURIComponent(key)}/comment`, {
      payload: {
        body: adf(formatMeridianPath({ summary: item.summary, index: item.index, key })),
      },
    });
  } catch {
    // Path fill is best-effort. Ticket create still succeeds.
  }
}

function authHeaders(extra?: Record<string, string>): Record<string, string> {
  const raw = `${email()}:${token()}`;
  const headers: Record<string, string> = {
    Authorization: `Basic ${Buffer.from(raw, "utf8").toString("base64")}`,
    Accept: "application/json",
    "User-Agent": "HybridQualityAgent-demo-data",
  };
  if (extra) Object.assign(headers, extra);
  return headers;
}

async function liveRequest(
  method: string,
  path: string,
  options?: {
    payload?: unknown;
    extraHeaders?: Record<string, string>;
    rawBody?: Buffer;
    contentType?: string;
  },
): Promise<{ status: number; parsed: unknown }> {
  const url = baseUrl() + path;
  const headers = authHeaders(options?.extraHeaders);
  let body: Buffer | undefined;
  if (options?.payload !== undefined) {
    body = Buffer.from(JSON.stringify(options.payload), "utf8");
    headers["Content-Type"] = "application/json";
  } else if (options?.rawBody) {
    body = options.rawBody;
    if (options.contentType) headers["Content-Type"] = options.contentType;
  }
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body ? new Uint8Array(body) : undefined,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (error) {
    const name = error instanceof Error ? error.constructor.name : "Error";
    throw new Error(`Jira is not reachable (${name}). Token not shown.`);
  }
  const raw = Buffer.from(await response.arrayBuffer());
  let parsed: unknown = {};
  if (raw.length) {
    try {
      parsed = JSON.parse(raw.toString("utf8"));
    } catch {
      parsed = { raw: "non-json" };
    }
  }
  return { status: response.status, parsed };
}

function labelsOf(row: DemoRecord): string[] {
  const fields = row.fields && typeof row.fields === "object" ? (row.fields as DemoRecord) : {};
  const labels = row.labels || fields.labels || [];
  return Array.isArray(labels) ? labels.map((item) => String(item)) : [];
}

function statusOf(row: DemoRecord): string {
  const fields = row.fields && typeof row.fields === "object" ? (row.fields as DemoRecord) : {};
  const status = row.status || fields.status;
  if (status && typeof status === "object") {
    return String((status as { name?: string }).name || "");
  }
  return String(status || "");
}

function liveSourceOf(row: DemoRecord): string {
  const prefix = `${DEMO_LABEL}-src-`;
  for (const label of labelsOf(row)) {
    if (label.startsWith(prefix)) return label.slice(prefix.length);
  }
  return "jira";
}

function demoIndex(row: DemoRecord, source = "jira"): number | null {
  const prefix =
    source === "jira" ? `${DEMO_LABEL}-idx-` : `${DEMO_LABEL}-${source}-idx-`;
  for (const label of labelsOf(row)) {
    if (label.startsWith(prefix)) {
      const value = Number.parseInt(label.slice(prefix.length), 10);
      return Number.isFinite(value) ? value : null;
    }
  }
  if (source !== "jira") return null;
  const raw = row.demo_index;
  return raw ? Number(raw) : null;
}

async function requireLiveAuth(): Promise<void> {
  const me = await liveRequest("GET", "/rest/api/3/myself");
  if (me.status >= 400) {
    throw new Error(
      me.status === 401 || me.status === 403
        ? "Jira did not accept that email and API token. Token not shown."
        : `Jira account check HTTP ${me.status}. Token not shown.`,
    );
  }
}

export async function liveSearch(): Promise<DemoRecord[]> {
  await requireLiveAuth();
  const issues: DemoRecord[] = [];
  let nextPageToken: string | undefined;
  const key = projectKey();
  if (!key) throw new Error("Connect Jira is missing a project key. Token not shown.");
  const jql = `project = "${key}" AND labels = "${DEMO_LABEL}" ORDER BY created ASC`;
  for (let page = 0; page < 100; page += 1) {
    const payload: Record<string, unknown> = {
      jql,
      maxResults: 50,
      fields: ["summary", "status", "labels", "assignee", "reporter", "comment", "attachment"],
    };
    if (nextPageToken) payload.nextPageToken = nextPageToken;
    const { status, parsed } = await liveRequest("POST", "/rest/api/3/search/jql", { payload });
    if (status >= 400) {
      throw new Error(
        status === 410
          ? "Jira search HTTP 410 (old search API removed). Token not shown."
          : `Jira search HTTP ${status}. Token not shown.`,
      );
    }
    const body =
      parsed && typeof parsed === "object"
        ? (parsed as {
            issues?: unknown;
            nextPageToken?: string;
            isLast?: boolean;
          })
        : {};
    const batch = Array.isArray(body.issues)
      ? (body.issues.filter((row) => row && typeof row === "object") as DemoRecord[])
      : [];
    issues.push(...batch);
    if (body.isLast || !body.nextPageToken || batch.length === 0) break;
    nextPageToken = body.nextPageToken;
    if (issues.length > 5000) break;
  }
  return issues;
}

export async function verifyLive(): Promise<{
  ok: boolean;
  account: string;
  projectKey: string;
  projectOk: boolean;
  labeled: number;
  projects: string[];
  error?: string;
}> {
  const key = projectKey() || "MER";
  const me = await liveRequest("GET", "/rest/api/3/myself");
  if (me.status >= 400) {
    return {
      ok: false,
      account: "",
      projectKey: key,
      projectOk: false,
      labeled: 0,
      projects: [],
      error:
        me.status === 401 || me.status === 403
          ? "Jira did not accept that email and API token. Token not shown."
          : `Jira account check HTTP ${me.status}. Token not shown.`,
    };
  }
  const meBody = me.parsed && typeof me.parsed === "object" ? (me.parsed as Record<string, unknown>) : {};
  const account = String(meBody.displayName || meBody.emailAddress || "Jira account");
  const project = await liveRequest("GET", `/rest/api/3/project/${encodeURIComponent(key)}`);
  const projectOk = project.status < 400;
  let projects: string[] = [];
  if (!projectOk) {
    const list = await liveRequest("GET", "/rest/api/3/project");
    const values = Array.isArray(list.parsed)
      ? list.parsed
      : list.parsed && typeof list.parsed === "object" && Array.isArray((list.parsed as { values?: unknown }).values)
        ? (list.parsed as { values: unknown[] }).values
        : [];
    projects = values
      .filter((row) => row && typeof row === "object")
      .map((row) => String((row as { key?: string }).key || ""))
      .filter(Boolean)
      .slice(0, 12);
  }
  let labeled = 0;
  if (projectOk) {
    try {
      labeled = (await liveSearch()).length;
    } catch {
      labeled = 0;
    }
  }
  return {
    ok: true,
    account,
    projectKey: key,
    projectOk,
    labeled,
    projects,
    error: projectOk
      ? undefined
      : `Project ${key} was not found. Pick a key from your site` +
        (projects.length ? ` (for example ${projects.join(", ")})` : "") +
        ".",
  };
}

export async function liveReset(source = "jira"): Promise<{
  deleted: number;
  failed: number;
  remaining_labeled: number;
  mode: string;
}> {
  const issues = (await liveSearch()).filter((row) => liveSourceOf(row) === source);
  let deleted = 0;
  let failed = 0;
  for (const row of issues) {
    const key = String(row.key || "").trim();
    if (!key) continue;
    const { status } = await liveRequest(
      "DELETE",
      `/rest/api/3/issue/${encodeURIComponent(key)}?deleteSubtasks=true`,
    );
    if (status === 204 || status === 200 || status === 404) deleted += 1;
    else failed += 1;
  }
  const remaining =
    failed === 0
      ? 0
      : (await liveSearch()).filter((row) => liveSourceOf(row) === source).length;
  return {
    deleted,
    failed,
    remaining_labeled: remaining,
    mode: source === "jira" ? "jira-live" : `${source}-jira-live`,
  };
}

export async function liveEnsure(
  cases: GeneratedCase[],
  source = "jira",
): Promise<{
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
  projectKey: string;
}> {
  const existing = new Map<number, DemoRecord>();
  for (const row of await liveSearch()) {
    if (liveSourceOf(row) !== source) continue;
    const idx = demoIndex(row, source);
    if (idx) existing.set(idx, row);
  }
  let created = 0;
  let skipped = 0;
  let failed = 0;
  const errors: string[] = [];
  const keyByIndex = new Map<number, string>();
  const idByIndex = new Map<number, string>();
  for (const [idx, row] of existing) {
    if (row.key) keyByIndex.set(idx, String(row.key));
    if (row.id) idByIndex.set(idx, String(row.id));
  }
  for (const item of cases) {
    if (existing.has(item.index)) {
      skipped += 1;
      const existingKey = existing.get(item.index)?.key;
      if (existingKey) await liveFillPath(String(existingKey), item, existing.get(item.index));
      continue;
    }
    try {
      const createdIssue = await liveCreate(item);
      keyByIndex.set(item.index, createdIssue.key);
      if (createdIssue.id) idByIndex.set(item.index, createdIssue.id);
      created += 1;
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }
  }
  await liveLinkDependencies(cases, keyByIndex);
  for (const item of cases) {
    const key = keyByIndex.get(item.index);
    if (key) continue;
    failed += 1;
    errors.push(`No Jira issue key for index ${item.index} in project ${projectKey() || "(none)"}.`);
  }
  const orderedKeys = cases
    .map((item) => keyByIndex.get(item.index))
    .filter((key): key is string => Boolean(key));
  const rows = (await liveSearch()).filter((row) => liveSourceOf(row) === source);
  const open = rows.filter((row) => isOpen(statusOf(row))).length;
  return {
    created,
    skipped,
    failed,
    errors: errors.slice(0, 8),
    mode: source === "jira" ? "jira-live" : `${source}-jira-live`,
    total: rows.length,
    open,
    closed: rows.length - open,
    keys: orderedKeys,
    keysByIndex: Object.fromEntries(keyByIndex),
    idsByIndex: Object.fromEntries(idByIndex),
    projectKey: projectKey(),
  };
}

async function liveLinkDependencies(
  cases: GeneratedCase[],
  keyByIndex: Map<number, string>,
): Promise<void> {
  for (const item of cases) {
    const fromKey = keyByIndex.get(item.index);
    if (!fromKey) continue;
    for (const target of item.evidence_for) {
      const toKey = keyByIndex.get(target);
      if (!toKey) continue;
      await liveRequest("POST", "/rest/api/3/issueLink", {
        payload: {
          type: { name: "Relates" },
          inwardIssue: { key: fromKey },
          outwardIssue: { key: toKey },
        },
      });
    }
  }
}

async function liveCreate(item: GeneratedCase): Promise<{ key: string; id: string }> {
  if (!projectKey()) throw new Error("Connect Jira is missing a project key. Token not shown.");
  const account = item.crm || item.account;
  const description = [
    item.description,
    `Account: ${account.name} (${account.account_number}) · ${account.industry} · ${account.region} · ${account.tier}`,
    `Contract: ${account.contract}`,
    account.support_engineer
      ? `Support engineer: ${account.support_engineer} (${account.support_engineer_role}) · ${account.support_group}`
      : "",
    item.evidence_for.length ? `Depends on / evidence for indexes: ${item.evidence_for.join(", ")}` : "",
    item.evidence_from.length ? `Has evidence from indexes: ${item.evidence_from.join(", ")}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
  const payload = {
    fields: {
      project: { key: projectKey() },
      summary: item.summary,
      description: adf(description),
      issuetype: { name: issueType() },
      labels: [...item.labels],
      priority: { name: item.priority },
    },
  };
  const { status, parsed } = await liveRequest("POST", "/rest/api/3/issue", { payload });
  if (status >= 400) throw new Error(jiraErrorText(status, parsed, "Jira create"));
  const key = String((parsed as { key?: string } | null)?.key || "");
  const id = String((parsed as { id?: string } | null)?.id || "");
  if (!key) throw new Error("Jira create returned no key. Token not shown.");
  const path = `/rest/api/3/issue/${encodeURIComponent(key)}`;
  for (const comment of item.comments) {
    await liveRequest("POST", `${path}/comment`, { payload: { body: adf(comment.body) } });
  }
  await liveFillPath(key, item);
  if (item.log_text) {
    await liveRequest("POST", `${path}/comment`, {
      payload: { body: adf("[work log]\n" + item.log_text) },
    });
  }
  if (item.image_png && item.image_name) {
    await liveAttach(key, item.image_name, item.image_png);
  }
  if (!item.open) await liveClose(key);
  return { key, id };
}

async function liveClose(key: string): Promise<void> {
  const path = `/rest/api/3/issue/${encodeURIComponent(key)}/transitions`;
  const listed = await liveRequest("GET", path);
  if (listed.status >= 400 || !listed.parsed || typeof listed.parsed !== "object") return;
  const transitions = Array.isArray((listed.parsed as { transitions?: unknown }).transitions)
    ? ((listed.parsed as { transitions: { id?: string; name?: string }[] }).transitions)
    : [];
  const match = transitions.find((row) =>
    CLOSED_STATUSES.has(String(row.name || "").trim().toLowerCase()),
  );
  if (!match?.id) return;
  await liveRequest("POST", path, { payload: { transition: { id: match.id } } });
}

async function liveAttach(key: string, filename: string, png: Buffer): Promise<void> {
  const boundary = "----MeridianDemoBoundary";
  const safeName = filename.split('"').join("");
  const body = Buffer.concat([
    Buffer.from(`--${boundary}\r\n`, "utf8"),
    Buffer.from(
      `Content-Disposition: form-data; name="file"; filename="${safeName}"\r\n`,
      "utf8",
    ),
    Buffer.from("Content-Type: image/png\r\n\r\n", "utf8"),
    png,
    Buffer.from(`\r\n--${boundary}--\r\n`, "utf8"),
  ]);
  await liveRequest("POST", `/rest/api/3/issue/${encodeURIComponent(key)}/attachments`, {
    rawBody: body,
    contentType: `multipart/form-data; boundary=${boundary}`,
    extraHeaders: { "X-Atlassian-Token": "no-check" },
  });
}

export function liveCounts(rows: DemoRecord[]): { total: number; open: number; closed: number } {
  const open = rows.filter((row) => isOpen(statusOf(row))).length;
  return { total: rows.length, open, closed: rows.length - open };
}

export {
  labelsOf as liveLabelsOf,
  statusOf as liveStatusOf,
  demoIndex as liveDemoIndex,
  liveSourceOf,
};
