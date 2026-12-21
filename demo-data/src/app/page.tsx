"use client";

import { TicketBoard } from "@/components/TicketBoard";
import { ERIC_DEMO_CHIPS } from "@/lib/demo-data/chips";
import type { TicketPreview } from "@/lib/demo-data/preview";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

const CHIPS = ERIC_DEMO_CHIPS;

const MERIDIAN = "https://meridian-4b89.apps.grok.bot/";
const GREETING =
  "Public chat is dummy fixtures only. Sign in as admin. Paste Jira and Salesforce once in the cards, then say Connect. Load chips create labeled meridian-demo tickets.\n" +
  "Never paste an API token or password in this chat. Personal Meridian lab — not affiliated with GaussIQ.";

type ChatResult = {
  question: string;
  route: string;
  answer: string;
  metrics: {
    verdict?: string;
    created?: number;
    skipped?: number;
    open?: number;
    closed?: number;
    total?: number;
    deleted?: number;
    live_jira?: boolean;
    live_salesforce?: boolean;
    llm_per_ticket?: boolean;
  } | null;
  source_label?: string;
  tickets?: TicketPreview[];
};

type Message = {
  role: "user" | "agent";
  text: string;
  result?: ChatResult;
  error?: string;
};

type JiraStatus = {
  configured: boolean;
  site: string;
  email: string;
  projectKey: string;
  account?: string;
  error?: string;
};

type SalesforceStatus = {
  configured: boolean;
  username: string;
  loginHost: string;
  account?: string;
  error?: string;
};

const EMPTY_JIRA: JiraStatus = {
  configured: false,
  site: "",
  email: "",
  projectKey: "MER",
};

const EMPTY_SALESFORCE: SalesforceStatus = {
  configured: false,
  username: "",
  loginHost: "login.salesforce.com",
};

function jiraEmailFromSaved(raw: string): string {
  const email = String(raw || "").trim();
  if (!email.includes("@")) return "";
  if (email.toLowerCase() === "admin") return "";
  return email;
}

