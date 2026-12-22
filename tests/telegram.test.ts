import assert from "node:assert/strict"
import test from "node:test"

import { bearerMatches } from "../src/lib/server/bearerAuth"
import { TELEGRAM_MESSAGE_LIMIT, sendTelegramMessage, telegramConfigured } from "../src/lib/server/telegram"

const env = { TELEGRAM_BOT_TOKEN: "123456:TEST-TOKEN", TELEGRAM_CHAT_ID: "-1001234567890123" }

type Call = { url: string; init: RequestInit }

function fakeFetch(status: number, body = "", calls: Call[] = []): typeof fetch {
    return (async (url: string | URL | Request, init?: RequestInit) => {
        calls.push({ url: String(url), init: init ?? {} })
        return new Response(body, { status })
    }) as typeof fetch
}

test("not configured: no request is made, both variables are required", async () => {
    const calls: Call[] = []
    assert.equal(telegramConfigured({}), false)
    assert.equal(telegramConfigured({ TELEGRAM_BOT_TOKEN: "x" }), false)
    assert.equal(telegramConfigured({ TELEGRAM_BOT_TOKEN: " ", TELEGRAM_CHAT_ID: "1" }), false)
    assert.equal(telegramConfigured(env), true)
    const result = await sendTelegramMessage("hello", { env: {}, fetchImpl: fakeFetch(200, "", calls) })
    assert.deepEqual(result, { sent: false, reason: "not_configured" })
    assert.equal(calls.length, 0)
})

test("payload: Bot API URL with the token, POST JSON, chat id as a string, no parse_mode, no preview", async () => {
    const calls: Call[] = []
    const result = await sendTelegramMessage("Classperiment — Sunday 8 November\nSessions: 3 today", { env, fetchImpl: fakeFetch(200, '{"ok":true}', calls) })
    assert.deepEqual(result, { sent: true })
    assert.equal(calls.length, 1)
    assert.equal(calls[0].url, "https://api.telegram.org/bot123456:TEST-TOKEN/sendMessage")
    assert.equal(calls[0].init.method, "POST")
    const body = JSON.parse(String(calls[0].init.body))
    assert.deepEqual(body, {
        chat_id: "-1001234567890123",
        text: "Classperiment — Sunday 8 November\nSessions: 3 today",
        disable_web_page_preview: true
    })
    assert.equal(typeof body.chat_id, "string")
    assert.equal("parse_mode" in body, false)
    assert.ok(calls[0].init.signal, "an abort signal carries the timeout")
})

test("a rejected request never throws: status and the first 200 characters of the answer are logged", async () => {
    const logged: string[] = []
    const result = await sendTelegramMessage("x", { env, fetchImpl: fakeFetch(400, `{"ok":false,"description":"Bad Request: chat not found"}${"!".repeat(300)}`), log: (line) => logged.push(line) })
    assert.deepEqual(result, { sent: false, reason: "http_400" })
    assert.equal(logged.length, 1)
    assert.ok(logged[0].startsWith("telegram: sendMessage 400 "))
    assert.ok(logged[0].includes("chat not found"))
    assert.ok(logged[0].length <= "telegram: sendMessage 400 ".length + 200)
    assert.ok(!logged[0].includes("TEST-TOKEN"), "the token never reaches the log")
})

test("network errors and timeouts become reasons, not exceptions", async () => {
    const logged: string[] = []
    const failing = (async () => { throw new TypeError("fetch failed") }) as unknown as typeof fetch
    assert.deepEqual(await sendTelegramMessage("x", { env, fetchImpl: failing, log: (line) => logged.push(line) }), { sent: false, reason: "network_error" })
    const aborting = (async (_url: string | URL | Request, init?: RequestInit) => {
        await new Promise<void>((resolve, reject) => {
            init?.signal?.addEventListener("abort", () => {
                const error = new Error("aborted")
                error.name = "AbortError"
                reject(error)
            })
            setTimeout(resolve, 200)
        })
        return new Response("", { status: 200 })
    }) as typeof fetch
    assert.deepEqual(await sendTelegramMessage("x", { env, fetchImpl: aborting, timeoutMs: 20, log: (line) => logged.push(line) }), { sent: false, reason: "timeout" })
    assert.equal(logged.length, 2)
})

test("empty text is refused locally; long text is cut at Telegram's limit", async () => {
    const calls: Call[] = []
    assert.deepEqual(await sendTelegramMessage("   ", { env, fetchImpl: fakeFetch(200, "", calls) }), { sent: false, reason: "empty_text" })
    assert.equal(calls.length, 0)
    await sendTelegramMessage("a".repeat(5000), { env, fetchImpl: fakeFetch(200, "", calls) })
    assert.equal(JSON.parse(String(calls[0].init.body)).text.length, TELEGRAM_MESSAGE_LIMIT)
})

test("bearer check: constant-time equality, nothing authorised without a secret", () => {
    assert.equal(bearerMatches("Bearer s3cret", "s3cret"), true)
    assert.equal(bearerMatches("Bearer s3cret", " s3cret "), true)
    assert.equal(bearerMatches("Bearer s3cre", "s3cret"), false)
    assert.equal(bearerMatches("Bearer S3CRET", "s3cret"), false)
    assert.equal(bearerMatches("s3cret", "s3cret"), false)
    assert.equal(bearerMatches(null, "s3cret"), false)
    assert.equal(bearerMatches("Bearer ", ""), false)
    assert.equal(bearerMatches("Bearer x", undefined), false)
})
