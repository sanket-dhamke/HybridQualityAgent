import {
  articleById,
  customerById,
  personById,
  skillById,
} from "@/lib/data"
import {
  hoursLabel,
  jaccard,
  median,
  NOW,
  plural,
  queueRank,
  recency,
  severityRank,
  severityWeight,
  slug,
  tierLabel,
  tierRank,
} from "@/lib/format"
import type {
  Article,
  CoverageGap,
  Customer,
  DeskMetrics,
  HistoricalCase,
  Insight,
  OpenCase,
  Person,
  Recommendation,
  Skill,
  SkillRecord,
  SkillStatus,
  TelemetrySignal,
  Tier,
  WeekPoint,
} from "@/lib/types"

const CLUSTER_MIN = 0.55
const SIMILAR_MIN = 0.5

export type EngineInput = {
  openCases: OpenCase[]
  history: HistoricalCase[]
  people: Person[]
  articles: Article[]
  customers: Customer[]
  telemetry: TelemetrySignal[]
  skills: Skill[]
  skillDecisions: Record<string, "approved" | "rejected">
  pins: Record<string, string>
}

type Scored = { item: HistoricalCase; score: number }

function similarity(open: OpenCase, past: HistoricalCase): number {
  const product = open.product === past.product ? 1 : 0
  const symptoms = jaccard(open.symptoms, past.symptoms)
  const codes = jaccard(open.errorCodes, past.errorCodes)
  return product * 0.34 + symptoms * 0.46 + codes * 0.2
}

function skillKey(personId: string, skillId: string): string {
  return `${personId}:${skillId}`
}

type SkillMeasure = {
  decayStrength: number
  flatStrength: number
  caseIds: string[]
  lastAt: string
  successes: number
}

function indexSkills(history: HistoricalCase[]): Map<string, SkillMeasure> {
  const index = new Map<string, SkillMeasure>()
  for (const item of history) {
    const fade = recency(item.resolvedAt)
    const outcome = item.outcome === "resolved" ? 1 : item.outcome === "workaround" ? 0.65 : 0.4
    const penalty = item.unnecessaryEscalation ? 0.45 : 1
    const base = severityWeight(item.severity) * outcome * penalty
    for (const skillId of item.skills) {
      const key = skillKey(item.resolvedBy, skillId)
      let row = index.get(key)
      if (!row) {
        row = { decayStrength: 0, flatStrength: 0, caseIds: [], lastAt: "", successes: 0 }
        index.set(key, row)
      }
      row.decayStrength += base * fade
      row.flatStrength += base * Math.max(0.7, fade)
      row.caseIds.push(item.id)
      if (item.outcome !== "defect") row.successes += 1
      if (!row.lastAt || item.resolvedAt > row.lastAt) row.lastAt = item.resolvedAt
    }
  }
  return index
}

function levelFor(proficiency: number): SkillRecord["level"] {
  if (proficiency >= 85) return "expert"
  if (proficiency >= 60) return "proficient"
  if (proficiency >= 35) return "working"
  return "emerging"
}

function statusFor(
  record: { caseIds: string[]; successRate: number; strength: number },
  decision: "approved" | "rejected" | undefined,
): SkillStatus {
  if (decision === "rejected") return "rejected"
  if (decision === "approved") return "approved"
  if (record.caseIds.length >= 2 && record.successRate >= 0.6 && record.strength >= 0.85) {
    return "demonstrated"
  }
  return "inferred"
}

function recordsFromIndex(
  input: Pick<EngineInput, "people" | "skills" | "skillDecisions">,
  index: Map<string, SkillMeasure>,
): SkillRecord[] {
  const records: SkillRecord[] = []
  for (const person of input.people) {
    for (const skill of input.skills) {
      const measured = index.get(skillKey(person.id, skill.id))
      if (!measured || measured.caseIds.length === 0) continue
      const successRate = measured.successes / measured.caseIds.length
      const proficiency = Math.round(Math.min(99, (measured.flatStrength / 1.6) * 100))
      const decision = input.skillDecisions[skillKey(person.id, skill.id)]
      records.push({
        personId: person.id,
        skillId: skill.id,
        caseIds: measured.caseIds,
        lastAt: measured.lastAt,
        strength: measured.flatStrength,
        proficiency,
        level: levelFor(proficiency),
        status: statusFor(
          { caseIds: measured.caseIds, successRate, strength: measured.flatStrength },
          decision,
        ),
        successRate,
      })
    }
  }
  return records.sort((a, b) => b.proficiency - a.proficiency)
}

