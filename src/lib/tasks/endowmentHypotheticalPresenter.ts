// The class view of the endowment task with hypothetical valuations
// (endowment_hypothetical, v0.17.10): a between-subjects comparison of the
// two imagined roles for the same notebook. The difference is the median of
// the stated selling prices (WTA) minus the median of the stated buying
// prices (WTP) in euros, without an interval; "would not buy it" counts as
// 0 euros, every other answer without a price in euros (above 1000, not for
// any amount, declined, a failed role question) is counted in the table per
// role with equal weight and never replaced by a number. The scope line at
// the value, the caption with the object and the word hypothetical, the
// specification's empty text and the small-group line come from the group
// comparison's options (v0.17.0, Lane G1). A methods block (dashboard
// only) counts the runs per language and warns when a session mixes them.
import type { PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { countValue, DESIGN_PREFIX, LABEL_PREFIX, numberValue, percentValue } from "./presenterKit"
import { endowmentComparablePrice, hasEndowmentResponse } from "./endowmentHypotheticalLogic"
import { materialLanguageMethodRows } from "./material/presenterRows"

const PREFIX = `${DESIGN_PREFIX}.endowment_hypothetical`

// euros with two decimals and the sign of the page's language
const EUROS = numberValue({ decimals: 2, grouping: true, unitLabel: "€" })

const runsInLanguage = (runs: PresenterRuns, language: "de" | "en") => runs.counted.filter((summary) => summary.language === language).length

export const endowmentHypotheticalPresenter: PresenterTaskDefinition = {
    // the headline of one person (a price in euros stated or not) is never
    // shown for the session: the group comparison replaces it
    heroValue: percentValue({ decimals: 0 }),
    plot: null,
    cards: [],
    groups: {
        factorKey: "role",
        levels: [
            { id: "sell", label: "Selling role (WTA)", labelKey: `${PREFIX}.levels.sell.name` },
            { id: "buy", label: "Buying role (WTP)", labelKey: `${PREFIX}.levels.buy.name` }
        ],
        outcomes: [{
            id: "price",
            label: "Stated price (hypothetical)",
            labelKey: `${PREFIX}.outcome`,
            value: EUROS,
            getValue: endowmentComparablePrice,
            statistic: "median",
            // the selling role minus the buying role: WTA minus WTP
            difference: { label: "Median WTA minus median WTP (hypothetical)", labelKey: `${PREFIX}.difference`, value: { ...EUROS, signed: true } },
            emptyKey: `${PREFIX}.empty`,
            scopeKey: `${PREFIX}.scope`,
            // the answers without a stated price are counted, not missing
            missingKey: `${PREFIX}.missing`,
            // the medians in whole cents: equal medians give exactly 0 €
            // (the mean of two middle values is a binary float)
            roundMedian: true
        }],
        differenceBetween: ["buy", "sell"],
        directionKeys: {
            positive: `${PREFIX}.direction.positive`,
            zero: `${PREFIX}.direction.zero`,
            negative: `${PREFIX}.direction.negative`,
            always: `${PREFIX}.direction.always`
        },
        // every answer type per role, with the same weight as the prices; the
        // projector shows nine rows, the specification's counts per role
        // (the role questions passed and at the second attempt, the
        // awareness answers and the languages stay on the dashboard, so that
        // every label keeps one line and the table fits beside the figure
        // from 1280 x 720 to 1920 x 1080)
        table: {
            title: "Answer types per role",
            titleKey: `${PREFIX}.table.title`,
            descriptionKey: `${PREFIX}.table.description`,
            builtIn: ["assigned", "startedNotCompleted", "excluded"],
            rows: [
                { id: "passed", label: "Role question passed", labelKey: `${LABEL_PREFIX}.endowmentPassed`, statistic: "count", projector: false, getValue: (summary) => summary.comprehensionPassed === true },
                { id: "secondAttempt", label: "of which at the second attempt", labelKey: `${LABEL_PREFIX}.endowmentSecondAttempt`, statistic: "count", projector: false, getValue: (summary) => summary.comprehensionPassed === true && summary.comprehensionAttempts === 2 },
                { id: "failed", label: "Role question not passed", labelKey: `${LABEL_PREFIX}.endowmentFailed`, statistic: "count", getValue: (summary) => summary.comprehensionPassed === false },
                { id: "priced", label: "Stated price (0–1000 €)", labelKey: `${LABEL_PREFIX}.endowmentPriced`, statistic: "count", getValue: (summary) => endowmentComparablePrice(summary) !== null },
                { id: "wouldNotBuy", label: "incl. “would not buy” (0 €)", labelKey: `${LABEL_PREFIX}.endowmentWouldNotBuy`, levels: ["buy"], statistic: "count", getValue: (summary) => hasEndowmentResponse(summary, "wouldNotBuy") },
                { id: "above1000", label: "Above 1000 €", labelKey: `${LABEL_PREFIX}.endowmentAbove1000`, statistic: "count", getValue: (summary) => hasEndowmentResponse(summary, "above1000") },
                { id: "neverSell", label: "Not for any amount", labelKey: `${LABEL_PREFIX}.endowmentNeverSell`, levels: ["sell"], statistic: "count", getValue: (summary) => hasEndowmentResponse(summary, "neverSell") },
                { id: "declined", label: "No amount given", labelKey: `${LABEL_PREFIX}.endowmentDeclined`, statistic: "count", getValue: (summary) => hasEndowmentResponse(summary, "declined") },
                { id: "awareYes", label: "Imagined situation was clear: yes", labelKey: `${LABEL_PREFIX}.endowmentAwareYes`, statistic: "count", projector: false, getValue: (summary) => summary.hypotheticalAware === "yes" },
                { id: "awareNo", label: "Imagined situation was clear: no", labelKey: `${LABEL_PREFIX}.endowmentAwareNo`, statistic: "count", projector: false, getValue: (summary) => summary.hypotheticalAware === "no" },
                { id: "awareNoAnswer", label: "Imagined situation was clear: no answer", labelKey: `${LABEL_PREFIX}.endowmentAwareNoAnswer`, statistic: "count", projector: false, getValue: (summary) => summary.hypotheticalAware === "noAnswer" },
                { id: "languageDe", label: "German material", labelKey: `${LABEL_PREFIX}.endowmentLanguageDe`, statistic: "count", projector: false, getValue: (summary) => summary.language === "de" },
                { id: "languageEn", label: "English material", labelKey: `${LABEL_PREFIX}.endowmentLanguageEn`, statistic: "count", projector: false, getValue: (summary) => summary.language === "en" }
            ]
        },
        captionKey: `${PREFIX}.caption`
    },
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.endowmentMethodsTitle`,
        descriptionKey: "pages.instructorSession.results.presenter.methodsDescriptions.endowment_hypothetical",
        rows: [
            ...materialLanguageMethodRows("endowment_hypothetical", {
                de: { id: "runsDe", label: "Runs with the German material", labelKey: `${LABEL_PREFIX}.endowmentRunsDe`, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "de") }) },
                en: { id: "runsEn", label: "Runs with the English material", labelKey: `${LABEL_PREFIX}.endowmentRunsEn`, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "en") }) }
            }),
            { id: "outOfRange", label: "Entries outside 0 to 1000 € (rejected with a message, then answered)", labelKey: `${LABEL_PREFIX}.endowmentOutOfRange`, value: countValue(), compute: (runs) => ({ amount: runs.counted.reduce((sum, summary) => sum + (typeof summary.invalidOutOfRange === "number" ? summary.invalidOutOfRange : 0), 0) }) },
            { id: "format", label: "Unreadable entries (rejected with a message, then answered)", labelKey: `${LABEL_PREFIX}.endowmentFormat`, value: countValue(), compute: (runs) => ({ amount: runs.counted.reduce((sum, summary) => sum + (typeof summary.invalidFormat === "number" ? summary.invalidFormat : 0), 0) }) },
            { id: "repeats", label: "Repeated runs on the same device (counted apart, in no figure)", labelKey: `${LABEL_PREFIX}.endowmentRepeats`, value: countValue(), compute: (runs) => ({ amount: [...runs.counted, ...runs.excluded].filter((summary) => summary.repeat === true).length }) }
        ],
        warnings: [
            { id: "mixedLanguages", key: "pages.instructorSession.results.presenter.methodsWarnings.endowment_hypothetical_mixedLanguages", when: (runs) => runsInLanguage(runs, "de") > 0 && runsInLanguage(runs, "en") > 0 }
        ]
    }
}
