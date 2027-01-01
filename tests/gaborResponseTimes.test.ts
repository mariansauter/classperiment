import assert from "node:assert/strict"
import test from "node:test"

import { decodeTrialLog, GABOR_RT_MIN_CORRECT, gaborCorrectRtByLevel } from "../src/lib/tasks/gaborLogic"
import { buildInstructorPresenterData, getPresenterDefinition, publishablePresenter, validatePlotOptions, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { ALL_LOCALES, loadMerged } from "./helpers/messages"

// v0.33.0 (a lecturer's wish): with clearly visible stripes nearly every
// answer is right, so the accuracy curve says little at the upper contrast
// levels; the response time still falls with the contrast. Every response
// time was in the run's two trial logs already. The further figure reads the
// median of the correct valid answers per level back from them.

// one trial as trialCodeOf writes it: level 1 to 6, the stripes' direction,
// the phase, the answer, the response time, the outcome, early presses
function code(level: number, correct: boolean, rt: number | null, outcome = "v"): string {
    const answer = rt === null ? "-" : correct ? "L" : "R"
    return `${level}L000${answer}${rt === null ? "xxxx" : String(rt).padStart(4, "0")}${outcome}0`
}

// ten trials per level; correct answers per level: 4, 5, 10, 10, 10, 10
function logsOf(shift: number): { trialsBlock1: string; trialsBlock2: string } {
    const correctPerLevel = [4, 5, 10, 10, 10, 10]
    const trials: string[] = []
    for (let level = 1; level <= 6; level++) {
        for (let index = 0; index < 10; index++) {
            const correct = index < correctPerLevel[level - 1]
            trials.push(code(level, correct, correct ? 900 - 80 * level + 10 * index + shift : 300))
        }
    }
    return { trialsBlock1: trials.filter((_, index) => index % 2 === 0).join(","), trialsBlock2: trials.filter((_, index) => index % 2 === 1).join(",") }
}

test("the median response time of the correct answers per level, from five correct answers on", () => {
    assert.equal(GABOR_RT_MIN_CORRECT, 5)
    const medians = gaborCorrectRtByLevel(logsOf(0))
    assert.equal(medians.length, 6)
    // level 1: four correct answers, no value
    assert.equal(medians[0], null)
    // level 2: 740, 750, 760, 770, 780
    assert.equal(medians[1], 760)
    // level 6: 420 to 510 in steps of 10, an even number of values
    assert.equal(medians[5], 465)
    // falling with the contrast from level 3 on (ten correct answers each)
    assert.deepEqual(medians.slice(2), [705, 625, 545, 465])
    // wrong answers, omissions and technically invalid trials never count
    const mixed = [code(3, true, 500), code(3, true, 510), code(3, true, 520), code(3, true, 530), code(3, false, 100), code(3, true, null, "o"), code(3, true, 90, "f"), code(3, true, 80, "h")].join(",")
    assert.equal(gaborCorrectRtByLevel({ trialsBlock1: mixed, trialsBlock2: "" })[2], null)
    assert.equal(gaborCorrectRtByLevel({ trialsBlock1: mixed, trialsBlock2: code(3, true, 540) })[2], 520)
    // the codes are the task's own format
    assert.equal(decodeTrialLog(code(3, true, 500)).length, 1)
    assert.equal(decodeTrialLog(code(3, true, null, "o"))[0].rtMs, null)
    // nothing to read
    for (const empty of [{}, { trialsBlock1: "", trialsBlock2: "" }, { trialsBlock1: 7, trialsBlock2: null }, { trialsBlock1: "nonsense,1L000L0500v" }]) {
        assert.deepEqual(gaborCorrectRtByLevel(empty), [null, null, null, null, null, null])
    }
})

test("the class view: a further figure with the response time per contrast level, of the main figure's people", () => {
    const person = (shift: number) => ({
        evaluable: true, accuracy: 82, acc1: 40, acc2: 50, acc4: 100, acc8: 100, acc16: 100, acc32: 100, accLeft: 80, accRight: 84,
        validByLevel: "10|10|10|10|10|10", correctByLevel: "4|5|10|10|10|10", timeoutsByLevel: "0|0|0|0|0|0", technicalByLevel: "0|0|0|0|0|0",
        mainTrials: 60, technicalCount: 0, skipped: false, endedEarly: false, ...logsOf(shift)
    })
    const summaries = [person(0), person(20), person(40), person(60), person(80), person(100)]
    const presenter = buildInstructorPresenterData("gabor_contrast", summaries) as InstructorPresenterSnapshot
    const figure = presenter.supplementary?.find((item) => item.id === "rt")
    assert.ok(figure)
    assert.equal(figure.titleKey, "pages.instructorSession.results.presenter.labels.gcRtTitle")
    assert.equal(figure.descriptionKey, "pages.instructorSession.results.presenter.supplementaryDescriptions.gabor_contrast_rt")
    assert.equal(figure.count, 6)
    assert.equal(figure.plot.connection, "ordered")
    assert.deepEqual(figure.plot.series.map((item) => item.id), ["rt1", "rt2", "rt4", "rt8", "rt16", "rt32"])
    // nobody has five correct answers at 1 %: the point is empty, the others are the class means of the personal medians
    assert.equal(figure.plot.series[0].metric, null)
    assert.deepEqual(figure.plot.series.slice(1).map((item) => Math.round(item.metric!.mean)), [810, 755, 675, 595, 515])
    assert.deepEqual(figure.plot.series.slice(1).map((item) => item.metric!.count), [6, 6, 6, 6, 6])
    // the main figure, the headline and the cards are as before
    assert.deepEqual(presenter.plot?.series.map((item) => item.id), ["c1", "c2", "c4", "c8", "c16", "c32"])
    assert.equal(Math.round(presenter.hero.metric!.mean), 82)
    // a person who is not in the main figure is not in this one either
    const withOutsider = buildInstructorPresenterData("gabor_contrast", [...summaries, { ...person(500), evaluable: false, accuracy: null }]) as InstructorPresenterSnapshot
    assert.equal(withOutsider.supplementary?.find((item) => item.id === "rt")?.count, 6)
    // a publication would keep class means only (the task itself is not listed in the rankings)
    const published = publishablePresenter(presenter)
    assert.equal(published.supplementary?.find((item) => item.id === "rt")?.plot.individuals, undefined)
    // the figure's options are valid
    const definition = getPresenterDefinition("gabor_contrast")!
    assert.deepEqual(validatePlotOptions(definition.supplementary![0].plot), [])
    // both texts exist in every language of the site
    for (const locale of ALL_LOCALES) {
        const presenterMessages = (loadMerged(locale) as { pages: { instructorSession: { results: { presenter: { labels: Record<string, string>; supplementaryDescriptions: Record<string, string> } } } } }).pages.instructorSession.results.presenter
        assert.ok(presenterMessages.labels.gcRtTitle.length > (/^(zh|ja)\b/.test(locale) ? 2 : 5), `${locale} title`)
        assert.ok(presenterMessages.supplementaryDescriptions.gabor_contrast_rt.includes("{count, plural,"), `${locale} description`)
    }
})
