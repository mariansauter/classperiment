import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { computePrpSummary, type PrpEndRecord } from "../src/lib/tasks/psychologicalRefractoryPeriodLogic"
import { resultHintText, showsResultHint } from "../src/lib/tasks/resultHint"
import { computeSnarcSummary, type SnarcEndRecord } from "../src/lib/tasks/snarcLogic"
import { PRP_GENERATOR_VERSION, PRP_MATERIAL_VERSION, SNARC_GENERATOR_VERSION, SNARC_MATERIAL_VERSION } from "../src/lib/tasks/taskMetadata"
import { ALL_LOCALES, loadMerged } from "./helpers/messages"

// v0.20.0 (Batch 6 Lane G, pieces A and B): the task's result hint ("What
// does this result mean?") under a run's result. A task may leave it out
// for a run (TaskNode.resultHintFor, read through showsResultHint): snarc
// and the psychological refractory period do so for a skipped run, as
// their specifications say. The result page applies the rule on top of its
// hold until the reveal; /try shows the hint at once with the same markup
// (ease of retrieval and false consensus already show it themselves there).
// v0.29.0: the hint's text is the one of the run's settings (resultHintText:
// a settings variant, Posner cueing's central arrow, has its own), and the
// summary view gets the run's settings too.

const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8").replace(/^\uFEFF/, "")
const squash = (text: string) => text.replace(/\s+/g, " ").trim()

// the hint box of a page: from its condition to the line that closes the block
function hintBlock(source: string, condition: RegExp): { condition: string; markup: string; index: number } {
    const match = condition.exec(source)
    assert.ok(match, `condition ${condition}`)
    const rest = source.slice(match.index + match[0].length)
    const close = /\r?\n[ \t]*\)\}/.exec(rest)
    assert.ok(close)
    return { condition: match[0], markup: squash(rest.slice(0, close.index)), index: match.index }
}

