import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { publishAutoSession, publishSession, retractAutoPublication, type AutoPublishInput, type PublishInput } from "../src/lib/server/publish"
import { publishedSessions } from "../src/lib/server/schema"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"

// v0.36.0, the database side of three findings of the code review of 2026-12:
// 01 the stored copy of the session's aggregate stays empty,
// 05 one entry per manage token, decided by the database in one statement,
// 06 an automatic entry can be taken back without touching a lecturer's entry.

const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8")

type Call = {
    op: "insert" | "update"
    values: Record<string, unknown>
    conflict?: { kind: "nothing" | "update"; target: unknown; set?: Record<string, unknown> }
    where?: unknown
}

// A stand-in for the drizzle client (getDb() returns globalThis.cogclassDb
// once DATABASE_URL is set). It has no select: a writer that reads before it
// writes fails here, which is the point of finding 05.
function withFakeDb(answers: { insert?: Array<{ id: string }>; update?: Array<{ id: string }> }, run: (calls: Call[]) => Promise<void>) {
    return async () => {
        const calls: Call[] = []
        const globalWithDb = globalThis as typeof globalThis & { cogclassDb?: unknown }
        const previousUrl = process.env.DATABASE_URL
        const previousDb = globalWithDb.cogclassDb
        process.env.DATABASE_URL = "postgres://fake/never-connected"
        globalWithDb.cogclassDb = {
            insert: () => ({
                values: (values: Record<string, unknown>) => {
                    const call: Call = { op: "insert", values }
                    calls.push(call)
                    const returning = async () => answers.insert ?? [{ id: "row-new" }]
                    return {
                        returning,
                        onConflictDoNothing: (config: { target: unknown }) => {
                            call.conflict = { kind: "nothing", target: config.target }
                            return { returning }
                        },
                        onConflictDoUpdate: (config: { target: unknown; set: Record<string, unknown> }) => {
                            call.conflict = { kind: "update", target: config.target, set: config.set }
                            return { returning }
                        }
                    }
                }
            }),
            update: () => ({
                set: (values: Record<string, unknown>) => {
                    const call: Call = { op: "update", values }
                    calls.push(call)
                    return {
                        where: (condition: unknown) => {
                            call.where = condition
                            return { returning: async () => answers.update ?? [] }
                        }
                    }
                }
            })
        }
        try {
            await run(calls)
        } finally {
            if (previousUrl === undefined) delete process.env.DATABASE_URL
            else process.env.DATABASE_URL = previousUrl
            globalWithDb.cogclassDb = previousDb
        }
    }
}

const TOKEN = "11111111-2222-4333-8444-555555555555"

const autoInput = (overrides: Partial<AutoPublishInput> = {}): AutoPublishInput => ({
    manageToken: TOKEN,
    taskName: "stroop_short",
    taskVersion: taskDefinitions.stroop_short.taskVersion,
    country: "DE",
    participantCount: 12,
    headlineLabel: "Stroop effect (ms)",
    distributionValues: [40, 50, 60, 70, 80, 90, 55, 65, 75, 85, 45, 95],
    ...overrides
})

const manualInput = (overrides: Partial<PublishInput> = {}): PublishInput => ({
    taskName: "stroop_short",
    taskVersion: taskDefinitions.stroop_short.taskVersion,
    country: "DE",
    institution: "Example University",
    participantCount: 12,
    headlineLabel: "Stroop effect (ms)",
    distribution: {},
    distributionValues: [40, 50, 60, 70, 80, 90, 55, 65, 75, 85, 45, 95],
    ...overrides
})

// --- finding 01 ------------------------------------------------------------

test("01: a lecturer's publication stores an empty aggregate, whatever the session held", withFakeDb({}, async (calls) => {
    // a caller that still passes the live aggregate (as the route did until v0.35.1) changes nothing
    const input = { ...manualInput(), aggregate: { medCongruent: 520, onlyOneStudentHadThis: 731 } } as PublishInput
    const result = await publishSession(input)
    assert.equal(result.ok, true)
    assert.equal(calls.length, 1)
    assert.deepEqual(calls[0].values.aggregate, {})
    assert.equal(JSON.stringify(calls[0].values).includes("731"), false)
}))

