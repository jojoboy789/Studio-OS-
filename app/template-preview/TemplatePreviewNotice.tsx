"use client";

import { useState, type ReactNode } from "react";

export default function TemplatePreviewNotice({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(true);

  return (
    <>
      {children}
      {open && (
        <div
          role="presentation"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 20000,
            display: "grid",
            placeItems: "center",
            padding: 24,
            background: "rgba(0,0,0,.76)",
            backdropFilter: "blur(7px)",
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="template-notice-title"
            style={{
              width: "min(100%, 480px)",
              padding: "32px",
              borderRadius: 22,
              color: "#f8f7f2",
              background: "#171815",
              border: "1px solid rgba(255,255,255,.16)",
              boxShadow: "0 24px 90px rgba(0,0,0,.5)",
              fontFamily: "Arial, sans-serif",
            }}
          >
            <div style={{ fontSize: 28, marginBottom: 14 }} aria-hidden="true">ⓘ</div>
            <p style={{ margin: "0 0 9px", color: "#ffe15a", fontSize: 11, fontWeight: 700, letterSpacing: ".18em", textTransform: "uppercase" }}>
              Voorbeeldweergave
            </p>
            <h2 id="template-notice-title" style={{ margin: "0 0 12px", fontSize: 25, lineHeight: 1.15 }}>
              Dit is een template
            </h2>
            <p style={{ margin: 0, color: "rgba(255,255,255,.76)", fontSize: 15, lineHeight: 1.65 }}>
              Dit is een voorbeeld en geen volledig werkende website. Sommige onderdelen, afbeeldingen en inhoud kunnen afwijken van de uiteindelijke website van een salon.
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{
                width: "100%",
                marginTop: 25,
                padding: "14px 18px",
                border: 0,
                borderRadius: 8,
                background: "#ffe15a",
                color: "#111",
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: ".08em",
                textTransform: "uppercase",
                cursor: "pointer",
              }}
            >
              Begrepen, bekijk template
            </button>
          </section>
        </div>
      )}
    </>
  );
}
