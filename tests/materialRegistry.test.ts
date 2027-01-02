import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { ALLAIS_MATERIAL_SPEC } from "../src/lib/tasks/allaisChoicesMaterials"
import { DRM_MATERIAL_SPEC } from "../src/lib/tasks/drmMaterials"
import { getPresenterDefinition } from "../src/lib/tasks/instructorPresenter"
import { MATERIAL_INDEX } from "../src/lib/tasks/material/languages"
import { CANCELLATION_TASK_MATERIAL_SPEC, FLANKER_MATERIAL_SPEC, STROOP_SHORT_MATERIAL_SPEC } from "../src/lib/tasks/material/neutralSpecs"
import { materialLanguageRows } from "../src/lib/tasks/material/presenterRows"
import { indexedMaterialLanguage, isMaterialLanguageOf, isMaterialVersionOf, materialLangTag, materialLangTagFor, materialLanguagesOf, materialOf, materialSpecOf, materialVersionsOf, resolveMaterial } from "../src/lib/tasks/material/resolve"
import { NO_LINGUISTIC_CONTENT } from "../src/lib/tasks/material/types"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"

// v0.22.0 (Batch 7, module B2): the material registry. Every task declares a
// spec (src/lib/tasks/material); the generated index lists them without
// material. These tests check the contract; tests/materialGolden.test.ts
// checks that en and de get exactly the v0.21 material.

// the seven tasks that had German material only until v0.23; since batch 10
// (owner decision of 2026-11-13) each has German, French, Spanish, Italian and
// Portuguese material (the Brazilian set under the base language pt), since
// batch 11 (the owner's decision of the same day) English material as well;
// German stays the fallback (stored item ids of the fallback carry no prefix),
// so a page in any other language still gets the German material with
// "Task language: German"
const GERMAN_FALLBACK = ["affective_priming", "drm_false_recognition", "evaluative_conditioning", "font_size_jol", "iat_flowers_insects", "schema_scene_memory", "truth_effect"]
// December 2026: Greek, Polish, Turkish, Chinese and Japanese join them, January 2027: Arabic, Persian, Hebrew and Hungarian
const GERMAN_FALLBACK_LANGUAGES = ["de", "en", "fr", "es", "it", "pt", "el", "pl", "tr", "zh", "ja", "ar", "fa", "he", "hu"]

// the class-T tests that iterate materialLanguagesOf (they must see de and en)
const ITERATED = ["counting_bounces", "emotional_attentional_blink", "emotional_dot_probe", "ease_of_retrieval", "emotional_stroop", "emotional_word_memory", "framing", "endowment_hypothetical", "paired_associate_interference", "representativeness", "retrieval_induced_forgetting", "risky_lotteries", "wason_selection"]

test("material registry: one spec per registered task, nothing else", () => {
    assert.deepEqual(Object.keys(MATERIAL_INDEX).sort(), Object.keys(taskDefinitions).sort())
})

test("material registry: every entry is consistent (fallback among the languages, neutral = zxx only)", () => {
    for (const [taskName, entry] of Object.entries(MATERIAL_INDEX)) {
        assert.ok(entry.languages.length > 0, taskName)
        assert.equal(new Set(entry.languages).size, entry.languages.length, taskName)
        assert.ok(entry.languages.includes(entry.fallback), `${taskName}: fallback ${entry.fallback}`)
        assert.equal(entry.whenMissing, "fallback-badge", taskName)
        assert.ok(entry.pooling === "pooled" || entry.pooling === "by-version", taskName)
        // the owner's default (brief B2): word material keeps its versions apart, the rest pools
        assert.equal(entry.pooling, entry.kinds.includes("words") ? "by-version" : "pooled", taskName)
        assert.ok(entry.kinds.length > 0, taskName)
        if (entry.languages.includes(NO_LINGUISTIC_CONTENT)) assert.deepEqual([...entry.languages], [NO_LINGUISTIC_CONTENT], taskName)
        for (const language of entry.languages) assert.match(language, /^[a-z]{2,3}$/, `${taskName}: ${language}`)
    }
})

