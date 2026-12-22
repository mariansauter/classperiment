import assert from "node:assert/strict"
import test from "node:test"
import { generateRandomSessionCode, generateRunId, generateUniqueSessionCode, getJoinBlockReason } from "../src/lib/session/sessionLifecycle"

test("generateRandomSessionCode returns six characters from the unambiguous alphabet", () => {
    const codes = new Set<string>()
    for (let index = 0; index < 500; index++) {
        const code = generateRandomSessionCode()
        assert.match(code, /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{6}$/)
        codes.add(code)
    }
    assert.ok(codes.size > 490, `expected distinct codes, got ${codes.size} of 500`)
})

test("generateUniqueSessionCode skips collisions and returns the first free code", () => {
    const generatedCodes = ["ABC123", "LOCKED", "FREE12"]
    let index = 0

    const code = generateUniqueSessionCode(
        (candidate) => candidate === "ABC123" || candidate === "LOCKED",
        10,
        () => generatedCodes[index++]
    )

    assert.equal(code, "FREE12")
})

test("getJoinBlockReason distinguishes locked, ended, and joinable sessions", () => {
    assert.equal(getJoinBlockReason({ allowJoin: false, status: "running" }), "session_locked")
    assert.equal(getJoinBlockReason({ allowJoin: true, status: "ended" }), "session_ended")
    assert.equal(getJoinBlockReason({ allowJoin: true, status: "running" }), null)
})

test("generateRunId returns a fresh 16-character id each time", () => {
    const ids = new Set<string>()
    for (let i = 0; i < 200; i++) {
        const runId = generateRunId()
        assert.match(runId, /^[2-9A-HJKMNP-Z]{16}$/)
        ids.add(runId)
    }
    assert.equal(ids.size, 200)
})
