import { ensureCases, jiraMode, resetAll, resetLabeled, snapshotCounts } from "./adapters";
import { generateCases } from "./factory";
import { jiraLiveConfigured } from "./jira-live";
import { LIVE_MAX_CASES } from "./jira-session";
import { parseRequest, type ParsedRequest } from "./parse";

export const LAB_NOTE = "Personal Meridian lab — not affiliated with GaussIQ. Dummy tenant.";
export const LLM_COST_PER_100 = "~$6–7";
export const TEMPLATE_COST_PER_100 = "2 cents";
export const MERIDIAN_BASE_URL = (
  process.env.MERIDIAN_BASE_URL || "https://meridian-4b89.apps.grok.bot"
).replace(/\/+$/, "");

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
  cost: string;
  show_open_count?: boolean;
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
    live_jira: mode === "jira-live",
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
  const extras = spec.extras;
  const count = jiraLiveConfigured()
    ? Math.min(spec.count, LIVE_MAX_CASES)
    : spec.count;

  if (intent === "reset") {
    try {
      const wipe = await resetAll();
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
        live_jira: Object.values(wipe).some((item) => item.mode === "jira-live"),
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

  const cases = generateCases(count, extras);
  const replace = intent === "seed";
  let deleted = 0;
  let wipe: Record<string, unknown> = {};
  try {
    if (replace) {
      if (adapterName === "jira") {
        wipe = await resetAll();
      } else {
        wipe = { [adapterName]: await resetLabeled(adapterName) };
      }
      deleted = Object.values(wipe).reduce((sum: number, item) => {
        const row = item as { deleted?: number };
        return sum + Number(row.deleted || 0);
      }, 0);
    }
    const result = await ensureCases(adapterName, cases, false);
    const failed = Number(result.failed || 0);
    return {
      ok: failed === 0,
      intent,
      adapter: adapterName,
      mode: result.mode || (adapterName === "jira" ? jiraMode() : `${adapterName}-fixture`),
      count,
      extras,
      created: Number(result.created || 0),
      skipped: Number(result.skipped || 0),
      failed,
      deleted,
      open: Number(result.open || 0),
      closed: Number(result.closed || 0),
      total: Number(result.total || 0),
      wipe,
      errors: result.errors || [],
      live_jira: result.mode === "jira-live",
      cost: costLine(count),
      show_open_count: Boolean(spec.show_open_count),
    };
  } catch (error) {
    return fail({
      intent,
      adapter: adapterName,
      count,
      extras,
      error: error instanceof Error ? error.message : String(error),
      mode: adapterName === "jira" ? jiraMode() : `${adapterName}-fixture`,
    });
  }
}
