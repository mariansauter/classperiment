import assert from "node:assert/strict"
import test, { after } from "node:test"

import { createUsageRecord, finalizeUsage, markUsageRowPublished, recordUsageFinished, recordUsageJoin, recordUsageSessionEnded, recordUsageSessionStarted, usageMap } from "../src/lib/server/usageStats"

// v0.36.0, finding 09 of the code review of 2026-12: a usage row that was
// written successfully cleared the session's "to be written" mark even when
// the record had changed while the database answered, and two writes of one
// row could overtake each other. Here the database is a stand-in whose
// answers the test gives by hand.

type Row = { id: string; finishedCount: number; joinedCount: number; endedAt: Date | null }
type PendingWrite = { row: Row; answer: (ok: boolean) => void }

const pending: PendingWrite[] = []
// the "published" marks of purged sessions, in the order they reached the database
const marks: Array<{ values: Record<string, unknown>; pendingThen: number }> = []
const globalWithDb = globalThis as typeof globalThis & {
    cogclassDb?: unknown
    cogclassUsageController?: { dirtyCodes: Set<string>; timer: NodeJS.Timeout | null }
}
const previousUrl = process.env.DATABASE_URL
const previousDb = globalWithDb.cogclassDb
process.env.DATABASE_URL = "postgres://fake/never-connected"
globalWithDb.cogclassDb = {
    insert: () => ({
        values: (row: Row) => ({
            onConflictDoUpdate: () => new Promise<void>((resolve, reject) => {
                // the row as it was handed over, not as the record reads later
                pending.push({ row: { ...row }, answer: (ok) => (ok ? resolve() : reject(new Error("connection refused"))) })
            })
        })
    }),
    update: () => ({
        set: (values: Record<string, unknown>) => ({
            where: async () => { marks.push({ values, pendingThen: pending.length }) }
        })
    })
}

after(() => {
    if (previousUrl === undefined) delete process.env.DATABASE_URL
    else process.env.DATABASE_URL = previousUrl
    globalWithDb.cogclassDb = previousDb
    const controller = globalWithDb.cogclassUsageController
    if (controller?.timer) {
        clearTimeout(controller.timer)
        controller.timer = null
    }
})

const tick = async () => {
    for (let index = 0; index < 5; index++) await new Promise<void>((resolve) => setImmediate(resolve))
}
const isDirty = (code: string) => globalWithDb.cogclassUsageController?.dirtyCodes.has(code) === true

function create(code: string) {
    createUsageRecord(code, { taskName: "stroop_short", locale: "en", instructorCountry: "DE", practiceTrials: 0, taskVersion: "1.0" })
}

test("09: a change that arrives while the row is being written keeps the row marked for another write", async () => {
    create("USGAA2")
    recordUsageSessionStarted("USGAA2", new Date().toISOString())
    await tick()
    assert.equal(pending.length, 1)
    assert.equal(pending[0].row.finishedCount, 0)

    // a result arrives while the database is still answering
    recordUsageFinished("USGAA2", true, 0)
    assert.equal(isDirty("USGAA2"), true)
    pending.shift()!.answer(true)
    await tick()
    assert.equal(isDirty("USGAA2"), true, "the row in the database is behind the record: the mark stays")

    // the next write carries the result, and with nothing new in between the mark goes
    recordUsageSessionEnded("USGAA2", new Date().toISOString())
    await tick()
    assert.equal(pending.length, 1)
    assert.equal(pending[0].row.finishedCount, 1)
    pending.shift()!.answer(true)
    await tick()
    assert.equal(isDirty("USGAA2"), false)
})

test("09: two writes of one row follow each other, and the later one carries the later state", async () => {
    create("USGBB3")
    recordUsageSessionStarted("USGBB3", new Date().toISOString())
    await tick()
    assert.equal(pending.length, 1)
    // the first write is on its way; the session goes on and ends
    recordUsageJoin("USGBB3", "DE")
    recordUsageFinished("USGBB3", true, 0)
    recordUsageSessionEnded("USGBB3", new Date().toISOString())
    await tick()
    // the second write waits for the first: one statement is on its way, not two
    assert.equal(pending.length, 1)
    assert.equal(pending[0].row.endedAt, null)
    assert.equal(pending[0].row.finishedCount, 0)

    // more arrives before the first answer
    recordUsageFinished("USGBB3", true, 0)
    pending.shift()!.answer(true)
    await tick()
    assert.equal(pending.length, 1)
    // built when its turn came: the state of now, not of when it was asked for
    assert.equal(pending[0].row.finishedCount, 2)
    assert.ok((pending[0].row as Row).endedAt instanceof Date)
    pending.shift()!.answer(true)
    await tick()
    assert.equal(pending.length, 0)
    // the last result arrived after the second write was asked for: still to be written
    assert.equal(isDirty("USGBB3"), true)
})

test("09: the published mark of an expired session waits for the session's last write", async () => {
    create("USGDD5")
    const usageId = usageMap.get("USGDD5")!.usageId
    // the row's first write, at creation
    await tick()
    assert.equal(pending.length, 1)
    pending.shift()!.answer(true)
    await tick()
    assert.equal(pending.length, 0)
    // the purge writes the record one last time (published: false) ...
    finalizeUsage("USGDD5")
    // ... and the entry written at expiry marks the row right after
    const marked = markUsageRowPublished(usageId)
    await tick()
    assert.equal(pending.length, 1)
    assert.equal(marks.length, 0, "the mark waits while the last write is on its way")
    pending.shift()!.answer(true)
    await marked
    assert.deepEqual(marks, [{ values: { published: true }, pendingThen: 0 }])
    assert.equal(usageMap.has("USGDD5"), false)
})

test("09: a failed write keeps the mark, and the write after it is not held up", async () => {
    create("USGCC4")
    recordUsageSessionStarted("USGCC4", new Date().toISOString())
    await tick()
    pending.shift()!.answer(false)
    await tick()
    assert.equal(isDirty("USGCC4"), true)

    recordUsageSessionEnded("USGCC4", new Date().toISOString())
    await tick()
    assert.equal(pending.length, 1)
    pending.shift()!.answer(true)
    await tick()
    assert.equal(isDirty("USGCC4"), false)
    assert.ok(usageMap.has("USGCC4"))
})
