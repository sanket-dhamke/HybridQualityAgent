import Link from "next/link"
import { Panel } from "@/components/bits"
import { buttonVariants } from "@/components/ui/button"

const flow = [
  {
    n: "01",
    title: "See the queue",
    body: "Desk shows live Jira tickets first. The Helios sample queue is labeled so it is not mixed in.",
    href: "/",
    hrefLabel: "Open desk",
  },
  {
    n: "02",
    title: "Pick a path",
    body: "Open a sample case. Accept who should own it, or record the outcome when the work is done.",
    href: "/cases/CS-4391",
    hrefLabel: "Open CS-4391",
  },
  {
    n: "03",
    title: "Watch it learn",
    body: "Closed work updates coverage on Skills and the next recommendation on Insights.",
    href: "/skills",
    hrefLabel: "Open skills",
  },
  {
    n: "04",
    title: "Keep Jira in the loop",
    body: "Signals is where the site is connected. New and closed tickets refresh here about every 15 seconds.",
    href: "/signals",
    hrefLabel: "Open signals",
  },
]

export function GuideView() {
  return (
    <div className="space-y-10">
      <header className="overflow-hidden rounded-2xl border border-border bg-card px-6 py-8 shadow-sm sm:px-8">
        <p className="text-[11px] font-medium tracking-[0.16em] text-primary uppercase">Walkthrough</p>
        <h1 className="mt-2 max-w-xl text-3xl font-semibold tracking-tight">How Meridian runs a morning queue</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          Four moves. Live tickets sit on the desk. Sample Helios cases are only for trying Accept
          path and Record outcome. Personal lab, not affiliated with GaussIQ.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="/" className={buttonVariants()}>
            Start on the desk
          </Link>
          <Link href="/cases/CS-4391" className={buttonVariants({ variant: "outline" })}>
            Try the example case
          </Link>
        </div>
      </header>

      <ol className="grid gap-4 md:grid-cols-2">
        {flow.map((step) => (
          <li key={step.n}>
            <Panel className="flex h-full flex-col px-5 py-5">
              <p className="font-mono text-[11px] tracking-[0.14em] text-primary">{step.n}</p>
              <h2 className="mt-2 text-lg font-semibold tracking-tight">{step.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">{step.body}</p>
              <Link href={step.href} className={buttonVariants({ variant: "outline", className: "mt-4 w-fit" })}>
                {step.hrefLabel}
              </Link>
            </Panel>
          </li>
        ))}
      </ol>
    </div>
  )
}
