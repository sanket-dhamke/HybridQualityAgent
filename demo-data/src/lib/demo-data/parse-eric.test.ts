import assert from "node:assert/strict";
import { test } from "node:test";
import { looksLikeDemoRequest, parseRequest } from "./parse.ts";

test("reset the meridian env is reset, not a model", () => {
  const spec = parseRequest("Reset the meridian env");
  assert.equal(spec.intent, "reset");
  assert.equal(looksLikeDemoRequest("Reset the meridian env"), true);
});

test("load jira simple 10 with ten engineers creates 10 jira", () => {
  const spec = parseRequest("Load Jira simple 10 with ten engineers");
  assert.equal(spec.intent, "create");
  assert.equal(spec.adapter, "jira");
  assert.equal(spec.count, 10);
  assert.ok(spec.extras.includes("comments"));
  assert.ok(spec.extras.includes("crm"));
});

test("jira plus salesforce ingestion is ten of each", () => {
  const spec = parseRequest("Load Jira and Salesforce ingestion with ten engineers");
  assert.equal(spec.intent, "create");
  assert.equal(spec.adapter, "mixed");
  assert.equal(spec.batches.length, 2);
  assert.equal(spec.count, 20);
});
