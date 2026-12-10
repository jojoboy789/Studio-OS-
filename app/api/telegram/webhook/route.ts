import { NextResponse } from "next/server";
import { setApplicationFormOpen } from "@/src/lib/firebase-admin";

export const runtime = "nodejs";

type TelegramCallbackQuery = {
  id: string;
  data?: string;
  from?: { id?: number; is_bot?: boolean };
  message?: { chat?: { id?: number } };
};

type TelegramMessage = {
  text?: string;
  chat?: { id?: number };
  from?: { id?: number; is_bot?: boolean };
  reply_to_message?: { text?: string };
};

async function sendTelegram(chatId: number, text: string, extra: Record<string, unknown> = {}) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN ontbreekt.");
  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, ...extra }),
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  const result = await response.json().catch(() => null) as { ok?: boolean; description?: string } | null;
  if (!response.ok || result?.ok !== true) throw new Error(result?.description || "Telegram bericht kon niet worden verstuurd.");
}

const htmlEscape = (value: string) => value.replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[char] ?? char));

async function answerCallbackQuery(callbackQueryId: string, text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN ontbreekt.");
  const response = await fetch(`https://api.telegram.org/bot${token}/answerCallbackQuery`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ callback_query_id: callbackQueryId, text }),
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  const result = await response.json().catch(() => null) as { ok?: boolean; description?: string } | null;
  if (!response.ok || result?.ok !== true) {
    throw new Error(result?.description || "Telegram-keuze kon niet worden bevestigd.");
  }
}

async function sendNewsletter(title: string, content: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL || "Hello@capturedcode.com";
  const segmentId = process.env.RESEND_SEGMENT_ID;
  if (!apiKey || !segmentId) throw new Error("RESEND_API_KEY of RESEND_SEGMENT_ID ontbreekt.");
  const html = content.split(/\r?\n/).map((line) => line.trim() ? `<p style="margin:0 0 16px;line-height:1.7">${htmlEscape(line)}</p>` : "").join("");
  const response = await fetch("https://api.resend.com/broadcasts", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      segment_id: segmentId,
      from,
      subject: title,
      html: `<div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;padding:32px 20px;color:#202820"><p style="font-size:12px;font-weight:bold;letter-spacing:2px;color:#718b50">STUDIO OS</p><h1 style="font-size:28px;line-height:1.2">${htmlEscape(title)}</h1>${html}<hr style="border:0;border-top:1px solid #e5e9df;margin:30px 0"/><div style="margin-top:32px;padding-top:22px;border-top:1px solid #e5e9df;text-align:center"><p style="font-size:12px;line-height:1.6;color:#788174;margin:0 0 16px">Je ontvangt deze e-mail omdat je je hebt ingeschreven voor updates van Studio OS.</p><a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="display:inline-block;background:#202820;color:#ffffff;text-decoration:none;font-size:13px;font-weight:bold;padding:12px 22px;border-radius:999px">Uitschrijven</a><p style="font-size:11px;line-height:1.5;color:#9aa294;margin:16px 0 0">Je kunt je op elk moment uitschrijven. Je ontvangt daarna geen volgende Studio OS-nieuwsbrieven meer.</p></div></div>`,
      send: true,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(20000),
  });
  const result = await response.json().catch(() => ({})) as { id?: string; message?: string };
  if (!response.ok) throw new Error(result.message || "Resend kon de nieuwsbrief niet versturen.");
  return result.id || "onbekend";
}

