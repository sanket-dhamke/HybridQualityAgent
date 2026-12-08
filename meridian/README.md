# Meridian

Meridian is an execution-intelligence desk for enterprise support. It connects tickets, knowledge, CRM, telemetry, and closed work, then recommends how a case should be executed before anyone starts.

The demo desk is Helios Cloud Platform support on the morning of 22 November 2026. The cases, people, and signals are simulated. Decisions you make stay in this browser. Personal lab, not affiliated with GaussIQ.

Open **How it works** in the app for the click-by-click tour. That page is the guide: each screen, each word, and the case to open first.

## What you can do

- **Cases.** Open is work still waiting. Closed is finished work. Accept a path to keep a case on Open, or record the outcome to move it to Closed.
- **Skills.** See proficiency inferred from closed work, the coverage risks, and skills that still need a human decision. Approve or reject an inferred skill.
- **Insights.** Review ranked guidance for people, agents, knowledge, automation, and customers. Accept, defer, or mark an item done.
- **Signals.** See the five systems the recommendations are reading.

Recording an outcome moves that case into evidence. The next recommendation, the coverage map, and the leadership metrics use it. Reset the demo from the sidebar to restore the morning queue.

## Run it

```bash
npm install
npm run dev
```

The dev server listens on port 3847. `npm test` checks the recommendation engine. `npm run lint` runs ESLint.

No API keys are required for the sample desk.

## Jira

A free Jira Cloud site can hold the live tickets. Meridian reads `JIRA_BASE_URL`, `JIRA_EMAIL`, and `JIRA_API_TOKEN`. On Signals, **Create the Helios tickets** opens the eight morning cases in the Jira project named Meridian. Comments, files, and lines that start with `Knowledge:` or `Telemetry:` show on the case about every 15 seconds. Without those values, the desk stays on the sample data.
