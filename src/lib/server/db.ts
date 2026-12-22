import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres"
import { Pool } from "pg"

import { dbErrorForLog } from "./dbErrorLog"
import * as schema from "./schema"

type GlobalWithDb = typeof globalThis & {
    cogclassPgPool?: Pool
    cogclassDb?: NodePgDatabase<typeof schema>
}

// Same globalThis pattern as serverStore: survives Next.js dev HMR.
const globalWithDb = globalThis as GlobalWithDb

// Returns null when DATABASE_URL is not configured so the publish feature
// degrades gracefully (e.g. local dev without Postgres) instead of crashing.
export function getDb(): NodePgDatabase<typeof schema> | null {
    if (!process.env.DATABASE_URL) return null

    if (!globalWithDb.cogclassDb) {
        globalWithDb.cogclassPgPool = new Pool({
            connectionString: process.env.DATABASE_URL,
            max: 5,
            // review of 2026-12, finding 10: a request waits this long for a
            // connection and a statement runs this long at most, so a
            // database that hangs fails the request instead of holding it
            connectionTimeoutMillis: 5000,
            statement_timeout: 15000,
            query_timeout: 20000
        })
        watchPoolErrors(globalWithDb.cogclassPgPool, "[DB_POOL_ERROR]")
        globalWithDb.cogclassDb = drizzle(globalWithDb.cogclassPgPool, { schema })
    }

    return globalWithDb.cogclassDb
}

// A connection that sits idle in the pool still hears from the database:
// when Postgres restarts or the network drops, the pool emits "error" for
// it. Without a listener Node takes that for an uncaught exception and ends
// the process, and with it every running session (review of 2026-12,
// finding 10). The pool has dropped the connection by then; the next query
// opens a new one. One line per minute at most, without connection details.
export function watchPoolErrors(pool: Pool, tag: string) {
    let lastLogAtMs = 0
    pool.on("error", (err) => {
        const nowMs = Date.now()
        if (nowMs - lastLogAtMs < 60 * 1000) return
        lastLogAtMs = nowMs
        console.error(tag, dbErrorForLog(err))
    })
}

export async function pingDb(): Promise<"ok" | "unconfigured" | "error"> {
    if (!process.env.DATABASE_URL) return "unconfigured"
    try {
        getDb()
        await globalWithDb.cogclassPgPool!.query("SELECT 1")
        return "ok"
    } catch {
        return "error"
    }
}
