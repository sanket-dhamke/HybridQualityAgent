import type { Metadata } from "next"
import { GuideView } from "@/components/guide-view"

export const metadata: Metadata = {
  title: "How it works",
  description:
    "A step-by-step tour of Meridian: what each screen is, what the words mean, and which case to click first.",
}

export default function Page() {
  return <GuideView />
}