export default function Page() {
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [jiraBusy, setJiraBusy] = useState(false);
  const [sfBusy, setSfBusy] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginNote, setLoginNote] = useState("");
  const [loginForm, setLoginForm] = useState({ username: "admin", password: "" });
  const [jira, setJira] = useState<JiraStatus>(EMPTY_JIRA);
  const [jiraForm, setJiraForm] = useState({
    site: "",
    email: "",
    token: "",
    projectKey: "MER",
  });
  const [jiraNote, setJiraNote] = useState("");
  const [salesforce, setSalesforce] = useState<SalesforceStatus>(EMPTY_SALESFORCE);
  const [sfForm, setSfForm] = useState({
    username: "",
    password: "",
    token: "",
    loginHost: "login.salesforce.com",
  });
  const [sfNote, setSfNote] = useState("");
  const transcriptRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<Message[]>([{ role: "agent", text: GREETING }]);

  useEffect(() => {
    void fetch("/api/session", { cache: "no-store" })
      .then((response) => response.json() as Promise<{ signedIn?: boolean }>)
      .then((payload) => setSignedIn(Boolean(payload.signedIn)))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!signedIn) return;
    const timer = window.setTimeout(() => {
      setJiraForm((current) => ({
        ...current,
        email: jiraEmailFromSaved(current.email),
        token: "",
      }));
      setSfForm((current) => ({
        ...current,
        username: current.username.toLowerCase() === "admin" ? "" : current.username,
        password: "",
        token: "",
      }));
    }, 80);
    return () => window.clearTimeout(timer);
  }, [signedIn]);

  useEffect(() => {
    if (!signedIn) return;
    void fetch("/api/jira-creds", { cache: "no-store" })
      .then((response) => response.json() as Promise<JiraStatus>)
      .then((status) => {
        if (!status || status.error) return;
        setJira(status);
        setJiraForm((current) => ({
          ...current,
          site: status.site || current.site,
          email: jiraEmailFromSaved(status.email),
          projectKey: status.projectKey || current.projectKey,
        }));
      })
      .catch(() => undefined);
    void fetch("/api/salesforce-creds", { cache: "no-store" })
      .then((response) => response.json() as Promise<SalesforceStatus>)
      .then((status) => {
        if (!status || status.error) return;
        setSalesforce(status);
        setSfForm((current) => ({
          ...current,
          loginHost: status.loginHost || current.loginHost,
        }));
      })
      .catch(() => undefined);
  }, [signedIn]);

  useEffect(() => {
    const el = transcriptRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, busy]);

  const lastMetrics = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      const metrics = messages[i].result?.metrics;
      if (metrics) return metrics;
    }
    return null;
  }, [messages]);

  async function send(question: string) {
    const text = question.trim();
    if (!text || busy) return;
    setBusy(true);
    setDraft("");
    setMessages((current) => [...current, { role: "user", text }]);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question: text }),
      });
      let payload: ChatResult & { error?: string };
      try {
        payload = (await response.json()) as ChatResult & { error?: string };
      } catch {
        setMessages((current) => [
          ...current,
          {
            role: "agent",
            text: `The chat service returned HTTP ${response.status}.`,
            error: "http",
          },
        ]);
        return;
      }
      if (!response.ok) {
        setMessages((current) => [
          ...current,
          { role: "agent", text: payload.error || "Request failed.", error: payload.error },
        ]);
        return;
      }
      setMessages((current) => [
        ...current,
        { role: "agent", text: payload.answer, result: payload },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        { role: "agent", text: "The chat service is not reachable.", error: "network" },
      ]);
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void send(draft);
  }

  async function saveJira(event: FormEvent) {
    event.preventDefault();
    setJiraBusy(true);
    setJiraNote("");
    try {
      const response = await fetch("/api/jira-creds", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(jiraForm),
      });
      const payload = (await response.json()) as JiraStatus & { error?: string };
      if (!response.ok) {
        setJiraNote(payload.error || "Jira did not accept those credentials.");
        return;
      }
      setJira(payload);
      setJiraForm((current) => ({ ...current, token: "" }));
      setJiraNote(
        payload.account
          ? `Saved. ${payload.account} on ${payload.projectKey}.`
          : "Saved. Token not shown.",
      );
    } catch {
      setJiraNote("Could not reach the credential service.");
    } finally {
      setJiraBusy(false);
    }
  }

  async function saveSalesforce(event: FormEvent) {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const posted = new FormData(form);
    const body = {
      username: String(posted.get("salesforce-username") || "").trim(),
      password: String(posted.get("salesforce-password") || ""),
      token: String(posted.get("salesforce-security-token") || "").trim(),
      loginHost: String(posted.get("salesforce-login-host") || "").trim(),
    };
    setSfBusy(true);
    setSfNote("");
    if (!body.token) {
      setSfNote(
        "Salesforce requires a security token from this IP. Click Security token, paste the current token, then Connect. Password not shown.",
      );
      setSfBusy(false);
      return;
    }
    try {
      const response = await fetch("/api/salesforce-creds", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = (await response.json()) as SalesforceStatus & { error?: string };
      if (!response.ok) {
        if (payload.loginHost) {
          setSfForm((current) => ({ ...current, loginHost: payload.loginHost }));
        }
        setSfNote(payload.error || "Salesforce did not accept those credentials.");
        return;
      }
      setSalesforce(payload);
      setSfForm((current) => ({ ...current, username: "", password: "", token: "" }));
      setSfNote(
        payload.account ? `Saved. ${payload.account}.` : "Saved. Password not shown.",
      );
    } catch {
      setSfNote("Could not reach the credential service.");
    } finally {
      setSfBusy(false);
    }
  }

  async function signIn(event: FormEvent) {
    event.preventDefault();
    setLoginBusy(true);
    setLoginNote("");
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(loginForm),
      });
      const payload = (await response.json()) as { error?: string; signedIn?: boolean };
      if (!response.ok) {
        setLoginNote(payload.error || "Sign-in did not match.");
        return;
      }
      setSignedIn(true);
      setLoginForm((current) => ({ ...current, password: "" }));
    } catch {
      setLoginNote("Could not reach sign-in.");
    } finally {
      setLoginBusy(false);
    }
  }

  async function signOut() {
    setLoginBusy(true);
    try {
      await fetch("/api/logout", { method: "POST" });
    } finally {
      setSignedIn(false);
      setJira(EMPTY_JIRA);
      setSalesforce(EMPTY_SALESFORCE);
      setJiraForm({ site: "", email: "", token: "", projectKey: "MER" });
      setSfForm({ username: "", password: "", token: "", loginHost: "login.salesforce.com" });
      setMessages([{ role: "agent", text: GREETING }]);
      setLoginBusy(false);
    }
  }

  async function clearJira() {
    setJiraBusy(true);
    setJiraNote("");
    try {
      await fetch("/api/jira-creds", { method: "DELETE" });
      setJira(EMPTY_JIRA);
      setJiraForm({ site: "", email: "", token: "", projectKey: "MER" });
      setJiraNote("Live Jira cleared. Dummy tickets still work.");
    } finally {
      setJiraBusy(false);
    }
  }

  async function clearSalesforce() {
    setSfBusy(true);
    setSfNote("");
    try {
      await fetch("/api/salesforce-creds", { method: "DELETE" });
      setSalesforce(EMPTY_SALESFORCE);
      setSfForm({ username: "", password: "", token: "", loginHost: "login.salesforce.com" });
      setSfNote("Live Salesforce cleared. Dummy tickets still work.");
    } finally {
      setSfBusy(false);
    }
  }

  return (
    <main className="shell">
      <p className="kicker">Keyword router · no LLM per ticket</p>
      <h1>Meridian labeled cases</h1>
      <p className="lede">
        Live Jira and Salesforce tickets are filed as customer bugs. The description stays the
        reporter’s symptom. Meridian adds one MERIDIAN-PATH comment and a screenshot. Sign in, paste
        each card once, then Connect. Open{" "}
        <a href={`${MERIDIAN}cases`}>the desk</a>{" "}
        (same window). Labeled <strong>meridian-demo</strong>. Never paste tokens or passwords in
        chat.
      </p>
      {signedIn ? (
        <p className="hint">
          Signed in to this app. Paste Connect Jira (left) and Connect Salesforce (right) once, then
          use the Connect chip. Edit a card only to switch a token.{" "}
          <button type="button" className="chip" disabled={loginBusy} onClick={() => void signOut()}>
            Sign out
          </button>
        </p>
      ) : (
        <section className="connect-card">
          <h2>App sign-in</h2>
          <p className="connect-help">
            This is not Jira and not Salesforce. Username is admin. Use the password saved for this
            app.
          </p>
          <form className="creds" onSubmit={(event) => void signIn(event)} autoComplete="off">
            <label>
              App username
              <input
                name="labeled-cases-admin-user"
                value={loginForm.username}
                onChange={(event) =>
                  setLoginForm((current) => ({ ...current, username: event.target.value }))
                }
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
              />
            </label>
            <label>
              App password
              <input
                name="labeled-cases-admin-pass"
                type="password"
                value={loginForm.password}
                onChange={(event) =>
                  setLoginForm((current) => ({ ...current, password: event.target.value }))
                }
                autoComplete="off"
              />
            </label>
            <div className="creds-actions">
              <button type="submit" disabled={loginBusy}>
                Sign in
              </button>
              <p className={`saved${loginNote ? " fail" : ""}`}>
                {loginNote || "Not an Atlassian or Salesforce login."}
              </p>
            </div>
          </form>
        </section>
      )}
      {signedIn ? (
        <div className="connect-row">
          <section className="connect-card" id="connect-jira">
            <h2>Connect Jira</h2>
            <p className="connect-help">
              Paste site, Atlassian email, and API token once. Never the admin username. The token
              field is an API token, not a password. Later, Connect uses the sealed copy.
            </p>
            <form className="creds" onSubmit={(event) => void saveJira(event)} autoComplete="off">
              <label>
                Jira site
                <input
                  name="jira-site"
                  value={jiraForm.site}
                  onChange={(event) => setJiraForm((current) => ({ ...current, site: event.target.value }))}
                  placeholder="https://your-site.atlassian.net"
                  autoComplete="off"
                />
              </label>
              <label>
                Atlassian email
                <input
                  name="jira-atlassian-email"
                  type="email"
                  value={jiraForm.email}
                  onChange={(event) =>
                    setJiraForm((current) => ({
                      ...current,
                      email:
                        event.target.value.trim().toLowerCase() === "admin"
                          ? ""
                          : event.target.value,
                    }))
                  }
                  placeholder="you@company.com"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  data-1p-ignore="true"
                  data-lpignore="true"
                />
              </label>
              <label>
                Atlassian API token
                <input
                  name="jira-api-token"
                  type="password"
                  value={jiraForm.token}
                  onChange={(event) => setJiraForm((current) => ({ ...current, token: event.target.value }))}
                  placeholder="Atlassian API token"
                  autoComplete="new-password"
                  data-1p-ignore="true"
                  data-lpignore="true"
                />
              </label>
              <label>
                Project key
                <input
                  name="jira-project-key"
                  value={jiraForm.projectKey}
                  onChange={(event) =>
                    setJiraForm((current) => ({ ...current, projectKey: event.target.value }))
                  }
                  placeholder="MER"
                  autoComplete="off"
                />
              </label>
              <div className="creds-actions">
                <button type="submit" disabled={jiraBusy}>
                  Connect Jira
                </button>
                {jira.configured ? (
                  <button type="button" disabled={jiraBusy} onClick={() => void clearJira()}>
                    Clear
                  </button>
                ) : null}
                <p className={`saved${jiraNote.includes("not accept") ? " fail" : ""}`}>
                  {jira.configured
                    ? `Live Jira on ${jira.projectKey}${jira.account ? ` · ${jira.account}` : ""}`
                    : "Dummy Jira until you connect a site, email, and API token here."}
                  {jiraNote ? ` ${jiraNote}` : ""}
                </p>
              </div>
            </form>
          </section>
          <section className="connect-card" id="connect-salesforce">
            <h2>Connect Salesforce</h2>
            <p className="connect-help">
              Paste Salesforce username, Salesforce password, security token, and login host once.
              Password is not the app admin login and not the token. Login host is
              login.salesforce.com, test.salesforce.com, or My Domain from Setup
              (your-domain.my.salesforce.com). Do not paste the Lightning address bar
              (*.lightning.force.com) — that is the UI, not SOAP login. Later, Connect uses the
              sealed copy.
            </p>
            <form className="creds" onSubmit={(event) => void saveSalesforce(event)} autoComplete="off">
              <label>
                Salesforce username
                <input
                  name="salesforce-username"
                  value={sfForm.username}
                  onChange={(event) =>
                    setSfForm((current) => ({
                      ...current,
                      username:
                        event.target.value.trim().toLowerCase() === "admin"
                          ? ""
                          : event.target.value,
                    }))
                  }
                  placeholder="you@example.com"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  data-1p-ignore="true"
                  data-lpignore="true"
                />
              </label>
              <label>
                Salesforce password
                <input
                  name="salesforce-password"
                  type="password"
                  value={sfForm.password}
                  onChange={(event) => setSfForm((current) => ({ ...current, password: event.target.value }))}
                  placeholder="Salesforce password"
                  autoComplete="new-password"
                  data-1p-ignore="true"
                  data-lpignore="true"
                />
              </label>
              <label>
                Security token
                <input
                  name="salesforce-security-token"
                  type="password"
                  value={sfForm.token}
                  onChange={(event) => setSfForm((current) => ({ ...current, token: event.target.value }))}
                  placeholder="Salesforce security token"
                  autoComplete="new-password"
                  data-1p-ignore="true"
                  data-lpignore="true"
                />
              </label>
              <label>
                Login host / My Domain
                <input
                  name="salesforce-login-host"
                  value={sfForm.loginHost}
                  onChange={(event) =>
                    setSfForm((current) => ({ ...current, loginHost: event.target.value }))
                  }
                  placeholder="your-domain.my.salesforce.com"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                />
              </label>
              <div className="creds-actions">
                <button type="submit" disabled={sfBusy}>
                  Connect Salesforce
                </button>
                {salesforce.configured ? (
                  <button type="button" disabled={sfBusy} onClick={() => void clearSalesforce()}>
                    Clear
                  </button>
                ) : null}
                <p className={`saved${!salesforce.configured && sfNote ? " fail" : ""}`}>
                  {salesforce.configured
                    ? `Live Salesforce on ${salesforce.loginHost}${salesforce.account ? ` · ${salesforce.account}` : ""}`
                    : "Dummy Salesforce until you connect a username, password, and token here."}
                  {sfNote ? ` ${sfNote}` : ""}
                </p>
              </div>
            </form>
          </section>
        </div>
      ) : null}
      <p className="hint">
        Before a client demo: paste both cards once, then <code>{CHIPS[0]}</code>,{" "}
        <code>{CHIPS[1]}</code>, then <code>{CHIPS[2]}</code> or <code>{CHIPS[5]}</code>. Same Load
        prompt again skips tickets that already exist. Templates only — no model per ticket. Sign in
        first. Max 10 tickets.
      </p>
      <div className="chips">
        {CHIPS.map((chip) => (
          <button
            key={chip}
            className="chip"
            type="button"
            disabled={busy || !signedIn}
            onClick={() => void send(chip)}
          >
            {chip}
          </button>
        ))}
      </div>
      <section className="transcript" aria-live="polite" ref={transcriptRef}>
        {messages.map((message, index) => {
          const verdict = message.result?.metrics?.verdict;
          const cls =
            message.role === "user"
              ? "msg user"
              : `msg agent${verdict === "PASS" ? " pass" : verdict === "FAIL" ? " fail" : ""}`;
          return (
            <article key={`${message.role}-${index}`} className={cls}>
              {verdict ? (
                <div className={`verdict ${verdict === "PASS" ? "pass" : "fail"}`}>{verdict}</div>
              ) : null}
              <div className="msg-text">
                {verdict && /^(PASS|FAIL)\b/.test(message.text)
                  ? message.text.replace(/^(PASS|FAIL)\s*/, "").replace(/^\n+/, "")
                  : message.text}
              </div>
              {message.result?.metrics ? (
                <div className="counts">
                  <div className="count">
                    <b>{String(message.result.metrics.created ?? 0)}</b>
                    <span>created</span>
                  </div>
                  <div className="count">
                    <b>{String(message.result.metrics.skipped ?? 0)}</b>
                    <span>skipped</span>
                  </div>
                  <div className="count">
                    <b>{String(message.result.metrics.open ?? 0)}</b>
                    <span>open</span>
                  </div>
                  <div className="count">
                    <b>{String(message.result.metrics.closed ?? 0)}</b>
                    <span>closed</span>
                  </div>
                  <div className="count">
                    <b>{String(message.result.metrics.total ?? 0)}</b>
                    <span>labeled</span>
                  </div>
                  <div className="count">
                    <b>{String(message.result.metrics.deleted ?? 0)}</b>
                    <span>deleted</span>
                  </div>
                </div>
              ) : null}
              {message.result?.tickets?.length ? (
                <TicketBoard
                  tickets={message.result.tickets}
                  total={Number(message.result.metrics?.created ?? message.result.tickets.length)}
                />
              ) : null}
            </article>
          );
        })}
        {busy ? <p className="empty">Routing… templates only, no paid model.</p> : null}
      </section>
      <form className="composer" onSubmit={onSubmit}>
        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Reset the meridian env"
          rows={2}
          disabled={busy}
        />
        <button type="submit" disabled={busy || !draft.trim()}>
          Send
        </button>
      </form>
      <p className="foot">
        Dummy tenant. Not affiliated with GaussIQ. Reset/seed only deletes labeled meridian-demo
        records for this visitor. Last open count: {lastMetrics ? String(lastMetrics.open ?? 0) : "—"}.
      </p>
    </main>
  );
}