// v0.22.0 (Batch 7, X2): further material languages are additive (a variant
// in a *Materials.ts spec is data), so the pins name the seven tasks without
// English material and require English (or neutral material) everywhere else.
// v0.23 (batch 10): those seven carry de, fr, es, it and pt, German first and
// as the fallback; their versions are kept apart (one version per language).
// Batch 11: English joins them (de, en, fr, es, it, pt), German stays the fallback.
test("material registry: every task has English or neutral material (batch 11: the seven German-fallback tasks too, de, en, fr, es, it, pt, el, pl, tr, zh, ja, ar, fa, he, hu with German as the fallback); further languages are additive", () => {
    const withoutEnglish = Object.entries(MATERIAL_INDEX).filter(([, entry]) => entry.languages.includes("de") && !entry.languages.includes("en")).map(([taskName]) => taskName).sort()
    assert.deepEqual(withoutEnglish, [])
    for (const taskName of GERMAN_FALLBACK) {
        const entry = MATERIAL_INDEX[taskName]
        assert.equal(entry.fallback, "de", taskName)
        assert.deepEqual([...entry.languages], GERMAN_FALLBACK_LANGUAGES, taskName)
        assert.equal(entry.versions.length, GERMAN_FALLBACK_LANGUAGES.length, taskName)
        assert.equal(new Set(entry.versions).size, entry.versions.length, taskName)
        assert.equal(entry.pooling, "by-version", taskName)
    }
    for (const [taskName, entry] of Object.entries(MATERIAL_INDEX)) {
        const languages = [...entry.languages]
        if (GERMAN_FALLBACK.includes(taskName)) {
            assert.ok(languages.includes("en"), taskName)
            continue
        }
        assert.ok(languages.includes("en") || (languages.length === 1 && languages[0] === NO_LINGUISTIC_CONTENT), `${taskName}: ${languages.join(",")}`)
        if (languages.includes("en")) assert.equal(entry.fallback, "en", taskName)
    }
    for (const taskName of ITERATED) {
        const languages = materialLanguagesOf(taskName)
        assert.ok(languages.includes("de") && languages.includes("en"), `${taskName}: ${languages.join(",")}`)
    }
})

