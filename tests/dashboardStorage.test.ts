import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { readStoredInstructorToken, rememberInstructorToken } from "../src/lib/client/instructorToken"

// LEC-5 on the dashboard: a browser that blocks site data throws on the mere
// access of window.localStorage. The create page then keeps the key in this
// tab's memory and shows the backup code; the dashboard must find that key,
// and a pasted backup code must unlock it, without a single throw.

function withBlockedWindow(run: () => void) {
    const scope = globalThis as unknown as { window?: unknown }
    const previous = scope.window
    const fake: Record<string, unknown> = {}
    Object.defineProperty(fake, "localStorage", { get: () => { throw new Error("SecurityError: access denied") } })
    Object.defineProperty(globalThis, "window", { configurable: true, writable: true, value: fake })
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

test("a pasted backup code unlocks the dashboard where storage is blocked", () => {
    withBlockedWindow(() => {
        assert.equal(readStoredInstructorToken("PASTE2"), null)
        // the paste path: the write does not stick, and does not throw
        assert.doesNotThrow(() => rememberInstructorToken("PASTE2", "PASTED-KEY"))
        // the next read (fetchLiveHttp, the socket subscription) carries it
        assert.equal(readStoredInstructorToken("PASTE2"), "PASTED-KEY")
    })
})

function dashboardSource() {
    return fs.readFileSync(path.resolve(process.cwd(), "src/app/_screens/instructor/session/session-page.tsx"), "utf8")
}

test("the dashboard touches browser storage only through the safe helpers", () => {
    const page = dashboardSource()
    assert.doesNotMatch(page, /(?<![A-Za-z])localStorage\./)
    assert.doesNotMatch(page, /sessionStorage\./)
    const readToken = page.slice(page.indexOf("const readStoredToken"), page.indexOf("const fetchLiveHttp"))
    assert.match(readToken, /readStoredInstructorToken\(sessionCode\)/)
})

test("the paste unlocks the dashboard whether or not the key could be stored", () => {
    const page = dashboardSource()
    const paste = page.slice(page.indexOf("const handleTokenSubmit"), page.indexOf("if (loading && !liveData && !missing)"))
    assert.match(paste, /rememberInstructorToken\(sessionCode, token\)/)
    assert.ok(paste.indexOf("rememberInstructorToken(") < paste.indexOf("setInstructorToken(token)"))
    assert.doesNotMatch(paste, /if \(!?rememberInstructorToken/)
})

test("a clone keeps the new session's key and names the brake or the cap when refused", () => {
    const page = dashboardSource()
    const execute = page.slice(page.indexOf("const executeAction"), page.indexOf("const executeRevealStage"))
    assert.match(execute, /rememberInstructorToken\(payload\.sessionCode, payload\.instructorToken\)/)
    const describe = page.slice(page.indexOf("const describeActionError"), page.indexOf("const readStoredToken"))
    assert.match(describe, /case ACK_TOO_MANY_OPEN_SESSIONS:\s*return translateTask\("pages\.instructor\.errors\.tooManyOpenSessions"\)/)
    assert.match(describe, /case ACK_SERVER_FULL:\s*return translateTask\("pages\.instructor\.errors\.serverFull"\)/)
})

test("a publication is shown before its record is stored, so a blocked write cannot hide a live entry", () => {
    const page = dashboardSource()
    const publish = page.slice(page.indexOf("const executePublish"), page.indexOf("const executeUnpublish"))
    assert.ok(publish.indexOf("setPublication(record)") < publish.indexOf("safeLocalStorage.setItem(publicationStorageKey(sessionCode)"))
})
