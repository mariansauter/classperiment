import { createHash, randomBytes } from "node:crypto"
import { dbErrorForLog } from "./dbErrorLog"
import { desc, eq, isNotNull, isNull, lt } from "drizzle-orm"

import { getDb } from "./db"
import { feedback, type FeedbackRow } from "./schema"
import type { FeedbackInput, FeedbackType } from "./feedbackValidation"

import packageJson from "../../../package.json"

// In-app feedback (bug / idea / other): validation, persistence, the
// in-memory rate limiter and the optional ntfy push notification.
//
// PRIVACY CONTRACT: the client IP is hashed for the rate-limit key and kept
// only in a process-local Map with TTL pruning — it is never stored, never
// logged, never sent anywhere. Session codes are scrubbed from the page path
// a second time here (the client already does it), and the ntfy push carries
// only the feedback TYPE, never the message text or the email.

// Pure validation lives in feedbackValidation.ts (no db imports) so it can be
// unit-tested; re-exported here for the routes.
export {
    FEEDBACK_TYPES,
    MESSAGE_MAX_LENGTH,
    MESSAGE_MIN_LENGTH,
    isValidFeedbackId,
    scrubPagePath,
    validateFeedbackInput,
    type FeedbackInput,
    type FeedbackLocale,
    type FeedbackType
} from "./feedbackValidation"

// ---------------------------------------------------------------------------
// Rate limiter: max RATE_LIMIT_MAX accepted submissions per client per window.
// Keyed by sha256(client IP) so the raw address never sits in memory longer
// than the request; the Map lives on globalThis like the other server
// singletons (survives Next.js dev HMR) and is pruned on a fixed cadence.

const RATE_LIMIT_MAX = 5
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000
const RATE_LIMIT_SWEEP_INTERVAL_MS = 60 * 1000

type RateLimitState = {
    // key -> accepted-submission timestamps (ms) inside the current window
    hits: Map<string, number[]>
    lastSweepAtMs: number
    // per-process random salt: the key is not a plain hash of the address
    salt: string
}

type GlobalWithFeedback = typeof globalThis & {
    cogclassFeedbackRateLimit?: RateLimitState
}

const globalWithFeedback = globalThis as GlobalWithFeedback

function getRateLimitState(): RateLimitState {
    if (!globalWithFeedback.cogclassFeedbackRateLimit) {
        globalWithFeedback.cogclassFeedbackRateLimit = {
            hits: new Map(),
            lastSweepAtMs: Date.now(),
            salt: randomBytes(16).toString("hex")
        }
    }
    return globalWithFeedback.cogclassFeedbackRateLimit
}

// Drops expired timestamps for every key so the Map cannot grow unbounded
// under a slow trickle of distinct clients; cheap because each key holds at
// most RATE_LIMIT_MAX entries.
function sweepRateLimit(state: RateLimitState, nowMs: number): void {
    if (nowMs - state.lastSweepAtMs < RATE_LIMIT_SWEEP_INTERVAL_MS) return
    state.lastSweepAtMs = nowMs
    const cutoff = nowMs - RATE_LIMIT_WINDOW_MS
    for (const [key, stamps] of state.hits) {
        const live = stamps.filter((t) => t > cutoff)
        if (live.length === 0) state.hits.delete(key)
        else state.hits.set(key, live)
    }
}

// Opaque within this process (salted hash, memory only, never logged).
// x-real-ip is set by nginx from the socket address and cannot be spoofed;
// x-forwarded-for is client-influenced, so only its LAST entry (the one nginx
// appended) is used as a fallback.
export function rateLimitKeyFromHeaders(headers: Headers): string {
    const realIp = headers.get("x-real-ip")?.trim()
    const forwarded = (headers.get("x-forwarded-for") ?? "").split(",").map((part) => part.trim()).filter(Boolean)
    const ip = realIp || forwarded[forwarded.length - 1] || "local"
    return createHash("sha256").update(getRateLimitState().salt).update(ip).digest("hex")
}

// Reserves a slot synchronously — before the route awaits the insert — so N
// concurrent requests from one client cannot all pass a check-then-act gap.
// Returns the reservation stamp, or null when the window is full.
export function reserveSubmission(key: string): number | null {
    const state = getRateLimitState()
    const nowMs = Date.now()
    sweepRateLimit(state, nowMs)
    const cutoff = nowMs - RATE_LIMIT_WINDOW_MS
    const live = (state.hits.get(key) ?? []).filter((t) => t > cutoff)
    if (live.length >= RATE_LIMIT_MAX) return null
    live.push(nowMs)
    state.hits.set(key, live)
    return nowMs
}

// Gives the slot back when the insert failed: only ACCEPTED submissions count.
export function releaseSubmission(key: string, stamp: number): void {
    const state = getRateLimitState()
    const live = state.hits.get(key)
    if (!live) return
    const index = live.indexOf(stamp)
    if (index !== -1) live.splice(index, 1)
    if (live.length === 0) state.hits.delete(key)
}

