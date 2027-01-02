import assert from "node:assert/strict"
import test from "node:test"

import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { MATERIAL_INDEX } from "../src/lib/tasks/material/languages"
import { SUMMARY_KEY_LIMIT, summaryLocaleFields, summaryMaterialLanguage, summaryUiLocale, withSummaryLocaleFields } from "../src/lib/tasks/material/summaryFields"
import { missingRequiredSummaryKeys } from "../src/lib/taskVersionCompat"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"

// v0.22.0 (Batch 7, module B2): the additive summary fields uiLocale,
// materialLanguage (and currency for the money tasks). Wired into the result
// page in W4 (owner decision 20; tests/summaryLocaleWiring.test.ts); these
// tests prove that the ingest accepts the fields and that nothing else
// changes.

function payload(taskName: string, summary: Record<string, unknown>) {
    return {
        version: "0.22.0",
        sessionCode: "ABC123",
        clientId: "client-1",
        summaryId: "summary-1",
        taskName,
        taskVersion: taskDefinitions[taskName]?.taskVersion ?? "1.0",
        sentAtIso: "2026-11-08T12:00:00.000Z",
        summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 10, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }
    }
}

test("summary locale fields: a run with uiLocale zz records zz and the English material, and passes the ingest", () => {
    const summary = { meanRtMs: 512.3, accuracy: 0.9, language: "en" }
    const extended = withSummaryLocaleFields("wason_selection", summary, "zz")
    assert.equal(extended.uiLocale, "zz")
    assert.equal(extended.materialLanguage, "en")
    assert.equal(extended.currency, undefined)
    const parsed = parseSummaryEvent(payload("wason_selection", extended))
    assert.equal(parsed.ok, true)
    if (parsed.ok) assert.deepEqual(parsed.event.summary, extended)
})

test("summary locale fields: en and de summaries are unchanged except the added keys", () => {
    for (const locale of ["en", "de"]) {
        const summary = { meanRtMs: 512.3, accuracy: 0.9, language: locale, repeat: false, note: null }
        const extended = withSummaryLocaleFields("emotional_stroop", summary, locale)
        const { uiLocale, materialLanguage, ...rest } = extended
        assert.deepEqual(rest, summary)
        assert.equal(uiLocale, locale)
        assert.equal(materialLanguage, locale)
        assert.deepEqual(Object.keys(extended), [...Object.keys(summary), "uiLocale", "materialLanguage"])
        // the input is not mutated
        assert.deepEqual(Object.keys(summary), ["meanRtMs", "accuracy", "language", "repeat", "note"])
    }
    // German-fallback material (batch 11: English on an English page, until then "de"), neutral material, money
    assert.deepEqual(summaryLocaleFields("drm_false_recognition", "en"), { uiLocale: "en", materialLanguage: "en" })
    assert.deepEqual(summaryLocaleFields("drm_false_recognition", "de"), { uiLocale: "de", materialLanguage: "de" })
    assert.deepEqual(summaryLocaleFields("flanker", "de"), { uiLocale: "de", materialLanguage: "zxx" })
    assert.deepEqual(summaryLocaleFields("allais_choices", "fr"), { uiLocale: "fr", materialLanguage: "en", currency: "EUR" })
    assert.deepEqual(summaryLocaleFields("delay_discounting", "de"), { uiLocale: "de", materialLanguage: "zxx", currency: "EUR" })
    assert.equal(summaryLocaleFields("no_such_task", "de"), null)
})