test("01: a republish and an automatic entry store an empty aggregate too", withFakeDb({ update: [{ id: "row-1" }] }, async (calls) => {
    const republished = await publishSession(manualInput({ manageToken: TOKEN }))
    assert.equal(republished.ok && republished.updated, true)
    assert.deepEqual(calls[0].values.aggregate, {})

    const automatic = await publishAutoSession({ ...autoInput(), aggregate: { onlyOneStudentHadThis: 731 } } as AutoPublishInput)
    assert.equal(automatic.ok, true)
    const insert = calls.find((call) => call.op === "insert")
    assert.ok(insert)
    assert.deepEqual(insert.values.aggregate, {})
}))

test("01: neither caller hands the live aggregate to a writer any more", () => {
    const route = read("src/app/api/instructor/session/route.ts")
    const publishCall = route.slice(route.indexOf("await publishSession({"), route.indexOf("serverStore.closeAutoPublication(sessionCode)", route.indexOf("await publishSession({")))
    assert.ok(publishCall.length > 0)
    assert.equal(/\baggregate:/.test(publishCall), false)
    const store = read("src/lib/serverStore.ts")
    const prepared = store.slice(store.indexOf("prepareAutoPublish(sessionCode: string)"), store.indexOf("async autoPublishAtEnd"))
    assert.ok(prepared.includes("distributionValues: aggregates.distribution.values"))
    assert.equal(/\baggregate: aggregates\.aggregate/.test(prepared), false)
    // nothing reads the column
    const sources = ["src/lib/server/publicationListing.ts", "src/lib/server/compare.ts", "src/lib/server/rankingCsv.ts"].filter((file) => fs.existsSync(path.join(process.cwd(), file)))
    for (const file of sources) assert.equal(read(file).includes("publishedSessions.aggregate"), false, file)
})

// --- finding 05 ------------------------------------------------------------

test("05: the automatic entry is one insert that the database decides, without a read before it", withFakeDb({}, async (calls) => {
    const result = await publishAutoSession(autoInput())
    assert.deepEqual(result, { ok: true, id: "row-new", updated: false })
    assert.equal(calls.length, 1)
    assert.equal(calls[0].op, "insert")
    assert.equal(calls[0].values.manageToken, TOKEN)
    assert.equal(calls[0].values.auto, true)
    assert.equal(calls[0].conflict?.kind, "nothing")
    assert.equal(calls[0].conflict?.target, publishedSessions.manageToken)
}))

test("05: a row under the token is replaced while it is still the automatic entry", withFakeDb({ insert: [], update: [{ id: "row-auto" }] }, async (calls) => {
    const result = await publishAutoSession(autoInput())
    assert.deepEqual(result, { ok: true, id: "row-auto", updated: true })
    assert.deepEqual(calls.map((call) => call.op), ["insert", "update"])
    // the update carries its condition (token, automatic, not taken back): a where clause was given
    assert.ok(calls[1].where !== undefined)
    assert.equal(calls[1].values.auto, true)
    // the token of a row is never rewritten
    assert.equal("manageToken" in calls[1].values, false)
}))

test("05: a row the lecturer took back or named stays as it is", withFakeDb({ insert: [], update: [] }, async (calls) => {
    const result = await publishAutoSession(autoInput())
    assert.deepEqual(result, { ok: false, code: "retracted" })
    assert.deepEqual(calls.map((call) => call.op), ["insert", "update"])
}))

test("05: the lecturer's Publish under the session's token turns into an update when the automatic entry got there first", withFakeDb({ update: [], insert: [{ id: "row-auto" }] }, async (calls) => {
    const result = await publishSession(manualInput({ manageToken: TOKEN, createUnderToken: true }))
    assert.deepEqual(result, { ok: true, id: "row-auto", manageToken: TOKEN, updated: false })
    assert.deepEqual(calls.map((call) => call.op), ["update", "insert"])
    const insert = calls[1]
    assert.equal(insert.conflict?.kind, "update")
    assert.equal(insert.conflict?.target, publishedSessions.manageToken)
    // the row becomes the lecturer's: named, not automatic, not taken back
    assert.equal(insert.conflict?.set?.institution, "Example University")
    assert.equal(insert.conflict?.set?.auto, false)
    assert.equal(insert.conflict?.set?.retractedAt, null)
    assert.equal("manageToken" in (insert.conflict?.set ?? {}), false)
}))

