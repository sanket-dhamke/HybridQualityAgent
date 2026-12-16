"use client";

import { TicketBoard } from "@/components/TicketBoard";
import type { TicketPreview } from "@/lib/demo-data/preview";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

const CHIPS = [
  "create 100 Jira-like cases",
  "20 sap / jira / salesforce cases creation",
  "100 jira cases with logs, crm, images, evidence for 30",
  "create 30 sap open, 20 sap closed, 5 closed evidence for 9 open",
  "create 8 salesforce cases with comments, CRM",
  "create 35 sap tickets",
  "create 35 jira cases with P0",
  "create 12 servicenow incidents",
  "create 10 jira tickets with details and dependencies",
  "reset Meridian demo",
  "seed 50 cases then show open count",
];

const MERIDIAN = "https://meridian-4b89.apps.grok.bot/";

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

export default function Page() {
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [jiraBusy, setJiraBusy] = useState(false);
  const [jira, setJira] = useState<JiraStatus>({
    configured: false,
    site: "",
    email: "",
    projectKey: "MER",
  });
  const [jiraForm, setJiraForm] = useState({
    site: "",
    email: "",
    token: "",
    projectKey: "MER",
  });
  const [jiraNote, setJiraNote] = useState("");
  const transcriptRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "agent",
      text:
        "Ask for Jira, Salesforce, SAP, ServiceNow, or Zendesk tickets. Each one is drawn in that system’s layout with its logo, comments, CRM, support engineer, work log, screenshot, and linked evidence.\n" +
        "Save a Jira site, email, and API token below, then say “create 10 jira tickets with details and dependencies” to open real meridian-demo issues on your Atlassian site. Salesforce/SAP/ServiceNow/Zendesk stay dummy native tickets. Personal Meridian lab — not affiliated with GaussIQ.",
    },
  ]);

  useEffect(() => {
    void fetch("/api/jira-creds", { cache: "no-store" })
      .then((response) => response.json() as Promise<JiraStatus>)
      .then((status) => {
        setJira(status);
        setJiraForm((current) => ({
          ...current,
          site: status.site || current.site,
          email: status.email || current.email,
          projectKey: status.projectKey || current.projectKey,
        }));
      })
      .catch(() => undefined);
  }, []);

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
      const payload = (await response.json()) as ChatResult & { error?: string };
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

  async function clearJira() {
    setJiraBusy(true);
    setJiraNote("");
    try {
      await fetch("/api/jira-creds", { method: "DELETE" });
      setJira({ configured: false, site: "", email: "", projectKey: "MER" });
      setJiraNote("Live Jira cleared. Dummy tickets still work.");
    } finally {
      setJiraBusy(false);
    }
  }

  return (
    <main className="shell">
      <p className="kicker">Keyword router · no LLM per ticket</p>
      <h1>Meridian labeled cases</h1>
      <p className="lede">
        Dummy Salesforce, SAP, ServiceNow, and Zendesk tickets use that system’s layout, logo,
        comments, CRM, support engineer, work log, and attachments. Jira can be dummy or live.
        Open{" "}
        <a href={`${MERIDIAN}cases`}>the desk</a>. Labeled <strong>meridian-demo</strong>.
      </p>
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
            Save Jira
          </button>
          {jira.configured ? (
            <button type="button" disabled={jiraBusy} onClick={() => void clearJira()}>
              Clear
            </button>
          ) : null}
          <p className={`saved${jiraNote.includes("not accept") ? " fail" : ""}`}>
            {jira.configured
              ? `Live Jira on ${jira.projectKey}${jira.account ? ` · ${jira.account}` : ""}`
              : "Dummy Jira until you save a token."}
            {jiraNote ? ` ${jiraNote}` : ""}
          </p>
        </div>
      </form>
      <p className="hint">
        Try <code>create 10 jira tickets with details and dependencies</code>,{" "}
        <code>create 8 salesforce cases with comments, CRM</code>, or{" "}
        <code>create 30 sap open, 20 sap closed, 5 closed evidence for 9 open</code>.
      </p>
      <div className="chips">
        {CHIPS.map((chip) => (
          <button key={chip} className="chip" type="button" disabled={busy} onClick={() => void send(chip)}>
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
          placeholder="reset Meridian demo"
          rows={2}
          disabled={busy}
        />
        <button type="submit" disabled={busy || !draft.trim()}>
          Send
        </button>
      </form>
      <p className="foot">
        Dummy tenant. Not affiliated with GaussIQ. Reset/seed only deletes labeled meridian-demo
        records in this browser. Last open count: {lastMetrics ? String(lastMetrics.open ?? 0) : "—"}.
      </p>
    </main>
  );
}
