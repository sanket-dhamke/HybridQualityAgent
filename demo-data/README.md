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
API tokens, consumer keys, and consumer secrets never go in git, compiled UI
defaults, or bound app secrets. Edit a card only to switch credentials. Jira site
must be `https` on `atlassian.net`. Salesforce is described below. Reset
only deletes labeled `meridian-demo` records for this visitor.

## Connect Salesforce

The app signs in with the OAuth 2.0 client credentials flow. It needs an External
Client App in the org, not a username, password, or security token.

1. Setup > App Manager > New External Client App. Set Distribution State to Local.
2. Select Enable OAuth. The callback URL is required but unused:
   `https://login.salesforce.com/services/oauth2/success`. Add only the scope
   "Manage user data via APIs (api)".
3. Select Enable Client Credentials Flow, then Create.
4. On the Policies tab, select Enable Client Credentials Flow again and set Run As
   to a user who can create, edit, and delete Cases.
5. Paste the My Domain host, Consumer Key, and Consumer Secret in the form.

The host must be a Salesforce My Domain host. A pasted Lightning or Setup address is
changed to its My Domain host. Redirects are refused. Dummy Salesforce tickets stay
until Connect succeeds.

## Tests

```bash
npm test
npm run build
```

`npm test` runs against a fake Salesforce server on localhost. It never calls Salesforce.

## Live vs fixture

| Mode | When | What happens |
| --- | --- | --- |
| Live Jira | signed in, then Connect Jira in the form (that visitor only) | Create/delete issues labeled `meridian-demo` only |
| Jira-like fixture | signed in, Jira not connected | Labeled records in the app database |
| Live Salesforce | signed in, then Connect Salesforce in the form (that visitor only) | Create/delete Cases mapped for that visitor |
| Salesforce fixture | signed in, Salesforce not connected | Dummy Case-shaped records in the app database |

Tokens and passwords never go in git. Never paste them in chat.