test("05: a token nobody made for the session still creates nothing", withFakeDb({ update: [] }, async (calls) => {
    const result = await publishSession(manualInput({ manageToken: TOKEN }))
    assert.deepEqual(result, { ok: false, code: "unknown_publication" })
    assert.deepEqual(calls.map((call) => call.op), ["update"])
}))

test("05: migration 0011 makes the token unique and empties the stored aggregates", () => {
    const statements = read("drizzle/0011_publication_token_unique.sql").split(/\r?\n/).filter((line) => line.trim() && !line.startsWith("--"))
    assert.deepEqual(statements, [
        "CREATE UNIQUE INDEX \"published_sessions_manage_token_idx\" ON \"published_sessions\" USING btree (\"manage_token\");--> statement-breakpoint",
        "UPDATE \"published_sessions\" SET \"aggregate\" = '{}'::jsonb WHERE \"aggregate\" <> '{}'::jsonb;"
    ])
    const journal = JSON.parse(read("drizzle/meta/_journal.json")) as { entries: Array<{ idx: number; tag: string; when: number }> }
    const index = journal.entries.findIndex((item) => item.tag === "0011_publication_token_unique")
    assert.equal(journal.entries[index].idx, 11)
    assert.equal(journal.entries[index - 1].tag, "0010_publication_auto")
    assert.ok(journal.entries[index].when > journal.entries[index - 1].when)

    const previous = JSON.parse(read("drizzle/meta/0010_snapshot.json"))
    const snapshot = JSON.parse(read("drizzle/meta/0011_snapshot.json"))
    assert.equal(snapshot.prevId, previous.id)
    const table = snapshot.tables["public.published_sessions"]
    const { published_sessions_manage_token_idx: tokenIndex, ...otherIndexes } = table.indexes
    assert.equal(tokenIndex.isUnique, true)
    assert.deepEqual(tokenIndex.columns.map((column: { expression: string }) => column.expression), ["manage_token"])
    // nothing else of the table changes: the column stays, NOT NULL as before
    assert.deepEqual(otherIndexes, previous.tables["public.published_sessions"].indexes)
    assert.deepEqual(table.columns, previous.tables["public.published_sessions"].columns)
    assert.equal(table.columns.aggregate.notNull, true)
    assert.equal(publishedSessions.aggregate.notNull, true)
})

// --- finding 06 ------------------------------------------------------------

test("06: taking an automatic entry back is one conditional update", withFakeDb({ update: [{ id: "row-auto" }] }, async (calls) => {
    assert.equal(await retractAutoPublication(TOKEN), true)
    assert.equal(calls.length, 1)
    assert.equal(calls[0].op, "update")
    assert.deepEqual(Object.keys(calls[0].values), ["retractedAt"])
    assert.ok(calls[0].values.retractedAt instanceof Date)
    assert.ok(calls[0].where !== undefined)
}))

test("06: nothing is taken back when no automatic entry stands under the token", withFakeDb({ update: [] }, async () => {
    assert.equal(await retractAutoPublication(TOKEN), false)
}))

test("06: the condition names the token, the automatic mark and the missing retraction", () => {
    const source = read("src/lib/server/publish.ts")
    const body = source.slice(source.indexOf("export async function retractAutoPublication"))
    const condition = body.slice(0, body.indexOf(".returning("))
    assert.ok(condition.includes("eq(publishedSessions.manageToken, manageToken)"))
    assert.ok(condition.includes("eq(publishedSessions.auto, true)"))
    assert.ok(condition.includes("isNull(publishedSessions.retractedAt)"))
})

test("06: without a database nothing is taken back and nothing throws", async () => {
    const previousUrl = process.env.DATABASE_URL
    delete process.env.DATABASE_URL
    try {
        assert.equal(await retractAutoPublication(TOKEN), false)
    } finally {
        if (previousUrl !== undefined) process.env.DATABASE_URL = previousUrl
    }
})
