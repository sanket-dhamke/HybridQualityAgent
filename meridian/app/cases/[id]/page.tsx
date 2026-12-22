import type { Metadata } from "next"
import { CaseView } from "@/components/case-view"
import { history, openCases } from "@/lib/data"

export function generateStaticParams() {
  const ids = new Set<string>([
    ...openCases.map((item) => item.id),
    ...history.map((item) => item.id),
  ])
  return [...ids].map((id) => ({ id }))
}

export const dynamicParams = true

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  return { title: id }
}

export default function Page() {
  return <CaseView />
}
