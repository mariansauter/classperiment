import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test, { after } from "node:test"

import type { Pool } from "pg"

import { getDb, watchPoolErrors } from "../src/lib/server/db"
import { listPublishedSessions } from "../src/lib/server/publish"
import { fetchUsageRows } from "../src/lib/server/usageQueries"

// v0.36.0, finding 10 of the code review of 2026-12: an error of an idle
// database connection ended the process (the pool had no listener), a
// database that hangs held requests without limit, and a failed listing
// query answered with a 500 instead of the "not available" answer.

const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8")

const globalWithDb = globalThis as typeof globalThis & { cogclassDb?: unknown; cogclassPgPool?: Pool }
const previousUrl = process.env.DATABASE_URL
const previousDb = globalWithDb.cogclassDb
const previousPool = globalWithDb.cogclassPgPool

after(async () => {
    if (previousUrl === undefined) delete process.env.DATABASE_URL
    else process.env.DATABASE_URL = previousUrl
    const pool = globalWithDb.cogclassPgPool
    globalWithDb.cogclassDb = previousDb
    globalWithDb.cogclassPgPool = previousPool
    if (pool && pool !== previousPool) await pool.end()
})

test("10: the application's pool has an error listener and limits, and an idle connection's error does not throw", (t) => {
    // a pool is made without opening a connection: nothing listens on this port
    process.env.DATABASE_URL = "postgres://nobody@127.0.0.1:9/none"
    delete globalWithDb.cogclassDb
    delete globalWithDb.cogclassPgPool
    assert.ok(getDb())
    const pool = (globalThis as { cogclassPgPool?: Pool }).cogclassPgPool
    assert.ok(pool)
    assert.ok(pool.listenerCount("error") >= 1)
    const options = (pool as unknown as { options: Record<string, unknown> }).options
    assert.equal(options.max, 5)
    assert.equal(options.connectionTimeoutMillis, 5000)
    assert.equal(options.statement_timeout, 15000)
    assert.equal(options.query_timeout, 20000)

    const logged: unknown[][] = []
    t.mock.method(console, "error", (...args: unknown[]) => { logged.push(args) })
    // what Postgres sends to idle connections when it restarts
    const error = Object.assign(new Error("terminating connection due to administrator command"), { code: "57P01" })
    assert.doesNotThrow(() => pool.emit("error", error, undefined as never))
    assert.doesNotThrow(() => pool.emit("error", error, undefined as never))
    // one line per minute, with the tag and without the connection string
    assert.equal(logged.length, 1)
    assert.equal(logged[0][0], "[DB_POOL_ERROR]")
    assert.equal(JSON.stringify(logged).includes("127.0.0.1"), false)
})

test("10: without a listener the same event would end the process, which is what the watch prevents", () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { EventEmitter } = require("node:events") as typeof import("node:events")
    const bare = new EventEmitter()
    assert.throws(() => bare.emit("error", new Error("terminating connection")))
    const watched = new EventEmitter()
    const original = console.error
    console.error = () => {}
    try {
        watchPoolErrors(watched as unknown as Pool, "[TEST_POOL_ERROR]")
        assert.doesNotThrow(() => watched.emit("error", new Error("terminating connection")))
    } finally {
        console.error = original
    }
    // the visitor-count pool is watched too and waits for a connection no longer than the main one
    const umami = read("src/lib/server/umamiDb.ts")
    assert.match(umami, /new Pool\(\{ connectionString, max: 1, statement_timeout: 10000, connectionTimeoutMillis: 5000 \}\)/)
    assert.match(umami, /watchPoolErrors\(globalWithUmami\.cogclassUmamiPool, "\[UMAMI_POOL_ERROR\]"\)/)
})

test("10: a listing query that fails answers null, so the page and both APIs say \"not available\"", async (t) => {
    t.mock.method(console, "error", () => {})
    process.env.DATABASE_URL = "postgres://fake/never-connected"
    // the query is refused when it is sent
    const failing = { limit: async () => { throw new Error("connect ECONNREFUSED 127.0.0.1:5432") } }
    globalWithDb.cogclassDb = { select: () => ({ from: () => ({ where: () => ({ orderBy: () => failing }) }) }) }
    assert.equal(await listPublishedSessions({ taskName: "stroop_short" }), null)
    // or the client throws at once
    globalWithDb.cogclassDb = { select: () => { throw new Error("pool is closed") } }
    assert.equal(await listPublishedSessions({}), null)

    for (const route of ["src/app/api/rankings/route.ts", "src/app/api/rankings/csv/route.ts"]) {
        const source = read(route)
        assert.match(source, /if \(listed === null\) \{\s+return NextResponse\.json\(\{ ok: false, code: "publishing_unavailable"[^}]+\}, \{ status: 503 \}\)/, route)
    }
    assert.match(read("src/app/[locale]/rankings/page.tsx"), /const serviceDown = rows === null/)
})

test("10: the usage report's query answers null on a failure, and its route says 503", async (t) => {
    t.mock.method(console, "error", () => {})
    process.env.DATABASE_URL = "postgres://fake/never-connected"
    globalWithDb.cogclassDb = { select: () => ({ from: async () => { throw new Error("timeout exceeded when trying to connect") } }) }
    assert.equal(await fetchUsageRows(), null)
    globalWithDb.cogclassDb = { select: () => ({ from: async () => [] }) }
    assert.deepEqual(await fetchUsageRows(), [])
    assert.match(read("src/app/api/admin/usage/route.ts"), /database_unavailable/)
})
