import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { taskCodebook } from "../src/lib/codebook/codebookData"
import { LIVE_LOCALES, enabledLocales } from "../src/lib/locale"
import { buildClonedSession } from "../src/lib/session/sessionClone"
import { leftRightWords, stroopWords } from "../src/lib/tasks/codeCopyWords"
import { indexedMaterialLanguage, materialLangTag, materialLanguagesOf, materialSpecOf } from "../src/lib/tasks/material/resolve"
import {
    DEVICE_MATERIAL_LANGUAGE,
    countRunMaterialLanguages,
    defaultSessionMaterialLanguage,
    hasSessionMaterialLanguage,
    materialLanguageLine,
    materialLocaleFor,
    offeredMaterialLanguagesOf,
    readOfferedMaterialLanguage,
    readSessionMaterialLanguage,
    runMaterialLanguage,
    sessionMaterialLanguagesOf
} from "../src/lib/tasks/material/sessionLanguage"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { resolveTryConfig, type PreviewSessionState } from "../src/lib/tryPreview"
import { MATERIAL_CAPTURES } from "./materialGoldenCases"

// v0.25 (owner decision 5, findings DATA-6 and LANG-3): the session fixes the
// material language of a task with language-dependent material. These tests
// pin which tasks get the setting, the default on the create page, that every
// run of a session gets the session's material whatever its page language,
// the clone, the participant preview, the value a run records and the
// dashboard's method line. The server half (create, old snapshot, counts) is
// in tests/sessionMaterialLanguageStore.test.ts, the notice and the badge in
// tests/materialLanguageNotice.test.ts.

// every task whose material spec pools "by-version" (the language-dependent material)
const SESSION_TASKS = [
    "affective_priming", "allais_choices", "anchoring", "approach_avoidance_zoom", "contingency_learning",
    "drm_false_recognition", "ease_of_retrieval", "emotional_attentional_blink", "emotional_dot_probe", "emotional_stroop",
    "emotional_word_memory", "endowment_hypothetical", "evaluative_conditioning", "false_consensus", "font_size_jol",
    "framing", "iat_flowers_insects", "left_right", "mouselab_search", "paired_associate_interference",
    "repeated_pair_choices", "representativeness", "retrieval_induced_forgetting", "risky_lotteries", "schema_scene_memory",
    "semantic_priming", "serial_position", "stroop_short", "truth_effect", "valence_contingency", "wason_selection"
].sort()

// the page locales a student may have (the six routed ones, the Greek preview, regional forms, a tag outside the registry)
const PAGE_LOCALES = ["en", "de", "fr", "es", "it", "pt-BR", "el", "en-US", "de-AT", "fr-CA", "pt", "nl", "zz", "pl", "tr", "zh-CN", "ja", "ar", "fa", "he", "hu"]

test("the setting exists exactly for the tasks with language-dependent material, with their languages", () => {
    const withSetting = Object.keys(taskDefinitions).filter(hasSessionMaterialLanguage).sort()
    assert.deepEqual(withSetting, SESSION_TASKS)
    for (const task of SESSION_TASKS) {
        const languages = sessionMaterialLanguagesOf(task)
        assert.ok(languages.length >= 2, task)
        assert.ok(!languages.includes("zxx"), task)
        assert.deepEqual([...languages], materialSpecOf(task)?.languages.filter((language) => language !== "zxx"), task)
    }
    // neutral material, pictures and language-tagged shapes stay with the page
    for (const task of ["hearts_and_flowers", "flanker", "simon", "change_blindness", "oddball", "card_sorting", "cancellation_task", "counting_bounces"]) {
        if (!Object.prototype.hasOwnProperty.call(taskDefinitions, task)) continue
        assert.deepEqual([...sessionMaterialLanguagesOf(task)], [], task)
        assert.equal(defaultSessionMaterialLanguage(task, "de"), undefined, task)
        assert.equal(materialLocaleFor(task, "fr", "de"), "fr", task)
    }
    assert.deepEqual([...sessionMaterialLanguagesOf("no_such_task")], [])
})

