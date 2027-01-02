import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { dbErrorForLog } from "../src/lib/server/dbErrorLog"
import { buildInstructorPresenterData, MIN_PUBLISHED_MEAN_PERSONS, publishablePresenter, stripSmallGroupMeans } from "../src/lib/tasks/instructorPresenter"
import { PINNED_TASKS, regressionClass } from "./presenterRegressionFixtures"

// Two findings of the audit of the legal texts (2026-11): a failed database
// write must not put the row into the log, and a published entry keeps no
// mean that rests on fewer than five persons.

test("a database error is logged by its cause, never with the query's values", () => {
    const cause = Object.assign(new Error("connect ECONNREFUSED 127.0.0.1:5432"), { code: "ECONNREFUSED" })
    const ormError = Object.assign(new Error('Failed query: insert into "feedback" ("message", "email") values ($1, $2)\nparams: the text a person typed,person@example.org'), { cause })
    const line = dbErrorForLog(ormError)
    assert.equal(line, "Error [ECONNREFUSED]: connect ECONNREFUSED 127.0.0.1:5432")
    assert.ok(!line.includes("person@example.org") && !line.includes("typed"))
    // without a driver error behind it, the ORM's message is reduced to its kind
    const bare = dbErrorForLog(new Error("Failed query: update x set token = $1\nparams: 3f1c-secret-token"))
    assert.equal(bare, "Error: query failed")
    // an ordinary error keeps the start of its message on one line
    assert.equal(dbErrorForLog(new TypeError("value too long\nfor type character varying(200)")), "TypeError: value too long for type character varying(200)")
    assert.ok(dbErrorForLog(new Error("x".repeat(500))).length <= 170)
    assert.equal(dbErrorForLog("boom"), "unknown error")
    assert.equal(dbErrorForLog(null), "unknown error")
})

const metric = (count: number, mean = 40) => ({ mean, ciLow: mean - 5, ciHigh: mean + 5, count })

test("a published entry keeps no mean of fewer than five persons, wherever it sits", () => {
    assert.equal(MIN_PUBLISHED_MEAN_PERSONS, 5)
    const snapshot = {
        kind: "generic",
        participantCount: 14,
        hero: { id: "hero", label: "Effect", metric: metric(14) },
        plot: { series: [{ id: "a", metric: metric(14) }, { id: "b", metric: metric(1), singleObservation: true }] },
        cards: [{ id: "c1", metric: metric(4) }, { id: "c2", metric: metric(5) }, { id: "c3", metric: null }],
        supplementary: [{ id: "s", count: 3, plot: { series: [{ id: "x", metric: metric(3) }] }, difference: { label: "d", metric: metric(2) } }],
        subgroups: { levels: [{ id: "reached", persons: 11, metric: metric(11) }, { id: "notReached", persons: 3, metric: metric(3) }] },
        subgroupSets: [
            { id: "P1", levels: [{ id: "A", persons: 10, metric: metric(10, 60) }, { id: "B", persons: 4, metric: metric(4, 30) }], difference: { minuend: "A", subtrahend: "B", estimate: 30, ciLow: 10, ciHigh: 50 }, shareReference: { levelId: "A", metric: metric(14, 71), count: 10, of: 14 } },
            { id: "P2", levels: [{ id: "A", persons: 8, metric: metric(8, 55) }, { id: "B", persons: 6, metric: metric(6, 35) }], difference: { minuend: "A", subtrahend: "B", estimate: 20, ciLow: 5, ciHigh: 35 } }
        ],
        levelCounts: { rows: [{ id: "AD", count: 1 }] }
    }
    const stripped = stripSmallGroupMeans(snapshot)
    assert.deepEqual(stripped.hero.metric, metric(14))
    assert.deepEqual(stripped.plot.series.map((series) => series.metric), [metric(14), null])
    assert.deepEqual(stripped.cards.map((card) => card.metric), [null, metric(5), null])
    assert.equal(stripped.supplementary[0].plot.series[0].metric, null)
    assert.equal(stripped.supplementary[0].difference.metric, null)
    assert.deepEqual(stripped.subgroups.levels.map((level) => level.metric), [metric(11), null])
    // the difference of two level means goes with either of them; the other question keeps its own
    assert.deepEqual(stripped.subgroupSets[0].difference, { minuend: "A", subtrahend: "B", estimate: null, ciLow: null, ciHigh: null })
    assert.deepEqual(stripped.subgroupSets[0].shareReference?.metric, metric(14, 71))
    assert.deepEqual(stripped.subgroupSets[1].difference, { minuend: "A", subtrahend: "B", estimate: 20, ciLow: 5, ciHigh: 35 })
    // counts of persons stay, and the input is not changed
    assert.equal(stripped.subgroups.levels[1].persons, 3)
    assert.deepEqual(stripped.levelCounts, snapshot.levelCounts)
    assert.deepEqual(snapshot.cards[0].metric, metric(4))
    assert.equal(stripSmallGroupMeans(null), null)
})

