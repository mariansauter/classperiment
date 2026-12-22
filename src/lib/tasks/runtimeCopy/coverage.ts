import type { LocaleRuntimeCopy, RuntimeSection, RuntimeSectionCopy } from "./types"

// When is a locale's runtime copy complete? Shared by the index generator
// (scripts/i18n/generateRuntimeCopyIndex.cjs, which evaluates this file in a
// vm: no runtime imports here, type imports only) and the report
// (scripts/i18n/runtimeCopyReport.ts), so the manifest and the report never
// disagree.
//
// A key of the English template (_template/en.json) is covered in a task's
// section when the locale's shared table merged with the task's block has it
// as an exact or a substring key. Otherwise it depends on the locale:
// - the reference locale (de, no reference passed): a substring key of the
//   table occurring in it is enough (as the smoke coverage gate counts it);
// - every other locale (the reference's copy passed): the substring keys
//   occurring in it must leave no letter of it English, or the locale must
//   have every substring key the reference uses inside it while the reference
//   has no own key for it either (the same pieces as German). A shared
//   "Trial " alone therefore never makes a whole sentence count as covered.
// The shared table is complete
// when it covers every shared template key; a task block is complete when the
// shared table is complete and every template key of the task is covered. A
// task without a file (an intentionally empty block, endowment_hypothetical)
// is complete as soon as the shared table covers its keys.
//
// Tasks whose copy is in code (X2): a task whose template entry has no key at
// all and whose material carries no version renders its texts from a copy
// table in its runner per material language; a dictionary can only add the
// shared table's strings. For the reference locale nothing changes. Every
// other locale: such a task is complete only when its code copy has the
// locale, i.e. its material has a variant in that language or its base
// language (codeCopy.materialLanguages, from the generated material index).
// Otherwise it is not complete, the all-or-nothing rule gives it the empty
// table, and the page stays wholly English instead of mixing shared strings
// into the English code copy. Without codeCopy such a task is never complete
// for a locale other than the reference.
// Since v0.23 no task matches: stroop_short, left_right and hearts_and_flowers
// render English copy that their blocks translate like every other task (the
// stimulus words stay in per-language tables in codeCopyWords.ts, STROOP_WORDS,
// LEFT_RIGHT_WORDS and HEARTS_WORDS, and follow the material language), and
// endowment_hypothetical's material derives its German interface texts from
// its block. The rule stays as the guard for a runner that keeps its copy in
// code again.

export const TEMPLATE_SECTIONS: RuntimeSection[] = ["instructions", "runner", "summary"]

export interface RuntimeCopyTemplateEntry {
    // the German text as a reference (what the German page shows)
    de: string | null
    // fragment | has-digits | attribute | summary | substring
    kind: string[]
    // found by the static extractor in the task's module (false: a key only
    // the German dictionary has, e.g. assembled at runtime or from a helper)
    extracted: boolean
}

export type RuntimeCopyTemplateSection = Record<string, RuntimeCopyTemplateEntry>

export interface RuntimeCopyTemplateTask {
    file: string | null
    instructions: RuntimeCopyTemplateSection
    runner: RuntimeCopyTemplateSection
    summary: RuntimeCopyTemplateSection
}

export interface RuntimeCopyTemplate {
    _meta: Record<string, string>
    _shared: Record<RuntimeSection, RuntimeCopyTemplateSection>
    tasks: Record<string, RuntimeCopyTemplateTask>
}

export interface MergedSection {
    exact: Record<string, string>
    substring: Record<string, string>
}

function own(record: Record<string, string> | undefined, key: string): boolean {
    return record !== undefined && Object.prototype.hasOwnProperty.call(record, key)
}

export function mergeSection(shared: RuntimeSectionCopy | undefined, task: RuntimeSectionCopy | undefined): MergedSection {
    return {
        exact: { ...(shared?.exact ?? {}), ...(task?.exact ?? {}) },
        substring: { ...(shared?.substring ?? {}), ...(task?.substring ?? {}) }
    }
}

const LETTER = new RegExp("\\p{L}", "u")

function containedSubstringKeys(key: string, substring: Record<string, string>): string[] {
    return Object.keys(substring).filter((substringKey) => substringKey.length > 0 && key.includes(substringKey))
}

// true when the substring keys occurring in the key (longest first, as the
// rewrite applies them) leave none of its letters in English
function substringsCoverLetters(key: string, keys: string[]): boolean {
    let rest = key
    for (const substringKey of [...keys].sort((left, right) => right.length - left.length)) {
        if (rest.includes(substringKey)) rest = rest.split(substringKey).join("\u0000")
    }
    return !LETTER.test(rest)
}

export function isKeyCovered(key: string, table: MergedSection, reference?: MergedSection): boolean {
    if (own(table.exact, key) || own(table.substring, key)) return true
    const contained = containedSubstringKeys(key, table.substring)
    if (contained.length === 0) return false
    if (!reference) return true
    if (substringsCoverLetters(key, contained)) return true
    if (own(reference.exact, key) || own(reference.substring, key)) return false
    const referenceContained = containedSubstringKeys(key, reference.substring)
    return referenceContained.length > 0 && referenceContained.every((substringKey) => own(table.substring, substringKey))
}

