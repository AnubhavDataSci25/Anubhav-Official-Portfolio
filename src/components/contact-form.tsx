"use client";

import { useEffect, useState, type FormEvent } from "react";

const services = {
  "technical-writing": "Technical Writing",
  "data-science": "Data Science & ML",
  "ai-automation": "AI Automation",
  other: "Other",
};
const purposes = ["Hiring Opportunity", "Freelance Project", "Collaboration", "General Query"];

export function ContactForm({ email }: { email: string }) {
  const [service, setService] = useState("");
  const [draft, setDraft] = useState("");

  useEffect(() => {
    const selected = new URLSearchParams(location.search).get("service");
    if (selected && Object.hasOwn(services, selected)) setService(selected);
  }, []);

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const subject = `${form.get("purpose")} · ${form.get("service")}`;
    const body = `${form.get("message")}\n\nFrom: ${form.get("name")} (${form.get("email")})`;
    setDraft(`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  }

  return <form className="contact-form" onSubmit={prepare} onChange={() => { if (draft) setDraft(""); }}>
    <div className="form-pair">
      <label>Full name <input name="name" required autoComplete="name" /></label>
      <label>Email address <input name="email" type="email" required autoComplete="email" /></label>
    </div>
    <div className="form-pair">
      <label>Purpose <select name="purpose" required defaultValue="">
        <option value="" disabled>Choose a purpose</option>
        {purposes.map((purpose) => <option key={purpose}>{purpose}</option>)}
      </select></label>
      <label>Service <select name="service" required value={service} onChange={(event) => setService(event.target.value)}>
        <option value="" disabled>Choose a service</option>
        {Object.entries(services).map(([key, title]) => <option value={key} key={key}>{title}</option>)}
      </select></label>
    </div>
    <label>Message <textarea name="message" rows={6} minLength={10} maxLength={500} required /></label>
    <div className="actions">
      <button type="submit" className="button button-primary">Prepare email draft</button>
      {draft && <a className="button button-outline" href={draft}>Open in email app ↗</a>}
    </div>
    <p className="form-help" aria-live="polite">{draft ? "Draft ready. Open it in your email app to send." : "This form prepares a draft in your email app."}</p>
  </form>;
}
