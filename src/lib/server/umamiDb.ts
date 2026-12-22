import { Pool } from "pg"

import { watchPoolErrors } from "./db"

// Read-only look into the Umami database on the same host, for the nightly
// digest's visitor line. UMAMI_DATABASE_URL is the connection string Umami
// itself uses (or a read-only role); the website id comes from
// UMAMI_WEBSITE_ID or the NEXT_PUBLIC_UMAMI_WEBSITE_ID the tracker already
// needs. Only counts leave this module: distinct sessions, page views and the
// most frequent country code of the day.

type GlobalWithUmami = typeof globalThis & { cogclassUmamiPool?: Pool }

const globalWithUmami = globalThis as GlobalWithUmami

// UMAMI_DATABASE_URL, UMAMI_WEBSITE_ID, NEXT_PUBLIC_UMAMI_WEBSITE_ID
export type UmamiEnv = { readonly [key: string]: string | undefined }

export type UmamiVisitors = {
    visitors: number
    pageviews: number
    topCountry: string | null
    // share of the day's visitors from topCountry, 0..1
    topCountryShare: number | null
}

export function umamiWebsiteId(env: UmamiEnv = process.env): string | undefined {
    return env.UMAMI_WEBSITE_ID?.trim() || env.NEXT_PUBLIC_UMAMI_WEBSITE_ID?.trim() || undefined
}

export function umamiConfigured(env: UmamiEnv = process.env): boolean {
    return Boolean(env.UMAMI_DATABASE_URL?.trim() && umamiWebsiteId(env))
}

function umamiPool(connectionString: string): Pool {
    if (!globalWithUmami.cogclassUmamiPool) {
        globalWithUmami.cogclassUmamiPool = new Pool({ connectionString, max: 1, statement_timeout: 10000, connectionTimeoutMillis: 5000 })
        // an idle connection's error must not end the process (db.ts)
        watchPoolErrors(globalWithUmami.cogclassUmamiPool, "[UMAMI_POOL_ERROR]")
    }
    return globalWithUmami.cogclassUmamiPool
}

// Visitors between two instants (half-open). Returns null when Umami is not
// configured; throws on a query error (the digest turns that into one
// "unavailable" line).
export async function fetchUmamiVisitors(from: Date, to: Date, env: UmamiEnv = process.env): Promise<UmamiVisitors | null> {
    const websiteId = umamiWebsiteId(env)
    const connectionString = env.UMAMI_DATABASE_URL?.trim()
    if (!connectionString || !websiteId) return null
    const pool = umamiPool(connectionString)
    const totals = await pool.query<{ visitors: string; pageviews: string }>(
        `SELECT count(DISTINCT session_id)::text AS visitors,
                count(*) FILTER (WHERE event_type = 1)::text AS pageviews
           FROM website_event
          WHERE website_id = $1 AND created_at >= $2 AND created_at < $3`,
        [websiteId, from, to]
    )
    const top = await pool.query<{ country: string; n: string }>(
        `SELECT s.country, count(DISTINCT s.session_id)::text AS n
           FROM website_event e
           JOIN session s ON s.session_id = e.session_id
          WHERE e.website_id = $1 AND e.created_at >= $2 AND e.created_at < $3 AND s.country IS NOT NULL
          GROUP BY s.country
          ORDER BY 2 DESC, 1
          LIMIT 1`,
        [websiteId, from, to]
    )
    const visitors = Number(totals.rows[0]?.visitors ?? 0)
    const pageviews = Number(totals.rows[0]?.pageviews ?? 0)
    const topRow = top.rows[0]
    return {
        visitors,
        pageviews,
        topCountry: topRow?.country ?? null,
        topCountryShare: topRow && visitors > 0 ? Number(topRow.n) / visitors : null
    }
}
