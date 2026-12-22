// Writes the English template of the task runtime copy,
// src/lib/tasks/runtimeCopy/_template/en.json: per task and section every
// English text a translator has to cover, with context. The union of
//   (a) the strings the static extractor finds in the task's module
//       (scripts/i18n/runtimeStrings.ts; locale-neutral strings left out),
//       placed in the section(s) whose German table covers them, SummaryView
//       strings in "summary";
//   (b) every key of the German dictionary (src/lib/tasks/runtimeCopy/de/),
//       which adds the keys assembled at runtime and the configuration-
//       specific numbers the extractor cannot see.
// Each entry: { de: the German text as a reference, kind: [fragment,
// has-digits, attribute, summary, substring], extracted: found in the module }.
// Deterministic (sorted, one entry per line); never edit the file by hand.
// tests/runtimeCopyTemplate.test.ts asserts that a run changes nothing.
//
// usage: npx tsx scripts/i18n/runtimeCopyTemplate.ts            (writes)
//        npx tsx scripts/i18n/runtimeCopyTemplate.ts --check    (exit 1 when stale)
// then:  node scripts/i18n/generateRuntimeCopyIndex.cjs        (the manifest)

import fs from "node:fs"
import path from "node:path"

import { taskDefinitions } from "../../src/lib/tasks/taskMetadata"
import { applyRuntimeReplacements } from "../../src/lib/tasks/runtimeCopy/apply"
import {
    TEMPLATE_SECTIONS,
    isKeyCovered,
    mergeSection,
    type MergedSection,
    type RuntimeCopyTemplate,
    type RuntimeCopyTemplateEntry,
    type RuntimeCopyTemplateSection,
    type RuntimeCopyTemplateTask
} from "../../src/lib/tasks/runtimeCopy/coverage"
import { STATIC_RUNTIME_COPY } from "../../src/lib/tasks/runtimeCopy/locales"
import type { LocaleRuntimeCopy, RuntimeReplacementTable, RuntimeSection } from "../../src/lib/tasks/runtimeCopy/types"
import { extractAllRuntimeStrings, isLocaleNeutral, type ExtractedTaskStrings } from "./runtimeStrings"

export const TEMPLATE_PATH = path.join("src", "lib", "tasks", "runtimeCopy", "_template", "en.json")
export const REFERENCE_LOCALE = "de"

function asTable(merged: MergedSection): RuntimeReplacementTable {
    return {
        exact: merged.exact,
        substringEntries: Object.entries(merged.substring).sort(([left], [right]) => right.length - left.length)
    }
}

function kinds(key: string, flags: { attribute?: boolean; summary?: boolean; substring?: boolean }): string[] {
    const result: string[] = []
    if (key !== key.trim()) result.push("fragment")
    if (/\d/.test(key)) result.push("has-digits")
    if (flags.attribute) result.push("attribute")
    if (flags.summary) result.push("summary")
    if (flags.substring) result.push("substring")
    return result
}

interface Draft {
    de: string | null
    attribute: boolean
    summary: boolean
    substring: boolean
    extracted: boolean
}

function emptyDrafts(): Record<RuntimeSection, Map<string, Draft>> {
    return { instructions: new Map(), runner: new Map(), summary: new Map() }
}

function addDraft(map: Map<string, Draft>, key: string, patch: Partial<Draft>) {
    const current = map.get(key) ?? { de: null, attribute: false, summary: false, substring: false, extracted: false }
    map.set(key, {
        // the dictionary's own value wins over the rendered text of an extracted string
        de: current.de ?? patch.de ?? null,
        attribute: current.attribute || Boolean(patch.attribute),
        summary: current.summary || Boolean(patch.summary),
        substring: current.substring || Boolean(patch.substring),
        extracted: current.extracted || Boolean(patch.extracted)
    })
}

