import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import {
    STORED_SESSION_KEY_MAX_AGE_MS,
    forgetInstructorToken,
    instructorSessionStorageKey,
    instructorTokenRemovedByStorageEvent,
    instructorTokenStorageKey,
    isStoredSessionPastServerLifetime,
    listStoredInstructorSessions,
    readStoredInstructorToken,
    rememberInstructorSessionDetails,
    rememberInstructorToken
} from "../src/lib/client/instructorToken"
import { CREATED_MAX_AGE_MS, ENDED_RETENTION_MS, RUNNING_MAX_AGE_MS } from "../src/lib/sessionLifetimes"

// v0.26 (LEC-6, LEC-4): the create page lists the sessions whose key this
// browser stores, with the task and creation time the dashboard stored; the
// dashboard can forget the key on a shared computer, which also takes the
// session off that list. Where storage is blocked there is simply no list.

function withWindow(fakeWindow: Record<string, unknown>, run: () => void) {
    const scope = globalThis as unknown as { window?: unknown }
    const previous = scope.window
    Object.defineProperty(globalThis, "window", { configurable: true, writable: true, value: fakeWindow })
    try {
        run()
    } finally {
        if (previous === undefined) {
            delete scope.window
        } else {
            scope.window = previous
        }
    }
}

// a Storage with key() and length, as the browser's
function memoryStorage() {
    const map = new Map<string, string>()
    const storage = {
        get length() { return map.size },
        key: (index: number) => Array.from(map.keys())[index] ?? null,
        getItem: (key: string) => map.get(key) ?? null,
        setItem: (key: string, value: string) => { map.set(key, value) },
        removeItem: (key: string) => { map.delete(key) }
    }
    return { storage, map }
}

test("the list holds every session this browser has a key for, newest first, with the details the dashboard stored", () => {
    const { storage, map } = memoryStorage()
    withWindow({ localStorage: storage }, () => {
        assert.deepEqual(listStoredInstructorSessions(), [])
        rememberInstructorToken("OLDER1", "token-1")
        rememberInstructorToken("newer2", "token-2")
        rememberInstructorToken("NODET3", "token-3")
        // unrelated entries are no sessions
        map.set("cogclass_storage_probe", "1")
        map.set("cogclass_publication_ABCDEF", "{}")
        rememberInstructorSessionDetails("OLDER1", { taskName: "stroop_short", createdAtIso: "2026-11-14T08:00:00.000Z" })
        rememberInstructorSessionDetails("NEWER2", { taskName: "flanker", createdAtIso: "2026-11-15T09:30:00.000Z" })
        assert.deepEqual(listStoredInstructorSessions(), [
            { sessionCode: "NEWER2", taskName: "flanker", createdAtIso: "2026-11-15T09:30:00.000Z" },
            { sessionCode: "OLDER1", taskName: "stroop_short", createdAtIso: "2026-11-14T08:00:00.000Z" },
            { sessionCode: "NODET3", taskName: null, createdAtIso: null }
        ])
    })
})

test("details are stored only for a session whose key is in storage, and a damaged entry lists the code alone", () => {
    const { storage, map } = memoryStorage()
    withWindow({ localStorage: storage }, () => {
        rememberInstructorSessionDetails("NOKEY1", { taskName: "flanker", createdAtIso: "2026-11-15T09:30:00.000Z" })
        assert.equal(map.has(instructorSessionStorageKey("NOKEY1")), false)
        rememberInstructorToken("BROKEN", "token")
        map.set(instructorSessionStorageKey("BROKEN"), "{not json")
        assert.deepEqual(listStoredInstructorSessions(), [{ sessionCode: "BROKEN", taskName: null, createdAtIso: null }])
        map.set(instructorSessionStorageKey("BROKEN"), JSON.stringify({ taskName: 7, createdAtIso: "yesterday" }))
        assert.deepEqual(listStoredInstructorSessions(), [{ sessionCode: "BROKEN", taskName: null, createdAtIso: null }])
    })
})

test("forgetting the key removes the key, the list entry and a key kept in memory", () => {
    const { storage, map } = memoryStorage()
    withWindow({ localStorage: storage }, () => {
        rememberInstructorToken("FORGET", "token")
        rememberInstructorSessionDetails("FORGET", { taskName: "flanker", createdAtIso: "2026-11-15T09:30:00.000Z" })
        rememberInstructorToken("KEEPIT", "other")
        forgetInstructorToken("forget")
        assert.equal(map.has(instructorTokenStorageKey("FORGET")), false)
        assert.equal(map.has(instructorSessionStorageKey("FORGET")), false)
        assert.equal(readStoredInstructorToken("FORGET"), null)
        assert.deepEqual(listStoredInstructorSessions().map((session) => session.sessionCode), ["KEEPIT"])
    })
    const blocked: Record<string, unknown> = {}
    Object.defineProperty(blocked, "localStorage", { get: () => { throw new Error("SecurityError: access denied") } })
    withWindow(blocked, () => {
        // storage blocked: the key lives in this page's memory, and there is no list
        rememberInstructorToken("MEMORY", "token")
        assert.equal(readStoredInstructorToken("MEMORY"), "token")
        assert.deepEqual(listStoredInstructorSessions(), [])
        assert.doesNotThrow(() => forgetInstructorToken("MEMORY"))
        assert.equal(readStoredInstructorToken("MEMORY"), null)
    })
})

