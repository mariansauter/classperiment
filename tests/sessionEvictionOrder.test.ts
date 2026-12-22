import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after, mock } from "node:test"

// v0.25 (decision 19): the creation brake, harder. When the global cap of 500
// forces an eviction, the never-started sessions of the origin that is
// creating go first, so a flood pushes out its own sessions before any
// lecturer's prepared one. A session whose dashboard is open is protected
// also when that dashboard polls over HTTP without a WebSocket: a request
// with its instructor token in the last 10 minutes counts as use.
//
// Isolation as in sessionCreationBrake.test.ts: a fresh temporary working
// directory before the store loads.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-eviction-test-"))
process.chdir(tempDir)
delete process.env.DATABASE_URL

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { serverStore } = require("../src/lib/serverStore") as typeof import("../src/lib/serverStore")
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { NO_PROXY_ORIGIN_KEY } = require("../src/lib/server/originKey") as typeof import("../src/lib/server/originKey")

type Controller = { timer: NodeJS.Timeout | null }
const globalWithControllers = globalThis as typeof globalThis & {
    cogclassStatePersistence?: Controller
    cogclassUsageController?: Controller
}

process.on("exit", () => {
    try {
        process.chdir(originalCwd)
        fs.rmSync(tempDir, { recursive: true, force: true })
    } catch {
        // best effort: a leftover lives in the OS temp directory
    }
})

after(() => {
    for (const controller of [globalWithControllers.cogclassStatePersistence, globalWithControllers.cogclassUsageController]) {
        if (controller?.timer) {
            clearTimeout(controller.timer)
            controller.timer = null
        }
    }
})

const MAX_OPEN_PER_ORIGIN = 50
const MAX_SESSIONS = 500
const MINUTE = 60 * 1000

let counter = 0
// the route's order: reserve, then create with the same origin
function create(originKey: string | null): string {
    const outcome = serverStore.reserveCreation(originKey)
    assert.equal(outcome, "ok")
    counter++
    const code = `EVC${String(counter).padStart(4, "0")}`
    serverStore.createSession(code, { taskName: "stroop_short", taskVersion: "1.0", config: { trialsCount: 24, timeoutMs: 2000 }, originKey })
    return code
}

const fillCodes: string[] = []
const floodCodes: string[] = []

// one fake clock that runs on from test to test, so that every session's
// creation time is in the same time line
let clockMs = Date.parse("2026-11-16T08:00:00.000Z")
function useFakeClock(t: { after: (fn: () => void) => void }) {
    mock.timers.enable({ apis: ["Date", "setTimeout"], now: clockMs })
    t.after(() => {
        clockMs = Date.now()
        mock.timers.reset()
    })
}

test("at the cap a new session of an origin evicts that origin's oldest unused session first", (t) => {
    // the clock moves 1 ms per session, so "oldest" is a real time order
    useFakeClock(t)

    // lecturers' sessions prepared in the morning, from ten networks
    for (let index = 0; index < 460; index++) {
        fillCodes.push(create(`origin-lecturers-${Math.floor(index / MAX_OPEN_PER_ORIGIN)}`))
        mock.timers.tick(1)
    }
    // later: a flood from one network fills the rest of the store
    while (serverStore.getHealthStats().totalSessions < MAX_SESSIONS) {
        floodCodes.push(create("origin-flood"))
        mock.timers.tick(1)
    }
    assert.equal(floodCodes.length, MAX_SESSIONS - 460)
    assert.ok(floodCodes.length < MAX_OPEN_PER_ORIGIN, "the flood is still below its per-origin limit")

    // the flood creates on: it evicts its own oldest session, not the morning's
    const next = create("origin-flood")
    assert.equal(serverStore.getSession(floodCodes[0]), undefined, "the flood's own oldest went")
    assert.ok(serverStore.getSession(fillCodes[0]), "the oldest prepared session stays")
    assert.ok(serverStore.getSession(next))
    assert.equal(serverStore.getHealthStats().totalSessions, MAX_SESSIONS)

    // every production request without the proxy's headers shares one origin:
    // its own sessions go first as well
    const noProxyFirst = create(NO_PROXY_ORIGIN_KEY)
    assert.ok(serverStore.getSession(noProxyFirst))
    assert.equal(serverStore.getSession(fillCodes[0]), undefined, "a first session of a new origin evicts the oldest of all")
    create(NO_PROXY_ORIGIN_KEY)
    assert.equal(serverStore.getSession(noProxyFirst), undefined, "the second evicts the first of the same origin")
    assert.ok(serverStore.getSession(fillCodes[1]))
})

test("an origin without sessions (or local development without an origin) evicts the oldest of all", (t) => {
    useFakeClock(t)
    create("origin-new")
    assert.equal(serverStore.getSession(fillCodes[1]), undefined)
    create(null)
    assert.equal(serverStore.getSession(fillCodes[2]), undefined)
    assert.ok(serverStore.getSession(fillCodes[3]))
})

test("a dashboard that polls with the instructor token protects its session for 10 minutes", (t) => {
    useFakeClock(t)

    // the oldest remaining session's dashboard polls (no WebSocket)
    const polled = fillCodes[3]
    serverStore.noteInstructorActivity(polled)
    create("origin-other-1")
    assert.ok(serverStore.getSession(polled), "protected right after the poll")
    assert.equal(serverStore.getSession(fillCodes[4]), undefined, "the next oldest went instead")

    // 9 minutes later, without a further poll: still protected
    mock.timers.tick(9 * MINUTE)
    create("origin-other-2")
    assert.ok(serverStore.getSession(polled))
    assert.equal(serverStore.getSession(fillCodes[5]), undefined)

    // more than 10 minutes after the last poll: an ordinary unused session again
    mock.timers.tick(1 * MINUTE + 1)
    create("origin-other-3")
    assert.equal(serverStore.getSession(polled), undefined)
    assert.ok(serverStore.getSession(fillCodes[6]))
})

test("an instructor request for an unknown session records nothing; a purge forgets the activity", (t) => {
    useFakeClock(t)
    serverStore.noteInstructorActivity("NO-SUCH-SESSION")
    const code = fillCodes[6]
    serverStore.noteInstructorActivity(code)
    serverStore.purgeSession(code)
    assert.equal(serverStore.getSession(code), undefined)
    // below the cap again: the next session evicts nobody
    create("origin-other-4")
    assert.ok(serverStore.getSession(fillCodes[7]))
    assert.equal(serverStore.getHealthStats().totalSessions, MAX_SESSIONS)
})
