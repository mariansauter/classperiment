import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { createTranslator } from "next-intl"

import { buildSubgroupSetsClassResultsSnapshot, formatClassGroupDifference, formatClassGroupNumber } from "../src/lib/classResults"
import { formatFixedNumber, formatHistogramValue } from "../src/lib/histogram"
import { computeFalseConsensusSummary, type FalseConsensusItemRecord, type FalseConsensusRecord } from "../src/lib/tasks/falseConsensusLogic"
import { FC_MATERIAL_VERSIONS, type FcItemId, type FcOption } from "../src/lib/tasks/falseConsensusMaterials"
import { formatEndowmentEuros, getEndowmentMaterial } from "../src/lib/tasks/endowmentHypotheticalMaterials"
import { buildInstructorPresenterData, formatPresenterNumber, groupDirectionKey, presenterRoundsToZero, type InstructorPresenterSnapshot, type PresenterValueSpec } from "../src/lib/tasks/instructorPresenter"
import { countValue, msValue, numberValue, percentValue } from "../src/lib/tasks/presenterKit"
import { repeatMarkerKey } from "../src/lib/tasks/repeatMarker"
import { applyRuntimeReplacements, getRuntimeReplacementTable, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { materialLanguagesOf } from "../src/lib/tasks/material/resolve"

// v0.22.0 (Batch 7, B2): the material languages come from the material
// registry (de, en today), so a new language is checked here automatically
const MATERIAL_LANGUAGES = materialLanguagesOf("endowment_hypothetical") as readonly ("de" | "en")[]

// v0.17.11 (lane F3, the owner's decisions of 2026-10-21 after the Batch 3
// regression): numbers, texts and the privacy page. The class card of
// entry 21 with one decimal; no sign on a value that rounds to zero; the
// plural of "participants"; German digit grouping in the methods rows;
// no-break spaces between a number and its unit in the eleven Batch 3
// tasks' student strings; four text fixes; the repeat marker on the
// privacy page.

type Messages = Record<string, unknown>
const read = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), `messages/${locale}.json`), "utf8").replace(/^\uFEFF/, ""))
const en = read("en")
const de = read("de")
function lookup(messages: Messages, key: string): string {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    if (typeof value !== "string") throw new Error(`missing message ${key}`)
    return value
}
const source = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8")
const NB = "\u00a0"
// a breakable space between a number and %, €, s or ms
const BREAKABLE_UNIT = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u

const BATCH3_TASKS = ["false_consensus", "allais_choices", "repeated_pair_choices", "mere_exposure", "ease_of_retrieval", "visual_masking", "line_bisection", "weather_prediction", "evaluative_conditioning", "schema_scene_memory", "endowment_hypothetical"]

// --- 1. the class card of false consensus: means and Δ with one decimal ---------------------

function fcItem(itemId: FcItemId, position: number, choice: FcOption, estimate: number): FalseConsensusItemRecord {
    return { kind: "item", item: itemId, position, side: "AB", choice, estimate, choiceMs: 4000, estimateMs: 6000, hiddenEvents: 0, language: "en", materialVersion: FC_MATERIAL_VERSIONS.en, timestampIso: "2026-10-21T10:00:00.000Z" }
}
function fcPerson(choice: FcOption, estimate: number): Record<string, unknown> {
    const records: FalseConsensusRecord[] = (["P1", "P2", "P3", "P4"] as FcItemId[]).map((item, index) => fcItem(item, index + 1, choice, estimate))
    records.push({ kind: "end", itemOrder: "P1P2P3P4", sides: { P1: "AB", P2: "AB", P3: "AB", P4: "AB" }, repeat: false, resumeCount: 0, language: "en", materialVersion: FC_MATERIAL_VERSIONS.en, timestampIso: "2026-10-21T10:01:00.000Z" })
    return computeFalseConsensusSummary(records) as unknown as Record<string, unknown>
}

