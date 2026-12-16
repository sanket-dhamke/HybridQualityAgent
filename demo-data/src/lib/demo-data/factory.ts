import casesTmpl from "./templates/cases.json";
import commentsTmpl from "./templates/comments.json";
import crmTmpl from "./templates/crm.json";
import logsTmpl from "./templates/logs.json";
import { formatMeridianPath } from "./meridian-path";
import { demoPngBytes } from "./png";

export const DEMO_LABEL = "meridian-demo";
export const CLOSED_STATUSES = new Set([
  "done",
  "closed",
  "resolved",
  "cancelled",
  "canceled",
  "completed",
]);

export type Account = {
  name: string;
  industry: string;
  region: string;
  tier: string;
  account_number: string;
  contract: string;
  support_engineer: string;
  support_engineer_role: string;
  support_group: string;
};

export type GeneratedCase = {
  index: number;
  summary: string;
  description: string;
  status: string;
  priority: string;
  assignee: string | null;
  reporter: string;
  account: Account;
  comments: { author: string; body: string }[];
  log_text: string | null;
  crm: Account | null;
  image_png: Buffer | null;
  image_name: string | null;
  labels: string[];
  open: boolean;
  evidence_for: number[];
  evidence_from: number[];
};

function pick<T>(items: T[], index: number): T {
  return items[(index - 1) % items.length];
}

function statusFor(index: number): string {
  if (index % 10 === 0) return "Done";
  if (index % 5 === 0) return "In Progress";
  return "To Do";
}

export function isOpen(status: unknown): boolean {
  return !CLOSED_STATUSES.has(String(status || "").trim().toLowerCase());
}

export function indexLabel(index: number): string {
  return `${DEMO_LABEL}-idx-${Math.trunc(index)}`;
}

export const SYSTEM_PREFIX: Record<string, string> = {
  jira: "",
  sap: "[SAP] ",
  salesforce: "[Salesforce] ",
  servicenow: "[ServiceNow] ",
  zendesk: "[Zendesk] ",
};

export function sourceLabel(adapter: string): string {
  return `${DEMO_LABEL}-src-${adapter}`;
}

export function sourceIndexLabel(adapter: string, index: number): string {
  if (adapter === "jira") return indexLabel(index);
  return `${DEMO_LABEL}-${adapter}-idx-${Math.trunc(index)}`;
}

export function stampForLive(cases: GeneratedCase[], adapter: string): GeneratedCase[] {
  const prefix = SYSTEM_PREFIX[adapter] ?? `[${adapter}] `;
  return cases.map((item) => {
    const labels = [
      DEMO_LABEL,
      sourceLabel(adapter),
      sourceIndexLabel(adapter, item.index),
      ...item.labels.filter(
        (label) => label !== DEMO_LABEL && !label.startsWith(`${DEMO_LABEL}-idx-`),
      ),
    ];
    const summary =
      !prefix || item.summary.startsWith(prefix) ? item.summary : prefix + item.summary;
    return { ...item, summary, labels };
  });
}

