import assert from "node:assert/strict"
import test from "node:test"

import { buildRuntimeCopyReport, formatRuntimeCopyReport, readTemplate } from "../scripts/i18n/runtimeCopyReport"
import type { RuntimeCopyTemplate } from "../src/lib/tasks/runtimeCopy/coverage"
import { STATIC_RUNTIME_COPY } from "../src/lib/tasks/runtimeCopy/locales"
import type { LocaleRuntimeCopy } from "../src/lib/tasks/runtimeCopy/types"

// v0.22.0 (Batch 7, B1): the per-locale report (scripts/i18n/runtimeCopyReport.ts)
// on a fixture locale with known missing, stale, identical and digit cases.

const entry = (de: string, kind: string[] = []) => ({ de, kind, extracted: true })

const TEMPLATE: RuntimeCopyTemplate = {
    _meta: {},
    _shared: {
        instructions: { "Response Keys": entry("Reaktionstasten") },
        runner: { "Trial ": entry("Durchgang ", ["fragment", "substring"]) },
        summary: {}
    },
    tasks: {
        alpha: {
            file: "alpha.tsx",
            instructions: { "Press the key.": entry("Drück die Taste."), "You will see 12 rows.": entry("Du siehst 12 Reihen.", ["has-digits"]) },
            runner: { " of 40": entry(" von 40", ["fragment", "has-digits"]), "Start": entry("Start") },
            summary: { "Accuracy": entry("Genauigkeit", ["summary"]) }
        },
        beta: {
            file: "beta.tsx",
            instructions: {},
            runner: { "Next": entry("Weiter") },
            summary: {}
        },
        gamma: {
            file: "gamma.tsx",
            instructions: {},
            runner: { "Trial 3": entry("Durchgang 3") },
            summary: {}
        }
    }
}

const COPY: LocaleRuntimeCopy = {
    shared: {
        instructions: { exact: { "Response Keys": "Touches de réponse" } },
        runner: { substring: { "Trial ": "Essai " } },
        summary: {}
    },
    tasks: {
        alpha: {
            instructions: { exact: { "Press the key.": "Appuie sur la touche.", "You will see 12 rows.": "Tu verras 21 lignes.", "Old sentence.": "Ancienne phrase." } },
            runner: { exact: { " of 40": " sur 40", "Start": "Start" } },
            summary: { exact: {} }
        },
        beta: { runner: { exact: {} } }
    }
}

// v0.22.0 review: every locale but de is measured against the German copy; a
// substring key alone covers a sentence only when it leaves no English letter
// or when German uses the same pieces
test("against the German reference a shared substring no longer covers a whole sentence", () => {
    const template: RuntimeCopyTemplate = {
        _meta: {},
        _shared: { instructions: {}, runner: { "Trial ": entry("Durchgang ", ["fragment", "substring"]) }, summary: {} },
        tasks: {
            alpha: { file: "alpha.tsx", instructions: {}, runner: { "Trial 3 of 40 complete": entry("Durchgang 3 von 40 fertig"), "Trial 3": entry("Durchgang 3"), "Next block of trials": entry("Nächster Block") }, summary: {} }
        }
    }
    const reference: LocaleRuntimeCopy = {
        shared: { instructions: {}, runner: { substring: { "Trial ": "Durchgang ", " block of ": " Block aus " } }, summary: {} },
        tasks: { alpha: { runner: { exact: { "Trial 3 of 40 complete": "Durchgang 3 von 40 fertig" }, substring: { "Next": "Nächster" } } } }
    }
    const copy: LocaleRuntimeCopy = {
        shared: { instructions: {}, runner: { substring: { "Trial ": "Essai ", " block of ": " bloc d'" } }, summary: {} },
        tasks: { alpha: { runner: { substring: { "Next": "Suivant" } } } }
    }
    const lax = buildRuntimeCopyReport(template, copy, "xx")
    assert.equal(lax.tasks[0].complete, true, "without a reference (the rule of de) every contained substring counts")
    const strict = buildRuntimeCopyReport(template, copy, "xx", reference)
    assert.deepEqual(strict.tasks[0].missing.map((ref) => ref.key), ["Trial 3 of 40 complete"], "German has an exact entry: \"Trial \" alone leaves English words")
    assert.equal(strict.tasks[0].complete, false)
    // "Trial 3": no English letter left; "Next block of trials": the same pieces as German
    assert.equal(buildRuntimeCopyReport(template, { ...copy, tasks: { alpha: { runner: { exact: { "Trial 3 of 40 complete": "Essai 3 sur 40 terminé" }, substring: { "Next": "Suivant" } } } } }, "xx", reference).tasks[0].complete, true)
})

