import type { ReactNode } from "react"
import Link from "next/link"
import { personById, customerById, skillById } from "@/lib/data"
import { hoursLabel, initials, percentLabel, tierLabel } from "@/lib/format"
import type { OpenCase, Recommendation, Severity } from "@/lib/types"
import { cn } from "@/lib/utils"

export function Kicker({ children }: { children: ReactNode }) {
  return (
    <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-primary uppercase">
      {children}
    </p>
  )
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center rounded-full px-2 font-mono text-[11px] font-medium",
        severity === "S1" && "bg-destructive/12 text-destructive",
        severity === "S2" && "bg-primary/12 text-primary",
        severity === "S3" && "bg-secondary text-secondary-foreground",
        severity === "S4" && "bg-muted text-muted-foreground ring-1 ring-foreground/10",
      )}
    >
      {severity}
    </span>
  )
}

export function Initials({
  name,
  kind,
  className,
}: {
  name: string
  kind: "human" | "agent"
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/12 font-mono text-[11px] font-medium text-primary",
        kind === "agent" && "bg-emerald-700/12 text-emerald-800",
        className,
      )}
      aria-hidden="true"
    >
      {initials(name, kind)}
    </span>
  )
}

export function Panel({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <section className={cn("rounded-xl border border-border bg-card shadow-sm", className)}>
      {children}
    </section>
  )
}

export function CaseRow({
  item,
  recommendation,
  accepted,
  jiraNote,
}: {
  item: OpenCase
  recommendation?: Recommendation
  accepted: boolean
  jiraNote?: string | null
}) {
  const customer = customerById[item.customerId]
  const owner = recommendation ? personById[recommendation.assigneeId] : undefined
  return (
    <Link
      href={`/cases/${item.id}`}
      className="group flex overflow-hidden border-b border-border bg-card transition last:border-b-0 hover:bg-muted/70"
    >
      <span
        className={cn(
          "w-1 shrink-0",
          item.severity === "S1" ? "bg-destructive" : "bg-primary/70",
        )}
        aria-hidden="true"
      />
      <span className="min-w-0 flex-1 px-4 py-3">
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] text-muted-foreground">{item.id}</span>
          <SeverityBadge severity={item.severity} />
          <span className="text-xs text-muted-foreground">{item.product}</span>
          {accepted ? (
            <span className="rounded-full bg-emerald-700/10 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
              In execution
            </span>
          ) : (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
              Needs a decision
            </span>
          )}
          <span
            className={cn(
              "ml-auto font-mono text-[11px]",
              item.slaHoursRemaining <= 4 ? "text-destructive" : "text-muted-foreground",
            )}
          >
            {item.slaHoursRemaining}h SLA
          </span>
        </span>
        <span className="mt-1.5 block text-sm font-medium tracking-tight group-hover:text-primary">
          {item.title}
        </span>
        <span className="mt-1 block text-xs text-muted-foreground">
          {customer?.name}
          {owner ? ` · ${owner.name}, ${tierLabel(owner.tier)}` : ""}
          {recommendation
            ? ` · ${recommendation.posture === "escalate" ? "Escalate once" : "Resolve in tier"} · ${percentLabel(recommendation.confidence)}`
            : ""}
          {jiraNote ? ` · ${jiraNote}` : ""}
        </span>
        {recommendation ? (
          <span className="mt-2 block line-clamp-2 text-sm leading-5 text-foreground/80">
            {recommendation.rootCause}
          </span>
        ) : null}
      </span>
    </Link>
  )
}

export function SkillName({ id }: { id: string }) {
  return <>{skillById[id]?.name ?? id}</>
}

export function Hours({ value }: { value: number }) {
  return <>{hoursLabel(value)}</>
}
