# Meridian labeled-cases chat

Hosted keyword chat for the **separate demo-data agent** already on `main`
(`python -m agent.demo_data` and the create / reset / seed router entries).

It does **not** run the UI catalog or Playwright. Templates fill tickets. **No paid
language model per ticket.**

## Exact chat lines

```
create 100 Jira-like cases
create 20 cases with comments, log, CRM, image
reset Meridian demo
seed 50 cases then show open count
```

Console answers are **PASS/FAIL + counts**.

Stand-in: https://meridian-4b89.apps.grok.bot/ Dummy tenant. Not a GaussIQ clone.

## Local

```bash
cd demo-data
npm install
npm run dev
```

Open http://127.0.0.1:4010

On this VM, fixtures persist in local PGlite (`.pglite/`). The published app uses
the platform Postgres database so Salesforce/SAP fixtures survive restarts.

Create / reset / seed against live Jira uses the Atlassian email and API token
entered in the chat form. Tokens are never stored in git. Jira site must be
`https` on `atlassian.net`. Reset/seed only deletes issues labeled `meridian-demo`
in the project key you set.

## Live Jira vs fixture

Same contract as `agent/demo_data/`:

| Mode | When | What happens |
| --- | --- | --- |
| Live Jira | `JIRA_BASE_URL`, `JIRA_EMAIL`, and the Jira API token env var | Create/delete issues labeled `meridian-demo` only |
| Jira-like fixture | any of those unset | Labeled records in the app database |
| Salesforce / SAP / ServiceNow / Zendesk | chat names them, live Jira saved | Opened as labeled Jira issues in that project (`[SAP] …`). Disk fixtures only when no token |

Tokens never go in git.
