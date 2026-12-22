// Prints how far a locale's runtime copy is, per task, against the English
// template (src/lib/tasks/runtimeCopy/_template/en.json): missing keys, stale
// keys (in the dictionary but no longer in the template, i.e. the English text
// changed), values identical to English, values identical to the German text
// of the same key (a German word left in a French or Spanish file), keys whose
// digits differ from the value's, the fragment keys (parts of a sentence split by code), and whether
// the block is complete (the rule of the generated manifest, from
// src/lib/tasks/runtimeCopy/coverage.ts; every locale but de is measured
// against the German copy there). Writes nothing; stdout only.
//
// usage: npx tsx scripts/i18n/runtimeCopyReport.ts <locale> [--all]
//        (--all lists every key; without it at most 12 per list and task)

import fs from "node:fs"
import path from "node:path"

import { MATERIAL_INDEX } from "../../src/lib/tasks/material/languages"
import {
    TEMPLATE_SECTIONS,
    codeCopyHasLocale,
    computeCompleteness,
    isCodeCopyTask,
    sharedMissing,
    taskMissing,
    type CodeCopyLanguages,
    type RuntimeCopyTemplate,
    type RuntimeCopyTemplateSection
} from "../../src/lib/tasks/runtimeCopy/coverage"
import type { LocaleRuntimeCopy, RuntimeSection, RuntimeSectionCopy, TaskRuntimeCopyEntry } from "../../src/lib/tasks/runtimeCopy/types"

export interface RuntimeCopyKeyRef {
    section: RuntimeSection
    key: string
}

export interface RuntimeCopyBlockReport {
    name: string
    hasFile: boolean
    complete: boolean
    // a task whose copy is in code and has no copy in this locale: never
    // complete, it stays English (src/lib/tasks/runtimeCopy/coverage.ts)
    codeCopyWithoutLocale: boolean
    missing: RuntimeCopyKeyRef[]
    stale: RuntimeCopyKeyRef[]
    identical: RuntimeCopyKeyRef[]
    // the value equals the reference (German) text of the same key and differs
    // from the English key: a German word carried over, or a true cognate
    sameAsReference: Array<RuntimeCopyKeyRef & { value: string }>
    digitMismatch: Array<RuntimeCopyKeyRef & { value: string }>
    fragments: Array<RuntimeCopyKeyRef & { translated: boolean }>
}

export interface RuntimeCopyReport {
    locale: string
    sharedComplete: boolean
    shared: RuntimeCopyBlockReport
    tasks: RuntimeCopyBlockReport[]
    completeCount: number
}

function digitsOf(text: string): string {
    return (text.match(/\d+/g) ?? []).sort().join(" ")
}

function pairs(section: RuntimeSectionCopy | undefined): Array<[string, string]> {
    return [...Object.entries(section?.exact ?? {}), ...Object.entries(section?.substring ?? {})]
}

function referenceValue(section: RuntimeSectionCopy | undefined, key: string): string | undefined {
    if (Object.prototype.hasOwnProperty.call(section?.exact ?? {}, key)) return section?.exact?.[key]
    if (Object.prototype.hasOwnProperty.call(section?.substring ?? {}, key)) return section?.substring?.[key]
    return undefined
}

function hasKey(section: RuntimeSectionCopy | undefined, key: string): boolean {
    return Object.prototype.hasOwnProperty.call(section?.exact ?? {}, key) || Object.prototype.hasOwnProperty.call(section?.substring ?? {}, key)
}

function blockReport(
    name: string,
    hasFile: boolean,
    complete: boolean,
    missing: Record<RuntimeSection, string[]>,
    templateSections: Record<RuntimeSection, RuntimeCopyTemplateSection> | undefined,
    own: Partial<Record<RuntimeSection, RuntimeSectionCopy>> | undefined,
    referenceOwn?: Partial<Record<RuntimeSection, RuntimeSectionCopy>>
): RuntimeCopyBlockReport {
    const report: RuntimeCopyBlockReport = { name, hasFile, complete, codeCopyWithoutLocale: false, missing: [], stale: [], identical: [], sameAsReference: [], digitMismatch: [], fragments: [] }
    for (const section of TEMPLATE_SECTIONS) {
        for (const key of missing[section]) report.missing.push({ section, key })
        const templateSection = templateSections?.[section] ?? {}
        for (const [key, value] of pairs(own?.[section])) {
            if (!Object.prototype.hasOwnProperty.call(templateSection, key)) report.stale.push({ section, key })
            if (value === key) report.identical.push({ section, key })
            else if (referenceOwn && referenceValue(referenceOwn[section], key) === value) report.sameAsReference.push({ section, key, value })
            if (digitsOf(key) !== digitsOf(value)) report.digitMismatch.push({ section, key, value })
        }
        for (const key of Object.keys(templateSection)) {
            if (key !== key.trim()) report.fragments.push({ section, key, translated: hasKey(own?.[section], key) })
        }
    }
    return report
}

// the material languages per task, from the generated material index (the
// generator reads the same file)
export function materialLanguagesByTask(): Record<string, readonly string[]> {
    return Object.fromEntries(Object.entries(MATERIAL_INDEX).map(([taskName, entry]) => [taskName, entry.languages]))
}

export function materialVersionsByTask(): Record<string, readonly string[]> {
    return Object.fromEntries(Object.entries(MATERIAL_INDEX).map(([taskName, entry]) => [taskName, entry.versions]))
}

