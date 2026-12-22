import type { Severity, Tier } from "@/lib/types"

export const NOW = new Date("2026-11-22T09:30:00+05:30")

const DAY = 86_400_000

export function ageDays(iso: string, now = NOW): number {
  return (now.getTime() - new Date(iso).getTime()) / DAY
}

export function recency(iso: string, now = NOW): number {
  return Math.exp(-Math.max(0, ageDays(iso, now)) / 120)
}

export function formatDay(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Calcutta",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso))
}

export function formatDayShort(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Calcutta",
    day: "numeric",
    month: "short",
  }).format(new Date(iso))
}

export function formatClock(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Calcutta",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZoneName: "short",
  }).format(new Date(iso))
}

export function hoursLabel(hours: number): string {
  const rounded = Math.round(hours * 10) / 10
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
  return `${text}h`
}

export function percentLabel(rate: number): string {
  return `${Math.round(rate * 100)}%`
}

export function tierLabel(tier: Tier): string {
  if (tier === "AI") return "AI agent"
  return tier
}

export function severityRank(severity: Severity): number {
  return { S1: 0, S2: 1, S3: 2, S4: 3 }[severity]
}

export function tierRank(tier: Tier): number {
  return { AI: 0, L1: 1, L2: 2, L3: 3, Engineering: 4 }[tier]
}

export function queueRank(queue: string): number {
  if (queue === "Engineering") return 4
  if (queue === "L3") return 3
  if (queue === "L2") return 2
  if (queue === "L1") return 1
  return 2
}

export function severityWeight(severity: Severity): number {
  return { S1: 1.3, S2: 1.1, S3: 1, S4: 0.75 }[severity]
}

export function median(values: number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1] + sorted[mid]) / 2
  }
  return sorted[mid]
}

export function jaccard(left: string[], right: string[]): number {
  if (left.length === 0 && right.length === 0) return 1
  if (left.length === 0 || right.length === 0) return 0
  const a = new Set(left.map((item) => item.toLowerCase()))
  const b = new Set(right.map((item) => item.toLowerCase()))
  let intersection = 0
  for (const item of a) {
    if (b.has(item)) intersection += 1
  }
  const union = a.size + b.size - intersection
  return union === 0 ? 0 : intersection / union
}

export function slug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}

export function initials(name: string, kind: "human" | "agent"): string {
  if (kind === "agent") return "AI"
  const parts = name.split(" ").filter(Boolean)
  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
}

export function plural(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? "" : "s"}`
}
