import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { taskCodebook } from "../src/lib/codebook/codebookData"
import { buildTrialCsv, trialCsvFilename, trialFileColumns } from "../src/lib/server/trialCsv"
import {
    buildCcrTrialRecord,
    buildColorReportPlan,
    colorReportTrialRows,
    computeColorReportSummary,
    mod360,
    signedError,
    type CcrRecord,
    type CcrTrialEnd
} from "../src/lib/tasks/colorReportLogic"
import { CCR_GENERATOR_VERSION, CCR_STRUCTURE, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { hasTrialFile, TRIAL_FILE_LEADING_COLUMNS, TRIAL_FILES, trialFileOf } from "../src/lib/tasks/trialFiles"

// v0.32.0 (a lecturer's wish): raw data of the colour report for a mixture
// model of the errors. The class CSV holds the answers but neither the
// target colour nor the error of a trial; the trial file reads both back
// from a run's summary (the seed rebuilds the arrays).

const SEED = 20261206

// a run as the runner records it: every main trial of the plan in its order,
// answered with a known error; trial 6 runs out of time, trial 10 is interrupted
function runOf(seed: number, shift = 0): { records: CcrRecord[]; offsets: Array<number | null> } {
    const plan = buildColorReportPlan(seed)
    const offsets: Array<number | null> = []
    const records: CcrRecord[] = plan.main.map((item, index) => {
        const offset = 2 * (((index * 13 + shift) % 91) - 45)
        const end: CcrTrialEnd = index === 5 ? { kind: "timeout" } : index === 9 ? { kind: "technical", reason: "hidden" } : { kind: "confirm" }
        offsets.push(end.kind === "confirm" ? offset : null)
        return buildCcrTrialRecord({
            item,
            stage: "main",
            index,
            end,
            selection: mod360(item.targetColor + offset),
            responseOnsetMs: 1000,
            endMs: 1000 + 900 + index,
            input: { firstSelectMs: 300 + index, changes: 2, method: "mouse" },
            frameMs: null,
            arrayFrames: null,
            log: { onsets: {}, intervals: {} },
            timestampIso: "2026-12-06T10:00:00.000Z"
        })
    })
    records.push({ kind: "end", skipped: false, seed, generatorVersion: CCR_GENERATOR_VERSION, uiLanguage: "de", frameMsPractice: null, frameMsBlock1: null, frameMsBlock2: null })
    return { records, offsets }
}

test("the trial rows of a run, read back from its summary, are the run's own trials: load, target, answer and signed error", () => {
    const { records, offsets } = runOf(SEED)
    const summary = computeColorReportSummary(records) as unknown as Record<string, unknown>
    const rows = colorReportTrialRows(summary)
    const plan = buildColorReportPlan(SEED).main
    assert.equal(rows.length, CCR_STRUCTURE.MAIN_TRIALS)
    rows.forEach((row, index) => {
        const item = plan[index]
        assert.equal(row.trial, index + 1)
        assert.equal(row.block, index < CCR_STRUCTURE.TRIALS_PER_BLOCK ? 1 : 2)
        assert.equal(row.load, item.load)
        assert.equal(row.targetPosition, item.targetPosition)
        assert.equal(row.targetAngle, item.targetColor)
        const offset = offsets[index]
        if (offset === null) {
            assert.equal(row.responseAngle, null)
            assert.equal(row.signedError, null)
            assert.equal(row.absError, null)
            assert.equal(row.valid, false)
            assert.equal(row.confirmMs, null)
        } else {
            assert.equal(row.responseAngle, mod360(item.targetColor + offset))
            assert.equal(row.signedError, offset)
            assert.equal(row.signedError, signedError(item.targetColor, row.responseAngle as number))
            assert.equal(row.absError, Math.abs(offset))
            assert.equal(row.valid, true)
            assert.equal(row.confirmMs, 900 + index)
        }
        assert.equal(row.firstSelectMs, 300 + index)
    })
    assert.equal(rows[5].quality, "o")
    assert.equal(rows[9].quality, "h")
    // as many trials per load as the task plans, and the mean absolute error of the valid rows is the summary's own
    for (const load of CCR_STRUCTURE.LOADS) {
        const ofLoad = rows.filter((row) => row.load === load)
        assert.equal(ofLoad.length, CCR_STRUCTURE.TRIALS_PER_LOAD)
        const valid = ofLoad.filter((row) => row.valid)
        const mean = valid.reduce((sum, row) => sum + (row.absError as number), 0) / valid.length
        assert.equal(Number(mean.toFixed(1)), summary[`err${load}`])
    }
})

test("the codes of a trial without a usable answer, a run of another generator and a summary without trials", () => {
    const { records } = runOf(SEED)
    const summary = computeColorReportSummary(records) as unknown as Record<string, unknown>
    const codes = String(summary.responses).split(",")
    // a technically invalid trial that kept its confirmed colour (broken frames of the array): t and the angle
    codes[0] = "t12"
    const quality = String(summary.qualityCodes).split("")
    quality[0] = "f"
    const rows = colorReportTrialRows({ ...summary, responses: codes.join(","), qualityCodes: quality.join("") })
    assert.equal(rows[0].responseAngle, 12)
    assert.equal(rows[0].quality, "f")
    assert.equal(rows[0].valid, false)
    assert.equal(rows[0].signedError, signedError(buildColorReportPlan(SEED).main[0].targetColor, 12))
    // another generator version or no seed: the answers and times stay, the stimuli are unknown
    for (const changed of [{ generatorVersion: "ccr-gen-0" }, { seed: null }, { seed: "7" }]) {
        const other = colorReportTrialRows({ ...summary, ...changed })
        assert.equal(other.length, CCR_STRUCTURE.MAIN_TRIALS)
        assert.ok(other.every((row) => row.load === null && row.targetAngle === null && row.signedError === null && row.absError === null))
        assert.equal(other[1].responseAngle, rows[1].responseAngle)
        assert.equal(other[1].confirmMs, rows[1].confirmMs)
    }
    // a run that ended early has as many rows as answers
    assert.equal(colorReportTrialRows({ ...summary, responses: codes.slice(0, 7).join(",") }).length, 7)
    // nothing to read
    for (const empty of [{}, { responses: "" }, { responses: 7 }, { skipped: true, responses: "" }, { responses: Array(60).fill("0").join(",") }]) {
        assert.deepEqual(colorReportTrialRows(empty), [])
    }
    // a made-up code is no angle
    const odd = colorReportTrialRows({ ...summary, responses: ["999", "abc", "-4", "1e2", ...codes.slice(4)].join(",") })
    for (const row of odd.slice(0, 4)) assert.equal(row.responseAngle, null)
})

function eventOf(clientId: string, sentAtIso: string, seed: number, extra: Partial<SummaryEvent> = {}): SummaryEvent {
    return {
        version: "1.0",
        sessionCode: "ABC123",
        clientId,
        taskName: "color_report",
        taskVersion: taskDefinitions.color_report.taskVersion,
        summaryId: `s-${clientId}`,
        sentAtIso,
        summary: computeColorReportSummary(runOf(seed, seed % 7).records),
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 48, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 390, viewportHeight: 844 },
        ...extra
    } as SummaryEvent
}

