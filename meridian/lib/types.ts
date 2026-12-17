export type Severity = "S1" | "S2" | "S3" | "S4"

export type Tier = "AI" | "L1" | "L2" | "L3" | "Engineering"

export type OutcomeKind = "resolved" | "workaround" | "defect"

export type SkillStatus = "demonstrated" | "inferred" | "approved" | "rejected"

export type InsightDomain =
  | "people"
  | "agents"
  | "knowledge"
  | "automation"
  | "customers"

export type InsightStatus = "open" | "accepted" | "deferred" | "done"

export type Skill = {
  id: string
  name: string
  domain: string
}

export type Person = {
  id: string
  name: string
  kind: "human" | "agent"
  tier: Tier
  team: string
  title: string
  location: string
  capacityHours: number
  committedHours: number
}

export type Customer = {
  id: string
  name: string
  tier: "Strategic" | "Enterprise" | "Commercial"
  arr: string
  csm: string
  region: string
  health: "steady" | "watch" | "at-risk"
  note: string
}

export type Article = {
  id: string
  title: string
  product: string
  skills: string[]
  summary: string
  updated: string
  stale: boolean
  gap: string | null
}

export type TelemetrySignal = {
  id: string
  product: string
  title: string
  detail: string
  severity: "info" | "warn" | "critical"
  at: string
  code: string | null
}

export type HistoricalCase = {
  id: string
  title: string
  product: string
  symptoms: string[]
  errorCodes: string[]
  rootCause: string
  steps: string[]
  articleIds: string[]
  tier: Tier
  escalated: boolean
  unnecessaryEscalation: boolean
  hours: number
  customerId: string
  severity: Severity
  resolvedBy: string
  skills: string[]
  resolvedAt: string
  outcome: OutcomeKind
  note?: string
}

export type OpenCase = {
  id: string
  title: string
  body: string
  product: string
  symptoms: string[]
  errorCodes: string[]
  customerId: string
  severity: Severity
  slaHoursRemaining: number
  openedAt: string
  channel: string
  queue: "L1" | "L2" | "L3" | "Engineering"
  telemetryIds: string[]
  requester: string
  requesterRole: string
}

export type Source = {
  id: string
  name: string
  system: string
  detail: string
  records: string
  lag: string
}

export type CauseKey =
  | "leaf"
  | "cipher"
  | "scim"
  | "skew"
  | "retry"
  | "minimum"
  | "eviction"
  | "audit"
  | "dns"
  | "keys"
  | "etcd"
  | "quota"

export type Alternative = {
  personId: string
  note: string
}

export type Recommendation = {
  caseId: string
  rootCause: string
  confidence: number
  posture: "resolve-in-tier" | "escalate"
  tier: Tier
  steps: string[]
  articleIds: string[]
  assigneeId: string
  recommendedAssigneeId: string
  overridden: boolean
  alternatives: Alternative[]
  skills: string[]
  narrative: string
  reasons: string[]
  similar: { caseId: string; score: number }[]
  expectedHours: number
  similarCount: number
  cleanHours: number
  escalatedHours: number | null
  unnecessaryRate: number
  coverageNote: string | null
  queueGap: number
}

export type SkillRecord = {
  personId: string
  skillId: string
  caseIds: string[]
  lastAt: string
  strength: number
  proficiency: number
  level: "emerging" | "working" | "proficient" | "expert"
  status: SkillStatus
  successRate: number
}

export type CoverageGap = {
  skillId: string
  owners: string[]
  emerging: string[]
  openCaseIds: string[]
  recentCases: number
  note: string
}

export type Insight = {
  id: string
  domain: InsightDomain
  title: string
  summary: string
  evidence: string[]
  impact: string
  impactHours: number
  confidence: number
  sequence: string[]
  caseId?: string
}

export type DeskMetrics = {
  unnecessaryRate: number
  priorUnnecessaryRate: number
  medianHours: number
  priorMedianHours: number
  hoursLost: number
  priorHoursLost: number
  closedCount: number
  priorClosedCount: number
}

export type WeekPoint = {
  label: string
  start: string
  cases: number
  unnecessaryRate: number
  medianHours: number
}

export type OutcomeDraft = {
  result: OutcomeKind
  escalated: boolean
  unnecessary: boolean
  hours: number
  note: string
}
