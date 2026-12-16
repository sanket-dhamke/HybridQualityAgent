import assert from "node:assert/strict";
import { test } from "node:test";
import { deskCaseId, deskCaseUrl } from "./preview.ts";

test("Jira numeric ids become JD-1280 and keep the SCRUM key separate", () => {
  assert.equal(deskCaseId("jira", 2, "1280"), "JD-1280");
  assert.equal(deskCaseUrl("jira", 2, "1280"), "https://meridian-4b89.apps.grok.bot/cases/JD-1280");
  assert.equal(deskCaseId("jira", 2), "JD-0002");
  assert.equal(deskCaseId("jira", 2, "SCRUM-34"), "JD-0002");
});
