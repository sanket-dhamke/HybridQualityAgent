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
};

const SYSTEM: Record<string, string> = {
  jira: "Jira",
  salesforce: "Salesforce",
  sap: "SAP Service Cloud",
  servicenow: "ServiceNow",
  zendesk: "Zendesk",
};

export function ticketKey(adapter: string, index: number): string {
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

function fieldsFor(adapter: string, item: GeneratedCase): TicketField[] {
  const account = item.crm || item.account;
  if (adapter === "salesforce") {
    return [
      { label: "Record type", value: "Support" },
      { label: "Origin", value: "Web" },
      { label: "Account", value: `${account.name} (${account.account_number})` },
      { label: "Contact", value: item.reporter },
      { label: "Owner", value: item.assignee || "Unassigned" },
      { label: "Entitlement", value: account.contract },
    ];
  }
  if (adapter === "sap") {
    return [
      { label: "Processing type", value: "SRRQ — Service Request" },
      { label: "Buyer party", value: `${account.name} / ${account.account_number}` },
      { label: "Reported by", value: item.reporter },
      { label: "Processor", value: item.assignee || "Unassigned" },
      { label: "Region", value: account.region },
    ];
  }
  if (adapter === "servicenow") {
    return [
      { label: "Assignment group", value: "Platform support" },
      { label: "Caller", value: item.reporter },
      { label: "Assigned to", value: item.assignee || "Unassigned" },
      { label: "Company", value: account.name },
      { label: "Category", value: "Software" },
    ];
  }
  if (adapter === "zendesk") {
    return [
      { label: "Channel", value: "Web" },
      { label: "Requester", value: item.reporter },
      { label: "Assignee", value: item.assignee || "Unassigned" },
      { label: "Organization", value: account.name },
      { label: "Tags", value: item.labels.slice(0, 4).join(", ") },
    ];
  }
  return [
    { label: "Issue type", value: "Task" },
    { label: "Project", value: "MER · Meridian lab" },
    { label: "Reporter", value: item.reporter },
    { label: "Assignee", value: item.assignee || "Unassigned" },
    { label: "Labels", value: item.labels.filter((label) => !label.startsWith("meridian-demo-idx")).slice(0, 6).join(", ") },
  ];
}

export function ticketsFromCases(adapter: string, cases: GeneratedCase[]): TicketPreview[] {
  const byIndex = new Map(cases.map((item) => [item.index, item]));
  return cases.map((item) => {
    const links: TicketLink[] = [];
    for (const target of item.evidence_for) {
      links.push({
        kind: "evidence-for",
        key: ticketKey(adapter, target),
        note: `${ticketKey(adapter, item.index)} is evidence for ${ticketKey(adapter, target)}`,
      });
    }
    for (const source of item.evidence_from) {
      const src = byIndex.get(source);
      links.push({
        kind: "evidence-from",
        key: ticketKey(adapter, source),
        note: src
          ? `Linked from closed ${ticketKey(adapter, source)}`
          : `Has evidence from ${ticketKey(adapter, source)}`,
      });
    }
    const comments = item.comments.slice(0, 2).map((entry) => ({
      author: entry.author,
      body: entry.body.slice(0, 280),
    }));
    return {
      adapter,
      system: SYSTEM[adapter] || adapter,
      key: ticketKey(adapter, item.index),
      summary: item.summary,
      status: nativeStatus(adapter, item),
      priority: nativePriority(adapter, item),
      assignee: item.assignee || "Unassigned",
      reporter: item.reporter,
      account: (item.crm || item.account).name,
      description: item.description.slice(0, 420),
      comments,
      open: item.open,
      fields: fieldsFor(adapter, item),
      links,
      hasImage: Boolean(item.image_name),
      hasLog: Boolean(item.log_text),
    };
  });
}

export const TICKET_PREVIEW_CAP = 24;
