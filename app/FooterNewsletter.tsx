"use client";

import { FormEvent, useState } from "react";
import { ArrowRight, CheckCircle2, Mail, X } from "lucide-react";

export default function FooterNewsletter() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [unsubscribeOpen, setUnsubscribeOpen] = useState(false);
  const [unsubscribeEmail, setUnsubscribeEmail] = useState("");
  const [unsubscribeConfirm, setUnsubscribeConfirm] = useState(false);
  const [unsubscribeStatus, setUnsubscribeStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [unsubscribeMessage, setUnsubscribeMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!consent || status === "loading") return;

    setStatus("loading");
    setMessage("");

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, consent }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Inschrijven is momenteel niet gelukt.");

      setStatus("success");
      setMessage("Bedankt! Je ontvangt zo meteen een bevestigingsmail.");
      setEmail("");
      setConsent(false);
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Er ging iets mis. Probeer het opnieuw.");
    }
  }

  return (
    <div className="container footer-newsletter">
      <div className="footer-newsletter-copy">
        <span className="eyebrow">STUDIO OS · NIEUWSBRIEF</span>
        <h2>Blijf op de hoogte<span>.</span></h2>
        <p>Ontvang nieuws, inspiratie en updates over Studio OS rechtstreeks in je inbox.</p>
      </div>
      {status === "success" ? (
        <div className="footer-newsletter-success" role="status">
          <CheckCircle2 size={22} />
          <span>{message}</span>
        </div>
      ) : (
        <form className="footer-newsletter-form" onSubmit={submit}>
          <label className="footer-newsletter-email">
            <Mail size={17} aria-hidden="true" />
            <span className="sr-only">Jouw e-mailadres</span>
            <input
              type="email"
              autoComplete="email"
              placeholder="Jouw e-mailadres"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label className="footer-newsletter-consent">
            <input
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              required
            />
            <span>Ik geef toestemming om nieuwsbrieven van Studio OS te ontvangen.</span>
          </label>
          {message && <p className="footer-newsletter-message" role="alert">{message}</p>}
          <button type="submit" disabled={!consent || status === "loading"}>
            {status === "loading" ? "Even geduld..." : "Schrijf me in"}
            <ArrowRight size={16} />
          </button>
        </form>
      )}
    </div>
  );
}