export function skillRecords(input: Pick<EngineInput, "people" | "history" | "skills" | "skillDecisions">): SkillRecord[] {
  return recordsFromIndex(input, indexSkills(input.history))
}

function modeTier(tiers: Tier[]): Tier {
  if (tiers.length === 0) return "L2"
  const counts = new Map<Tier, number>()
  for (const tier of tiers) counts.set(tier, (counts.get(tier) ?? 0) + 1)
  let best: Tier = tiers[0]
  for (const [tier, count] of counts) {
    const bestCount = counts.get(best) ?? 0
    if (count > bestCount || (count === bestCount && tierRank(tier) < tierRank(best))) {
      best = tier
    }
  }
  return best
}

function hoursFree(person: Person): number {
  return Math.max(0, person.capacityHours - person.committedHours)
}

function isHumanSupply(record: SkillRecord): boolean {
  if (personById[record.personId]?.kind !== "human") return false
  if (record.status === "rejected") return false
  if (record.status === "approved") return record.proficiency >= 35
  return record.status === "demonstrated" && record.proficiency >= 60
}

type ScoreRow = {
  person: Person
  score: number
  skillSum: number
  crushed: boolean
}

function scorePeople(
  people: Person[],
  required: string[],
  index: Map<string, SkillMeasure>,
  decisions: EngineInput["skillDecisions"],
  tier: Tier,
  expectedHours: number,
  severity: OpenCase["severity"],
): ScoreRow[] {
  const rows: ScoreRow[] = []
  for (const person of people) {
    let skillSum = 0
    for (const skillId of required) {
      if (decisions[skillKey(person.id, skillId)] === "rejected") continue
      skillSum += index.get(skillKey(person.id, skillId))?.decayStrength ?? 0
    }
    if (skillSum <= 0) continue
    const free = hoursFree(person)
    const availability = Math.max(0.2, 1 - person.committedHours / person.capacityHours)
    const sevAvail =
      severity === "S1" ? 0.72 + 0.28 * availability : 0.4 + 0.6 * availability
    let tierMul = 1
    if (person.kind === "agent") {
      tierMul = tier === "AI" ? 1.25 : 0.35
    } else if (person.tier === tier) {
      tierMul = 1.12
    } else if (tierRank(person.tier) > tierRank(tier)) {
      tierMul = 0.78
    } else {
      tierMul = tier === "AI" ? 0.35 : 0.62
    }
    const crushed = person.kind === "human" && free < expectedHours * 0.8
    const score = skillSum * sevAvail * tierMul * (crushed ? 0.35 : 1)
    rows.push({ person, score, skillSum, crushed })
  }
  return rows.sort((a, b) => b.score - a.score)
}

function noteFor(row: ScoreRow, tier: Tier): string {
  const free = Math.round(hoursFree(row.person))
  if (row.crushed) {
    return `${free}h free, short of this path. Strongest record on the desk.`
  }
  if (row.person.kind === "agent" && tier !== "AI") {
    return "Can draft the documented path while a person owns the decision."
  }
  if (row.person.kind === "agent") {
    return "Closes this signature inside the thread."
  }
  if (tierRank(row.person.tier) > tierRank(tier)) {
    return `${tierLabel(row.person.tier)} backup if the ${tierLabel(tier)} path stalls.`
  }
  if (row.person.tier !== tier) {
    return `Has the skill at ${tierLabel(row.person.tier)}.`
  }
  return "Next best match with room this week."
}

