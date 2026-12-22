import assert from "node:assert/strict"
import test from "node:test"

import { readTemplate } from "../scripts/i18n/runtimeCopyReport"
import { isPseudoRuntimeValue, pseudoText } from "../src/lib/locale/pseudo"
import { LOCALE_REGISTRY, type LocaleInfo } from "../src/lib/locale/registry"
import { computeCompleteness } from "../src/lib/tasks/runtimeCopy/coverage"
import {
    getRuntimeReplacementTable,
    hasRuntimeCopy,
    injectRuntimeCopyLocaleForTests,
    isRuntimeCopyReady,
    loadRuntimeCopy,
    lookupRuntimeReplacementTable,
    removeInjectedRuntimeCopyLocaleForTests,
    runtimeCopyLocaleFor,
    runtimeCopyVersion,
    RUNTIME_COPY_TIMEOUT_MS,
    subscribeRuntimeCopy,
    type LocaleRuntimeCopy,
    type RuntimeSection
} from "../src/lib/tasks/runtimeCopy/index"
import { RUNTIME_COPY_LOADERS, RUNTIME_COPY_MANIFEST, STATIC_RUNTIME_COPY } from "../src/lib/tasks/runtimeCopy/locales"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"

// v0.22.0 (Batch 7, B1): the lookup for N locales. The test-only locale "zz"
// has no files and exists only inside this test (injected into the locale
// registry and the runtime-copy index here, removed afterwards).

const SECTIONS: RuntimeSection[] = ["instructions", "runner", "summary"]
const PRODUCTION = { partial: false }
const PARTIAL = { partial: true }
const EMPTY = { exact: {}, substringEntries: [] }

const registry = LOCALE_REGISTRY as unknown as Record<string, LocaleInfo>

function withZz(run: () => void | Promise<void>) {
    return async () => {
        registry.zz = { ...registry.en, code: "zz", bcp47: "zz", nativeName: "zz", flag: null, status: "preview" }
        try {
            await run()
        } finally {
            delete registry.zz
            removeInjectedRuntimeCopyLocaleForTests("zz")
        }
    }
}

// zz with a complete flanker block, an incomplete simon block and a shared table
const ZZ_COPY: LocaleRuntimeCopy = {
    shared: {
        instructions: { exact: { "Response Keys": "ZZ keys" }, substring: {} },
        runner: { exact: {}, substring: { "Trial ": "ZZ trial " } },
        summary: { exact: {}, substring: {} }
    },
    tasks: {
        flanker: { runner: { exact: { "← Left": "← ZZ left", "Right →": "ZZ right →" } } },
        simon: { runner: { exact: { "Left": "ZZ left (simon)" } } }
    }
}
const ZZ_MANIFEST = { status: "preview" as const, sharedComplete: true, tasks: ["flanker", "simon"], complete: ["flanker"] }

test("a locale without a dictionary gets empty tables and no wrapper: en, the further locales without files, zz", withZz(() => {
    // the further locales (live or preview, not en or de) that have no dictionary files yet (read from the generated index, not named here)
    const withoutFiles = Object.keys(registry).filter((code) => registry[code].status !== "pseudo" && code !== "en" && code !== "de" && code !== "zz" && !Object.prototype.hasOwnProperty.call(RUNTIME_COPY_LOADERS, code))
    for (const locale of ["en", ...withoutFiles, "zz", "en-GB", "xx", ""]) {
        assert.equal(hasRuntimeCopy(locale), false, locale)
        assert.equal(runtimeCopyLocaleFor(locale), null, locale)
        assert.equal(isRuntimeCopyReady(locale), true, locale)
        for (const section of SECTIONS) {
            assert.deepEqual(getRuntimeReplacementTable(locale, "flanker", section), EMPTY, `${locale}/${section}`)
            assert.deepEqual(getRuntimeReplacementTable(locale, "__shared__", section), EMPTY, `${locale}/${section}`)
        }
    }
    // never throws, whatever it is handed
    assert.deepEqual(getRuntimeReplacementTable(undefined as unknown as string, "flanker", "runner"), EMPTY)
    assert.deepEqual(getRuntimeReplacementTable("de", "no_such_task", "runner").exact, getRuntimeReplacementTable("de", "__shared__", "runner").exact)
}))