test("the file: one row per person and main trial in the order of the class CSV, a repeated run after its device's run", () => {
    const session = { sessionCode: "ABC123", taskName: "color_report", config: {} }
    const later = eventOf("client-b", "2026-12-06T10:05:00.000Z", 11)
    const earlier = eventOf("client-a", "2026-12-06T10:01:00.000Z", 22)
    const repeat = eventOf("client-a", "2026-12-06T10:09:00.000Z", 33)
    const file = buildTrialCsv(session, [later, earlier], [repeat], "comma", { appVersion: "9.9.9" })
    assert.ok(file)
    assert.equal(file.rows, 3 * CCR_STRUCTURE.MAIN_TRIALS)
    const lines = file.csv.trim().split(/\r?\n/)
    assert.equal(lines.length, 1 + 3 * CCR_STRUCTURE.MAIN_TRIALS)
    const header = lines[0].split(",")
    assert.deepEqual(header, ["task", "task_version", "app_version", "participant", "repeat", "in_class_result", "trial", "block", "load", "target_position", "target_angle", "response_angle", "signed_error", "abs_error", "quality", "valid", "confirm_ms", "first_select_ms", "array_ms"])
    const cells = (line: string) => Object.fromEntries(line.split(",").map((value, index) => [header[index], value]))
    const first = cells(lines[1])
    assert.equal(first.task, "color_report")
    assert.equal(first.app_version, "9.9.9")
    // the earlier submission is P001, whatever the order of the store
    assert.equal(first.participant, "P001")
    assert.equal(first.repeat, "false")
    assert.equal(first.in_class_result, "true")
    assert.equal(first.trial, "1")
    assert.equal(Number(first.target_angle), buildColorReportPlan(22).main[0].targetColor)
    // its repeat follows under the same label and outside the class result
    const repeatRow = cells(lines[1 + CCR_STRUCTURE.MAIN_TRIALS])
    assert.equal(repeatRow.participant, "P001")
    assert.equal(repeatRow.repeat, "true")
    assert.equal(repeatRow.in_class_result, "false")
    assert.equal(Number(repeatRow.target_angle), buildColorReportPlan(33).main[0].targetColor)
    assert.equal(cells(lines[1 + 2 * CCR_STRUCTURE.MAIN_TRIALS]).participant, "P002")
    // an omission has empty cells, never a zero
    const omission = cells(lines[1 + 5])
    assert.equal(omission.quality, "o")
    assert.equal(omission.valid, "false")
    assert.equal(omission.response_angle, "")
    assert.equal(omission.signed_error, "")
    // the semicolon file of a German dashboard
    const german = buildTrialCsv(session, [earlier], [], "semicolon", { appVersion: "9.9.9" })!
    assert.equal(german.csv.trim().split(/\r?\n/)[0].split(";").length, header.length)
    // a rehearsal: the watermark column after the participant, and the file name says so
    const rehearsal = buildTrialCsv({ ...session, isTest: true }, [earlier, eventOf("client-s", "2026-12-06T10:02:00.000Z", 22, { meta: { userAgent: "cogclass-simulated-student", viewportWidth: 390, viewportHeight: 844 } })], [], "comma")!
    const rehearsalLines = rehearsal.csv.trim().split(/\r?\n/)
    assert.deepEqual(rehearsalLines[0].split(",").slice(3, 6), ["participant", "simulated", "repeat"])
    assert.equal(rehearsalLines[1].split(",")[4], "false")
    assert.equal(rehearsalLines[1 + CCR_STRUCTURE.MAIN_TRIALS].split(",")[4], "true")
    assert.equal(trialCsvFilename({ taskName: "color_report", isTest: true }, "ABC123", "2026-12-06"), "classperiment_TESTDATA_color_report_ABC123_2026-12-06_trials.csv")
    assert.equal(trialCsvFilename({ taskName: "color_report" }, "ABC123", "2026-12-06"), "classperiment_color_report_ABC123_2026-12-06_trials.csv")
    // no summaries: a file without rows; a task without a trial file: none
    assert.equal(buildTrialCsv(session, [], [], "comma")!.rows, 0)
    assert.equal(buildTrialCsv({ ...session, taskName: "stroop_short" }, [earlier], [], "comma"), null)
    assert.equal(trialFileColumns("stroop_short", false), null)
})

