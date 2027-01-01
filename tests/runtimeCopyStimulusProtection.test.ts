import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { AFP_MATERIAL_SPEC, afpMaterialOf, allMaterialWords } from "../src/lib/tasks/affectivePrimingMaterials"
import { ALLAIS_MATERIAL_SPEC, ALLAIS_MATERIALS } from "../src/lib/tasks/allaisChoicesMaterials"
import { ANCHORING_FACTS, ANCHORING_ITEM_IDS, ANCHORING_MATERIAL_SPEC, comparisonSentence, getAnchoringMaterial } from "../src/lib/tasks/anchoringMaterials"
import { allAazStimulusStrings } from "../src/lib/tasks/approachAvoidanceZoomMaterials"
import { CB_MATERIAL_SPEC, CB_MATERIALS, type CbMaterial } from "../src/lib/tasks/countingBouncesMaterials"
import { allLures, allStudyWords, DRM_MATERIAL_SPEC } from "../src/lib/tasks/drmMaterials"
import { EOR_GROUPS, EOR_MATERIAL_SPEC, getEorMaterial } from "../src/lib/tasks/easeOfRetrievalMaterials"
import { EAB_MATERIALS, eabAllWords } from "../src/lib/tasks/emotionalAttentionalBlinkMaterials"
import { edpStimulusWords } from "../src/lib/tasks/emotionalDotProbeMaterials"
import { allEsStimulusStrings, ES_MATERIALS } from "../src/lib/tasks/emotionalStroopMaterials"
import { EWM_MATERIALS, ewmAllWords } from "../src/lib/tasks/emotionalWordMemoryMaterials"
import { ENDOWMENT_MATERIAL_SPEC, getEndowmentMaterial } from "../src/lib/tasks/endowmentHypotheticalMaterials"
import { allEcStimulusStrings, EC_MATERIAL_SPEC, ecMaterialOfLanguage } from "../src/lib/tasks/evaluativeConditioningMaterials"
import { estimateQuestion, FC_ITEM_IDS, FC_MATERIAL_SPEC, getFalseConsensusMaterial } from "../src/lib/tasks/falseConsensusMaterials"
import { FSJ_MATERIAL_SPEC } from "../src/lib/tasks/fontSizeJolMaterials"
import { FRAMING_MATERIAL_SPEC, getFramingMaterial } from "../src/lib/tasks/framingMaterials"
import { allIatMaterialStrings, IAT_MATERIAL_SPEC, iatMaterialOf } from "../src/lib/tasks/iatMaterials"
import { getMlsMaterial, MLS_MATERIAL_SPEC, mlsStimulusTexts } from "../src/lib/tasks/mouselabSearchMaterials"
import { PAI_MATERIAL_SPEC, PAI_MATERIALS, paiAllPairTexts, paiAllWords } from "../src/lib/tasks/pairedAssociateInterferenceMaterials"
import { getRpcMaterial, RPC_LOTTERIES, RPC_MATERIAL_SPEC } from "../src/lib/tasks/repeatedPairChoicesMaterials"
import { BASE_RATES, baseRateText, getRepresentativenessMaterial, REPRESENTATIVENESS_MATERIAL_SPEC, type BaseRateGroup } from "../src/lib/tasks/representativenessMaterials"
import { RIF_MATERIAL_SPEC, RIF_MATERIALS, rifItems, rifStem, rifStimulusTexts } from "../src/lib/tasks/retrievalInducedForgettingMaterials"
import { getRlMaterial, RL_MATERIAL_SPEC, rlCardTexts } from "../src/lib/tasks/riskyLotteriesMaterials"
import { allScmStimulusStrings, SCM_MATERIAL_SPEC, scmMaterialOfLanguage } from "../src/lib/tasks/schemaSceneMaterials"
import { SEMANTIC_PRIMING_MATERIAL_SPEC, SPM_MATERIALS } from "../src/lib/tasks/semanticPrimingMaterials"
import { TI_NAMES, TI_PRACTICE, TI_PRACTICE_JA } from "../src/lib/tasks/transitiveInferenceMaterials"
import { TE_LANGUAGES, TE_MATERIAL, TE_MATERIALS } from "../src/lib/tasks/truthEffectMaterials"
import { VCL_MATERIALS, vclMaterialStrings } from "../src/lib/tasks/valenceContingencyMaterials"
import { getWasonMaterial, WASON_MATERIAL_SPEC, wasonStimulusTexts } from "../src/lib/tasks/wasonSelectionMaterials"
import { ALL_RUNTIME_COPY, provideAllRuntimeCopy } from "../src/lib/tasks/runtimeCopy/all"
import { MATERIAL_ONLY_KEYS } from "../src/lib/tasks/runtimeCopy/coverage"
import { applyRuntimeReplacements, lookupRuntimeReplacementTable, type LocaleRuntimeCopy, type RuntimeSection, type RuntimeSectionCopy } from "../src/lib/tasks/runtimeCopy/index"
import { indexedMaterialLanguage, materialLanguagesOf, variantOf } from "../src/lib/tasks/material/resolve"
import { NO_LINGUISTIC_CONTENT, type MaterialVariant, type TaskMaterialSpec } from "../src/lib/tasks/material/types"
import { CB_COLOURS, taskDefinitions } from "../src/lib/tasks/taskMetadata"

