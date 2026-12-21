import assert from "node:assert/strict";
import { test } from "node:test";
import { ERIC_DEMO_CHIPS } from "./chips.ts";
import { looksLikeDemoRequest, parseRequest } from "./parse.ts";

test("reset the meridian env is reset, not a model", () => {
  const spec = parseRequest("Reset the meridian env");
  assert.equal(spec.intent, "reset");
  assert.equal(looksLikeDemoRequest("Reset the meridian env"), true);
});

test("load jira 3 / 6 / 10 stay on jira with those counts", () => {
  for (const count of [3, 6, 10]) {
    const spec = parseRequest(`Load Jira ${count}`);
    assert.equal(spec.intent, "create");
    assert.equal(spec.adapter, "jira");
    assert.equal(spec.count, count);
    assert.equal(spec.batches.length, 1);
  }
});

test("load salesforce 3 / 6 / 10 stay on salesforce with those counts", () => {
  for (const count of [3, 6, 10]) {
    const spec = parseRequest(`Load Salesforce ${count}`);
    assert.equal(spec.intent, "create");
    assert.equal(spec.adapter, "salesforce");
    assert.equal(spec.count, count);
    assert.equal(spec.batches.length, 1);
  }
});

test("eric chips are only reset plus jira and salesforce 3/6/10", () => {
  assert.deepEqual(ERIC_DEMO_CHIPS, [
    "Reset the meridian env",
    "Load Jira 3",
    "Load Jira 6",
    "Load Jira 10",
    "Load Salesforce 3",
    "Load Salesforce 6",
    "Load Salesforce 10",
  ]);
});