const RESULT_CONDITION = /\{!holdOwnResult && resultHint && showsResultHint\(taskDef, stats\) && \(/
const TRY_CONDITION = /\{resultHint && !TASKS_WITH_OWN_SOLO_HINT\.has\(taskEntry\.taskName\) && showsResultHint\(taskRuntime, summary\) && \(/

test("resultHintText: the task's hint, or a settings variant's own hint where the task's rule says so", () => {
    const entry = { resultHint: "base", variantResultHint: "variant", variantResultHintFor: (config: Record<string, unknown>) => config.cueType === 1 }
    assert.equal(resultHintText(entry, { cueType: 1 }), "variant")
    assert.equal(resultHintText(entry, { cueType: 0 }), "base")
    assert.equal(resultHintText(entry, null), "base")
    assert.equal(resultHintText(entry, undefined), "base")
    // no variant text or no rule: the task's hint; no entry: nothing
    assert.equal(resultHintText({ resultHint: "base", variantResultHintFor: () => true }, {}), "base")
    assert.equal(resultHintText({ resultHint: "base", variantResultHint: "variant" }, { cueType: 1 }), "base")
    assert.equal(resultHintText({}, {}), "")
    assert.equal(resultHintText(null, {}), "")
})

test("showsResultHint: the hint stands without the function, without a summary and when the function says true; only false leaves it out", () => {
    const summary = { skipped: true }
    assert.equal(showsResultHint(undefined, summary), true)
    assert.equal(showsResultHint(null, summary), true)
    assert.equal(showsResultHint({}, summary), true)
    assert.equal(showsResultHint({ resultHintFor: () => true }, summary), true)
    assert.equal(showsResultHint({ resultHintFor: () => false }, summary), false)
    // the function gets the run's summary itself
    const seen: unknown[] = []
    assert.equal(showsResultHint({ resultHintFor: (value: { skipped: boolean }) => { seen.push(value); return value.skipped !== true } }, summary), false)
    assert.deepEqual(seen, [summary])
    assert.equal(seen[0], summary)
    // no summary (yet): the hint stands and the function is not asked
    let asked = 0
    const never = { resultHintFor: () => { asked += 1; return false } }
    assert.equal(showsResultHint(never, null), true)
    assert.equal(showsResultHint(never, undefined), true)
    assert.equal(asked, 0)
    // the module is import-free (the tests load it in node)
    assert.doesNotMatch(read("src/lib/tasks/resultHint.ts"), /^import /m)
})

test("the task definition type: resultHintFor is an optional function of the task's summary, next to heldViewFor", () => {
    const registry = read("src/lib/tasks/registry.ts")
    const node = registry.slice(registry.indexOf("export interface TaskNode<"), registry.indexOf("// Global Registry Mapping"))
    assert.match(node, /\n {4}heldViewFor\?: \(summary: SummaryType\) => boolean\r?\n(?: {4}\/\/[^\n]*\r?\n)+ {4}resultHintFor\?: \(summary: SummaryType\) => boolean\r?\n/)
    // the runtime copy of a task keeps it (localizeTaskNode spreads the task)
    assert.match(read("src/lib/tasks/runtimeLocalization.tsx"), /return \{\s*\.\.\.task,/)
})

test("the result page: the same hint box under the result, held until the reveal as before, now also by the task's rule", () => {
    const page = read("src/app/_screens/result-page.tsx")
    assert.match(page, /import \{ resultHintText, showsResultHint \} from "@\/lib\/tasks\/resultHint"/)
    assert.match(page, /const resultHint = resultHintText\(taskEntry, activeConfig\.config\)/)
    const block = hintBlock(page, RESULT_CONDITION)
    assert.equal(block.markup, squash(`
        <div className="rounded-2xl border border-border/80 bg-muted/20 px-4 py-3">
            <div className="text-sm font-medium text-foreground">{t("resultCard.explainTitle")}</div>
            <p className="mt-1 text-sm leading-relaxed text-foreground/75">{resultHint}</p>
        </div>
    `))
    // one hint box, after the result (the held line, the held view or the task's own view)
    assert.equal(page.split("{resultHint}").length, 2)
    assert.ok(page.indexOf("<TaskSummaryView summary={stats} shared={shareSummary} config={activeConfig.config} />") < block.index)
    assert.ok(block.index < page.indexOf("<InfoDisclosure title={t(\"glossary.title\")}>"))
    // the rule sees the summary the page computed and the task's runtime definition
    assert.match(page, /const taskDef = activeConfig \? getTask\(activeConfig\.taskName\) : null/)
    assert.match(page, /const stats: any = useMemo\(/)
})

test("/try: the result hint under the result with the result page's markup and rule, at once (no hold), before the benchmark note", () => {
    const page = read("src/app/_screens/try-task-page.tsx")
    assert.match(page, /import \{ resultHintText, showsResultHint \} from "@\/lib\/tasks\/resultHint"/)
    assert.match(page, /const resultHint = resultHintText\(taskEntry, config\)/)
    assert.match(page, /const tResult = useTranslations\("pages\.result"\)/)
    const block = hintBlock(page, TRY_CONDITION)
    const resultPage = hintBlock(read("src/app/_screens/result-page.tsx"), RESULT_CONDITION)
    // the same markup and classes; only the translator's name differs
    assert.equal(block.markup, resultPage.markup.replace('{t("resultCard.explainTitle")}', '{tResult("resultCard.explainTitle")}'))
    assert.doesNotMatch(block.condition, /hold/i)
    // under the summary view of the finished run, before the benchmark note and the buttons
    const view = page.indexOf("<TaskSummaryView summary={summary} config={config} />")
    assert.ok(view > 0 && view < block.index)
    // v0.29.0: the band of the run's settings (getTaskHeadline), still after the hint
    assert.ok(page.indexOf("{benchmark && (() => {") > 0)
    assert.ok(block.index < page.indexOf("{benchmark && (() => {"))
    assert.ok(block.index < page.indexOf("{t(\"summary.tryAgainButton\")}"))
    assert.equal(page.split("{resultHint}").length, 2)
    // the title the page borrows from the result page exists in both languages
    for (const locale of ALL_LOCALES) {
        const messages = loadMerged(locale)
        assert.ok(String(messages.pages.result.resultCard.explainTitle).length > 0, locale)
    }
})

test("/try: ease of retrieval and false consensus keep their own hint box on a solo run (no second box); no other task renders the hint itself", () => {
    const page = read("src/app/_screens/try-task-page.tsx")
    const set = /const TASKS_WITH_OWN_SOLO_HINT: ReadonlySet<string> = new Set\(\[([^\]]*)\]\)/.exec(page)
    assert.ok(set)
    const listed = [...set[1].matchAll(/"([a-z_]+)"/g)].map((match) => match[1])
    assert.deepEqual(listed, ["ease_of_retrieval", "false_consensus"])
    // both still show the hint in their own view while no class shares the run
    const ownHint: Record<string, RegExp> = {
        ease_of_retrieval: /\{solo && \([\s\S]*?t\("tasks\.library\.ease_of_retrieval\.resultHint"\)/,
        false_consensus: /\{solo && \([\s\S]*?tLibrary\("resultHint"\)/
    }
    for (const task of listed) {
        const source = read(`src/lib/tasks/${task}.tsx`)
        assert.match(source, /const solo = shared === undefined/, task)
        assert.match(source, ownHint[task], task)
    }
    // every other task leaves the hint to the pages
    const taskDir = path.resolve(process.cwd(), "src/lib/tasks")
    const rendering = fs.readdirSync(taskDir)
        .filter((file) => file.endsWith(".tsx"))
        .filter((file) => /resultHint"\)|\.resultHint\b/.test(fs.readFileSync(path.join(taskDir, file), "utf8")))
        .map((file) => file.replace(/\.tsx$/, ""))
    assert.deepEqual(rendering.sort(), listed)
})

// --- the two opt-ins --------------------------------------------------------------------

function snarcEnd(overrides: Partial<SnarcEndRecord>): SnarcEndRecord {
    return {
        kind: "end", skipped: false, endedEarly: false, abortPhase: null, repeat: false, seed: 7,
        generatorVersion: SNARC_GENERATOR_VERSION, materialVersion: SNARC_MATERIAL_VERSION, firstMapping: "evenLeft",
        uiLanguage: "en", devicePixelRatio: 1, windowBlurs: 0, durationSec: 300, practiceRounds: [1, 1], measurements: [],
        ...overrides
    }
}

function prpEnd(overrides: Partial<PrpEndRecord>): PrpEndRecord {
    return {
        kind: "end", skipped: false, endedEarly: false, abortPhase: null, repeat: false, seed: 4242,
        generatorVersion: PRP_GENERATOR_VERSION, materialVersion: PRP_MATERIAL_VERSION, uiLanguage: "en",
        devicePixelRatio: 1, windowBlurs: 0, durationSec: 250, measurements: [],
        ...overrides
    }
}

// the opt-in line of a task module, as a function (one line in the task's definition)
function optIn(file: string, node: string): (summary: unknown) => boolean {
    const source = read(file)
    const definition = source.slice(source.indexOf(`export const ${node}: TaskNode<`))
    const lines = definition.split(/\r?\n/).filter((line) => line.includes("resultHintFor"))
    assert.deepEqual(lines, ["    resultHintFor: (summary) => summary.skipped !== true,"], file)
    const body = /resultHintFor: (\(summary\) => [^,]+),/.exec(lines[0])![1]
    // the arrow function as written, without its type annotation (there is none)
    return new Function(`return ${body}`)() as (summary: unknown) => boolean
}

test("the opt-ins: snarc and the psychological refractory period leave the hint out for a skipped run only; an ended and a complete run keep it, as their specifications say", () => {
    const snarc = optIn("src/lib/tasks/snarc.tsx", "snarcTask")
    const skipped = computeSnarcSummary([snarcEnd({ skipped: true, practiceRounds: [0, 0] })])
    const ended = computeSnarcSummary([snarcEnd({ endedEarly: true, abortPhase: "block1" })])
    const complete = computeSnarcSummary([snarcEnd({})])
    assert.deepEqual([skipped.skipped, ended.skipped, ended.endedEarly, complete.skipped, complete.endedEarly], [true, false, true, false, false])
    assert.deepEqual([skipped, ended, complete].map((summary) => showsResultHint({ resultHintFor: snarc }, summary)), [false, true, true])

    const prp = optIn("src/lib/tasks/psychological_refractory_period.tsx", "psychologicalRefractoryPeriodTask")
    const prpSkipped = computePrpSummary([prpEnd({ skipped: true })])
    const prpEnded = computePrpSummary([prpEnd({ endedEarly: true, abortPhase: "block1" })])
    const prpComplete = computePrpSummary([prpEnd({})])
    assert.deepEqual([prpSkipped.skipped, prpEnded.skipped, prpEnded.endedEarly, prpComplete.skipped], [true, false, true, false])
    assert.deepEqual([prpSkipped, prpEnded, prpComplete].map((summary) => showsResultHint({ resultHintFor: prp }, summary)), [false, true, true])

    // the specifications' rule for the personal result (55: entry_55.md; 46: Batch 5 entry_46.md)
    for (const view of [read("src/lib/tasks/snarc.tsx"), read("src/lib/tasks/psychological_refractory_period.tsx")]) {
        assert.match(view, /\{summary\.skipped \? \(/)
        assert.match(view, /: summary\.endedEarly \? \(/)
    }
})