// v0.22.0 (Batch 7, B1): the stimulus protection of the per-task tests (they
// stay as they are; most of them check German only), generalised to EVERY
// locale dictionary (the test-only entry all.ts) and the material of EVERY task
// that has a src/lib/tasks/*Materials.ts module (both language variants where a
// task has two): a task's own tables, merged with the shared table, leave its
// stimuli unchanged in every locale that shows them (also in the per-string
// review mode), no exact key of the shared table or of the task's own block
// equals one of them, and no substring key of either occurs inside one.
//
// X2 (registry-based, real stimuli only): which material a locale shows comes
// from the material registry (the generated index: the task's variants, else
// the spec's fallback, the chain the app uses), so a locale with a variant of
// its own (a further language's *Materials.ts variant) is checked against that
// variant and every other locale against the fallback material. A variant's
// stimuli are protected as soon as it is in the spec: the per-language lists
// below run over every material language of the task. What counts as a
// stimulus (scripts/i18n/README.md): the items a task presents as material to
// be judged, remembered, compared or answered (word lists, sentences,
// scenarios, names, the questions of a measurement with their answer
// options); not the UI labels a material module also carries (buttons,
// headings, hints, table captions and headers, round labels, explanations in
// the result view), which the shared table may translate.

const SECTIONS: RuntimeSection[] = ["instructions", "runner", "summary"]
const LETTER = new RegExp("\\p{L}", "u")

// every string with a letter inside a material value (functions skipped)
function strings(value: unknown, seen = new Set<unknown>()): string[] {
    if (typeof value === "string") return LETTER.test(value) ? [value] : []
    if (!value || typeof value !== "object" || seen.has(value)) return []
    seen.add(value)
    return (Array.isArray(value) ? value : Object.values(value as Record<string, unknown>)).flatMap((item) => strings(item, seen))
}

// every: shown in every locale; byLanguage: per material language, shown in
// the locales the material registry gives that variant (see shownIn)
interface Stimuli {
    every?: string[]
    byLanguage?: Record<string, string[]>
}

// The stimuli of each material language of a task, from the generated index
// (MATERIAL_INDEX): a new variant in the spec is protected without an edit
// here. `language` is typed as the two variants the modules type today; at
// run time it is every language of the task's spec.
function perLanguage(taskName: string, pick: (language: "de" | "en") => string[]): Stimuli {
    const languages = materialLanguagesOf(taskName).filter((language) => language !== NO_LINGUISTIC_CONTENT)
    return { byLanguage: Object.fromEntries(languages.map((language) => [language, pick(language as "de" | "en")])) }
}

// counting_bounces: the shapes are drawn; of the texts its material carries
// per language, the count instruction, the announcement of round 4 and the
// questions with their answer options are the measurement's items. Buttons,
// headings, hints, the status line and the result view (table caption and
// headers such as "Correct", round labels, explanations) are UI labels.
function cbStimulusTexts(material: CbMaterial): string[] {
    return [...new Set([
        ...CB_COLOURS.flatMap((colour) => [material.start.task(colour), material.count.question(colour)]),
        material.announce,
        material.report3.question, ...Object.values(material.report3.options),
        material.shape3.question, material.seen4.question, material.seen4.nothing,
        material.familiarity.question, ...Object.values(material.familiarity.options),
        ...Object.values(material.shapeNames)
    ])]
}

