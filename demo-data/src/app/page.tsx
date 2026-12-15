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

export default function Page() {
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "agent",
      text:
        "Ask for Jira, Salesforce, SAP, ServiceNow, or Zendesk tickets. All of them are dummy records in this browser.\n" +
        "Each ticket is drawn in that system's layout: keys, status, config fields, comments, and linked evidence.\n" +
        "No Atlassian email or API token. Personal Meridian lab — not affiliated with GaussIQ.",
    },
  ]);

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
        . No live Jira, Salesforce, or SAP accounts. After create, the shared dummy queue is at{" "}
        <a href="/overlay">/overlay</a>
        . The Helios samples on the Meridian desk stay until that app reads this overlay.
      </p>
      <p className="hint">
        Try <code>create 8 salesforce cases with comments, CRM</code>,{" "}
        <code>create 35 jira cases with P0</code>, or{" "}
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
