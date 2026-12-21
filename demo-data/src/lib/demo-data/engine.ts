import { ensureCases, jiraMode, resetAll, resetLabeled, salesforceMode, snapshotCounts } from "./adapters";
import { generateCases } from "./factory";
import { jiraLiveConfigured } from "./jira-live";
import { LIVE_MAX_CASES } from "./jira-session";
import { salesforceLiveConfigured } from "./salesforce-live";
import { parseRequest, type ParsedRequest } from "./parse";
import { clearOverlay, writeOverlay } from "./overlay";
import { TICKET_PREVIEW_CAP, ticketsFromCases, type TicketPreview } from "./preview";

export const LAB_NOTE = "Personal Meridian lab — not affiliated with GaussIQ. Dummy tenant.";
export const LLM_COST_PER_100 = "~$6–7";
export const TEMPLATE_COST_PER_100 = "2 cents";
export const MERIDIAN_BASE_URL = (
  process.env.MERIDIAN_BASE_URL || "https://meridian-4b89.apps.grok.bot"
).replace(/\/+$/, "");

export type EngineBatchResult = {
  adapter: string;
  mode: string;
  count: number;
  created: number;
  skipped: number;
  failed: number;
  open: number;
  closed: number;
  total: number;
  extras: string[];
  priority?: string | null;
  evidence_closed?: number;
  evidence_open?: number;
  keys?: string[];
  projectKey?: string;
};

export type EngineResult = {
  ok: boolean;
  intent: string;
  adapter: string;
  mode: string;
  count: number;
  extras: string[];
  created: number;
  skipped: number;
  failed: number;
  deleted: number;
  open: number;
  closed: number;
  total: number;
  wipe: Record<string, unknown>;
  errors: string[];
  live_jira: boolean;
  live_salesforce: boolean;
  keys?: string[];
  projectKey?: string;
  cost: string;
  show_open_count?: boolean;
  batches?: EngineBatchResult[];
  priority?: string | null;
  tickets?: TicketPreview[];
};

function costLine(count: number): string {
  return (
    `generator: templates (no paid LLM per ticket). ` +
    `About ${TEMPLATE_COST_PER_100} CPU per 100 cases vs ${LLM_COST_PER_100} ` +
    `if a model wrote each ticket` +
    (count ? ` (${count} requested).` : ".")
  );
}

function fail(params: {
  intent: string;
  adapter: string;
  count: number;
  extras: string[];
  error: string;
  mode?: string;
}): EngineResult {
  const mode = params.mode || "jira-live";
  return {
    ok: false,
    intent: params.intent,
    adapter: params.adapter,
    mode,
    count: params.count,
    extras: params.extras,
    created: 0,
    skipped: 0,
    failed: Math.max(params.count, 1),
    deleted: 0,
    open: 0,
    closed: 0,
    total: 0,
    wipe: {},
    errors: [params.error],
    live_jira: String(mode).includes("jira-live"),
    live_salesforce: String(mode).includes("salesforce-live"),
    keys: [],
    tickets: [],
    cost: costLine(params.count),
  };
}

