import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test from "node:test"

// v0.26 (LANG-5): the sparse message files of the live further languages
// (fr, es, it, pt-BR, pl, tr, ja, hu) stay in step with English. scripts/i18n/messagesDrift.cjs
// compares each file with English and with its source record
// (scripts/i18n/status/<code>.source.json: the English each translation was
// made from). This test fails for a new English key a live language lacks, an
// English text changed after its translation, and a translation the record
// does not know; the state of v0.25.1 is the record's baseline.

interface SourceRecord {
    format: string
    baseline: { missing: string[]; changed: string[] }
    keys: { [key: string]: string }
}
interface Drift {
    missing: string[]
    changed: string[]
    unrecorded: string[]
    retranslated: string[]
    orphans: string[]
    newMissing: string[]
    newChanged: string[]
    resolved: string[]
}
interface DriftModule {
    SOURCE_FORMAT: string
    hashText(text: string): string
    computeDrift(english: { [key: string]: string }, own: { [key: string]: string }, record: SourceRecord): Drift
    syncRecord(english: { [key: string]: string }, own: { [key: string]: string }, record: SourceRecord, options?: { seen?: { [key: string]: string }; confirm?: string[]; baseline?: boolean }): SourceRecord
    driftFor(root: string, code: string): Drift
    liveFurtherLocales(root: string): string[]
    problemsOf(drift: Drift): string[]
    readRecord(root: string, code: string): SourceRecord
}

const repo = process.cwd()
const script = path.join(repo, "scripts", "i18n", "messagesDrift.cjs")
const drift = require(script) as DriftModule
const COMMAND = "node scripts/i18n/messagesDrift.cjs"

function emptyRecord(): SourceRecord {
    return { format: drift.SOURCE_FORMAT, baseline: { missing: [], changed: [] }, keys: {} }
}

test("every live further language: no new missing key, no new changed English text, every translation recorded", () => {
    const locales = drift.liveFurtherLocales(repo)
    // at least the four live since v0.23, the two since v1.1.0, Turkish since v1.2.0 and Hungarian since v1.3.0; a language switched on later joins
    // the list, and the message below says how to create its record
    for (const code of ["es", "fr", "it", "pt-BR", "pl", "tr", "ja", "hu"]) assert.ok(locales.includes(code), `${code} is a live further language`)
    for (const code of locales) {
        assert.ok(fs.existsSync(path.join(repo, "scripts", "i18n", "status", `${code}.source.json`)), `${code}: the source record is missing; a language that has just been switched on needs one: run ${COMMAND} --write`)
        const state = drift.driftFor(repo, code)
        assert.deepEqual(state.unrecorded.concat(state.retranslated), [], `${code}: translations the record does not know; run ${COMMAND} --write`)
        assert.deepEqual(state.newMissing, [], `${code}: English keys this live language lacks; add its text (or, when English on purpose, ${COMMAND} --write --baseline)`)
        assert.deepEqual(state.newChanged, [], `${code}: English changed after the translation; update the translation (import, or ${COMMAND} --locale ${code} --confirm <key> when it is still right)`)
    }
})

test("the record's file is sorted and holds a hash pair for every key", () => {
    for (const code of drift.liveFurtherLocales(repo)) {
        const raw = JSON.parse(fs.readFileSync(path.join(repo, "scripts", "i18n", "status", `${code}.source.json`), "utf8")) as SourceRecord
        assert.equal(raw.format, "classperiment-i18n-source/1")
        const keys = Object.keys(raw.keys)
        assert.deepEqual(keys, keys.slice().sort(), `${code}: keys sorted (stable diffs and merges)`)
        for (const key of keys) assert.match(raw.keys[key], /^[0-9a-f]{10} [0-9a-f]{10}$/, `${code}: ${key}`)
        assert.deepEqual(raw.baseline.changed, raw.baseline.changed.slice().sort())
    }
})

test("computeDrift: a changed English text, a missing key, a hand edit and a key without a record", () => {
    const h = drift.hashText
    const english = { "a.one": "One", "a.two": "Two", "a.three": "Three", "a.four": "4", "a.five": "Five", "a.six": "Six" }
    const own = { "a.one": "Un", "a.two": "Deux", "a.five": "Cinq", "a.six": "Six!" }
    const record: SourceRecord = {
        ...emptyRecord(),
        keys: {
            "a.one": `${h("One")} ${h("Un")}`, // in step
            "a.two": `${h("Two, formerly")} ${h("Deux")}`, // English changed since
            "a.six": `${h("Six")} ${h("Six")}`, // the translation was edited by hand since
            "a.gone": `${h("Gone")} ${h("Parti")}` // no translation any more
        }
    }
    const state = drift.computeDrift(english, own, record)
    assert.deepEqual(state.changed, ["a.two"])
    assert.deepEqual(state.missing, ["a.three"], "a text without a letter is the same in every language, never missing")
    assert.deepEqual(state.unrecorded, ["a.five"])
    assert.deepEqual(state.retranslated, ["a.six"])
    assert.deepEqual(state.orphans, ["a.gone"])
    assert.equal(drift.problemsOf(state).length, 4)

    const accepted = drift.computeDrift(english, own, { ...record, baseline: { missing: ["a.three"], changed: ["a.two"] } })
    assert.deepEqual(accepted.newMissing, [])
    assert.deepEqual(accepted.newChanged, [])
})

