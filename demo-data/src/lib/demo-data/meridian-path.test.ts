import assert from "node:assert/strict";
import { test } from "node:test";
import { generateCases } from "./factory.ts";
import { formatMeridianPath, PATH_MARK, pathAlreadyPosted, pathFor } from "./meridian-path.ts";

test("path comment carries RCA, why, engineer, and steps — not a description dump", () => {
  const text = formatMeridianPath({
    summary: "500 Internal Server Error — NullPointerException on usage meter invoice",
    index: 4,
    key: "SCRUM-40",
  });
  assert.match(text, new RegExp(PATH_MARK));
  assert.match(text, /SCRUM-40/);
  assert.match(text, /RCA:/);
  assert.match(text, /Why this path:/);
  assert.match(text, /Recommended support engineer:/);
  assert.match(text, /Amira Hassan/);
  assert.match(text, /Steps/);
  assert.match(text, /1\. /);
  assert.equal(pathAlreadyPosted("a normal note"), false);
  assert.equal(pathAlreadyPosted(text), true);
});

test("tls tickets recommend the edge engineer", () => {
  const dna = pathFor("502 Bad Gateway after TLS certificate rotation", 2);
  assert.match(dna.engineer, /Luis Ortega/);
  assert.match(dna.rootCause, /stale ingress/);
});

test("generated jira cases look like customer bugs with one meridian comment and a screenshot", () => {
  const [item] = generateCases(1);
  assert.match(item.description, /Hi support/);
  assert.doesNotMatch(item.description, /Support engineer/i);
  assert.doesNotMatch(item.description, /CRM:/);
  assert.doesNotMatch(item.description, /Account:/);
  assert.doesNotMatch(item.description, /Dummy tenant/);
  assert.equal(item.comments.filter((comment) => pathAlreadyPosted(comment.body)).length, 1);
  assert.ok(item.image_png && item.image_png.length > 10_000);
  assert.ok(item.image_name);
  assert.ok(item.image_mime === "image/jpeg" || item.image_mime === "image/png");
});
