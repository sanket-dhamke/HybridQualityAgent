import Link from "next/link"
import { Panel } from "@/components/bits"
import { buttonVariants } from "@/components/ui/button"

const screens = [
  ["Desk", "Start here. Today’s queue, the four numbers, and the cases you closed in this session."],
  ["How it works", "This page. What each screen is for, then the clicks to make on the first case."],
  ["Cases", "Two lists. Open is work still waiting. Closed is finished work, including a case you just closed. Accept path leaves a case on Open. Record outcome moves it to Closed."],
  ["Skills", "Who can do the work. Numbers come from cases they already closed. Approve or Reject a skill that has only been seen once."],
  ["Insights", "What the team should change next: a person, an agent, an article, an automation, or a customer. A ticket is closed from its case page."],
  ["Signals", "Where each fact came from: tickets, knowledge, the account, telemetry, and closed work. You read this page. You close cases on Cases."],
]

const words = [
  ["Case", "A ticket that still needs a path, or a closed ticket kept as evidence."],
  ["Path", "The cause, the steps, the owner, and whether the case should stay in tier or go to a specialist once."],
  ["Confidence", "How strongly the similar cases agree on that cause. A high number means the same history keeps repeating."],
  ["Resolve in tier", "Do the steps at L1, L2, or with an agent. Do not escalate first."],
  ["Escalate once", "Send it to a specialist with the evidence already attached, so it does not bounce."],
  ["Demonstrated", "A skill closed successfully at least twice. It counts toward coverage."],
  ["Inferred", "A skill seen on a single case. It waits for Approve or Reject."],
  ["Coverage", "Whether a second person can do the work if the owner is busy or out."],
  ["Insight", "A change a leader can accept, defer, or mark done. Each one has evidence, hours, and a sequence."],
  ["Signal", "A fact from one of the five systems. The case page shows the ones that support the path."],
]

const steps = [
  {
    n: "1",
    title: "Open the desk",
    click: "Click Desk in the left sidebar. On a phone, open the menu first.",
    see: "Four numbers, then a list titled “Waiting before work starts”. Those cases have a recommendation and have not been started.",
  },
  {
    n: "2",
    title: "Open the certificate case",
    click: "Click CS-4391, “502s in eu-west after last night’s certificate rotation”.",
    see: "The recommended path is the card with the copper line. On a phone it is the first card. On a wide screen it is on the right.",
    href: "/cases/CS-4391",
    hrefLabel: "Open CS-4391",
  },
  {
    n: "3",
    title: "Read the cause and the owner",
    click: "Read the sentence under “Recommended path”, then the row with Luis Ortega.",
    see: "The cause is a stale leaf certificate left on one edge pod. Confidence is high. Luis is L2 on the Edge team, and the path is about 3.5 hours. The line under his name says to keep the work at L2.",
  },
  {
    n: "4",
    title: "Read why it should not go to engineering",
    click: "Read the tinted note under Luis, then “Why this path”, then the similar cases at the bottom.",
    see: "The ticket is sitting on the Engineering queue. Similar cases that stayed at L2 finished near 3.5 hours. The ones that escalated first ran about 10 hours. Click a case id such as HC-3101 if you want the closed record.",
  },
  {
    n: "5",
    title: "Accept the path",
    click: "Click Accept path.",
    see: "The badge changes from “Decision still open” to “In execution”. The case stays on the Open list. The steps stay the same.",
  },
  {
    n: "6",
    title: "Or give it to someone else",
    click: "Click Choose another owner, or Assign next to Elena Voss under “Also considered”.",
    see: "The owner row updates. The explanation says you chose that person. Elena is the L3 backup if the L2 path stalls, which is why she sits under Also considered.",
  },
  {
    n: "7",
    title: "Record what happened",
    click: "Click Record outcome. Leave Resolved and Stayed on the path selected. Keep the hours near 3.5. Click Close this case.",
    see: "The page says the case is closed. Click Cases, then Closed. CS-4391 is at the top, marked Closed this session. It is gone from Open.",
  },
  {
    n: "8",
    title: "See the desk learn",
    click: "Click Desk.",
    see: "CS-4391 sits under “Closed this session”. Open no longer includes it. The next case with the same signature counts this outcome.",
  },
]

