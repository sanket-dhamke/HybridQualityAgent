import assert from "node:assert/strict"
import test from "node:test"
import { adfToPlain, classifyNote, isTextAttachment, plainToAdf } from "./jira-text"

test("plain text becomes an Atlassian document", () => {
  const doc = plainToAdf("First paragraph.\n\nTelemetry: EDGE-TLS-014")
  assert.equal(doc.content.length, 2)
  assert.equal(doc.content[1].content[0].text, "Telemetry: EDGE-TLS-014")
})

test("a Jira document becomes readable text", () => {
  const text = adfToPlain({
    type: "doc",
    content: [
      { type: "paragraph", content: [{ type: "text", text: "Hello" }] },
      { type: "paragraph", content: [{ type: "text", text: "Knowledge: reload the leaf" }] },
    ],
  })
  assert.match(text, /Hello/)
  assert.match(text, /Knowledge: reload the leaf/)
})

test("marked lines become knowledge and telemetry", () => {
  const notes = classifyNote("Knowledge: KB-014\nTelemetry: handshake failures\nA normal comment")
  assert.deepEqual(notes.knowledge, ["KB-014"])
  assert.deepEqual(notes.telemetry, ["handshake failures"])
})

test("log files are treated as text", () => {
  assert.equal(isTextAttachment("edge.log", "application/octet-stream"), true)
  assert.equal(isTextAttachment("shot.png", "image/png"), false)
})