function recommendOne(
  open: OpenCase,
  input: EngineInput,
  heldBy: Map<string, string[]>,
  pin: string | undefined,
  skillIndex: Map<string, SkillMeasure>,
  records: SkillRecord[],
): Recommendation {
  const scored: Scored[] = input.history
    .map((item) => ({ item, score: similarity(open, item) }))
    .sort((a, b) => b.score - a.score)

  let cluster = scored.filter((row) => row.score >= CLUSTER_MIN)
  if (cluster.length === 0) cluster = scored.slice(0, 3)
  const similar = scored.filter((row) => row.score >= SIMILAR_MIN).slice(0, 5)

  const weights = new Map<string, number>()
  for (const row of cluster) {
    const weight =
      row.score *
      recency(row.item.resolvedAt) *
      (row.item.outcome === "resolved" ? 1 : 0.6) *
      (row.item.unnecessaryEscalation ? 0.75 : 1)
    weights.set(row.item.rootCause, (weights.get(row.item.rootCause) ?? 0) + weight)
  }
  let rootCause = cluster[0]?.item.rootCause ?? "Undetermined from the cases on file"
  let topWeight = 0
  let totalWeight = 0
  for (const [cause, weight] of weights) {
    totalWeight += weight
    if (weight > topWeight) {
      topWeight = weight
      rootCause = cause
    }
  }
  const confidence = totalWeight
    ? Math.min(0.96, (topWeight / totalWeight) * Math.min(1, cluster.length / 3))
    : 0.35

  const causeRows = cluster.filter((row) => row.item.rootCause === rootCause)
  const clean = causeRows.filter((row) => !row.item.unnecessaryEscalation)
  const messy = causeRows.filter((row) => row.item.unnecessaryEscalation)
  const tier = modeTier((clean.length ? clean : causeRows).map((row) => row.item.tier))
  const posture: Recommendation["posture"] =
    tier === "L3" || tier === "Engineering" ? "escalate" : "resolve-in-tier"

  const skillCounts = new Map<string, number>()
  for (const row of causeRows) {
    for (const skillId of row.item.skills) {
      skillCounts.set(skillId, (skillCounts.get(skillId) ?? 0) + 1)
    }
  }
  const required = [...skillCounts.entries()]
    .filter(([, count]) => count / Math.max(1, causeRows.length) >= 0.5)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([skillId]) => skillId)
  if (required.length === 0 && causeRows[0]) {
    required.push(...causeRows[0].item.skills.slice(0, 2))
  }

  const cleanHours = median((clean.length ? clean : causeRows).map((row) => row.item.hours))
  const escalatedHours = messy.length ? median(messy.map((row) => row.item.hours)) : null
  const expectedHours = Math.round((cleanHours || 2) * 10) / 10
  const unnecessaryRate = causeRows.length ? messy.length / causeRows.length : 0

  const ranked = scorePeople(
    input.people,
    required,
    skillIndex,
    input.skillDecisions,
    tier,
    expectedHours,
    open.severity,
  )
  const picked = ranked[0]
  const recommendedAssigneeId = picked?.person.id ?? input.people[0]?.id ?? ""
  const assigneeId = pin ?? recommendedAssigneeId
  const chosen =
    input.people.find((person) => person.id === assigneeId) ?? picked?.person

  const articleCounts = new Map<string, number>()
  for (const row of causeRows) {
    for (const articleId of row.item.articleIds) {
      articleCounts.set(articleId, (articleCounts.get(articleId) ?? 0) + 1)
    }
  }
  const articleIds = [...articleCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id)
    .slice(0, 2)
  const steps = (clean[0] ?? causeRows[0])?.item.steps ?? []

  const solo = required.filter(
    (skillId) => records.filter((record) => record.skillId === skillId && isHumanSupply(record)).length <= 1,
  )
  const held = chosen ? (heldBy.get(chosen.id) ?? []) : []
  let coverageNote: string | null = null
  if (solo.length > 0) {
    const skillName = (skillById[solo[0]]?.name ?? solo[0]).toLowerCase()
    const ownerId = records.find((record) => record.skillId === solo[0] && isHumanSupply(record))?.personId
    const ownerName = ownerId ? personById[ownerId]?.name : null
    if (ownerName && chosen && ownerName !== chosen.name) {
      coverageNote = `${ownerName} is the only demonstrated owner of ${skillName}. ${chosen.name} has the closest evidence and the time.`
    } else if (ownerName) {
      coverageNote = `${ownerName} is the only demonstrated owner of ${skillName}.`
    } else {
      coverageNote = `Nobody on the desk has demonstrated ${skillName} twice.`
    }
  }
  if (chosen && held.length > 0) {
    const also = `${chosen.name} is already the recommended owner for ${held.join(" and ")}.`
    coverageNote = coverageNote ? `${coverageNote} ${also}` : also
  }

  const customer = customerById[open.customerId]
  const signals = input.telemetry.filter((item) => open.telemetryIds.includes(item.id))
  const article = articleIds.map((id) => articleById[id]).find(Boolean)
  const assignee = chosen
  const reasons: string[] = []

  reasons.push(
    `${plural(causeRows.length, "similar case")} settled as this cause. ${plural(clean.length, "case")} stayed on a clean path.`,
  )
  if (escalatedHours != null) {
    reasons.push(
      `Clean cases took ${hoursLabel(cleanHours)}. Escalated ones ran ${hoursLabel(escalatedHours)}.`,
    )
  } else if (cleanHours) {
    reasons.push(`Median time on the clean path is ${hoursLabel(cleanHours)}.`)
  }
  const closers = new Map<string, number>()
  for (const row of clean) {
    closers.set(row.item.resolvedBy, (closers.get(row.item.resolvedBy) ?? 0) + 1)
  }
  const topCloser = [...closers.entries()].sort((a, b) => b[1] - a[1])[0]
  if (topCloser) {
    const name = personById[topCloser[0]]?.name ?? topCloser[0]
    reasons.push(`${name} closed ${plural(topCloser[1], "of these")} on the clean path.`)
  }
  if (signals[0]) {
    reasons.push(
      signals[0].code
        ? `${signals[0].code} is live: ${signals[0].title}.`
        : signals[0].title,
    )
  }
  if (article) {
    reasons.push(
      article.stale
        ? `${article.id} is the closest article, and it is out of date. ${article.gap ?? ""}`.trim()
        : `${article.id} matches the verification step.`,
    )
  }
  if (assignee) {
    const free = Math.round(hoursFree(assignee))
    const crushed = ranked.find((row) => row.person.id === assignee.id)?.crushed
    if (crushed) {
      reasons.push(`${assignee.name} has ${free}h free, short of a ${hoursLabel(expectedHours)} path.`)
    } else if (pin && pin !== recommendedAssigneeId) {
      reasons.push(`You assigned ${assignee.name} in place of the recommended owner.`)
    } else {
      reasons.push(
        `${assignee.name} has about ${free}h free. The path is about ${hoursLabel(expectedHours)}.`,
      )
    }
  }
  if (customer && (customer.health !== "steady" || open.severity === "S1")) {
    reasons.push(
      `${customer.name} is ${customer.tier.toLowerCase()} and ${customer.health === "at-risk" ? "at risk" : customer.health}. ${open.slaHoursRemaining}h remain on the SLA.`,
    )
  }

  const narrative = writeNarrative({
    open,
    rootCause,
    tier,
    posture,
    clean,
    messy,
    cleanHours,
    escalatedHours,
    assignee,
    recommendedId: recommendedAssigneeId,
    ranked,
    article,
    customer,
    expectedHours,
    coverageNote,
    signals,
  })

  const alternatives = ranked
    .filter((row) => row.person.id !== assigneeId)
    .slice(0, 3)
    .map((row) => ({ personId: row.person.id, note: noteFor(row, tier) }))

  return {
    caseId: open.id,
    rootCause,
    confidence,
    posture,
    tier,
    steps,
    articleIds,
    assigneeId,
    recommendedAssigneeId,
    overridden: Boolean(pin && pin !== recommendedAssigneeId),
    alternatives,
    skills: required,
    narrative,
    reasons,
    similar: similar.map((row) => ({ caseId: row.item.id, score: row.score })),
    expectedHours,
    similarCount: causeRows.length,
    cleanHours,
    escalatedHours,
    unnecessaryRate,
    coverageNote,
    queueGap: queueRank(open.queue) - tierRank(tier),
  }
}