test("de has a dictionary (static), resolves by base language too, and the template finds all 89 tasks complete", () => {
    assert.equal(hasRuntimeCopy("de"), true)
    assert.equal(runtimeCopyLocaleFor("de-AT"), "de")
    assert.equal(isRuntimeCopyReady("de"), true)
    assert.ok(STATIC_RUNTIME_COPY.de, "de is bundled statically")
    assert.equal(Object.prototype.hasOwnProperty.call(RUNTIME_COPY_LOADERS, "de"), false, "a live locale has no loader")
    // the reference locale's bundled entry carries no lists (never consulted)
    assert.deepEqual(RUNTIME_COPY_MANIFEST.de, { status: "live", sharedComplete: true, tasks: [], complete: [] })
    const { sharedComplete, complete } = computeCompleteness(readTemplate(), STATIC_RUNTIME_COPY.de)
    assert.equal(sharedComplete, true)
    assert.deepEqual(complete, Object.keys(taskDefinitions).sort())
    // 89 files, one per task: since v0.23 (Batch 8 W2, module T1); 89 with visual_foraging (v0.31.0)
    // endowment_hypothetical has a block (its material's interface texts), and
    // the formerly empty blocks of the three code-copy tasks hold their pairs
    const files = Object.keys(STATIC_RUNTIME_COPY.de.tasks)
    assert.equal(files.length, 89)
    for (const taskName of ["stroop_short", "left_right", "hearts_and_flowers", "endowment_hypothetical"]) {
        assert.ok(files.includes(taskName), `${taskName}: a block of its own`)
        assert.ok(Object.keys(STATIC_RUNTIME_COPY.de.tasks[taskName]).length > 0, `${taskName}: not empty`)
    }
    // the policy switch never touches a live locale
    for (const section of SECTIONS) {
        assert.deepEqual(lookupRuntimeReplacementTable("de", "flanker", section, PARTIAL), lookupRuntimeReplacementTable("de", "flanker", section, PRODUCTION))
    }
})

test("zz: all or nothing in production, per string in the partial mode; the shared table goes with a complete block", withZz(() => {
    injectRuntimeCopyLocaleForTests("zz", ZZ_COPY, ZZ_MANIFEST)
    assert.equal(hasRuntimeCopy("zz"), true)

    const flanker = lookupRuntimeReplacementTable("zz", "flanker", "runner", PRODUCTION)
    assert.deepEqual(flanker.exact, { "← Left": "← ZZ left", "Right →": "ZZ right →" })
    assert.deepEqual(flanker.substringEntries, [["Trial ", "ZZ trial "]])
    assert.deepEqual(lookupRuntimeReplacementTable("zz", "flanker", "instructions", PRODUCTION).exact, { "Response Keys": "ZZ keys" })

    // simon is incomplete: nothing in production (no mixed sentences) ...
    for (const section of SECTIONS) assert.deepEqual(lookupRuntimeReplacementTable("zz", "simon", section, PRODUCTION), EMPTY, section)
    // ... every pair it has in the partial mode
    const partial = lookupRuntimeReplacementTable("zz", "simon", "runner", PARTIAL)
    assert.deepEqual(partial.exact, { "Left": "ZZ left (simon)" })
    assert.deepEqual(partial.substringEntries, [["Trial ", "ZZ trial "]])

    // a task without a file that is not complete either: empty in production
    assert.deepEqual(lookupRuntimeReplacementTable("zz", "stroop_short", "instructions", PRODUCTION), EMPTY)
    // the build's own policy is production (the switch is not set in tests)
    assert.deepEqual(getRuntimeReplacementTable("zz", "simon", "runner"), EMPTY)
}))

test("a live locale other than de is held to the manifest too: an incomplete block is empty, with or without the partial switch", withZz(() => {
    registry.zz.status = "live"
    injectRuntimeCopyLocaleForTests("zz", ZZ_COPY, { ...ZZ_MANIFEST, status: "live" })
    for (const policy of [PRODUCTION, PARTIAL]) {
        for (const section of SECTIONS) assert.deepEqual(lookupRuntimeReplacementTable("zz", "simon", section, policy), EMPTY, section)
        assert.deepEqual(lookupRuntimeReplacementTable("zz", "flanker", "runner", policy).exact, { "← Left": "← ZZ left", "Right →": "ZZ right →" })
    }
}))