test("syncRecord: new and edited translations are recorded, a changed English text stays changed until confirmed", () => {
    const h = drift.hashText
    const english = { "a.one": "One", "a.two": "Two", "a.three": "Three", "a.four": "Four" }
    const own = { "a.one": "Un", "a.two": "Deux", "a.three": "Trois revu" }
    const record: SourceRecord = {
        ...emptyRecord(),
        baseline: { missing: ["a.four"], changed: ["a.two", "a.three"] },
        keys: {
            "a.two": `${h("Two, formerly")} ${h("Deux")}`,
            "a.three": `${h("Three, formerly")} ${h("Trois")}`,
            "a.gone": `${h("Gone")} ${h("Parti")}`
        }
    }
    // merge case: a.one arrives without a record, a.three was retranslated by hand
    const next = drift.syncRecord(english, own, record)
    assert.equal(next.keys["a.one"], `${h("One")} ${h("Un")}`)
    assert.equal(next.keys["a.three"], `${h("Three")} ${h("Trois revu")}`)
    assert.equal(next.keys["a.two"], record.keys["a.two"], "only English changed: the old record stays")
    assert.equal(next.keys["a.gone"], undefined)
    const after = drift.computeDrift(english, own, next)
    assert.deepEqual(after.changed, ["a.two"])
    assert.deepEqual(next.baseline, { missing: ["a.four"], changed: ["a.two"] }, "a resolved key leaves the baseline")
    assert.deepEqual(drift.problemsOf(after), [])

    // the English the translator saw (an imported row's en column) is recorded instead of today's
    const seen = drift.syncRecord(english, own, emptyRecord(), { seen: { "a.one": "One, older" } })
    assert.deepEqual(drift.computeDrift(english, own, seen).changed, ["a.one"])

    // a native reader confirms that the translation still fits the new English
    const confirmed = drift.syncRecord(english, own, next, { confirm: ["a.two"] })
    assert.deepEqual(drift.computeDrift(english, own, confirmed).changed, [])
    assert.deepEqual(confirmed.baseline.changed, [])

    // --baseline accepts what is open
    const rebased = drift.syncRecord({ ...english, "a.five": "Five" }, own, next, { baseline: true })
    assert.deepEqual(rebased.baseline, { missing: ["a.four", "a.five"], changed: ["a.two"] })
})

test("the command: --check fails for new drift, --write records, --confirm and --baseline accept it; in a copy of the tree", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "classperiment-drift-"))
    const run = (...args: string[]) => spawnSync(process.execPath, [script, ...args, "--root", root], { cwd: repo, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
    try {
        const files = ["src/lib/locale/registry.ts", "messages/en.json", "messages/fr.json", "scripts/i18n/status/fr.source.json"]
        for (const file of files) {
            fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true })
            fs.copyFileSync(path.join(repo, file), path.join(root, file))
        }
        const english = JSON.parse(fs.readFileSync(path.join(root, "messages", "en.json"), "utf8"))
        const french = JSON.parse(fs.readFileSync(path.join(root, "messages", "fr.json"), "utf8"))
        const baseline = drift.readRecord(root, "fr").baseline
        assert.equal(run("--check", "--locale", "fr").status, 0)

        // English changes a sentence French has, and gets a new key
        english.common.footerNewsLink = `${english.common.footerNewsLink} (changed)`
        english.common.driftProbe = "A new English text"
        fs.writeFileSync(path.join(root, "messages", "en.json"), JSON.stringify(english), "utf8")
        const failed = run("--check", "--locale", "fr")
        assert.equal(failed.status, 1, failed.stdout)
        assert.match(failed.stdout, /fr: 1 missing \(1 new\), \d+ English changed since the translation \(1 new\)/)
        assert.match(failed.stdout, /common\.driftProbe/)
        assert.match(failed.stdout, /common\.footerNewsLink\n/)

        // --write does not hide a changed English text
        assert.equal(run("--write", "--locale", "fr").status, 0)
        assert.equal(run("--check", "--locale", "fr").status, 1)

        // the translation arrives by hand (a merge): --check names it until --write records it
        french.common.driftProbe = "Un nouveau texte"
        fs.writeFileSync(path.join(root, "messages", "fr.json"), JSON.stringify(french), "utf8")
        assert.match(run("--locale", "fr").stdout, /translated, no record \(run --write\): 1/)
        assert.equal(run("--write", "--locale", "fr").status, 0)

        // the old French still fits: confirmed
        const confirmed = run("--locale", "fr", "--confirm", "common.footerNewsLink")
        assert.equal(confirmed.status, 0, confirmed.stderr)
        const ok = run("--check", "--locale", "fr")
        assert.equal(ok.status, 0, ok.stdout)
        assert.deepEqual(drift.readRecord(root, "fr").baseline, baseline)

        // --baseline accepts a missing key on purpose
        english.common.driftProbe2 = "Another English text"
        fs.writeFileSync(path.join(root, "messages", "en.json"), JSON.stringify(english), "utf8")
        assert.equal(run("--check", "--locale", "fr").status, 1)
        assert.equal(run("--write", "--baseline", "--locale", "fr").status, 0)
        assert.equal(run("--check", "--locale", "fr").status, 0)
        assert.ok(drift.readRecord(root, "fr").baseline.missing.includes("common.driftProbe2"))

        assert.equal(run("--locale", "de").status, 2, "a base locale is not checked here")
        assert.equal(run("--confirm", "common.footerNewsLink").status, 2, "--confirm needs --locale")
    } finally {
        fs.rmSync(root, { recursive: true, force: true })
    }
})
