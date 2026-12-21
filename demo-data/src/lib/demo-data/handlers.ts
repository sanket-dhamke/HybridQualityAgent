import { LAB_NOTE, runRequest, type EngineResult } from "./engine";
import { jiraLiveConfigured, verifyLive } from "./jira-live";
import { parseRequest } from "./parse";
import { salesforceLiveConfigured, verifySalesforceLive } from "./salesforce-live";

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

export async function connectLive(question: string): Promise<ChatResult> {
  const payload = base(question, "demo_data_connect");
  const jiraOn = jiraLiveConfigured();
  const sfOn = salesforceLiveConfigured();
  const lines: string[] = [];
  const errors: string[] = [];
  let jiraOk = false;
  let sfOk = false;
  let jiraAccount = "";
  let sfAccount = "";
  let jiraProject = "";
  let sfHost = "";

  if (jiraOn) {
    try {
      const verify = await verifyLive();
      jiraOk = Boolean(verify.ok && verify.projectOk);
      jiraAccount = verify.account || "";
      jiraProject = verify.projectKey || "";
      if (!jiraOk) {
        errors.push(verify.error || "Jira sealed creds did not verify. Token not shown.");
      }
    } catch (error) {
      errors.push(error instanceof Error ? error.message : "Jira did not verify. Token not shown.");
    }
  } else {
    errors.push("Jira: paste site, Atlassian email, and API token in the left card once.");
  }

  if (sfOn) {
    try {
      const verify = await verifySalesforceLive();
      sfOk = Boolean(verify.ok);
      sfAccount = verify.account || "";
      sfHost = verify.loginHost || "";
      if (!sfOk) {
        errors.push(verify.error || "Salesforce sealed creds did not verify. Password not shown.");
      }
    } catch (error) {
      errors.push(
        error instanceof Error ? error.message : "Salesforce did not verify. Password not shown.",
      );
    }
  } else {
    errors.push("Salesforce: paste username, password, and security token in the right card once.");
  }

  const ok = jiraOk && sfOk;
  const verdict = ok ? "PASS" : "FAIL";
  if (ok) {
    lines.push(
      `${verdict}  connect. Live Jira and Salesforce are using sealed creds for this sign-in.`,
    );
  } else if (!jiraOn && !sfOn) {
    lines.push(
      `${verdict}  connect. No sealed Jira or Salesforce creds for this sign-in. Paste once in the cards, then Connect.`,
    );
  } else {
    lines.push(`${verdict}  connect. Paste the missing card or edit a token, then Connect again.`);
  }
  lines.push("");
  if (jiraOk) {
    lines.push(
      `jira: live${jiraProject ? ` project ${jiraProject}` : ""}${jiraAccount ? ` · ${jiraAccount}` : ""}. Token not shown.`,
    );
  } else if (jiraOn) {
    lines.push("jira: sealed creds did not verify. Token not shown.");
  } else {
    lines.push("jira: not connected.");
  }
  if (sfOk) {
    lines.push(
      `salesforce: live${sfHost ? ` on ${sfHost}` : ""}${sfAccount ? ` · ${sfAccount}` : ""}. Password not shown.`,
    );
  } else if (sfOn) {
    lines.push("salesforce: sealed creds did not verify. Password not shown.");
  } else {
    lines.push("salesforce: not connected.");
  }
  for (const err of errors) lines.push(`error: ${err}`);
  lines.push("");
  lines.push(
    "Connect never reads username, password, or token from git, the form defaults, or app env. Edit a card only to switch tokens.",
  );
  lines.push(LAB_NOTE);
  payload.answer = lines.join("\n");
  payload.need_credentials = !jiraOn || !sfOn;
  payload.metrics = {
    verdict,
    ok,
    intent: "connect",
    adapter: "mixed",
    mode: "connect-sealed",
    requested: 0,
    created: 0,
    skipped: 0,
    failed: ok ? 0 : 1,
    deleted: 0,
    open: 0,
    closed: 0,
    total: 0,
    extras: [],
    live_jira: jiraOk,
    live_salesforce: sfOk,
    keys: [],
    project: jiraProject,
    fraction: `${Number(jiraOk) + Number(sfOk)}/2`,
    llm_per_ticket: false,
  };
  return payload;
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
  const batches = result.batches || [];
  if (intent === "reset") {
    const deleted = Number(result.deleted || 0);
    if (!result.ok) {
      headline = `${verdict}  reset Meridian demo (could not reset dummy tickets in this browser)`;
    } else if (deleted === 0) {
      headline = `${verdict}  reset Meridian demo (nothing to remove — 0 labeled meridian-demo in this browser). Create first, then reset.`;
    } else {
      headline = `${verdict}  reset Meridian demo (labeled ${deleted} removed in this browser)`;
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
  const liveJira = Boolean(result.live_jira);
  const liveSf = Boolean(result.live_salesforce);
  const mode = String(result.mode || "");
  if (intent === "reset") {
    lines.push("scope: labeled meridian-demo records only (this visitor).");
  } else if (liveJira || liveSf) {
    const keyList = (result.keys || []).join(", ");
    if (liveJira) {
      const project = result.projectKey ? ` in project ${result.projectKey}` : "";
      lines.push(
        "adapter: live Jira. Issues labeled meridian-demo were opened on your Atlassian site" +
          `${project} (one MERIDIAN-PATH comment, screenshot). Token not shown.`,
      );
      lines.push(keyList && mode.includes("jira") ? `jira keys: ${keyList}` : `keys: ${keyList || "none"}`);
    }
    if (liveSf) {
      lines.push(
        "adapter: live Salesforce. Cases were opened on your org (one MERIDIAN-PATH comment, screenshot). Password not shown.",
      );
      lines.push(keyList ? `salesforce cases: ${keyList}` : "salesforce cases: none — create did not return Case numbers.");
    }
  } else if (mode.includes("jira-live")) {
    const project = result.projectKey ? ` project ${result.projectKey}` : "";
    lines.push(
      `adapter: live Jira did not create issue keys${project}. PASS is not claimed. Token not shown.`,
    );
  } else if (mode.includes("salesforce-live")) {
    lines.push("adapter: live Salesforce did not create cases. PASS is not claimed. Password not shown.");
  } else if (mode.startsWith("jira")) {
    lines.push("adapter: jira-fixture (no live Jira).");
  } else if (mode.startsWith("salesforce")) {
    lines.push("adapter: salesforce-fixture (no live Salesforce).");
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
        "(Jira / Salesforce keys, fields, screenshot).",
    );
    lines.push(
      "desk: each dummy ticket is a GaussIQ case on Meridian " +
        "(https://meridian-4b89.apps.grok.bot/cases) — request, account, telemetry, error code, " +
        "SLA, queue, skills, and article. Same window. Not a new tab, not the overlay page.",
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
    live_jira: liveJira,
    live_salesforce: liveSf,
    keys: result.keys || [],
    project: result.projectKey || "",
    fraction,
    llm_per_ticket: false,
  };
  payload.report = result;
  payload.tickets = result.tickets || [];
  return payload;
}