test("the publishable presenter of every pinned class holds no mean of one to four persons", () => {
    const smallMeans = (value: unknown, found: number[] = []): number[] => {
        if (Array.isArray(value)) value.forEach((item) => smallMeans(item, found))
        else if (value && typeof value === "object") {
            const candidate = value as Record<string, unknown>
            if (typeof candidate.mean === "number" && typeof candidate.count === "number" && "ciLow" in candidate) {
                if (candidate.count < MIN_PUBLISHED_MEAN_PERSONS) found.push(candidate.count)
            } else Object.values(candidate).forEach((item) => smallMeans(item, found))
        }
        return found
    }
    let stripped = 0
    for (const taskName of PINNED_TASKS) {
        // a class of 16, then its first six persons: groups of fewer than five appear
        for (const size of [16, 6]) {
            const rows = regressionClass(taskName).filter((row) => row.excluded !== true && row.summary.qualityExclude !== true).slice(0, size)
            const presenter = buildInstructorPresenterData(taskName, rows.map((row) => row.summary), {}, [])
            stripped += smallMeans(presenter).length
            assert.deepEqual(smallMeans(publishablePresenter(presenter)), [], `${taskName} with ${size}`)
        }
    }
    // the check bites: some of these classes do hold such means before the strip
    assert.ok(stripped > 0)
})

test("a publication is stored and served through the publishable presenter", () => {
    const source = fs.readFileSync(path.join(process.cwd(), "src/lib/server/publish.ts"), "utf8")
    // the lecturer's own publication, its update, and (v0.34.0) the automatic entry
    assert.equal(source.split("publishablePresenter(").length - 1, 3)
    assert.ok(!source.includes("stripPresenterIndividuals"))
})

// The owner's decision of 2026-11-26: a run reports neither that assistive
// technology answered nor that the device asks for reduced motion; both can
// point to a disability.
test("an activation by assistive technology is recorded as a key press, and reduced motion is not reported", () => {
    const tasksDir = path.join(process.cwd(), "src/lib/tasks")
    const hook = fs.readFileSync(path.join(tasksDir, "useResponseFields.ts"), "utf8")
    assert.match(hook, /if \(!isAssistiveClick\(\{ detail: event\.detail, pointerType \}, pointerPressed\)\) return\s+press\(index, "key", now\(\)\)/)
    // no runner hands the method on as its own value
    const producers = fs.readdirSync(tasksDir)
        .filter((name) => name.endsWith(".tsx") || name === "useResponseFields.ts")
        .filter((name) => /\b(?:press|respond)\([^)]*"assistive"/.test(fs.readFileSync(path.join(tasksDir, name), "utf8")))
    assert.deepEqual(producers, [])
    // the two summaries that carried the device's setting no longer do
    for (const file of ["changeBlindnessLogic.ts", "countingBouncesLogic.ts"]) {
        const source = fs.readFileSync(path.join(tasksDir, file), "utf8")
        const keys = source.slice(source.indexOf("_SUMMARY_KEYS"), source.indexOf("]", source.indexOf("_SUMMARY_KEYS")))
        assert.ok(keys.length > 100 && !keys.includes("reducedMotion"), file)
    }
    const columns = fs.readFileSync(path.join(process.cwd(), "src/lib/codebook/summaryColumns.ts"), "utf8")
    assert.ok(!columns.includes("reducedMotion"))
    // and no dashboard card counts either any more
    for (const code of ["de", "en", "fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"]) {
        const messages = fs.readFileSync(path.join(process.cwd(), `messages/${code}.json`), "utf8")
        for (const key of ["chbInputAssistive", "prpInputAssistive", "sncInputAssistive", "cbReducedMotion"]) assert.ok(!messages.includes(`"${key}"`), `${code} ${key}`)
    }
})

// The wording the owner approved on 2026-11-26: what the policy promises about
// published means and about ending the sharing is what the code does.
test("the privacy policy names the floor for published means and the end of sharing, in both languages", () => {
    const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8")
    const german = read("src/content/privacy/de.ts")
    const english = read("src/content/privacy/en.ts")
    assert.ok(german.includes(`hinter denen weniger als ${MIN_PUBLISHED_MEAN_PERSONS} Personen stehen, werden nicht aufgenommen.`))
    assert.ok(english.includes(`that rest on fewer than ${MIN_PUBLISHED_MEAN_PERSONS} persons are not included.`))
    assert.ok(german.includes("Das Teilen lässt sich auf der Ergebnisseite jederzeit beenden. Der Server löscht dann die Summary dieses Geräts aus der Sitzung;"))
    assert.ok(english.includes("Sharing can be stopped on the result page at any time. The server then deletes this device's summary from the session;"))
    // the route the sentence rests on exists, and the result page calls it
    assert.ok(fs.existsSync(path.join(process.cwd(), "src/app/api/summary/withdraw/route.ts")))
    assert.ok(read("src/app/_screens/result-page.tsx").includes("/api/summary/withdraw"))
    // the consent screen says the same in every language file
    for (const code of ["de", "en", "fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"]) {
        const messages = JSON.parse(read(`messages/${code}.json`)) as { pages: { consent: { card: { shareDetail: string } } } }
        assert.match(messages.pages.consent.card.shareDetail, /gelöscht|deleted|supprimé|se borra|eliminato|apagado|usunięte|silinir|töröl|削除され/, code)
    }
})
