# Meridian demo-data agent

Separate hybrid agent. **Only** job: create, seed, and reset labeled Meridian demo tickets from chat. It does **not** run UI catalog steps or Playwright.

Templates and deterministic generators fill each ticket. There is **no paid language model per ticket** (cents of CPU, not dollars per hundred cases).

## Chat lines (exact)

- `create 100 Jira-like cases`
- `create 20 cases with comments, log, CRM, image`
- `reset Meridian demo`
- `seed 50 cases then show open count`

## Live Jira vs fixture

- **Live Jira** only when `JIRA_BASE_URL`, `JIRA_EMAIL`, and the Jira API token env var are set. Issues are labeled `meridian-demo`. Tokens stay in the environment. Never commit them.
- **Jira-like fixture** when those env vars are unset: Jira-shaped JSON on disk under `agent/demo_data/store/`.
- **Salesforce-shaped**, **SAP-shaped**, **ServiceNow-shaped**, and **Zendesk-shaped** records are disk fixtures only. No those accounts are required.
- Free-form chat can mix systems, set open vs closed counts, P0–P3, attach logs/CRM/images/evidence on a subset, and mark closed tickets as evidence for open tickets.

Reset is idempotent and deletes **labeled `meridian-demo` records only**.

Stand-in product: `https://meridian-4b89.apps.grok.bot/` — dummy tenant, not a GaussIQ clone.

CLI: `python -m agent.demo_data "create 100 Jira-like cases"` or `python -m agent.demo_data.reset`.