function finish(drafts: Record<RuntimeSection, Map<string, Draft>>): Record<RuntimeSection, RuntimeCopyTemplateSection> {
    const result = {} as Record<RuntimeSection, RuntimeCopyTemplateSection>
    for (const section of TEMPLATE_SECTIONS) {
        const entries: RuntimeCopyTemplateSection = {}
        for (const key of [...drafts[section].keys()].sort()) {
            const draft = drafts[section].get(key) as Draft
            entries[key] = { de: draft.de, kind: kinds(key, draft), extracted: draft.extracted } satisfies RuntimeCopyTemplateEntry
        }
        result[section] = entries
    }
    return result
}

// (b): the dictionary's own keys of one block (task or shared)
function addDictionaryKeys(drafts: Record<RuntimeSection, Map<string, Draft>>, block: Partial<Record<RuntimeSection, { exact?: Record<string, string>; substring?: Record<string, string> }>> | undefined) {
    for (const section of TEMPLATE_SECTIONS) {
        for (const [key, value] of Object.entries(block?.[section]?.exact ?? {})) addDraft(drafts[section], key, { de: value })
        for (const [key, value] of Object.entries(block?.[section]?.substring ?? {})) addDraft(drafts[section], key, { de: value, substring: true })
    }
}

// (a): the extracted strings, placed where the German table covers them
function addExtracted(drafts: Record<RuntimeSection, Map<string, Draft>>, extracted: ExtractedTaskStrings, merged: (section: RuntimeSection) => MergedSection) {
    // A section whose table has the string as a key of its own wins: the
    // string is placed only there. Only a string no section has as a key goes
    // to every section whose substring keys occur in it. Before v0.23 a string
    // with an exact pair in one section was also placed in every other section
    // where a substring key merely occurs in it, with that section's
    // substring rewrite as its German reference (digit_span's runner sentence
    // "... A new sequence of the same length follows." got a summary entry
    // "... sequence von the same length ..." from the summary's " of ").
    const ownKey = (value: string, section: RuntimeSection) => {
        const table = merged(section)
        return Object.prototype.hasOwnProperty.call(table.exact, value) || Object.prototype.hasOwnProperty.call(table.substring, value)
    }
    const place = (value: string, onlySummary: boolean) => {
        if (isLocaleNeutral(value)) return
        const owning = onlySummary ? [] : TEMPLATE_SECTIONS.filter((section) => ownKey(value, section))
        const sections = onlySummary ? (["summary"] as RuntimeSection[]) : owning.length > 0 ? owning : TEMPLATE_SECTIONS.filter((section) => isKeyCovered(value, merged(section)))
        const flags = { attribute: extracted.attributeStrings.has(value), summary: extracted.summaryStrings.has(value), extracted: true }
        if (sections.length === 0) {
            // no German entry anywhere (the smoke gate fails on it): list it for the runner
            addDraft(drafts.runner, value, flags)
            return
        }
        for (const section of sections) {
            addDraft(drafts[section], value, { ...flags, de: applyRuntimeReplacements(value, asTable(merged(section))) })
        }
    }
    for (const value of extracted.staticStrings) place(value, false)
    for (const value of extracted.summaryStrings) place(value, true)
}