const STIMULI: Record<string, Stimuli> = {
    affective_priming: perLanguage("affective_priming", (language) => allMaterialWords(afpMaterialOf(language))),
    allais_choices: perLanguage("allais_choices", (language) => Object.values(ALLAIS_MATERIALS[language].offers).flat()),
    anchoring: perLanguage("anchoring", (language) => {
        const material = getAnchoringMaterial(language)
        return [
            ...strings(material.items),
            ...ANCHORING_ITEM_IDS.flatMap((id) => Object.values(ANCHORING_FACTS[id].anchors).map((anchor) => comparisonSentence(material.items[id], anchor, language)))
        ]
    }),
    approach_avoidance_zoom: { every: allAazStimulusStrings() },
    counting_bounces: perLanguage("counting_bounces", (language) => cbStimulusTexts(CB_MATERIALS[language])),
    // German, French, Spanish, Italian and Brazilian lists (v0.23): each locale is checked against the lists it shows
    drm_false_recognition: perLanguage("drm_false_recognition", (language) => {
        const material = variantOf(DRM_MATERIAL_SPEC, language).material
        return [...allStudyWords(material), ...allLures(material), ...material.practice.study, ...material.practice.test.map((item) => item.word)]
    }),
    ease_of_retrieval: perLanguage("ease_of_retrieval", (language) => {
        const material = getEorMaterial(language)
        return [...EOR_GROUPS.map((group) => material.recallInstruction(group)), ...strings(material.self), ...strings(material.ease)]
    }),
    emotional_attentional_blink: { every: Object.values(EAB_MATERIALS).flatMap((material) => eabAllWords(material)) },
    emotional_dot_probe: { every: edpStimulusWords() },
    emotional_stroop: { every: Object.values(ES_MATERIALS).flatMap((material) => allEsStimulusStrings(material)) },
    emotional_word_memory: { every: Object.values(EWM_MATERIALS).flatMap((material) => ewmAllWords(material)) },
    endowment_hypothetical: perLanguage("endowment_hypothetical", (language) => {
        const material = getEndowmentMaterial(language)
        return [...material.intro, material.object, ...strings(material.roles)]
    }),
    // the names, the practice name and the words of every material language (v0.23: de, fr, es, it, pt; batch 11: en)
    evaluative_conditioning: perLanguage("evaluative_conditioning", (language) => allEcStimulusStrings(ecMaterialOfLanguage(language))),
    false_consensus: perLanguage("false_consensus", (language) => {
        const material = getFalseConsensusMaterial(language)
        return [...strings(material.items), ...FC_ITEM_IDS.map((id) => estimateQuestion(material, id))]
    }),
    font_size_jol: perLanguage("font_size_jol", (language) => {
        const material = variantOf(FSJ_MATERIAL_SPEC, language).material
        return [...material.words, ...material.practice.map((item) => item.word), material.previewWord]
    }),
    framing: perLanguage("framing", (language) => strings(getFramingMaterial(language))),
    // the words, the category labels and the combined labels of each material language
    iat_flowers_insects: perLanguage("iat_flowers_insects", (language) => allIatMaterialStrings(iatMaterialOf(language))),
    // the details, values, places and questions (its interface texts are runtime-copy keys since v0.23)
    mouselab_search: perLanguage("mouselab_search", (language) => mlsStimulusTexts(getMlsMaterial(language))),
    paired_associate_interference: perLanguage("paired_associate_interference", (language) => [...paiAllWords(PAI_MATERIALS[language]), ...paiAllPairTexts(PAI_MATERIALS[language])]),
    repeated_pair_choices: perLanguage("repeated_pair_choices", (language) => {
        const material = getRpcMaterial(language)
        return [material.question, ...RPC_LOTTERIES.flatMap((lottery) => [...strings(material.card(lottery)), material.legend(lottery)])]
    }),
    representativeness: perLanguage("representativeness", (language) => {
        const material = getRepresentativenessMaterial(language)
        return [
            ...strings(material.conjunction),
            ...strings(material.baseRate),
            ...Object.values(material.baseRate).flatMap((item) => (Object.keys(BASE_RATES) as BaseRateGroup[]).map((group) => baseRateText(item, group)))
        ]
    }),
    retrieval_induced_forgetting: perLanguage("retrieval_induced_forgetting", (language) => {
        const material = RIF_MATERIALS[language]
        // as tests/retrievalInducedForgetting.test.ts: the words, categories,
        // stems, the combined cues and every word of the panel
        return [
            ...rifStimulusTexts(material),
            ...rifItems(material).flatMap((item) => [`${item.category.label} ${rifStem(item.word, 2)}`, `${item.category.label} ${rifStem(item.word, 1)}`]),
            ...Object.values(material.variants).flat()
        ]
    }),
    risky_lotteries: perLanguage("risky_lotteries", (language) => rlCardTexts(getRlMaterial(language))),
    // the object and size-example names of every material language (v0.23: de, fr, es, it, pt; batch 11: en, the former drafts)
    schema_scene_memory: perLanguage("schema_scene_memory", (language) => allScmStimulusStrings(scmMaterialOfLanguage(language))),
    semantic_priming: perLanguage("semantic_priming", (language) => strings(SPM_MATERIALS[language])),
    transitive_inference: { every: [...TI_NAMES, ...Object.values(TI_PRACTICE), ...Object.values(TI_PRACTICE_JA)] },
    // every set (de, since v0.23 fr, es, it, pt, since batch 11 en) in every locale: a result page shows the run's own set
    truth_effect: { every: [...TE_LANGUAGES.flatMap((language) => [...TE_MATERIALS[language].statements.flatMap((statement) => [statement.text, statement.fact]), TE_MATERIALS[language].practiceSentence]), ...TE_MATERIAL.sources.map((source) => source.title)] },
    valence_contingency: { every: Object.values(VCL_MATERIALS).flatMap((material) => vclMaterialStrings(material)) },
    wason_selection: perLanguage("wason_selection", (language) => wasonStimulusTexts(getWasonMaterial(language)))
}

