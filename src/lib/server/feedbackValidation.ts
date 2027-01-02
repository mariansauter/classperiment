// Pure validation for the feedback endpoint: no database imports so it can
// be unit-tested (tests/feedback.test.ts).

import type { AppLocale } from "../locale/registry"
import { matchLocale } from "./resolveLocale"

export const FEEDBACK_TYPES = ["bug", "idea", "other"] as const
export type FeedbackType = (typeof FEEDBACK_TYPES)[number]

// a locale this build routes (production: en, de, fr, es, pt-BR, it, pl, tr, ja, hu); stored in
// feedback.locale, a varchar(5): every registry code is at most 5 characters
// (tests/feedback.test.ts guards it)
export type FeedbackLocale = AppLocale

export interface FeedbackInput {
    type: FeedbackType
    message: string
    email: string | null
    page: string
    locale: FeedbackLocale
    viewport: string
    touch: boolean
}

export const MESSAGE_MIN_LENGTH = 10
export const MESSAGE_MAX_LENGTH = 2000

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
// Whatever follows /instructor/session/ is a session code — the dashboard
// uppercases lowercase URLs, so a lowercase code is live too; scrub the whole
// segment. The client scrubs first, the server re-applies so a stale or
// tampered client can never leak one.
const SESSION_CODE_PATH = /\/instructor\/session\/[^/?#]+/g

export function scrubPagePath(page: string): string {
    return page.replace(SESSION_CODE_PATH, "/instructor/session/_code_")
}

export function isValidFeedbackId(id: unknown): id is string {
    return typeof id === "string" && UUID_PATTERN.test(id)
}

// Body -> validated input, or null on any violation (the route answers 400).
// The honeypot is handled by the route before this runs.
export function validateFeedbackInput(body: unknown): FeedbackInput | null {
    if (!body || typeof body !== "object") return null
    const raw = body as Record<string, unknown>

    if (typeof raw.type !== "string" || !(FEEDBACK_TYPES as readonly string[]).includes(raw.type)) return null
    const type = raw.type as FeedbackType

    if (typeof raw.message !== "string") return null
    const message = raw.message.trim()
    if (message.length < MESSAGE_MIN_LENGTH || message.length > MESSAGE_MAX_LENGTH) return null

    // optional: absent, null or blank all mean "no email"
    let email: string | null = null
    if (raw.email !== undefined && raw.email !== null) {
        if (typeof raw.email !== "string") return null
        const trimmed = raw.email.trim()
        if (trimmed.length > 0) {
            if (trimmed.length > 200 || !EMAIL_PATTERN.test(trimmed)) return null
            email = trimmed
        }
    }

    if (typeof raw.page !== "string" || raw.page.length === 0 || raw.page.length > 200) return null
    if (!raw.page.startsWith("/") || raw.page.includes("?")) return null
    const page = scrubPagePath(raw.page)

    // the dialog sends useLocale(); a locale this build does not route is refused
    const locale: FeedbackLocale | null = matchLocale(raw.locale)
    if (locale === null) return null

    if (typeof raw.viewport !== "string" || raw.viewport.length > 20) return null
    if (typeof raw.touch !== "boolean") return null

    return { type, message, email, page, locale, viewport: raw.viewport, touch: raw.touch }
}