test("zz: an intentionally empty block counts as complete and keeps the shared table", withZz(() => {
    injectRuntimeCopyLocaleForTests("zz", { ...ZZ_COPY, tasks: { ...ZZ_COPY.tasks, stroop_short: {} } }, { ...ZZ_MANIFEST, complete: ["flanker", "stroop_short"] })
    assert.deepEqual(lookupRuntimeReplacementTable("zz", "stroop_short", "instructions", PRODUCTION).exact, { "Response Keys": "ZZ keys" })
    assert.deepEqual(lookupRuntimeReplacementTable("zz", "stroop_short", "runner", PRODUCTION).substringEntries, [["Trial ", "ZZ trial "]])
}))

test("zz-YY resolves to zz, then to nothing (English)", withZz(() => {
    injectRuntimeCopyLocaleForTests("zz", ZZ_COPY, ZZ_MANIFEST)
    assert.equal(runtimeCopyLocaleFor("zz-YY"), "zz")
    assert.equal(runtimeCopyLocaleFor("zz_YY"), "zz")
    assert.equal(hasRuntimeCopy("zz-YY"), true)
    assert.deepEqual(lookupRuntimeReplacementTable("zz-YY", "flanker", "runner", PRODUCTION), lookupRuntimeReplacementTable("zz", "flanker", "runner", PRODUCTION))
    removeInjectedRuntimeCopyLocaleForTests("zz")
    assert.equal(runtimeCopyLocaleFor("zz-YY"), null)
    assert.deepEqual(getRuntimeReplacementTable("zz-YY", "flanker", "runner"), EMPTY)
}))

// the loaders of zz in the shape of the generated index: one per file (v0.24.0)
type ZzFile = "_shared" | "flanker" | "simon"
type ZzLoaders = { shared?: () => Promise<{ default: unknown }>; tasks: Record<string, () => Promise<{ default: unknown }>> }
function zzLoaders(calls: string[], overrides: Partial<Record<ZzFile, () => Promise<{ default: unknown }>>> = {}): ZzLoaders {
    const file = (name: ZzFile, value: unknown) => () => {
        calls.push(name)
        const override = overrides[name]
        return override ? override() : Promise.resolve({ default: value })
    }
    return {
        shared: file("_shared", ZZ_COPY.shared),
        tasks: { flanker: file("flanker", ZZ_COPY.tasks.flanker), simon: file("simon", ZZ_COPY.tasks.simon) }
    }
}
const LOADERS = RUNTIME_COPY_LOADERS as unknown as Record<string, ZzLoaders>

test("a non-live locale loads on demand: empty until loaded, then its table; one import per file; listeners hear it", withZz(async () => {
    injectRuntimeCopyLocaleForTests("zz", null, ZZ_MANIFEST)
    const calls: string[] = []
    LOADERS.zz = zzLoaders(calls)
    try {
        assert.equal(hasRuntimeCopy("zz"), true, "the wrapper decision does not wait for the data")
        assert.equal(isRuntimeCopyReady("zz", "flanker"), false)
        assert.equal(isRuntimeCopyReady("zz"), false, "the shared table alone is not there either")
        assert.deepEqual(getRuntimeReplacementTable("zz", "flanker", "runner"), EMPTY)
        let heard = 0
        const unsubscribe = subscribeRuntimeCopy(() => {
            heard += 1
        })
        const before = runtimeCopyVersion()
        await Promise.all([loadRuntimeCopy("zz", "flanker"), loadRuntimeCopy("zz-YY", "flanker"), loadRuntimeCopy("zz")])
        unsubscribe()
        assert.deepEqual([...calls].sort(), ["_shared", "flanker"], "one import per file, the shared table shared by the requests")
        assert.equal(heard, 2, "one notice per loaded file")
        assert.equal(runtimeCopyVersion(), before + 2)
        assert.equal(isRuntimeCopyReady("zz", "flanker"), true)
        assert.equal(isRuntimeCopyReady("zz"), true)
        assert.deepEqual(getRuntimeReplacementTable("zz", "flanker", "runner").exact, { "← Left": "← ZZ left", "Right →": "ZZ right →" })
        assert.deepEqual(getRuntimeReplacementTable("zz", "flanker", "runner").substringEntries, [["Trial ", "ZZ trial "]])
        // a name outside the task list gets the shared table alone (the smoke gate's "__shared__")
        assert.deepEqual(getRuntimeReplacementTable("zz", "__shared__", "instructions").exact, { "Response Keys": "ZZ keys" })
        // a task the index has no file for needs the shared table only
        assert.equal(isRuntimeCopyReady("zz", "stroop_short"), true)
    } finally {
        delete LOADERS.zz
    }
}))

