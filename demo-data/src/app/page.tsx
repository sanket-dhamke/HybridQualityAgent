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
  "reset Meridian demo",
  "seed 50 cases then show open count",
];

const MERIDIAN = "https://meridian-4b89.apps.grok.bot/";
const STORAGE = "labeled-cases-jira";
const DEFAULT_SITE = "https://sanketdhamke.atlassian.net";

type ChatResult = {
  question: string;
  route: string;
  answer: string;
  need_credentials?: boolean;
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

type SavedCreds = { email: string; site: string; projectKey: string; token?: string };

function loadSaved(): SavedCreds {
  try {
    const raw = sessionStorage.getItem(STORAGE);
    if (!raw) return { email: "", site: DEFAULT_SITE, projectKey: "MER", token: "" };
    const parsed = JSON.parse(raw) as SavedCreds;
    return {
      email: String(parsed.email || ""),
      site: String(parsed.site || DEFAULT_SITE),
      projectKey: String(parsed.projectKey || "MER"),
      token: String(parsed.token || ""),
    };
  } catch {
    return { email: "", site: DEFAULT_SITE, projectKey: "MER", token: "" };
  }
}

export default function Page() {
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [site, setSite] = useState(DEFAULT_SITE);
  const [projectKey, setProjectKey] = useState("MER");
  const [credsReady, setCredsReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNote, setSavedNote] = useState("");
  const [savedOk, setSavedOk] = useState(false);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "agent",
      text:
        "Ask for Jira, Salesforce, SAP, ServiceNow, or Zendesk tickets. Dummy records are fine.\n" +
        "Each ticket is drawn in that system's layout: keys, status, config fields, comments, and linked evidence.\n" +
        "Save Atlassian email + token only if you also want live Jira. Personal Meridian lab — not affiliated with GaussIQ.",
    },
  ]);

  useEffect(() => {
    const saved = loadSaved();
    setEmail(saved.email);
    setSite(saved.site);
    setProjectKey(saved.projectKey);
    setToken(saved.token || "");
    setCredsReady(true);
  }, []);

  useEffect(() => {
    if (!credsReady) return;
    sessionStorage.setItem(STORAGE, JSON.stringify({ email, site, projectKey, token }));
  }, [credsReady, email, site, projectKey, token]);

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
        body: JSON.stringify({
          question: text,
          email,
          token,
          site,
          projectKey,
        }),
      });
      const payload = (await response.json()) as ChatResult & { error?: string };
      if (!response.ok) {
        setMessages((current) => [
          ...current,
          { role: "agent", text: payload.error || "Request failed.", error: payload.error },
        ]);
        return;
      }
      if (payload.need_credentials) {
        emailRef.current?.focus();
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

  async function saveCreds() {
    if (saving || busy) return;
    setSaving(true);
    setSavedNote("");
    setSavedOk(false);
    try {
      const response = await fetch("/api/jira/save", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, token, site, projectKey }),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        account?: string;
        projectKey?: string;
        projectOk?: boolean;
        labeled?: number;
        error?: string;
      };
      if (!response.ok || payload.ok === false) {
        setSavedOk(false);
        setSavedNote(payload.error || "Could not save those Jira details.");
        setMessages((current) => [
          ...current,
          { role: "agent", text: payload.error || "Could not save those Jira details." },
        ]);
        return;
      }
      const labeled = Number(payload.labeled || 0);
      const note = payload.projectOk
        ? `Saved for ${payload.account}. Project ${payload.projectKey} has ${labeled} meridian-demo issue${labeled === 1 ? "" : "s"}.` +
          (labeled === 0 ? " Reset will remove 0 until you create some." : " Reset will remove only those labeled issues.")
        : payload.error || "Saved, but check the project key.";
      setSavedOk(Boolean(payload.projectOk));
      setSavedNote(note);
      setMessages((current) => [...current, { role: "agent", text: note }]);
    } catch {
      setSavedOk(false);
      setSavedNote("Could not reach the save endpoint.");
    } finally {
      setSaving(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void send(draft);
  }

  function onSave(event: FormEvent) {
    event.preventDefault();
    void saveCreds();
  }

  return (
    <main className="shell">
      <p className="kicker">Keyword router · no LLM per ticket</p>
      <h1>Meridian labeled cases</h1>
      <p className="lede">
        Dummy tickets for a customer demo: Jira, Salesforce, SAP, ServiceNow, and Zendesk, each in
        that product's look (key, status lozenge, config fields, logos, linked evidence). Labeled{" "}
        <strong>meridian-demo</strong>. Stand-in:{" "}
        <a href={MERIDIAN} target="_blank" rel="noreferrer">
          meridian-4b89.apps.grok.bot
        </a>
        . Save is optional — only for writing the same records into a live Jira project.
      </p>
      <form className="creds" onSubmit={onSave}>
        <label>
          Atlassian email
          <input
            ref={emailRef}
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
          />
        </label>
        <label>
          API token
          <input
            type="password"
            autoComplete="off"
            value={token}
            onChange={(event) => setToken(event.target.value)}
            placeholder="Atlassian API token"
            required
          />
        </label>
        <label>
          Jira site
          <input
            type="url"
            value={site}
            onChange={(event) => setSite(event.target.value)}
            placeholder={DEFAULT_SITE}
          />
        </label>
        <label>
          Project key
          <input
            value={projectKey}
            onChange={(event) => setProjectKey(event.target.value.toUpperCase())}
            placeholder="MER"
          />
        </label>
        <div className="creds-actions">
          <button type="submit" disabled={saving || busy || !email.trim() || !token.trim()}>
            {saving ? "Saving…" : "Save"}
          </button>
          {savedNote ? <p className={savedOk ? "saved" : "saved fail"}>{savedNote}</p> : null}
        </div>
      </form>
      <p className="hint">
        Try <code>create 8 salesforce cases with comments, CRM</code> or{" "}
        <code>create 30 sap open, 20 sap closed, 5 closed evidence for 9 open</code>. Save is only
        needed for live Jira. Token at{" "}
        <a href="https://id.atlassian.com/manage-profile/security/api-tokens" target="_blank" rel="noreferrer">
          id.atlassian.com
        </a>
        . Email is the Atlassian account email, not the Jira URL. Token stays in this tab and is
        never written to git. Reset removes 0 when that project has no meridian-demo issues yet —
        create first.
      </p>
      <div className="chips">
        {CHIPS.map((chip) => (
          <button
            key={chip}
            className="chip"
            type="button"
            disabled={busy || saving}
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
          placeholder="reset Meridian demo"
          rows={2}
          disabled={busy || saving}
        />
        <button type="submit" disabled={busy || saving || !draft.trim()}>
          Send
        </button>
      </form>
      <p className="foot">
        Dummy tenant. Not affiliated with GaussIQ. Reset/seed only deletes issues labeled
        meridian-demo in the project key you set. Last open count:{" "}
        {lastMetrics ? String(lastMetrics.open ?? 0) : "—"}.
      </p>
    </main>
  );
}