// reference: the reference locale's copy (de) for every other locale, so the
// report and the generated manifest apply the same rule
export function buildRuntimeCopyReport(
    template: RuntimeCopyTemplate,
    copy: LocaleRuntimeCopy,
    locale: string,
    reference?: LocaleRuntimeCopy,
    materialLanguages: Readonly<Record<string, readonly string[]>> = materialLanguagesByTask(),
    materialVersions: Readonly<Record<string, readonly string[]>> = materialVersionsByTask()
): RuntimeCopyReport {
    const codeCopy: CodeCopyLanguages = { locale, materialLanguages, materialVersions }
    const { sharedComplete, complete } = computeCompleteness(template, copy, reference, codeCopy)
    const sharedHasPairs = TEMPLATE_SECTIONS.some((section) => pairs(copy.shared?.[section]).length > 0)
    const shared = blockReport("_shared", sharedHasPairs, sharedComplete, sharedMissing(template, copy, reference), template._shared, copy.shared, reference?.shared)
    const tasks = Object.keys(template.tasks).map((taskName) => {
        const entry: TaskRuntimeCopyEntry | undefined = copy.tasks?.[taskName]
        const block = blockReport(taskName, entry !== undefined, complete.includes(taskName), taskMissing(template, copy, taskName, reference), template.tasks[taskName], entry, reference?.tasks?.[taskName])
        block.codeCopyWithoutLocale = reference !== undefined && isCodeCopyTask(template, taskName, codeCopy) && !codeCopyHasLocale(taskName, codeCopy)
        return block
    })
    return { locale, sharedComplete, shared, tasks, completeCount: complete.length }
}

function list(lines: string[], label: string, refs: Array<RuntimeCopyKeyRef & { value?: string; translated?: boolean }>, limit: number) {
    if (refs.length === 0) return
    lines.push(`  ${label} (${refs.length}):`)
    for (const ref of refs.slice(0, limit)) {
        const extra = ref.value !== undefined ? ` -> ${JSON.stringify(ref.value)}` : ref.translated !== undefined ? (ref.translated ? " (translated)" : "") : ""
        lines.push(`    [${ref.section}] ${JSON.stringify(ref.key)}${extra}`)
    }
    if (refs.length > limit) lines.push(`    ... ${refs.length - limit} more (--all lists them)`)
}

export function formatRuntimeCopyReport(report: RuntimeCopyReport, limit = 12): string {
    const lines: string[] = [`Runtime copy report: ${report.locale} (${report.tasks.length} tasks in the English template)`]
    for (const block of [report.shared, ...report.tasks]) {
        lines.push(
            `${block.name}: complete ${block.complete ? "yes" : "no"}; file ${block.hasFile ? "yes" : "no"}; missing ${block.missing.length}, stale ${block.stale.length}, identical ${block.identical.length}, digit mismatch ${block.digitMismatch.length}, fragment keys ${block.fragments.length}` +
                (block.codeCopyWithoutLocale ? `; copy in code without ${report.locale}: stays English` : "")
        )
        list(lines, "missing", block.missing, limit)
        list(lines, "stale (not in the template)", block.stale, limit)
        list(lines, "identical to English", block.identical, limit)
        list(lines, "same as the German text (a German word left over, or a cognate)", block.sameAsReference, limit)
        list(lines, "digits differ", block.digitMismatch, limit)
        list(lines, "fragment keys", block.fragments, limit)
    }
    const sameAsReference = [report.shared, ...report.tasks].reduce((sum, block) => sum + block.sameAsReference.length, 0)
    if (sameAsReference > 0) lines.push(`Same as the German text: ${sameAsReference} values (listed per block above)`)
    lines.push(`Complete: ${report.completeCount} of ${report.tasks.length} task blocks; shared table complete: ${report.sharedComplete ? "yes" : "no"}`)
    return `${lines.join("\n")}\n`
}

export const TEMPLATE_FILE = path.join("src", "lib", "tasks", "runtimeCopy", "_template", "en.json")

export function readTemplate(root: string = process.cwd()): RuntimeCopyTemplate {
    return JSON.parse(fs.readFileSync(path.join(root, TEMPLATE_FILE), "utf8").replace(/^\ufeff/, "")) as RuntimeCopyTemplate
}

// the files of src/lib/tasks/runtimeCopy/<locale>/ (needs a TS-aware require: tsx)
function readLocaleFromDisk(root: string, locale: string): LocaleRuntimeCopy {
    const dir = path.join(root, "src", "lib", "tasks", "runtimeCopy", locale)
    const copy: LocaleRuntimeCopy = { shared: { instructions: {}, runner: {}, summary: {} }, tasks: {} }
    if (!fs.existsSync(dir)) return copy
    for (const file of fs.readdirSync(dir).filter((name) => name.endsWith(".ts")).sort()) {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const loaded = require(path.join(dir, file)) as { default: unknown }
        if (file === "_shared.ts") copy.shared = loaded.default as LocaleRuntimeCopy["shared"]
        else copy.tasks[file.slice(0, -3)] = loaded.default as TaskRuntimeCopyEntry
    }
    return copy
}

if (require.main === module) {
    const locale = process.argv.slice(2).find((arg) => !arg.startsWith("--"))
    if (!locale) {
        console.error("usage: npx tsx scripts/i18n/runtimeCopyReport.ts <locale> [--all]")
        process.exitCode = 2
    } else {
        const root = process.cwd()
        const reference = locale === "de" ? undefined : readLocaleFromDisk(root, "de")
        const report = buildRuntimeCopyReport(readTemplate(root), readLocaleFromDisk(root, locale), locale, reference)
        process.stdout.write(formatRuntimeCopyReport(report, process.argv.includes("--all") ? Number.POSITIVE_INFINITY : 12))
    }
}
