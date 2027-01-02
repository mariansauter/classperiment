import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import vm from "node:vm"

import { BEFORE_SEND_SCRIPT } from "../src/lib/analyticsBeforeSend"
import { ACK_REASON_SHARING_ENDED } from "../src/lib/apiContract"
import { classifySummaryAck, TERMINAL_ACK_CODES } from "../src/lib/client/summaryDelivery"

// v0.36.0, what the pages and the README show of four findings of the code
// review of 2026-12: 02 (the page's part of a withdrawal), 08 (the README's
// data statements), 16 (the rankings read the database on every request) and
// 19 (a lecturer's own session code leaves the analytics title).

const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8")

// --- finding 02 ------------------------------------------------------------

test("02: the refusal of a summary this device took back keeps the terminal code and is no failure for the page", () => {
    const refused = { ok: false, code: "submission_rejected_by_session_state" }
    assert.equal(classifySummaryAck({ ...refused, reason: ACK_REASON_SHARING_ENDED }, { deliveredEarlier: false }), "sharingEnded")
    assert.equal(classifySummaryAck({ ...refused, reason: ACK_REASON_SHARING_ENDED }, { deliveredEarlier: true }), "sharingEnded")
    // without the reason everything reads as before
    assert.equal(classifySummaryAck(refused, { deliveredEarlier: false }), "terminal")
    assert.equal(classifySummaryAck(refused, { deliveredEarlier: true }), "closedDelivered")
    // a page from before v0.36.0 ignores the reason and stops on the code
    assert.ok(TERMINAL_ACK_CODES.has(refused.code))

    const route = read("src/app/api/summary/route.ts")
    assert.match(route, /if \(ingest\.reason === "withdrawn"\) \{\s+return errorAck\("Submission rejected by session state", startTime, undefined, ACK_REASON_SHARING_ENDED\)/)
    assert.match(route, /\.\.\.\(reason \? \{ reason \} : \{\}\),/)
})

test("02: the page names its run and its summary when it asks for the deletion, and shares again under a new id", () => {
    const withdraw = read("src/app/api/summary/withdraw/route.ts")
    assert.match(withdraw, /serverStore\.withdrawSummary\(body\.sessionCode\.trim\(\)\.toUpperCase\(\), body\.clientId, \{ runId: body\.runId, summaryId: body\.summaryId \}\)/)

    const page = read("src/app/_screens/result-page.tsx")
    const request = page.slice(page.indexOf("const requestSummaryDeletion"), page.indexOf("// Sharing ends on this device first"))
    assert.ok(request.includes("runId: activeConfig?.runId"))
    assert.ok(request.includes("summaryId: useExperimentStore.getState().resultSummaryId ?? undefined"))

    // sharing again: the new id is made before the payload is built
    const send = page.slice(page.indexOf("const handleSendSummary"), page.indexOf("// The server deletes this device's summary"))
    const renew = send.indexOf("if (sendAnyway && !shareSummary) renewResultSummaryId()")
    assert.ok(renew > 0)
    assert.ok(renew < send.indexOf("const payload = buildSummaryPayload()"))
    assert.match(read("src/lib/store.ts"), /renewResultSummaryId: \(\) => set\(\{ resultSummaryId: generateUuid\(\) \}\)/)

    // the answer "sharing ended": no error, no retry, the existing sentence
    const outcome = page.slice(page.indexOf("if (outcome === \"sharingEnded\")"), page.indexOf("if (outcome === \"closedDelivered\")"))
    for (const step of ["setShareSummary(false)", "setSendStatus(\"IDLE\")", "setSendMsg(t(\"submission.notShared\"))", "safeLocalStorage.removeItem(queueKey)"]) {
        assert.ok(outcome.includes(step), step)
    }
    for (const code of ["de", "en", "fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"]) {
        const messages = JSON.parse(read(`messages/${code}.json`))
        assert.ok(typeof messages.pages.result.submission.notShared === "string" && messages.pages.result.submission.notShared.length > 0, code)
    }
})

// --- finding 08 ------------------------------------------------------------

test("08: the README says what leaves the browser and what the database keeps", () => {
    const readme = read("README.md")
    // the statements the review found to be wrong are gone
    for (const gone of [
        "Raw trial data never leaves the student's browser",
        "for published session aggregates only",
        "per-key class medians",
        "but not the task settings",
        "At the current snapshot"
    ]) {
        assert.equal(readme.includes(gone), false, gone)
    }
    // what stands in their place
    for (const said of [
        "for each trial a short stimulus code, the response, whether it was correct, and the reaction time",
        "enough to reconstruct a run trial by trial",
        "the complete local data set of the task stays on the device",
        "one anonymous usage record per session",
        "`session_usage`",
        "`feedback`",
        "\"Publish the class result anonymously\" is pre-selected",
        "or when it expires without having been ended",
        "the task settings of the session",
        "fewer than 5 persons",
        "scripts/e2eAutoPublish.cjs",
        "privacy notice at `/privacy`",
        "whoever runs a fork has to replace them with their own"
    ]) {
        assert.ok(readme.includes(said), said)
    }
    // the numbers are the code's
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const policy = require("../src/lib/publishPolicy") as typeof import("../src/lib/publishPolicy")
    assert.equal(policy.MIN_PUBLISH_PARTICIPANTS, 10)
    assert.ok(readme.includes("only from 10 students with an evaluable result"))
    // no person is named in it
    assert.equal(/\b(Prof|Dr)\. /.test(readme), false)
})

// --- finding 16 ------------------------------------------------------------

test("16: the rankings page reads the list and the counts from the database on every request", () => {
    const page = read("src/app/[locale]/rankings/page.tsx")
    assert.equal(page.includes("unstable_cache"), false)
    assert.equal(/revalidate/.test(page), false)
    assert.equal(page.includes("next/cache"), false)
    assert.match(page, /const entryCounts = await countPublishedSessionsByTaskAndCountry\(\)/)
    assert.match(page, /const listRankings = async \(taskName: string, country\?: string, institution\?: string, limit\?: number\) => \{\s+const rows = await listPublishedSessions\(\{ taskName, country, institution, limit \}\)/)
    // the JSON API and the CSV were never cached
    for (const route of ["src/app/api/rankings/route.ts", "src/app/api/rankings/csv/route.ts"]) {
        assert.match(read(route), /export const dynamic = "force-dynamic"/, route)
    }
})

// --- finding 19 ------------------------------------------------------------

type Payload = { url?: string; referrer?: string; title?: string }

function beforeSend(payload: Payload): Payload {
    const sandbox = { window: {} as { classperimentBeforeSend?: (type: string, payload: Payload) => Payload } }
    vm.runInNewContext(BEFORE_SEND_SCRIPT, sandbox)
    assert.equal(typeof sandbox.window.classperimentBeforeSend, "function")
    return sandbox.window.classperimentBeforeSend!("event", payload)
}

test("19: a lecturer's own code of 4 to 12 characters leaves the title of its session page", () => {
    for (const code of ["PSYCH2026", "KOGNITION1", "ABCD", "STATISTIK123", "AB12CD"]) {
        const sent = beforeSend({ url: `/en/instructor/session/${code}`, title: `Live session ${code} | Classperiment`, referrer: `https://classperiment.com/de/instructor/session/${code}?x=1` })
        assert.equal(sent.url, "/en/instructor/session/_code_", code)
        assert.equal(sent.title, "Live session _code_ | Classperiment", code)
        assert.equal(sent.referrer, "https://classperiment.com/de/instructor/session/_code_", code)
        assert.equal(JSON.stringify(sent).includes(code), false, code)
    }
    // the address in lower case, the title in capitals
    const lower = beforeSend({ url: "/de/instructor/session/psych2026", title: "Live-Sitzung PSYCH2026" })
    assert.equal(lower.title, "Live-Sitzung _code_")
    assert.equal(lower.url, "/de/instructor/session/_code_")
})

test("19: a code in the query leaves the title too, and the six-character rules stay", () => {
    const joined = beforeSend({ url: "/en/consent?code=PSYCH2026&utm_source=flyer", title: "Join PSYCH2026" })
    assert.equal(joined.url, "/en/consent?utm_source=flyer")
    assert.equal(joined.title, "Join _code_")

    // a generated code elsewhere: six characters with a digit
    assert.equal(beforeSend({ url: "/en/result", title: "Result AB12CD" }).title, "Result _code_")
    // an ordinary title keeps its words, also six-letter ones and a part of the address that is no code
    assert.equal(beforeSend({ url: "/en/teach", title: "Teach STROOP in class" }).title, "Teach STROOP in class")
    assert.equal(beforeSend({ url: "/en/instructor/session/x", title: "Live session X" }).title, "Live session X")
    // a broken payload never blocks the tracker
    assert.deepEqual(beforeSend({ url: "/en/instructor/session/%E0%A4%A", title: "Live session" }), { url: "/en/instructor/session/_code_", title: "Live session" })
})

test("19: the component renders this very script", () => {
    const component = read("src/components/analytics/UmamiScript.tsx")
    assert.match(component, /import \{ BEFORE_SEND_SCRIPT \} from "@\/lib\/analyticsBeforeSend"/)
    assert.match(component, /dangerouslySetInnerHTML=\{\{ __html: BEFORE_SEND_SCRIPT \}\}/)
    assert.match(component, /data-before-send="classperimentBeforeSend"/)
    // the custom-code pattern of the create route is the one the script allows for
    assert.match(read("src/app/api/instructor/session/route.ts"), /CUSTOM_SESSION_CODE_PATTERN = \/\^\[A-Z0-9\]\{4,12\}\$\//)
    assert.ok(BEFORE_SEND_SCRIPT.includes("/^[A-Za-z0-9]{4,12}$/"))
})
