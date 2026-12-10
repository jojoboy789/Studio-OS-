# Studio OS newsletter setup

## Environment variables

Keep the existing values configured in the hosting environment:

- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL=Hello@capturedcode.com`
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_CHAT_ID`

Add these values:

- `RESEND_SEGMENT_ID`: create a Resend segment named **Studio OS nieuwsbrief** and copy its ID.
- `TELEGRAM_WEBHOOK_SECRET`: a long random secret (letters, numbers and underscores; Telegram accepts 1–256 characters).

The sender address/domain must be verified in Resend before emails can be delivered.

## Configure the Telegram webhook

After the site has been deployed to its final HTTPS domain, set the Telegram webhook to:

`https://YOUR-DOMAIN/api/telegram/webhook`

Run this from a secure terminal, using the same bot token already configured for the website:

```bash
curl -X POST "https://api.telegram.org/bot$TELEGRAM_BOT_TOKEN/setWebhook" \
  -d "url=https://YOUR-DOMAIN/api/telegram/webhook" \
  -d "secret_token=$TELEGRAM_WEBHOOK_SECRET"
```

Replace `YOUR-DOMAIN` with the actual public domain. Setting a webhook replaces any previously configured webhook for this Telegram bot, so verify that the bot is not already receiving updates at another endpoint before running this command.

The endpoint accepts commands only from the chat configured in `TELEGRAM_CHAT_ID`. Test it by sending `/nieuwsbrief` in that same chat.

## Newsletter flow

1. Send `/nieuwsbrief`.
2. Reply with the newsletter title.
3. Reply with the newsletter content.
4. Review the preview and reply `JA` to send or `NEE` to cancel.

The newsletter is sent to the configured Resend segment. Subscribers can use Resend's unsubscribe link in each broadcast.