test("one task's files load alone: the shared table and that task's block, no other task's file", withZz(async () => {
    injectRuntimeCopyLocaleForTests("zz", null, { ...ZZ_MANIFEST, complete: ["flanker", "simon"] })
    const calls: string[] = []
    LOADERS.zz = zzLoaders(calls)
    try {
        await loadRuntimeCopy("zz", "flanker")
        assert.deepEqual([...calls].sort(), ["_shared", "flanker"], "simon's file is not fetched")
        assert.equal(isRuntimeCopyReady("zz", "flanker"), true)
        assert.equal(isRuntimeCopyReady("zz", "simon"), false, "another task waits for its own file")
        assert.deepEqual(getRuntimeReplacementTable("zz", "simon", "runner"), EMPTY, "not loaded: English, never half a table")
        await loadRuntimeCopy("zz", "simon")
        assert.equal(calls.filter((name) => name === "_shared").length, 1, "the shared table is fetched once")
        assert.deepEqual(getRuntimeReplacementTable("zz", "simon", "runner").exact, { "Left": "ZZ left (simon)" })
    } finally {
        delete LOADERS.zz
    }
}))

test("a failing file falls back for that task only: English for it, other tasks keep their language, a failed shared table is tried again by the next task", withZz(async () => {
    injectRuntimeCopyLocaleForTests("zz", null, { ...ZZ_MANIFEST, complete: ["flanker", "simon"] })
    const calls: string[] = []
    LOADERS.zz = zzLoaders(calls, { simon: () => Promise.reject(new Error("offline")) })
    try {
        let heard = 0
        const unsubscribe = subscribeRuntimeCopy(() => {
            heard += 1
        })
        await loadRuntimeCopy("zz", "simon")
        unsubscribe()
        // the page's gate hears it and opens: the task renders in English
        assert.ok(heard >= 1)
        assert.equal(isRuntimeCopyReady("zz", "simon"), true)
        assert.equal(isRuntimeCopyReady("zz-YY", "simon"), true)
        assert.equal(hasRuntimeCopy("zz"), true, "the wrapper decision stays stable")
        for (const section of SECTIONS) {
            assert.deepEqual(getRuntimeReplacementTable("zz", "simon", section), EMPTY, section)
            assert.deepEqual(lookupRuntimeReplacementTable("zz", "simon", section, PARTIAL), EMPTY, section)
        }
        // no second import for the same task while the page stays (a reload tries again)
        await loadRuntimeCopy("zz", "simon")
        assert.equal(calls.filter((name) => name === "simon").length, 1)
        // another task is not poisoned
        assert.equal(isRuntimeCopyReady("zz", "flanker"), false)
        await loadRuntimeCopy("zz", "flanker")
        assert.deepEqual(getRuntimeReplacementTable("zz", "flanker", "runner").exact, { "← Left": "← ZZ left", "Right →": "ZZ right →" })

        // a failed shared table: that request opens in English, the next task's request fetches it again
        removeInjectedRuntimeCopyLocaleForTests("zz")
        injectRuntimeCopyLocaleForTests("zz", null, { ...ZZ_MANIFEST, complete: ["flanker", "simon"] })
        let sharedFails = true
        const sharedCalls: string[] = []
        LOADERS.zz = zzLoaders(sharedCalls, { _shared: () => (sharedFails ? Promise.reject(new Error("stale chunk")) : Promise.resolve({ default: ZZ_COPY.shared })) })
        await loadRuntimeCopy("zz", "flanker")
        assert.equal(isRuntimeCopyReady("zz", "flanker"), true)
        assert.deepEqual(getRuntimeReplacementTable("zz", "flanker", "runner"), EMPTY, "a block without its shared table stays English")
        sharedFails = false
        await loadRuntimeCopy("zz", "simon")
        assert.equal(sharedCalls.filter((name) => name === "_shared").length, 2)
        assert.deepEqual(getRuntimeReplacementTable("zz", "simon", "runner").exact, { "Left": "ZZ left (simon)" })
        // flanker's block was kept: with the shared table there now, its views that follow late loads get it
        assert.deepEqual(getRuntimeReplacementTable("zz", "flanker", "runner").exact, { "← Left": "← ZZ left", "Right →": "ZZ right →" })
    } finally {
        delete LOADERS.zz
    }
}))

