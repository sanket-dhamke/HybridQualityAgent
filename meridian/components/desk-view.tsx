"use client"

import Link from "next/link"
import { CaseRow, Panel } from "@/components/bits"
import { useJiraAssignees } from "@/components/jira-panel"
import { buttonVariants } from "@/components/ui/button"
import { customerById, personById } from "@/lib/data"
import { formatDay, hoursLabel, NOW, percentLabel } from "@/lib/format"
import { useDesk } from "@/lib/store"

export function DeskView() {
  const desk = useDesk()
  const jiraAssignees = useJiraAssignees()
  const waiting = desk.openCases.filter((item) => !desk.accepted[item.id])
  const inExecution = desk.openCases.length - waiting.length
  const metrics = [
    {
      label: "Open cases",
      value: String(desk.openCases.length),
      hint: `${waiting.length} need a decision · ${inExecution} in execution`,
    },
    {
      label: "Unnecessary escalation",
      value: percentLabel(desk.metrics.unnecessaryRate),
      hint: `Prior 90 days ${percentLabel(desk.metrics.priorUnnecessaryRate)}`,
    },
    {
      label: "Median resolution",
      value: hoursLabel(desk.metrics.medianHours),
      hint: `Prior 90 days ${hoursLabel(desk.metrics.priorMedianHours)}`,
    },
    {
      label: "Hours lost",
      value: hoursLabel(desk.metrics.hoursLost),
      hint: `Escalations that added time · prior ${hoursLabel(desk.metrics.priorHoursLost)}`,
    },
  ]

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-muted-foreground">
            Helios Cloud · Platform desk · {formatDay(NOW.toISOString())}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Desk</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Today&apos;s queue. Open a case, accept who should do it, then record the outcome to close it.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/cases" className={buttonVariants()}>
            Open cases
          </Link>
          <Link href="/guide" className={buttonVariants({ variant: "outline" })}>
            How it works
          </Link>
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <Panel key={metric.label} className="px-4 py-3">
            <p className="text-xs font-medium text-muted-foreground">{metric.label}</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">{metric.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{metric.hint}</p>
          </Panel>
        ))}
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.85fr)]">
        <section>
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">Open cases</h2>
              <p className="text-sm text-muted-foreground">
                Sorted by severity. The path is already recommended.
              </p>
            </div>
            <Link href="/cases" className="shrink-0 text-sm font-medium whitespace-nowrap text-primary hover:underline">
              View all
            </Link>
          </div>
          {desk.openCases.length === 0 ? (
            <Panel className="px-4 py-8 text-sm">
              <p className="font-medium">The open queue is clear.</p>
              <p className="mt-1 text-muted-foreground">
                Every case from this morning has been closed. Reset demo in the sidebar restores the queue.
              </p>
            </Panel>
          ) : (
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
              {desk.recommendations.map((recommendation) => {
                const item = desk.openCases.find((entry) => entry.id === recommendation.caseId)
                if (!item) return null
                return (
                  <CaseRow
                    key={item.id}
                    item={item}
                    recommendation={recommendation}
                    accepted={Boolean(desk.accepted[item.id])}
                    jiraNote={jiraAssignees[item.id]}
                  />
                )
              })}
            </div>
          )}
        </section>

        <div className="space-y-6">
          <section>
            <div className="mb-3 flex items-end justify-between gap-3">
              <h2 className="text-base font-semibold">Do next</h2>
              <Link href="/insights" className="text-sm font-medium text-primary hover:underline">
                All insights
              </Link>
            </div>
            <div className="space-y-2">
              {desk.insights.slice(0, 4).map((insight, index) => (
                <Link
                  key={insight.id}
                  href="/insights"
                  className="block rounded-xl border border-border bg-card px-4 py-3 shadow-sm hover:border-primary/40"
                >
                  <span className="text-[11px] font-medium tracking-wide text-primary uppercase">
                    {String(index + 1).padStart(2, "0")} · {insight.domain}
                  </span>
                  <span className="mt-1 block text-sm font-medium leading-5">{insight.title}</span>
                  <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                    {insight.impact}
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {desk.learned.length > 0 ? (
            <section>
              <div className="mb-3 flex items-end justify-between gap-3">
                <h2 className="text-base font-semibold">Closed this session</h2>
                <Link href="/cases#closed" className="text-sm font-medium text-primary hover:underline">
                  Closed list
                </Link>
              </div>
              <div className="space-y-2">
                {desk.learned.map((item) => {
                  const owner = personById[item.resolvedBy]
                  const customer = customerById[item.customerId]
                  return (
                    <Link
                      key={item.id}
                      href={`/cases/${item.id}`}
                      className="block rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-sm"
                    >
                      <span className="font-mono text-[11px] text-emerald-900">{item.id}</span>
                      <span className="mt-1 block font-medium">{item.title}</span>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {customer?.name} · {owner?.name} · {hoursLabel(item.hours)}
                      </span>
                    </Link>
                  )
                })}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  )
}