test("which tasks have a trial file, its columns in the codebook, the route and the dashboard's second download", () => {
    assert.deepEqual(Object.keys(TRIAL_FILES), ["color_report"])
    for (const taskName of Object.keys(TRIAL_FILES)) assert.ok(taskName in taskDefinitions, taskName)
    assert.equal(hasTrialFile("color_report"), true)
    for (const other of ["stroop_short", "constructor", "", null, undefined]) assert.equal(hasTrialFile(other), false)
    assert.equal(trialFileOf("toString"), undefined)
    // every column is described in both languages, and a run's rows carry exactly the task's columns
    const columns = [...TRIAL_FILE_LEADING_COLUMNS, ...TRIAL_FILES.color_report.columns]
    assert.equal(new Set(columns.map((column) => column.key)).size, columns.length)
    for (const column of columns) {
        assert.ok(column.description.en.length > 10 && column.description.de.length > 10, column.key)
        assert.ok(/^[a-z_]+$/.test(column.key), column.key)
    }
    const row = TRIAL_FILES.color_report.rows(computeColorReportSummary(runOf(SEED).records) as unknown as Record<string, unknown>)[0]
    assert.deepEqual(Object.keys(row), TRIAL_FILES.color_report.columns.map((column) => column.key))
    // the codebook lists them for the task that has the file, and for no other
    assert.deepEqual(taskCodebook("color_report")?.trialFile?.map((column) => column.key), columns.map((column) => column.key))
    assert.equal(taskCodebook("stroop_short")?.trialFile, null)
    const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8")
    const route = read("src/app/api/instructor/session/route.ts")
    assert.match(route, /"exportCsv", "exportTrialCsv", /)
    assert.match(route, /action === "exportTrialCsv"[\s\S]{0,900}buildTrialCsv\(session, summaries, serverStore\.getRepeatSummaries\(sessionCode\), exportCsvFlavour\(body\.locale\)\)/)
    const page = read("src/app/_screens/instructor/session/session-page.tsx")
    assert.match(page, /\{hasTrialFile\(meta\.taskName\) && \(/)
    assert.match(page, /executeExportCsv\("exportTrialCsv"\)/)
    // the analytics event counts the class CSV only
    assert.match(page, /if \(kind === "exportCsv"\) track\(ANALYTICS_EVENTS\.sessionCsv/)
    const codebookPage = read("src/app/_screens/codebook-task-page.tsx")
    assert.match(codebookPage, /codebook\.trialFile && \(/)
})
