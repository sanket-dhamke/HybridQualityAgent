import { ERIC_DEMO_CHIPS, DEMO_DATA_CHIPS } from "./chips";
import { LAB_NOTE } from "./engine";
import { connectLive, createCases, resetDemo, seedDemo, type ChatResult } from "./handlers";
import { looksLikeDemoRequest, parseRequest } from "./parse";

export { ERIC_DEMO_CHIPS, DEMO_DATA_CHIPS };

type Rule = {
  route: string;
  source: string;
  handler: (question: string) => Promise<ChatResult>;
  any: string[];
  regex: RegExp[];
};

const DEMO_DATA_RULES: Rule[] = [
  {
    route: "demo_data_connect",
    source: "handler:demo_data_connect",
    handler: connectLive,
    any: [],
    regex: [
      /^(?:please )?connect(?:\s+(?:to\s+)?(?:jira|salesforce|both|live)(?:\s+and\s+(?:jira|salesforce))?)?$/i,
    ],
  },
  {
    route: "demo_data_reset",
    source: "handler:demo_data_reset",
    handler: resetDemo,
    any: [
      "reset meridian demo",
      "reset meridian",
      "reset the meridian env",
      "reset meridian env",
      "wipe demo",
      "erase demo",
      "clear demo data",
    ],
    regex: [
      /^(?:please )?(?:reset|wipe|erase|clear)\b.+\b(?:meridian|demo|env)\b/i,
      /\breset meridian\b/i,
      /\breset the meridian env\b/i,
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
    any: [
      "jira-like cases",
      "jira like cases",
      "create cases with comments",
      "create jira-like",
      "load jira 3",
      "load jira 6",
      "load jira 10",
      "load salesforce 3",
      "load salesforce 6",
      "load salesforce 10",
    ],
    regex: [
      /\bcreate\s+\d+\s+(?:jira[- ]like\s+|salesforce\s+|sfdc\s+)?(?:cases?|tickets?|incidents?)\b/i,
      /\bcreate\s+\d+\s+.+\b(?:cases?|tickets?|incidents?)\b/i,
      /\bmake\s+\d+\s+(?:cases?|tickets?|incidents?)\b/i,
      /\bgenerate\s+\d+\s+(?:cases?|tickets?|incidents?)\b/i,
      /\bload\s+jira\b/i,
      /\bload\s+salesforce\b/i,
      /\d+\s+(?:jira|salesforce|sfdc)/i,
      /\b(?:cases?|tickets?)\s+creation\b/i,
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

export function demoRequestMutates(question: string): boolean {
  const text = (question || "").trim();
  if (!text) return false;
  if (matchRule(text)) return true;
  return looksLikeDemoRequest(text);
}

export function fallback(question: string): ChatResult {
  const lines = [
    "This is the Meridian demo-data agent. Signed-in users create or reset " +
      "labeled demo tickets for Jira and Salesforce. " +
      "Public chat stays dummy fixtures only and never calls live Jira or Salesforce. " +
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
      spec.intent === "connect"
        ? DEMO_DATA_RULES[0]
        : spec.intent === "reset"
          ? DEMO_DATA_RULES[1]
          : spec.intent === "seed"
            ? DEMO_DATA_RULES[2]
            : DEMO_DATA_RULES[3];
  }
  if (!rule) return fallback(text);
  const result = await rule.handler(text);
  result.route = rule.route;
  result.source = rule.source;
  result.source_kind = "handler";
  result.source_label = "Demo-data agent · templates (no LLM per ticket)";
  return result;
}
