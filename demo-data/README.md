# Meridian labeled-cases chat

Hosted keyword chat for the **separate demo-data agent** already on `main`
(`python -m agent.demo_data` and the create / reset / seed router entries).

It does **not** run the UI catalog or Playwright. Templates fill tickets. **No paid
language model per ticket.**

## Exact chat lines

```
Reset the meridian env
Load Jira simple 10 with ten engineers
Load Jira complex 10 with comments, telemetry, and CRM
Load Jira and Salesforce ingestion with ten engineers
```

Those map to the same create/reset/seed router (skip existing labeled meridian-demo). Older lines still work:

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

Sign in as username `admin` with `ADMIN_PASSWORD` before create, seed,
reset, or Connect Jira. There is no default password. Public anonymous chat stays dummy disk fixtures and never
calls live Jira. After sign-in, Connect Jira with a site, email, and API token in
the form (per visitor) — tokens are never stored in git and must never be pasted
in chat. Jira site must be `https` on `atlassian.net`. Reset/seed only deletes
issues labeled `meridian-demo` in the project key you set.

## Live Jira vs fixture

Same contract as `agent/demo_data/`:

| Mode | When | What happens |
| --- | --- | --- |
| Live Jira | signed in, then Connect Jira in the form (that visitor only) | Create/delete issues labeled `meridian-demo` only |
| Jira-like fixture | signed in, Jira not connected | Labeled records in the app database |
| Salesforce / SAP / ServiceNow / Zendesk | signed-in chat names them | Dummy native tickets (disk fixtures). Not a GaussIQ clone |

Tokens never go in git. Never paste an API token in chat.