// material modules without text stimuli (pictures, drawn shapes, colours,
// amounts), which the runtime copy cannot reach
const NO_TEXT_STIMULI: Record<string, string> = {
    affect_misattribution: "photos and drawn symbols",
    classical_expectancy: "drawn shapes",
    color_report: "colours",
    discrimination_generalization: "drawn circles",
    four_deck_learning: "card decks and amounts",
    mere_exposure: "drawn shapes",
    oddball: "drawn shapes",
    operant_fixed_schedules: "drawn symbols",
    psychological_refractory_period: "drawn arrows and frames",
    response_priming: "drawn chevrons and masks",
    weather_prediction: "drawn cards"
}

// every src/lib/tasks/*Materials.ts module and the task it belongs to
const MATERIAL_MODULES: Record<string, string> = {
    affectMisattributionMaterials: "affect_misattribution",
    affectivePrimingMaterials: "affective_priming",
    allaisChoicesMaterials: "allais_choices",
    anchoringMaterials: "anchoring",
    approachAvoidanceZoomMaterials: "approach_avoidance_zoom",
    classicalExpectancyMaterials: "classical_expectancy",
    colorReportMaterials: "color_report",
    countingBouncesMaterials: "counting_bounces",
    discriminationGeneralizationMaterials: "discrimination_generalization",
    drmMaterials: "drm_false_recognition",
    easeOfRetrievalMaterials: "ease_of_retrieval",
    emotionalAttentionalBlinkMaterials: "emotional_attentional_blink",
    emotionalDotProbeMaterials: "emotional_dot_probe",
    emotionalStroopMaterials: "emotional_stroop",
    emotionalWordMemoryMaterials: "emotional_word_memory",
    endowmentHypotheticalMaterials: "endowment_hypothetical",
    evaluativeConditioningMaterials: "evaluative_conditioning",
    falseConsensusMaterials: "false_consensus",
    fontSizeJolMaterials: "font_size_jol",
    fourDeckLearningMaterials: "four_deck_learning",
    framingMaterials: "framing",
    iatMaterials: "iat_flowers_insects",
    mereExposureMaterials: "mere_exposure",
    mouselabSearchMaterials: "mouselab_search",
    oddballMaterials: "oddball",
    operantFixedSchedulesMaterials: "operant_fixed_schedules",
    pairedAssociateInterferenceMaterials: "paired_associate_interference",
    psychologicalRefractoryPeriodMaterials: "psychological_refractory_period",
    repeatedPairChoicesMaterials: "repeated_pair_choices",
    representativenessMaterials: "representativeness",
    responsePrimingMaterials: "response_priming",
    retrievalInducedForgettingMaterials: "retrieval_induced_forgetting",
    riskyLotteriesMaterials: "risky_lotteries",
    schemaSceneMaterials: "schema_scene_memory",
    semanticPrimingMaterials: "semantic_priming",
    transitiveInferenceMaterials: "transitive_inference",
    truthEffectMaterials: "truth_effect",
    valenceContingencyMaterials: "valence_contingency",
    wasonSelectionMaterials: "wason_selection",
    weatherPredictionMaterials: "weather_prediction"
}

// the material language a locale shows for a task (the registry's chain:
// the exact variant, its base language, else the spec's fallback)
function shownLanguage(locale: string, taskName: string): string {
    const resolved = indexedMaterialLanguage(taskName, locale)
    assert.ok(resolved, `${taskName}: no material index entry`)
    return resolved.materialLanguage
}

// the stimuli a locale shows for a task
function shownIn(locale: string, taskName: string, stimuli: Stimuli): string[] {
    const variant = stimuli.byLanguage?.[shownLanguage(locale, taskName)]
    return [...new Set([...(stimuli.every ?? []), ...(variant ?? [])])]
}

