import { DEMO_LABEL, stampForLive, type GeneratedCase, isOpen } from "./factory";
import type { AdapterName } from "./parse";
import {
  jiraLiveConfigured,
  liveEnsure,
  liveReset,
  liveSearch,
} from "./jira-live";
import {
  liveEnsureSalesforce,
  liveResetSalesforce,
  liveSalesforceCounts,
  salesforceLiveConfigured,
} from "./salesforce-live";
import { loadRecords, saveRecords, type DemoRecord } from "./store";

export type AdapterResult = {
  created: number;
  skipped: number;
  failed: number;
  mode: string;
  total: number;
  open: number;
  closed: number;
  errors?: string[];
  keys?: string[];
  keysByIndex?: Record<number, string>;
  idsByIndex?: Record<number, string>;
  projectKey?: string;
};

export type ResetResult = {
  deleted: number;
  remaining_labeled: number;
  mode: string;
  failed?: number;
};

function labelsOf(row: DemoRecord, field = "labels"): string[] {
  const fields = row.fields && typeof row.fields === "object" ? (row.fields as DemoRecord) : {};
  const labels = row[field] || fields.labels || [];
  return Array.isArray(labels) ? labels.map((item) => String(item)) : [];
}

function jiraStatus(row: DemoRecord): string {
  const fields = row.fields && typeof row.fields === "object" ? (row.fields as DemoRecord) : {};
  const status = row.status || fields.status;
  if (status && typeof status === "object") {
    return String((status as { name?: string }).name || "");
  }
  return String(status || "");
}

function demoIndexFromLabels(row: DemoRecord): number | null {
  const prefix = `${DEMO_LABEL}-idx-`;
  for (const label of labelsOf(row)) {
    if (label.startsWith(prefix)) {
      const value = Number.parseInt(label.slice(prefix.length), 10);
      return Number.isFinite(value) ? value : null;
    }
  }
  const raw = row.demo_index;
  return raw ? Number(raw) : null;
}

function toJiraFixture(item: GeneratedCase): DemoRecord {
  const comments = item.comments.map((entry) => ({
    author: { displayName: entry.author },
    body: entry.body,
  }));
  if (item.log_text) {
    comments.push({
      author: { displayName: item.reporter },
      body: "[work log]\n" + item.log_text,
    });
  }
  const attachments = [];
  if (item.image_name) {
    attachments.push({
      filename: item.image_name,
      mimeType: "image/png",
      pngBase64: item.image_png ? item.image_png.toString("base64") : "",
    });
  }
  return {
    key: `MER-DEMO-${item.index}`,
    id: String(10000 + item.index),
    demo_index: item.index,
    labels: [...item.labels],
    fields: {
      summary: item.summary,
      description: item.description,
      status: { name: item.status },
      priority: { name: item.priority },
      assignee: item.assignee ? { displayName: item.assignee } : null,
      reporter: { displayName: item.reporter },
      labels: [...item.labels],
      comment: { comments },
      attachment: attachments,
      customfield_crm: item.crm,
    },
  };
}

function toSalesforce(item: GeneratedCase): DemoRecord {
  const sid = `500DEMO${String(item.index).padStart(9, "0")}`;
  const status = !item.open ? "Closed" : item.status === "In Progress" ? "Working" : "New";
  const comments = {
    records: item.comments.map((entry) => ({
      CommentBody: entry.body,
      CreatedBy: { Name: entry.author },
    })),
  };
  if (item.log_text) {
    comments.records.push({
      CommentBody: "[work log]\n" + item.log_text,
      CreatedBy: { Name: item.reporter },
    });
  }
  const attachments = { records: [] as Record<string, string>[] };
  if (item.image_name) {
    attachments.records.push({
      Name: item.image_name,
      ContentType: "image/png",
      pngBase64: item.image_png ? item.image_png.toString("base64") : "",
    });
  }
  const account = item.crm || item.account;
  return {
    attributes: {
      type: "Case",
      url: `/services/data/v59.0/sobjects/Case/${sid}`,
    },
    Id: sid,
    CaseNumber: String(1000 + item.index).padStart(8, "0"),
    Subject: item.summary,
    Description: item.description,
    Status: status,
    Origin: "Web",
    Priority: item.priority,
    Account: {
      Name: account.name,
      Industry: account.industry,
      AccountNumber: account.account_number,
    },
    Contact: { Name: item.reporter },
    Owner: { Name: item.assignee || "Unassigned" },
    labels: [...item.labels],
    demo_index: item.index,
    CaseComments: comments,
    CombinedAttachments: attachments,
    CRM: item.crm,
  };
}

const SAP_STATUS: Record<string, string> = {
  "To Do": "Open",
  "In Progress": "In Process",
  Done: "Completed",
};