export function missingInSection(templateSection: RuntimeCopyTemplateSection, table: MergedSection, reference?: MergedSection): string[] {
    return Object.keys(templateSection).filter((key) => !isKeyCovered(key, table, reference))
}

// reference: the reference locale's copy (de) when checking any other locale
export function sharedMissing(template: RuntimeCopyTemplate, copy: LocaleRuntimeCopy, reference?: LocaleRuntimeCopy): Record<RuntimeSection, string[]> {
    const result = {} as Record<RuntimeSection, string[]>
    for (const section of TEMPLATE_SECTIONS) {
        result[section] = missingInSection(
            template._shared[section] ?? {},
            mergeSection(copy.shared?.[section], undefined),
            reference ? mergeSection(reference.shared?.[section], undefined) : undefined
        )
    }
    return result
}

// Keys of a German block that are stimuli of the task's English material (answer
// options, table headings and cell values the material shows). The German
// material takes its German from the block (runtimeCopy/german.ts), which puts
// these keys into the template; every other locale shows the material of its
// material language and must not translate them (the stimulus guard in
// tests/runtimeCopyStimulusProtection.test.ts forbids such a key), so they do
// not count as missing there. The same test keeps this list equal to the keys
// it finds.
export const MATERIAL_ONLY_KEYS: Readonly<Record<string, readonly string[]>> = {
    anchoring: ["Smaller", "Larger"],
    mouselab_search: ["Price", "Travel", "2.80"]
}

function materialOnly(taskName: string, key: string): boolean {
    return Object.prototype.hasOwnProperty.call(MATERIAL_ONLY_KEYS, taskName) && MATERIAL_ONLY_KEYS[taskName].includes(key)
}

export function taskMissing(template: RuntimeCopyTemplate, copy: LocaleRuntimeCopy, taskName: string, reference?: LocaleRuntimeCopy): Record<RuntimeSection, string[]> {
    const result = {} as Record<RuntimeSection, string[]>
    const templateTask = template.tasks[taskName]
    for (const section of TEMPLATE_SECTIONS) {
        result[section] = templateTask
            ? missingInSection(
                templateTask[section] ?? {},
                mergeSection(copy.shared?.[section], copy.tasks?.[taskName]?.[section]),
                reference ? mergeSection(reference.shared?.[section], reference.tasks?.[taskName]?.[section]) : undefined
            )
            : []
        if (reference) result[section] = result[section].filter((key) => !materialOnly(taskName, key))
    }
    return result
}

function countMissing(missing: Record<RuntimeSection, string[]>): number {
    return TEMPLATE_SECTIONS.reduce((sum, section) => sum + missing[section].length, 0)
}

// the locale and the material languages and versions per task (the
// generated material index), for the rule of the tasks whose copy is in code
export interface CodeCopyLanguages {
    locale: string
    materialLanguages: Readonly<Record<string, readonly string[]>>
    // without it no task counts as versioned material
    materialVersions?: Readonly<Record<string, readonly string[]>>
}

// a task whose copy is in code: the English template has no key for it, and
// its material has no version (a versioned material module's texts follow the
// material registry's fallback instead, see above)
export function isCodeCopyTask(template: RuntimeCopyTemplate, taskName: string, codeCopy?: CodeCopyLanguages): boolean {
    const templateTask = template.tasks[taskName]
    if (templateTask === undefined || !TEMPLATE_SECTIONS.every((section) => Object.keys(templateTask[section] ?? {}).length === 0)) return false
    const versions = codeCopy?.materialVersions && Object.prototype.hasOwnProperty.call(codeCopy.materialVersions, taskName) ? codeCopy.materialVersions[taskName] : []
    return versions.length === 0
}

// whether a code-copy task's own copy has the locale (exact or base language)
export function codeCopyHasLocale(taskName: string, codeCopy: CodeCopyLanguages | undefined): boolean {
    if (!codeCopy) return false
    const languages = Object.prototype.hasOwnProperty.call(codeCopy.materialLanguages, taskName) ? codeCopy.materialLanguages[taskName] : []
    const base = codeCopy.locale.split(/[-_]/)[0]
    return languages.includes(codeCopy.locale) || languages.includes(base)
}

// reference: the reference locale's copy when checking any other locale
// (then the code-copy rule above applies, with codeCopy)
export function computeCompleteness(template: RuntimeCopyTemplate, copy: LocaleRuntimeCopy, reference?: LocaleRuntimeCopy, codeCopy?: CodeCopyLanguages): { sharedComplete: boolean; complete: string[] } {
    const sharedComplete = countMissing(sharedMissing(template, copy, reference)) === 0
    const complete = sharedComplete
        ? Object.keys(template.tasks)
            .filter((taskName) => countMissing(taskMissing(template, copy, taskName, reference)) === 0)
            .filter((taskName) => !reference || !isCodeCopyTask(template, taskName, codeCopy) || codeCopyHasLocale(taskName, codeCopy))
            .sort()
        : []
    return { sharedComplete, complete }
}