test("the timeout: a file that does not arrive opens the gate in English after the time; the late file still reaches the lookup", withZz(async () => {
    injectRuntimeCopyLocaleForTests("zz", null, ZZ_MANIFEST)
    const calls: string[] = []
    let deliver: (value: { default: unknown }) => void = () => undefined
    const stalled = new Promise<{ default: unknown }>((resolve) => {
        deliver = resolve
    })
    LOADERS.zz = zzLoaders(calls, { flanker: () => stalled })
    try {
        assert.ok(RUNTIME_COPY_TIMEOUT_MS >= 2000 && RUNTIME_COPY_TIMEOUT_MS <= 10000, "a few seconds")
        let heard = 0
        const unsubscribe = subscribeRuntimeCopy(() => {
            heard += 1
        })
        const started = Date.now()
        await loadRuntimeCopy("zz", "flanker", { timeoutMs: 30 })
        assert.ok(Date.now() - started < 2000, "the request settles at the timeout, not when the file arrives")
        assert.equal(isRuntimeCopyReady("zz", "flanker"), true, "the gate opens")
        assert.deepEqual(getRuntimeReplacementTable("zz", "flanker", "runner"), EMPTY, "in English")
        const heardAtTimeout = heard
        assert.ok(heardAtTimeout >= 1, "the gate hears the timeout")
        // the file arrives late: kept, the listeners hear it (the instructions follow, the runner keeps its table)
        deliver({ default: ZZ_COPY.tasks.flanker })
        await stalled
        await new Promise((resolve) => setTimeout(resolve, 0))
        unsubscribe()
        assert.equal(heard, heardAtTimeout + 1)
        assert.deepEqual(getRuntimeReplacementTable("zz", "flanker", "runner").exact, { "← Left": "← ZZ left", "Right →": "ZZ right →" })
        assert.equal(calls.filter((name) => name === "flanker").length, 1)
    } finally {
        delete LOADERS.zz
    }
}))

test("fr: a task page's request imports the real shared table and that task's block, and the lookup answers for that task only", async () => {
    assert.equal(isRuntimeCopyReady("fr", "flanker"), false)
    await loadRuntimeCopy("fr", "flanker")
    assert.equal(isRuntimeCopyReady("fr", "flanker"), true)
    assert.ok(Object.keys(getRuntimeReplacementTable("fr", "flanker", "runner").exact).length > 0, "flanker is French")
    assert.equal(isRuntimeCopyReady("fr", "simon"), false, "simon's block was not imported")
    assert.deepEqual(getRuntimeReplacementTable("fr", "simon", "runner"), EMPTY)
    // the generated index has one loader per file: the shared table and every task block
    const fr = RUNTIME_COPY_LOADERS.fr
    assert.equal(typeof fr.shared, "function")
    assert.deepEqual(Object.keys(fr.tasks).sort(), [...RUNTIME_COPY_MANIFEST.fr.tasks].sort())
})

test("the pseudo locale has no files: an English identity table over the German keys, through the W4 transform", () => {
    assert.equal(LOCALE_REGISTRY["fr-XA"].status, "pseudo")
    assert.equal(RUNTIME_COPY_MANIFEST["fr-XA"], undefined, "never in the index")
    assert.equal(hasRuntimeCopy("fr-XA"), true)
    assert.equal(isRuntimeCopyReady("fr-XA"), true)
    const german = getRuntimeReplacementTable("de", "flanker", "runner")
    const pseudo = getRuntimeReplacementTable("fr-XA", "flanker", "runner")
    assert.deepEqual(Object.keys(pseudo.exact), Object.keys(german.exact))
    // single words stay (stimuli, key letters); everything else is transformed (src/lib/locale/pseudo.ts)
    for (const [key, value] of Object.entries(pseudo.exact)) assert.equal(value, isPseudoRuntimeValue(key) ? pseudoText(key) : key)
    assert.deepEqual(pseudo.substringEntries.map(([key]) => key), german.substringEntries.map(([key]) => key))
})
