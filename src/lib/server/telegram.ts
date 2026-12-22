// Telegram Bot API: one plain-text message into the operator's chat (the
// nightly digest). Same rules as Papertrek's sender, which shares the chat:
// no parse_mode (an unescaped underscore would silently drop a Markdown
// message), an 8-second timeout, never throws. The bot token is part of the
// request URL, so the URL is never logged; only Telegram's status and the
// first 200 characters of its answer are, because that description ("chat not
// found", "bot was blocked by the user") is the only debuggable thing.
// The chat id stays a string: group ids are negative and exceed 32 bits.

export type TelegramResult = { sent: true } | { sent: false; reason: string }

// TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID; typed as a plain string map so that
// process.env and small test objects both fit
export type TelegramEnv = { readonly [key: string]: string | undefined }

export type SendTelegramOptions = {
    env?: TelegramEnv
    fetchImpl?: typeof fetch
    timeoutMs?: number
    log?: (line: string) => void
}

export const TELEGRAM_MESSAGE_LIMIT = 4096

export function telegramConfigured(env: TelegramEnv = process.env): boolean {
    return Boolean(env.TELEGRAM_BOT_TOKEN?.trim() && env.TELEGRAM_CHAT_ID?.trim())
}

export async function sendTelegramMessage(text: string, options: SendTelegramOptions = {}): Promise<TelegramResult> {
    const env = options.env ?? process.env
    const token = env.TELEGRAM_BOT_TOKEN?.trim()
    const chatId = env.TELEGRAM_CHAT_ID?.trim()
    if (!token || !chatId) return { sent: false, reason: "not_configured" }
    if (!text.trim()) return { sent: false, reason: "empty_text" }

    const fetchImpl = options.fetchImpl ?? fetch
    const log = options.log ?? ((line: string) => console.error(line))
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 8000)
    try {
        const response = await fetchImpl(`https://api.telegram.org/bot${token}/sendMessage`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
                chat_id: chatId,
                text: text.slice(0, TELEGRAM_MESSAGE_LIMIT),
                disable_web_page_preview: true
            }),
            signal: controller.signal
        })
        if (response.ok) return { sent: true }
        const body = (await response.text().catch(() => "")).slice(0, 200)
        log(`telegram: sendMessage ${response.status} ${body}`)
        return { sent: false, reason: `http_${response.status}` }
    } catch (error) {
        const reason = error instanceof Error && error.name === "AbortError" ? "timeout" : "network_error"
        log(`telegram: sendMessage ${reason}${error instanceof Error ? ` ${error.message.slice(0, 200)}` : ""}`)
        return { sent: false, reason }
    } finally {
        clearTimeout(timer)
    }
}
