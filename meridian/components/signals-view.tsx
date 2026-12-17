"use client"

import { useState } from "react"
import { Panel } from "@/components/bits"
import { JiraConnect } from "@/components/jira-panel"
import { Button } from "@/components/ui/button"
import { articles, customers, history, openCases, sources, telemetry } from "@/lib/data"
import { formatClock } from "@/lib/format"
import { useDesk } from "@/lib/store"

const steps = [
  ["Connect", "Tickets, knowledge, CRM, telemetry, and closed work stay in the systems you already run."],
  ["Understand", "Meridian matches the signature, the skills it took, and the paths that actually finished."],
  ["Recommend", "Before work starts, the desk names the cause, the owner, and whether to escalate."],
  ["Learn", "A recorded outcome changes the next recommendation. The evidence stays visible."],
]

export function SignalsView() {
  const desk = useDesk()
  const [syncing, setSyncing] = useState(false)
  const [syncedAt, setSyncedAt] = useState<string | null>(null)
  const stale = articles.filter((article) => article.stale)

  function refresh() {
    setSyncing(true)
    window.setTimeout(() => {
      setSyncing(false)
      setSyncedAt(new Date().toISOString())
    }, 700)
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-muted-foreground">Connected signals</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Signals</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Where a recommendation gets its facts: tickets, knowledge, the account, telemetry, and closed work.
          </p>
        </div>
        <Button variant="outline" onClick={refresh} disabled={syncing}>
          {syncing ? "Refreshing signals…" : "Refresh signals"}
        </Button>
      </header>

      <JiraConnect />

      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(([title, body], index) => (
          <li key={title} className="rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
            <p className="font-mono text-[11px] text-primary">0{index + 1}</p>
            <p className="mt-1 text-sm font-medium">{title}</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">{body}</p>
          </li>
        ))}
      </ol>

      {syncing ? (
        <div className="grid gap-3 lg:grid-cols-2" aria-busy="true" aria-live="polite">
          {sources.map((source) => (
            <div key={source.id} className="h-40 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {sources.map((source) => (
            <Panel key={source.id} className="space-y-3 px-4 py-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.14em] text-primary uppercase">
                    {source.system}
                  </p>
                  <h2 className="text-lg font-medium">{source.name}</h2>
                </div>
                <p className="text-right text-xs text-muted-foreground">
                  {source.id === "history"
                    ? `${desk.history.length} closed cases`
                    : source.id === "ticket"
                      ? `${desk.openCases.length} waiting`
                      : source.records}
                  <span className="block">
                    {syncedAt ? `Synced ${formatClock(syncedAt)}` : source.lag}
                  </span>
                </p>
              </div>
              <p className="text-sm leading-6 text-muted-foreground">{source.detail}</p>
              <ul className="space-y-1.5 text-sm">
                <Samples id={source.id} />
              </ul>
              {source.id === "knowledge" && stale.length > 0 ? (
                <p className="text-xs text-primary">
                  {stale.map((article) => article.id).join(" and ")} need a revision before the
                  next case follows them.
                </p>
              ) : null}
            </Panel>
          ))}
        </div>
      )}
    </div>
  )
}

function Samples({ id }: { id: string }) {
  if (id === "ticket") {
    return openCases.slice(0, 3).map((item) => (
      <li key={item.id}>
        <span className="font-mono text-[11px] text-muted-foreground">{item.id}</span> {item.title}
      </li>
    ))
  }
  if (id === "knowledge") {
    return articles.slice(0, 3).map((article) => (
      <li key={article.id}>
        <span className="font-mono text-[11px] text-muted-foreground">{article.id}</span>{" "}
        {article.title}
      </li>
    ))
  }
  if (id === "crm") {
    return customers.slice(0, 3).map((customer) => (
      <li key={customer.id}>
        {customer.name} · {customer.tier} · {customer.health}
      </li>
    ))
  }
  if (id === "telemetry") {
    return telemetry
      .filter((signal) => signal.severity !== "info")
      .slice(0, 3)
      .map((signal) => (
        <li key={signal.id}>
          <span className="font-mono text-[11px] text-muted-foreground">{signal.code}</span>{" "}
          {signal.title}
        </li>
      ))
  }
  return history.slice(-3).map((item) => (
    <li key={item.id}>
      <span className="font-mono text-[11px] text-muted-foreground">{item.id}</span> {item.rootCause}
    </li>
  ))
}
