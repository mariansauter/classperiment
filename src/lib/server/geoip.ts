import fs from "node:fs"
import { Reader, type CountryResponse } from "mmdb-lib"

// App-level IP -> ISO-3166-1-alpha-2 country lookup for the anonymous usage
// statistics (usageStats.ts). Reads a LOCAL MaxMind-format database file
// (DB-IP Country Lite, CC BY 4.0, free monthly download from db-ip.com) via
// the pure-JS mmdb-lib package — no network call ever leaves the server.
//
// PRIVACY CONTRACT: the client IP is used transiently for this lookup and
// discarded; it is never stored, never logged, and never put into an error
// message. Only the 2-letter country code (or null) leaves this module.
//
// The database path comes from GEOIP_DB_PATH. A missing/unreadable/corrupt
// file degrades gracefully: every lookup returns null and the usage feature
// keeps working without countries (the normal state in local dev).

type GlobalWithGeo = typeof globalThis & {
    // undefined = not tried yet; null = tried once and unavailable (missing
    // env/file/corrupt db) — tried exactly once per process, like the other
    // server singletons, so a broken file never turns into per-request I/O
    cogclassGeoReader?: Reader<CountryResponse> | null
}

const globalWithGeo = globalThis as GlobalWithGeo

function getReader(): Reader<CountryResponse> | null {
    if (globalWithGeo.cogclassGeoReader !== undefined) return globalWithGeo.cogclassGeoReader

    const dbPath = process.env.GEOIP_DB_PATH
    if (!dbPath) {
        globalWithGeo.cogclassGeoReader = null
        return null
    }

    try {
        const buffer = fs.readFileSync(dbPath)
        globalWithGeo.cogclassGeoReader = new Reader<CountryResponse>(buffer)
        console.log("[GEOIP_LOADED] country database loaded")
    } catch {
        // deliberately no error object in the log: keep this path boring and
        // guaranteed free of request data
        console.warn("[GEOIP_UNAVAILABLE] GEOIP_DB_PATH not readable — usage stats will have no countries")
        globalWithGeo.cogclassGeoReader = null
    }
    return globalWithGeo.cogclassGeoReader
}

// Conservative shape checks so header junk is dropped before it reaches the
// mmdb reader; anything that does not look like an IP resolves to null.
const IPV4_PATTERN = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/
const IPV6_PATTERN = /^[0-9a-fA-F:]{2,45}$/

function normalizeIp(candidate: string): string | null {
    let ip = candidate.trim()
    // bracketed IPv6 ("[::1]") as some proxies format it
    if (ip.startsWith("[") && ip.endsWith("]")) ip = ip.slice(1, -1)
    // IPv4-mapped IPv6 (::ffff:1.2.3.4) — unwrap to plain IPv4
    const mapped = /^::ffff:(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})$/i.exec(ip)
    if (mapped) ip = mapped[1]

    const v4 = IPV4_PATTERN.exec(ip)
    if (v4) {
        return v4.slice(1).every((octet) => Number(octet) <= 255) ? ip : null
    }
    if (ip.includes(":") && IPV6_PATTERN.test(ip)) return ip
    return null
}

// X-Real-IP first: the proxy sets it from the socket address, so a client
// cannot forge it. X-Forwarded-For is client-influenced — nginx only APPENDS
// the real address ($proxy_add_x_forwarded_for) — so only its LAST entry is
// used as a fallback. Null when neither is present (direct `next dev`).
// Same order as the feedback rate limiter (feedback.ts).
export function extractClientIp(headers: Headers): string | null {
    const realIp = headers.get("x-real-ip")
    if (realIp) {
        const ip = normalizeIp(realIp)
        if (ip) return ip
    }
    const forwardedFor = headers.get("x-forwarded-for")
    if (forwardedFor) {
        const entries = forwardedFor.split(",")
        return normalizeIp(entries[entries.length - 1])
    }
    return null
}

// ISO-3166-1-alpha-2 code (e.g. "DE") or null. Never throws, never logs the input.
export function lookupCountry(ip: string | null): string | null {
    if (!ip) return null
    const reader = getReader()
    if (!reader) return null
    try {
        const record = reader.get(ip)
        const iso = record?.country?.iso_code
        return typeof iso === "string" && /^[A-Z]{2}$/.test(iso) ? iso : null
    } catch {
        // mmdb-lib throws on unparseable input; the IP must not appear anywhere
        return null
    }
}

// Convenience for API routes: request headers -> country code, IP discarded here.
export function countryFromRequestHeaders(headers: Headers): string | null {
    return lookupCountry(extractClientIp(headers))
}
