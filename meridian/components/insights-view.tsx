"use client"

import Link from "next/link"
import { useState } from "react"
import { Panel } from "@/components/bits"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { hoursLabel, percentLabel } from "@/lib/format"
import { useDesk, type DeskInsight } from "@/lib/store"
import type { InsightStatus, WeekPoint } from "@/lib/types"

const filters = ["open", "all", "people", "agents", "knowledge", "automation", "customers"] as const
type Filter = (typeof filters)[number]

const labels: Record<Filter, string> = {
  open: "Open",
  all: "All",
  people: "People",
  agents: "Agents",
  knowledge: "Knowledge",
  automation: "Automation",
  customers: "Customers",
}

export function InsightsView() {
  const desk = useDesk()
  const [filter, setFilter] = useState<Filter>("open")
  const visible = desk.insights.filter((insight) => {
    if (filter === "all") return true
    if (filter === "open") return insight.status === "open"
    return insight.domain === filter
  })

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-medium text-muted-foreground">Management insights</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Insights</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          What the team should change next. Accept, defer, or mark a card done. A ticket is closed from its case page.
        </p>
      </header>

      <Panel className="px-4 py-4">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-sm font-medium">Eight weeks of execution</h2>
            <p className="text-xs text-muted-foreground">
              Blue is the share of cases whose escalation added time. Green is the median hours.
            </p>
          </div>
          <p className="font-mono text-xs text-muted-foreground">
            Latest unnecessary {percentLabel(desk.metrics.unnecessaryRate)} · median{" "}
            {hoursLabel(desk.metrics.medianHours)}
          </p>
        </div>
        <Trend weeks={desk.weeks} />
      </Panel>

      <Tabs value={filter} onValueChange={(value) => setFilter(value as Filter)}>
        <TabsList className="h-auto! w-full flex-wrap justify-start">
          {filters.map((item) => (
            <TabsTrigger key={item} value={item}>
              {labels[item]}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {visible.length === 0 ? (
        <Panel className="px-4 py-8 text-sm">
          <p className="font-medium">Nothing in this set.</p>
          <p className="mt-1 text-muted-foreground">
            {filter === "open"
              ? "Every current recommendation has a decision. Reopen one from All, or reset the demo."
              : "This domain has no recommendation on the current evidence."}
          </p>
          <Button className="mt-4" variant="outline" onClick={() => setFilter("all")}>
            Show all guidance
          </Button>
        </Panel>
      ) : (
        <div className="space-y-3">
          {visible.map((insight, index) => (
            <InsightCard key={insight.id} insight={insight} rank={index + 1} />
          ))}
        </div>
      )}
    </div>
  )
}

function InsightCard({ insight, rank }: { insight: DeskInsight; rank: number }) {
  const desk = useDesk()
  return (
    <Panel className="px-4 py-4 sm:px-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[11px] text-muted-foreground">{String(rank).padStart(2, "0")}</span>
        <span className="font-mono text-[10px] tracking-[0.14em] text-primary uppercase">
          {insight.domain}
        </span>
        <StatusChip status={insight.status} />
        <span className="ml-auto font-mono text-[11px] text-muted-foreground">
          {percentLabel(insight.confidence)} · {hoursLabel(insight.impactHours)}
        </span>
      </div>
      <h2 className="mt-2 text-lg font-semibold tracking-tight">{insight.title}</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6">{insight.summary}</p>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{insight.impact}</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div>
          <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Evidence</h3>
          <ul className="mt-2 space-y-1.5">
            {insight.evidence.map((item) => (
              <li key={item} className="text-sm leading-5">
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Sequence</h3>
          <ol className="mt-2 space-y-1.5">
            {insight.sequence.map((step, index) => (
              <li key={step} className="flex gap-2 text-sm leading-5">
                <span className="font-mono text-[11px] text-primary">{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {insight.caseId ? (
          <Link
            href={`/cases/${insight.caseId}`}
            className="inline-flex h-7 items-center rounded-lg border border-border px-2.5 text-[0.8rem] hover:bg-muted"
          >
            Open {insight.caseId}
          </Link>
        ) : null}
        {insight.status !== "accepted" ? (
          <Button size="sm" onClick={() => desk.setInsight(insight.id, "accepted")}>
            Accept
          </Button>
        ) : null}
        {insight.status !== "deferred" ? (
          <Button size="sm" variant="outline" onClick={() => desk.setInsight(insight.id, "deferred")}>
            Defer
          </Button>
        ) : null}
        {insight.status !== "done" ? (
          <Button size="sm" variant="secondary" onClick={() => desk.setInsight(insight.id, "done")}>
            Mark done
          </Button>
        ) : null}
        {insight.status !== "open" ? (
          <Button size="sm" variant="ghost" onClick={() => desk.setInsight(insight.id, "open")}>
            Reopen
          </Button>
        ) : null}
      </div>
    </Panel>
  )
}

function StatusChip({ status }: { status: InsightStatus }) {
  if (status === "open") return null
  return (
    <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] capitalize text-secondary-foreground">
      {status}
    </span>
  )
}

function Trend({ weeks }: { weeks: WeekPoint[] }) {
  const width = 640
  const height = 168
  const pad = 18
  const maxHours = Math.max(1, ...weeks.map((week) => week.medianHours))
  const x = (index: number) =>
    pad + (index * (width - pad * 2)) / Math.max(1, weeks.length - 1)
  const yRate = (rate: number) => height - pad - rate * (height - pad * 2)
  const yHours = (hours: number) => height - pad - (hours / maxHours) * (height - pad * 2)

  function segments(pick: (week: WeekPoint) => number | null, mapY: (value: number) => number) {
    const parts: string[] = []
    let current: string[] = []
    weeks.forEach((week, index) => {
      const value = pick(week)
      if (value == null) {
        if (current.length) parts.push(current.join(" "))
        current = []
        return
      }
      current.push(`${x(index)},${mapY(value)}`)
    })
    if (current.length) parts.push(current.join(" "))
    return parts
  }

  const rates = segments((week) => (week.cases ? week.unnecessaryRate : null), yRate)
  const hours = segments((week) => (week.cases ? week.medianHours : null), yHours)

  return (
    <div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-40 w-full"
        role="img"
        aria-label="Unnecessary escalation rate and median resolution hours for the last eight weeks"
      >
        {[0.25, 0.5, 0.75].map((tick) => (
          <line
            key={tick}
            x1={pad}
            x2={width - pad}
            y1={yRate(tick)}
            y2={yRate(tick)}
            className="stroke-foreground/10"
          />
        ))}
        {rates.map((points) => (
          <polyline
            key={`rate-${points}`}
            points={points}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className="text-primary"
          />
        ))}
        {hours.map((points) => (
          <polyline
            key={`hours-${points}`}
            points={points}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className="text-emerald-700"
          />
        ))}
        {weeks.map((week, index) => (
          <text
            key={week.label}
            x={x(index)}
            y={height - 2}
            textAnchor="middle"
            className="fill-muted-foreground text-[10px]"
          >
            {week.label}
          </text>
        ))}
      </svg>
      <table className="sr-only">
        <caption>Weekly unnecessary escalation rate and median hours</caption>
        <thead>
          <tr>
            <th>Week ending</th>
            <th>Cases</th>
            <th>Unnecessary escalation</th>
            <th>Median hours</th>
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week.start}>
              <td>{week.label}</td>
              <td>{week.cases}</td>
              <td>{percentLabel(week.unnecessaryRate)}</td>
              <td>{hoursLabel(week.medianHours)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