test("every material module is accounted for: listed with its stimuli, or named as one without text stimuli", () => {
    const modules = fs.readdirSync(path.resolve(process.cwd(), "src", "lib", "tasks"))
        .filter((file) => file.endsWith("Materials.ts"))
        .map((file) => file.slice(0, -3))
        .sort()
    assert.deepEqual(modules, Object.keys(MATERIAL_MODULES).sort(), "a new *Materials.ts module needs an entry here (and its stimuli above)")
    for (const [module, taskName] of Object.entries(MATERIAL_MODULES)) {
        assert.ok(Object.prototype.hasOwnProperty.call(taskDefinitions, taskName), `${module}: ${taskName}`)
        const listed = Object.prototype.hasOwnProperty.call(STIMULI, taskName)
        const exempt = Object.prototype.hasOwnProperty.call(NO_TEXT_STIMULI, taskName)
        assert.ok(listed !== exempt, `${taskName}: listed with stimuli or named without, exactly one`)
    }
    for (const taskName of [...Object.keys(STIMULI), ...Object.keys(NO_TEXT_STIMULI)]) {
        assert.ok(Object.values(MATERIAL_MODULES).includes(taskName), `${taskName} has a material module`)
    }
})

test("every stimulus list is there and not empty, for every material language of the task", () => {
    for (const [taskName, stimuli] of Object.entries(STIMULI)) {
        assert.ok(stimuli.every !== undefined || stimuli.byLanguage !== undefined, `${taskName}: every, or per language`)
        if (stimuli.every) assert.ok(stimuli.every.length > 0, `${taskName}/every`)
        if (stimuli.byLanguage) {
            for (const language of materialLanguagesOf(taskName).filter((code) => code !== NO_LINGUISTIC_CONTENT)) {
                assert.ok((stimuli.byLanguage[language] ?? []).length > 0, `${taskName}/${language}`)
            }
        }
    }
    assert.ok(Object.keys(ALL_RUNTIME_COPY).includes("de"))
})

// the keys of a locale's shared table and of a task's own block that equal
// or (substring keys) occur in one of the task's stimuli
function keyViolations(locale: string, copy: LocaleRuntimeCopy): string[] {
    const found: string[] = []
    for (const [taskName, stimuli] of Object.entries(STIMULI)) {
        const words = shownIn(locale, taskName, stimuli)
        const exactWords = new Set(words.flatMap((word) => [word, word.trim()]))
        for (const section of SECTIONS) {
            const blocks: Array<[string, RuntimeSectionCopy | undefined]> = [
                ["_shared", copy.shared[section]],
                [taskName, copy.tasks[taskName]?.[section]]
            ]
            for (const [block, table] of blocks) {
                for (const key of Object.keys(table?.exact ?? {})) {
                    if (exactWords.has(key) || exactWords.has(key.trim())) found.push(`${locale}/${block}/${section}: the key ${JSON.stringify(key)} is a stimulus of ${taskName}`)
                }
                for (const key of Object.keys(table?.substring ?? {})) {
                    const hit = words.find((word) => word.includes(key))
                    if (hit !== undefined) found.push(`${locale}/${block}/${section}: the substring key ${JSON.stringify(key)} occurs in the ${taskName} stimulus ${JSON.stringify(hit)}`)
                }
            }
        }
    }
    return found
}

test("no key of a locale's shared table or of a task's own block equals one of the task's stimuli, no substring key occurs inside one", () => {
    for (const [locale, copy] of Object.entries(ALL_RUNTIME_COPY)) assert.deepEqual(keyViolations(locale, copy), [], locale)
})

test("the keys a German block holds for its material and that are English stimuli are exactly the ones the completeness rule leaves out for other locales", () => {
    // the German material reads its German from the block (runtimeCopy/german.ts), so the block has keys that
    // equal stimuli of the English material; a locale that shows the English material must not translate them
    const found: Record<string, string[]> = {}
    const german = ALL_RUNTIME_COPY.de
    for (const [taskName, stimuli] of Object.entries(STIMULI)) {
        const english = new Set((stimuli.byLanguage?.en ?? []).flatMap((word) => [word, word.trim()]))
        if (english.size === 0) continue
        const keys = new Set<string>()
        for (const section of SECTIONS) {
            for (const key of Object.keys(german.tasks[taskName]?.[section]?.exact ?? {})) {
                if (english.has(key) || english.has(key.trim())) keys.add(key)
            }
        }
        if (keys.size > 0) found[taskName] = [...keys].sort()
    }
    const listed = Object.fromEntries(Object.entries(MATERIAL_ONLY_KEYS).map(([taskName, keys]) => [taskName, [...keys].sort()]))
    assert.deepEqual(found, listed)
})