test("summary locale fields: the material language follows the run, so it never contradicts the summary's own language", () => {
    // a de-AT tag: today's selectors give the English pool for emotional_stroop (materialGolden fixture),
    // the registry chain alone would say de; the run's recorded language wins
    const summary = { meanRtMs: 500, language: "en" }
    for (const locale of ["de-AT", "zz", "fr", "en-US"]) {
        const extended = withSummaryLocaleFields("emotional_stroop", summary, locale)
        assert.equal(extended.materialLanguage, extended.language, locale)
    }
    assert.equal(withSummaryLocaleFields("emotional_stroop", { language: "de" }, "de-AT").materialLanguage, "de")
    // an explicit run language wins over the summary field
    assert.equal(withSummaryLocaleFields("emotional_stroop", { language: "de" }, "de-AT", "en").materialLanguage, "en")
    // a value that is not one of the task's material languages is ignored: the registry decides
    // (batch 11: "en" is one of the DRM material languages; until then this gave "de")
    assert.equal(summaryMaterialLanguage("drm_false_recognition", "en", "en"), "en")
    assert.equal(summaryMaterialLanguage("drm_false_recognition", "nl", "nl"), "de")
    // review F5: for the seven tasks with German fallback the recorded version decides, whatever the page or
    // the run language the result page hands over (the interface language): a German set stays "de"
    assert.equal(withSummaryLocaleFields("drm_false_recognition", { materialVersion: "drm-de-own-v1" }, "en").materialLanguage, "de")
    assert.equal(withSummaryLocaleFields("drm_false_recognition", { materialVersion: "drm-de-own-v1", uiLanguage: "en" }, "en", "en").materialLanguage, "de")
    assert.equal(withSummaryLocaleFields("drm_false_recognition", { materialVersion: "drm-en-published-v1" }, "de", "de").materialLanguage, "en")
    assert.equal(withSummaryLocaleFields("font_size_jol", { poolVersion: "font-de-own-v1" }, "en", "en").materialLanguage, "de")
    assert.equal(withSummaryLocaleFields("iat_flowers_insects", { materialSet: "de-1" }, "en", "en").materialLanguage, "de")
    assert.equal(withSummaryLocaleFields("affective_priming", { materialVersion: "pt-BR-1" }, "en", "en").materialLanguage, "pt")
    assert.equal(withSummaryLocaleFields("affective_priming", { materialVersion: "el-1" }, "en", "en").materialLanguage, "el")
    assert.equal(withSummaryLocaleFields("font_size_jol", { poolVersion: "font-el-own-v1" }, "en", "en").materialLanguage, "el")
    assert.equal(withSummaryLocaleFields("truth_effect", { materialVersion: "Αστρονομία EL 1" }, "en", "en").materialLanguage, "el")
    assert.equal(withSummaryLocaleFields("affective_priming", { materialVersion: "pl-1" }, "en", "en").materialLanguage, "pl")
    assert.equal(withSummaryLocaleFields("font_size_jol", { poolVersion: "font-pl-own-v1" }, "en", "en").materialLanguage, "pl")
    assert.equal(withSummaryLocaleFields("truth_effect", { materialVersion: "Astronomia PL 1" }, "en", "en").materialLanguage, "pl")
    assert.equal(withSummaryLocaleFields("affective_priming", { materialVersion: "tr-1" }, "en", "en").materialLanguage, "tr")
    assert.equal(withSummaryLocaleFields("font_size_jol", { poolVersion: "font-tr-own-v1" }, "en", "en").materialLanguage, "tr")
    assert.equal(withSummaryLocaleFields("truth_effect", { materialVersion: "Astronomi TR 1" }, "en", "en").materialLanguage, "tr")
    assert.equal(withSummaryLocaleFields("affective_priming", { materialVersion: "zh-1" }, "en", "en").materialLanguage, "zh")
    assert.equal(withSummaryLocaleFields("font_size_jol", { poolVersion: "font-zh-own-v1" }, "en", "en").materialLanguage, "zh")
    assert.equal(withSummaryLocaleFields("truth_effect", { materialVersion: "天文学 ZH 1" }, "en", "en").materialLanguage, "zh")
    assert.equal(withSummaryLocaleFields("affective_priming", { materialVersion: "ja-1" }, "en", "en").materialLanguage, "ja")
    assert.equal(withSummaryLocaleFields("font_size_jol", { poolVersion: "font-ja-own-v1" }, "en", "en").materialLanguage, "ja")
    assert.equal(withSummaryLocaleFields("truth_effect", { materialVersion: "天文学 JA 1" }, "en", "en").materialLanguage, "ja")
    assert.equal(withSummaryLocaleFields("affective_priming", { materialVersion: "ar-1" }, "en", "en").materialLanguage, "ar")
    assert.equal(withSummaryLocaleFields("font_size_jol", { poolVersion: "font-ar-own-v1" }, "en", "en").materialLanguage, "ar")
    assert.equal(withSummaryLocaleFields("truth_effect", { materialVersion: "علم الفلك AR 1" }, "en", "en").materialLanguage, "ar")
    assert.equal(withSummaryLocaleFields("affective_priming", { materialVersion: "fa-1" }, "en", "en").materialLanguage, "fa")
    assert.equal(withSummaryLocaleFields("font_size_jol", { poolVersion: "font-fa-own-v1" }, "en", "en").materialLanguage, "fa")
    assert.equal(withSummaryLocaleFields("truth_effect", { materialVersion: "نجوم FA 1" }, "en", "en").materialLanguage, "fa")
    assert.equal(withSummaryLocaleFields("affective_priming", { materialVersion: "he-1" }, "en", "en").materialLanguage, "he")
    assert.equal(withSummaryLocaleFields("font_size_jol", { poolVersion: "font-he-own-v1" }, "en", "en").materialLanguage, "he")
    assert.equal(withSummaryLocaleFields("truth_effect", { materialVersion: "אסטרונומיה HE 1" }, "en", "en").materialLanguage, "he")
    assert.equal(withSummaryLocaleFields("affective_priming", { materialVersion: "hu-1" }, "en", "en").materialLanguage, "hu")
    assert.equal(withSummaryLocaleFields("font_size_jol", { poolVersion: "font-hu-own-v1" }, "en", "en").materialLanguage, "hu")
    assert.equal(withSummaryLocaleFields("truth_effect", { materialVersion: "Csillagászat HU 1" }, "en", "en").materialLanguage, "hu")
    // without a version, or with one the task does not list, the page and the run language decide as before
    assert.equal(withSummaryLocaleFields("drm_false_recognition", {}, "en", "en").materialLanguage, "en")
    assert.equal(withSummaryLocaleFields("drm_false_recognition", { materialVersion: "drm-de-own-v9" }, "en", "en").materialLanguage, "en")
    // the field a task does not record its version in is not read (font size records poolVersion)
    assert.equal(withSummaryLocaleFields("font_size_jol", { materialVersion: "font-de-own-v1" }, "en", "en").materialLanguage, "en")
    assert.equal(summaryMaterialLanguage("flanker", "de", "de"), "zxx")
    assert.equal(summaryMaterialLanguage("wason_selection", "zz", "fr"), "en")
    assert.equal(summaryMaterialLanguage("wason_selection", "de", undefined), "de")
    assert.equal(summaryMaterialLanguage("no_such_task", "de", "de"), null)
})

