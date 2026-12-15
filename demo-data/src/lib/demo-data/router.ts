import { LAB_NOTE } from "./engine";
import { createCases, resetDemo, seedDemo, type ChatResult } from "./handlers";
import { jiraLiveConfigured } from "./jira-live";
import { looksLikeDemoRequest, parseRequest } from "./parse";

export const DEMO_DATA_CHIPS = [
  "create 100 Jira-like cases",
  "20 sap / jira / salesforce cases creation",
  "100 jira cases with logs, crm, images, evidence for 30",
  "create 30 sap open, 20 sap closed, 5 closed evidence for 9 open",
  "create 35 sap tickets",
  "create 35 jira cases with P0",
  "create 12 servicenow incidents",
  "reset Meridian demo",
  "seed 50 cases then show open count",
];

type Rule = {
  route: string;
  source: string;
  handler: (question: string) => Promise<ChatResult>;
  any: string[];
  regex: RegExp[];
};

const DEMO_DATA_RULES: Rule[] = [
  {
    route: "demo_data_reset",
    source: "handler:demo_data_reset",
    handler: resetDemo,
    any: ["reset meridian demo", "reset meridian", "wipe demo", "erase demo", "clear demo data"],
    regex: [
      /^(?:please )?(?:reset|wipe|erase|clear)\b.+\b(?:meridian|demo)\b/i,
      /\breset meridian\b/i,
    ],
  },
  {
    route: "demo_data_seed",
    source: "handler:demo_data_seed",
    handler: seedDemo,
    any: [
      "seed 50 cases",
      "seed cases then show open count",
      "reseed",
      "seed meridian",
      "seed the demo",
    ],
    regex: [/\bseed\s+\d+/i, /\b(?:re)?seed\b.*\b(?:cases|tickets|demo|meridian)\b/i],
  },
  {
    route: "demo_data_create",
    source: "handler:demo_data_create",
    handler: createCases,
    any: ["jira-like cases", "jira like cases", "create cases with comments", "create jira-like"],
    regex: [
      /\bcreate\s+\d+\s+(?:jira[- ]like\s+|salesforce\s+|sfdc\s+|sap\s+|servicenow\s+|zendesk\s+)?(?:cases?|tickets?|incidents?)\b/i,
      /\bcreate\s+\d+\s+.+\b(?:cases?|tickets?|incidents?)\b/i,
      /\bmake\s+\d+\s+(?:cases?|tickets?|incidents?)\b/i,
      /\bgenerate\s+\d+\s+(?:cases?|tickets?|incidents?)\b/i,
      /\d+\s+(?:sap|jira|salesforce|sfdc|servicenow|service\s*now|zendesk)/i,
      /\b(?:cases?|tickets?|incidents?)\s+creation\b/i,
    ],
  },
];

function normalize(question: string): string {
  return question.toLowerCase().split(/\s+/).join(" ");
}

function matchRule(question: string): Rule | null {
  const blob = normalize(question);
  const padded = ` ${blob} `;
  for (const rule of DEMO_DATA_RULES) {
    for (const token of rule.any) {
      const needle = token.toLowerCase();
      if (blob.includes(needle) || padded.includes(needle)) return rule;
    }
    for (const pattern of rule.regex) {
      if (pattern.test(blob)) return rule;
    }
  }
  return null;
}

export function fallback(question: string): ChatResult {
  const lines = [
    "This is the Meridian demo-data agent. It creates, seeds, or resets " +
      "labeled demo tickets for Jira, Salesforce, SAP, ServiceNow, and Zendesk. " +
      "Ask in any wording. It does not run UI catalog steps or Playwright.",
    "",
    "Examples:",
    ...DEMO_DATA_CHIPS.map((chip) => `- ${chip}`),
    "",
    LAB_NOTE,
  ];
  return {
    question,
    route: "demo_data_fallback",
    source: "fallback:demo_data",
    tools: [],
    answer: lines.join("\n"),
    metrics: null,
    citations: ["agent/kb/demo_data.md"],
    ui: "demo_data",
    caveat: LAB_NOTE,
    source_kind: "fallback",
    source_label: "Demo-data agent · templates (no LLM per ticket)",
  };
}

export async function route(question: string): Promise<ChatResult> {
  const text = (question || "").trim();
  if (!text) {
    const result = fallback("");
    result.question = text;
    return result;
  }
  let rule = matchRule(text);
  if (!rule && looksLikeDemoRequest(text)) {
    const spec = parseRequest(text);
    rule =
      spec.intent === "reset"
        ? DEMO_DATA_RULES[0]
        : spec.intent === "seed"
          ? DEMO_DATA_RULES[1]
          : DEMO_DATA_RULES[2];
  }
  if (!rule) return fallback(text);
  const spec = parseRequest(text);
  if (spec.intent !== "reset" && !jiraLiveConfigured()) {
    return {
      question: text,
      route: rule.route,
      source: "handler:need_credentials",
      tools: [],
      answer:
        "Enter your Atlassian email and API token above, click Save, then send that request again.\n" +
        "Meridian lists live tickets from the connected Jira project. SAP, Salesforce, ServiceNow, and Zendesk " +
        "are opened as labeled Jira issues in that project (with a [SAP] / [Salesforce] prefix).\n" +
        "Site is your Jira Cloud host (https://….atlassian.net). Project key limits labeled deletes to that project.\n" +
        "Create a token at https://id.atlassian.com/manage-profile/security/api-tokens\n" +
        "The token stays in this browser tab and is sent only to this app’s server. It is never stored in git.",
      metrics: null,
      citations: ["agent/kb/demo_data.md"],
      ui: "demo_data",
      caveat: LAB_NOTE,
      source_kind: "handler",
      source_label: "Demo-data agent · templates (no LLM per ticket)",
      need_credentials: true,
    };
  }
  const result = await rule.handler(text);
  result.route = rule.route;
  result.source = rule.source;
  result.source_kind = "handler";
  result.source_label = "Demo-data agent · templates (no LLM per ticket)";
  return result;
}
