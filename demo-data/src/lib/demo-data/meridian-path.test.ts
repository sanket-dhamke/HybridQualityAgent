import assert from "node:assert/strict";
import { test } from "node:test";
import { generateCases } from "./factory.ts";
import { formatMeridianPath, PATH_MARK, pathAlreadyPosted } from "./meridian-path.ts";

test("search index tickets get resolve steps in the path comment", () => {
  const text = formatMeridianPath({
    summary: "Search index lag after ingest wave 2",
    index: 2,
    key: "SCRUM-34",
  });
  assert.match(text, new RegExp(PATH_MARK));
  assert.match(text, /SCRUM-34/);
  assert.match(text, /Stay in Jira/);
  assert.match(text, /Steps/);
  assert.match(text, /1\. /);
  assert.equal(pathAlreadyPosted("a normal note"), false);
  assert.equal(pathAlreadyPosted(text), true);
});

test("generated cases always include a MERIDIAN-PATH comment", () => {
  const [item] = generateCases(1);
  assert.ok(item.comments.some((comment) => pathAlreadyPosted(comment.body)));
});