function writeNarrative(args: {
  open: OpenCase
  rootCause: string
  tier: Tier
  posture: Recommendation["posture"]
  clean: Scored[]
  messy: Scored[]
  cleanHours: number
  escalatedHours: number | null
  assignee: Person | undefined
  recommendedId: string
  ranked: ScoreRow[]
  article: Article | undefined
  customer: Customer | undefined
  expectedHours: number
  coverageNote: string | null
  signals: TelemetrySignal[]
}): string {
  const sentences: string[] = []
  const cause = args.rootCause.charAt(0).toLowerCase() + args.rootCause.slice(1)
  sentences.push(
    `${plural(args.clean.length + args.messy.length, "close case")} on ${args.open.product} point to ${cause}.`,
  )
  if (args.messy.length && args.escalatedHours != null) {
    sentences.push(
      `${plural(args.clean.length, "case")} finished near ${hoursLabel(args.cleanHours)} on a clean path. ${plural(args.messy.length, "escalation")} ran about ${hoursLabel(args.escalatedHours)}.`,
    )
  } else {
    sentences.push(
      `The clean path finishes near ${hoursLabel(args.cleanHours)} at ${tierLabel(args.tier)}.`,
    )
  }
  if (args.signals[0]?.code) {
    sentences.push(`${args.signals[0].code} on this case matches that signature.`)
  }
  const owner = args.assignee
  const recommended = args.ranked.find((row) => row.person.id === args.recommendedId)
  const busyExpert = args.ranked.find((row) => row.crushed)
  if (owner && busyExpert && busyExpert.person.id !== owner.id) {
    sentences.push(
      `${busyExpert.person.name} has closed more of these and has ${Math.round(hoursFree(busyExpert.person))}h free, short of ${hoursLabel(args.expectedHours)}. ${owner.name} has the same cause on record and has room.`,
    )
  } else if (owner) {
    sentences.push(
      `${owner.name} is the best execution for this path: ${tierLabel(owner.tier)}, ${owner.team}, about ${Math.round(hoursFree(owner))}h free.`,
    )
  }
  if (args.posture === "escalate") {
    sentences.push(
      `Send it to ${tierLabel(args.tier)} once, with the packet below, so it does not bounce.`,
    )
  } else if (args.tier === "AI" && owner) {
    sentences.push(`${owner.name} can finish this in the thread. A person does not need to enter the case.`)
  } else {
    sentences.push(`Keep the work at ${tierLabel(args.tier)} and run the steps before anyone escalates.`)
  }
  if (args.article?.stale) {
    sentences.push(`${args.article.id} is still the best write-up, and it is behind the cases. ${args.article.gap ?? ""}`.trim())
  } else if (args.article) {
    sentences.push(`Use ${args.article.id} for the verification step.`)
  }
  if (args.coverageNote) sentences.push(args.coverageNote)
  if (args.customer?.health === "at-risk") {
    sentences.push(`${args.customer.name} is already at risk. ${args.customer.note}`)
  }
  if (recommended && owner && recommended.person.id !== owner.id) {
    sentences.push(`The desk had recommended ${recommended.person.name}. This plan follows your assignment.`)
  }
  return sentences.join(" ")
}

