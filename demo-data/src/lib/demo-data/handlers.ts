import { LAB_NOTE, runRequest, type EngineResult } from "./engine";
import { getJiraCreds } from "./jira-session";
import { parseRequest } from "./parse";

export type ChatResult = {
  question: string;
  route: string;
  source: string;
  tools: string[];
  answer: string;
  metrics: Record<string, unknown> | null;
  citations: string[];
  ui: string;
  caveat: string;
  report?: EngineResult;
  source_kind?: string;
  source_label?: string;
  need_credentials?: boolean;
  tickets?: EngineResult["tickets"];
};

const CITATIONS = [
  "agent/kb/demo_data.md",
  "agent/demo_data/templates/cases.json",
];

function base(question: string, route: string): ChatResult {
  return {
    question,
    route,
    source: `handler:${route}`,
    tools: ["demo_data:templates", "demo_data:adapter"],
    answer: "",
    metrics: null,
    citations: [...CITATIONS],
    ui: "demo_data",
    caveat:
      "Separate demo-data agent. Keyword/rule router. Templates fill tickets. " +
      `A paid model is not called per ticket. ${LAB_NOTE}`,
  };
}

export async function createCases(question: string): Promise<ChatResult> {
  const spec = parseRequest(question);
  spec.intent = "create";
  return formatResult(question, await runRequest(question, spec), "demo_data_create");
}

export async function seedDemo(question: string): Promise<ChatResult> {
  const spec = parseRequest(question);
  spec.intent = "seed";
  return formatResult(question, await runRequest(question, spec), "demo_data_seed");
}

export async function resetDemo(question: string): Promise<ChatResult> {
  const spec = parseRequest(question);
  spec.intent = "reset";
  return formatResult(question, await runRequest(question, spec), "demo_data_reset");
}

export function formatResult(
  question: string,
  result: EngineResult,
  route?: string,
): ChatResult {
  const resolvedRoute = route || `demo_data_${result.intent || "create"}`;
  const payload = base(question, resolvedRoute);
  const verdict = result.ok ? "PASS" : "FAIL";
  const intent = String(result.intent || "create");
  const requested = Number(result.count || 0);
  const created = Number(result.created || 0);
  const total = Number(result.total || 0);
  let headline: string;
  let fraction: string;
  const project = getJiraCreds()?.projectKey || "MER";
  const batches = result.batches || [];
  if (intent === "reset") {
    const deleted = Number(result.deleted || 0);
    if (!result.ok) {
      headline = `${verdict}  reset Meridian demo (could not reset project ${project})`;
    } else if (deleted === 0) {
      headline = `${verdict}  reset Meridian demo (nothing to remove — 0 labeled meridian-demo in project ${project}). Create first, then reset.`;
    } else {
      headline = `${verdict}  reset Meridian demo (labeled ${deleted} removed from project ${project})`;
    }
    fraction = `${deleted} labeled`;
  } else if (batches.length > 1) {
    const names = batches.map((item) => item.adapter).join("/");
    headline =
      `${verdict}  ${intent} ${requested} ${names} cases ` +
      `(${created} created, ${total} labeled)`;
    fraction = `${created}/${requested}`;
  } else {
    headline =
      `${verdict}  ${intent} ${requested} ${result.adapter || "jira"} cases ` +
      `(${created} created, ${total} labeled)`;
    fraction = `${created}/${requested}`;
  }

  const lines = [headline, ""];
  const live = Boolean(result.live_jira);
  const mode = String(result.mode || "");
  if (intent === "reset") {
    if (live) {
      lines.push(
        `scope: labeled meridian-demo records only in project ${project} (live Jira). Token not shown.`,
      );
    } else {
      lines.push("scope: labeled meridian-demo records only (dummy fixtures; no live Jira).");
    }
  } else if (live) {
    lines.push(
      "adapter: live Jira (email + API token from the form). SAP/Salesforce/ServiceNow/Zendesk " +
        "are opened as labeled Jira issues in that project so Meridian can list them. Token not shown.",
    );
    const keys = ((result as EngineResult).keys || []).map((item) => String(item)).filter(Boolean);
    if (keys.length) {
      const site = (getJiraCreds()?.baseUrl || "").replace(/\/+$/, "");
      const shown = keys.slice(0, 12);
      lines.push("jira keys: " + shown.join(", ") + (keys.length > 12 ? " …" : ""));
      if (site) lines.push("browse: " + site + "/browse/" + shown[0]);
    }
    lines.push(
      "Meridian: https://meridian-4b89.apps.grok.bot/ — public visitors see the Helios sample desk. " +
        "Live Jira tickets overlay after Connect Jira as a signed-in viewer, same site and project.",
    );
  } else if (mode.startsWith("jira")) {
    lines.push("adapter: jira-fixture (no live Jira).");
  } else {
    lines.push(`adapter: ${mode} on disk. No remote ${result.adapter} account.`);
  }
  const extras = result.extras || [];
  lines.push(
    `created: ${created}  skipped: ${result.skipped || 0}  ` +
      `failed: ${result.failed || 0}  deleted: ${result.deleted || 0}`,
  );
  lines.push(
    "extras: " +
      (extras.length ? extras.join(", ") : "none") +
      `  comments/log/CRM/image flags=${extras.length ? "on" : "off"}`,
  );
  if (result.priority) {
    lines.push(`priority: ${result.priority} (P0 maps to Highest)`);
  }
  const tickets = result.tickets || [];
  if (tickets.length) {
    lines.push(
      `queue: ${tickets.length} native-looking tickets rendered ` +
        "(Jira / Salesforce / SAP / ServiceNow / Zendesk keys, fields, logos, linked evidence).",
    );
  }
  for (const batch of batches) {
    const extra = `  extras=${(batch.extras || []).join(",") || "none"}`;
    const evidence =
      Number(batch.evidence_closed || 0) > 0
        ? `  evidence: ${batch.evidence_closed} closed → ${batch.evidence_open} open`
        : "";
    lines.push(
      `batch ${batch.adapter}: created ${batch.created}  open ${batch.open}  closed ${batch.closed}  ${batch.mode}${extra}${evidence}`,
    );
  }
  lines.push(
    `open: ${result.open || 0}  closed: ${result.closed || 0}  labeled total: ${total}`,
  );
  if (result.show_open_count || intent === "seed" || intent === "create" || intent === "reset") {
    lines.push(`open count: ${result.open || 0}`);
  }
  lines.push(result.cost || "");
  for (const err of result.errors || []) {
    lines.push(`error: ${err}`);
  }
  lines.push("");
  lines.push(LAB_NOTE);
  payload.answer = lines.join("\n");
  payload.metrics = {
    verdict,
    ok: Boolean(result.ok),
    intent,
    adapter: result.adapter,
    mode,
    requested,
    created,
    skipped: result.skipped || 0,
    failed: result.failed || 0,
    deleted: result.deleted || 0,
    open: result.open || 0,
    closed: result.closed || 0,
    total,
    extras,
    live_jira: live,
    keys: result.keys || [],
    fraction,
    llm_per_ticket: false,
  };
  payload.report = result;
  payload.tickets = result.tickets || [];
  return payload;
}