test("the report finds the missing, stale, identical and digit cases and the complete blocks", () => {
    const report = buildRuntimeCopyReport(TEMPLATE, COPY, "xx")
    assert.equal(report.sharedComplete, true)
    const alpha = report.tasks.find((block) => block.name === "alpha")!
    assert.equal(alpha.complete, false)
    assert.deepEqual(alpha.missing, [{ section: "summary", key: "Accuracy" }])
    assert.deepEqual(alpha.stale, [{ section: "instructions", key: "Old sentence." }])
    assert.deepEqual(alpha.identical, [{ section: "runner", key: "Start" }])
    assert.deepEqual(alpha.digitMismatch, [{ section: "instructions", key: "You will see 12 rows.", value: "Tu verras 21 lignes." }])
    assert.deepEqual(alpha.fragments, [{ section: "runner", key: " of 40", translated: true }])
    const beta = report.tasks.find((block) => block.name === "beta")!
    assert.equal(beta.complete, false)
    assert.deepEqual(beta.missing, [{ section: "runner", key: "Next" }])
    // gamma has no file: the shared substring "Trial " covers its only key
    const gamma = report.tasks.find((block) => block.name === "gamma")!
    assert.equal(gamma.hasFile, false)
    assert.equal(gamma.complete, true)
    assert.equal(report.completeCount, 1)

    const text = formatRuntimeCopyReport(report)
    assert.match(text, /^Runtime copy report: xx \(3 tasks in the English template\)$/m)
    assert.match(text, /^alpha: complete no; file yes; missing 1, stale 1, identical 1, digit mismatch 1, fragment keys 1$/m)
    assert.match(text, /^gamma: complete yes; file no; missing 0/m)
    assert.match(text, /^Complete: 1 of 3 task blocks; shared table complete: yes$/m)
})

test("a task whose copy is in code (no template key) is complete in a further locale only with its own copy there (X2)", () => {
    const template: RuntimeCopyTemplate = {
        _meta: {},
        _shared: { instructions: { "Response Keys": entry("Reaktionstasten") }, runner: {}, summary: {} },
        tasks: { coded: { file: "coded.tsx", instructions: {}, runner: {}, summary: {} } }
    }
    const reference: LocaleRuntimeCopy = { shared: { instructions: { exact: { "Response Keys": "Reaktionstasten" } }, runner: {}, summary: {} }, tasks: { coded: {} } }
    const copy: LocaleRuntimeCopy = { shared: { instructions: { exact: { "Response Keys": "Tasti di risposta" } }, runner: {}, summary: {} }, tasks: {} }
    const english = buildRuntimeCopyReport(template, copy, "it", reference, { coded: ["de", "en"] })
    assert.equal(english.sharedComplete, true)
    assert.equal(english.tasks[0].complete, false)
    assert.equal(english.tasks[0].codeCopyWithoutLocale, true)
    assert.match(formatRuntimeCopyReport(english), /^coded: complete no; file no; missing 0, .*; copy in code without it: stays English$/m)
    const own = buildRuntimeCopyReport(template, copy, "it", reference, { coded: ["de", "en", "it"] })
    assert.equal(own.tasks[0].complete, true)
    assert.equal(own.tasks[0].codeCopyWithoutLocale, false)
    // the reference locale (no reference passed) keeps every such task complete
    assert.equal(buildRuntimeCopyReport(template, reference, "de", undefined, { coded: ["de", "en"] }).tasks[0].complete, true)
    // a key-less task whose material is versioned (endowment_hypothetical) is material, not code copy:
    // it keeps the shared table around its fallback material
    const versioned = buildRuntimeCopyReport(template, copy, "it", reference, { coded: ["de", "en"] }, { coded: ["coded-de-1", "coded-en-1"] })
    assert.equal(versioned.tasks[0].complete, true)
    assert.equal(versioned.tasks[0].codeCopyWithoutLocale, false)
})

test("without the shared table nothing is complete", () => {
    const report = buildRuntimeCopyReport(TEMPLATE, { ...COPY, shared: { instructions: {}, runner: {}, summary: {} } }, "xx")
    assert.equal(report.sharedComplete, false)
    assert.equal(report.completeCount, 0)
    assert.deepEqual(report.shared.missing, [{ section: "instructions", key: "Response Keys" }, { section: "runner", key: "Trial " }])
})

test("German against the real template: all 89 blocks complete, nothing missing or stale", () => {
    const report = buildRuntimeCopyReport(readTemplate(), STATIC_RUNTIME_COPY.de, "de")
    assert.equal(report.completeCount, 89)
    assert.equal(report.sharedComplete, true)
    for (const block of [report.shared, ...report.tasks]) {
        assert.deepEqual(block.missing, [], block.name)
        assert.deepEqual(block.stale, [], block.name)
    }
})
