import type { Metadata } from "next"
import { CasesView } from "@/components/cases-view"

export const metadata: Metadata = {
  title: "Cases",
}

export default function Page() {
  return <CasesView />
}