test("the guard reaches the newly covered tasks and the English variants: a further locale's shared substring key inside a word, an exact key equal to a prime", () => {
    const rifWord = rifStimulusTexts(RIF_MATERIALS.en).find((text) => /^[A-Za-z]{5,}$/.test(text)) as string
    const prime = SPM_MATERIALS.en.related[0].prime
    const copy: LocaleRuntimeCopy = {
        shared: { instructions: {}, runner: { substring: { [rifWord.slice(1, 4)]: "zz" } }, summary: {} },
        tasks: { semantic_priming: { runner: { exact: { [prime]: "zz" } } } }
    }
    const found = keyViolations("zz", copy)
    assert.ok(found.some((line) => line.startsWith("zz/_shared/runner") && line.includes("retrieval_induced_forgetting")), found.join("\n"))
    assert.ok(found.some((line) => line.startsWith("zz/semantic_priming/runner") && line.includes(JSON.stringify(prime))), found.join("\n"))
})

test("the shown material follows the registry: a key equal to an English stimulus fails in every locale without a variant of its own, not where the locale has its own variant", () => {
    const prime = SPM_MATERIALS.en.related[0].prime
    const copy: LocaleRuntimeCopy = { shared: { instructions: {}, runner: { exact: { [prime]: "zz" } }, summary: {} }, tasks: {} }
    let checked = 0
    for (const locale of ["zz", "it", "fr", "es", "pt-BR"]) {
        // a locale whose language has a semantic_priming variant is checked against that variant instead
        if (materialLanguagesOf("semantic_priming").includes(locale.split("-")[0])) continue
        assert.equal(shownLanguage(locale, "semantic_priming"), "en", locale)
        assert.ok(keyViolations(locale, copy).some((line) => line.includes("semantic_priming") && line.includes(JSON.stringify(prime))), locale)
        checked += 1
    }
    assert.ok(checked >= 1)
    // German pages show the German variant: the English prime is not on them
    assert.equal(shownLanguage("de", "semantic_priming"), "de")
    assert.equal(keyViolations("de", copy).some((line) => line.includes("semantic_priming")), false)
    // German-only material is German in every locale
    assert.equal(shownLanguage("zz", "truth_effect"), "de")
    assert.equal(shownLanguage("de-AT", "allais_choices"), "de")
})

// batch 11: the English material of the seven German-fallback tasks. An English page shows it, and a page in
// any other locale can show it too: a German lecturer's dashboard lists the items of an English-material run
// (theme words, words, object names, statements) and a result page names the run's own material. So every
// locale's shared table and the task's own block are checked against it, not only the locale that resolves to it.
const ENGLISH_MATERIAL_OF_THE_SEVEN: Record<string, string[]> = {
    affective_priming: allMaterialWords(afpMaterialOf("en")),
    drm_false_recognition: (() => {
        const material = variantOf(DRM_MATERIAL_SPEC, "en").material
        return [...allStudyWords(material), ...allLures(material), ...material.practice.study, ...material.practice.test.map((item) => item.word)]
    })(),
    evaluative_conditioning: allEcStimulusStrings(ecMaterialOfLanguage("en")),
    font_size_jol: (() => {
        const material = variantOf(FSJ_MATERIAL_SPEC, "en").material
        return [...material.words, ...material.practice.map((item) => item.word), material.previewWord]
    })(),
    iat_flowers_insects: allIatMaterialStrings(iatMaterialOf("en")),
    schema_scene_memory: allScmStimulusStrings(scmMaterialOfLanguage("en")),
    truth_effect: [...TE_MATERIALS.en.statements.flatMap((statement) => [statement.text, statement.fact]), TE_MATERIALS.en.practiceSentence]
}

test("batch 11: the English material of the seven German-fallback tasks is untouched by the runtime copy of every locale (no exact key equals it, no substring key sits inside it, both policies)", () => {
    provideAllRuntimeCopy()
    for (const [taskName, words] of Object.entries(ENGLISH_MATERIAL_OF_THE_SEVEN)) {
        // the lists are the English variants (not the German fallback)
        assert.ok(materialLanguagesOf(taskName).includes("en"), taskName)
        assert.ok(words.length > 0, taskName)
        if (taskName !== "truth_effect") assert.deepEqual(STIMULI[taskName].byLanguage?.en, words, taskName)
    }
    const found: string[] = []
    for (const [locale, copy] of Object.entries(ALL_RUNTIME_COPY)) {
        for (const [taskName, words] of Object.entries(ENGLISH_MATERIAL_OF_THE_SEVEN)) {
            const exactWords = new Set(words.flatMap((word) => [word, word.trim()]))
            for (const section of SECTIONS) {
                for (const [block, table] of [["_shared", copy.shared[section]], [taskName, copy.tasks[taskName]?.[section]]] as Array<[string, RuntimeSectionCopy | undefined]>) {
                    for (const key of Object.keys(table?.exact ?? {})) {
                        if (exactWords.has(key) || exactWords.has(key.trim())) found.push(`${locale}/${block}/${section}: the key ${JSON.stringify(key)} is an English stimulus of ${taskName}`)
                    }
                    for (const key of Object.keys(table?.substring ?? {})) {
                        const hit = words.find((word) => word.includes(key))
                        if (hit !== undefined) found.push(`${locale}/${block}/${section}: the substring key ${JSON.stringify(key)} occurs in the English ${taskName} stimulus ${JSON.stringify(hit)}`)
                    }
                }
                for (const partial of [false, true]) {
                    const table = lookupRuntimeReplacementTable(locale, taskName, section, { partial })
                    for (const word of words) {
                        if (applyRuntimeReplacements(word, table) !== word) found.push(`${locale}/${taskName}/${section}${partial ? " (partial)" : ""}: ${JSON.stringify(word)} changes`)
                    }
                }
            }
        }
    }
    assert.deepEqual(found, [])
    assert.ok(Object.keys(ALL_RUNTIME_COPY).includes("de") && Object.keys(ALL_RUNTIME_COPY).includes("pt-BR"))
})

