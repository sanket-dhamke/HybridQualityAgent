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

A language model is **optional rephrase only**. This sample ships with the model off (`agent/summarizer.py`). A model does not pick tools, invent metrics, or set RCA.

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
```

Lab login in fixtures is fictional `emuser` / `empass`. Charts, asset counts, and ingest runs are simulated.

## Layout

- `agent/` — router, handlers, RCA engine, security engine, KB, recipes, fixtures
- `tests/` — pytest for routing, RCA, security, and app health
- `requirements.txt` — pytest

## Honesty

Chat suite results replay `agent/fixtures/suites.json` (same smoke / sanity / regression markers). They are catalog reads, not a live pytest spawn.