test("21's class card: the group means and Δ with one decimal, as on the dashboard (68.5 % / 44.6 % / Δ +23.9 points)", () => {
    // A-choosers 60, 61, 62, 63, 66 (mean 62.4); B-choosers 30 to 34 (mean 32): Δ 30.4
    const people = [...[60, 61, 62, 63, 66].map((estimate) => fcPerson("A", estimate)), ...[30, 31, 32, 33, 34].map((estimate) => fcPerson("B", estimate))]
    const presenter = buildInstructorPresenterData("false_consensus", people) as InstructorPresenterSnapshot
    const card = buildSubgroupSetsClassResultsSnapshot(presenter.subgroupSets!, people.length)
    for (const outcome of card.groups!.outcomes) {
        assert.equal(outcome.format, "percent")
        assert.equal(outcome.decimals, 1, outcome.id)
    }
    const p1 = card.groups!.outcomes[0]
    assert.equal(formatClassGroupNumber(p1.values.A.value!, p1, "en"), "62.4")
    assert.equal(formatClassGroupNumber(p1.values.B.value!, p1, "en"), "32.0")
    assert.equal(formatClassGroupDifference(p1.difference!.value!, p1, "en"), "+30.4")
    assert.equal(formatClassGroupNumber(p1.values.A.value!, p1, "de"), "62,4")
    assert.equal(formatClassGroupDifference(p1.difference!.value!, p1, "de"), "+30,4")
    // the regression's class (68.46 % / 44.58 %, Δ 23.88): the shown numbers now add up
    const fc = { format: "percent" as const, decimals: 1 }
    assert.deepEqual([formatClassGroupNumber(68.4615, fc, "en"), formatClassGroupNumber(44.58, fc, "en"), formatClassGroupDifference(23.88, fc, "en")], ["68.5", "44.6", "+23.9"])
    // the dashboard's own numbers of the same set: one decimal, the same values
    assert.equal(formatPresenterNumber(presenter.subgroupSets![0].levels[0].metric!.mean, presenter.subgroupSets![0].value), "62.4")
    assert.equal(formatPresenterNumber(presenter.subgroupSets![0].difference!.estimate!, presenter.subgroupSets![0].difference!.value), "+30.4")
})

