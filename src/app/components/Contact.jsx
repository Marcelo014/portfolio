"use client";

import { useState } from "react";
import Section from "./Section";

const EMPTY = { name: "", email: "", message: "", website: "" };
const MESSAGE_MAX = 5000; // matches the server limit in api/contact/route.js

const fieldClass =
  "bg-surface border border-border rounded-xl px-4 py-3 text-text placeholder:text-muted/70 focus:outline-none focus:border-moss transition-colors";

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState(null);
  const [errorText, setErrorText] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setStatus("success");
        setForm(EMPTY);
        return;
      }
      const data = await res.json().catch(() => ({}));
      setErrorText(res.status === 400 && data.error ? data.error : "Something went wrong. Try again.");
    } catch {
      setErrorText("Something went wrong. Try again.");
    }
    setStatus("error");
  };

  return (
    <Section id="contact" number="05" title="get in touch" width="medium">
      <p className="text-muted mb-3">Have an opportunity or just want to connect? My inbox is always open.</p>
      <p className="inline-flex items-center gap-2 text-moss text-sm font-medium mb-10">
        <span className="h-2 w-2 rounded-full bg-moss" aria-hidden="true" />
        I&apos;m currently open to Summer 2027 internships.
      </p>
      <form onSubmit={handleSubmit} className="relative flex flex-col gap-4 w-full">
        <input
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Your name"
          aria-label="Your name"
          required
          maxLength={100}
          className={fieldClass}
        />
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Your email"
          aria-label="Your email"
          required
          maxLength={254}
          className={fieldClass}
        />
        <textarea
          rows={5}
          name="message"
          value={form.message}
          onChange={handleChange}
          placeholder="Your message"
          aria-label="Your message"
          required
          maxLength={MESSAGE_MAX}
          className={`${fieldClass} resize-none`}
        />
        {/* Honeypot: off-screen via a class, hidden from screen readers, skipped by
            Tab and autofill. People never fill it; bots that do get a fake success. */}
        <div className="hp-field" aria-hidden="true">
          <label htmlFor="contact-website">Website</label>
          <input
            id="contact-website"
            type="text"
            name="website"
            value={form.website}
            onChange={handleChange}
            tabIndex={-1}
            autoComplete="off"
          />
        </div>
        <button
          type="submit"
          disabled={status === "sending"}
          className="bg-moss hover:bg-moss/85 text-bg font-medium px-6 py-3 rounded-full transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          {status === "sending" ? "Sending..." : "Send Message"}
        </button>
        <div aria-live="polite">
          {status === "success" && <p className="text-moss text-center text-sm">Message sent successfully!</p>}
          {status === "error" && <p className="text-[#e08a7f] text-center text-sm">{errorText}</p>}
        </div>
      </form>
    </Section>
  );
}
