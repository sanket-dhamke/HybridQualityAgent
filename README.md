# Hybrid quality agent

Personal **reference copy** of a keyword-first hybrid quality agent: intent router, handlers, suite catalog, and rule RCA.

This is a portfolio / interview reference snapshot. It is **not a company product** and not affiliated branding as a product SKU. There are no employer internals and no personal access tokens in this tree. An optional **Meridian** desk (personal GaussIQ-style lab, dummy tenant, **not affiliated with GaussIQ**) can be queried at runtime against the hosted product; the Next.js desk source is not the hybrid-agent client.

The public GitHub Pages lab is a separate demo (console, Allure HTML, GaussIQ dummy-tenant files). Those files are not in this repository. You do not need them to run the agent.

## What it is

The router is keyword / rule based. The first matching rule wins. Numbers always come from:

- handlers reading `agent/fixtures/`
- cited knowledge-base files under `agent/kb/`
- the suite catalog in `agent/fixtures/suites.json`
- live Meridian ticket fields from `GET /api/jira` and `GET /api/jira/case/{id}` (no cache, never sample data as live)
- Meridian UI steps from `agent/kb/ui-catalog.json` (Playwright from the catalog, or a GET fallback)

A language model is **optional rephrase only**. This sample ships with the model off (`agent/summarizer.py`). A model does not pick tools, invent metrics, set RCA, or write UI steps.

## Live Meridian tickets (optional)

Keyword / regex rules answer real-time Jira questions against the hosted Meridian product (or a local desk if you override the URL). **Every ticket question is a no-cache live read** of both:

- `GET /api/jira` — current queue (open and closed)
- `GET /api/jira/case/{id}` — each live case (and the ticket named in the prompt)

Meridian already refreshes from Jira about every 15 seconds. If you create, update, or close a ticket in Jira and then ask the agent, the answer is whatever those two APIs return at that moment:

- who is assigned / assignee (including Unassigned)
- how many cases are open
- who opened / reporter
- current Jira status (open vs closed)
- list live / open / closed tickets
- who closed / resolved
- ticket X should go to whom (live history only, not a GaussIQ clone)
- Sanket Dhamke assigned to which tickets
- should another user take some tickets
- user history / strength from the live queue

Base URL is `MERIDIAN_BASE_URL`, default `https://meridian-4b89.apps.grok.bot`. Set `MERIDIAN_BASE_URL=http://127.0.0.1:3847` for a local desk. If the host is down, the agent says it is **not reachable** and does **not** fake sample desk data as live. If the hosted APIs return `connected: false` or HTTP 401 `unauthorized` (`missing_header`), the agent still answers from that live JSON and does **not** replay Helios sample tickets as Jira.

**Personal Meridian lab — not affiliated with GaussIQ. Dummy tenant.**

The agent never stores Jira tokens. Tokens, if any, stay on the Meridian desk. This connector does not talk to Splunk or Datadog.

## Meridian UI catalog (January Eric walkthrough)

Same idea as the API catalog (`agent/kb/endpoints.json`): named screens, ordered steps, locators, expected result, and an API fallback if the UI is down. The handler does **not** guess clicks.

Inspected on the hosted desk (2026-12-15 IST): there is **no toast**. The catalog “alert” is the existing rose attention banner (`N cases need attention now` plus the triangle icon). Chat says **demo alert from catalog**. No extra fake toast was added to the desk.

**Exact chat lines**

```text
check alert is present on Meridian
how do I get to that alert
is there a toast
```

What you should see:

- `pass` or `fail` first
- catalog screen id + goal (`attention_banner` / `alert present`)
- honesty line: demo alert from catalog — existing attention banner, not a toast
- ordered catalog steps (or Playwright steps that actually ran)
- if Playwright is missing or the UI is down: GET `/` (or the screen’s `api_fallback`) instead of invented locators
- RCA in plain language (`Ruled out` / `Not the cause`)
- cost line: no paid model wrote the steps

`How many alerts are in DataHub?` still hits the DataHub incidents fixture. That is a different catalog.

**Live vs fallback**

| Path | Live | Fixture / fallback |
| --- | --- | --- |
| Attention banner, Open cases, Reset demo, telemetry on CS-4391 | Hosted HTML at `MERIDIAN_BASE_URL` (default `https://meridian-4b89.apps.grok.bot`) | GET the same path and look for catalog strings if Playwright cannot run |
| Live Jira widget empty/checking | Same desk; `Connect Jira` / `Checking Jira…` | `GET /api/jira` — hosted visitor gate is HTTP 401 `unauthorized`, not sample tickets as live |

