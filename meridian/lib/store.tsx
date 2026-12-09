"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import {
  articles,
  customers,
  history as seedHistory,
  openCases as seedOpen,
  people,
  skills,
  telemetry,
} from "@/lib/data"
import {
  buildInsights,
  coverageGaps,
  deskMetrics,
  recommendAll,
  skillRecords,
  weeklySeries,
} from "@/lib/engine"
import type { HistoricalCase, Insight, InsightStatus } from "@/lib/types"

const STORAGE_KEY = "meridian-desk-v1"

type Persisted = {
  pins: Record<string, string>
  accepted: Record<string, string>
  learned: HistoricalCase[]
  skillDecisions: Record<string, "approved" | "rejected">
  insightStatus: Record<string, Exclude<InsightStatus, "open">>
}

const empty: Persisted = {
  pins: {},
  accepted: {},
  learned: [],
  skillDecisions: {},
  insightStatus: {},
}

export type DeskInsight = Insight & { status: InsightStatus }

function useDeskState() {
  const [persisted, setPersisted] = useState<Persisted>(empty)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Persisted>
        setPersisted({
          pins: parsed.pins ?? {},
          accepted: parsed.accepted ?? {},
          learned: parsed.learned ?? [],
          skillDecisions: parsed.skillDecisions ?? {},
          insightStatus: parsed.insightStatus ?? {},
        })
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY)
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    const id = window.setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted))
    }, 0)
    return () => window.clearTimeout(id)
  }, [hydrated, persisted])

  const core = useMemo(() => {
    const learnedIds = new Set(persisted.learned.map((item) => item.id))
    const openCases = seedOpen.filter((item) => !learnedIds.has(item.id))
    const history = [...seedHistory, ...persisted.learned]
    const pins = { ...persisted.pins, ...persisted.accepted }
    const engineInput = {
      openCases,
      history,
      people,
      articles,
      customers,
      telemetry,
      skills,
      skillDecisions: persisted.skillDecisions,
      pins,
    }
    const recommendations = recommendAll(engineInput)
    const records = skillRecords(engineInput)
    return {
      openCases,
      history,
      learned: persisted.learned,
      recommendations,
      records,
      gaps: coverageGaps(records, recommendations, history),
      insightBase: buildInsights(engineInput, recommendations),
      metrics: deskMetrics(history),
      weeks: weeklySeries(history),
      accepted: persisted.accepted,
    }
  }, [persisted.learned, persisted.pins, persisted.accepted, persisted.skillDecisions])

  const insights = useMemo<DeskInsight[]>(
    () =>
      core.insightBase.map((item) => ({
        ...item,
        status: persisted.insightStatus[item.id] ?? "open",
      })),
    [core.insightBase, persisted.insightStatus],
  )

  const accept = useCallback((caseId: string, assigneeId: string) => {
    setPersisted((current) => ({
      ...current,
      accepted: { ...current.accepted, [caseId]: assigneeId },
      pins: { ...current.pins, [caseId]: assigneeId },
    }))
  }, [])

  const assign = useCallback((caseId: string, assigneeId: string) => {
    setPersisted((current) => ({
      ...current,
      pins: { ...current.pins, [caseId]: assigneeId },
      accepted: current.accepted[caseId]
        ? { ...current.accepted, [caseId]: assigneeId }
        : current.accepted,
    }))
  }, [])

  const record = useCallback((entry: HistoricalCase) => {
    setPersisted((current) => ({
      ...current,
      learned: [...current.learned.filter((item) => item.id !== entry.id), entry],
      accepted: { ...current.accepted, [entry.id]: entry.resolvedBy },
      pins: { ...current.pins, [entry.id]: entry.resolvedBy },
    }))
  }, [])

  const setSkill = useCallback(
    (personId: string, skillId: string, status: "approved" | "rejected") => {
      setPersisted((current) => ({
        ...current,
        skillDecisions: {
          ...current.skillDecisions,
          [`${personId}:${skillId}`]: status,
        },
      }))
    },
    [],
  )

  const setInsight = useCallback((id: string, status: InsightStatus) => {
    setPersisted((current) => {
      const insightStatus = { ...current.insightStatus }
      if (status === "open") delete insightStatus[id]
      else insightStatus[id] = status
      return { ...current, insightStatus }
    })
  }, [])

  const reset = useCallback(() => {
    setPersisted(empty)
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  return useMemo(
    () => ({
      hydrated,
      openCases: core.openCases,
      history: core.history,
      learned: core.learned,
      recommendations: core.recommendations,
      records: core.records,
      gaps: core.gaps,
      insights,
      metrics: core.metrics,
      weeks: core.weeks,
      accepted: core.accepted,
      accept,
      assign,
      record,
      setSkill,
      setInsight,
      reset,
    }),
    [hydrated, core, insights, accept, assign, record, setSkill, setInsight, reset],
  )
}

type DeskContextValue = ReturnType<typeof useDeskState>

const DeskContext = createContext<DeskContextValue | null>(null)

export function DeskProvider({ children }: { children: ReactNode }) {
  const value = useDeskState()
  return <DeskContext.Provider value={value}>{children}</DeskContext.Provider>
}

export function useDesk() {
  const value = useContext(DeskContext)
  if (!value) throw new Error("useDesk must be used inside DeskProvider")
  return value
}
