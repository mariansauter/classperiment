// The class view of the schema-guided scene memory task (schema_scene_memory,
// v0.17.9). The headline: the equal-weighted class mean of the personal
// differences, false recognitions of missing office-typical objects minus
// missing unusual objects, in percentage points with a t-interval bounded to
// -100 ... +100 (none at n = 1), over the persons with at least 3 answers in
// both missing cells. The main figure: the two false-alarm rates as bars on
// a fixed 0-100 % axis over exactly these persons (n under both). The second
// figure (the projector's companion): all four cells, hits and false
// recognitions per kind, over the persons with at least 3 answers in every
// cell, with its own n. Beside the main figure the class totals per cell
// (seen, not seen, no answer, voided; the pooled share seen among the
// answered). Behind a disclosure the four cells per material form, each
// with its n; after the reveal on the dashboard every object with its share
// seen when in the picture and when missing. The specification's empty
// text, the common small-group line from one person, the few-errors
// sentence and the resolution sentence after the reveal; the counts line
// with its reasons and a methods block on the dashboard. No d', no memory
// score, no ranking of persons.
//
// v0.23 (Batch 10): runs with the French, Spanish, Italian or Brazilian
// Portuguese names (their own material versions) are pooled with the German
// ones in every figure, which count by object id, presence and kind (the
// same drawings, forms and places); the table per object lists each
// language's names in their own rows (a French run never counts under a
// German name), and a session with a run of a further language adds the
// runs per material version and a note when the versions are mixed. A
// German session sees none of it; since Batch 11 the English names
// (scm-en-own-v1) are a language of their own, and a stored run of an
// English page with the German names stays a German-names run by its version;
// since December 2026 the Greek, Polish, Turkish, Chinese and Japanese, since January 2027 the Arabic, Persian, Hebrew and Hungarian names join in the same way. (The projector's panel takes
// no class data, as for every task of v0.17.11: it names the objects in the
// material language of the instructor's page.)

import type { PresenterAnnotation, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { computeMedianOf, countValue, field, getNumericValue, LABEL_PREFIX, msValue, numberValue, percentValue, POINTS_UNIT_KEY } from "./presenterKit"
import { SCM_MATERIAL_SPEC, SCM_MATERIAL_VERSIONS, scmNameOf, scmObjectItemId, scmRunMaterialLanguage } from "./schemaSceneMaterials"
import { materialLanguageMethodRows } from "./material/presenterRows"
import { materialLangTag } from "./material/resolve"
import { hasScmComparison, hasScmFourCells, scmCellAnswerCounts, scmObjectValues, scmPooledFalseAlarmPct, type ScmAnswerKind, type ScmCell } from "./schemaSceneLogic"
import { SCM_THRESHOLDS, SCM_TIMING } from "./taskMetadata"

const PRESENTER = "pages.instructorSession.results.presenter"

// a difference of two shares lies between -100 and +100 points
const pointsValue = () => percentValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY, bounds: { min: -100, max: 100 } })
const shareValue = () => percentValue({ decimals: 1 })

const qualifies = (summary: Record<string, unknown>) => hasScmComparison(summary)
const fourCells = (summary: Record<string, unknown>) => hasScmFourCells(summary)
// every run but the repeats (counted on their own line)
const runsWithoutRepeats = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded].filter((summary) => summary.repeat !== true)
const sum = (rows: Array<Record<string, unknown>>, key: string) => rows.reduce((total, summary) => total + (getNumericValue(summary, key) ?? 0), 0)
function medianOf(values: number[]): { amount: number | null; count: number } {
    return values.length > 0 ? { amount: Number(computeMedianOf(values).toFixed(1)), count: values.length } : { amount: null, count: 0 }
}

const GEOMETRY_REASONS = ["width", "zoom", "pinch", "orientation", "stage"]

