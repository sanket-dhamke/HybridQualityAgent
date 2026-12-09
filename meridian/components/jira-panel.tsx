"use client"

import { useEffect, useState } from "react"
import { Panel } from "@/components/bits"
import { Button } from "@/components/ui/button"
import { formatClock } from "@/lib/format"
import type { JiraCaseLive, JiraLink } from "@/lib/jira"

type Status =
  | { connected: false; reason: string }
  | {
      connected: true
      site: string
      account: string
      projectKey: string
      issues: JiraLink[]
    }

type SeedResult = {
  created: JiraLink[]
  existing: JiraLink[]
}

function bytes(size: number): string {
  if (size < 1024) return `${size} B`
  return `${Math.round(size / 102.4) / 10} KB`
}

export type JiraQueue =
  | { loading: true; connected: false }
  | { loading: false; connected: false; reason: string }
  | {
      loading: false
      connected: true
      site: string
      account: string
      projectKey: string
      open: JiraLink[]
      closed: JiraLink[]
      issues: JiraLink[]
    }

export function useJiraQueue(): JiraQueue {
  const [queue, setQueue] = useState<JiraQueue>({ loading: true, connected: false })
  useEffect(() => {
    let stop = false
    async function load() {
      try {
        const response = await fetch("/api/jira", { cache: "no-store" })
        const body = (await response.json()) as Status & { error?: string }
        if (stop) return
        if (!response.ok || !body.connected) {
          setQueue({
            loading: false,
            connected: false,
            reason: body.connected === false ? body.reason : (body.error ?? "Jira could not be reached."),
          })
          return
        }
        setQueue({
          loading: false,
          connected: true,
          site: body.site,
          account: body.account,
          projectKey: body.projectKey,
          issues: body.issues,
          open: body.issues.filter((issue) => !issue.done),
          closed: body.issues.filter((issue) => issue.done),
        })
      } catch {
        if (!stop) {
          setQueue({
            loading: false,
            connected: false,
            reason: "Jira could not be reached.",
          })
        }
      }
    }
    load()
    const timer = window.setInterval(load, 15000)
    return () => {
      stop = true
      window.clearInterval(timer)
    }
  }, [])
  return queue
}

export function useJiraAssignees(): Record<string, string | null> {
  const queue = useJiraQueue()
  if (!queue.connected) return {}
  const next: Record<string, string | null> = {}
  for (const issue of queue.issues) {
    next[issue.caseId] = issue.assignee
      ? `Jira assignee ${issue.assignee}`
      : issue.reporter
        ? `Opened in Jira by ${issue.reporter}`
        : null
  }
  return next
}