test("another tab that forgets the key of this session (or clears the site data) is noticed; other keys and a new key are not", () => {
    const { storage, map } = memoryStorage()
    withWindow({ localStorage: storage }, () => {
        rememberInstructorToken("ABC123", "token")
        rememberInstructorToken("OTHER1", "other")
        const tokenKey = instructorTokenStorageKey("ABC123")
        // the key is still there: nothing to do
        assert.equal(instructorTokenRemovedByStorageEvent({ key: tokenKey, newValue: null }, "abc123"), false)
        forgetInstructorToken("ABC123")
        assert.equal(instructorTokenRemovedByStorageEvent({ key: tokenKey, newValue: null }, "abc123"), true)
        // the whole storage cleared (key null)
        assert.equal(instructorTokenRemovedByStorageEvent({ key: null, newValue: null }, "ABC123"), true)
        // another session's key, the details entry, or a key written (pasted again) are no removal of this key
        assert.equal(instructorTokenRemovedByStorageEvent({ key: instructorTokenStorageKey("OTHER1"), newValue: null }, "ABC123"), false)
        assert.equal(instructorTokenRemovedByStorageEvent({ key: instructorSessionStorageKey("ABC123"), newValue: null }, "ABC123"), false)
        map.set(tokenKey, "token")
        assert.equal(instructorTokenRemovedByStorageEvent({ key: tokenKey, newValue: "token" }, "ABC123"), false)
        assert.equal(instructorTokenRemovedByStorageEvent({ key: null, newValue: null }, "ABC123"), false)
        assert.equal(instructorTokenRemovedByStorageEvent({ key: tokenKey, newValue: null }, ""), false)
    })
})

function read(file: string) {
    return fs.readFileSync(path.resolve(process.cwd(), file), "utf8")
}

test("a session the server does not know keeps its key until its stored creation lies beyond every lifetime on the server plus a day", () => {
    const hour = 60 * 60 * 1000
    // created, waiting up to 36 h, running up to 24 h, kept 12 h after End: 72 h at most, plus 24 h margin
    assert.equal(STORED_SESSION_KEY_MAX_AGE_MS, CREATED_MAX_AGE_MS + RUNNING_MAX_AGE_MS + ENDED_RETENTION_MS + 24 * hour)
    assert.equal(STORED_SESSION_KEY_MAX_AGE_MS, 96 * hour)
    const now = Date.parse("2026-11-20T12:00:00.000Z")
    const createdAgo = (ms: number) => ({ sessionCode: "ABC123", taskName: "flanker", createdAtIso: new Date(now - ms).toISOString() })
    // a server that started empty after a failed restore answers 404 for a session of this morning: keep the key
    assert.equal(isStoredSessionPastServerLifetime(createdAgo(2 * hour), now), false)
    assert.equal(isStoredSessionPastServerLifetime(createdAgo(72 * hour), now), false)
    assert.equal(isStoredSessionPastServerLifetime(createdAgo(STORED_SESSION_KEY_MAX_AGE_MS), now), false)
    assert.equal(isStoredSessionPastServerLifetime(createdAgo(STORED_SESSION_KEY_MAX_AGE_MS + 1), now), true)
    // no stored details (keys from before v0.26) or a time that does not parse: kept
    assert.equal(isStoredSessionPastServerLifetime({ sessionCode: "ABC123", taskName: null, createdAtIso: null }, now), false)
    assert.equal(isStoredSessionPastServerLifetime({ sessionCode: "ABC123", taskName: null, createdAtIso: "yesterday" }, now), false)
})

test("the create page asks the server only whether a listed session still exists, without the key, and hides the ones it reports gone", () => {
    const page = read("src/app/_screens/instructor-page.tsx")
    const check = page.slice(page.indexOf("const checkStoredSessions"), page.indexOf("void checkStoredSessions()"))
    assert.match(check, /listStoredInstructorSessions\(\)/)
    assert.match(check, /fetch\(`\/api\/instructor\/session\?code=\$\{encodeURIComponent\(session\.sessionCode\)\}`, \{ cache: "no-store" \}\)/)
    assert.doesNotMatch(check, /INSTRUCTOR_TOKEN_HEADER|method: "POST"/)
    assert.match(check, /response\.status === 404/)
    // a 404 hides the entry; the key goes only once the session is past every server lifetime
    assert.match(check, /if \(isStoredSessionPastServerLifetime\(session, Date\.now\(\)\)\) forgetInstructorToken\(session\.sessionCode\)/)
    assert.equal(check.match(/forgetInstructorToken\(/g)?.length, 1)
})

test("the dashboard forgets the key behind a confirmation, downgrades its live subscription and stores the details only while unlocked", () => {
    const page = read("src/app/_screens/instructor/session/session-page.tsx")
    const forget = page.slice(page.indexOf("const handleForgetKey"), page.indexOf("if (loading && !liveData && !missing)"))
    assert.match(forget, /forgetInstructorToken\(sessionCode\)/)
    assert.match(forget, /setInstructorToken\(null\)/)
    assert.match(forget, /instructorToken: null/)
    assert.match(page, /open=\{confirmAction === "forget"\}/)
    // another tab of this browser forgot the key: this tab locks the same way
    const otherTab = page.slice(page.indexOf("// v0.26 (LEC-4): \"Forget the key\" in another tab"), page.indexOf("if (loading && !liveData && !missing)"))
    assert.match(otherTab, /window\.addEventListener\("storage", handleStorage\)/)
    assert.match(otherTab, /window\.removeEventListener\("storage", handleStorage\)/)
    assert.match(otherTab, /instructorTokenRemovedByStorageEvent\(event, sessionCode\)/)
    assert.match(otherTab, /handleForgetKey\(\)/)
    const details = page.slice(page.indexOf("// v0.26 (LEC-6): the task and creation time"), page.indexOf("const executeAction"))
    assert.match(details, /instructorToken !== null && liveData && liveData\.restricted !== true/)
    assert.match(details, /rememberInstructorSessionDetails\(sessionCode,/)
})