// the material language of a run (from its material version; German for a run without one,
// none for an unknown version, as the per-object values, scmObjectValues)
const materialLanguageOf = (summary: Record<string, unknown>) => scmRunMaterialLanguage(summary)
const runsInLanguage = (runs: PresenterRuns, language: string) => runsWithoutRepeats(runs).filter((summary) => materialLanguageOf(summary) === language).length
// a further language's names in the session: only then the rows per material version
const hasFurtherLanguage = (runs: PresenterRuns) => runsWithoutRepeats(runs).some((summary) => { const language = materialLanguageOf(summary); return language !== null && language !== SCM_MATERIAL_SPEC.fallback })
const languageRow = (language: string) => (runs: PresenterRuns) => hasFurtherLanguage(runs) && runsInLanguage(runs, language) > 0
// the material languages of the session's runs, in the spec's order
const languagesOf = (runs: PresenterRuns) => {
    const present = new Set(runsWithoutRepeats(runs).map(materialLanguageOf))
    return SCM_MATERIAL_SPEC.variants.map((variant) => variant.language).filter((language) => present.has(language))
}

const cellSeries = (prefix: string, rowQualifies: (summary: Record<string, unknown>) => boolean) => [
    field(`${prefix}hitTypical`, "hitTypicalPct", "Present, typical", shareValue(), `${LABEL_PREFIX}.scmPresentTypical`, { qualifies: rowQualifies }),
    field(`${prefix}hitUnusual`, "hitUnusualPct", "Present, unusual", shareValue(), `${LABEL_PREFIX}.scmPresentUnusual`, { qualifies: rowQualifies }),
    field(`${prefix}faTypical`, "faTypicalPct", "Missing, typical", shareValue(), `${LABEL_PREFIX}.scmMissingTypical`, { qualifies: rowQualifies }),
    field(`${prefix}faUnusual`, "faUnusualPct", "Missing, unusual", shareValue(), `${LABEL_PREFIX}.scmMissingUnusual`, { qualifies: rowQualifies })
]
const cellPlot = (prefix: string, rowQualifies: (summary: Record<string, unknown>) => boolean) => ({
    connection: "discrete" as const,
    domain: "percent" as const,
    value: percentValue({ decimals: 0, axisLabelKey: "axes.scmSeen" }),
    series: cellSeries(prefix, rowQualifies),
    showCounts: true,
    bars: true as const
})
const FORM_DISCLOSURE = { id: "byForm", title: "By material form (A / B)", titleKey: `${LABEL_PREFIX}.scmByForm` }
const inForm = (form: "A" | "B") => (summary: Record<string, unknown>) => fourCells(summary) && summary.sceneForm === form

// the class totals per cell: the answers of the complete runs
const COLUMNS: Array<{ id: ScmCell; label: string; labelKey: string }> = [
    { id: "hitTypical", label: "Present, typical", labelKey: `${LABEL_PREFIX}.scmPresentTypical` },
    { id: "hitUnusual", label: "Present, unusual", labelKey: `${LABEL_PREFIX}.scmPresentUnusual` },
    { id: "faTypical", label: "Missing, typical", labelKey: `${LABEL_PREFIX}.scmMissingTypical` },
    { id: "faUnusual", label: "Missing, unusual", labelKey: `${LABEL_PREFIX}.scmMissingUnusual` }
]
const answerRow = (id: ScmAnswerKind, text: string, labelKey: string) => ({
    id,
    label: text,
    labelKey,
    getValues: (summary: Record<string, unknown>) => {
        const counts = scmCellAnswerCounts(summary)
        return COLUMNS.map((column) => counts[column.id][id])
    }
})

// the few-errors sentence: the pooled share of "Seen" among the answered
// missing objects of the headline's persons below 10 % (a description, never a test)
export function schemaSceneAnnotations(summaries: Array<Record<string, unknown>>): PresenterAnnotation[] {
    const pooled = scmPooledFalseAlarmPct(summaries)
    if (pooled === null || pooled >= SCM_THRESHOLDS.FEW_ERRORS_PCT) return []
    return [{ id: "fewErrors", key: `${PRESENTER}.annotations.schema_scene_memory_fewErrors`, tone: "note" }]
}