test("material registry: the resolution chain (exact, base language, fallback with isFallback)", () => {
    const de = resolveMaterial(ALLAIS_MATERIAL_SPEC, "de")
    assert.equal(de.materialLanguage, "de")
    assert.equal(de.isFallback, false)
    assert.equal(resolveMaterial(ALLAIS_MATERIAL_SPEC, "de-AT").materialLanguage, "de")
    assert.equal(resolveMaterial(ALLAIS_MATERIAL_SPEC, "en-US").materialLanguage, "en")
    for (const locale of ["fr", "es", "zz", "", undefined, 42]) {
        const resolved = resolveMaterial(ALLAIS_MATERIAL_SPEC, locale)
        assert.equal(resolved.materialLanguage, "en", String(locale))
        assert.equal(resolved.isFallback, true, String(locale))
        assert.equal(resolved.material, materialOf(ALLAIS_MATERIAL_SPEC, "en"))
    }
    // German fallback (v0.23: German, French, Spanish, Italian and Portuguese
    // material; batch 11: English too): a page in one of these languages gets
    // its own set (pt-BR the base language pt), every other page the German one
    for (const [locale, language] of [["de", "de"], ["de-AT", "de"], ["en", "en"], ["en-US", "en"], ["fr", "fr"], ["es", "es"], ["it", "it"], ["pt-BR", "pt"], ["el", "el"], ["pl", "pl"], ["tr", "tr"], ["zh-CN", "zh"], ["ja", "ja"], ["ar", "ar"], ["fa", "fa"], ["he", "he"], ["hu", "hu"]]) {
        const resolved = resolveMaterial(DRM_MATERIAL_SPEC, locale)
        assert.equal(resolved.materialLanguage, language, locale)
        assert.equal(resolved.isFallback, false, locale)
    }
    for (const locale of ["nl", "zz"]) {
        const resolved = resolveMaterial(DRM_MATERIAL_SPEC, locale)
        assert.equal(resolved.materialLanguage, "de", locale)
        assert.equal(resolved.isFallback, true, locale)
    }
    for (const taskName of GERMAN_FALLBACK) {
        // batch 11: until then { materialLanguage: "de", isFallback: true } on an English page
        assert.deepEqual(indexedMaterialLanguage(taskName, "en"), { materialLanguage: "en", isFallback: false }, taskName)
        assert.deepEqual(indexedMaterialLanguage(taskName, "de"), { materialLanguage: "de", isFallback: false }, taskName)
        assert.deepEqual(indexedMaterialLanguage(taskName, "nl"), { materialLanguage: "de", isFallback: true }, taskName)
        assert.deepEqual(indexedMaterialLanguage(taskName, "fr"), { materialLanguage: "fr", isFallback: false }, taskName)
        assert.deepEqual(indexedMaterialLanguage(taskName, "pt-BR"), { materialLanguage: "pt", isFallback: false }, taskName)
        assert.deepEqual(indexedMaterialLanguage(taskName, "el"), { materialLanguage: "el", isFallback: false }, taskName)
        assert.deepEqual(indexedMaterialLanguage(taskName, "pl"), { materialLanguage: "pl", isFallback: false }, taskName)
        assert.deepEqual(indexedMaterialLanguage(taskName, "tr"), { materialLanguage: "tr", isFallback: false }, taskName)
        assert.deepEqual(indexedMaterialLanguage(taskName, "zh-CN"), { materialLanguage: "zh", isFallback: false }, taskName)
        assert.deepEqual(indexedMaterialLanguage(taskName, "ja"), { materialLanguage: "ja", isFallback: false }, taskName)
        assert.deepEqual(indexedMaterialLanguage(taskName, "ar"), { materialLanguage: "ar", isFallback: false }, taskName)
        assert.deepEqual(indexedMaterialLanguage(taskName, "fa"), { materialLanguage: "fa", isFallback: false }, taskName)
        assert.deepEqual(indexedMaterialLanguage(taskName, "he"), { materialLanguage: "he", isFallback: false }, taskName)
        assert.deepEqual(indexedMaterialLanguage(taskName, "hu"), { materialLanguage: "hu", isFallback: false }, taskName)
    }
    // material without language: never a fallback
    for (const locale of ["en", "de", "fr", "zz"]) {
        const resolved = resolveMaterial(FLANKER_MATERIAL_SPEC, locale)
        assert.equal(resolved.materialLanguage, NO_LINGUISTIC_CONTENT, locale)
        assert.equal(resolved.isFallback, false, locale)
    }
    // the index alone gives the same answer
    assert.deepEqual(indexedMaterialLanguage("drm_false_recognition", "fr"), { materialLanguage: "fr", isFallback: false })
    assert.deepEqual(indexedMaterialLanguage("drm_false_recognition", "zz"), { materialLanguage: "de", isFallback: true })
    assert.deepEqual(indexedMaterialLanguage("flanker", "fr"), { materialLanguage: NO_LINGUISTIC_CONTENT, isFallback: false })
    assert.deepEqual(indexedMaterialLanguage("allais_choices", "de"), { materialLanguage: "de", isFallback: false })
    assert.equal(indexedMaterialLanguage("no_such_task", "de"), null)
})

