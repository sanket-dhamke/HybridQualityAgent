# Meridian demo-data agent

Separate hybrid agent. **Only** job: create N cases and reset/seed labeled Meridian demo data from chat. Not the UI-verification catalog. Not Playwright.

Templates + deterministic generators. **No paid LLM per ticket.**

## Exact chat lines

```
create 100 Jira-like cases
create 20 cases with comments, log, CRM, image
reset Meridian demo
seed 50 cases then show open count
```

```bash
python -m agent.demo_data "create 100 Jira-like cases"
python -m agent.demo_data.reset
# same four lines also work on the main router:
python -m agent "seed 50 cases then show open count"
```

Console answer is **PASS/FAIL + counts** (created, open, closed, labeled total).

## Live Jira vs fixture

| Mode | When | What happens |
| --- | --- | --- |
| Live Jira | `JIRA_BASE_URL`, `JIRA_EMAIL`, and the Jira API token env var are all set | Create/delete issues labeled `meridian-demo` only |
| Jira-like fixture | any of those unset | Jira-shaped JSON in `agent/demo_data/store/` |
| Salesforce / SAP / ServiceNow / Zendesk | chat names them while live Jira is set | Opened as labeled Jira issues (`[SAP]`) so Meridian can list them after Connect Jira. Disk fixtures when JIRA_* is unset |

Tokens never go in git. Reset is idempotent and ignores unlabeled records.

Stand-in: https://meridian-4b89.apps.grok.bot/ Dummy tenant. Not a GaussIQ clone.

Hosted chat (same four lines plus free-form, no CLI): `demo-data/` in this repo.

Free-form examples (Jira, Salesforce, SAP, plus ServiceNow and Zendesk fixtures):

```
20 sap / jira / salesforce cases creation
100 jira cases with logs, crm, images, evidence for 30
create 30 sap open, 20 sap closed, 5 closed evidence for 9 open
create 35 jira cases with P0
create 12 servicenow incidents
make 8 zendesk tickets with comments
```

## Cost

Eric’s bar: about **2 cents** of CPU to stamp 100 tickets from templates vs **$6–7** if a paid model wrote each one. This agent never calls a model per ticket.