export function recommendAll(input: EngineInput): Recommendation[] {
  const ordered = [...input.openCases].sort((a, b) => {
    const severity = severityRank(a.severity) - severityRank(b.severity)
    if (severity !== 0) return severity
    return a.slaHoursRemaining - b.slaHoursRemaining
  })
  const load = new Map(input.people.map((person) => [person.id, person.committedHours]))
  const heldBy = new Map<string, string[]>()
  const results: Recommendation[] = []
  const skillIndex = indexSkills(input.history)
  const records = recordsFromIndex(input, skillIndex)

  for (const open of ordered) {
    const people = input.people.map((person) => ({
      ...person,
      committedHours: load.get(person.id) ?? person.committedHours,
    }))
    const pin = input.pins[open.id]
    const recommendation = recommendOne(
      open,
      { ...input, people },
      heldBy,
      pin,
      skillIndex,
      records,
    )
    results.push(recommendation)
    const ownerId = recommendation.assigneeId
    const owner = people.find((person) => person.id === ownerId)
    if (owner) {
      load.set(ownerId, (load.get(ownerId) ?? owner.committedHours) + recommendation.expectedHours)
      heldBy.set(ownerId, [...(heldBy.get(ownerId) ?? []), open.id])
    }
  }
  return results
}

function inWindow(iso: string, startDays: number, endDays: number): boolean {
  const age = (NOW.getTime() - new Date(iso).getTime()) / 86_400_000
  return age >= startDays && age < endDays
}

function windowMetrics(items: HistoricalCase[]) {
  if (items.length === 0) {
    return { unnecessaryRate: 0, medianHours: 0, hoursLost: 0, closedCount: 0 }
  }
  const unnecessary = items.filter((item) => item.unnecessaryEscalation)
  const cleanMedian = median(
    items.filter((item) => !item.unnecessaryEscalation).map((item) => item.hours),
  )
  const hoursLost = unnecessary.reduce(
    (sum, item) => sum + Math.max(0, item.hours - cleanMedian),
    0,
  )
  return {
    unnecessaryRate: unnecessary.length / items.length,
    medianHours: median(items.map((item) => item.hours)),
    hoursLost,
    closedCount: items.length,
  }
}

