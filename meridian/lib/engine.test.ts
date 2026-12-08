import assert from "node:assert/strict"
import { test } from "node:test"
import {
  articles,
  customers,
  history,
  openCases,
  people,
  skills,
  telemetry,
} from "./data"
import {
  buildInsights,
  coverageGaps,
  recommendAll,
  skillRecords,
  type EngineInput,
} from "./engine"

function input(overrides: Partial<EngineInput> = {}): EngineInput {
  return {
    openCases,
    history,
    people,
    articles,
    customers,
    telemetry,
    skills,
    skillDecisions: {},
    pins: {},
    ...overrides,
  }
}

const model = input()
const recommendations = recommendAll(model)
const byId = Object.fromEntries(recommendations.map((item) => [item.caseId, item]))
const insights = buildInsights(model, recommendations)
const records = skillRecords(model)

function dump(id: string): string {
  const item = byId[id]
  return JSON.stringify(
    {
      assignee: item?.assigneeId,
      cause: item?.rootCause,
      posture: item?.posture,
      tier: item?.tier,
      skills: item?.skills,
      confidence: item?.confidence,
      coverage: item?.coverageNote,
      alternatives: item?.alternatives,
      reasons: item?.reasons,
    },
    null,
    2,
  )
}

test("certificate failures stay with the L2 owner", () => {
  const item = byId["CS-4391"]
  assert.ok(item, dump("CS-4391"))
  assert.equal(item.assigneeId, "p-luis", dump("CS-4391"))
  assert.equal(item.posture, "resolve-in-tier", dump("CS-4391"))
  assert.match(item.rootCause, /leaf certificate/i)
  assert.ok(item.similar.some((row) => row.caseId === "HC-3101"))
  assert.ok(item.queueGap >= 2)
  assert.ok(item.reasons.length >= 3)
})

test("workspace key rotation stays with the agent", () => {
  const item = byId["CS-4422"]
  assert.equal(item.assigneeId, "agent-relay", dump("CS-4422"))
  assert.equal(item.tier, "AI")
  assert.ok(item.articleIds.includes("KB-077"))
  assert.equal(item.posture, "resolve-in-tier")
})

test("etcd watermark goes to the specialist who has time", () => {
  const item = byId["CS-4390"]
  assert.equal(item.assigneeId, "p-naomi", dump("CS-4390"))
  assert.equal(item.posture, "escalate")
  assert.ok(item.skills.includes("etcd"))
  assert.ok(item.alternatives.some((row) => row.personId === "p-priya"))
  assert.match(item.rootCause, /watermark|fsync/i)
})

test("SSO avoids the identity engineer who is out of hours", () => {
  const item = byId["CS-4408"]
  assert.equal(item.assigneeId, "p-maya", dump("CS-4408"))
  assert.ok(item.skills.includes("okta-scim"))
  assert.ok(item.alternatives.some((row) => row.personId === "p-owen"))
  assert.doesNotMatch(item.assigneeId, /amira|helen|ledger/)
})

test("billing, eviction, and private link stay in their domains", () => {
  assert.equal(byId["CS-4412"].assigneeId, "p-amira", dump("CS-4412"))
  assert.match(byId["CS-4412"].rootCause, /retr/i)
  assert.equal(byId["CS-4388"].assigneeId, "p-chris", dump("CS-4388"))
  assert.equal(byId["CS-4388"].posture, "resolve-in-tier")
  const dns = byId["CS-4401"]
  assert.ok(dns.assigneeId === "p-luis" || dns.assigneeId === "p-elena", dump("CS-4401"))
  assert.ok(dns.skills.includes("private-link"))
  assert.match(dns.rootCause, /TTL|resolver/i)
})

test("audit export names the single demonstrated owner", () => {
  const item = byId["CS-4419"]
  assert.equal(item.assigneeId, "p-naomi", dump("CS-4419"))
  assert.match(item.coverageNote ?? "", /only demonstrated owner/i)
  assert.match(item.coverageNote ?? "", /CS-4390/)
})

test("skills distinguish demonstrated evidence from a single case", () => {
  const audit = records.find((row) => row.personId === "p-naomi" && row.skillId === "audit-pipeline")
  const etcd = records.find((row) => row.personId === "p-chris" && row.skillId === "etcd")
  const ledger = records.find((row) => row.personId === "agent-ledger" && row.skillId === "usage-metering")
  assert.equal(audit?.status, "demonstrated")
  assert.equal(etcd?.status, "inferred")
  assert.equal(ledger?.status, "inferred")
})

test("approving a thin skill adds a second owner", () => {
  const before = coverageGaps(records, recommendations, history)
  assert.ok(before.some((gap) => gap.skillId === "etcd"))
  const approved = skillRecords(
    input({ skillDecisions: { "p-naomi:etcd": "approved" } }),
  )
  const after = coverageGaps(approved, recommendations, history)
  assert.equal(after.some((gap) => gap.skillId === "etcd"), false)
  assert.ok(after.some((gap) => gap.skillId === "audit-pipeline"))
})

test("leaders get case, people, agent, knowledge, and customer guidance", () => {
  assert.ok(insights.some((item) => item.id.startsWith("automation:edge-gateway")))
  assert.ok(insights.some((item) => item.domain === "agents"))
  assert.ok(insights.some((item) => item.id === "people:audit-pipeline"))
  assert.ok(insights.some((item) => item.id === "knowledge:KB-512"))
  assert.ok(insights.some((item) => item.id === "knowledge:KB-640"))
  assert.ok(insights.some((item) => item.id.startsWith("customer:c-northstar")))
  assert.ok(insights.some((item) => item.caseId === "CS-4391"))
})
