"use client";

import { TicketBoard } from "@/components/TicketBoard";
import { ERIC_DEMO_CHIPS } from "@/lib/demo-data/chips";
import type { TicketPreview } from "@/lib/demo-data/preview";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

const CHIPS = ERIC_DEMO_CHIPS;

const MERIDIAN = "https://meridian-4b89.apps.grok.bot/";
const GREETING =
  "Public chat is dummy fixtures only. Sign in as admin to create or reset tickets, and to Connect Jira or Connect Salesforce for live meridian-demo tickets.\n" +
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
    void fetch("/api/jira-creds", { cache: "no-store" })
      .then((response) => response.json() as Promise<JiraStatus>)
      .then((status) => {
        if (!status || status.error) return;
        setJira(status);
        setJiraForm((current) => ({
          ...current,
          site: status.site || current.site,
          email: status.email || current.email,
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
          username: status.username || current.username,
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
    setSfBusy(true);
    setSfNote("");
    try {
      const response = await fetch("/api/salesforce-creds", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(sfForm),
      });
      const payload = (await response.json()) as SalesforceStatus & { error?: string };
      if (!response.ok) {
        setSfNote(payload.error || "Salesforce did not accept those credentials.");
        return;
      }
      setSalesforce(payload);
      setSfForm((current) => ({ ...current, password: "", token: "" }));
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
        reporter’s symptom. Meridian adds one MERIDIAN-PATH comment and a screenshot. Sign in, then
        Connect Jira or Connect Salesforce. Open{" "}
        <a href={`${MERIDIAN}cases`}>the desk</a>{" "}
        (same window). Labeled <strong>meridian-demo</strong>. Never paste tokens or passwords in
        chat.
      </p>
      {signedIn ? (
        <p className="hint">
          Signed in.{" "}
          <button type="button" className="chip" disabled={loginBusy} onClick={() => void signOut()}>
            Sign out
          </button>
        </p>
      ) : (
        <form className="creds" onSubmit={(event) => void signIn(event)}>
          <label>
            Username
            <input
              value={loginForm.username}
              onChange={(event) =>
                setLoginForm((current) => ({ ...current, username: event.target.value }))
              }
              autoComplete="username"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={loginForm.password}
              onChange={(event) =>
                setLoginForm((current) => ({ ...current, password: event.target.value }))
              }
              autoComplete="current-password"
            />
          </label>
          <div className="creds-actions">
            <button type="submit" disabled={loginBusy}>
              Sign in
            </button>
            <p className={`saved${loginNote ? " fail" : ""}`}>
              {loginNote || "Username is admin. Use the password saved for this app."}
            </p>
          </div>
        </form>
      )}
      {signedIn ? (
        <>
          <form className="creds" onSubmit={(event) => void saveJira(event)}>
            <label>
              Jira site
              <input
                value={jiraForm.site}
                onChange={(event) => setJiraForm((current) => ({ ...current, site: event.target.value }))}
                placeholder="https://your-site.atlassian.net"
                autoComplete="off"
              />
            </label>
            <label>
              Atlassian email
              <input
                value={jiraForm.email}
                onChange={(event) => setJiraForm((current) => ({ ...current, email: event.target.value }))}
                placeholder="you@company.com"
                autoComplete="off"
              />
            </label>
            <label>
              API token
              <input
                type="password"
                value={jiraForm.token}
                onChange={(event) => setJiraForm((current) => ({ ...current, token: event.target.value }))}
                placeholder="Atlassian API token"
                autoComplete="off"
              />
            </label>
            <label>
              Project key
              <input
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
                  : "Dummy Jira until you connect a site, email, and token here."}
                {jiraNote ? ` ${jiraNote}` : ""}
              </p>
            </div>
          </form>
          <form className="creds" onSubmit={(event) => void saveSalesforce(event)}>
            <label>
              Salesforce username
              <input
                value={sfForm.username}
                onChange={(event) => setSfForm((current) => ({ ...current, username: event.target.value }))}
                placeholder="you@example.com"
                autoComplete="off"
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={sfForm.password}
                onChange={(event) => setSfForm((current) => ({ ...current, password: event.target.value }))}
                placeholder="Salesforce password"
                autoComplete="off"
              />
            </label>
            <label>
              Security token
              <input
                type="password"
                value={sfForm.token}
                onChange={(event) => setSfForm((current) => ({ ...current, token: event.target.value }))}
                placeholder="Salesforce security token"
                autoComplete="off"
              />
            </label>
            <label>
              Login host
              <select
                value={sfForm.loginHost}
                onChange={(event) => setSfForm((current) => ({ ...current, loginHost: event.target.value }))}
              >
                <option value="login.salesforce.com">Production · login.salesforce.com</option>
                <option value="test.salesforce.com">Sandbox · test.salesforce.com</option>
              </select>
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
              <p className={`saved${sfNote.includes("not accept") ? " fail" : ""}`}>
                {salesforce.configured
                  ? `Live Salesforce on ${salesforce.loginHost}${salesforce.account ? ` · ${salesforce.account}` : ""}`
                  : "Dummy Salesforce until you connect a username, password, and token here."}
                {sfNote ? ` ${sfNote}` : ""}
              </p>
            </div>
          </form>
        </>
      ) : null}
      <p className="hint">
        Before a client demo: <code>{CHIPS[0]}</code>, then <code>{CHIPS[1]}</code> or{" "}
        <code>{CHIPS[4]}</code>. Same prompt again skips tickets that already exist. Templates only
        — no model per ticket. Sign in first. Max 10 tickets.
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