export async function runRequest(
  question: string,
  parsed?: ParsedRequest,
): Promise<EngineResult> {
  const spec = parsed ?? parseRequest(question);
  const intent = spec.intent;
  const adapterName = spec.adapter;
  const extras = spec.extras.length ? [...spec.extras] : ["image"];
  const count = spec.count;

  if (intent === "reset") {
    try {
      const wipe = await resetAll();
      await clearOverlay();
      const openCounts = await snapshotCounts();
      const failed = Object.values(wipe).some((item) => Number(item.failed || 0) > 0);
      return {
        ok: !failed,
        intent: "reset",
        adapter: "all",
        mode: "labeled-only",
        count: 0,
        extras: [],
        created: 0,
        skipped: 0,
        failed: 0,
        deleted: Object.values(wipe).reduce((sum, item) => sum + Number(item.deleted || 0), 0),
        open: openCounts.open,
        closed: openCounts.closed,
        total: openCounts.total,
        wipe,
        errors: [],
        live_jira: Object.values(wipe).some((item) => String(item.mode).includes("jira-live")),
        live_salesforce: Object.values(wipe).some((item) => String(item.mode).includes("salesforce-live")),
        keys: [],
        tickets: [],
        cost: costLine(0),
      };
    } catch (error) {
      return fail({
        intent: "reset",
        adapter: "all",
        count: 0,
        extras: [],
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  const batches = (spec.batches.length
    ? spec.batches
    : [
        {
          adapter: adapterName === "mixed" ? "jira" : adapterName,
          count,
          extras,
          extras_count: spec.extras_count,
          priority: spec.priority,
          open_count: 0,
          closed_count: 0,
          evidence_closed: 0,
          evidence_open: 0,
        },
      ]
  ).map((batch) => ({
    ...batch,
    extras: batch.extras.length ? batch.extras : extras,
  }));
  const replace = intent === "seed";
  let deleted = 0;
  let wipe: Record<string, unknown> = {};
  const batchResults: EngineBatchResult[] = [];
  const modes: string[] = [];
  let created = 0;
  let skipped = 0;
  let failed = 0;
  const keys: string[] = [];
  const tickets: TicketPreview[] = [];
  const overlayTickets: TicketPreview[] = [];
  const errors: string[] = [];
  try {
    if (replace) {
      const names = new Set(batches.map((item) => item.adapter));
      if (names.has("jira")) {
        wipe = await resetAll();
      } else {
        for (const name of names) {
          wipe[name] = await resetLabeled(name);
        }
      }
      deleted = Object.values(wipe).reduce((sum: number, item) => {
        const row = item as { deleted?: number };
        return sum + Number(row.deleted || 0);
      }, 0);
    }
    for (const batch of batches) {
      const liveBatch =
        (batch.adapter === "jira" && jiraLiveConfigured()) ||
        (batch.adapter === "salesforce" && salesforceLiveConfigured());
      const batchCount = liveBatch ? Math.min(batch.count, LIVE_MAX_CASES) : batch.count;
      const shaped = Boolean(
        batch.open_count ||
          batch.closed_count ||
          batch.priority ||
          batch.extras_count ||
          batch.evidence_closed,
      );
      if (!replace && shaped) {
        await resetLabeled(batch.adapter);
      }
      const batchExtras = batch.extras.length ? batch.extras : extras;
      const wantEvidence = batchExtras.includes("evidence");
      const cases = generateCases(batchCount, batchExtras, {
        extrasCount: batch.extras_count,
        priority: batch.priority || spec.priority,
        openCount: batch.open_count || null,
        closedCount: batch.closed_count || null,
        evidenceClosed: batch.evidence_closed || (wantEvidence ? 2 : 0),
        evidenceOpen: batch.evidence_open || (wantEvidence ? 3 : 0),
      });
      const result = await ensureCases(batch.adapter, cases, false);
      const liveKeys = result.keysByIndex || {};
      const liveIds = result.idsByIndex || {};
      const shapedTickets = ticketsFromCases(batch.adapter, cases, {
        liveKeys,
        liveIds,
        projectKey: result.projectKey,
      });
      const preview = String(result.mode || "").includes("jira-live")
        ? shapedTickets.filter((ticket) => /^[A-Z][A-Z0-9]+-\d+$/.test(ticket.key))
        : String(result.mode || "").includes("salesforce-live")
          ? shapedTickets.filter((ticket) => /^\d{6,12}$/.test(ticket.key) || /^[a-zA-Z0-9]{15,18}$/.test(ticket.key))
          : shapedTickets;
      const take = Math.min(12, TICKET_PREVIEW_CAP - tickets.length);
      if (take > 0) tickets.push(...preview.slice(0, take));
      overlayTickets.push(...preview.slice(0, 80 - overlayTickets.length));
      created += Number(result.created || 0);
      skipped += Number(result.skipped || 0);
      failed += Number(result.failed || 0);
      errors.push(...(result.errors || []));
      keys.push(...(result.keys || []));
      modes.push(
        result.mode ||
          (batch.adapter === "jira"
            ? jiraMode()
            : batch.adapter === "salesforce"
              ? salesforceMode()
              : `${batch.adapter}-fixture`),
      );
      batchResults.push({
        adapter: batch.adapter,
        mode: result.mode,
        count: batchCount,
        created: Number(result.created || 0),
        skipped: Number(result.skipped || 0),
        failed: Number(result.failed || 0),
        open: Number(result.open || 0),
        closed: Number(result.closed || 0),
        total: Number(result.total || 0),
        extras: batch.extras,
        priority: batch.priority,
        evidence_closed: batch.evidence_closed,
        evidence_open: batch.evidence_open,
        keys: result.keys || [],
        projectKey: result.projectKey,
      });
    }
    if (overlayTickets.length) await writeOverlay(overlayTickets);
    const snapshot = await snapshotCounts();
    const uniqueModes = [...new Set(modes)];
    const liveJiraAttempt = uniqueModes.some((mode) => mode.includes("jira-live"));
    const liveSfAttempt = uniqueModes.some((mode) => mode.includes("salesforce-live"));
    const liveJiraKeys = keys.filter((key) => /^[A-Z][A-Z0-9]+-\d+$/.test(key));
    const liveSfKeys = keys.filter(
      (key) => /^\d{6,12}$/.test(key) || (/^[a-zA-Z0-9]{15,18}$/.test(key) && !/^[A-Z][A-Z0-9]+-\d+$/.test(key)),
    );
    if (liveJiraAttempt && liveJiraKeys.length === 0 && errors.length === 0) {
      errors.push("Live Jira created no issue keys. Token not shown.");
    }
    if (liveSfAttempt && liveSfKeys.length === 0 && errors.length === 0) {
      errors.push("Live Salesforce created no Case numbers. Password not shown.");
    }
    const liveJiraClaim = liveJiraAttempt && liveJiraKeys.length > 0 && failed === 0;
    const liveSfClaim = liveSfAttempt && liveSfKeys.length > 0 && failed === 0;
    const liveKeysOk = [...(liveJiraAttempt ? liveJiraKeys : []), ...(liveSfAttempt ? liveSfKeys : [])];
    const liveAttempt = liveJiraAttempt || liveSfAttempt;
    const liveClaim =
      failed === 0 &&
      (!liveJiraAttempt || liveJiraClaim) &&
      (!liveSfAttempt || liveSfClaim);
    return {
      ok: failed === 0 && (!liveAttempt || liveClaim),
      intent,
      adapter: adapterName,
      mode: uniqueModes.length === 1 ? uniqueModes[0] : "mixed",
      count,
      extras,
      created,
      skipped,
      failed,
      deleted,
      open: snapshot.open,
      closed: snapshot.closed,
      total: snapshot.total,
      wipe,
      errors: errors.slice(0, 8),
      live_jira: liveJiraClaim,
      live_salesforce: liveSfClaim,
      keys: liveAttempt ? liveKeysOk : keys,
      projectKey: batchResults.find((item) => item.projectKey)?.projectKey,
      tickets,
      cost: costLine(count),
      show_open_count: Boolean(spec.show_open_count),
      batches: batchResults,
      priority: spec.priority,
    };
  } catch (error) {
    return fail({
      intent,
      adapter: adapterName,
      count,
      extras,
      error: error instanceof Error ? error.message : String(error),
      mode:
        adapterName === "jira"
          ? jiraMode()
          : adapterName === "salesforce"
            ? salesforceMode()
            : `${adapterName}-fixture`,
    });
  }
}