function toSap(item: GeneratedCase): DemoRecord {
  const account = item.crm || item.account;
  const userStatus = SAP_STATUS[item.status] || "Open";
  const notes = item.comments.map((entry) => entry.body);
  if (item.log_text) notes.push("[work log]\n" + item.log_text);
  const attachments = [];
  if (item.image_name) {
    attachments.push({
      Name: item.image_name,
      MimeType: "image/png",
      pngBase64: item.image_png ? item.image_png.toString("base64") : "",
    });
  }
  return {
    ObjectID: `SR-${String(item.index).padStart(12, "0")}`,
    ID: String(8000000000 + item.index),
    Name: item.summary,
    ProcessingTypeCode: "SRRQ",
    ServicePriorityCode:
      ({ Highest: "1", High: "1", Medium: "3", Low: "7", Lowest: "9" } as Record<string, string>)[
        item.priority
      ] || "3",
    evidence_for: [...item.evidence_for],
    evidence_from: [...item.evidence_from],
    UserStatus: userStatus,
    ServiceRequestUserLifeCycleStatusCode: userStatus,
    BuyerParty: {
      PartyID: account.account_number,
      PartyName: account.name,
    },
    ReportedBy: item.reporter,
    Processor: item.assignee || "Unassigned",
    Text: item.description,
    Notes: notes,
    Attachments: attachments,
    CRM: item.crm,
    labels: [...item.labels],
    demo_index: item.index,
  };
}

function toServiceNow(item: GeneratedCase): DemoRecord {
  const account = item.crm || item.account;
  const notes = item.comments.map((entry) => entry.body);
  if (item.log_text) notes.push("[work log]\n" + item.log_text);
  const attachments = [];
  if (item.image_name) {
    attachments.push({
      file_name: item.image_name,
      content_type: "image/png",
      pngBase64: item.image_png ? item.image_png.toString("base64") : "",
    });
  }
  const state = { "To Do": "1", "In Progress": "2", Done: "7" }[item.status] || "1";
  const stateName = { "To Do": "New", "In Progress": "In Progress", Done: "Closed" }[item.status] ||
    (item.open ? "New" : "Closed");
  const priority = { Highest: "1", High: "2", Medium: "3", Low: "4", Lowest: "5" }[item.priority] || "3";
  return {
    number: `INC${String(1000000 + item.index).padStart(7, "0")}`,
    short_description: item.summary,
    description: item.description,
    state,
    state_name: stateName,
    priority,
    caller_id: item.reporter,
    assigned_to: item.assignee || "Unassigned",
    company: account.name,
    work_notes: notes,
    attachments,
    CRM: item.crm,
    labels: [...item.labels],
    demo_index: item.index,
    evidence_for: [...item.evidence_for],
    evidence_from: [...item.evidence_from],
  };
}

function toZendesk(item: GeneratedCase): DemoRecord {
  const account = item.crm || item.account;
  const comments = item.comments.map((entry) => ({
    author_id: entry.author,
    body: entry.body,
    public: true,
  }));
  if (item.log_text) {
    comments.push({
      author_id: item.reporter,
      body: "[work log]\n" + item.log_text,
      public: false,
    });
  }
  const attachments = [];
  if (item.image_name) {
    attachments.push({
      file_name: item.image_name,
      content_type: "image/png",
      pngBase64: item.image_png ? item.image_png.toString("base64") : "",
    });
  }
  return {
    id: 20000 + item.index,
    subject: item.summary,
    description: item.description,
    status: { "To Do": "open", "In Progress": "pending", Done: "closed" }[item.status] ||
      (item.open ? "open" : "closed"),
    priority: { Highest: "urgent", High: "high", Medium: "normal", Low: "low", Lowest: "low" }[
      item.priority
    ] || "normal",
    requester: item.reporter,
    assignee: item.assignee || "Unassigned",
    organization: account.name,
    tags: [...item.labels],
    labels: [...item.labels],
    comments,
    attachments,
    CRM: item.crm,
    demo_index: item.index,
    evidence_for: [...item.evidence_for],
    evidence_from: [...item.evidence_from],
  };
}

export async function jiraCounts(): Promise<{ total: number; open: number; closed: number }> {
  if (jiraLiveConfigured()) {
    const rows = await liveSearch();
    const open = rows.filter((row) => {
      const fields = row.fields && typeof row.fields === "object" ? (row.fields as DemoRecord) : {};
      const status = row.status || fields.status;
      const name =
        status && typeof status === "object"
          ? String((status as { name?: string }).name || "")
          : String(status || "");
      return isOpen(name);
    }).length;
    return { total: rows.length, open, closed: rows.length - open };
  }
  const rows = (await loadRecords("jira")).filter((row) => labelsOf(row).includes(DEMO_LABEL));
  const open = rows.filter((row) => isOpen(jiraStatus(row))).length;
  return { total: rows.length, open, closed: rows.length - open };
}

