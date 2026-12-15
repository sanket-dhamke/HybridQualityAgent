import { LAB_NOTE } from "./engine";
import { createCases, resetDemo, seedDemo, type ChatResult } from "./handlers";
import { jiraLiveConfigured } from "./jira-live";

export const DEMO_DATA_CHIPS = [
  "create 100 Jira-like cases",
  "create 20 cases with comments, log, CRM, image",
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
      /\bcreate\s+\d+\s+(?:jira[- ]like\s+|salesforce\s+|sfdc\s+|sap\s+)?(?:cases?|tickets?)\b/i,
      /\bcreate\s+\d+\s+.+\b(?:cases?|tickets?)\b/i,
      /\bmake\s+\d+\s+(?:cases?|tickets?)\b/i,
      /\bgenerate\s+\d+\s+(?:cases?|tickets?)\b/i,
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
    "This is the Meridian demo-data agent. It only creates, seeds, or resets " +
      "labeled demo tickets. It does not run UI catalog steps or Playwright.",
    "",
    "Try these exact lines:",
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
  const rule = matchRule(text);
  if (!rule) return fallback(text);
  if (!jiraLiveConfigured()) {
    return {
      question: text,
      route: rule.route,
      source: "handler:need_credentials",
      tools: [],
      answer:
        "Enter your Atlassian email and API token above, click Save, then send reset / create / seed again.\n" +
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
