import { timingSafeEqual } from "node:crypto"

// Constant-time check of an "Authorization: Bearer <secret>" header against a
// server-side secret (CRON_SECRET for the scheduled jobs, ADMIN_TOKEN for every
// operator route). An unset secret authorises nobody.
export function bearerMatches(authorizationHeader: string | null | undefined, secret: string | undefined): boolean {
    const expectedSecret = secret?.trim()
    if (!expectedSecret) return false
    const given = Buffer.from(authorizationHeader ?? "")
    const expected = Buffer.from(`Bearer ${expectedSecret}`)
    return given.length === expected.length && timingSafeEqual(given, expected)
}
