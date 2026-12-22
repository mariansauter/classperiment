// Shareable lesson presets: a task + configuration encoded into a URL, so a
// ready-to-run lesson can travel by email, syllabus, or chat — the platform's
// only sharing primitive in an accountless design. The payload is treated as
// HOSTILE input on decode: shape-checked field by field, and the instructor
// page additionally runs validateConfig + clampConfigToFields before any
// value reaches the form.
//
// A session's completion link never travels in a preset: the server releases
// it only with an accepted summary or to the instructor key, and a link that
// is passed around (and lands in proxy logs) would give it away. A colleague
// who opens the link must not start a study with the first one's code either.

export interface LessonPreset {
    taskName: string
    config: Record<string, number>
    feedbackUrl?: string
    collectDemographics?: boolean
}

const PRESET_VERSION = 1
// Bounds the hostile input, but must also fit every link encodeLessonPreset
// can build: a 300-character feedback link whose every character takes six
// bytes in the JSON (an escaped control character) plus a task config come to
// about 2600. Still well inside the request-line limits of browsers and proxies.
const MAX_PRESET_LENGTH = 6000
const MAX_CONFIG_KEYS = 24
const MAX_LINK_URL_LENGTH = 300

// base64url without padding, isomorphic (browser + node test runner).
// The browser path goes through TextEncoder/TextDecoder: raw btoa throws
// InvalidCharacterError for any character above U+00FF, and feedback URLs
// pasted from Word/CMSes routinely carry en-dashes and curly quotes.
function toBase64Url(text: string): string {
    let base64: string
    if (typeof window === "undefined") {
        base64 = Buffer.from(text, "utf8").toString("base64")
    } else {
        const bytes = new TextEncoder().encode(text)
        let binary = ""
        for (const byte of bytes) binary += String.fromCharCode(byte)
        base64 = window.btoa(binary)
    }
    return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function fromBase64Url(text: string): string | null {
    const base64 = text.replace(/-/g, "+").replace(/_/g, "/")
    try {
        if (typeof window === "undefined") {
            return Buffer.from(base64, "base64").toString("utf8")
        }
        const binary = window.atob(base64)
        const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
        return new TextDecoder("utf-8").decode(bytes)
    } catch {
        return null
    }
}

// same rule as the create route applies to feedbackUrl
function isValidLinkUrl(value: unknown): value is string {
    return typeof value === "string" &&
        value.length > 0 &&
        value.length <= MAX_LINK_URL_LENGTH &&
        /^https?:\/\//i.test(value)
}

export function encodeLessonPreset(preset: LessonPreset): string {
    const payload: Record<string, unknown> = {
        v: PRESET_VERSION,
        taskName: preset.taskName,
        config: preset.config
    }
    // validated at the single choke point both copy buttons share: a typo'd
    // feedback URL must never produce a link that decodes to nothing
    if (isValidLinkUrl(preset.feedbackUrl)) payload.feedbackUrl = preset.feedbackUrl
    if (preset.collectDemographics === true) payload.collectDemographics = true
    return toBase64Url(JSON.stringify(payload))
}

export function decodeLessonPreset(encoded: unknown): LessonPreset | null {
    if (typeof encoded !== "string" || encoded.length === 0 || encoded.length > MAX_PRESET_LENGTH) return null

    const json = fromBase64Url(encoded)
    if (json === null) return null

    let parsed: unknown
    try {
        parsed = JSON.parse(json)
    } catch {
        return null
    }

    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return null
    const candidate = parsed as Record<string, unknown>
    if (candidate.v !== PRESET_VERSION) return null
    if (typeof candidate.taskName !== "string" || candidate.taskName.length === 0 || candidate.taskName.length > 80) return null
    if (typeof candidate.config !== "object" || candidate.config === null || Array.isArray(candidate.config)) return null

    // numeric fields only: today every task config value is a number, and
    // rejecting everything else keeps injected objects/strings out of the form
    const config: Record<string, number> = {}
    const entries = Object.entries(candidate.config as Record<string, unknown>)
    if (entries.length > MAX_CONFIG_KEYS) return null
    for (const [key, value] of entries) {
        if (typeof value !== "number" || !Number.isFinite(value)) return null
        config[key] = value
    }

    // a bad OPTIONAL field must not discard the task and config the link was
    // shared for — drop just the field. A completionUrl in the payload (an
    // earlier development build wrote one, or it is crafted) is ignored like
    // any unknown field.
    const feedbackUrl = isValidLinkUrl(candidate.feedbackUrl) ? candidate.feedbackUrl : undefined

    return {
        taskName: candidate.taskName,
        config,
        feedbackUrl,
        collectDemographics: candidate.collectDemographics === true ? true : undefined
    }
}