export function JiraConnect() {
  const [status, setStatus] = useState<Status | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [seed, setSeed] = useState<SeedResult | null>(null)

  async function load() {
    const response = await fetch("/api/jira", { cache: "no-store" })
    const body = (await response.json()) as Status & { error?: string }
    if (!response.ok) {
      setError(body.error ?? "Jira could not be reached.")
      return
    }
    setError(null)
    setStatus(body)
  }

  useEffect(() => {
    let stop = false
    load().catch(() => {
      if (!stop) setError("Jira could not be reached.")
    })
    return () => {
      stop = true
    }
  }, [])

  async function createTickets() {
    setBusy(true)
    setError(null)
    try {
      const response = await fetch("/api/jira", { method: "POST" })
      const body = (await response.json()) as SeedResult & { error?: string }
      if (!response.ok) {
        setError(body.error ?? "Jira did not create the tickets.")
        return
      }
      setSeed(body)
      await load()
    } finally {
      setBusy(false)
    }
  }

  return (
    <Panel className="space-y-3 px-4 py-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-primary">Jira Cloud</p>
          <h2 className="mt-1 text-base font-semibold">Live tickets</h2>
        </div>
        {status?.connected ? (
          <Button onClick={createTickets} disabled={busy}>
            {busy ? "Creating tickets…" : "Create the Helios tickets"}
          </Button>
        ) : null}
      </div>
      {status == null && !error ? (
        <p className="text-sm text-muted-foreground">Checking Jira…</p>
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {status && !status.connected ? (
        <div className="space-y-2 text-sm leading-6 text-muted-foreground">
          <p>{status.reason}</p>
          <p>
            A free Jira Cloud site is enough. It can hold the tickets, the comments, and the files.
            Jira Free does not include a separate knowledge base or a telemetry product. A comment
            that starts with Knowledge: or Telemetry:, and a .log file attached to the ticket, are
            what this desk reads.
          </p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>Create a free site at atlassian.com. The address looks like https://your-team.atlassian.net.</li>
            <li>Create an API token from the Atlassian account security page.</li>
            <li>Save the site address, the Atlassian email, and the API token as the app secrets JIRA_BASE_URL, JIRA_EMAIL, and JIRA_API_TOKEN.</li>
            <li>Come back here and choose Create the Helios tickets. Meridian opens eight issues in the Meridian project.</li>
          </ol>
        </div>
      ) : null}
      {status?.connected ? (
        <div className="space-y-3 text-sm">
          <p className="text-muted-foreground">
            Connected as {status.account} on {status.site}. Project {status.projectKey}.{" "}
            {status.issues.filter((issue) => !issue.done).length} open,{" "}
            {status.issues.filter((issue) => issue.done).length} closed.
          </p>
          {status.issues.length > 0 ? (
            <ul className="grid gap-2 sm:grid-cols-2">
              {status.issues.map((issue) => (
                <li key={issue.key} className="rounded-lg border border-border/80 bg-muted/30 px-3 py-2">
                  <a href={issue.url} className="font-medium text-primary hover:underline" target="_blank" rel="noreferrer">
                    {issue.key}
                    {issue.caseId !== issue.key ? ` · ${issue.caseId}` : ""}
                  </a>
                  <span className="mt-0.5 block text-sm leading-5">{issue.summary}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {issue.status}
                    {issue.assignee ? ` · ${issue.assignee}` : " · Unassigned"}
                    {issue.reporter ? ` · Opened by ${issue.reporter}` : ""}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">
              No tickets are in this Jira project yet. Create the Helios sample tickets, or open issues in Jira — they appear on the desk within about 15 seconds.
            </p>
          )}
          {seed ? (
            <p className="text-muted-foreground">
              Created {seed.created.length}. Already in Jira: {seed.existing.length}. CS-4391 includes a sample comment and edge-tls.log.
            </p>
          ) : null}
        </div>
      ) : null}
    </Panel>
  )
}

export function JiraCase({ caseId }: { caseId: string }) {
  const [live, setLive] = useState<JiraCaseLive | { connected: false; reason: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [checkedAt, setCheckedAt] = useState<string | null>(null)

  useEffect(() => {
    let stop = false
    async function load() {
      try {
        const response = await fetch(`/api/jira/case/${caseId}`, { cache: "no-store" })
        const body = (await response.json()) as (JiraCaseLive | { connected: false; reason: string }) & {
          error?: string
        }
        if (stop) return
        if (!response.ok) {
          setError(body.error ?? "Jira could not be reached.")
          return
        }
        setError(null)
        setLive(body)
        setCheckedAt(new Date().toISOString())
      } catch {
        if (!stop) setError("Jira could not be reached.")
      }
    }
    load()
    const timer = window.setInterval(load, 15000)
    return () => {
      stop = true
      window.clearInterval(timer)
    }
  }, [caseId])

  if (!live && !error) return null
  if (live && !live.connected) {
    return (
      <Panel className="px-4 py-4 text-sm text-muted-foreground">
        Jira is not connected, so this case is the sample. Connect a free Jira Cloud site on Signals, then create the Helios tickets. Comments and files added there show here.
      </Panel>
    )
  }

  return (
    <Panel className="space-y-3 px-4 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-medium">From Jira</h2>
        {checkedAt ? (
          <span className="text-[11px] text-muted-foreground">Checked {formatClock(checkedAt)}</span>
        ) : null}
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {live && live.connected && !live.linked ? (
        <p className="text-sm leading-6 text-muted-foreground">
          This case is not in Jira yet. On Signals, choose Create the Helios tickets.
        </p>
      ) : null}
      {live && live.connected && live.linked ? (
        <div className="space-y-4 text-sm">
          <p>
            <a href={live.url ?? "#"} className="font-medium text-primary hover:underline" target="_blank" rel="noreferrer">
              {live.key}
            </a>
            <span className="text-muted-foreground">
              {" "}
              · {live.status} · {live.assignee ? `Assigned to ${live.assignee}` : "Unassigned in Jira"}
              {live.reporter ? ` · Opened by ${live.reporter}` : ""}
            </span>
          </p>
          <p className="text-xs leading-5 text-muted-foreground">
            This panel checks Jira every 15 seconds. Add a comment, attach a file, or start a comment with Knowledge: or Telemetry:.
          </p>
          <section>
            <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Comments</h3>
            {live.comments.length === 0 ? (
              <p className="mt-1 text-muted-foreground">No comments yet.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {live.comments.map((comment) => (
                  <li key={comment.id} className="rounded-lg bg-muted/60 px-3 py-2">
                    <p className="text-xs text-muted-foreground">
                      {comment.author}
                      {comment.created ? ` · ${formatClock(comment.created)}` : ""}
                    </p>
                    <p className="mt-1 leading-6 whitespace-pre-wrap">{comment.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section>
            <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Files</h3>
            {live.files.length === 0 ? (
              <p className="mt-1 text-muted-foreground">No files yet.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {live.files.map((file) => (
                  <li key={file.id}>
                    <p>
                      {file.name}{" "}
                      <span className="text-xs text-muted-foreground">
                        {bytes(file.size)} · {file.mime}
                      </span>
                    </p>
                    {file.preview ? (
                      <pre className="mt-1 overflow-x-auto rounded-lg bg-muted/60 px-3 py-2 text-xs leading-5 whitespace-pre-wrap">
                        {file.preview}
                      </pre>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
          {live.knowledge.length > 0 ? (
            <section>
              <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Knowledge</h3>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {live.knowledge.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </section>
          ) : null}
          {live.telemetry.length > 0 ? (
            <section>
              <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Telemetry</h3>
              <ul className="mt-1 space-y-2">
                {live.telemetry.map((line) => (
                  <li key={line} className="rounded-lg bg-muted/60 px-3 py-2 leading-6 whitespace-pre-wrap">
                    {line}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      ) : null}
    </Panel>
  )
}
