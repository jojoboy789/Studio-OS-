import { createHmac } from "node:crypto";
import { NextResponse } from "next/server";

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[char] ?? char));

async function notifyTelegramNewSubscriber(email: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.warn("Telegram signup notification skipped: Telegram configuration is missing.");
    return;
  }

  const response = await fetch("https://api.telegram.org/bot" + token + "/sendMessage", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: "🎉 Nieuwe nieuwsbriefinschrijver!\n\nE-mailadres: " + email + "\nStatus: succesvol toegevoegd aan de Studio OS nieuwsbrief.\nTijdstip: " + new Date().toLocaleString("nl-BE", { timeZone: "Europe/Brussels" }),
      disable_web_page_preview: true,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  const result = await response.json().catch(() => null) as { ok?: boolean; description?: string } | null;
  if (!response.ok || result?.ok !== true) throw new Error(result?.description || "Telegram notificatie kon niet worden verstuurd.");
}
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null) as { email?: unknown; consent?: unknown } | null;
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!/^\S+@\S+\.\S+$/.test(email) || body?.consent !== true) {
      return NextResponse.json({ error: "Vul een geldig e-mailadres in en geef toestemming voor de nieuwsbrief." }, { status: 400 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL || "Hello@capturedcode.com";
    const segmentId = process.env.RESEND_SEGMENT_ID;
    if (!apiKey || !segmentId) {
      console.error("Newsletter configuration missing: RESEND_API_KEY or RESEND_SEGMENT_ID");
      return NextResponse.json({ error: "Inschrijven is tijdelijk niet beschikbaar. Probeer het later opnieuw." }, { status: 503 });
    }

    const headers = { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" };
    const contactResponse = await fetch("https://api.resend.com/contacts", {
      method: "POST",
      headers,
      body: JSON.stringify({
        email,
        segments: [{ id: segmentId }],
        unsubscribed: false,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    const contactResult = await contactResponse.json().catch(() => ({})) as { message?: string };
    let isNewSubscriber = contactResponse.ok;
    if (!contactResponse.ok) {
      const duplicate = contactResponse.status === 409 || /already exists|already been taken|duplicate/i.test(contactResult.message || "");
      if (!duplicate) {
        console.error("Resend contact creation failed:", contactResult);
        return NextResponse.json({ error: "Je inschrijving kon niet worden opgeslagen. Probeer het opnieuw." }, { status: 502 });
      }
      isNewSubscriber = false;
      const addToSegment = await fetch(`https://api.resend.com/contacts/${encodeURIComponent(email)}/segments/${segmentId}`, {
        method: "POST",
        headers,
        cache: "no-store",
        signal: AbortSignal.timeout(12000),
      });
      if (!addToSegment.ok) {
        const segmentError = await addToSegment.json().catch(() => ({}));
        console.error("Resend contact segment assignment failed:", segmentError);
        return NextResponse.json({ error: "Je e-mailadres bestaat al, maar kon niet aan de nieuwsbriefgroep worden toegevoegd. Neem contact met ons op." }, { status: 502 });
      }
    }

    const safeEmail = escapeHtml(email);
    const unsubscribeSignature = createHmac("sha256", apiKey).update(email).digest("hex");
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin).replace(/\\/$/, "");
    const unsubscribeUrl = `${siteUrl}/api/newsletter/unsubscribe?email=${encodeURIComponent(email)}&signature=${unsubscribeSignature}`;
    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers,
      body: JSON.stringify({
        from,
        to: [email],
        subject: "Bedankt voor je inschrijving bij Studio OS",
        html: `<div style="margin:0;padding:40px 16px;background:#f4f6f0;font-family:Arial,sans-serif;color:#202820"><div style="max-width:560px;margin:0 auto;padding:38px;background:#fff;border-radius:18px"><p style="color:#718b50;font-size:12px;font-weight:bold;letter-spacing:2px">STUDIO OS</p><h1 style="font-size:30px;line-height:1.2">Bedankt voor je inschrijving!</h1><p style="font-size:16px;line-height:1.7">Hoi,</p><p style="font-size:16px;line-height:1.7">Leuk dat je op de hoogte wilt blijven van Studio OS. We bouwen volop aan het platform en verwachten de komende maanden van start te kunnen gaan.</p><p style="font-size:16px;line-height:1.7">Zodra er nieuws is, hoor je als eerste van ons.</p><p style="font-size:14px;color:#71806c">Je schreef je in met ${safeEmail}.</p><p style="margin-top:30px;font-size:14px">Tot snel,<br/><strong>Team Studio OS</strong></p><hr style="border:0;border-top:1px solid #e8ece4;margin:30px 0 18px"/><p style="font-size:12px;line-height:1.6;color:#71806c">Je ontvangt deze e-mail omdat je je hebt ingeschreven voor de Studio OS-nieuwsbrief. Wil je geen nieuwsbrieven meer ontvangen? <a href="${unsubscribeUrl}" style="color:#526d3e;text-decoration:underline;font-weight:bold">Schrijf je hier uit</a>.</p></div></div>`,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    const emailResult = await emailResponse.json().catch(() => ({}));
    if (!emailResponse.ok) {
      console.error("Resend confirmation email failed:", emailResult);
      return NextResponse.json({ error: "Je inschrijving is opgeslagen, maar de bevestigingsmail kon niet worden verstuurd. Neem contact met ons op." }, { status: 502 });
    }

    if (isNewSubscriber) {
      try {
        await notifyTelegramNewSubscriber(email);
      } catch (telegramError) {
        // Telegram is secondary: a notification failure must not undo a successful signup.
        console.error("New newsletter subscriber Telegram notification failed:", telegramError);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Newsletter signup failed:", error);
    return NextResponse.json({ error: "Er ging iets mis bij je inschrijving. Probeer het opnieuw." }, { status: 500 });
  }
}
