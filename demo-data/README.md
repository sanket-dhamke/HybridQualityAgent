# Meridian labeled-cases chat

Hosted keyword chat for the **separate demo-data agent** already on `main`.

It does **not** run the UI catalog or Playwright. Templates fill tickets. **No paid
language model per ticket.**

## Exact chat lines

```
Connect
Reset the meridian env
Load Jira 3
Load Jira 6
Load Jira 10
Load Salesforce 3
Load Salesforce 6
Load Salesforce 10
```

Those map to the same create/reset router (skip existing labeled meridian-demo). Max 10 tickets.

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
the platform Postgres database so fixtures survive restarts.

Sign in as username `admin` with `ADMIN_PASSWORD` before create, reset, Connect
Jira, or Connect Salesforce. There is no default password. Public anonymous chat
stays dummy disk fixtures and never calls live Jira or Salesforce. After
sign-in, paste Connect Jira and Connect Salesforce once in the empty per-visitor
forms. The Connect chip then uses those sealed Postgres creds for that visitor.
Username, password, API token, and security token never go in git, compiled UI
defaults, or bound app secrets. Edit a card only to switch tokens. Jira site
must be `https` on `atlassian.net`. Salesforce SOAP login needs username,
password, optional security token, and a login host the visitor pastes
(login.salesforce.com, test.salesforce.com, or a My Domain host). Reset
only deletes labeled `meridian-demo` records for this visitor.

## Live vs fixture

| Mode | When | What happens |
| --- | --- | --- |
| Live Jira | signed in, then Connect Jira in the form (that visitor only) | Create/delete issues labeled `meridian-demo` only |
| Jira-like fixture | signed in, Jira not connected | Labeled records in the app database |
| Live Salesforce | signed in, then Connect Salesforce in the form (that visitor only) | Create/delete Cases mapped for that visitor |
| Salesforce fixture | signed in, Salesforce not connected | Dummy Case-shaped records in the app database |

Tokens and passwords never go in git. Never paste them in chat.
