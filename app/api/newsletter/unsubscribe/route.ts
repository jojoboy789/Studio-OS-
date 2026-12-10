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
  const safeEmail = email.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char] ?? char));
  return new NextResponse(
    `<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Uitschrijven | Studio OS</title><body style="margin:0;padding:48px 20px;background:#f4f6f0;font-family:Arial,sans-serif;color:#202820"><main style="max-width:560px;margin:40px auto;padding:40px;background:#fff;border-radius:18px"><p style="color:#718b50;font-size:12px;font-weight:bold;letter-spacing:2px">STUDIO OS</p><h1>Wil je je uitschrijven?</h1><p style="line-height:1.7">Bevestig dat je geen volgende Studio OS-nieuwsbrieven meer wilt ontvangen op <strong>${safeEmail}</strong>.</p><form method="post" action="/api/newsletter/unsubscribe"><input type="hidden" name="email" value="${safeEmail}"><input type="hidden" name="signature" value="${signature}"><button type="submit" style="display:inline-block;margin-top:12px;padding:14px 22px;background:#526d3e;color:white;border:0;border-radius:8px;font-weight:bold">Bevestig uitschrijving</button></form><p style="margin-top:22px"><a href="/" style="color:#526d3e">Toch blijven? Terug naar Studio OS</a></p></main></body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const email = String(form.get("email") || "").trim().toLowerCase();
    const signature = String(form.get("signature") || "");
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) return new NextResponse("Uitschrijven is tijdelijk niet beschikbaar.", { status: 503 });
    if (!/^\\S+@\\S+\\.\\S+$/.test(email) || !/^[a-f0-9]{64}$/i.test(signature)) {
      return new NextResponse("Deze afmeldlink is ongeldig of verlopen.", { status: 400 });
    }
    const expected = createHmac("sha256", apiKey).update(email).digest();
    const supplied = Buffer.from(signature, "hex");
    if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
      return new NextResponse("Deze afmeldlink is ongeldig of verlopen.", { status: 400 });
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

    return new NextResponse("Je bent uitgeschreven. Je ontvangt geen volgende Studio OS-nieuwsbrieven meer.", { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Newsletter popup unsubscribe failed:", error);
    return NextResponse.json({ error: "Er ging iets mis. Probeer het later opnieuw." }, { status: 500 });
  }
}