// ---------------------------------------------------------------------------
// Persistence. Every helper returns null / "unavailable" without DATABASE_URL
// (local dev) so the feature degrades like publish/usage instead of crashing.

export async function insertFeedback(input: FeedbackInput, userAgent: string): Promise<{ id: string } | null> {
    const db = getDb()
    if (!db) return null

    try {
        const inserted = await db.insert(feedback)
            .values({
                type: input.type,
                message: input.message,
                email: input.email,
                page: input.page,
                locale: input.locale,
                appVersion: packageJson.version.slice(0, 20),
                userAgent: userAgent.trim().slice(0, 300),
                viewport: input.viewport,
                touch: input.touch
            })
            .returning({ id: feedback.id })
        return { id: inserted[0].id }
    } catch (err) {
        console.error("[FEEDBACK_DB_ERROR]", dbErrorForLog(err))
        return null
    }
}

const RETENTION_MONTHS = 24

// Enforces the privacy policy's retention promise without a cron job: runs
// after every insert and before every inbox load.
export async function purgeExpiredFeedback(): Promise<void> {
    const db = getDb()
    if (!db) return
    const cutoff = new Date()
    cutoff.setMonth(cutoff.getMonth() - RETENTION_MONTHS)
    try {
        await db.delete(feedback).where(lt(feedback.createdAt, cutoff))
    } catch (err) {
        console.error("[FEEDBACK_PURGE_DB_ERROR]", dbErrorForLog(err))
    }
}

export type FeedbackStatusFilter = "open" | "done" | "all"

const LIST_LIMIT = 500

// Newest first, capped: the operator inbox is small and reviewed by hand.
export async function listFeedback(status: FeedbackStatusFilter): Promise<FeedbackRow[] | null> {
    const db = getDb()
    if (!db) return null

    try {
        await purgeExpiredFeedback()
        const query = db.select().from(feedback)
        const filtered = status === "open"
            ? query.where(isNull(feedback.doneAt))
            : status === "done"
                ? query.where(isNotNull(feedback.doneAt))
                : query
        return await filtered.orderBy(desc(feedback.createdAt)).limit(LIST_LIMIT)
    } catch (err) {
        console.error("[FEEDBACK_LIST_DB_ERROR]", dbErrorForLog(err))
        return null
    }
}

export type FeedbackMutationResult = "ok" | "not_found" | "unavailable"

export async function setFeedbackDone(id: string, done: boolean): Promise<FeedbackMutationResult> {
    const db = getDb()
    if (!db) return "unavailable"

    try {
        const updated = await db.update(feedback)
            .set({ doneAt: done ? new Date() : null })
            .where(eq(feedback.id, id))
            .returning({ id: feedback.id })
        return updated.length > 0 ? "ok" : "not_found"
    } catch (err) {
        console.error("[FEEDBACK_DONE_DB_ERROR]", dbErrorForLog(err))
        return "unavailable"
    }
}

export async function deleteFeedback(id: string): Promise<FeedbackMutationResult> {
    const db = getDb()
    if (!db) return "unavailable"

    try {
        const deleted = await db.delete(feedback)
            .where(eq(feedback.id, id))
            .returning({ id: feedback.id })
        return deleted.length > 0 ? "ok" : "not_found"
    } catch (err) {
        console.error("[FEEDBACK_DELETE_DB_ERROR]", dbErrorForLog(err))
        return "unavailable"
    }
}

// ---------------------------------------------------------------------------
// ntfy push (optional, NTFY_TOPIC unset = off). Fire-and-forget: the HTTP
// response to the sender never waits on it, and any failure is a warning.
// The payload is deliberately just the type — never the message or the email.

const NTFY_TIMEOUT_MS = 5000

export function notifyFeedbackViaNtfy(type: FeedbackType): void {
    const topic = process.env.NTFY_TOPIC
    if (!topic) return

    const base = (process.env.NTFY_URL || "https://ntfy.sh").replace(/\/+$/, "")
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), NTFY_TIMEOUT_MS)

    fetch(`${base}/${encodeURIComponent(topic)}`, {
        method: "POST",
        headers: {
            Title: "Classperiment Feedback",
            Tags: "speech_balloon",
            Priority: "default"
        },
        body: `Neues Feedback (${type}) auf classperiment.com`,
        signal: controller.signal
    })
        .then((res) => {
            if (!res.ok) console.warn(`[FEEDBACK_NTFY_FAILED] status ${res.status}`)
        })
        .catch(() => {
            // aborted (timeout) or network error — no request data in the log
            console.warn("[FEEDBACK_NTFY_FAILED] request failed or timed out")
        })
        .finally(() => clearTimeout(timer))
}