export async function POST(request: Request) {
  let errorChatId: number | undefined;
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret || request.headers.get("x-telegram-bot-api-secret-token") !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const update = await request.json() as { message?: TelegramMessage; callback_query?: TelegramCallbackQuery };

    if (update.callback_query) {
      const callback = update.callback_query;
      const callbackChatId = callback.message?.chat?.id;
      errorChatId = callbackChatId;
      const adminChatId = process.env.TELEGRAM_CHAT_ID;
      const adminUserId = process.env.TELEGRAM_ADMIN_USER_ID;
      const authorized = !!callbackChatId &&
        !!adminChatId &&
        String(callbackChatId) === String(adminChatId) &&
        callback.from?.is_bot !== true &&
        !!adminUserId && String(callback.from?.id) === adminUserId;

      if (!authorized || !callbackChatId) {
        await answerCallbackQuery(callback.id, "Geen toegang.");
        return NextResponse.json({ ok: true });
      }

      if (callback.data === "application_form:open" || callback.data === "application_form:closed") {
        const isOpen = callback.data === "application_form:open";
        await setApplicationFormOpen(isOpen);
        await answerCallbackQuery(callback.id, isOpen ? "Aanvraagformulier geopend." : "Aanvraagformulier gesloten.");
        await sendTelegram(
          callbackChatId,
          isOpen
            ? "🟢 Het aanvraagformulier staat nu OPEN. De website wordt automatisch bijgewerkt."
            : "🔴 Het aanvraagformulier staat nu GESLOTEN. De website wordt automatisch bijgewerkt.",
        );
      } else {
        await answerCallbackQuery(callback.id, "Onbekende keuze.");
      }
      return NextResponse.json({ ok: true });
    }

    const message = update.message;
    const chatId = message?.chat?.id;
    errorChatId = chatId;
    const text = message?.text?.trim() || "";
    if (!message || !chatId || !text) return NextResponse.json({ ok: true });

    const adminChatId = process.env.TELEGRAM_CHAT_ID;
    const adminUserId = process.env.TELEGRAM_ADMIN_USER_ID;
    if (
      !adminChatId ||
      String(chatId) !== String(adminChatId) ||
      message.from?.is_bot === true ||
      (adminUserId && String(message.from?.id) !== adminUserId)
    ) return NextResponse.json({ ok: true });

    if (text === "/aanvraagform" || text.startsWith("/aanvraagform@")) {
      if (!adminUserId) {
        await sendTelegram(chatId, "⚠️ Stel eerst TELEGRAM_ADMIN_USER_ID in bij Firebase App Hosting om het aanvraagformulier veilig te kunnen beheren.");
        return NextResponse.json({ ok: true });
      }
      if (String(message.from?.id) !== adminUserId) {
        await sendTelegram(chatId, "⛔ Alleen de ingestelde beheerder mag het aanvraagformulier openen of sluiten.");
        return NextResponse.json({ ok: true });
      }
      await sendTelegram(chatId, "📝 Wat is de status van het aanvraagformulier?", {
        reply_markup: {
          inline_keyboard: [[
            { text: "🟢 Open", callback_data: "application_form:open" },
            { text: "🔴 Gesloten", callback_data: "application_form:closed" },
          ]],
        },
      });
      return NextResponse.json({ ok: true });
    }

    if (text === "/nieuwsbrief" || text.startsWith("/nieuwsbrief@")) {
      await sendTelegram(chatId, "📰 We maken een nieuwe Studio OS nieuwsbrief.\n\nBegin met de titel:", {
        reply_markup: { force_reply: true, input_field_placeholder: "Titel van de nieuwsbrief" },
      });
      return NextResponse.json({ ok: true });
    }

    const repliedTo = message.reply_to_message?.text || "";
    if (repliedTo.startsWith("📰 We maken een nieuwe Studio OS nieuwsbrief.")) {
      if (text.length < 3 || text.length > 180) {
        await sendTelegram(chatId, "Geef een titel van minimaal 3 en maximaal 180 tekens. Antwoord opnieuw op de titelvraag.");
        return NextResponse.json({ ok: true });
      }
      await sendTelegram(chatId, `✍️ Titel: ${text}\n\nWat moet er in de nieuwsbrief staan? Schrijf de volledige inhoud in je volgende bericht.`, {
        reply_markup: { force_reply: true, input_field_placeholder: "Inhoud van de nieuwsbrief" },
      });
      return NextResponse.json({ ok: true });
    }

    if (repliedTo.startsWith("✍️ Titel: ")) {
      const title = repliedTo.slice("✍️ Titel: ".length).split("\n")[0].trim();
      if (text.length < 10 || text.length > 2800) {
        await sendTelegram(chatId, "De inhoud moet minimaal 10 tekens bevatten en mag maximaal 2.800 tekens lang zijn. Antwoord opnieuw op de inhoudsvraag.");
        return NextResponse.json({ ok: true });
      }
      const preview = `📨 CONTROLEER JE NIEUWSBRIEF\n\n[TITEL]\n${title}\n\n[INHOUD]\n${text}\n\nWil je deze nieuwsbrief naar alle ingeschrevenen versturen? Antwoord JA om te verzenden of NEE om te annuleren.`;
      await sendTelegram(chatId, preview, {
        reply_markup: { force_reply: true, input_field_placeholder: "Typ JA of NEE" },
      });
      return NextResponse.json({ ok: true });
    }

    if (repliedTo.startsWith("📨 CONTROLEER JE NIEUWSBRIEF")) {
      if (/^nee$/i.test(text)) {
        await sendTelegram(chatId, "De nieuwsbrief is geannuleerd. Er is niets verstuurd.");
        return NextResponse.json({ ok: true });
      }
      if (!/^ja$/i.test(text)) {
        await sendTelegram(chatId, "Antwoord met JA om de nieuwsbrief te versturen of NEE om te annuleren.");
        return NextResponse.json({ ok: true });
      }
      const titleMatch = repliedTo.match(/\[TITEL\]\n([\s\S]*?)\n\n\[INHOUD\]\n/);
      const contentMatch = repliedTo.match(/\[INHOUD\]\n([\s\S]*?)\n\nWil je deze nieuwsbrief/);
      if (!titleMatch || !contentMatch) {
        await sendTelegram(chatId, "Ik kon de nieuwsbrief niet meer uitlezen. Start opnieuw met /nieuwsbrief.");
        return NextResponse.json({ ok: true });
      }
      const broadcastId = await sendNewsletter(titleMatch[1].trim(), contentMatch[1].trim());
      await sendTelegram(chatId, `✅ De nieuwsbrief is succesvol aangeboden aan Resend.\nTitel: ${titleMatch[1].trim()}\nBroadcast-ID: ${broadcastId}`);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Studio OS Telegram webhook:", error);
    const errorMessage = error instanceof Error ? error.message : "Onbekende fout.";
    if (errorChatId) {
      try {
        await sendTelegram(errorChatId, `❌ Er ging iets mis: ${errorMessage}`);
      } catch (notifyError) {
        console.error("Telegram foutmelding kon niet worden verzonden:", notifyError);
      }
    }
    return NextResponse.json({ ok: true });
  }
}
