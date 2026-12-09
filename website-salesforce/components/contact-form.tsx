"use client";

import { FormEvent, useState } from "react";
import { useSearchParams } from "next/navigation";

const TOPICS = [
  { id: "demo", label: "Request a Demo", email: "hello@gaussiq.com" },
  { id: "explore", label: "Explore GaussIQ", email: "hello@gaussiq.com" },
  { id: "investor", label: "Investor Inquiry", email: "investors@gaussiq.com" },
  { id: "careers", label: "Careers", email: "careers@gaussiq.com" },
  { id: "other", label: "Other", email: "hello@gaussiq.com" },
];

export function ContactForm() {
  const params = useSearchParams();
  const requested = params.get("topic") || "demo";
  const [topic, setTopic] = useState(TOPICS.some((item) => item.id === requested) ? requested : "demo");
  const [notice, setNotice] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const chosen = TOPICS.find((item) => item.id === topic) ?? TOPICS[0];
    const name = String(data.get("name") || "");
    const email = String(data.get("email") || "");
    const company = String(data.get("company") || "");
    const message = String(data.get("message") || "");
    const body = `Name: ${name}\nEmail: ${email}\nCompany: ${company}\nTopic: ${chosen.label}\n\n${message}`;
    const href = `mailto:${chosen.email}?subject=${encodeURIComponent(chosen.label)}&body=${encodeURIComponent(body)}`;
    setNotice(`Your email app should open a message to ${chosen.email}. If it does not, send the note there directly. You will hear from a member of the GaussIQ leadership team.`);
    window.location.href = href;
  }

  return (
    <form onSubmit={onSubmit}>
      <label htmlFor="name">Full name</label>
      <input id="name" name="name" required autoComplete="name" />
      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" required autoComplete="email" />
      <label htmlFor="company">Company</label>
      <input id="company" name="company" required autoComplete="organization" />
      <label htmlFor="topic">How can we help?</label>
      <select id="topic" name="topic" value={topic} onChange={(event) => setTopic(event.target.value)}>
        {TOPICS.map((item) => (
          <option key={item.id} value={item.id}>{item.label}</option>
        ))}
      </select>
      <label htmlFor="message">Message</label>
      <textarea id="message" name="message" required />
      <button className="btn btn-primary" type="submit">Send message</button>
      <p className="form-note">You’ll hear directly from a member of the GaussIQ leadership team.</p>
      {notice ? <p className="form-note" role="status">{notice}</p> : null}
    </form>
  );
}