test("a stored or requested value counts only if it is one of the task's languages", () => {
    assert.equal(readSessionMaterialLanguage("semantic_priming", "de"), "de")
    assert.equal(readSessionMaterialLanguage("semantic_priming", "en"), "en")
    // a language the task lacks, the device choice, other shapes: each device's own language
    for (const value of ["fr", "pt-BR", DEVICE_MATERIAL_LANGUAGE, "", "DE", undefined, null, 1, {}]) {
        assert.equal(readSessionMaterialLanguage("semantic_priming", value), undefined, String(value))
    }
    assert.equal(readSessionMaterialLanguage("truth_effect", "pt"), "pt")
    assert.equal(readSessionMaterialLanguage("truth_effect", "pt-BR"), undefined)
    assert.equal(readSessionMaterialLanguage("flanker", "de"), undefined)
})

test("the create page starts with the lecturer's page language if the task has material in it, else the task's fallback for that page", () => {
    // truth_effect: de en fr es it pt el pl tr zh ja ar fa he hu, fallback de
    assert.equal(defaultSessionMaterialLanguage("truth_effect", "de"), "de")
    assert.equal(defaultSessionMaterialLanguage("truth_effect", "en"), "en")
    assert.equal(defaultSessionMaterialLanguage("truth_effect", "it"), "it")
    assert.equal(defaultSessionMaterialLanguage("truth_effect", "pt-BR"), "pt")
    assert.equal(defaultSessionMaterialLanguage("truth_effect", "el"), "el")
    assert.equal(defaultSessionMaterialLanguage("truth_effect", "pl"), "pl")
    assert.equal(defaultSessionMaterialLanguage("truth_effect", "tr"), "tr")
    assert.equal(defaultSessionMaterialLanguage("truth_effect", "zh-CN"), "zh")
    assert.equal(defaultSessionMaterialLanguage("truth_effect", "ja"), "ja")
    assert.equal(defaultSessionMaterialLanguage("truth_effect", "ar"), "ar")
    assert.equal(defaultSessionMaterialLanguage("truth_effect", "fa"), "fa")
    assert.equal(defaultSessionMaterialLanguage("truth_effect", "he"), "he")
    assert.equal(defaultSessionMaterialLanguage("truth_effect", "hu"), "hu")
    assert.equal(defaultSessionMaterialLanguage("truth_effect", "nl"), "de")
    // semantic_priming: de en, fallback en
    assert.equal(defaultSessionMaterialLanguage("semantic_priming", "de"), "de")
    assert.equal(defaultSessionMaterialLanguage("semantic_priming", "fr"), "en")
    assert.equal(defaultSessionMaterialLanguage("semantic_priming", "pt-BR"), "en")
    // every task and page: the material that page gets today, so a session created without touching the setting
    // gives the lecturer's own devices what they got until v0.24
    for (const task of SESSION_TASKS) {
        for (const locale of PAGE_LOCALES) {
            const expected = indexedMaterialLanguage(task, locale)?.materialLanguage
            assert.equal(defaultSessionMaterialLanguage(task, locale), expected, `${task} ${locale}`)
            assert.ok(sessionMaterialLanguagesOf(task).includes(expected as string), `${task} ${locale}`)
        }
    }
})