export function generateCases(
  count: number,
  extras: string[] | null = null,
  options?: {
    extrasCount?: number | null;
    priority?: string | null;
    openCount?: number | null;
    closedCount?: number | null;
    evidenceClosed?: number;
    evidenceOpen?: number;
  },
): GeneratedCase[] {
  const extraList = [...new Set([...(extras || []), "comments", "log", "crm", "image"])];
  const openN = Number(options?.openCount || 0);
  const closedN = Number(options?.closedCount || 0);
  let total = Math.trunc(count);
  if (openN || closedN) total = openN + closedN;
  const blanket = extraList.filter((item) =>
    options?.evidenceClosed || options?.evidenceOpen ? item !== "image" && item !== "evidence" : true,
  );
  const extrasCount = options?.extrasCount;
  const out: GeneratedCase[] = [];
  for (let index = 1; index <= total; index += 1) {
    const account = { ...pick(crmTmpl.accounts as Account[], index) };
    const summary = pick(casesTmpl.summaries, index).split("{n}").join(String(index));
    const symptom = pick(casesTmpl.symptoms, index);
    const repro = pick(casesTmpl.repro, index);
    const reporter = pick(casesTmpl.reporters, index);
    const assignee = pick(casesTmpl.assignees as (string | null)[], index);
    const priority = options?.priority || pick(casesTmpl.priorities, index);
    const status = openN || closedN ? (index <= openN ? "To Do" : "Done") : statusFor(index);
    const extrasHere =
      extrasCount != null && index > Number(extrasCount)
        ? ["comments", "log", "crm", "image"]
        : blanket;
    let description =
      `Dummy tenant case ${index} for Meridian demo data.\n` +
      `Account: ${account.name} (${account.account_number}).\n` +
      `Symptom: ${symptom}.\n` +
      `Repro: ${repro}\n` +
      "Personal Meridian lab — not affiliated with GaussIQ. Dummy tenant.\n" +
      "Filled from templates. No paid language model per ticket.";
    const comments: { author: string; body: string }[] = [];
    if (extrasHere.includes("comments")) {
      commentsTmpl.bodies.forEach((body, offset) => {
        const author =
          commentsTmpl.authors[(index + offset + 1) % commentsTmpl.authors.length];
        comments.push({
          author,
          body: body
            .split("{n}").join(String(index))
            .split("{account}").join(account.name)
            .split("{author}").join(author),
        });
      });
    }
    comments.push({
      author: "Meridian",
      body: formatMeridianPath({ summary, index }),
    });
    let logText: string | null = null;
    if (extrasHere.includes("log")) {
      const second = index % 60;
      const ts = `2026-12-15T07:00:${String(second).padStart(2, "0")}Z`;
      logText = logsTmpl.lines
        .map((line) =>
          line
            .split("{ts}").join(ts)
            .split("{n}").join(String(index))
            .split("{open}").join(isOpen(status) ? "1" : "0")
            .split("{closed}").join(isOpen(status) ? "0" : "1")
            .split("{author}").join(reporter),
        )
        .join("\n");
    }
    const crm = extrasHere.includes("crm") ? { ...account } : null;
    if (crm) {
      description +=
        `\nCRM: account=${crm.name} industry=${crm.industry} ` +
        `region=${crm.region} tier=${crm.tier} contract=${crm.contract}`;
    }
    const imagePng =
      extrasHere.includes("image") || extrasHere.includes("evidence")
        ? demoPngBytes(index, 48)
        : null;
    const imageName = imagePng ? `meridian-demo-${index}.png` : null;
    out.push({
      index,
      summary,
      description,
      status,
      priority,
      assignee,
      reporter,
      account,
      comments,
      log_text: logText,
      crm,
      image_png: imagePng,
      image_name: imageName,
      labels: [DEMO_LABEL, indexLabel(index)],
      open: isOpen(status),
      evidence_for: [],
      evidence_from: [],
    });
    if (priority === "Highest") out[out.length - 1].labels.push("p0");
    if (extrasHere.includes("evidence")) {
      const row = out[out.length - 1];
      row.labels.push("evidence");
      row.comments.push({
        author: reporter,
        body:
          `Evidence pack on demo case ${index}. Screenshot attached. ` +
          "Dummy tenant — not a production record.",
      });
    }
  }
  attachEvidenceLinks(out, Number(options?.evidenceClosed || 0), Number(options?.evidenceOpen || 0));
  return out;
}

function attachEvidenceLinks(
  cases: GeneratedCase[],
  evidenceClosed: number,
  evidenceOpen: number,
): void {
  if (!evidenceClosed || !evidenceOpen || !cases.length) return;
  const openIdx = cases.filter((row) => row.open).map((row) => row.index);
  const closedIdx = cases.filter((row) => !row.open).map((row) => row.index);
  if (!openIdx.length || !closedIdx.length) return;
  const evOpen = openIdx.slice(0, Math.min(evidenceOpen, openIdx.length));
  const evClosed = closedIdx.slice(0, Math.min(evidenceClosed, closedIdx.length));
  const byIndex = new Map(cases.map((row) => [row.index, row]));
  evOpen.forEach((openI, offset) => {
    const closedI = evClosed[offset % evClosed.length];
    byIndex.get(closedI)?.evidence_for.push(openI);
    byIndex.get(openI)?.evidence_from.push(closedI);
  });
  for (const row of cases) {
    if (row.evidence_for.length) {
      row.labels.push("evidence");
      for (const target of row.evidence_for) row.labels.push(`evidence-for-idx-${target}`);
      if (!row.image_png) {
        row.image_png = demoPngBytes(row.index, 48);
        row.image_name = `meridian-demo-evidence-${row.index}.png`;
      }
      row.comments.push({
        author: row.reporter,
        body: `Closed case ${row.index} is evidence for open demo indexes ${row.evidence_for.join(", ")}.`,
      });
    }
    if (row.evidence_from.length) {
      row.comments.push({
        author: row.reporter,
        body: `Open case ${row.index} has evidence from closed demo indexes ${row.evidence_from.join(", ")}.`,
      });
      for (const source of row.evidence_from) row.labels.push(`evidence-from-idx-${source}`);
    }
  }
}
