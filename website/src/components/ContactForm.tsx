"use client";

import { FormEvent, useState } from "react";

export function ContactForm() {
  const [received, setReceived] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    form.reset();
    setReceived(true);
  }

  return (
    <form className="panel" onSubmit={onSubmit} noValidate={false}>
      <p className="eyebrow">Start the conversation</p>
      <h2>How can we help?</h2>
      <label className="field">
        <span>Full name</span>
        <input id="name" type="text" name="name" autoComplete="name" required />
      </label>
      <label className="field">
        <span>Email</span>
        <input id="email" type="email" name="email" autoComplete="email" required />
      </label>
      <label className="field">
        <span>Company</span>
        <input id="company" type="text" name="company" autoComplete="organization" />
      </label>
      <label className="field">
        <span>How can we help?</span>
        <select id="inquiry" name="inquiry" required defaultValue="">
          <option value="" disabled>
            How can we help?
          </option>
          <option>Request a Demo</option>
          <option>Explore GaussIQ</option>
          <option>Investor Inquiry</option>
          <option>Careers</option>
          <option>Other</option>
        </select>
      </label>
      <label className="field">
        <span>Message</span>
        <textarea id="message" name="message" required />
      </label>
      {received ? (
        <p className="form-confirm" role="status">
          Your message was received on this page. It was not sent to GaussIQ or any other service.
        </p>
      ) : null}
      <div className="form-row">
        <button className="btn" type="submit">
          Send Message <span aria-hidden="true">→</span>
        </button>
        <p className="note">
          <svg viewBox="0 0 40 44" aria-hidden="true">
            <path d="M20 2 36 8v12c0 10-6.6 17.5-16 22C10.6 37.5 4 30 4 20V8l16-6Z" />
            <path d="m12 21 5 5 11-12" />
          </svg>
          <span>What you type stays on this page. It is not sent anywhere else.</span>
        </p>
      </div>
    </form>
  );
}