// v0.25 (decision 5, the session fixes the material language): a session can
// run any material language of its task on a page in any language, so every
// locale's runtime copy must leave the stimuli of EVERY material language
// unchanged, not only those of the language its own page resolves to. One
// known exception, pinned here: the German block holds the German of the
// English answer options and attribute names its German material is built
// from (MATERIAL_ONLY_KEYS: anchoring "Smaller"/"Larger", mouselab_search
// "Price"/"Travel"/"2.80"), so a German page of a session in English shows
// these few labels in German around the English material (an owner decision
// of the v0.25 round; every other word of every material stays as it is).
test("a session's material language: every locale's runtime copy leaves the stimuli of every material language of the task unchanged (both policies)", () => {
    provideAllRuntimeCopy()
    const found: string[] = []
    // the German labels of the listed keys, per task
    const germanLabels: Record<string, Set<string>> = {}
    for (const locale of Object.keys(ALL_RUNTIME_COPY)) {
        for (const [taskName, stimuli] of Object.entries(STIMULI)) {
            const words = [...new Set([...(stimuli.every ?? []), ...Object.values(stimuli.byLanguage ?? {}).flat()])]
            for (const section of SECTIONS) {
                for (const partial of [false, true]) {
                    const table = lookupRuntimeReplacementTable(locale, taskName, section, { partial })
                    for (const word of words) {
                        if (applyRuntimeReplacements(word, table) === word) continue
                        if (locale === "de" && (MATERIAL_ONLY_KEYS[taskName] ?? []).includes(word)) {
                            germanLabels[taskName] = (germanLabels[taskName] ?? new Set<string>()).add(word)
                            continue
                        }
                        found.push(`${locale}/${taskName}/${section}${partial ? " (partial)" : ""}: ${JSON.stringify(word)}`)
                    }
                }
            }
        }
    }
    assert.deepEqual([...new Set(found)], [])
    // the exception is exactly the listed keys, no more and no fewer
    const sorted = (record: Record<string, Iterable<string>>) => Object.fromEntries(Object.entries(record).map(([taskName, keys]) => [taskName, [...keys].sort()]))
    assert.deepEqual(sorted(germanLabels), sorted(MATERIAL_ONLY_KEYS))
})

test("only real stimuli are protected: a material's UI labels (the counting_bounces table header \"Correct\") may be translated, its questions and answer options may not", () => {
    const material = CB_MATERIALS.en
    assert.equal(material.result.tableHeader.correct, "Correct")
    const label: LocaleRuntimeCopy = { shared: { instructions: {}, runner: { exact: { Correct: "Corretto" } }, summary: { exact: { Correct: "Corretto" } } }, tasks: {} }
    assert.deepEqual(keyViolations("zz", label).filter((line) => line.includes("counting_bounces")), [])
    const item: LocaleRuntimeCopy = { shared: { instructions: {}, runner: { exact: { [material.report3.question]: "zz", [material.shapeNames.circle]: "zz" } }, summary: {} }, tasks: {} }
    const found = keyViolations("zz", item).filter((line) => line.includes("counting_bounces"))
    assert.equal(found.length, 2, found.join("\n"))
})

test("a task's own tables leave its stimuli unchanged, in every locale and both policies", () => {
    provideAllRuntimeCopy()
    for (const locale of Object.keys(ALL_RUNTIME_COPY)) {
        for (const [taskName, stimuli] of Object.entries(STIMULI)) {
            const words = shownIn(locale, taskName, stimuli)
            for (const section of SECTIONS) {
                for (const partial of [false, true]) {
                    const table = lookupRuntimeReplacementTable(locale, taskName, section, { partial })
                    for (const word of words) assert.equal(applyRuntimeReplacements(word, table), word, `${locale}/${taskName}/${section}: ${word}`)
                }
            }
        }
    }
})