test("material registry: version sets and the language check of a spec", () => {
    assert.deepEqual(materialVersionsOf(ALLAIS_MATERIAL_SPEC), [...(materialSpecOf("allais_choices")?.versions ?? [])])
    for (const version of materialVersionsOf(ALLAIS_MATERIAL_SPEC)) assert.ok(isMaterialVersionOf(ALLAIS_MATERIAL_SPEC, version))
    assert.equal(isMaterialVersionOf(ALLAIS_MATERIAL_SPEC, "allais-fr-1"), false)
    assert.equal(isMaterialVersionOf(ALLAIS_MATERIAL_SPEC, 1), false)
    assert.ok(isMaterialLanguageOf(STROOP_SHORT_MATERIAL_SPEC, "de"))
    assert.ok(isMaterialLanguageOf(STROOP_SHORT_MATERIAL_SPEC, "fr"))
    assert.equal(isMaterialLanguageOf(STROOP_SHORT_MATERIAL_SPEC, "nl"), false)
    assert.deepEqual(materialVersionsOf(CANCELLATION_TASK_MATERIAL_SPEC), [])
})

// 29 two-language blocks as in v0.21, plus the tasks of batch 10 whose dashboard counts runs per material language
// (evaluative_conditioning, schema_scene_memory and, since the fixer pass, truth_effect); since batch 11 those
// three count six languages (English joined), since December 2026 eleven (Greek, Polish, Turkish, Chinese and Japanese joined), since January 2027 fifteen (Arabic, Persian, Hebrew and Hungarian joined)
const PINNED_ROW_BLOCKS = { blocks: 33, fifteen: 3 }

test("material registry: language rows in the order of the material languages (de, en: the v0.21 rows)", () => {
    assert.deepEqual(materialLanguageRows("allais_choices", { en: "E", de: "D" }), ["D", "E"])
    assert.deepEqual(materialLanguageRows("allais_choices", { de: "D", en: "E", fr: "F" }), ["D", "E", "F"])
    assert.deepEqual(materialLanguageRows("no_such_task", { de: "D", en: "E" }), ["D", "E"])
    // every presenter that counts runs per language keeps the rows of its material languages next to
    // each other, in the registry's order, German first (two rows until v0.23; five in the tasks that
    // got French, Spanish, Italian and Portuguese material in batch 10; six since English joined in batch 11, eleven since December 2026, fifteen since January 2027)
    const RUN_ROW: Record<string, string> = { de: "runsDe", en: "runsEn", fr: "runsFr", es: "runsEs", it: "runsIt", pt: "runsPt", el: "runsEl", pl: "runsPl", tr: "runsTr", zh: "runsZh", ja: "runsJa", ar: "runsAr", fa: "runsFa", he: "runsHe", hu: "runsHu" }
    let blocks = 0
    let fifteen = 0
    for (const taskName of Object.keys(taskDefinitions)) {
        const rows = getPresenterDefinition(taskName)?.methods?.rows ?? []
        const ids = rows.map((row) => row.id)
        const runs = ids.indexOf("runsDe")
        if (runs >= 0) {
            const expected = materialLanguagesOf(taskName).map((language) => RUN_ROW[language])
            assert.ok(expected.length >= 2 && expected.every(Boolean), `${taskName}: ${expected.join(",")}`)
            assert.deepEqual(ids.slice(runs, runs + expected.length), expected, `${taskName}: ${ids.join(",")}`)
            blocks += 1
            if (expected.length === 15) fifteen += 1
        }
        const german = ids.indexOf("german")
        if (german >= 0) {
            assert.equal(ids[german + 1], "english", `${taskName}: ${ids.join(",")}`)
            blocks += 1
        }
    }
    assert.deepEqual({ blocks, fifteen }, PINNED_ROW_BLOCKS)
})

// v0.23: the HTML lang tag of a material language (the dashboard rows, the runners and the result pages)
test("material registry: the lang tag of a material language (pt is the Brazilian material, every other language its own tag)", () => {
    assert.equal(materialLangTag("pt"), "pt-BR")
    assert.equal(materialLangTag("zh"), "zh-CN")
    for (const language of ["de", "en", "fr", "es", "it", "el", "pl", "tr", "ja", "ar", "fa", "he", "hu", "zxx"]) assert.equal(materialLangTag(language), language)
    // every material language of every task gets a tag; only pt and zh change
    for (const entry of Object.values(MATERIAL_INDEX)) {
        for (const language of entry.languages) assert.equal(materialLangTag(language), language === "pt" ? "pt-BR" : language === "zh" ? "zh-CN" : language, language)
    }
    // the runners and result pages of the batch 10 word tasks tag their material through it (never the bare language)
    for (const file of ["drm_false_recognition", "font_size_jol", "affective_priming", "iat_flowers_insects", "evaluative_conditioning", "schema_scene_memory"]) {
        const source = fs.readFileSync(path.resolve(process.cwd(), `src/lib/tasks/${file}.tsx`), "utf8")
        assert.ok(source.includes("materialLangTag("), file)
        assert.doesNotMatch(source, /lang=\{(variant\.language|material\.language|materialLang|language)\}/, file)
        assert.doesNotMatch(source, /reportRailLabels\(labels, material\.language\)/, file)
    }
})

