"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useState } from "react"
import { ArrowLeft } from "lucide-react"
import { Initials, Kicker, Panel, SeverityBadge, SkillName } from "@/components/bits"
import { JiraCase } from "@/components/jira-panel"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  articleById,
  customerById,
  personById,
  telemetry as telemetryCatalog,
} from "@/lib/data"
import {
  formatClock,
  formatDay,
  hoursLabel,
  percentLabel,
  tierLabel,
} from "@/lib/format"
import { useDesk } from "@/lib/store"
import type {
  HistoricalCase,
  OpenCase,
  OutcomeDraft,
  OutcomeKind,
  Person,
  Recommendation,
} from "@/lib/types"
import { cn } from "@/lib/utils"

export function CaseView() {
  const params = useParams<{ id: string }>()
  const id = params.id
  const desk = useDesk()
  const open = desk.openCases.find((item) => item.id === id)
  const recommendation = desk.recommendations.find((item) => item.caseId === id)
  const past = desk.history.find((item) => item.id === id)

  if (open && recommendation) {
    return (
      <OpenBrief
        item={open}
        recommendation={recommendation}
        accepted={Boolean(desk.accepted[id])}
      />
    )
  }
  if (past) return <ClosedBrief item={past} />
  return <MissingCase id={id} />
}

function MissingCase({ id }: { id: string }) {
  return (
    <div className="max-w-lg">
      <Kicker>Case intelligence</Kicker>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">This case is not on the desk</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        {id} does not match an open ticket or a closed case in the Helios demo. The morning
        queue has eight cases, plus the history those recommendations are built from.
      </p>
      <Link href="/cases" className={buttonVariants({ className: "mt-5" })}>
        Back to cases
      </Link>
    </div>
  )
}