test("the create page offers and the create route accepts only material of languages whose pages this build routes", () => {
    const tagsOf = (languages: readonly string[]) => languages.map(materialLangTag).sort()
    // the test run has no preview variable, like production: exactly the live languages
    assert.deepEqual(tagsOf(offeredMaterialLanguagesOf("truth_effect")), [...LIVE_LOCALES].sort())
    for (const task of SESSION_TASKS) {
        const offered = offeredMaterialLanguagesOf(task)
        assert.deepEqual([...offered], sessionMaterialLanguagesOf(task).filter((language) => (LIVE_LOCALES as readonly string[]).includes(materialLangTag(language))), task)
        for (const language of sessionMaterialLanguagesOf(task)) {
            assert.equal(readOfferedMaterialLanguage(task, language), offered.includes(language) ? language : undefined, `${task} ${language}`)
            // a stored session still reads back
            assert.equal(readSessionMaterialLanguage(task, language), language, `${task} ${language}`)
        }
        // what the page starts with is always in its list
        for (const locale of LIVE_LOCALES) assert.ok(offered.includes(defaultSessionMaterialLanguage(task, locale) as string), `${task} ${locale}`)
    }
    for (const value of [DEVICE_MATERIAL_LANGUAGE, "nl", "zxx", undefined, 1]) assert.equal(readOfferedMaterialLanguage("truth_effect", value), undefined, String(value))
    // a build with the preview variable: the named language joins
    for (const language of sessionMaterialLanguagesOf("truth_effect")) {
        const enabled = enabledLocales(materialLangTag(language))
        assert.ok(offeredMaterialLanguagesOf("truth_effect", enabled).includes(language), language)
        assert.equal(readOfferedMaterialLanguage("truth_effect", language, enabled), language)
        assert.deepEqual(tagsOf(offeredMaterialLanguagesOf("truth_effect", enabled)), [...enabled].sort(), language)
    }
    // the public codebook names the same languages; neutral material stays as it is
    assert.deepEqual([...(taskCodebook("truth_effect")?.materialLanguages ?? [])], [...offeredMaterialLanguagesOf("truth_effect")])
    assert.deepEqual([...(taskCodebook("flanker")?.materialLanguages ?? [])], [...materialLanguagesOf("flanker")])
    // the three places that decide
    const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), "src", file), "utf8")
    assert.match(read("app/api/instructor/session/route.ts"), /materialLanguage: readOfferedMaterialLanguage\(activeTaskName, body\.materialLanguage\)/)
    assert.match(read("components/instructor/MaterialLanguageField.tsx"), /const languages = offeredMaterialLanguagesOf\(taskName\)/)
    assert.match(read("app/_screens/instructor-page.tsx"), /readOfferedMaterialLanguage\(selectedTask, materialChoice\) \?\? materialDefault/)
})

test("resolution with a fixed language: every run gets the session's material, whatever its page language", () => {
    for (const task of SESSION_TASKS) {
        for (const language of sessionMaterialLanguagesOf(task)) {
            for (const locale of PAGE_LOCALES) {
                const materialLocale = materialLocaleFor(task, locale, language)
                assert.equal(indexedMaterialLanguage(task, materialLocale)?.materialLanguage, language, `${task} ${language} on ${locale}`)
                assert.equal(indexedMaterialLanguage(task, materialLocale)?.isFallback, false, `${task} ${language} on ${locale}`)
                // the runners' own selectors (the golden captures follow them) get the session's set
                const capture = MATERIAL_CAPTURES[task]
                if (capture) {
                    const run = capture(materialLocale)
                    const reference = capture(language === "pt" ? "pt-BR" : language)
                    assert.equal(run.language, language, `${task} ${language} on ${locale}: the runner's material`)
                    assert.equal(JSON.stringify(run.material), JSON.stringify(reference.material), `${task} ${language} on ${locale}: the set`)
                    assert.equal(run.version, reference.version, `${task} ${language} on ${locale}: the version`)
                }
            }
        }
    }
    // the code-held words of stroop_short and left_right
    assert.deepEqual(stroopWords(materialLocaleFor("stroop_short", "en", "fr")), stroopWords("fr"))
    assert.deepEqual(stroopWords(materialLocaleFor("stroop_short", "de", "pt")), stroopWords("pt-BR"))
    assert.deepEqual(leftRightWords(materialLocaleFor("left_right", "it", "de")), leftRightWords("de"))
    // the Portuguese material is reached through the routed tag
    assert.equal(materialLocaleFor("truth_effect", "de", "pt"), "pt-BR")
})

test("resolution with each device's own language: every run keeps its page's material, as until v0.24", () => {
    for (const task of SESSION_TASKS) {
        for (const locale of PAGE_LOCALES) {
            // no stored value (each device's own language, or a session created before v0.25), a value the
            // task lacks, the device choice itself
            for (const value of [undefined, DEVICE_MATERIAL_LANGUAGE, "nl", "pt-BR", "zxx"]) {
                assert.equal(materialLocaleFor(task, locale, value), locale, `${task} ${locale} ${String(value)}`)
            }
        }
    }
})