test("other class cards keep their numbers: whole percentages, numbers with at most one decimal, euro cents", () => {
    // a percentage without own decimals (between-subjects groups): whole, as before
    assert.equal(formatClassGroupNumber(68.4615, { format: "percent" }, "en"), "68")
    assert.equal(formatClassGroupDifference(23.88, { format: "percent" }, "en"), "+24")
    // numbers: at most one decimal, or exactly the outcome's decimals (euro cents), grouped by the page's language
    assert.equal(formatClassGroupNumber(4.25, { format: "number" }, "en"), "4.3")
    assert.equal(formatClassGroupNumber(4, { format: "number" }, "de"), "4")
    assert.equal(formatClassGroupNumber(1234.5, { format: "number", decimals: 2 }, "de"), "1.234,50")
    assert.equal(formatClassGroupDifference(-12.5, { format: "number", decimals: 2 }, "en"), "-12.50")
    // the students' class card formats with these helpers (a revert to its old whole
    // percentages beside a one-decimal Δ would otherwise pass every gate)
    const groupsCard = source("src/components/presenter/ClassGroupsCard.tsx")
    assert.match(groupsCard, /import \{ formatClassGroupDifference, formatClassGroupNumber \} from "@\/lib\/classResults"/)
    assert.match(groupsCard, /const text = formatClassGroupNumber\(value, outcome, locale\)/)
    assert.match(groupsCard, /const signedText = formatClassGroupDifference\(value, outcome, locale\)/)
    // (only the share line stays whole, as on the dashboard: Math.round(outcome.reference.value))
    assert.doesNotMatch(groupsCard, /String\(Math\.round\(value\)\)|new Intl\.NumberFormat|\.toFixed\(/)
    // a subgroup set whose value has no decimals sends none (the card stays as it was)
    const people = [...[60, 61, 62, 63, 66].map((estimate) => fcPerson("A", estimate)), ...[30, 31, 32, 33, 34].map((estimate) => fcPerson("B", estimate))]
    const sets = (buildInstructorPresenterData("false_consensus", people) as InstructorPresenterSnapshot).subgroupSets!
    const withoutDecimals = sets.map((set) => ({ ...set, value: { ...set.value, decimals: undefined } }))
    assert.ok(buildSubgroupSetsClassResultsSnapshot(withoutDecimals, people.length).groups!.outcomes.every((outcome) => !("decimals" in outcome)))
})

// --- 2. no sign on a value or bound that rounds to zero, for every task --------------------

test("a value or interval bound that rounds to zero at the shown decimals carries no sign, for every spec", () => {
    const signed2: PresenterValueSpec = numberValue({ signed: true, decimals: 2 })
    // the regression's bound (mere exposure, a device hero: ciLow -0.00417)
    assert.equal(formatPresenterNumber(-0.00417, signed2), "0.00")
    assert.equal(formatPresenterNumber(0.004, signed2), "0.00")
    assert.equal(formatPresenterNumber(0.82, signed2), "+0.82")
    assert.equal(formatPresenterNumber(-0.006, signed2), "−0.01")
    // unsigned values and bounds too
    assert.equal(formatPresenterNumber(-0.004, numberValue({ decimals: 2 })), "0.00")
    assert.equal(formatPresenterNumber(-0.04, percentValue({ decimals: 1 })), "0.0")
    assert.equal(formatPresenterNumber(-0.001, msValue()), "0.00")
    assert.equal(formatPresenterNumber(-0.3, countValue()), "0")
    assert.equal(formatPresenterNumber(-0.004, numberValue({ decimals: 2, grouping: true }), "de"), "0,00")
    assert.equal(formatPresenterNumber(-1.25, numberValue({ decimals: 1 })), "−1.3")
    // the old opt-in is harmless: the same output with and without it
    for (const value of [-0.03, 0.03, -0.06, 0, 2.5]) {
        assert.equal(formatPresenterNumber(value, numberValue({ signed: true, decimals: 1, unsignedZero: true })), formatPresenterNumber(value, numberValue({ signed: true, decimals: 1 })), String(value))
    }
    // the dashboard's histogram and paired-difference numbers, and the class card's
    assert.deepEqual([-0.001, -0.004, -0.006, 12.34, -150].map(formatHistogramValue), ["0.00", "0.00", "-0.01", "12.3", "-150"])
    assert.equal(formatClassGroupNumber(-0.03, { format: "number" }, "en"), "0")
    assert.equal(formatClassGroupNumber(-0.04, { format: "number", decimals: 1 }, "de"), "0,0")
    assert.equal(formatClassGroupDifference(-0.03, { format: "number" }, "en"), "0")
    // the paired panel's d_z and t beside its difference: "0.00", never "-0.00"
    assert.deepEqual([-0.0027, 0.004, -0.006, 1.234, -2.5].map((value) => formatFixedNumber(value, 2)), ["0.00", "0.00", "-0.01", "1.23", "-2.50"])
    const sessionPage = source("src/app/_screens/instructor/session/session-page.tsx")
    assert.doesNotMatch(sessionPage, /\.(dz|t)\.toFixed\(/)
    // v0.21.3: through the presenter formatter, two decimals in the page's notation with a real minus sign
    assert.match(sessionPage, /const PAIRED_STAT_SPEC: PresenterValueSpec = \{ format: "number", decimals: 2 \}/)
    assert.equal((sessionPage.match(/formatPresenterNumber\((measure\.)?stats\.(dz|t), PAIRED_STAT_SPEC, locale\)/g) ?? []).length, 4)
    assert.doesNotMatch(sessionPage, /formatFixedNumber\(/)
    // the students' class card in the page's format (TASK_CLASS_DECIMALS) follows the same rule
    assert.match(source("src/app/_screens/result-page.tsx"), /decimalNumberFormat\.format\(Number\(value\.toFixed\(classDecimals\)\) === 0 \? 0 : value\)/)
})

test("a group difference that reads as zero takes the task's \"equal\" sentence, never \"higher\" or \"lower\" beside \"0 pts\"", () => {
    const keys = { positive: "positive", zero: "zero", negative: "negative" }
    // representativeness and framing: whole points (the regression's Musicians, "0 pts" beside "lower")
    const points = percentValue({ signed: true, decimals: 0, unitLabel: "pts" })
    assert.deepEqual([-0.3, -0.49, 0, 0.2, 0.4, -0.6, 0.7, -27].map((estimate) => groupDirectionKey(keys, estimate, points)), ["zero", "zero", "zero", "zero", "zero", "negative", "positive", "negative"])
    assert.equal(formatPresenterNumber(-0.3, points), "0")
    // ease of retrieval: ratings with two decimals; a count without decimals rounds whole
    const rating = numberValue({ signed: true, decimals: 2 })
    assert.deepEqual([-0.004, 0.003, -0.006, 0.006].map((estimate) => groupDirectionKey(keys, estimate, rating)), ["zero", "zero", "negative", "positive"])
    assert.deepEqual([-0.4, 0.4, -0.6].map((estimate) => groupDirectionKey(keys, estimate, countValue())), ["zero", "zero", "negative"])
    // the sentence and the number agree for every value: zero sentence exactly when the number has no sign
    for (const spec of [points, rating, countValue(), numberValue({ signed: true, decimals: 1 }), percentValue({ signed: true, decimals: 1 })]) {
        for (const estimate of [-1.2, -0.55, -0.5, -0.051, -0.049, -0.004, 0, 0.004, 0.049, 0.051, 0.5, 0.55, 1.2]) {
            const shown = formatPresenterNumber(estimate, spec)
            const key = groupDirectionKey(keys, estimate, spec)
            assert.equal(key === "zero", presenterRoundsToZero(estimate, spec), `${estimate} ${shown}`)
            assert.equal(key === "zero", !/^[+-]/.test(shown) && Number(shown) === 0, `${estimate} ${shown}`)
        }
    }
    // the dashboard and the projector choose the sentence this way (useGroupDirectionText)
    const groupComparison = source("src/components/presenter/GroupComparison.tsx")
    assert.match(groupComparison, /groupDirectionKey\(directionKeys, outcome\.difference\.estimate, outcome\.difference\.value\)/)
    assert.doesNotMatch(groupComparison, /estimate > 0 \? directionKeys\.positive/)
})

// --- 3. "1 participant" --------------------------------------------------------------------

test("the participant count is a plural in English (\"1 participant\", \"26 participants\"); German \"Teilnehmende\" fits both", () => {
    const english = createTranslator({ locale: "en", messages: en as never })
    const german = createTranslator({ locale: "de", messages: de as never })
    for (const key of ["pages.instructorSession.header.participants", "pages.rankingsCompare.participants"]) {
        const say = (translator: typeof english, count: number) => (translator as unknown as (key: string, values: Record<string, number>) => string)(key, { count })
        assert.equal(say(english, 1), "1 participant", key)
        assert.equal(say(english, 26), "26 participants", key)
        assert.equal(say(english, 0), "0 participants", key)
        // the file's own plural form
        assert.equal(lookup(en, key), "{count, plural, one {# participant} other {# participants}}")
        assert.equal(say(german, 1), "1 Teilnehmende", key)
        assert.equal(say(german, 26), "26 Teilnehmende", key)
    }
})

// --- 4. German digit grouping in the methods rows ------------------------------------------

test("the methods rows in the language of the page: 29's picture duration reads 29.998,4 ms in German", () => {
    // the only methods row with grouping (schema scene memory's measured picture duration)
    const studyMs = msValue({ decimals: 1, grouping: true })
    assert.equal(formatPresenterNumber(29998.4, studyMs, "de"), "29.998,4")
    assert.equal(formatPresenterNumber(29998.4, studyMs, "en"), "29,998.4")
    const card = source("src/components/presenter/MethodsCard.tsx")
    assert.match(card, /const locale = useLocale\(\)/)
    assert.match(card, /formatMetricValue\(row\.amount, row\.value, translate, locale\)/)
    assert.match(source("src/lib/tasks/schemaSceneMemoryPresenter.ts"), /id: "studyMs"[^\n]*msValue\(\{ decimals: 1, grouping: true \}\)/)
})

// --- 5. no-break spaces between a number and its unit ---------------------------------------

test("the eleven Batch 3 tasks' runtime copy has no breakable space between a number and its unit (English and German)", () => {
    for (const taskName of BATCH3_TASKS) {
        for (const section of ["instructions", "runner", "summary"] as RuntimeSection[]) {
            const table = getRuntimeReplacementTable("de", taskName, section)
            for (const [english, german] of Object.entries(table.exact)) {
                assert.doesNotMatch(english, BREAKABLE_UNIT, `${taskName} ${section}: ${english}`)
                assert.doesNotMatch(german, BREAKABLE_UNIT, `${taskName} ${section}: ${german}`)
            }
        }
    }
    // the regression's cases: visual masking's chance note, line bisection's counts line, weather's majority rule
    const vm = getRuntimeReplacementTable("de", "visual_masking", "summary")
    assert.match(applyRuntimeReplacements(`With four answer options, guessing alone gives about 25${NB}% correct answers. The share of a condition is the mean of its four directions; answers after 2 seconds and technically invalid trials are not counted.`, vm), new RegExp(`^Bei vier Antwortmöglichkeiten ergibt bloßes Raten etwa 25${NB}% richtige Antworten\\.`))
    assert.equal(applyRuntimeReplacements(`ISI 150${NB}ms`, vm), `ISI 150${NB}ms`)
    const lb = getRuntimeReplacementTable("de", "line_bisection", "summary")
    assert.equal(applyRuntimeReplacements(`of 24; no marking within 10${NB}s:`, lb), `von 24; keine Markierung innerhalb von 10${NB}s:`)
    const wp = getRuntimeReplacementTable("de", "weather_prediction", "summary")
    assert.equal(applyRuntimeReplacements(`${NB}%, with every prepared sequence: a good prediction can still be wrong on a single day.`, wp), `${NB}%: Eine gute Vorhersage kann an einem einzelnen Tag trotzdem falsch liegen.`)
    const fc = getRuntimeReplacementTable("de", "false_consensus", "runner")
    assert.equal(applyRuntimeReplacements(`0${NB}% = nobody; 100${NB}% = everybody`, fc), `0${NB}% = niemand; 100${NB}% = alle`)
})

test("the runner and result sources of the eleven tasks keep every number with its unit (outside comments)", () => {
    const files = fs.readdirSync(path.resolve(process.cwd(), "src/lib/tasks")).filter((name) => /^(allais_choices|repeated_pair_choices|false_consensus|mere_exposure|ease_of_retrieval|visual_masking|line_bisection|weather_prediction|evaluative_conditioning|schema_scene_memory|endowment_hypothetical)\.tsx$|^(allaisChoices|repeatedPairChoices|falseConsensus|mereExposure|easeOfRetrieval|weatherPrediction|evaluativeConditioning|schemaScene|endowmentHypothetical)Materials\.ts$/.test(name))
    assert.equal(files.length, 20)
    for (const file of files) {
        const lines = source(`src/lib/tasks/${file}`).split(/\r?\n/)
        lines.forEach((line, index) => {
            if (/^\s*(\/\/|\*|\/\*|\{\/\*)/.test(line)) return
            assert.doesNotMatch(line, BREAKABLE_UNIT, `${file}:${index + 1}`)
            // a unit right after an interpolated number: "{value} %" or "<span> %"
            assert.doesNotMatch(line, /\}\s[%€]|<span> [%€]|"\s%"/, `${file}:${index + 1}`)
        })
    }
    // line bisection's personal sentence: the number and "% of the line length" stay together
    assert.match(source("src/lib/tasks/line_bisection.tsx"), /<\/strong>\{"\\u00a0"\}<span>% of the line length<\/span>/)
    // the endowment's amounts in both languages
    for (const locale of MATERIAL_LANGUAGES) {
        const material = getEndowmentMaterial(locale)
        for (const text of [material.pricePrompt, material.outOfRange, material.extraOptions.above1000, material.summary.answers.above1000, material.summary.answers.wouldNotBuy]) {
            assert.doesNotMatch(text, BREAKABLE_UNIT, text)
            assert.ok(text.includes(`${NB}€`), text)
        }
    }
    assert.equal(formatEndowmentEuros(1250, "de"), `12,50${NB}€`)
})

test("the eleven tasks' student messages (glossary, class card lines, catalogue entries) keep every number with its unit", () => {
    const glossary = ["points", "negative", "allaisPattern", "allaisShare", "rpcCases", "likingScalePoints", "easeOfRetrievalScale", "visualMaskingChance", "lineBisectionDeviation", "evaluativeConditioningScale", "endowmentMedian"]
    for (const messages of [en, de]) {
        const keys: string[] = []
        const walk = (node: unknown, prefix: string) => {
            if (typeof node === "string") keys.push(prefix)
            else if (node && typeof node === "object") for (const [key, value] of Object.entries(node)) walk(value, prefix ? `${prefix}.${key}` : key)
        }
        walk(messages, "")
        const studentKeys = keys.filter((key) => glossary.some((name) => key.startsWith(`pages.result.glossary.${name}.`))
            || BATCH3_TASKS.some((task) => key.startsWith(`pages.instructorSession.design.${task}.`) || key.startsWith(`tasks.meta.${task}.`) || key === `pages.result.classComparison.groupsTaskCaptions.${task}`))
        assert.ok(studentKeys.length > 40)
        for (const key of studentKeys) assert.doesNotMatch(lookup(messages, key), BREAKABLE_UNIT, key)
    }
    // the cases of the regression, and the endowment's table rows and ease of retrieval's table description
    assert.ok(lookup(en, "pages.result.glossary.visualMaskingChance.text").includes(`about 25${NB}% correct answers`))
    assert.ok(lookup(de, "pages.result.glossary.visualMaskingChance.text").includes(`etwa 25${NB}% richtige Antworten`))
    assert.equal(lookup(en, "pages.instructorSession.design.endowment_hypothetical.scope"), `Comparison among people with a stated price up to 1000${NB}€`)
    for (const messages of [en, de]) {
        for (const label of ["endowmentPriced", "endowmentAbove1000", "endowmentWouldNotBuy"]) {
            assert.ok(lookup(messages, `pages.instructorSession.results.presenter.labels.${label}`).includes(`${NB}€`), label)
        }
        assert.ok(lookup(messages, "pages.instructorSession.design.ease_of_retrieval.table.description").includes(`120${NB}s`))
    }
})

// --- 6. texts --------------------------------------------------------------------------------

test("the texts: 23's discussion question, 24's intro on /try, 27's one German term, the neutral descriptive-groups line", () => {
    // (a) mere exposure: no doubled word
    const question = lookup(de, "tasks.library.mere_exposure.discussionQuestions").split("\n")[0]
    assert.equal(question, "Warum wurde jede Form je nach Person 0-, 2- oder 8-mal gezeigt, und warum erlebt trotzdem jede Person alle drei Häufigkeiten?")
    assert.doesNotMatch(lookup(de, "tasks.library.mere_exposure.discussionQuestions"), /alle alle/)
    // (b) ease of retrieval: in a session after the release, on /try right after the task
    const runner = source("src/lib/tasks/ease_of_retrieval.tsx")
    const intro = runner.slice(runner.indexOf("const InstructionsComp"), runner.indexOf("type Phase"))
    assert.match(intro, /const solo = useSoloRun\(\)/)
    assert.match(intro, /\{solo \? "The explanation and your result appear right after the task\." : "The explanation and the results appear once they are released to the whole class\."\}/)
    assert.match(runner, /return \/\(\^\|\\\/\)try\(\\\/\|\$\)\/\.test\(pathname\)/)
    const instructions = getRuntimeReplacementTable("de", "ease_of_retrieval", "instructions")
    assert.equal(applyRuntimeReplacements("Afterwards, answer according to your impression at this moment. ", instructions), "Antworte anschließend nach deinem momentanen Eindruck. ")
    assert.equal(applyRuntimeReplacements("The explanation and your result appear right after the task.", instructions), "Die Erklärung und dein Ergebnis erscheinen direkt nach der Aufgabe.")
    assert.equal(applyRuntimeReplacements("The explanation and the results appear once they are released to the whole class.", instructions), "Die Erklärung und die Ergebnisse erscheinen nach gemeinsamer Freigabe.")
    // (c) weather prediction: one German term in every place
    const presenter = "pages.instructorSession.results.presenter"
    const places = [
        `${presenter}.labels.wpReasonTooFew`,
        `${presenter}.labels.wpCurvePersons`,
        `${presenter}.labels.wpTooFewRuns`,
        `${presenter}.emptyStates.weather_prediction`,
        `${presenter}.levelCountsDescriptions.weather_prediction`,
        "tasks.library.weather_prediction.projectorOutput"
    ]
    for (const key of places) {
        assert.match(lookup(de, key), /Durchgängen? ohne Gleichstand/, key)
        assert.doesNotMatch(lookup(de, key), /Nicht-Gleichstand/, key)
    }
    const summary = getRuntimeReplacementTable("de", "weather_prediction", "summary")
    assert.equal(applyRuntimeReplacements("No complete learning curve yet: at least 18 answered non-tie trials are needed in every block.", summary), "Noch keine vollständige Lernkurve: mindestens 18 beantwortete Durchgänge ohne Gleichstand in jedem Block nötig.")
    assert.doesNotMatch(JSON.stringify(de), /Nicht-Gleichstand/)
    // (d) the descriptive groups' line names no task's example
    assert.equal(lookup(en, "pages.result.classComparison.groupsSubtitleDescriptive"), "The class result by group: the groups formed themselves during the task (by what each person did or chose in the task) and were not assigned. Each group shows its class mean and how many persons it rests on; your device receives only these values.")
    assert.equal(lookup(de, "pages.result.classComparison.groupsSubtitleDescriptive"), "Das Klassenergebnis je Gruppe: Die Gruppen haben sich während der Aufgabe gebildet (durch das, was jede Person in der Aufgabe getan oder gewählt hat) und wurden nicht zugeteilt. Jede Gruppe zeigt ihr Klassenmittel und wie viele Personen dahinterstehen; dein Gerät erhält nur diese Werte.")
    for (const messages of [en, de]) assert.doesNotMatch(lookup(messages, "pages.result.classComparison.groupsSubtitleDescriptive"), /learning criterion|Lernkriterium/)
})

// --- 7. the privacy page ---------------------------------------------------------------------

test("the privacy page names the repeat marker in both languages, in its own register", () => {
    // the page's texts, in their own modules since v0.22.0 (English first)
    const page = source("src/content/privacy/en.ts") + source("src/content/privacy/de.ts")
    const english = page.indexOf("For some tasks, the browser also keeps a marker per session that the task has already been started on this device.")
    const german = page.indexOf("Bei einzelnen Aufgaben speichert der Browser außerdem je Sitzung eine Markierung, dass die Aufgabe auf diesem Gerät bereits begonnen wurde.")
    assert.ok(english > 0 && german > english)
    // right after the local-storage paragraph of its language
    assert.ok(english > page.indexOf("a queued summary payload for later retry if transmission fails."))
    assert.ok(german > page.indexOf("eine zwischengespeicherte Summary für einen späteren erneuten Übermittlungsversuch."))
    // the list in brackets names everything the marker's key and value hold: the task, the
    // session code, the session's run, the instructor's test lane and the time it was set
    for (const phrase of [
        "contains no answers (only the task, the session code and the session's current run, a test note for the instructor's test run, and the time it was set)",
        "enthält keine Antworten (nur die Aufgabe, den Sitzungscode und den aktuellen Durchlauf der Sitzung, beim Testdurchlauf der Lehrperson einen Testvermerk, sowie den Zeitpunkt des Setzens)"
    ]) {
        assert.ok(page.includes(phrase), phrase)
    }
    for (const phrase of ["contains no answers", "removed together with the site data", "“Judging statements”", "expires after one year", "enthält keine Antworten", "wird mit den Website-Daten entfernt", "„Aussagen beurteilen“", "verfällt nach einem Jahr"]) {
        assert.ok(page.includes(phrase), phrase)
    }
    // the German page stays formal and neutral (no "du")
    const germanParagraph = page.slice(german, page.indexOf("\n", german))
    assert.doesNotMatch(germanParagraph, /\b(du|dein\w*|dir|dich)\b/i)
    // what the page says matches the marker module: per session and run, seven days; the material marker a year
    const marker = source("src/lib/tasks/repeatMarker.ts")
    assert.match(marker, /const MAX_AGE_MS = 7 \* 24 \* 60 \* 60 \* 1000/)
    assert.match(marker, /const MATERIAL_MAX_AGE_MS = 365 \* 24 \* 60 \* 60 \* 1000/)
    assert.match(marker, /store\.setItem\(key, new Date\(now\)\.toISOString\(\)\)/)
    // the key: task, session code, run and the test lane, nothing else (a new part
    // in the key must show up in the page's list)
    assert.match(marker, /return `\$\{PREFIX\}\$\{taskName\}:\$\{context\.sessionCode\}:\$\{context\.runId \?\? "-"\}\$\{context\.testLane \? ":test" : ""\}`/)
    assert.match(marker, /return `\$\{MATERIAL_PREFIX\}\$\{taskName\}:\$\{materialVersion\}`/)
    assert.equal(repeatMarkerKey("font_size", { kind: "session", sessionCode: "ABC123", runId: "r1", testLane: true }), "classperiment.testStarted:font_size:ABC123:r1:test")
    assert.equal(repeatMarkerKey("font_size", { kind: "session", sessionCode: "ABC123", runId: "r1" }), "classperiment.testStarted:font_size:ABC123:r1")
    assert.equal(repeatMarkerKey("font_size", { kind: "try" }), null)
})
