import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { getTaskLibraryInfo } from "../src/lib/tasks/taskLibrary"

// The student result page prints the result hint ("often 100-200 ms") two
// blocks above the benchmark note ("Typical lab range ...: 100–200"). Both
// must state the same range, and a task without a benchmark states no ms
// range at all. The benchmark in taskMetadata.ts is the source of truth;
// the hints live in taskLibrary.ts (EN) and, for German, in
// scripts/updateTaskMessages.cjs, which generates messages/*.json (tasks.*).

interface HintRange {
    min: number
    max: number
    text: string
}

// "<a>-<b> ms" with an ASCII hyphen or an en dash; decimals with "." or ","
const MS_RANGE_PATTERN = /(\d+(?:[.,]\d+)?)\s?[-–]\s?(\d+(?:[.,]\d+)?)\s?ms\b/g

function extractMsRanges(hint: string): HintRange[] {
    return Array.from(hint.matchAll(MS_RANGE_PATTERN), (match) => ({
        min: Number(match[1].replace(",", ".")),
        max: Number(match[2].replace(",", ".")),
        text: match[0]
    }))
}

function readMessageHints(locale: string): Record<string, string> {
    const filePath = path.resolve(process.cwd(), "messages", `${locale}.json`)
    const messages = JSON.parse(fs.readFileSync(filePath, "utf8").replace(/^﻿/, ""))
    const library: Record<string, { resultHint?: string }> = messages.tasks.library

    return Object.fromEntries(
        Object.entries(library).map(([taskName, entry]) => [taskName, entry.resultHint ?? ""])
    )
}

// The tasks whose hint states the benchmark as "<a>-<b> ms". Their hint must
// carry exactly one such range: a rewrite to "often 100 ms or more" or to
// "Millisekunden" would otherwise drop out of the comparison unnoticed.
const TASKS_WITH_MS_RANGE_HINT = ["stroop_short", "flanker", "posner_cueing", "task_switching", "stop_signal"]

// A task without a benchmark must not state an "a-b ms" range either: the
// result page shows no benchmark note to compare it with, so such a range
// would be a "typical" claim without a source. Hints without a numeric ms
// range are fine, unless the task is pinned in TASKS_WITH_MS_RANGE_HINT.
function assertHintRangesMatchBenchmarks(sourceName: string, getHint: (taskName: string) => string | undefined) {
    const mismatches: string[] = []
    let checkedRanges = 0
    let checkedTasksWithoutBenchmark = 0

    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        const benchmark = definition.distribution.benchmark
        const ranges = extractMsRanges(getHint(taskName) ?? "")

        if (!benchmark) {
            checkedTasksWithoutBenchmark += 1
            for (const range of ranges) {
                mismatches.push(`${taskName}: hint says "${range.text}", but the task has no benchmark`)
            }
            continue
        }
        if (TASKS_WITH_MS_RANGE_HINT.includes(taskName) && ranges.length !== 1) {
            mismatches.push(`${taskName}: expected exactly one "a-b ms" range in the hint, found ${ranges.length}`)
        }

        for (const range of ranges) {
            checkedRanges += 1
            if (range.min !== benchmark.min || range.max !== benchmark.max) {
                mismatches.push(`${taskName}: hint says "${range.text}", benchmark is ${benchmark.min}-${benchmark.max}`)
            }
        }
    }

    assert.deepEqual(mismatches, [], `${sourceName}: result hints disagree with the benchmark in taskMetadata.ts`)
    // guards against the pattern silently matching nothing (e.g. after a
    // typographic change in the hints), which would make this test vacuous
    assert.ok(checkedRanges > 0, `${sourceName}: no result hint with an ms range was found for any benchmarked task`)
    // and against every task having a benchmark, which would leave the
    // no-benchmark rule without a case
    assert.ok(checkedTasksWithoutBenchmark > 0, `${sourceName}: no task without a benchmark was checked`)
}

test("extractMsRanges reads hyphen and en-dash ms ranges and ignores everything else", () => {
    assert.deepEqual(extractMsRanges("clearly positive (often 100-200 ms); larger values"), [
        { min: 100, max: 200, text: "100-200 ms" }
    ])
    assert.deepEqual(extractMsRanges("Typisch sind rund 20–50 ms."), [
        { min: 20, max: 50, text: "20–50 ms" }
    ])
    assert.deepEqual(extractMsRanges("often 100 ms or more"), [])
    assert.deepEqual(extractMsRanges("Lapses are very slow responses (RT ≥ 500 ms)"), [])
    assert.deepEqual(extractMsRanges("the 2-4-6 sequence; typically about 5-6 in adults; near 50%"), [])
})

test("the pinned tasks exist and have a benchmark", () => {
    for (const taskName of TASKS_WITH_MS_RANGE_HINT) {
        const definition = (taskDefinitions as Record<string, { distribution: { benchmark?: unknown } } | undefined>)[taskName]
        assert.ok(definition?.distribution.benchmark, `${taskName}: pinned in TASKS_WITH_MS_RANGE_HINT but has no benchmark in taskMetadata.ts`)
    }
})

test("a pinned task whose hint lost its ms range is reported", () => {
    assert.throws(
        () => assertHintRangesMatchBenchmarks("fixture", (taskName) => (
            taskName === "task_switching" ? "often 100 ms or more" : getTaskLibraryInfo(taskName)?.resultHint
        )),
        /task_switching: expected exactly one "a-b ms" range in the hint, found 0/
    )
})

test("a task without a benchmark whose hint states an ms range is reported", () => {
    const withoutBenchmark = Object.keys(taskDefinitions).find((taskName) => !taskDefinitions[taskName].distribution.benchmark)
    assert.ok(withoutBenchmark)
    assert.throws(
        () => assertHintRangesMatchBenchmarks("fixture", (taskName) => (
            taskName === withoutBenchmark ? "typically 300-500 ms" : getTaskLibraryInfo(taskName)?.resultHint
        )),
        new RegExp(`${withoutBenchmark}: hint says "300-500 ms", but the task has no benchmark`)
    )
})

test("English result hints (taskLibrary.ts) state the benchmark's ms range, and none without a benchmark", () => {
    assertHintRangesMatchBenchmarks("src/lib/tasks/taskLibrary.ts", (taskName) => getTaskLibraryInfo(taskName)?.resultHint)
})

test("German result hints (messages/de.json) state the benchmark's ms range, and none without a benchmark", () => {
    const hints = readMessageHints("de")
    assertHintRangesMatchBenchmarks("messages/de.json", (taskName) => hints[taskName])
})

// messages/en.json is what students actually see (taskLibrary.ts is only the
// fallback); this also catches a source edit without a generator run
test("English result hints (messages/en.json) state the benchmark's ms range, and none without a benchmark", () => {
    const hints = readMessageHints("en")
    assertHintRangesMatchBenchmarks("messages/en.json", (taskName) => hints[taskName])
})
