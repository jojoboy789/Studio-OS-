"use client";

import { FormEvent, useEffect, useState } from "react";
import { CheckCircle2, Mail, Sparkles, X } from "lucide-react";

export default function NewsletterPopup() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      if (window.localStorage.getItem("studio-os-newsletter-dismissed") === "yes") return;
    } catch {}
    const timer = window.setTimeout(() => setOpen(true), 1100);
    return () => window.clearTimeout(timer);
  }, []);

  function close() {
    setOpen(false);
    try { window.localStorage.setItem("studio-os-newsletter-dismissed", "yes"); } catch {}
  }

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
      setMessage("Bedankt voor je inschrijving! Je ontvangt zo meteen een bevestigingsmail.");
      try { window.localStorage.setItem("studio-os-newsletter-dismissed", "yes"); } catch {}
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Er ging iets mis. Probeer het opnieuw.");
    }
  }

  if (!open) return null;

  return (
    <div className="newsletter-overlay" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) close();
    }}>
      <section className="newsletter-dialog" role="dialog" aria-modal="true" aria-labelledby="newsletter-title">
        <button className="newsletter-close" type="button" onClick={close} aria-label="Pop-up sluiten"><X size={19}/></button>
        <div className="newsletter-decoration"><span><Sparkles size={19}/></span><i/><i/><i/></div>
        {status === "success" ? (
          <div className="newsletter-success">
            <CheckCircle2 size={42}/>
            <span className="newsletter-kicker">INSCHRIJVING ONTVANGEN</span>
            <h2 id="newsletter-title">Je staat op de lijst.</h2>
            <p>{message}</p>
            <button type="button" className="newsletter-submit" onClick={close}>Verder naar Studio OS</button>
          </div>
        ) : (
          <>
            <span className="newsletter-kicker">STUDIO OS · BINNENKORT</span>
            <h2 id="newsletter-title">We bouwen aan<br/><em>iets moois.</em></h2>
            <p className="newsletter-intro">Studio OS is volop in opbouw. We verwachten dat het platform in de komende maanden van start kan gaan. Wil je als eerste nieuws ontvangen? Schrijf je in voor onze nieuwsbrief.</p>
            <form onSubmit={submit} className="newsletter-form">
              <label htmlFor="newsletter-email">Jouw e-mailadres</label>
              <div className="newsletter-input-wrap"><Mail size={17}/><input id="newsletter-email" type="email" autoComplete="email" placeholder="jij@jouwsalon.be" value={email} onChange={(event) => setEmail(event.target.value)} required/></div>
              <label className="newsletter-consent"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} required/><span>Ik geef toestemming om updates en nieuwsbrieven van Studio OS via e-mail te ontvangen. Lees hoe we met je gegevens omgaan in ons <a href="/privacybeleid" target="_blank" rel="noreferrer">privacybeleid</a>.</span></label>
              {message && <p className="newsletter-message" role="alert">{message}</p>}
              <button className="newsletter-submit" type="submit" disabled={!consent || status === "loading"}>{status === "loading" ? "Even geduld..." : "Schrijf me in"} <span>→</span></button>
            </form>
            <p className="newsletter-privacy">Geen spam. Je kunt je op elk moment uitschrijven.</p>
          </>
        )}
      </section>
    </div>
  );
}
