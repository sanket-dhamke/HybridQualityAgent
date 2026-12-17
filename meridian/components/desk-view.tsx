"use client"

import Link from "next/link"
import { CaseRow, Panel } from "@/components/bits"
import { useJiraAssignees, useJiraQueue } from "@/components/jira-panel"
import { buttonVariants } from "@/components/ui/button"
import { customerById, personById } from "@/lib/data"
import { formatDay, hoursLabel, NOW, percentLabel } from "@/lib/format"
import { useDesk } from "@/lib/store"

export function DeskView() {
  const desk = useDesk()
  const jiraAssignees = useJiraAssignees()
  const jira = useJiraQueue()
  const waiting = desk.openCases.filter((item) => !desk.accepted[item.id])
  const inExecution = desk.openCases.length - waiting.length
  const liveOpen = jira.connected ? jira.open : []
  const metrics = [
    {
      label: jira.connected ? "Open in Jira" : "Open cases",
      value: jira.connected ? String(liveOpen.length) : String(desk.openCases.length),
      hint: jira.connected
        ? `${jira.projectKey} · ${jira.closed.length} closed`
        : `${waiting.length} need a decision · ${inExecution} in execution`,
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
    <div className="space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
            Helios Cloud · {formatDay(NOW.toISOString())}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Operations desk</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Live Jira work on the left. Recommended paths for the sample Helios queue stay below
            until you accept or close a case.
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span
            className={
              jira.connected
                ? "rounded-full bg-emerald-700/12 px-3 py-1 text-[11px] font-medium text-emerald-800"
                : "rounded-full bg-muted px-3 py-1 text-[11px] font-medium text-muted-foreground"
            }
          >
            {jira.loading
              ? "Checking Jira…"
              : jira.connected
                ? `Live Jira · ${jira.projectKey}`
                : "Sample queue"}
          </span>
          <Link href="/cases" className={buttonVariants()}>
            All cases
          </Link>
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <Panel key={metric.label} className="px-4 py-4">
            <p className="text-[11px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
              {metric.label}
            </p>
            <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{metric.value}</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">{metric.hint}</p>
          </Panel>
        ))}
      </section>

      <section>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Live open tickets</h2>
            <p className="text-sm text-muted-foreground">
              {jira.connected
                ? `Open issues in ${jira.projectKey}, refreshed about every 15 seconds.`
                : "Connect Jira on Signals to list real open tickets here."}
            </p>
          </div>
          {jira.connected ? (
            <a
              href={`${jira.site}/jira/software/projects/${jira.projectKey}/boards`}
              className="text-sm font-medium text-primary hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              Open in Jira
            </a>
          ) : (
            <Link href="/signals" className="text-sm font-medium text-primary hover:underline">
              Connect Jira
            </Link>
          )}
        </div>
        {jira.loading ? (
          <Panel className="px-4 py-8 text-sm text-muted-foreground">Checking Jira…</Panel>
        ) : jira.connected && liveOpen.length === 0 ? (
          <Panel className="px-5 py-6">
            <p className="text-sm font-medium">No open tickets in this project.</p>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Create issues in Jira, or use Create the Helios tickets on Signals. Closed work is
              listed there too.
            </p>
          </Panel>
        ) : jira.connected ? (
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            <div className="hidden grid-cols-[7rem_minmax(0,1fr)_8rem_9rem] gap-3 border-b border-border bg-muted/40 px-4 py-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase sm:grid">
              <span>Key</span>
              <span>Summary</span>
              <span>Status</span>
              <span>Assignee</span>
            </div>
            {liveOpen.map((issue) => (
              <a
                key={issue.key}
                href={issue.url}
                target="_blank"
                rel="noreferrer"
                className="grid gap-1 border-b border-border px-4 py-3 last:border-b-0 hover:bg-muted/60 sm:grid-cols-[7rem_minmax(0,1fr)_8rem_9rem] sm:items-center sm:gap-3"
              >
                <span className="font-mono text-[12px] font-medium text-primary">{issue.key}</span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{issue.summary}</span>
                  {issue.caseId !== issue.key ? (
                    <span className="block font-mono text-[11px] text-muted-foreground">{issue.caseId}</span>
                  ) : null}
                </span>
                <span className="text-xs text-muted-foreground">{issue.status}</span>
                <span className="text-xs text-muted-foreground">{issue.assignee ?? "Unassigned"}</span>
              </a>
            ))}
          </div>
        ) : (
          <Panel className="px-5 py-5">
            <p className="text-sm font-medium">Live Jira is not connected on this app.</p>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
              The published desk reads Jira from app secrets. Until those values are set, this
              board stays empty and the Helios sample queue below is what you can click through.
            </p>
          </Panel>
        )}
      </section>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.85fr)]">
        <section>
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Sample Helios queue</h2>
              <p className="text-sm text-muted-foreground">
                Demo cases with recommended owners. Not live Jira.
              </p>
            </div>
            <Link href="/cases" className="shrink-0 text-sm font-medium whitespace-nowrap text-primary hover:underline">
              View all
            </Link>
          </div>
          {desk.openCases.length === 0 ? (
            <Panel className="px-4 py-8 text-sm">
              <p className="font-medium">The sample queue is clear.</p>
              <p className="mt-1 text-muted-foreground">
                Reset demo in the sidebar restores this morning’s Helios cases.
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
              <h2 className="text-lg font-semibold tracking-tight">Do next</h2>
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
                <h2 className="text-lg font-semibold tracking-tight">Closed this session</h2>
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
