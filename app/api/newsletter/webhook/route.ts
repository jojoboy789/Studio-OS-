import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

type ResendContactEvent = {
  type?: string;
  data?: {
    email?: string;
    unsubscribed?: boolean;
  };
};

function verifyResendSignature(payload: string, request: Request, secret: string) {
  const id = request.headers.get("svix-id");
  const timestamp = request.headers.get("svix-timestamp");
  const signature = request.headers.get("svix-signature");
  if (!id || !timestamp || !signature) return false;

  const timestampNumber = Number(timestamp);
  if (!Number.isFinite(timestampNumber) || Math.abs(Date.now() / 1000 - timestampNumber) > 300) return false;

  const encodedSecret = secret.startsWith("whsec_") ? secret.slice(6) : secret;
  let key: Buffer;
  try {
    key = Buffer.from(encodedSecret, "base64");
  } catch {
    return false;
  }
  if (!key.length) return false;

  const expected = createHmac("sha256", key).update(id + "." + timestamp + "." + payload).digest();
  return signature.split(" ").some((part) => {
    const [version, supplied] = part.split(",", 2);
    if (version !== "v1" || !supplied) return false;
    try {
      const actual = Buffer.from(supplied, "base64");
      return actual.length === expected.length && timingSafeEqual(actual, expected);
    } catch {
      return false;
    }
  });
}

async function sendTelegramUnsubscribeNotice(email: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) throw new Error("Telegram-configuratie ontbreekt.");

  const response = await fetch("https://api.telegram.org/bot" + token + "/sendMessage", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: "📉 Een nieuwsbriefsubscriber kwijt!\n\nE-mailadres: " + email + "\nStatus: uitgeschreven bij Studio OS.\nTijdstip: " + new Date().toLocaleString("nl-BE", { timeZone: "Europe/Brussels" }),
      disable_web_page_preview: true,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  const result = await response.json().catch(() => null) as { ok?: boolean; description?: string } | null;
  if (!response.ok || result?.ok !== true) throw new Error(result?.description || "Telegrammelding mislukt.");
}

async function sendUnsubscribeConfirmation(email: string, eventId: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL || "Hello@capturedcode.com";
  if (!apiKey) throw new Error("RESEND_API_KEY ontbreekt.");

  const safeEmail = email.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[char] ?? char));

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + apiKey,
      "Content-Type": "application/json",
      "Idempotency-Key": "studio-os-unsubscribe-" + eventId,
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: "Je bent uitgeschreven. We laten je inbox met rust 👋",
      html: `<div style="margin:0;padding:40px 16px;background:#f4f6f0;font-family:Arial,sans-serif;color:#202820"><div style="max-width:560px;margin:0 auto;padding:38px;background:#fff;border-radius:18px"><p style="color:#718b50;font-size:12px;font-weight:bold;letter-spacing:2px">STUDIO OS</p><h1 style="font-size:28px;line-height:1.2">We zullen je missen. Een beetje dan. 👋</h1><p style="font-size:16px;line-height:1.7">Je bent succesvol uitgeschreven voor de Studio OS-nieuwsbrief.</p><p style="font-size:16px;line-height:1.7">Geen nieuwsbrieven meer in je inbox. We beloven plechtig dat we niet voor je raam gaan staan met een stapel updates en een boombox.</p><p style="font-size:14px;line-height:1.7;color:#71806c">Je e-mailadres <strong>${safeEmail}</strong> ontvangt geen volgende Studio OS-nieuwsbrieven meer.</p><p style="font-size:14px;line-height:1.7;margin-top:30px">Bedankt dat je erbij was. Geen harde gevoelens!<br/><strong>Team Studio OS</strong></p></div></div>`,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  const result = await response.json().catch(() => ({})) as { message?: string };
  if (!response.ok) throw new Error(result.message || "Bevestigingsmail kon niet worden verstuurd.");
}

export async function POST(request: Request) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  if (!secret) {
    console.error("RESEND_WEBHOOK_SECRET ontbreekt.");
    return NextResponse.json({ error: "Webhook niet geconfigureerd." }, { status: 503 });
  }

  const payload = await request.text();
  if (!verifyResendSignature(payload, request, secret)) {
    return NextResponse.json({ error: "Ongeldige webhookhandtekening." }, { status: 401 });
  }

  let event: ResendContactEvent;
  try {
    event = JSON.parse(payload) as ResendContactEvent;
  } catch {
    return NextResponse.json({ error: "Ongeldige JSON." }, { status: 400 });
  }

  if (event.type !== "contact.updated" || event.data?.unsubscribed !== true) {
    return NextResponse.json({ received: true });
  }

  const email = typeof event.data.email === "string" ? event.data.email.trim().toLowerCase() : "";
  const eventId = request.headers.get("svix-id") || "";
  if (!/^\S+@\S+\.\S+$/.test(email) || !eventId) {
    return NextResponse.json({ error: "Contactgegevens ontbreken." }, { status: 400 });
  }

  const outcomes = await Promise.allSettled([
    sendUnsubscribeConfirmation(email, eventId),
    sendTelegramUnsubscribeNotice(email),
  ]);
  const failed = outcomes.filter((outcome) => outcome.status === "rejected");
  if (failed.length) {
    for (const outcome of failed) {
      if (outcome.status === "rejected") console.error("Afmeldmelding verwerken mislukt:", outcome.reason);
    }
    return NextResponse.json({ error: "Een of meer meldingen konden niet worden verstuurd." }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