export async function resetLabeled(adapter: AdapterName): Promise<ResetResult> {
  const rows = await loadRecords(adapter);
  const kept = rows.filter((row) => !labelsOf(row).includes(DEMO_LABEL));
  await saveRecords(adapter, kept);
  const disk = {
    deleted: rows.length - kept.length,
    remaining_labeled: 0,
    mode:
      adapter === "jira"
        ? "jira-fixture"
        : adapter === "salesforce"
          ? "salesforce-fixture"
          : `${adapter}-fixture`,
  };
  if (adapter === "jira" && jiraLiveConfigured()) {
    const live = await liveReset("jira");
    return {
      deleted: live.deleted + disk.deleted,
      remaining_labeled: live.remaining_labeled,
      mode: live.mode,
      failed: live.failed,
    };
  }
  if (adapter === "salesforce" && salesforceLiveConfigured()) {
    const live = await liveResetSalesforce();
    return {
      deleted: live.deleted + disk.deleted,
      remaining_labeled: live.remaining_labeled,
      mode: live.mode,
      failed: live.failed,
    };
  }
  return disk;
}

export async function resetAll(): Promise<Record<string, ResetResult>> {
  const out: Record<string, ResetResult> = {};
  for (const name of ["jira", "salesforce", "sap", "servicenow", "zendesk"] as AdapterName[]) {
    out[name] = await resetLabeled(name);
  }
  return out;
}

export async function snapshotCounts(): Promise<{ open: number; closed: number; total: number }> {
  const parts = await Promise.all(
    (["jira", "salesforce", "sap", "servicenow", "zendesk"] as AdapterName[]).map((name) =>
      adapterCounts(name),
    ),
  );
  return parts.reduce(
    (sum, item) => ({
      open: sum.open + item.open,
      closed: sum.closed + item.closed,
      total: sum.total + item.total,
    }),
    { open: 0, closed: 0, total: 0 },
  );
}

async function adapterCounts(
  adapter: AdapterName,
): Promise<{ total: number; open: number; closed: number }> {
  if (adapter === "jira") return jiraCounts();
  if (adapter === "salesforce" && salesforceLiveConfigured()) return liveSalesforceCounts();
  const rows = (await loadRecords(adapter)).filter((row) => labelsOf(row).includes(DEMO_LABEL));
  const open = rows.filter((row) => {
    if (adapter === "salesforce") return isOpen(row.Status);
    if (adapter === "servicenow") return isOpen(row.state_name || row.state);
    if (adapter === "zendesk") return isOpen(row.status);
    return isOpen(row.UserStatus || row.ServiceRequestUserLifeCycleStatusCode);
  }).length;
  return { total: rows.length, open, closed: rows.length - open };
}

function toRecord(adapter: AdapterName, item: GeneratedCase): DemoRecord {
  if (adapter === "jira") return toJiraFixture(item);
  if (adapter === "salesforce") return toSalesforce(item);
  if (adapter === "servicenow") return toServiceNow(item);
  if (adapter === "zendesk") return toZendesk(item);
  return toSap(item);
}

export async function ensureCases(
  adapter: AdapterName,
  cases: GeneratedCase[],
  replace: boolean,
): Promise<AdapterResult> {
  if (replace) await resetLabeled(adapter);
  if (adapter === "jira" && jiraLiveConfigured()) {
    return liveEnsure(stampForLive(cases, "jira"), "jira");
  }
  if (adapter === "salesforce" && salesforceLiveConfigured()) {
    return liveEnsureSalesforce(stampForLive(cases, "salesforce"));
  }
  const rows = await loadRecords(adapter);
  const have = new Set<number>();
  for (const row of rows) {
    if (!labelsOf(row).includes(DEMO_LABEL)) continue;
    const idx =
      adapter === "jira" ? demoIndexFromLabels(row) : row.demo_index ? Number(row.demo_index) : null;
    if (idx) have.add(idx);
  }
  let created = 0;
  let skipped = 0;
  for (const item of cases) {
    if (have.has(item.index)) {
      skipped += 1;
      continue;
    }
    rows.push(toRecord(adapter, item));
    created += 1;
  }
  await saveRecords(adapter, rows);
  const counts = await adapterCounts(adapter);
  return {
    created,
    skipped,
    failed: 0,
    mode:
      adapter === "jira"
        ? "jira-fixture"
        : adapter === "salesforce"
          ? "salesforce-fixture"
          : `${adapter}-fixture`,
    ...counts,
  };
}

export function jiraMode(): string {
  return jiraLiveConfigured() ? "jira-live" : "jira-fixture";
}

export function salesforceMode(): string {
  return salesforceLiveConfigured() ? "salesforce-live" : "salesforce-fixture";
}