// v0.26 (LANG-8): the word tasks that pick their material by locale tag it with
// the language that material is in, which on a French, Spanish, Italian or
// Brazilian page is the English fallback
test("material registry: the lang tag of the material a locale gets (LANG-8: the English fallback on the further languages' pages)", () => {
    const tasks = ["anchoring", "framing", "serial_position", "semantic_priming", "wason_selection", "risky_lotteries"]
    for (const taskName of tasks) {
        assert.equal(materialLangTagFor(taskName, "de"), "de", taskName)
        for (const locale of ["en", "fr", "es", "it", "pt-BR", "el", "pl", "tr", "zh-CN", "ja", "ar", "fa", "he", "hu", "fr-XA", undefined]) assert.equal(materialLangTagFor(taskName, locale), "en", `${taskName} ${locale}`)
        const source = fs.readFileSync(path.resolve(process.cwd(), `src/lib/tasks/${taskName}.tsx`), "utf8")
        assert.ok(source.includes("materialLangTagFor("), taskName)
    }
    // a task with material in the page's language gets that language (Portuguese: the Brazilian tag)
    assert.equal(materialLangTagFor("drm_false_recognition", "fr"), "fr")
    assert.equal(materialLangTagFor("drm_false_recognition", "pt-BR"), "pt-BR")
    assert.equal(materialLangTagFor("drm_false_recognition", "el"), "el")
    assert.equal(materialLangTagFor("drm_false_recognition", "pl"), "pl")
    assert.equal(materialLangTagFor("drm_false_recognition", "tr"), "tr")
    assert.equal(materialLangTagFor("drm_false_recognition", "zh-CN"), "zh-CN")
    assert.equal(materialLangTagFor("drm_false_recognition", "ja"), "ja")
    assert.equal(materialLangTagFor("drm_false_recognition", "ar"), "ar")
    assert.equal(materialLangTagFor("drm_false_recognition", "fa"), "fa")
    assert.equal(materialLangTagFor("drm_false_recognition", "he"), "he")
    assert.equal(materialLangTagFor("drm_false_recognition", "hu"), "hu")
    // neutral material and an unknown task carry no tag
    assert.equal(materialLangTagFor("flanker", "fr"), undefined)
    // December 2026: the words of these two tasks follow the session's material language and are tagged with it
    for (const [taskName, file] of [["stroop_short", "stroop"], ["left_right", "left_right"]]) {
        const source = fs.readFileSync(path.resolve(process.cwd(), `src/lib/tasks/${file}.tsx`), "utf8")
        assert.ok(source.includes(`lang={materialLangTagFor("${taskName}", materialLocale)}`), file)
        assert.equal(materialLangTagFor(taskName, "zh-CN"), "zh-CN", taskName)
    }
    // January 2027: hearts_and_flowers follows the page; the tag takes the letter-spacing off a joined word (globals.css)
    assert.ok(fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/hearts_and_flowers.tsx"), "utf8").includes('<div lang={materialLangTagFor("hearts_and_flowers", locale)} className={`absolute'))
    for (const locale of ["ar", "fa", "he", "hu"]) assert.equal(materialLangTagFor("hearts_and_flowers", locale), locale)
    assert.equal(materialLangTagFor("no_such_task", "fr"), undefined)
})