const TAGS = {
    typicalA: { tag: "office-typical · in A", tagKey: `${LABEL_PREFIX}.scmTagTypicalA` },
    typicalB: { tag: "office-typical · in B", tagKey: `${LABEL_PREFIX}.scmTagTypicalB` },
    unusualA: { tag: "unusual · in A", tagKey: `${LABEL_PREFIX}.scmTagUnusualA` },
    unusualB: { tag: "unusual · in B", tagKey: `${LABEL_PREFIX}.scmTagUnusualB` }
} as const
const tagOf = (category: "typical" | "unusual", form: "A" | "B") => TAGS[`${category}${form}`]

export const schemaSceneMemoryPresenter: PresenterTaskDefinition = {
    heroValue: pointsValue(),
    qualifies,
    plot: {
        connection: "discrete",
        domain: "percent",
        value: percentValue({ decimals: 0, axisLabelKey: "axes.scmSeen" }),
        series: [
            field("faTypical", "faTypicalPct", "Missing, typical", shareValue(), `${LABEL_PREFIX}.scmMissingTypical`),
            field("faUnusual", "faUnusualPct", "Missing, unusual", shareValue(), `${LABEL_PREFIX}.scmMissingUnusual`)
        ],
        showCounts: true,
        bars: true
    },
    cards: [
        field("incomplete", "mainComparison", "Comparison incomplete (fewer than 3 answers in a missing cell)", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.scmIncomplete`, { proportion: true, everyone: true, getValue: (summary) => (summary.complete === true ? (summary.mainComparison === true ? 0 : 100) : null) }),
        field("timeouts", "timeoutCount", "No answer in time per person (of 16)", countValue({ decimals: 1, max: 16 }), `${LABEL_PREFIX}.scmTimeouts`, { everyone: true, getValue: (summary) => (summary.complete === true ? getNumericValue(summary, "timeoutCount") : null) }),
        field("voided", "invalidCount", "Objects voided by an interruption per person (of 16)", countValue({ decimals: 1, max: 16 }), `${LABEL_PREFIX}.scmVoided`, { everyone: true, getValue: (summary) => (summary.complete === true ? getNumericValue(summary, "invalidCount") : null) })
    ],
    supplementary: [
        {
            id: "fourCells",
            title: "Hits and false recognitions: all four cells",
            titleKey: `${LABEL_PREFIX}.scmFourCellsTitle`,
            descriptionKey: `${PRESENTER}.supplementaryDescriptions.schema_scene_memory_fourCells`,
            qualifies: fourCells,
            plot: cellPlot("", fourCells)
        },
        {
            id: "formA",
            title: "Form A: all four cells",
            titleKey: `${LABEL_PREFIX}.scmFormATitle`,
            descriptionKey: `${PRESENTER}.supplementaryDescriptions.schema_scene_memory_form`,
            qualifies: inForm("A"),
            plot: cellPlot("a", inForm("A")),
            disclosure: FORM_DISCLOSURE
        },
        {
            id: "formB",
            title: "Form B: all four cells",
            titleKey: `${LABEL_PREFIX}.scmFormBTitle`,
            descriptionKey: `${PRESENTER}.supplementaryDescriptions.schema_scene_memory_form`,
            qualifies: inForm("B"),
            plot: cellPlot("b", inForm("B")),
            disclosure: FORM_DISCLOSURE
        }
    ],
    projectorCompanion: "fourCells",
    levelCounts: {
        title: "Answers per cell (class totals)",
        titleKey: `${LABEL_PREFIX}.scmCountsTitle`,
        descriptionKey: `${PRESENTER}.levelCountsDescriptions.schema_scene_memory`,
        columns: COLUMNS,
        rows: [
            answerRow("seen", "Seen", `${LABEL_PREFIX}.scmCountsSeen`),
            answerRow("notSeen", "Not seen", `${LABEL_PREFIX}.scmCountsNotSeen`),
            answerRow("timeout", "No answer", `${LABEL_PREFIX}.scmCountsTimeout`),
            answerRow("invalid", "Voided", `${LABEL_PREFIX}.scmCountsInvalid`)
        ]
        // no share row: the projector's side panel holds the four counts per
        // cell (the Sperling precedent); the figures show the shares
    },
    itemOverview: {
        title: "Objects one by one",
        titleKey: `${LABEL_PREFIX}.scmObjectsTitle`,
        descriptionKey: `${PRESENTER}.itemOverviewDescriptions.schema_scene_memory`,
        columns: [
            { id: "absent", label: "Not in the picture", labelKey: `${LABEL_PREFIX}.scmAbsent` },
            { id: "present", label: "In the picture", labelKey: `${LABEL_PREFIX}.scmPresent` }
        ],
        difference: { label: "In − not in the picture", labelKey: `${LABEL_PREFIX}.scmObjectDifference` },
        itemHeader: { label: "Object", labelKey: `${LABEL_PREFIX}.scmObject` },
        value: percentValue({ decimals: 0 }),
        // the German names, then the names of each further language; a language's
        // names are listed only once a run of that language answered one of them
        // (group), the German ones also while nobody answered anything (as before v0.23)
        items: SCM_MATERIAL_SPEC.variants.flatMap((variant) => variant.material.objects.map((object) => ({
            id: scmObjectItemId(variant.language, object.id),
            label: scmNameOf(object),
            lang: materialLangTag(variant.language),
            group: variant.language,
            ...tagOf(object.category, object.form)
        }))),
        qualifies: (summary) => summary.complete === true,
        readValues: scmObjectValues
    },
    emptyKey: `${PRESENTER}.emptyStates.schema_scene_memory`,
    allExcludedKey: `${PRESENTER}.emptyStates.schema_scene_memory`,
    // the common sentence "Very small groups – ..." at one to four values
    smallGroupNote: true,
    smallGroupLimit: SCM_THRESHOLDS.SMALL_GROUP_LIMIT,
    singleObservationNote: true,
    smallGroupFromOne: true,
    annotate: ({ summaries }) => schemaSceneAnnotations(summaries),
    afterRevealNoteKey: `${PRESENTER}.afterRevealNotes.schema_scene_memory`,
    mainResultCounts: true,
    notInMainReasons: [
        // a later run of the same device (repeatMarker.ts): kept apart, the first participation counts
        { id: "repeat", label: "task already started once on the same device", labelKey: `${LABEL_PREFIX}.scmReasonRepeat`, matches: (summary) => summary.repeat === true },
        { id: "interrupted", label: "picture phase interrupted", labelKey: `${LABEL_PREFIX}.scmReasonInterrupted`, matches: (summary) => summary.studyInterrupted === true },
        { id: "incomplete", label: "fewer than 3 answers in a missing cell", labelKey: `${LABEL_PREFIX}.scmReasonIncomplete`, matches: (summary) => summary.studyInterrupted !== true && summary.repeat !== true }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.scmMethodsTitle`,
        descriptionKey: `${PRESENTER}.methodsDescriptions.schema_scene_memory`,
        rows: [
            { id: "validPersons", label: "Persons with a complete comparison (at least 3 answers in both missing cells; in the headline)", labelKey: `${LABEL_PREFIX}.scmValidPersons`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(qualifies).length }) },
            { id: "fourCellPersons", label: "Persons with at least 3 answers in every cell (four-cell figure)", labelKey: `${LABEL_PREFIX}.scmFourCellPersons`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(fourCells).length }) },
            { id: "complete", label: "Runs with all 16 objects", labelKey: `${LABEL_PREFIX}.scmCompleteRuns`, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => summary.complete === true).length }) },
            { id: "formA", label: "… of them form A", labelKey: `${LABEL_PREFIX}.scmFormARuns`, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => summary.complete === true && summary.sceneForm === "A").length }) },
            { id: "formB", label: "… of them form B", labelKey: `${LABEL_PREFIX}.scmFormBRuns`, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => summary.complete === true && summary.sceneForm === "B").length }) },
            { id: "incomplete", label: "Runs with an incomplete comparison", labelKey: `${LABEL_PREFIX}.scmIncompleteRuns`, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => summary.complete === true && summary.mainComparison !== true).length }) },
            { id: "interrupted", label: "Runs ended during the picture (counted apart, in no figure)", labelKey: `${LABEL_PREFIX}.scmInterruptedRuns`, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => summary.studyInterrupted === true).length }) },
            { id: "interruptedFocus", label: "… of them: hidden page or another window in front", labelKey: `${LABEL_PREFIX}.scmInterruptedFocus`, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => summary.studyInterrupted === true && (summary.interruptReason === "hidden" || summary.interruptReason === "blur")).length }) },
            { id: "interruptedView", label: "… of them: window size, zoom or orientation changed", labelKey: `${LABEL_PREFIX}.scmInterruptedView`, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => summary.studyInterrupted === true && GEOMETRY_REASONS.includes(String(summary.interruptReason))).length }) },
            { id: "interruptedOffscreen", label: "… of them: the picture left the visible area", labelKey: `${LABEL_PREFIX}.scmInterruptedOffscreen`, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => summary.studyInterrupted === true && summary.interruptReason === "offscreen").length }) },
            { id: "repeats", label: "Repeated runs on the same device (counted apart, in no figure)", labelKey: `${LABEL_PREFIX}.scmRepeatRuns`, value: countValue(), compute: (runs) => ({ amount: [...runs.counted, ...runs.excluded].filter((summary) => summary.repeat === true).length }) },
            // v0.23: the runs per material version, only in a session with a run of a further language
            ...materialLanguageMethodRows("schema_scene_memory", {
                de: { id: "runsDe", label: `Runs with the German object names (${SCM_MATERIAL_VERSIONS.de})`, labelKey: `${LABEL_PREFIX}.scmRunsDe`, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "de") }), when: languageRow("de") },
                en: { id: "runsEn", label: `Runs with the English object names (${SCM_MATERIAL_VERSIONS.en})`, labelKey: `${LABEL_PREFIX}.scmRunsEn`, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "en") }), when: languageRow("en") },
                fr: { id: "runsFr", label: `Runs with the French object names (${SCM_MATERIAL_VERSIONS.fr})`, labelKey: `${LABEL_PREFIX}.scmRunsFr`, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "fr") }), when: languageRow("fr") },
                es: { id: "runsEs", label: `Runs with the Spanish object names (${SCM_MATERIAL_VERSIONS.es})`, labelKey: `${LABEL_PREFIX}.scmRunsEs`, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "es") }), when: languageRow("es") },
                it: { id: "runsIt", label: `Runs with the Italian object names (${SCM_MATERIAL_VERSIONS.it})`, labelKey: `${LABEL_PREFIX}.scmRunsIt`, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "it") }), when: languageRow("it") },
                pt: { id: "runsPt", label: `Runs with the Brazilian Portuguese object names (${SCM_MATERIAL_VERSIONS.pt})`, labelKey: `${LABEL_PREFIX}.scmRunsPt`, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "pt") }), when: languageRow("pt") },
                el: { id: "runsEl", label: `Runs with the Greek object names (${SCM_MATERIAL_VERSIONS.el})`, labelKey: `${LABEL_PREFIX}.scmRunsEl`, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "el") }), when: languageRow("el") },
                pl: { id: "runsPl", label: `Runs with the Polish object names (${SCM_MATERIAL_VERSIONS.pl})`, labelKey: `${LABEL_PREFIX}.scmRunsPl`, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "pl") }), when: languageRow("pl") },
                tr: { id: "runsTr", label: `Runs with the Turkish object names (${SCM_MATERIAL_VERSIONS.tr})`, labelKey: `${LABEL_PREFIX}.scmRunsTr`, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "tr") }), when: languageRow("tr") },
                zh: { id: "runsZh", label: `Runs with the Chinese object names (${SCM_MATERIAL_VERSIONS.zh})`, labelKey: `${LABEL_PREFIX}.scmRunsZh`, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "zh") }), when: languageRow("zh") },
                ja: { id: "runsJa", label: `Runs with the Japanese object names (${SCM_MATERIAL_VERSIONS.ja})`, labelKey: `${LABEL_PREFIX}.scmRunsJa`, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "ja") }), when: languageRow("ja") },
                ar: { id: "runsAr", label: `Runs with the Arabic object names (${SCM_MATERIAL_VERSIONS.ar})`, labelKey: `${LABEL_PREFIX}.scmRunsAr`, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "ar") }), when: languageRow("ar") },
                fa: { id: "runsFa", label: `Runs with the Persian object names (${SCM_MATERIAL_VERSIONS.fa})`, labelKey: `${LABEL_PREFIX}.scmRunsFa`, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "fa") }), when: languageRow("fa") },
                he: { id: "runsHe", label: `Runs with the Hebrew object names (${SCM_MATERIAL_VERSIONS.he})`, labelKey: `${LABEL_PREFIX}.scmRunsHe`, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "he") }), when: languageRow("he") },
                hu: { id: "runsHu", label: `Runs with the Hungarian object names (${SCM_MATERIAL_VERSIONS.hu})`, labelKey: `${LABEL_PREFIX}.scmRunsHu`, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "hu") }), when: languageRow("hu") }
            }),
            { id: "timeouts", label: "Objects without an answer within 6 s", labelKey: `${LABEL_PREFIX}.scmTimeoutsTotal`, value: countValue(), compute: (runs) => ({ amount: sum(runsWithoutRepeats(runs), "timeoutCount") }) },
            { id: "voided", label: "Objects voided by an interruption (never shown again)", labelKey: `${LABEL_PREFIX}.scmVoidedTotal`, value: countValue(), compute: (runs) => ({ amount: sum(runsWithoutRepeats(runs), "invalidCount") }) },
            { id: "pauses", label: "Page hidden before the first object or on the Continue page (nothing voided)", labelKey: `${LABEL_PREFIX}.scmPausesTotal`, value: countValue(), compute: (runs) => ({ amount: sum(runsWithoutRepeats(runs), "pauses") }) },
            { id: "studyMs", label: `Measured picture duration, median of the counted runs (plan ${SCM_TIMING.STUDY_MS / 1000} s)`, labelKey: `${LABEL_PREFIX}.scmStudyMs`, value: msValue({ decimals: 1, grouping: true }), compute: (runs) => medianOf(runs.counted.map((summary) => getNumericValue(summary, "studyMs")).filter((value): value is number => value !== null)) },
            { id: "sceneWidth", label: "Picture width, median of the counted runs (CSS px)", labelKey: `${LABEL_PREFIX}.scmSceneWidth`, value: numberValue({ decimals: 0 }), compute: (runs) => medianOf(runs.counted.map((summary) => getNumericValue(summary, "sceneWidthPx")).filter((value): value is number => value !== null)) },
            // every run, the repeats too: the size check comes before the picture
            { id: "sizeDeclines", label: "Size check answered “Not clearly” (all runs)", labelKey: `${LABEL_PREFIX}.scmSizeDeclines`, value: countValue(), compute: (runs) => ({ amount: sum([...runs.counted, ...runs.excluded], "sizeCheckDeclines") }) },
            { id: "parity", label: "Digits answered in the even/odd task, mean per counted run (of 10; no score)", labelKey: `${LABEL_PREFIX}.scmParityAnswered`, value: countValue({ decimals: 1 }), compute: (runs) => {
                const values = runs.counted.map((summary) => getNumericValue(summary, "parityAnswered")).filter((value): value is number => value !== null)
                return { amount: values.length > 0 ? Number((values.reduce((total, value) => total + value, 0) / values.length).toFixed(1)) : null, count: values.length }
            } },
            { id: "distractorHidden", label: "Runs with the page hidden during the digits (recorded only)", labelKey: `${LABEL_PREFIX}.scmDistractorHidden`, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => summary.distractorHidden === true).length }) }
        ],
        // v0.23: runs with object names in more than one language (the figures pooled, the table per object apart)
        warnings: [
            { id: "mixedLanguages", key: `${PRESENTER}.methodsWarnings.schema_scene_memory_mixedLanguages`, when: (runs) => languagesOf(runs).length > 1 }
        ]
    }
}