export function buildRuntimeCopyTemplate(root: string = process.cwd(), reference: LocaleRuntimeCopy = STATIC_RUNTIME_COPY[REFERENCE_LOCALE]): RuntimeCopyTemplate {
    const extractedAll = extractAllRuntimeStrings(root)
    const byTask = new Map<string, ExtractedTaskStrings>()
    const shared: ExtractedTaskStrings[] = []
    for (const entry of extractedAll) {
        if (entry.taskName === "__shared__") shared.push(entry)
        else byTask.set(entry.taskName, entry)
    }

    const sharedDrafts = emptyDrafts()
    addDictionaryKeys(sharedDrafts, reference.shared)
    for (const entry of shared) addExtracted(sharedDrafts, entry, (section) => mergeSection(reference.shared[section], undefined))

    const tasks: Record<string, RuntimeCopyTemplateTask> = {}
    for (const taskName of Object.keys(taskDefinitions).sort()) {
        const drafts = emptyDrafts()
        const block = reference.tasks[taskName]
        addDictionaryKeys(drafts, block)
        const extracted = byTask.get(taskName)
        if (extracted) addExtracted(drafts, extracted, (section) => mergeSection(reference.shared[section], block?.[section]))
        tasks[taskName] = { file: extracted ? extracted.fileName : null, ...finish(drafts) }
    }

    return {
        _meta: {
            generatedBy: "scripts/i18n/runtimeCopyTemplate.ts",
            reference: REFERENCE_LOCALE,
            keys: "whole raw text-node values: untrimmed, whitespace-sensitive, numbers written out, no placeholders",
            kinds: "fragment = part of a sentence split by code (keep the spaces); has-digits = a number from the default settings; attribute = aria-label, title, placeholder or alt; summary = the result view; substring = replaced inside every text of the section",
            readme: "scripts/i18n/README.md"
        },
        _shared: finish(sharedDrafts),
        tasks
    }
}

function renderSection(lines: string[], indent: string, name: string, section: RuntimeCopyTemplateSection, last: boolean) {
    const keys = Object.keys(section)
    if (keys.length === 0) {
        lines.push(`${indent}${JSON.stringify(name)}: {}${last ? "" : ","}`)
        return
    }
    lines.push(`${indent}${JSON.stringify(name)}: {`)
    keys.forEach((key, index) => {
        lines.push(`${indent}  ${JSON.stringify(key)}: ${JSON.stringify(section[key])}${index < keys.length - 1 ? "," : ""}`)
    })
    lines.push(`${indent}}${last ? "" : ","}`)
}

// one entry per line, LF; the caller adapts the line endings to the file
export function renderRuntimeCopyTemplate(template: RuntimeCopyTemplate): string {
    const lines: string[] = ["{"]
    lines.push(`  "_meta": ${JSON.stringify(template._meta)},`)
    lines.push("  \"_shared\": {")
    TEMPLATE_SECTIONS.forEach((section, index) => renderSection(lines, "    ", section, template._shared[section], index === TEMPLATE_SECTIONS.length - 1))
    lines.push("  },")
    lines.push("  \"tasks\": {")
    const taskNames = Object.keys(template.tasks)
    taskNames.forEach((taskName, taskIndex) => {
        const task = template.tasks[taskName]
        lines.push(`    ${JSON.stringify(taskName)}: {`)
        lines.push(`      "file": ${JSON.stringify(task.file)},`)
        TEMPLATE_SECTIONS.forEach((section, index) => renderSection(lines, "      ", section, task[section], index === TEMPLATE_SECTIONS.length - 1))
        lines.push(`    }${taskIndex < taskNames.length - 1 ? "," : ""}`)
    })
    lines.push("  }")
    lines.push("}")
    return `${lines.join("\n")}\n`
}

// the rendered template with the line endings of the file on disk (LF for a new file)
export function templateText(root: string = process.cwd()): { filePath: string; existing: string | null; text: string } {
    const filePath = path.join(root, TEMPLATE_PATH)
    const existing = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : null
    const rendered = renderRuntimeCopyTemplate(buildRuntimeCopyTemplate(root))
    const text = existing !== null && existing.includes("\r\n") ? rendered.replace(/\n/g, "\r\n") : rendered
    return { filePath, existing, text }
}

if (require.main === module) {
    const { filePath, existing, text } = templateText()
    if (process.argv.includes("--check")) {
        if (existing !== text) {
            console.error(`${TEMPLATE_PATH} is stale: run npx tsx scripts/i18n/runtimeCopyTemplate.ts`)
            process.exitCode = 1
        }
    } else if (existing === text) {
        console.log(`${TEMPLATE_PATH} up to date`)
    } else {
        fs.mkdirSync(path.dirname(filePath), { recursive: true })
        fs.writeFileSync(filePath, text, "utf8")
        console.log(`wrote ${TEMPLATE_PATH}`)
    }
}