test("a clone keeps the material language, a session without one clones without one", () => {
    const source = { taskName: "semantic_priming", config: {}, collectDemographics: false }
    assert.equal(buildClonedSession({ ...source, materialLanguage: "de" })?.materialLanguage, "de")
    assert.equal(buildClonedSession({ ...source, materialLanguage: "en" })?.materialLanguage, "en")
    for (const materialLanguage of [undefined, "fr", DEVICE_MATERIAL_LANGUAGE]) {
        const cloned = buildClonedSession({ ...source, materialLanguage })
        assert.ok(cloned)
        assert.ok(!Object.prototype.hasOwnProperty.call(cloned, "materialLanguage"), String(materialLanguage))
    }
    // a task without the setting never carries one
    const flanker = buildClonedSession({ taskName: "flanker", config: {}, materialLanguage: "de" })
    assert.ok(flanker && !Object.prototype.hasOwnProperty.call(flanker, "materialLanguage"))
})

test("the participant preview of a session runs its material language; a plain /try run keeps the page's", () => {
    const definition = taskDefinitions.semantic_priming
    const found = (extra: Record<string, unknown>): PreviewSessionState => ({ code: "ABC234", status: "found", serverConfig: { taskName: "semantic_priming", taskVersion: definition.taskVersion, config: {}, ...extra } })
    assert.deepEqual(resolveTryConfig(found({ materialLanguage: "de" }), "semantic_priming"), { source: "session", sessionCode: "ABC234", config: {}, materialLanguage: "de" })
    assert.deepEqual(resolveTryConfig(found({}), "semantic_priming"), { source: "session", sessionCode: "ABC234", config: {} })
    assert.deepEqual(resolveTryConfig(null, "semantic_priming"), { source: "default" })
})

test("the material language a run records: its own value, else the session's", () => {
    // until v0.24 and without a session language: exactly the run's own value
    assert.equal(runMaterialLanguage("semantic_priming", { language: "en" }, undefined), "en")
    assert.equal(runMaterialLanguage("semantic_priming", { uiLanguage: "fr" }, undefined), "fr")
    assert.equal(runMaterialLanguage("semantic_priming", {}, undefined), undefined)
    // with one: the run's own material language where it records one, else the session's
    assert.equal(runMaterialLanguage("semantic_priming", { language: "de" }, "de"), "de")
    assert.equal(runMaterialLanguage("semantic_priming", { uiLanguage: "fr" }, "de"), "de")
    assert.equal(runMaterialLanguage("semantic_priming", {}, "en"), "en")
    assert.equal(runMaterialLanguage("semantic_priming", { uiLanguage: "fr" }, DEVICE_MATERIAL_LANGUAGE), "fr")
})

test("the dashboard counts the runs per material language, in the task's order", () => {
    const summaries = [{ materialLanguage: "en" }, { materialLanguage: "de" }, { materialLanguage: "en" }, { materialLanguage: "fr" }, {}, undefined, { materialLanguage: 3 }]
    assert.deepEqual(countRunMaterialLanguages("semantic_priming", summaries), [{ language: "de", runs: 1 }, { language: "en", runs: 2 }])
    assert.deepEqual(countRunMaterialLanguages("semantic_priming", []), [])
    assert.equal(countRunMaterialLanguages("flanker", summaries), null)
})

test("the dashboard line: a fixed language names it, each device's own language names every language with its runs", () => {
    const mixed = [{ language: "de", runs: 12 }, { language: "en", runs: 3 }]
    // fixed: the language; the runs per language only if a run recorded another one
    assert.deepEqual(materialLanguageLine("semantic_priming", "de", [{ language: "de", runs: 15 }]), { kind: "fixed", language: "de", runs: [] })
    assert.deepEqual(materialLanguageLine("semantic_priming", "de", null), { kind: "fixed", language: "de", runs: [] })
    assert.deepEqual(materialLanguageLine("semantic_priming", "de", mixed), { kind: "fixed", language: "de", runs: mixed })
    // each device's own language (also an old session): one generic line with every language that occurred
    assert.deepEqual(materialLanguageLine("semantic_priming", undefined, mixed), { kind: "device", runs: mixed })
    assert.deepEqual(materialLanguageLine("semantic_priming", "fr", mixed), { kind: "device", runs: mixed })
    assert.deepEqual(materialLanguageLine("semantic_priming", undefined, []), { kind: "device", runs: [] })
    // a task without language-dependent material: no line
    assert.equal(materialLanguageLine("flanker", "de", mixed), null)
})
