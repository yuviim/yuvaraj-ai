"use client";
import React from "react";

const TOPICS = ["A role", "Architecture advice", "Exasol", "Speaking", "Something else"];

// There is no mail backend: the form composes an email in the visitor's own mail app.
export function ContactForm({ email }: { email: string }) {
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) || "").trim();
    const subject = `${get("topic")}: ${get("name")}${get("company") ? ", " + get("company") : ""}`;
    const signature = [get("name"), get("company")].filter(Boolean).join(", ");
    const body = `${get("message")}\n\n${signature}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: "28px", paddingTop: "40px" }}>
      <div className="stack" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "28px" }}>
        <div className="field">
          <label htmlFor="name" className="lab">Name</label>
          <input id="name" name="name" type="text" autoComplete="name" required />
        </div>
        <div className="field">
          <label htmlFor="company" className="lab">Company</label>
          <input id="company" name="company" type="text" autoComplete="organization" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="topic" className="lab">What it&rsquo;s about</label>
        <select id="topic" name="topic">{TOPICS.map((t) => <option key={t}>{t}</option>)}</select>
      </div>
      <div className="field">
        <label htmlFor="message" className="lab">Message</label>
        <textarea id="message" name="message" rows={5} required />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px 28px" }}>
        <button type="submit" className="btn btn-pri" style={{ height: "52px", padding: "0 32px", fontSize: "16px" }}>Write the email</button>
        <span className="muted" style={{ fontSize: "14px" }}>Opens in your email app, ready to send.</span>
      </div>
    </form>
  );
}