**Cost:** rules + catalog + Playwright/GET. No paid LLM in this path (not $6–7 per case). Optional model rephrase only after the numbers/result exist (`agent/summarizer.py`, ships off).

Playwright tests are a **separate tree**. Root `pytest` never collects them and never imports Playwright:

```bash
pytest                                          # API + routing, including catalog fallback tests
cd ui && pip install -r requirements.txt
playwright install chromium
pytest                                          # catalog paths only
pytest --alluredir=../reports/allure-ui-catalog # Allure for this suite only
```

API Allure (optional, this suite of tests only when you pass a dir):

```bash
pytest --alluredir=reports/allure-api
```

## Run locally

```bash
git clone https://github.com/sanket-dhamke/HybridQualityAgent.git
cd HybridQualityAgent
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
pytest
```

CLI:

```bash
python -m agent "Which pods are crashing or restarting after OOM?"
python -m agent "check alert is present on Meridian"
python -m agent "how do I get to that alert"
```

## Meridian demo-data agent (separate)

A **separate** hybrid agent whose only job is labeled Meridian demo tickets. It is not mixed into UI verification, Playwright, or the UI step catalog.

Exact chat lines:

```
create 100 Jira-like cases
create 20 cases with comments, log, CRM, image
reset Meridian demo
seed 50 cases then show open count
```

```bash
python -m agent.demo_data "create 100 Jira-like cases"
python -m agent.demo_data "create 20 cases with comments, log, CRM, image"
python -m agent.demo_data "reset Meridian demo"
python -m agent.demo_data "seed 50 cases then show open count"
python -m agent.demo_data.reset
```

The same four lines also work on `python -m agent`. Console answers are **PASS/FAIL + counts**.

Free-form chat also works. Name Jira, Salesforce, SAP, ServiceNow, or Zendesk, plus counts, open/closed, P0–P3, logs/CRM/images, and evidence links. Examples:

```
20 sap / jira / salesforce cases creation
100 jira cases with logs, crm, images, evidence for 30
create 30 sap open, 20 sap closed, 5 closed evidence for 9 open
create 35 jira cases with P0
```

Tickets are still filled from templates (no paid model per ticket). Salesforce, SAP, ServiceNow, and Zendesk are disk fixtures. Jira is live only when credentials are set.

Hosted chat (same four lines, no CLI) lives in `demo-data/`. Local:

```bash
cd demo-data
npm install
npm run dev
```

Rules and templates fill every ticket. **No paid language model per ticket.** Eric’s cost bar: about **2 cents** of CPU to stamp 100 cases vs **$6–7** if a model wrote each one.

| Mode | When | What happens |
| --- | --- | --- |
| Live Jira | `JIRA_BASE_URL`, `JIRA_EMAIL`, and the Jira API token env var are set | Create/delete issues labeled `meridian-demo` only. Token stays in the environment, never git. |
| Jira-like fixture | any of those unset | Jira-shaped JSON under `agent/demo_data/store/` |
| Salesforce / SAP | chat names them, or a full demo reset | Disk fixtures only. No Salesforce or SAP account. |

Reset is **idempotent** and touches **labeled `meridian-demo` records only**. Stand-in product: https://meridian-4b89.apps.grok.bot/ Dummy tenant. Not a GaussIQ clone. Dummy customer names only.

Details: `agent/demo_data/README.md` and `agent/kb/demo_data.md`.

Lab login in fixtures is fictional `emuser` / `empass`. Charts, asset counts, and ingest runs are simulated.

## Layout

- `agent/` — router, handlers, RCA engine, security engine, KB, recipes, fixtures
- `agent/demo_data/` — separate create/reset/seed agent (templates, adapters, reset)
- `agent/kb/ui-catalog.json` — Meridian UI screens, locators, steps, API fallbacks
- `tests/` — pytest for routing, RCA, security, app health, demo-data factory/reset, and UI-catalog routes (no Playwright)
- `ui/` — Playwright catalog tests (`ui/pytest.ini`, `ui/tests`, `ui/agent.md`). Never mixed into `tests/`
- `requirements.txt` — pytest

## Honesty

Chat suite results replay `agent/fixtures/suites.json` (same smoke / sanity / regression markers). They are catalog reads, not a live pytest spawn.