function OpenBrief({
  item,
  recommendation,
  accepted,
}: {
  item: OpenCase
  recommendation: Recommendation
  accepted: boolean
}) {
  const desk = useDesk()
  const customer = customerById[item.customerId]
  const owner = personById[recommendation.assigneeId]
  const signals = telemetryCatalog.filter((signal) => item.telemetryIds.includes(signal.id))
  const articles = recommendation.articleIds
    .map((articleId) => articleById[articleId])
    .filter((article) => article != null)
  const [ownerOpen, setOwnerOpen] = useState(false)
  const [outcomeOpen, setOutcomeOpen] = useState(false)

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/cases"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Cases
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Kicker>Case intelligence</Kicker>
          <span className="font-mono text-[11px] text-muted-foreground">{item.id}</span>
          <SeverityBadge severity={item.severity} />
          <span
            className={cn(
              "font-mono text-[11px]",
              item.slaHoursRemaining <= 4 ? "text-destructive" : "text-muted-foreground",
            )}
          >
            {item.slaHoursRemaining}h on the SLA
          </span>
          {accepted ? (
            <span className="rounded-full bg-emerald-700/10 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
              In execution
            </span>
          ) : (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
              Decision still open
            </span>
          )}
        </div>
        <h1 className="mt-2 max-w-3xl text-2xl font-semibold tracking-tight text-balance">
          {item.title}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {customer?.name} · {item.channel} · {item.requester}, {item.requesterRole} · opened{" "}
          {formatClock(item.openedAt)}
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="order-2 space-y-4 lg:order-1">
          <Panel className="space-y-3 px-4 py-4">
            <h2 className="text-sm font-medium">The request</h2>
            <p className="text-sm leading-6">{item.body}</p>
            <p className="text-xs text-muted-foreground">
              Queue {item.queue}
              {item.errorCodes.length ? ` · ${item.errorCodes.join(", ")}` : ""}
            </p>
          </Panel>
          <JiraCase caseId={item.id} />

          {customer ? (
            <Panel className="space-y-3 px-4 py-4">
              <h2 className="text-sm font-medium">Account</h2>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Customer</dt>
                  <dd>{customer.name}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Tier</dt>
                  <dd>
                    {customer.tier} · {customer.arr}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Health</dt>
                  <dd className="capitalize">{customer.health}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">CSM</dt>
                  <dd>{customer.csm}</dd>
                </div>
              </dl>
              <p className="text-sm leading-6 text-muted-foreground">{customer.note}</p>
            </Panel>
          ) : null}

          {signals.map((signal) => (
            <Panel key={signal.id} className="space-y-2 px-4 py-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-medium">Telemetry</h2>
                <span
                  className={cn(
                    "font-mono text-[10px] tracking-wide uppercase",
                    signal.severity === "critical" ? "text-destructive" : "text-primary",
                  )}
                >
                  {signal.severity}
                </span>
              </div>
              <p className="text-sm font-medium">{signal.title}</p>
              <p className="text-sm leading-6 text-muted-foreground">{signal.detail}</p>
              <p className="font-mono text-[11px] text-muted-foreground">
                {signal.code ?? signal.product} · {formatClock(signal.at)}
              </p>
            </Panel>
          ))}
        </div>

        <Panel className="order-1 overflow-hidden lg:order-2">
          <div className="h-1 bg-primary" />
          <div className="space-y-5 px-4 py-4 sm:px-5">
            <div>
              <p className="font-mono text-[10px] tracking-[0.16em] text-primary uppercase">
                Recommended path
              </p>
              <h2 className="mt-2 text-xl font-semibold leading-snug tracking-tight">
                {recommendation.rootCause}
              </h2>
              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                  <span>Confidence</span>
                  <span className="font-mono">{percentLabel(recommendation.confidence)}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${Math.round(recommendation.confidence * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {owner ? (
              <div className="flex items-start gap-3 rounded-lg bg-secondary/70 px-3 py-3">
                <Initials name={owner.name} kind={owner.kind} />
                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    {owner.name}
                    <span className="font-normal text-muted-foreground">
                      {" "}
                      · {tierLabel(owner.tier)} {owner.team}
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {owner.title} · {owner.location} · path about {hoursLabel(recommendation.expectedHours)}
                  </p>
                  <p className="mt-1 text-sm">
                    {recommendation.posture === "escalate"
                      ? `Send this to ${tierLabel(recommendation.tier)} once, with the packet.`
                      : `Keep this at ${tierLabel(recommendation.tier)} and run the steps.`}
                    {recommendation.overridden ? " You chose this owner." : ""}
                  </p>
                </div>
              </div>
            ) : null}

            {recommendation.queueGap >= 2 ? (
              <p className="rounded-lg bg-primary/10 px-3 py-2 text-sm leading-6 text-primary">
                The ticket is sitting on the {item.queue} queue. Similar cases finished at{" "}
                {tierLabel(recommendation.tier)}.
              </p>
            ) : null}
            {recommendation.tier === "AI" ? (
              <p className="rounded-lg bg-emerald-700/10 px-3 py-2 text-sm leading-6 text-emerald-900">
                This signature closes in the thread. A person does not need to enter the case.
              </p>
            ) : null}
            {recommendation.coverageNote ? (
              <p className="rounded-lg bg-secondary px-3 py-2 text-sm leading-6">
                {recommendation.coverageNote}
              </p>
            ) : null}

            <div>
              <h3 className="text-sm font-medium">Steps before anyone else is pulled in</h3>
              <ol className="mt-2 space-y-2">
                {recommendation.steps.map((step, index) => (
                  <li key={step} className="flex gap-3 text-sm leading-6">
                    <span className="mt-0.5 font-mono text-[11px] text-primary">{index + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {articles.length > 0 ? (
              <div className="space-y-2">
                {articles.map((article) => (
                  <div key={article.id} className="rounded-lg ring-1 ring-foreground/10 px-3 py-2">
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {article.id}
                      {article.stale ? " · revise before you follow it" : ""}
                    </p>
                    <p className="text-sm font-medium">{article.title}</p>
                    <p className="text-xs leading-5 text-muted-foreground">
                      {article.stale ? article.gap : article.summary}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}

            <div>
              <h3 className="text-sm font-medium">Why this path</h3>
              <p className="mt-2 text-sm leading-6">{recommendation.narrative}</p>
              <ul className="mt-3 space-y-1.5">
                {recommendation.reasons.map((reason) => (
                  <li key={reason} className="flex gap-2 text-sm leading-5">
                    <span className="mt-2 size-1 shrink-0 rounded-full bg-primary" />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>

            <dl className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-secondary/80 px-2 py-2">
                <dt className="text-[10px] tracking-wide text-muted-foreground uppercase">Expected</dt>
                <dd className="text-lg font-semibold tabular-nums">{hoursLabel(recommendation.expectedHours)}</dd>
              </div>
              <div className="rounded-lg bg-secondary/80 px-2 py-2">
                <dt className="text-[10px] tracking-wide text-muted-foreground uppercase">Clean path</dt>
                <dd className="text-lg font-semibold tabular-nums">{hoursLabel(recommendation.cleanHours)}</dd>
              </div>
              <div className="rounded-lg bg-secondary/80 px-2 py-2">
                <dt className="text-[10px] tracking-wide text-muted-foreground uppercase">If escalated</dt>
                <dd className="text-lg font-semibold tabular-nums">
                  {recommendation.escalatedHours != null
                    ? hoursLabel(recommendation.escalatedHours)
                    : "—"}
                </dd>
              </div>
            </dl>

            <p className="text-sm leading-6 text-muted-foreground">
              Accept path keeps this case on the Open list. Record outcome closes it and moves it
              to Closed.
            </p>
            <div className="flex flex-wrap gap-2">
              {accepted ? (
                <p className="w-full text-sm text-emerald-800">
                  Path accepted. {owner?.name} owns the execution. Record the outcome when it closes.
                </p>
              ) : (
                <Button onClick={() => desk.accept(item.id, recommendation.assigneeId)}>
                  Accept path
                </Button>
              )}
              <Button variant="outline" onClick={() => setOwnerOpen(true)}>
                Choose another owner
              </Button>
              <Button variant="secondary" onClick={() => setOutcomeOpen(true)}>
                Record outcome
              </Button>
            </div>

            {recommendation.alternatives.length > 0 ? (
              <div>
                <h3 className="text-sm font-medium">Also considered</h3>
                <ul className="mt-2 space-y-2">
                  {recommendation.alternatives.map((alternative) => {
                    const person = personById[alternative.personId]
                    if (!person) return null
                    return (
                      <li key={person.id} className="flex items-start justify-between gap-3 text-sm">
                        <span>
                          <span className="font-medium">{person.name}</span>
                          <span className="text-muted-foreground">
                            {" "}
                            · {tierLabel(person.tier)} · {alternative.note}
                          </span>
                        </span>
                        <Button
                          size="xs"
                          variant="ghost"
                          onClick={() => desk.assign(item.id, person.id)}
                        >
                          Assign
                        </Button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ) : null}

            <div>
              <h3 className="text-sm font-medium">Similar cases</h3>
              <div className="mt-2 overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead className="text-[11px] tracking-wide text-muted-foreground uppercase">
                    <tr>
                      <th className="py-1 pr-3 font-medium">Case</th>
                      <th className="py-1 pr-3 font-medium">Closed by</th>
                      <th className="py-1 pr-3 font-medium">Time</th>
                      <th className="py-1 font-medium">Match</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recommendation.similar.map((row) => {
                      const past = desk.history.find((entry) => entry.id === row.caseId)
                      const closer = past ? personById[past.resolvedBy] : undefined
                      return (
                        <tr key={row.caseId} className="border-t border-foreground/8">
                          <td className="py-2 pr-3">
                            <Link href={`/cases/${row.caseId}`} className="font-medium hover:text-primary">
                              {row.caseId}
                            </Link>
                            <span className="block text-xs text-muted-foreground">
                              {past?.title}
                              {past?.unnecessaryEscalation ? " · escalation added time" : ""}
                            </span>
                          </td>
                          <td className="py-2 pr-3 text-xs">
                            {closer?.name}
                            <span className="block text-muted-foreground">
                              {past ? tierLabel(past.tier) : ""}
                            </span>
                          </td>
                          <td className="py-2 pr-3 font-mono text-xs">
                            {past ? hoursLabel(past.hours) : "—"}
                          </td>
                          <td className="py-2 font-mono text-xs">{percentLabel(row.score)}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <p className="text-xs text-muted-foreground">
              Skills on this path:{" "}
              {recommendation.skills.map((skillId, index) => (
                <span key={skillId}>
                  {index > 0 ? ", " : ""}
                  <SkillName id={skillId} />
                </span>
              ))}
            </p>
          </div>
        </Panel>
      </div>

      <OwnerDialog
        open={ownerOpen}
        onOpenChange={setOwnerOpen}
        recommendation={recommendation}
        onPick={(personId) => {
          desk.assign(item.id, personId)
          setOwnerOpen(false)
        }}
      />
      <OutcomeDialog
        open={outcomeOpen}
        onOpenChange={setOutcomeOpen}
        item={item}
        recommendation={recommendation}
        onSave={(entry) => {
          desk.record(entry)
          setOutcomeOpen(false)
        }}
      />
    </div>
  )
}

function OwnerDialog({
  open,
  onOpenChange,
  recommendation,
  onPick,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  recommendation: Recommendation
  onPick: (personId: string) => void
}) {
  const highlighted = new Set([
    recommendation.assigneeId,
    ...recommendation.alternatives.map((item) => item.personId),
  ])
  const ordered = [
    ...[...highlighted].map((id) => personById[id]).filter((person): person is Person => Boolean(person)),
    ...Object.values(personById).filter((person) => !highlighted.has(person.id)),
  ]
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Choose the owner</DialogTitle>
          <DialogDescription>
            The path stays the same. Meridian will explain the assignment against the recommended owner.
          </DialogDescription>
        </DialogHeader>
        <div className="max-h-80 space-y-1 overflow-y-auto pr-1">
          {ordered.map((person) => {
            const note = recommendation.alternatives.find((item) => item.personId === person.id)?.note
            const current = person.id === recommendation.assigneeId
            return (
              <button
                key={person.id}
                type="button"
                onClick={() => onPick(person.id)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-lg px-2 py-2 text-left hover:bg-muted",
                  current && "bg-primary/8",
                )}
              >
                <Initials name={person.name} kind={person.kind} />
                <span>
                  <span className="block text-sm font-medium">
                    {person.name}
                    {current ? " · current" : ""}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {tierLabel(person.tier)} · {person.team}
                    {note ? ` · ${note}` : ""}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </DialogContent>
    </Dialog>
  )
}

function OutcomeDialog({
  open,
  onOpenChange,
  item,
  recommendation,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  item: OpenCase
  recommendation: Recommendation
  onSave: (entry: HistoricalCase) => void
}) {
  const [draft, setDraft] = useState<OutcomeDraft>({
    result: "resolved",
    escalated: recommendation.posture === "escalate",
    unnecessary: false,
    hours: recommendation.expectedHours,
    note: "",
  })
  const [error, setError] = useState<string | null>(null)

  function save() {
    if (!Number.isFinite(draft.hours) || draft.hours <= 0 || draft.hours > 72) {
      setError("Enter the hours spent, between 0.1 and 72.")
      return
    }
    const owner = personById[recommendation.assigneeId]
    onSave({
      id: item.id,
      title: item.title,
      product: item.product,
      symptoms: item.symptoms,
      errorCodes: item.errorCodes,
      rootCause: recommendation.rootCause,
      steps: recommendation.steps,
      articleIds: recommendation.articleIds,
      tier: owner?.tier ?? recommendation.tier,
      escalated: draft.escalated,
      unnecessaryEscalation: draft.escalated && draft.unnecessary,
      hours: draft.hours,
      customerId: item.customerId,
      severity: item.severity,
      resolvedBy: recommendation.assigneeId,
      skills: recommendation.skills,
      resolvedAt: new Date().toISOString(),
      outcome: draft.result,
      note: draft.note.trim() || undefined,
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setDraft({
            result: "resolved",
            escalated: recommendation.posture === "escalate",
            unnecessary: false,
            hours: recommendation.expectedHours,
            note: "",
          })
          setError(null)
        }
        onOpenChange(next)
      }}
    >
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Record the outcome</DialogTitle>
          <DialogDescription>
            Closing moves this case from Open to Closed. The next similar case can use what you
            record.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault()
            save()
          }}
        >
          <fieldset>
            <legend className="text-sm font-medium">What happened</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {(["resolved", "workaround", "defect"] as OutcomeKind[]).map((result) => (
                <Button
                  key={result}
                  type="button"
                  size="sm"
                  variant={draft.result === result ? "default" : "outline"}
                  aria-pressed={draft.result === result}
                  onClick={() => setDraft({ ...draft, result })}
                >
                  {result}
                </Button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="text-sm font-medium">Escalation</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant={draft.escalated ? "outline" : "default"}
                aria-pressed={!draft.escalated}
                onClick={() => setDraft({ ...draft, escalated: false, unnecessary: false })}
              >
                Stayed on the path
              </Button>
              <Button
                type="button"
                size="sm"
                variant={draft.escalated ? "default" : "outline"}
                aria-pressed={draft.escalated}
                onClick={() => setDraft({ ...draft, escalated: true })}
              >
                Escalated
              </Button>
            </div>
            {draft.escalated ? (
              <div className="mt-2 flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={draft.unnecessary ? "outline" : "secondary"}
                  aria-pressed={!draft.unnecessary}
                  onClick={() => setDraft({ ...draft, unnecessary: false })}
                >
                  The escalation was warranted
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={draft.unnecessary ? "destructive" : "outline"}
                  aria-pressed={draft.unnecessary}
                  onClick={() => setDraft({ ...draft, unnecessary: true })}
                >
                  It added time
                </Button>
              </div>
            ) : null}
          </fieldset>
          <label className="block text-sm font-medium">
            Hours
            <Input
              className="mt-1"
              type="number"
              min={0.1}
              max={72}
              step={0.1}
              value={draft.hours}
              onChange={(event) =>
                setDraft({ ...draft, hours: Number(event.target.value) })
              }
            />
          </label>
          <label className="block text-sm font-medium">
            Note for the next recommendation
            <Textarea
              className="mt-1"
              value={draft.note}
              onChange={(event) => setDraft({ ...draft, note: event.target.value })}
              placeholder="What the next engineer should know"
            />
          </label>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <DialogFooter>
            <Button type="submit">Close this case</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function ClosedBrief({ item }: { item: HistoricalCase }) {
  const desk = useDesk()
  const owner = personById[item.resolvedBy]
  const customer = customerById[item.customerId]
  const learned = desk.learned.some((entry) => entry.id === item.id)
  const citing = desk.recommendations.filter((recommendation) =>
    recommendation.similar.some((row) => row.caseId === item.id),
  )
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/cases#closed"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Closed cases
        </Link>
        <div className="mt-3">
          <Kicker>{learned ? "Closed this session" : "Closed"}</Kicker>
          <h1 className="mt-2 max-w-3xl text-2xl font-semibold tracking-tight">
            {item.title}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {item.id} · {customer?.name} · closed {formatDay(item.resolvedAt)} by {owner?.name}
            {learned ? " · now in the Closed list" : ""}
          </p>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel className="space-y-3 px-4 py-4">
          <h2 className="text-sm font-medium">What the case taught</h2>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Cause</dt>
              <dd>{item.rootCause}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Outcome</dt>
              <dd className="capitalize">{item.outcome}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Time</dt>
              <dd>{hoursLabel(item.hours)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Tier</dt>
              <dd>
                {tierLabel(item.tier)}
                {item.unnecessaryEscalation
                  ? " · escalation added time"
                  : item.escalated
                    ? " · escalation was warranted"
                    : " · stayed on the path"}
              </dd>
            </div>
          </dl>
          {item.note ? <p className="text-sm leading-6">{item.note}</p> : null}
          <ol className="space-y-1.5">
            {item.steps.map((step, index) => (
              <li key={step} className="flex gap-2 text-sm leading-6">
                <span className="font-mono text-[11px] text-primary">{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </Panel>
        <Panel className="space-y-3 px-4 py-4">
          <h2 className="text-sm font-medium">Open cases using this evidence</h2>
          {citing.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No open case is close enough to cite {item.id} right now.
            </p>
          ) : (
            <ul className="space-y-2">
              {citing.map((recommendation) => (
                <li key={recommendation.caseId}>
                  <Link href={`/cases/${recommendation.caseId}`} className="text-sm font-medium hover:text-primary">
                    {recommendation.caseId}
                  </Link>
                  <p className="text-xs text-muted-foreground">{recommendation.rootCause}</p>
                </li>
              ))}
            </ul>
          )}
          <p className="text-xs text-muted-foreground">
            Skills: {item.skills.map((skillId) => skillId).join(", ")}
          </p>
        </Panel>
      </div>
    </div>
  )
}
