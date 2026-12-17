import type { GeneratedCase } from "./factory";

export type TicketField = { label: string; value: string };
export type TicketLink = {
  kind: "evidence-for" | "evidence-from";
  key: string;
  note: string;
};
export type TicketPreview = {
  adapter: string;
  system: string;
  key: string;
  jiraId?: string;
  caseId: string;
  caseUrl: string;
  summary: string;
  status: string;
  priority: string;
  assignee: string;
  reporter: string;
  account: string;
  description: string;
  comments: { author: string; body: string }[];
  open: boolean;
  fields: TicketField[];
  links: TicketLink[];
  hasImage: boolean;
  hasLog: boolean;
  logText: string | null;
  imageDataUrl: string | null;
  imageName: string | null;
  engineer: string;
  engineerRole: string;
  supportGroup: string;
  industry: string;
  region: string;
  contract: string;
  accountNumber: string;
  tier: string;
};

const DESK = "https://meridian-4b89.apps.grok.bot/";
const CASE_PREFIX: Record<string, string> = {
  jira: "JD",
  salesforce: "SF",
  sap: "SAP",
  servicenow: "SN",
  zendesk: "ZD",
};

export const NATIVE_TICKET_ID = /^[A-Z][A-Z0-9]{1,11}-\d{1,12}$/;

export function deskCaseId(adapter: string, index: number, jiraId?: string): string {
  const prefix = CASE_PREFIX[adapter] || "JD";
  const numeric = String(jiraId || "").trim();
  if (adapter === "jira" && /^\d{1,12}$/.test(numeric)) return `JD-${numeric}`;
  return `${prefix}-${String(index).padStart(4, "0")}`;
}

export function deskCaseUrl(adapter: string, index: number, jiraId?: string): string {
  return `${DESK}cases/${deskCaseId(adapter, index, jiraId)}`;
}

export type TicketRenderOptions = {
  liveKeys?: Record<number, string>;
  liveIds?: Record<number, string>;
  projectKey?: string;
};

const SYSTEM: Record<string, string> = {
  jira: "Jira",
  salesforce: "Salesforce",
  sap: "SAP Service Cloud",
  servicenow: "ServiceNow",
  zendesk: "Zendesk",
};

export function ticketKey(
  adapter: string,
  index: number,
  liveKeys?: Record<number, string>,
): string {
  const live = liveKeys?.[index]?.trim();
  if (live) return live;
  if (adapter === "salesforce") return String(1000 + index).padStart(8, "0");
  if (adapter === "sap") return `SR-${String(index).padStart(12, "0")}`;
  if (adapter === "servicenow") return `INC${String(1000000 + index).padStart(7, "0")}`;
  if (adapter === "zendesk") return String(20000 + index);
  return `MER-DEMO-${index}`;
}

function nativeStatus(adapter: string, item: GeneratedCase): string {
  if (adapter === "salesforce") {
    if (!item.open) return "Closed";
    return item.status === "In Progress" ? "Working" : "New";
  }
  if (adapter === "sap") {
    return { "To Do": "Open", "In Progress": "In Process", Done: "Completed" }[item.status] ||
      (item.open ? "Open" : "Completed");
  }
  if (adapter === "servicenow") {
    return { "To Do": "New", "In Progress": "In Progress", Done: "Closed" }[item.status] ||
      (item.open ? "New" : "Closed");
  }
  if (adapter === "zendesk") {
    return { "To Do": "Open", "In Progress": "Pending", Done: "Solved" }[item.status] ||
      (item.open ? "Open" : "Solved");
  }
  return item.status;
}

function nativePriority(adapter: string, item: GeneratedCase): string {
  if (adapter === "sap") {
    return ({ Highest: "1 — Very High", High: "1 — Very High", Medium: "3 — Medium", Low: "7 — Low", Lowest: "9 — Very Low" } as Record<string, string>)[
      item.priority
    ] || "3 — Medium";
  }
  if (adapter === "servicenow") {
    return ({ Highest: "1 — Critical", High: "2 — High", Medium: "3 — Moderate", Low: "4 — Low", Lowest: "5 — Planning" } as Record<string, string>)[
      item.priority
    ] || "3 — Moderate";
  }
  if (adapter === "zendesk") {
    return ({ Highest: "Urgent", High: "High", Medium: "Normal", Low: "Low", Lowest: "Low" } as Record<string, string>)[
      item.priority
    ] || "Normal";
  }
  return item.priority;
}

