"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { CaseRow, Panel, SeverityBadge } from "@/components/bits"
import { useJiraAssignees } from "@/components/jira-panel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { customerById, personById } from "@/lib/data"
import { formatDay, hoursLabel } from "@/lib/format"
import { useDesk } from "@/lib/store"
import type { HistoricalCase, Severity } from "@/lib/types"
import { cn } from "@/lib/utils"

const severities: Array<Severity | "All"> = ["All", "S1", "S2", "S3", "S4"]

export function CasesView() {
  const desk = useDesk()
  const jiraAssignees = useJiraAssignees()
  const [query, setQuery] = useState("")
  const [severity, setSeverity] = useState<Severity | "All">("All")
  const [product, setProduct] = useState("All")
  const learnedIds = useMemo(
    () => new Set(desk.learned.map((item) => item.id)),
    [desk.learned],
  )
  const products = [
    "All",
    ...new Set([...desk.openCases, ...desk.history].map((item) => item.product)),
  ]

  const openRows = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return desk.recommendations.filter((recommendation) => {
      const item = desk.openCases.find((entry) => entry.id === recommendation.caseId)
      if (!item) return false
      if (severity !== "All" && item.severity !== severity) return false
      if (product !== "All" && item.product !== product) return false
      if (!needle) return true
      const haystack = [
        item.id,
        item.title,
        item.body,
        item.product,
        item.requester,
        ...item.symptoms,
        recommendation.rootCause,
      ]
        .join(" ")
        .toLowerCase()
      return haystack.includes(needle)
    })
  }, [desk.openCases, desk.recommendations, product, query, severity])

  const closedRows = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return [...desk.history]
      .filter((item) => {
        if (severity !== "All" && item.severity !== severity) return false
        if (product !== "All" && item.product !== product) return false
        if (!needle) return true
        const customer = customerById[item.customerId]
        const owner = personById[item.resolvedBy]
        const haystack = [
          item.id,
          item.title,
          item.product,
          item.rootCause,
          item.outcome,
          customer?.name ?? "",
          owner?.name ?? "",
          ...item.symptoms,
        ]
          .join(" ")
          .toLowerCase()
        return haystack.includes(needle)
      })
      .sort((a, b) => (a.resolvedAt < b.resolvedAt ? 1 : -1))
  }, [desk.history, product, query, severity])

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-muted-foreground">Case intelligence</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Cases</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Open cases are the work still in front of the team. Closed cases are finished and stay on this page as evidence.
          </p>
        </div>
        <div className="flex gap-2 text-sm">
          <a href="#open" className="rounded-lg bg-primary px-3 py-1.5 font-medium text-primary-foreground">
            Open · {desk.openCases.length}
          </a>
          <a href="#closed" className="rounded-lg border border-border bg-card px-3 py-1.5 font-medium">
            Closed · {desk.history.length}
          </a>
        </div>
      </header>

      <div className="space-y-3">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search id, customer, symptom, or cause"
          aria-label="Search cases"
        />
        <div className="flex flex-wrap gap-2">
          {severities.map((item) => (
            <Button
              key={item}
              size="sm"
              variant={severity === item ? "default" : "outline"}
              onClick={() => setSeverity(item)}
              aria-pressed={severity === item}
            >
              {item === "All" ? "All severities" : item}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {products.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setProduct(item)}
              aria-pressed={product === item}
              className={cn(
                "rounded-full px-3 py-1 text-xs ring-1 ring-foreground/10",
                product === item ? "bg-foreground text-background" : "bg-card text-foreground",
              )}
            >
              {item === "All" ? "All products" : item}
            </button>
          ))}
        </div>
      </div>

      <section id="open" className="scroll-mt-16 space-y-3">
        <div>
          <h2 className="text-base font-semibold">Open cases · {openRows.length}</h2>
          <p className="text-sm text-muted-foreground">
            Still waiting for a path, or accepted and not yet closed.
          </p>
        </div>
        {desk.openCases.length === 0 ? (
          <Panel className="px-4 py-8 text-sm">
            <p className="font-medium">Every open case has been closed.</p>
            <p className="mt-1 text-muted-foreground">
              They are in the Closed list below. Reset demo in the sidebar brings the morning queue back.
            </p>
          </Panel>
        ) : openRows.length === 0 ? (
          <EmptyFilter
            query={query}
            count={desk.openCases.length}
            label="Open"
            onClear={() => {
              setQuery("")
              setSeverity("All")
              setProduct("All")
            }}
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            {openRows.map((recommendation) => {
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

      <section id="closed" className="scroll-mt-16 space-y-3">
        <div>
          <h2 className="text-base font-semibold">Closed cases · {closedRows.length}</h2>
          <p className="text-sm text-muted-foreground">
            Finished work. A case you close in this session stays at the top.
          </p>
        </div>
        {closedRows.length === 0 ? (
          <EmptyFilter
            query={query}
            count={desk.history.length}
            label="Closed"
            onClear={() => {
              setQuery("")
              setSeverity("All")
              setProduct("All")
            }}
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            {closedRows.map((item) => (
              <ClosedRow key={item.id} item={item} fresh={learnedIds.has(item.id)} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function EmptyFilter({
  query,
  count,
  label,
  onClear,
}: {
  query: string
  count: number
  label: string
  onClear: () => void
}) {
  return (
    <Panel className="px-4 py-8 text-sm">
      <p className="font-medium">No cases match this filter.</p>
      <p className="mt-1 text-muted-foreground">
        {query ? `Nothing in ${label} matches “${query}”.` : "Try another severity or product."}{" "}
        {label} still has {count}.
      </p>
      <Button className="mt-4" variant="outline" onClick={onClear}>
        Clear filters
      </Button>
    </Panel>
  )
}

function ClosedRow({ item, fresh }: { item: HistoricalCase; fresh: boolean }) {
  const customer = customerById[item.customerId]
  const owner = personById[item.resolvedBy]
  return (
    <Link
      href={`/cases/${item.id}`}
      className="group flex overflow-hidden border-b border-border bg-card transition last:border-b-0 hover:bg-muted/70"
    >
      <span className="w-1 shrink-0 bg-emerald-800/70" aria-hidden="true" />
      <span className="min-w-0 flex-1 px-4 py-3">
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] text-muted-foreground">{item.id}</span>
          <SeverityBadge severity={item.severity} />
          <span className="text-xs text-muted-foreground">{item.product}</span>
          <span className="rounded-full bg-emerald-700/10 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
            {fresh ? "Closed this session" : "Closed"}
          </span>
          <span className="ml-auto font-mono text-[11px] text-muted-foreground">
            {formatDay(item.resolvedAt)}
          </span>
        </span>
        <span className="mt-1.5 block text-sm font-medium tracking-tight group-hover:text-primary">
          {item.title}
        </span>
        <span className="mt-1 block text-xs text-muted-foreground">
          {customer?.name} · {owner?.name} · {hoursLabel(item.hours)} · {item.outcome}
          {item.unnecessaryEscalation ? " · escalation added time" : ""}
        </span>
        <span className="mt-2 block line-clamp-2 text-sm leading-5 text-foreground/80">
          {item.rootCause}
        </span>
      </span>
    </Link>
  )
}
