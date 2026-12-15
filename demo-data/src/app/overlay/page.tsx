"use client";

import { TicketBoard } from "@/components/TicketBoard";
import type { TicketPreview } from "@/lib/demo-data/preview";
import Link from "next/link";
import { useEffect, useState } from "react";

const MERIDIAN = "https://meridian-4b89.apps.grok.bot/";

export default function OverlayPage() {
  const [tickets, setTickets] = useState<TicketPreview[]>([]);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stop = false;
    async function load() {
      try {
        const response = await fetch("/api/overlay", { cache: "no-store" });
        const body = (await response.json()) as {
          tickets?: TicketPreview[];
          updatedAt?: string | null;
          error?: string;
        };
        if (stop) return;
        if (!response.ok) {
          setError(body.error || "Could not load dummy tickets.");
          return;
        }
        setError(null);
        setTickets(body.tickets || []);
        setUpdatedAt(body.updatedAt || null);
      } catch {
        if (!stop) setError("Could not load dummy tickets.");
      }
    }
    load();
    const timer = window.setInterval(load, 8000);
    return () => {
      stop = true;
      window.clearInterval(timer);
    };
  }, []);

  return (
    <main className="shell">
      <p className="kicker">Dummy overlay · no live Jira</p>
      <h1>Meridian demo queue</h1>
      <p className="lede">
        These are the dummy Jira, Salesforce, SAP, ServiceNow, and Zendesk tickets last created in{" "}
        <Link href="/">labeled-cases chat</Link>. Stand-in desk:{" "}
        <a href={MERIDIAN} target="_blank" rel="noreferrer">
          meridian-4b89.apps.grok.bot
        </a>
        . Helios sample cases (CS-4390…) stay on that desk until it reads this overlay.
      </p>
      {error ? <p className="error">{error}</p> : null}
      {updatedAt && !tickets.length ? (
        <p className="empty">No dummy tickets yet. Create some in chat, then refresh.</p>
      ) : null}
      {tickets.length ? <TicketBoard tickets={tickets} total={tickets.length} /> : null}
    </main>
  );
}