// review finding (X2): the per-language lists come from material helpers, and
// a helper that hard-codes de/en (getFalseConsensusMaterial picked "de" or
// "en" by hand) would hand a further language's list the English items, so
// the guard would check /<code> against the wrong stimuli. The specs behind
// the per-language lists: each list for language L must come from L's own
// variant (it holds no string that only another variant has, and it is not
// the list of another variant).
const PER_LANGUAGE_SPECS: Record<string, TaskMaterialSpec<unknown>> = {
    affective_priming: AFP_MATERIAL_SPEC,
    allais_choices: ALLAIS_MATERIAL_SPEC,
    anchoring: ANCHORING_MATERIAL_SPEC,
    counting_bounces: CB_MATERIAL_SPEC,
    drm_false_recognition: DRM_MATERIAL_SPEC,
    ease_of_retrieval: EOR_MATERIAL_SPEC,
    endowment_hypothetical: ENDOWMENT_MATERIAL_SPEC,
    evaluative_conditioning: EC_MATERIAL_SPEC,
    false_consensus: FC_MATERIAL_SPEC,
    font_size_jol: FSJ_MATERIAL_SPEC,
    framing: FRAMING_MATERIAL_SPEC,
    iat_flowers_insects: IAT_MATERIAL_SPEC,
    mouselab_search: MLS_MATERIAL_SPEC,
    paired_associate_interference: PAI_MATERIAL_SPEC,
    repeated_pair_choices: RPC_MATERIAL_SPEC,
    representativeness: REPRESENTATIVENESS_MATERIAL_SPEC,
    retrieval_induced_forgetting: RIF_MATERIAL_SPEC,
    risky_lotteries: RL_MATERIAL_SPEC,
    schema_scene_memory: SCM_MATERIAL_SPEC,
    semantic_priming: SEMANTIC_PRIMING_MATERIAL_SPEC,
    wason_selection: WASON_MATERIAL_SPEC
}

test("every per-language stimulus list for a language comes from that language's own variant of the spec", () => {
    const perLanguageTasks = Object.entries(STIMULI).filter(([, stimuli]) => stimuli.byLanguage).map(([taskName]) => taskName)
    assert.deepEqual(perLanguageTasks.sort(), Object.keys(PER_LANGUAGE_SPECS).sort(), "a per-language list needs its spec here")
    for (const [taskName, spec] of Object.entries(PER_LANGUAGE_SPECS)) {
        const languages = spec.variants.map((variant) => variant.language)
        assert.deepEqual(materialLanguagesOf(taskName), languages, `${taskName}: the index follows the spec`)
        const own = new Map(languages.map((language) => [language, new Set(strings(variantOf(spec, language).material))]))
        for (const language of languages) {
            const list = STIMULI[taskName].byLanguage?.[language] ?? []
            const mine = own.get(language) as Set<string>
            // a list derived by the material's functions alone (risky_lotteries' cards) shares no raw string; it must still differ from the other variants' lists
            for (const other of languages) {
                if (other === language || variantOf(spec, other).material === variantOf(spec, language).material) continue
                assert.notDeepEqual([...new Set(list)].sort(), [...new Set(STIMULI[taskName].byLanguage?.[other] ?? [])].sort(), `${taskName}/${language}: the same list as ${other}`)
            }
            const foreign = list.filter((text) => !mine.has(text) && languages.some((other) => other !== language && (own.get(other) as Set<string>).has(text)))
            assert.deepEqual(foreign, [], `${taskName}/${language}: strings of another variant in the list`)
        }
    }
})

test("the false-consensus material helper finds a further language's variant through the spec (no de/en by hand)", () => {
    const variants = FC_MATERIAL_SPEC.variants as MaterialVariant<unknown>[]
    const probe = { ...getFalseConsensusMaterial("en") }
    variants.push({ language: "zz", version: "false-consensus-zz-1", material: probe })
    try {
        assert.equal(getFalseConsensusMaterial("zz"), probe)
        assert.equal(getFalseConsensusMaterial("de"), variantOf(FC_MATERIAL_SPEC, "de").material)
        // a stored language without a variant still gets the fallback
        assert.equal(getFalseConsensusMaterial("fr"), variantOf(FC_MATERIAL_SPEC, "en").material)
    } finally {
        variants.pop()
    }
    // no material module picks a language by comparing with "de" or "en" by hand
    const dir = path.resolve(process.cwd(), "src", "lib", "tasks")
    for (const file of fs.readdirSync(dir).filter((name) => name.endsWith("Materials.ts"))) {
        const text = fs.readFileSync(path.join(dir, file), "utf8")
        assert.doesNotMatch(text, /[!=]==\s*["'](?:de|en)["']|["'](?:de|en)["']\s*[!=]==/, file)
    }
})
