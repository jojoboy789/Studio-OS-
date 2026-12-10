import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const email = (url.searchParams.get("email") || "").trim().toLowerCase();
  const signature = url.searchParams.get("signature") || "";
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey || !/^\\S+@\\S+\\.\\S+$/.test(email) || !/^[a-f0-9]{64}$/i.test(signature)) {
    return new NextResponse("Deze afmeldlink is ongeldig of verlopen.", { status: 400 });
  }

  const expected = createHmac("sha256", apiKey).update(email).digest();
  const supplied = Buffer.from(signature, "hex");
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
    return new NextResponse("Deze afmeldlink is ongeldig of verlopen.", { status: 400 });
  }

  const response = await fetch(`https://api.resend.com/contacts/${encodeURIComponent(email)}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ unsubscribed: true }),
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });

  if (!response.ok) {
    const details = await response.json().catch(() => ({}));
    console.error("Newsletter unsubscribe failed:", details);
    return new NextResponse("Uitschrijven is momenteel niet gelukt. Probeer het later opnieuw of neem contact met ons op.", { status: 502 });
  }

  return new NextResponse(
    `<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Uitgeschreven | Studio OS</title><body style="margin:0;padding:48px 20px;background:#f4f6f0;font-family:Arial,sans-serif;color:#202820"><main style="max-width:560px;margin:40px auto;padding:40px;background:#fff;border-radius:18px"><p style="color:#718b50;font-size:12px;font-weight:bold;letter-spacing:2px">STUDIO OS</p><h1>Je bent uitgeschreven.</h1><p style="line-height:1.7">Het is gelukt. Je ontvangt geen volgende Studio OS-nieuwsbrieven meer op <strong>${email.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char] ?? char))}</strong>.</p><p style="line-height:1.7">Bedankt dat je erbij was. Geen harde gevoelens!<br><strong>Team Studio OS</strong></p><a href="/" style="display:inline-block;margin-top:12px;color:#526d3e">Terug naar Studio OS</a></main></body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}


export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null) as { email?: unknown; confirm?: unknown } | null;
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) return NextResponse.json({ error: "Uitschrijven is tijdelijk niet beschikbaar." }, { status: 503 });
    if (!/^\\S+@\\S+\\.\\S+$/.test(email) || body?.confirm !== true) {
      return NextResponse.json({ error: "Vul een geldig e-mailadres in en bevestig je uitschrijving." }, { status: 400 });
    }

    const response = await fetch(`https://api.resend.com/contacts/${encodeURIComponent(email)}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ unsubscribed: true }),
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });

    if (!response.ok) {
      const details = await response.json().catch(() => ({}));
      console.error("Newsletter popup unsubscribe failed:", details);
      return NextResponse.json({ error: "Dit e-mailadres kon niet worden uitgeschreven. Controleer het adres of neem contact met ons op." }, { status: 502 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Newsletter popup unsubscribe failed:", error);
    return NextResponse.json({ error: "Er ging iets mis. Probeer het later opnieuw." }, { status: 500 });
  }
}