export function deskMetrics(history: HistoricalCase[]): DeskMetrics {
  const recent = windowMetrics(history.filter((item) => inWindow(item.resolvedAt, 0, 90)))
  const prior = windowMetrics(history.filter((item) => inWindow(item.resolvedAt, 90, 180)))
  return {
    unnecessaryRate: recent.unnecessaryRate,
    priorUnnecessaryRate: prior.unnecessaryRate,
    medianHours: recent.medianHours,
    priorMedianHours: prior.medianHours,
    hoursLost: recent.hoursLost,
    priorHoursLost: prior.hoursLost,
    closedCount: recent.closedCount,
    priorClosedCount: prior.closedCount,
  }
}

export function weeklySeries(history: HistoricalCase[]): WeekPoint[] {
  const points: WeekPoint[] = []
  const end = new Date(NOW)
  end.setUTCHours(0, 0, 0, 0)
  for (let week = 7; week >= 0; week -= 1) {
    const start = new Date(end.getTime() - (week + 1) * 7 * 86_400_000)
    const stop = new Date(end.getTime() - week * 7 * 86_400_000)
    const items = history.filter((item) => {
      const time = new Date(item.resolvedAt).getTime()
      return time >= start.getTime() && time < stop.getTime()
    })
    const unnecessary = items.filter((item) => item.unnecessaryEscalation).length
    points.push({
      label: new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Calcutta",
        day: "numeric",
        month: "short",
      }).format(stop),
      start: start.toISOString(),
      cases: items.length,
      unnecessaryRate: items.length ? unnecessary / items.length : 0,
      medianHours: median(items.map((item) => item.hours)),
    })
  }
  return points
}

export function coverageGaps(
  records: SkillRecord[],
  recommendations: Recommendation[],
  history: HistoricalCase[],
): CoverageGap[] {
  const skillIds = [...new Set(records.map((record) => record.skillId))]
  const gaps: CoverageGap[] = []
  for (const skillId of skillIds) {
    const related = records.filter((record) => record.skillId === skillId)
    const owners = related.filter(isHumanSupply).map((record) => record.personId)
    const emerging = related
      .filter(
        (record) =>
          record.status !== "rejected" &&
          !owners.includes(record.personId) &&
          personById[record.personId]?.kind === "human",
      )
      .map((record) => record.personId)
    const agentCovered = related.some(
      (record) =>
        personById[record.personId]?.kind === "agent" &&
        (record.status === "demonstrated" || record.status === "approved"),
    )
    const openCaseIds = recommendations
      .filter((item) => item.skills.includes(skillId))
      .map((item) => item.caseId)
    const recentCases = history.filter(
      (item) => item.skills.includes(skillId) && inWindow(item.resolvedAt, 0, 180),
    ).length
    if (owners.length >= 2 || agentCovered || (openCaseIds.length === 0 && recentCases < 3)) {
      continue
    }
    if (owners.length > 1) continue
    const skill = skillById[skillId]
    const ownerNames = owners.map((id) => personById[id]?.name ?? id)
    const note =
      owners.length === 0
        ? `No demonstrated owner for ${skill?.name ?? skillId}.`
        : `${ownerNames[0]} is the only demonstrated owner. ${emerging.length ? "Someone is close enough to train." : "There is no backup on the desk."}`
    gaps.push({
      skillId,
      owners,
      emerging,
      openCaseIds,
      recentCases,
      note,
    })
  }
  return gaps.sort((a, b) => b.openCaseIds.length - a.openCaseIds.length || b.recentCases - a.recentCases)
}

