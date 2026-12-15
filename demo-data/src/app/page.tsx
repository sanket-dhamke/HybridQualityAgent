"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

const CHIPS = [
  "create 100 Jira-like cases",
  "create 20 cases with comments, log, CRM, image",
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
};

type Message = {
  role: "user" | "agent";
  text: string;
  result?: ChatResult;
  error?: string;
};

type SavedCreds = { email: string; site: string; projectKey: string };

function loadSaved(): SavedCreds {
  try {
    const raw = sessionStorage.getItem(STORAGE);
    if (!raw) return { email: "", site: DEFAULT_SITE, projectKey: "MER" };
    const parsed = JSON.parse(raw) as SavedCreds;
    return {
      email: String(parsed.email || ""),
      site: String(parsed.site || DEFAULT_SITE),
      projectKey: String(parsed.projectKey || "MER"),
    };
  } catch {
    return { email: "", site: DEFAULT_SITE, projectKey: "MER" };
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
  const transcriptRef = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "agent",
      text:
        "This chat only routes create / reset / seed for labeled meridian-demo tickets.\n" +
        "Templates fill each case. No paid language model per ticket.\n" +
        "Enter Atlassian email + API token, then try reset Meridian demo.\n" +
        "Dummy tenant. Personal Meridian lab — not affiliated with GaussIQ.",
    },
  ]);

  useEffect(() => {
    const saved = loadSaved();
    setEmail(saved.email);
    setSite(saved.site);
    setProjectKey(saved.projectKey);
    setCredsReady(true);
  }, []);

  useEffect(() => {
    if (!credsReady) return;
    sessionStorage.setItem(STORAGE, JSON.stringify({ email, site, projectKey }));
  }, [credsReady, email, site, projectKey]);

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

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void send(draft);
  }

  return (
    <main className="shell">
      <p className="kicker">Keyword router · no LLM per ticket</p>
      <h1>Meridian labeled cases</h1>
      <p className="lede">
        Hosted create / reset / seed for tickets labeled <strong>meridian-demo</strong>. Same
        four chat lines as <code>python -m agent.demo_data</code>. Stand-in product:{" "}
        <a href={MERIDIAN} target="_blank" rel="noreferrer">
          meridian-4b89.apps.grok.bot
        </a>
        . Live Jira uses the email and API token you enter here — not a Grok Build sign-in.
      </p>
      <form className="creds" onSubmit={(event) => event.preventDefault()}>
        <label>
          Atlassian email
          <input
            ref={emailRef}
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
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
      </form>
      <p className="hint">
        Create a token at{" "}
        <a href="https://id.atlassian.com/manage-profile/security/api-tokens" target="_blank" rel="noreferrer">
          id.atlassian.com
        </a>
        . Email is the Atlassian account email, not the Jira URL. Token stays in this tab and is
        never written to git.
      </p>
      <div className="chips">
        {CHIPS.map((chip) => (
          <button
            key={chip}
            className="chip"
            type="button"
            disabled={busy}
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
              <div>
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
        Dummy tenant. Not affiliated with GaussIQ. Reset/seed only deletes issues labeled
        meridian-demo in the project key you set. Last open count:{" "}
        {lastMetrics ? String(lastMetrics.open ?? 0) : "—"}.
      </p>
    </main>
  );
}