test("summary locale fields: money tasks are the six with money material", () => {
    const money = Object.entries(MATERIAL_INDEX).filter(([, entry]) => entry.kinds.includes("money")).map(([taskName]) => taskName).sort()
    assert.deepEqual(money, ["allais_choices", "delay_discounting", "endowment_hypothetical", "mouselab_search", "repeated_pair_choices", "risky_lotteries"])
})

test("summary locale fields: never overwritten, never over the ingest's key cap, odd locales become und", () => {
    const own = withSummaryLocaleFields("wason_selection", { uiLocale: "own" }, "de")
    assert.equal(own.uiLocale, "own")
    assert.equal(own.materialLanguage, "de")
    const full: Record<string, number> = {}
    for (let index = 0; index < SUMMARY_KEY_LIMIT - 1; index += 1) full[`k${index}`] = index
    const capped = withSummaryLocaleFields("allais_choices", full, "de")
    assert.equal(Object.keys(capped).length, SUMMARY_KEY_LIMIT)
    assert.equal(capped.uiLocale, "de")
    assert.equal(capped.materialLanguage, undefined)
    assert.equal(parseSummaryEvent(payload("allais_choices", capped)).ok, true)
    for (const odd of ["", " ", "x", "toolong-tag-with-many-parts-x-y-z", "<script>", 42, null, undefined]) assert.equal(summaryUiLocale(odd), "und", String(odd))
    assert.equal(summaryUiLocale("pt-BR"), "pt-BR")
})

test("summary locale fields: no task requires them (a v0.21 summary without them stays complete)", () => {
    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        const required = definition.requiredSummaryKeys ?? {}
        for (const keys of Object.values(required)) {
            for (const name of ["uiLocale", "materialLanguage", "currency"]) assert.ok(!keys.includes(name), `${taskName}: ${name}`)
        }
        assert.deepEqual(missingRequiredSummaryKeys(taskName, "no-such-version", {}), [])
    }
})