export function GuideView() {
  return (
    <div className="space-y-10">
      <header className="max-w-2xl">
        <p className="text-xs font-medium text-muted-foreground">Start here</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">How it works</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          This page is the whole guide. The data is Helios Cloud’s platform queue on the morning
          of 22 November 2026. Follow the eight steps once. After that, the other screens mean
          what they say.
        </p>
        <Link href="/cases/CS-4391" className={buttonVariants({ className: "mt-4" })}>
          Skip to the example case
        </Link>
      </header>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight">What each screen is</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {screens.map(([name, body]) => (
            <Panel key={name} className="px-4 py-3">
              <h3 className="text-sm font-medium">{name}</h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{body}</p>
            </Panel>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          Reset demo, at the bottom of the sidebar, clears every decision and restores this morning’s queue.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight">What the words mean</h2>
        <dl className="grid gap-px overflow-hidden rounded-xl bg-foreground/10 ring-1 ring-foreground/10 sm:grid-cols-2">
          {words.map(([term, meaning]) => (
            <div key={term} className="bg-card px-4 py-3">
              <dt className="text-sm font-medium">{term}</dt>
              <dd className="mt-1 text-sm leading-6 text-muted-foreground">{meaning}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="walkthrough" className="scroll-mt-20 space-y-3">
        <h2 className="text-lg font-semibold tracking-tight">Do this once</h2>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          The example is a real pattern on the desk: a severe ticket landed on the engineering
          queue, and the history says an L2 engineer can finish it.
        </p>
        <ol className="space-y-3">
          {steps.map((step) => (
            <li key={step.n}>
              <Panel className="px-4 py-4 sm:px-5">
                <p className="font-mono text-[11px] text-primary">Step {step.n}</p>
                <h3 className="mt-1 text-base font-semibold tracking-tight">{step.title}</h3>
                <p className="mt-2 text-sm leading-6">
                  <span className="font-medium">Click. </span>
                  {step.click}
                </p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  <span className="font-medium text-foreground">You should see. </span>
                  {step.see}
                </p>
                {step.href ? (
                  <Link href={step.href} className={buttonVariants({ variant: "outline", className: "mt-3" })}>
                    {step.hrefLabel}
                  </Link>
                ) : null}
              </Panel>
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight">Then open these two</h2>
        <div className="grid gap-3 lg:grid-cols-2">
          <Panel className="space-y-2 px-4 py-4">
            <p className="font-mono text-[11px] text-primary">Specialist, once</p>
            <h3 className="text-base font-semibold tracking-tight">CS-4390 · control plane latency</h3>
            <p className="text-sm leading-6 text-muted-foreground">
              Priya Nair has closed more of these. She has almost no hours left this week, and the
              path is about 9 hours. Naomi Feld has the same cause on record and has room, so she
              is the recommendation. The path says to escalate once, with the fsync chart attached,
              so the case does not bounce.
            </p>
            <Link href="/cases/CS-4390" className={buttonVariants({ variant: "outline" })}>
              Open CS-4390
            </Link>
          </Panel>
          <Panel className="space-y-2 px-4 py-4">
            <p className="font-mono text-[11px] text-emerald-800">Agent, in the thread</p>
            <h3 className="text-base font-semibold tracking-tight">CS-4422 · rotate a workspace key</h3>
            <p className="text-sm leading-6 text-muted-foreground">
              The customer is asking how to do a documented task. Relay, the resolution agent, has
              closed this signature in well under an hour. The green note says a person does not
              need to enter the case. Accept path is the whole decision.
            </p>
            <Link href="/cases/CS-4422" className={buttonVariants({ variant: "outline" })}>
              Open CS-4422
            </Link>
          </Panel>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight">After the case, look at the people</h2>
        <ol className="space-y-2 text-sm leading-6">
          <li>
            <span className="font-medium">1. Click Skills.</span> The three numbers are demonstrated
            skills, skills awaiting review, and coverage risks.
          </li>
          <li>
            <span className="font-medium">2. Read Coverage.</span> Audit export sits with Naomi Feld
            alone. etcd and the control plane sit with Priya Nair alone, with early evidence on
            other people.
          </li>
          <li>
            <span className="font-medium">3. Use the map.</span> A number is proficiency from closed
            work. A dashed cell is still inferred. Click a number to see the cases behind it.
          </li>
          <li>
            <span className="font-medium">4. Review inferred skills.</span> Approve means “count this
            person.” Reject means “do not use this evidence for assignment.” Chris Adelowo’s single
            etcd case is the one to try.
          </li>
        </ol>
        <Link href="/skills" className={buttonVariants({ variant: "outline" })}>
          Open skills
        </Link>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight">Then decide what the desk should change</h2>
        <ol className="space-y-2 text-sm leading-6">
          <li>
            <span className="font-medium">1. Click Insights.</span> The chart is eight weeks. Copper
            is the share of cases whose escalation added time. Green is the median hours to close.
          </li>
          <li>
            <span className="font-medium">2. Read the first card.</span> It is the highest-value
            change. Evidence is why. Sequence is the order to do it. The hours on the right are the
            size of the change, estimated from the closed cases.
          </li>
          <li>
            <span className="font-medium">3. Click one action.</span> Accept if you will do it.
            Defer if not this week. Mark done when it is finished. Open hides cards you have already
            decided. All shows them again, with Reopen.
          </li>
        </ol>
        <Link href="/insights" className={buttonVariants({ variant: "outline" })}>
          Open insights
        </Link>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight">Where a fact came from</h2>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Click Signals. Each card is one system: HelioDesk for tickets, Northlight for knowledge,
          Atlas for the account, Helios Observe for telemetry, and Meridian memory for closed work.
          Refresh signals replays the sync. Two knowledge articles are flagged because later cases
          used a step the article does not mention.
        </p>
        <Link href="/signals" className={buttonVariants({ variant: "outline" })}>
          Open signals
        </Link>
      </section>
    </div>
  )
}