export function buildInsights(
  input: EngineInput,
  recommendations: Recommendation[],
): Insight[] {
  const insights: Insight[] = []
  const groups = new Map<string, HistoricalCase[]>()
  for (const item of input.history) {
    const key = `${item.product}::${item.rootCause}`
    groups.set(key, [...(groups.get(key) ?? []), item])
  }

  for (const [key, items] of groups) {
    const unnecessary = items.filter((item) => item.unnecessaryEscalation)
    const clean = items.filter((item) => !item.unnecessaryEscalation)
    const tier = modeTier(clean.map((item) => item.tier))
    const rate = items.length ? unnecessary.length / items.length : 0
    const agentPath = tier === "AI" && items.length >= 4 && unnecessary.length >= 1
    if (!agentPath && (items.length < 4 || rate < 0.25)) continue
    const [product, cause] = key.split("::")
    const lost =
      unnecessary.reduce((sum, item) => sum + item.hours, 0) -
      unnecessary.length * median(clean.map((item) => item.hours))
    const article = items.flatMap((item) => item.articleIds)[0]
    if (agentPath) {
      insights.push({
        id: `agents:${slug(cause)}`,
        domain: "agents",
        title: `Keep “${cause.charAt(0).toLowerCase()}${cause.slice(1)}” with the agent`,
        summary: `The clean path is an AI agent. Human escalations on this signature add time and teach the queue the wrong habit.`,
        evidence: [
          `${items.length} historical cases, ${unnecessary.length} escalated before the article was used.`,
          unnecessary.map((item) => `${item.id} ran ${hoursLabel(item.hours)}`).join(". "),
          article ? `${article} already documents the steps.` : "A documented path exists.",
        ],
        impact: `About ${hoursLabel(Math.max(lost, 0))} already lost. The next one can stay in the thread.`,
        impactHours: Math.max(lost, 0) + 8,
        confidence: 0.9,
        sequence: [
          "Route the signature to the agent before it reaches a person.",
          "Keep a person on the thread only if the customer is blocked.",
          "Read the outcome back into the skill record for the agent.",
        ],
      })
      continue
    }
    insights.push({
      id: `automation:${slug(product)}:${slug(cause)}`,
      domain: "automation",
      title: `Stop escalating ${product.toLowerCase()} cases with this signature`,
        summary: `${cause}. The clean path is already ${tierLabel(tier)}, and the runbook covers it.`,
      evidence: [
        `${unnecessary.length} of ${items.length} cases escalated anyway.`,
        `Clean median ${hoursLabel(median(clean.map((item) => item.hours)))}. Escalated median ${hoursLabel(median(unnecessary.map((item) => item.hours)))}.`,
        article ? `${article} covers the check that the escalations skipped.` : "The successful cases share one playbook.",
      ],
      impact: `About ${hoursLabel(Math.max(lost, 0))} returned if the next cases stay at ${tierLabel(tier)}.`,
      impactHours: Math.max(lost, 0) + 6,
      confidence: Math.min(0.92, 0.55 + items.length / 12),
      sequence: [
        `Make ${tierLabel(tier)} the default owner for the signature.`,
        "Require the runbook checklist before an engineering transfer.",
        "Review the next five outcomes before widening the rule.",
      ],
    })
  }

  const records = skillRecords(input)
  const gaps = coverageGaps(records, recommendations, input.history)
  for (const gap of gaps) {
    const skill = skillById[gap.skillId]
    if (!skill) continue
    if (gap.owners.length > 0 && gap.emerging.length > 0 && gap.openCaseIds.length === 0) continue
    const owner = gap.owners[0] ? personById[gap.owners[0]] : undefined
    const trainee = gap.emerging[0] ? personById[gap.emerging[0]] : undefined
    insights.push({
      id: `people:${gap.skillId}`,
      domain: "people",
      title: owner
        ? `${skill.name} sits with ${owner.name} alone`
        : `${skill.name} has no demonstrated owner`,
      summary: gap.note,
      evidence: [
        owner
          ? `${owner.name} closed the recent ${skill.name.toLowerCase()} cases.`
          : "No human has two successful cases on this skill.",
        gap.openCaseIds.length
          ? `Open now: ${gap.openCaseIds.join(", ")}.`
          : `${gap.recentCases} cases in the last six months.`,
        trainee
          ? `${trainee.name} has early evidence and can be the second owner.`
          : "Nobody else on the desk has even an early case.",
      ],
      impact: owner
        ? `If ${owner.name} is out, this signature waits. That is a hiring and training decision, not a routing tweak.`
        : "New cases in this signature have nowhere evidenced to go.",
      impactHours: 12 + gap.openCaseIds.length * 8 + (trainee ? 0 : 6),
      confidence: trainee ? 0.74 : 0.88,
      sequence: trainee
        ? [
            `Pair ${trainee.name} with ${owner?.name ?? "the owner"} on the next case.`,
            "Approve the skill only after the second case closes cleanly.",
            "Keep the primary owner on the severe cases until then.",
          ]
        : [
            `Protect ${owner?.name ?? "the owner"}'s time on the open case.`,
            "Open a req or a cross-team training slot this month.",
            "Do not spread the severe cases to people without the evidence.",
          ],
    })
  }

  for (const article of input.articles.filter((item) => item.stale)) {
    const usedBy = recommendations.filter((item) => item.articleIds.includes(article.id))
    const historical = input.history.filter((item) => item.articleIds.includes(article.id))
    if (usedBy.length === 0 && historical.length === 0) continue
    insights.push({
      id: `knowledge:${article.id}`,
      domain: "knowledge",
      title: `Revise ${article.id} before the next ${article.product.toLowerCase()} case`,
      summary: article.gap ?? article.summary,
      evidence: [
        `Updated ${article.updated.slice(0, 10)}. Marked stale from the cases that followed it.`,
        historical.length
          ? `Cited by ${historical
              .slice(-3)
              .map((item) => item.id)
              .join(", ")}.`
          : "No historical citation.",
        usedBy.length
          ? `Recommended on ${usedBy.map((item) => item.caseId).join(", ")} right now.`
          : "Not on an open recommendation.",
      ],
      impact: "Engineers will follow the article they are handed. A wrong step costs the hour the article was meant to save.",
      impactHours: 6 + usedBy.length * 3,
      confidence: 0.8,
      sequence: [
        "Edit the article with the step the last cases actually used.",
        "Ask the demonstrated owner to approve the change.",
        "Leave the old step in the history so the next recommendation can explain the difference.",
      ],
    })
  }

  const customerCauses = new Map<string, { customerId: string; cause: string; ids: string[] }>()
  for (const item of input.history) {
    const key = `${item.customerId}::${item.rootCause}`
    const current = customerCauses.get(key) ?? {
      customerId: item.customerId,
      cause: item.rootCause,
      ids: [],
    }
    current.ids.push(item.id)
    customerCauses.set(key, current)
  }
  for (const recommendation of recommendations) {
    const open = input.openCases.find((item) => item.id === recommendation.caseId)
    if (!open) continue
    const key = `${open.customerId}::${recommendation.rootCause}`
    const current = customerCauses.get(key) ?? {
      customerId: open.customerId,
      cause: recommendation.rootCause,
      ids: [],
    }
    current.ids.push(open.id)
    customerCauses.set(key, current)
  }
  for (const group of customerCauses.values()) {
    if (group.ids.length < 3) continue
    const customer = customerById[group.customerId]
    if (!customer) continue
    insights.push({
      id: `customer:${group.customerId}:${slug(group.cause)}`,
      domain: "customers",
      title: `${customer.name} is repeating the same failure`,
      summary: `${group.cause}. The same account has brought this signature ${group.ids.length} times. The next win is upstream of the queue.`,
      evidence: [
        group.ids.join(", "),
        `${customer.tier} account, ${customer.arr}, CSM ${customer.csm}.`,
        customer.note,
      ],
      impact: "A standing fix removes the next case instead of staffing it. That is cheaper than a faster escalation.",
      impactHours: 8 + group.ids.length * 3,
      confidence: 0.76,
      sequence: [
        `Ask ${customer.csm} for a change window with the customer's operator.`,
        "Take the runbook into their release checklist.",
        "Watch the signature for 30 days before calling it done.",
      ],
    })
  }

  for (const recommendation of recommendations) {
    const open = input.openCases.find((item) => item.id === recommendation.caseId)
    if (!open || recommendation.queueGap < 2) continue
    const owner = personById[recommendation.assigneeId]
    insights.push({
      id: `route:${open.id}`,
      domain: "automation",
      title: `${open.id} is queued above the path that works`,
      summary: `It sits on ${open.queue}. Similar cases finished at ${tierLabel(recommendation.tier)}${owner ? ` with ${owner.name}` : ""}.`,
      evidence: recommendation.reasons.slice(0, 3),
      impact: recommendation.escalatedHours
        ? `Escalating this signature has run about ${hoursLabel(recommendation.escalatedHours)} against ${hoursLabel(recommendation.cleanHours)} on the clean path.`
        : `The clean path is about ${hoursLabel(recommendation.expectedHours)}.`,
      impactHours: Math.max(
        4,
        (recommendation.escalatedHours ?? recommendation.expectedHours) - recommendation.cleanHours,
      ),
      confidence: recommendation.confidence,
      sequence: [
        `Move ${open.id} to ${owner?.name ?? tierLabel(recommendation.tier)} before more troubleshooting starts.`,
        "Attach the evidence packet so the next transfer is harder.",
        "Record the outcome so the queue rule can harden.",
      ],
      caseId: open.id,
    })
  }

  return insights.sort((a, b) => b.impactHours * b.confidence - a.impactHours * a.confidence)
}
