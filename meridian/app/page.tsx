import type { Metadata } from "next"
import { DeskView } from "@/components/desk-view"

export const metadata: Metadata = {
  title: "Desk",
}

export default function Page() {
  return <DeskView />
}