function fieldsFor(adapter: string, item: GeneratedCase, projectKey?: string): TicketField[] {
  const account = item.crm || item.account;
  if (adapter === "salesforce") {
    return [
      { label: "Record type", value: "Support" },
      { label: "Origin", value: "Web" },
      { label: "Account", value: `${account.name} (${account.account_number})` },
      { label: "Contact", value: item.reporter },
      { label: "Case owner", value: item.assignee || account.support_engineer },
      { label: "Entitlement", value: account.contract },
      { label: "Industry", value: account.industry },
      { label: "Support engineer", value: `${account.support_engineer} · ${account.support_engineer_role}` },
      { label: "Support group", value: account.support_group },
    ];
  }
  if (adapter === "sap") {
    return [
      { label: "Processing type", value: "SRRQ — Service Request" },
      { label: "Buyer party", value: `${account.name} / ${account.account_number}` },
      { label: "Reported by", value: item.reporter },
      { label: "Processor", value: item.assignee || account.support_engineer },
      { label: "Region", value: account.region },
      { label: "Industry", value: account.industry },
      { label: "Service employee", value: `${account.support_engineer} · ${account.support_engineer_role}` },
      { label: "Service team", value: account.support_group },
      { label: "Contract", value: account.contract },
    ];
  }
  if (adapter === "servicenow") {
    return [
      { label: "Assignment group", value: account.support_group },
      { label: "Caller", value: item.reporter },
      { label: "Assigned to", value: item.assignee || account.support_engineer },
      { label: "Company", value: account.name },
      { label: "Category", value: "Software" },
      { label: "Configuration item", value: account.industry },
      { label: "Support engineer", value: `${account.support_engineer} · ${account.support_engineer_role}` },
      { label: "Contract", value: account.contract },
    ];
  }
  if (adapter === "zendesk") {
    return [
      { label: "Channel", value: "Web" },
      { label: "Requester", value: item.reporter },
      { label: "Assignee", value: item.assignee || account.support_engineer },
      { label: "Organization", value: account.name },
      { label: "Tags", value: item.labels.slice(0, 4).join(", ") },
      { label: "Support engineer", value: `${account.support_engineer} · ${account.support_engineer_role}` },
      { label: "Group", value: account.support_group },
    ];
  }
  return [
    { label: "Issue type", value: "Task" },
    { label: "Project", value: projectKey || "dummy · meridian-demo" },
    { label: "Reporter", value: item.reporter },
    { label: "Assignee", value: item.assignee || account.support_engineer },
    { label: "Labels", value: item.labels.filter((label) => !label.startsWith("meridian-demo-idx")).slice(0, 6).join(", ") },
    { label: "Account", value: `${account.name} (${account.account_number})` },
    { label: "Support engineer", value: `${account.support_engineer} · ${account.support_engineer_role}` },
    { label: "Support group", value: account.support_group },
  ];
}

export function ticketsFromCases(
  adapter: string,
  cases: GeneratedCase[],
  options?: TicketRenderOptions,
): TicketPreview[] {
  const liveKeys = options?.liveKeys;
  const liveIds = options?.liveIds;
  const byIndex = new Map(cases.map((item) => [item.index, item]));
  return cases.map((item) => {
    const links: TicketLink[] = [];
    for (const target of item.evidence_for) {
      links.push({
        kind: "evidence-for",
        key: ticketKey(adapter, target, liveKeys),
        note: `${ticketKey(adapter, item.index, liveKeys)} is evidence for ${ticketKey(adapter, target, liveKeys)}`,
      });
    }
    for (const source of item.evidence_from) {
      const src = byIndex.get(source);
      links.push({
        kind: "evidence-from",
        key: ticketKey(adapter, source, liveKeys),
        note: src
          ? `Linked from closed ${ticketKey(adapter, source, liveKeys)}`
          : `Has evidence from ${ticketKey(adapter, source, liveKeys)}`,
      });
    }
    const comments = item.comments.map((entry) => ({
      author: entry.author,
      body: entry.body,
    }));
    const account = item.crm || item.account;
    const key = ticketKey(adapter, item.index, liveKeys);
    const jiraId = liveIds?.[item.index];
    return {
      adapter,
      system: SYSTEM[adapter] || adapter,
      key,
      jiraId,
      caseId: deskCaseId(adapter, item.index, jiraId),
      caseUrl: deskCaseUrl(adapter, item.index, jiraId),
      summary: item.summary,
      status: nativeStatus(adapter, item),
      priority: nativePriority(adapter, item),
      assignee: item.assignee || account.support_engineer,
      reporter: item.reporter,
      account: account.name,
      description: item.description,
      comments,
      open: item.open,
      fields: fieldsFor(adapter, item, options?.projectKey),
      links,
      hasImage: Boolean(item.image_name),
      hasLog: Boolean(item.log_text),
      logText: item.log_text,
      imageDataUrl: item.image_png
        ? `data:${item.image_mime || "image/png"};base64,${item.image_png.toString("base64")}`
        : null,
      imageName: item.image_name,
      engineer: account.support_engineer,
      engineerRole: account.support_engineer_role,
      supportGroup: account.support_group,
      industry: account.industry,
      region: account.region,
      contract: account.contract,
      accountNumber: account.account_number,
      tier: account.tier,
    };
  });
}

export const TICKET_PREVIEW_CAP = 24;
