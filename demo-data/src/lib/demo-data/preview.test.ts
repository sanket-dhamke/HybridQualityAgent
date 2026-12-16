import assert from "node:assert/strict";
import { test } from "node:test";
import { deskCaseId, deskCaseUrl } from "./preview.ts";

test("live Jira keys become the Meridian case id", () => {
  assert.equal(deskCaseId("jira", 2, "SCRUM-34"), "SCRUM-34");
  assert.equal(deskCaseUrl("jira", 2, "SCRUM-34"), "https://meridian-4b89.apps.grok.bot/cases/SCRUM-34");
  assert.equal(deskCaseId("jira", 2), "JD-0002");
});
