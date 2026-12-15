"use client";

import { useMemo, useState } from "react";
import type { TicketPreview } from "@/lib/demo-data/preview";

function Mark({ adapter }: { adapter: string }) {
  if (adapter === "salesforce") {
    return (
      <svg viewBox="0 0 32 32" className="tk-mark" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#0176D3" />
        <circle cx="12" cy="14" r="6" fill="#fff" />
        <circle cx="20" cy="14" r="6" fill="#fff" />
        <circle cx="16" cy="20" r="6" fill="#fff" />
      </svg>
    );
  }
  if (adapter === "sap") {
    return (
      <svg viewBox="0 0 32 32" className="tk-mark" aria-hidden="true">
        <rect width="32" height="32" rx="6" fill="#0A6ED1" />
        <text x="16" y="21" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">
          SAP
        </text>
      </svg>
    );
  }
  if (adapter === "servicenow") {
    return (
      <svg viewBox="0 0 32 32" className="tk-mark" aria-hidden="true">
        <rect width="32" height="32" rx="16" fill="#81B5A1" />
        <circle cx="16" cy="16" r="7" fill="#fff" />
        <circle cx="16" cy="16" r="3" fill="#293E40" />
      </svg>
    );
  }
  if (adapter === "zendesk") {
    return (
      <svg viewBox="0 0 32 32" className="tk-mark" aria-hidden="true">
        <rect width="32" height="32" rx="6" fill="#17494D" />
        <path d="M8 8h7l9 16h-7L8 8zm9 0h7v7h-7V8zM8 17h7v7H8v-7z" fill="#fff" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" className="tk-mark" aria-hidden="true">
      <rect width="32" height="32" rx="6" fill="#0052CC" />
      <path d="M9 16.5 14 21l9-11" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function TicketBoard({ tickets, total }: { tickets: TicketPreview[]; total?: number }) {
  const [open, setOpen] = useState(false);
  const shown = open ? tickets : tickets.slice(0, 8);
  const grouped = useMemo(() => {
    const map = new Map<string, TicketPreview[]>();
    for (const ticket of shown) {
      const list = map.get(ticket.adapter) || [];
      list.push(ticket);
      map.set(ticket.adapter, list);
    }
    return [...map.entries()];
  }, [shown]);
  if (!tickets.length) return null;
  const rest = Math.max((total ?? tickets.length) - shown.length, 0);

  return (
    <div className="tk-board">
      {grouped.map(([adapter, rows]) => (
        <section key={adapter} className="tk-group">
          <header className="tk-group-head">
            <Mark adapter={adapter} />
            <div>
              <p className="tk-system">{rows[0].system}</p>
              <p className="tk-sub">Dummy tenant · {rows.length} in this view</p>
            </div>
          </header>
          <div className="tk-grid">
            {rows.map((ticket) => (
              <article key={`${ticket.adapter}-${ticket.key}`} className={`tk-card tk-${ticket.adapter}`}>
                <div className="tk-card-head">
                  <Mark adapter={ticket.adapter} />
                  <span className="tk-key">{ticket.adapter === "zendesk" ? `#${ticket.key}` : ticket.key}</span>
                  <span className={`tk-status ${ticket.open ? "open" : "closed"}`}>{ticket.status}</span>
                </div>
                <h3>{ticket.summary}</h3>
                <p className="tk-meta">
                  {ticket.account} · {ticket.priority}
                </p>
                <dl>
                  {ticket.fields.slice(0, 5).map((field) => (
                    <div key={field.label}>
                      <dt>{field.label}</dt>
                      <dd>{field.value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="tk-body">{ticket.description}</p>
                {ticket.links.length ? (
                  <ul className="tk-links">
                    {ticket.links.map((link) => (
                      <li key={`${link.kind}-${link.key}`}>{link.note}</li>
                    ))}
                  </ul>
                ) : null}
                {ticket.comments.length ? (
                  <div className="tk-comments">
                    {ticket.comments.map((comment, index) => (
                      <p key={`${comment.author}-${index}`}>
                        <strong>{comment.author}</strong> {comment.body}
                      </p>
                    ))}
                  </div>
                ) : null}
                <p className="tk-flags">
                  {ticket.hasLog ? "Work log attached" : null}
                  {ticket.hasLog && ticket.hasImage ? " · " : null}
                  {ticket.hasImage ? "Screenshot attached" : null}
                </p>
              </article>
            ))}
          </div>
        </section>
      ))}
      {tickets.length > 8 ? (
        <button type="button" className="tk-more" onClick={() => setOpen((value) => !value)}>
          {open ? "Show fewer tickets" : `Show more of this queue (${tickets.length} rendered)`}
        </button>
      ) : null}
      {rest > 0 ? <p className="tk-rest">{rest} more labeled tickets were created and not drawn here.</p> : null}
    </div>
  );
}
