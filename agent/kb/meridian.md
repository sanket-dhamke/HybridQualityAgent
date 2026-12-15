# Personal Meridian lab (live desk)

Meridian is Sanket Dhamke's personal GaussIQ-style execution-intelligence lab for demos. It is **not affiliated with GaussIQ**. Dummy tenant.

This agent does not clone a GaussIQ UI and does not rename Meridian to GaussIQ. It only reads two HTTP APIs on the hosted product (or a local desk if `MERIDIAN_BASE_URL` is set):

- `GET /api/jira` — live queue links (`connected`, `caseId`, `key`, `url`, `status`, `assignee`, `reporter`) or a visitor-gate body (`error`, `reason`)
- `GET /api/jira/case/{id}` — one ticket (`connected`, `linked`, `key`, `url`, `status`, `assignee`, `reporter`, `summary`, `comments`, `files`, `knowledge`, `telemetry`)

Base URL is `MERIDIAN_BASE_URL`, default `https://meridian-4b89.apps.grok.bot`. Point it at `http://127.0.0.1:3847` for a local desk. Every ticket question hits both APIs with `Cache-Control: no-cache` (no stored queue). Case ids and Jira keys (including `SCRUM-1`) from the live queue are hydrated with `/api/jira/case/{id}` so open count, assignee, who a ticket should go to, load, and user history/strength match Jira at that moment (Meridian itself refreshes about every 15s). Recommendations use only people named on the live tickets. If the host is not reachable, say so — never replay sample desk data as live. If the host answers `connected: false` or HTTP 401 `unauthorized` / `missing_header`, say Jira is not connected and still do not substitute sample tickets.

UI verification uses `agent/kb/ui-catalog.json` (same idea as `agent/kb/endpoints.json`). Chat such as “check alert is present on Meridian” or “how do I get to that alert” runs those ordered steps — Playwright from the catalog, not guessed clicks. If Playwright or the UI is down, the handler GETs the catalog `api_fallback` path. The hosted desk has no toast; the catalog “alert” is the existing attention banner. Chat says **demo alert from catalog**. Playwright tests live in `ui/tests` with their own `pytest.ini` and are never mixed into the API tree.

Jira tokens are never stored in this repository. This connector does not talk to Splunk or Datadog.
