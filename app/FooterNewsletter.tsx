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

  async function submitUnsubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!unsubscribeConfirm || unsubscribeStatus === "loading") return;
    setUnsubscribeStatus("loading");
    setUnsubscribeMessage("");
    try {
      const response = await fetch("/api/newsletter/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: unsubscribeEmail, confirm: true }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Uitschrijven is momenteel niet gelukt.");
      setUnsubscribeStatus("success");
      setUnsubscribeMessage("Je bent uitgeschreven voor de Studio OS-nieuwsbrief.");
    } catch (error) {
      setUnsubscribeStatus("error");
      setUnsubscribeMessage(error instanceof Error ? error.message : "Er ging iets mis. Probeer het opnieuw.");
    }
  }

  function closeUnsubscribe() {
    setUnsubscribeOpen(false);
    setUnsubscribeEmail("");
    setUnsubscribeConfirm(false);
    setUnsubscribeStatus("idle");
    setUnsubscribeMessage("");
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
      <div style={{ flexBasis: "100%", textAlign: "center", marginTop: "8px" }}>
        <button type="button" onClick={() => setUnsubscribeOpen(true)} style={{ border: 0, padding: "4px 0", background: "transparent", color: "inherit", opacity: 0.65, fontSize: "12px", textDecoration: "underline", cursor: "pointer" }}>Uitschrijven voor de nieuwsbrief</button>
      </div>
      {unsubscribeOpen && (
        <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeUnsubscribe(); }} style={{ position: "fixed", inset: 0, zIndex: 1000, display: "grid", placeItems: "center", padding: "20px", background: "rgba(10,16,12,.68)" }}>
          <section role="dialog" aria-modal="true" aria-labelledby="newsletter-unsubscribe-title" style={{ position: "relative", width: "100%", maxWidth: "440px", padding: "32px", borderRadius: "18px", background: "#fff", color: "#202820", boxShadow: "0 20px 70px rgba(0,0,0,.25)" }}>
            <button type="button" onClick={closeUnsubscribe} aria-label="Venster sluiten" style={{ position: "absolute", top: "14px", right: "14px", border: 0, background: "transparent", cursor: "pointer", color: "inherit" }}><X size={20}/></button>
            {unsubscribeStatus === "success" ? (
              <div role="status"><CheckCircle2 size={34}/><h3 id="newsletter-unsubscribe-title" style={{ margin: "16px 0 8px" }}>Uitschrijven gelukt</h3><p>{unsubscribeMessage}</p><button type="button" onClick={closeUnsubscribe} style={{ marginTop: "16px" }}>Sluiten</button></div>
            ) : (
              <form onSubmit={submitUnsubscribe}>
                <span style={{ fontSize: "11px", letterSpacing: "2px", color: "#718b50", fontWeight: 700 }}>STUDIO OS · NIEUWSBRIEF</span>
                <h3 id="newsletter-unsubscribe-title" style={{ margin: "12px 0 8px", fontSize: "24px" }}>Uitschrijven</h3>
                <p style={{ lineHeight: 1.6, marginBottom: "18px" }}>Vul het e-mailadres in waarmee je bent ingeschreven. Bevestig daarna dat je geen nieuwsbrief meer wilt ontvangen.</p>
                <label style={{ display: "block", fontSize: "13px", marginBottom: "7px" }} htmlFor="newsletter-unsubscribe-email">E-mailadres</label>
                <input id="newsletter-unsubscribe-email" type="email" autoComplete="email" required value={unsubscribeEmail} onChange={(event) => setUnsubscribeEmail(event.target.value)} placeholder="jij@jouwsalon.be" style={{ width: "100%", boxSizing: "border-box", padding: "13px 14px", border: "1px solid #d9dfd4", borderRadius: "9px", font: "inherit" }}/>
                <label style={{ display: "flex", gap: "9px", alignItems: "flex-start", margin: "15px 0", fontSize: "13px", lineHeight: 1.5 }}>
                  <input type="checkbox" checked={unsubscribeConfirm} onChange={(event) => setUnsubscribeConfirm(event.target.checked)} required style={{ marginTop: "3px" }}/>
                  <span>Ik bevestig dat ik mij wil uitschrijven voor de Studio OS-nieuwsbrief.</span>
                </label>
                {unsubscribeMessage && <p role="alert" style={{ color: "#a33", fontSize: "13px" }}>{unsubscribeMessage}</p>}
                <button type="submit" disabled={!unsubscribeConfirm || unsubscribeStatus === "loading"} style={{ width: "100%", padding: "13px 16px", border: 0, borderRadius: "9px", background: "#263b2b", color: "#fff", font: "inherit", fontWeight: 600, cursor: "pointer", opacity: !unsubscribeConfirm || unsubscribeStatus === "loading" ? .55 : 1 }}>{unsubscribeStatus === "loading" ? "Even geduld..." : "Bevestig uitschrijving"}</button>
              </form>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
