export const MAX_CASES = 500;
export const DEFAULT_CASES = 10;

const RESET = /^(?:please )?(?:reset|wipe|erase|clear|delete)\b.+\b(?:meridian|demo)\b|\breset meridian\b/i;
const SEED = /\b(?:re)?seed\b/i;
const CREATE =
  /\b(?:create|make|generate|add)\s+\d+\s+(?:jira[- ]like\s+)?(?:cases?|tickets?)\b|\bjira[- ]like\b/i;
const COUNT = /\b(\d{1,4})\b/;
const LOG = /\blogs?\b/i;
const IMAGE = /\b(?:images?|screenshots?|attachments?|photos?|png)\b/i;

export type AdapterName = "jira" | "salesforce" | "sap";
export type Intent = "create" | "seed" | "reset";

export type ParsedRequest = {
  intent: Intent;
  count: number;
  extras: string[];
  adapter: AdapterName;
  show_open_count: boolean;
  raw: string;
};

export function parseRequest(question: string): ParsedRequest {
  const blob = (question || "").toLowerCase().split(/\s+/).join(" ");
  let intent: Intent = "create";
  if (RESET.test(blob) && !SEED.test(blob)) {
    intent = "reset";
  } else if (SEED.test(blob)) {
    intent = "seed";
  } else if (!CREATE.test(blob) && !/\bcreate\s+\d+/.test(blob)) {
    if (RESET.test(blob)) intent = "reset";
  }

  let count = DEFAULT_CASES;
  const match = blob.match(COUNT);
  if (match) {
    count = Math.min(MAX_CASES, Math.max(1, Number.parseInt(match[1], 10)));
  }

  const extras: string[] = [];
  if (blob.includes("comment")) extras.push("comments");
  if (LOG.test(blob)) extras.push("log");
  if (/\bcrm\b/.test(blob)) extras.push("crm");
  if (IMAGE.test(blob)) extras.push("image");

  let adapter: AdapterName = "jira";
  if (blob.includes("salesforce") || blob.includes("sfdc")) adapter = "salesforce";
  else if (/\bsap\b/.test(blob)) adapter = "sap";

  return {
    intent,
    count,
    extras,
    adapter,
    show_open_count: blob.includes("open count") || blob.includes("how many"),
    raw: question || "",
  };
}
