import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { presenterFigureIdProblems } from "../src/lib/presenterScatter"
import { buildInstructorPresenterData, getPresenterDefinition, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { clampConfigToFields, PRACTICE_CONFIG_FIELD, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import {
    buildNavonDeck,
    buildNavonPractice,
    buildNavonTrialPlan,
    computeNavonSummary,
    type NavonStimulus,
    type NavonTrial
} from "../src/lib/tasks/navonLogic"

function seededRng(seed: number): () => number {
    let state = seed >>> 0
    return () => {
        state = (state + 0x6d2b79f5) >>> 0
        let t = state
        t = Math.imul(t ^ (t >>> 15), t | 1)
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

// The deck of navon_global_local.tsx before v0.25.0, word for word (with the
// random source passed in): a run without practice must deal exactly this.
function legacyDeck(trialsCount: number, random: () => number) {
    const generated: Array<{ targetLevel: "global" | "local", globalLetter: "H" | "S", localLetter: "H" | "S" }> = []
    const baseTrials = [
        { targetLevel: "global" as const, globalLetter: "H" as const, localLetter: "H" as const },
        { targetLevel: "global" as const, globalLetter: "S" as const, localLetter: "S" as const },
        { targetLevel: "global" as const, globalLetter: "H" as const, localLetter: "S" as const },
        { targetLevel: "global" as const, globalLetter: "S" as const, localLetter: "H" as const },
        { targetLevel: "local" as const, globalLetter: "H" as const, localLetter: "H" as const },
        { targetLevel: "local" as const, globalLetter: "S" as const, localLetter: "S" as const },
        { targetLevel: "local" as const, globalLetter: "H" as const, localLetter: "S" as const },
        { targetLevel: "local" as const, globalLetter: "S" as const, localLetter: "H" as const }
    ]
    const reps = Math.ceil(trialsCount / baseTrials.length)
    for (let i = 0; i < reps; i++) {
        generated.push(...baseTrials)
    }
    const sliced = generated.slice(0, trialsCount)
    for (let i = sliced.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [sliced[i], sliced[j]] = [sliced[j], sliced[i]]
    }
    return sliced
}

const withoutPracticeFlag = (stimuli: NavonStimulus[]) => stimuli.map(({ isPractice: _isPractice, ...rest }) => rest)
const answerOf = (stimulus: NavonStimulus) => (stimulus.targetLevel === "global" ? stimulus.globalLetter : stimulus.localLetter)

function trialFrom(stimulus: NavonStimulus, index: number, rtMs: number, correct = true): NavonTrial {
    const answer = answerOf(stimulus)
    return {
        trialIndex: index,
        isPractice: stimulus.isPractice,
        targetLevel: stimulus.targetLevel,
        congruency: stimulus.globalLetter === stimulus.localLetter ? "congruent" : "incongruent",
        globalLetter: stimulus.globalLetter,
        localLetter: stimulus.localLetter,
        response: correct ? answer : answer === "H" ? "S" : "H",
        correct,
        rtMs,
        timeout: false,
        suspectRT: rtMs < 150,
        timestampIso: "2026-11-14T10:00:00.000Z"
    }
}

test("navon: without practice the plan is the deck of the runner before v0.25.0", () => {
    for (const trialsCount of [8, 12, 48, 50, 200]) {
        for (const seed of [1, 2, 3, 42]) {
            const plan = buildNavonTrialPlan(trialsCount, 0, seededRng(seed))
            assert.deepEqual(withoutPracticeFlag(plan), legacyDeck(trialsCount, seededRng(seed)), `${trialsCount} trials, seed ${seed}`)
            assert.ok(plan.every((stimulus) => stimulus.isPractice === false))
        }
    }
    assert.deepEqual(withoutPracticeFlag(buildNavonDeck(16, seededRng(9))), legacyDeck(16, seededRng(9)))
})

test("navon: practice comes first, is tagged, and the scored deck stays the deck without practice", () => {
    for (let practice = 0; practice <= PRACTICE_CONFIG_FIELD.max; practice++) {
        for (const seed of [5, 6, 7]) {
            const plan = buildNavonTrialPlan(48, practice, seededRng(seed))
            assert.equal(plan.length, practice + 48)
            assert.ok(plan.slice(0, practice).every((stimulus) => stimulus.isPractice))
            assert.ok(plan.slice(practice).every((stimulus) => !stimulus.isPractice))
            assert.deepEqual(plan.slice(practice), buildNavonTrialPlan(48, 0, seededRng(seed)))
        }
    }
})

test("navon: from two practice trials on both levels and both answers occur; eight hold every figure once", () => {
    for (const count of [2, 4, 6, 8]) {
        for (const seed of [11, 12, 13]) {
            const practice = buildNavonPractice(count, seededRng(seed))
            assert.equal(practice.length, count)
            assert.deepEqual([...new Set(practice.map((stimulus) => stimulus.targetLevel))].sort(), ["global", "local"], `${count}: levels`)
            assert.deepEqual([...new Set(practice.map(answerOf))].sort(), ["H", "S"], `${count}: answers`)
        }
    }
    const four = buildNavonPractice(4, seededRng(3))
    for (const level of ["global", "local"] as const) {
        const kinds = four.filter((stimulus) => stimulus.targetLevel === level).map((stimulus) => stimulus.globalLetter === stimulus.localLetter ? "congruent" : "incongruent").sort()
        assert.deepEqual(kinds, ["congruent", "incongruent"], level)
    }
    const eight = buildNavonPractice(8, seededRng(4)).map((stimulus) => `${stimulus.targetLevel}-${stimulus.globalLetter}${stimulus.localLetter}`)
    assert.equal(new Set(eight).size, 8)
    assert.deepEqual(buildNavonPractice(0), [])
})

test("navon: practice trials never change the summary", () => {
    const plan = buildNavonTrialPlan(48, 8, seededRng(21))
    const trials = plan.map((stimulus, index) => trialFrom(stimulus, index, stimulus.targetLevel === "global" ? 500 : 560))
    const mainOnly = trials.filter((trial) => !trial.isPractice)
    const noisyPractice = trials.slice(0, 8).map((trial) => ({ ...trial, rtMs: 100, correct: false, suspectRT: true, timeout: true }))
    const summary = computeNavonSummary(mainOnly)
    assert.deepEqual(computeNavonSummary([...noisyPractice, ...mainOnly]), summary)
    assert.equal(summary.globalPrecedenceEffect, 60)
    assert.equal(summary.suspectWarning, false)
    assert.equal(summary.timeoutWarning, false)
    // trials stored before v0.25.0 carry no flag and all count
    const legacy = mainOnly.map(({ isPractice: _isPractice, ...rest }) => rest as NavonTrial)
    assert.deepEqual(computeNavonSummary(legacy), summary)
})

test("navon: practice settings are clamped like the other practice tasks, a missing value gets the default", () => {
    const navon = taskDefinitions.navon_global_local
    assert.equal(navon.defaultConfig.practiceTrials, 4)
    assert.ok(navon.configFields.some((field) => field.key === "practiceTrials" && field.min === 0 && field.max === 8))
    assert.equal(navon.validateConfig({ trialsCount: 48, timeoutMs: 2000 }).practiceTrials, 4)
    assert.equal(navon.validateConfig({ practiceTrials: 99 }).practiceTrials, 8)
    assert.equal(navon.validateConfig({ practiceTrials: -3 }).practiceTrials, 0)
    assert.equal(navon.validateConfig({ practiceTrials: "abc" }).practiceTrials, 4)
    assert.equal(navon.validateConfig({ practiceTrials: 0 }).practiceTrials, 0)
    assert.deepEqual(clampConfigToFields(navon, navon.validateConfig({ trialsCount: 48, timeoutMs: 2000, practiceTrials: 5.4 })), { trialsCount: 48, timeoutMs: 2000, practiceTrials: 5 })
    // the runner: a session stored before v0.25.0 (no practiceTrials) runs without practice
    const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/navon_global_local.tsx"), "utf8")
    assert.match(runner, /const practiceCount = clampPracticeTrials\(config\.practiceTrials, 0\)/)
    // the scored block starts with the level cue of its first trial
    assert.match(runner, /<PracticeTransition onContinue=\{\(\) => setPhase\("INSTRUCTION"\)\} \/>/)
})

test("navon: the duration counts practice trials, their feedback and the practice-end button", () => {
    const base = { trialsCount: 48, timeoutMs: 2000 }
    const typical = (config: Record<string, number>) => estimateTaskDurationMs("navon_global_local", config, "typical") as number
    const limit = (config: Record<string, number>) => estimateTaskDurationMs("navon_global_local", config, "limit") as number
    // without practice: the model of before v0.25.0 (1 s get-ready, 48 x (1000 + 500 + 650 ms), 47 x 300 ms)
    assert.equal(typical({ ...base, practiceTrials: 0 }), 118300)
    assert.equal(limit({ ...base, practiceTrials: 0 }), 183100)
    assert.equal(typical({ ...base, practiceTrials: 4 }), 118300 + 4 * (1000 + 500 + 650) + 4 * 600 + 3 * 300 + 3000)
    assert.equal(limit({ ...base, practiceTrials: 4 }), 183100 + 4 * (1000 + 500 + 2000) + 4 * 1500 + 3 * 300 + 3000)
    assert.ok(typical({ ...base, practiceTrials: 8 }) > typical({ ...base, practiceTrials: 4 }))
})

// v0.36.2 (a lecturer's wish): congruent against incongruent as a figure of its own

const navonPerson = (congruent: number | null, incongruent: number | null) => ({
    medRtGlobal: 500,
    medRtLocal: 560,
    medRtCongruent: congruent,
    medRtIncongruent: incongruent,
    globalPrecedenceEffect: 60,
    interferenceEffect: congruent !== null && incongruent !== null ? incongruent - congruent : null,
    suspectWarning: false,
    timeoutWarning: false
})

test("navon: congruent against incongruent is a further figure and the projector's companion beside the figure of the levels; the main figure and the cards stay", () => {
    const definition = getPresenterDefinition("navon_global_local")!
    assert.deepEqual(definition.plot?.series.map((item) => item.id), ["global", "local"])
    assert.deepEqual(definition.cards.map((item) => item.id), ["interferenceEffect", "congruent", "incongruent"])
    const figure = definition.supplementary?.find((item) => item.id === "congruency")
    assert.ok(figure)
    assert.deepEqual(figure.plot.series.map((item) => item.id), ["rtCongruent", "rtIncongruent"])
    assert.equal(figure.titleKey, "pages.instructorSession.results.presenter.labels.navonCongruencyTitle")
    assert.equal(figure.descriptionKey, "pages.instructorSession.results.presenter.supplementaryDescriptions.navon_congruency")
    assert.equal(definition.projectorCompanion, "congruency")
    assert.equal(definition.projectorCompanionLayout, "beside")
    assert.deepEqual(presenterFigureIdProblems(definition), [])

    const data = buildInstructorPresenterData("navon_global_local", [navonPerson(500, 540), navonPerson(520, 600), navonPerson(480, 500), navonPerson(null, null)]) as InstructorPresenterSnapshot
    const congruency = data.supplementary?.find((item) => item.id === "congruency")
    assert.ok(congruency)
    // the person without a correct, valid answer has no value in it
    assert.equal(congruency.count, 3)
    assert.deepEqual(congruency.plot?.series.map((item) => item.metric?.count), [3, 3])
    assert.equal(congruency.plot?.series[0].metric?.mean, 500)
    assert.ok(Math.abs((congruency.plot?.series[1].metric?.mean ?? 0) - 1640 / 3) < 1e-9)
    // the persons' interference effect under the figure: the mean of 40, 80 and 20
    assert.equal(congruency.difference?.metric?.count, 3)
    assert.ok(Math.abs((congruency.difference?.metric?.mean ?? 0) - 140 / 3) < 1e-9)
    assert.equal(data.projectorCompanionId, "congruency")
    assert.equal(data.projectorCompanionLayout, "beside")
    // the main figure is the figure of the two levels, as before
    assert.deepEqual(data.plot?.series.map((item) => item.id), ["global", "local"])

    // nobody with a value: no further figure, and the projector keeps its usual layout
    const empty = buildInstructorPresenterData("navon_global_local", [navonPerson(null, null)]) as InstructorPresenterSnapshot
    assert.equal(empty.supplementary, undefined)
    assert.equal(empty.projectorCompanionId, undefined)
    assert.equal(empty.projectorCompanionLayout, undefined)
})

test("navon: the figure reads values the summary always had, and its title and description exist in the ten languages", () => {
    assert.deepEqual(Object.keys(computeNavonSummary([])), ["medRtGlobal", "medRtLocal", "medRtCongruent", "medRtIncongruent", "globalPrecedenceEffect", "interferenceEffect", "suspectWarning", "timeoutWarning"])
    const presenterOf = (locale: string) => JSON.parse(fs.readFileSync(path.join(process.cwd(), "messages", `${locale}.json`), "utf8").replace(/^\uFEFF/, "")).pages.instructorSession.results.presenter
    for (const locale of ["en", "de", "fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"]) {
        const presenter = presenterOf(locale)
        assert.equal(typeof presenter.labels.navonCongruencyTitle, "string", locale)
        assert.ok(presenter.labels.navonCongruencyTitle.length > 10, locale)
        // Polish has two plural forms more
        const count = locale === "pl" ? /\{count, plural, one \{# [^}]+\} few \{# [^}]+\} many \{# [^}]+\} other \{# [^}]+\}\}/ : /\{count, plural, one \{# [^}]+\} other \{# [^}]+\}\}/
        assert.match(presenter.supplementaryDescriptions.navon_congruency, count, locale)
    }
    assert.equal(presenterOf("en").labels.navonCongruencyTitle, "Response time: congruent vs incongruent")
    assert.equal(presenterOf("de").labels.navonCongruencyTitle, "Antwortzeit: kongruent und inkongruent")
})
