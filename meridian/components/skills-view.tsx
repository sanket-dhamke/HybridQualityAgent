"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { Initials, Panel } from "@/components/bits"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { people, personById, skillById, skills } from "@/lib/data"
import { formatDay, tierLabel } from "@/lib/format"
import { useDesk } from "@/lib/store"
import type { SkillRecord } from "@/lib/types"
import { cn } from "@/lib/utils"

export function SkillsView() {
  const desk = useDesk()
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<SkillRecord | null>(null)
  const recordKey = (personId: string, skillId: string) => `${personId}:${skillId}`
  const byKey = useMemo(() => {
    const map = new Map<string, SkillRecord>()
    for (const record of desk.records) map.set(recordKey(record.personId, record.skillId), record)
    return map
  }, [desk.records])

  const needle = query.trim().toLowerCase()
  const visibleSkills = skills.filter((skill) => {
    if (!needle) return true
    const peopleMatch = people.some((person) => person.name.toLowerCase().includes(needle))
    if (peopleMatch && !skill.name.toLowerCase().includes(needle) && !skill.domain.toLowerCase().includes(needle)) {
      return true
    }
    return skill.name.toLowerCase().includes(needle) || skill.domain.toLowerCase().includes(needle)
  })
  const visiblePeople = people.filter((person) => {
    if (!needle) return true
    const skillMatch = skills.some(
      (skill) =>
        skill.name.toLowerCase().includes(needle) || skill.domain.toLowerCase().includes(needle),
    )
    if (skillMatch && !person.name.toLowerCase().includes(needle)) return true
    return person.name.toLowerCase().includes(needle) || person.team.toLowerCase().includes(needle)
  })

  const pending = desk.records.filter((record) => record.status === "inferred")
  const governed = desk.records.filter(
    (record) => record.status === "approved" || record.status === "rejected",
  )
  const demonstrated = desk.records.filter((record) => record.status === "demonstrated").length

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-medium text-muted-foreground">Skills intelligence</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Skills</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Who can do the work. A number is proficiency from closed cases. A dashed cell has been seen once: Approve counts that person, Reject leaves them out of the next assignment.
        </p>
      </header>

      <section className="grid gap-3 sm:grid-cols-3">
        <Panel className="px-4 py-3">
          <p className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
            Demonstrated
          </p>
          <p className="mt-1 text-3xl font-semibold tabular-nums">{demonstrated}</p>
        </Panel>
        <Panel className="px-4 py-3">
          <p className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
            Awaiting review
          </p>
          <p className="mt-1 text-3xl font-semibold tabular-nums">{pending.length}</p>
        </Panel>
        <Panel className="px-4 py-3">
          <p className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
            Coverage risks
          </p>
          <p className="mt-1 text-3xl font-semibold tabular-nums">{desk.gaps.length}</p>
        </Panel>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold tracking-tight">Coverage</h2>
        {desk.gaps.length === 0 ? (
          <Panel className="px-4 py-6 text-sm text-muted-foreground">
            Every skill on the open queue has two demonstrated owners, or an agent already
            carries it. Approving a thin skill is what closed the last gap.
          </Panel>
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {desk.gaps.map((gap) => {
              const skill = skillById[gap.skillId]
              return (
                <Panel key={gap.skillId} className="space-y-2 px-4 py-4">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-primary uppercase">
                    {skill?.domain}
                  </p>
                  <h3 className="text-sm font-medium">{skill?.name}</h3>
                  <p className="text-sm leading-6 text-muted-foreground">{gap.note}</p>
                  <p className="text-xs text-muted-foreground">
                    {gap.openCaseIds.length
                      ? `Open: ${gap.openCaseIds.join(", ")}`
                      : `${gap.recentCases} recent cases`}
                    {gap.emerging.length
                      ? ` · Early evidence: ${gap.emerging
                          .map((id) => personById[id]?.name)
                          .filter(Boolean)
                          .join(", ")}`
                      : ""}
                  </p>
                </Panel>
              )
            })}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold tracking-tight">Assignments from the open queue</h2>
        {desk.recommendations.length === 0 ? (
          <p className="text-sm text-muted-foreground">No open cases left to assign.</p>
        ) : (
          <div className="grid gap-2">
            {desk.recommendations.map((recommendation) => {
              const owner = personById[recommendation.assigneeId]
              const item = desk.openCases.find((entry) => entry.id === recommendation.caseId)
              if (!owner || !item) return null
              return (
                <Link
                  key={item.id}
                  href={`/cases/${item.id}`}
                  className="flex items-center gap-3 rounded-xl border border-border bg-card px-3 py-2 shadow-sm hover:border-primary/40"
                >
                  <Initials name={owner.name} kind={owner.kind} />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">
                      {item.id} · {owner.name}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {recommendation.skills.map((id) => skillById[id]?.name).join(" · ")}
                    </span>
                  </span>
                </Link>
              )
            })}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-base font-semibold tracking-tight">The map</h2>
            <p className="text-sm text-muted-foreground">
              Numbers are proficiency from closed work. A dashed cell is still inferred.
            </p>
          </div>
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter by person, team, or skill"
            aria-label="Filter the skills map"
            className="sm:max-w-xs"
          />
        </div>
        {visibleSkills.length === 0 || visiblePeople.length === 0 ? (
          <Panel className="px-4 py-8 text-sm">
            <p className="font-medium">No skills match “{query}”.</p>
            <Button className="mt-3" variant="outline" onClick={() => setQuery("")}>
              Clear the filter
            </Button>
          </Panel>
        ) : (
          <>
            <div className="hidden overflow-x-auto rounded-xl border border-border bg-card shadow-sm lg:block">
              <table className="w-full min-w-[880px] border-separate border-spacing-0 text-xs">
                <thead>
                  <tr>
                    <th className="sticky left-0 z-10 bg-card px-3 py-2 text-left font-medium">
                      Skill
                    </th>
                    {visiblePeople.map((person) => (
                      <th key={person.id} className="px-1 py-2 font-medium">
                        <span className="block truncate" title={`${person.name}, ${person.team}`}>
                          {person.name.split(" ")[0]}
                        </span>
                        <span className="block font-normal text-muted-foreground">
                          {person.kind === "agent" ? "AI" : person.tier}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visibleSkills.map((skill) => (
                    <tr key={skill.id}>
                      <th className="sticky left-0 z-10 bg-card px-3 py-1.5 text-left font-medium">
                        <span className="block">{skill.name}</span>
                        <span className="block font-normal text-muted-foreground">{skill.domain}</span>
                      </th>
                      {visiblePeople.map((person) => {
                        const record = byKey.get(recordKey(person.id, skill.id))
                        return (
                          <td key={person.id} className="p-1 text-center">
                            <button
                              type="button"
                              disabled={!record}
                              onClick={() => record && setSelected(record)}
                              aria-label={
                                record
                                  ? `${person.name}, ${skill.name}, ${record.proficiency}, ${record.status}`
                                  : `${person.name} has no ${skill.name} evidence`
                              }
                              className={cn(
                                "inline-flex h-8 w-10 items-center justify-center rounded-md font-mono",
                                !record && "text-muted-foreground/50",
                                record?.status === "inferred" && "border border-dashed border-primary/60",
                                record?.status === "rejected" && "text-muted-foreground line-through",
                              )}
                              style={
                                record && record.status !== "rejected"
                                  ? {
                                      background: `color-mix(in oklab, var(--primary) ${Math.min(46, Math.max(12, Math.round(record.proficiency / 2)))}%, white)`,
                                    }
                                  : undefined
                              }
                            >
                              {record ? record.proficiency : "–"}
                            </button>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="space-y-2 lg:hidden">
              {visibleSkills.map((skill) => {
                const rows = visiblePeople
                  .map((person) => byKey.get(recordKey(person.id, skill.id)))
                  .filter((record): record is SkillRecord => Boolean(record))
                return (
                  <Panel key={skill.id} className="px-4 py-3">
                    <h3 className="text-sm font-medium">{skill.name}</h3>
                    <p className="text-xs text-muted-foreground">{skill.domain}</p>
                    {rows.length === 0 ? (
                      <p className="mt-2 text-sm text-muted-foreground">No evidence on the desk.</p>
                    ) : (
                      <ul className="mt-2 space-y-1">
                        {rows.map((record) => {
                          const person = personById[record.personId]
                          if (!person) return null
                          return (
                            <li key={record.personId}>
                              <button
                                type="button"
                                className="flex w-full items-center justify-between py-1 text-left text-sm"
                                onClick={() => setSelected(record)}
                              >
                                <span>{person.name}</span>
                                <span className="font-mono text-xs text-muted-foreground">
                                  {record.proficiency} · {record.status}
                                </span>
                              </button>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </Panel>
                )
              })}
            </div>
          </>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold tracking-tight">Review inferred skills</h2>
        {pending.length === 0 ? (
          <Panel className="px-4 py-6 text-sm text-muted-foreground">
            Nothing is waiting. Every skill with evidence is demonstrated, approved, or rejected.
          </Panel>
        ) : (
          <div className="space-y-2">
            {pending.map((record) => {
              const person = personById[record.personId]
              const skill = skillById[record.skillId]
              if (!person || !skill) return null
              return (
                <Panel
                  key={recordKey(record.personId, record.skillId)}
                  className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">
                      {person.name} · {skill.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {record.caseIds.length} case{record.caseIds.length === 1 ? "" : "s"} ·{" "}
                      {record.level} · last {formatDay(record.lastAt)} · {record.caseIds.join(", ")}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => desk.setSkill(record.personId, record.skillId, "approved")}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => desk.setSkill(record.personId, record.skillId, "rejected")}
                    >
                      Reject
                    </Button>
                  </div>
                </Panel>
              )
            })}
          </div>
        )}
        {governed.length > 0 ? (
          <p className="text-xs text-muted-foreground">
            Governed this session:{" "}
            {governed
              .map((record) => {
                const person = personById[record.personId]?.name
                const skill = skillById[record.skillId]?.name
                return `${person} ${skill} ${record.status}`
              })
              .join(" · ")}
          </p>
        ) : null}
      </section>

      <Sheet open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent className="w-full sm:max-w-md">
          {selected ? <Evidence record={selected} /> : null}
        </SheetContent>
      </Sheet>
    </div>
  )
}

function Evidence({ record }: { record: SkillRecord }) {
  const desk = useDesk()
  const person = personById[record.personId]
  const skill = skillById[record.skillId]
  if (!person || !skill) return null
  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>
          {person.name} · {skill.name}
        </SheetTitle>
        <SheetDescription>
          {tierLabel(person.tier)} {person.team} · {record.status} · proficiency {record.proficiency}
        </SheetDescription>
      </SheetHeader>
      <div className="flex-1 space-y-3 overflow-y-auto px-4 pb-4">
        {record.caseIds.map((caseId) => {
          const item = desk.history.find((entry) => entry.id === caseId)
          if (!item) return null
          return (
            <Link
              key={caseId}
              href={`/cases/${caseId}`}
              className="block rounded-lg border border-border px-3 py-2 hover:border-primary/40"
            >
              <span className="font-mono text-[11px] text-muted-foreground">{item.id}</span>
              <span className="mt-1 block text-sm font-medium">{item.title}</span>
              <span className="mt-1 block text-xs text-muted-foreground">
                {formatDay(item.resolvedAt)} · {item.hours}h · {item.outcome}
                {item.unnecessaryEscalation ? " · escalation added time" : ""}
              </span>
            </Link>
          )
        })}
        {record.status === "inferred" ? (
          <div className="flex gap-2 pt-2">
            <Button
              size="sm"
              onClick={() => desk.setSkill(record.personId, record.skillId, "approved")}
            >
              Approve
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => desk.setSkill(record.personId, record.skillId, "rejected")}
            >
              Reject
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  )
}
