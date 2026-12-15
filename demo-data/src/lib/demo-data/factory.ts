import casesTmpl from "./templates/cases.json";
import commentsTmpl from "./templates/comments.json";
import crmTmpl from "./templates/crm.json";
import logsTmpl from "./templates/logs.json";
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

export function generateCases(count: number, extras: string[] | null = null): GeneratedCase[] {
  const extraList = extras || [];
  const out: GeneratedCase[] = [];
  for (let index = 1; index <= Math.trunc(count); index += 1) {
    const account = { ...pick(crmTmpl.accounts as Account[], index) };
    const summary = pick(casesTmpl.summaries, index).split("{n}").join(String(index));
    const symptom = pick(casesTmpl.symptoms, index);
    const repro = pick(casesTmpl.repro, index);
    const reporter = pick(casesTmpl.reporters, index);
    const assignee = pick(casesTmpl.assignees as (string | null)[], index);
    const priority = pick(casesTmpl.priorities, index);
    const status = statusFor(index);
    let description =
      `Dummy tenant case ${index} for Meridian demo data.\n` +
      `Account: ${account.name} (${account.account_number}).\n` +
      `Symptom: ${symptom}.\n` +
      `Repro: ${repro}\n` +
      "Personal Meridian lab — not affiliated with GaussIQ. Dummy tenant.\n" +
      "Filled from templates. No paid language model per ticket.";
    const comments: { author: string; body: string }[] = [];
    if (extraList.includes("comments")) {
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
    let logText: string | null = null;
    if (extraList.includes("log")) {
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
    const crm = extraList.includes("crm") ? { ...account } : null;
    if (crm) {
      description +=
        `\nCRM: account=${crm.name} industry=${crm.industry} ` +
        `region=${crm.region} tier=${crm.tier} contract=${crm.contract}`;
    }
    const imagePng = extraList.includes("image") ? demoPngBytes(index) : null;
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
    });
  }
  return out;
}
