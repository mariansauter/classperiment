// Shapes of the task runtime copy (the DOM rewrite in runtimeLocalization.tsx).
// Import-free on purpose: scripts/i18n/generateRuntimeCopyIndex.cjs evaluates
// the dictionary files and this one through ts.transpileModule in a vm.
//
// A dictionary maps an English text to the text of one locale, per task and
// per section. The key is the WHOLE raw value of one text node (or of an
// aria-label, title or placeholder): untrimmed, whitespace-sensitive, numbers
// written out, no placeholders. "exact" entries replace a whole value;
// "substring" entries are applied afterwards, longest first, to every value of
// the section (global split/join), so a substring key must never occur in a
// stimulus. See scripts/i18n/README.md.

export type RuntimeSection = "instructions" | "runner" | "summary"

export interface RuntimeSectionCopy {
    exact?: Record<string, string>
    substring?: Record<string, string>
}

// one task's block: src/lib/tasks/runtimeCopy/<locale>/<task>.ts
export interface TaskRuntimeCopyEntry {
    instructions?: RuntimeSectionCopy
    runner?: RuntimeSectionCopy
    summary?: RuntimeSectionCopy
}

// the shared table of a locale: src/lib/tasks/runtimeCopy/<locale>/_shared.ts
export type RuntimeSectionsCopy = Record<RuntimeSection, RuntimeSectionCopy>

// everything one locale has: the shared table and the task blocks present
export interface LocaleRuntimeCopy {
    shared: RuntimeSectionsCopy
    tasks: Record<string, TaskRuntimeCopyEntry>
}

// what the generated index (locales.ts) records per locale
export interface RuntimeCopyManifestEntry {
    status: "live" | "preview"
    // the shared table covers every shared key of the English template
    sharedComplete: boolean
    // the task files present in <locale>/
    tasks: readonly string[]
    // the tasks whose every template key is covered (with the shared table);
    // only these are used in production (all or nothing per task block)
    complete: readonly string[]
}

// the dynamic imports of one locale that is loaded on demand (every locale but
// en and de): one per file, so a page loads the shared table and the files of
// the tasks it shows, never the whole language (v0.24.0)
export interface RuntimeCopyLoaders {
    shared?: () => Promise<{ default: RuntimeSectionsCopy }>
    tasks: Record<string, () => Promise<{ default: TaskRuntimeCopyEntry }>>
}

// what the lookup hands to the DOM rewrite
export interface RuntimeReplacementTable {
    exact: Record<string, string>
    substringEntries: Array<[string, string]>
}

export function section(exact: Record<string, string> = {}, substring: Record<string, string> = {}): RuntimeSectionCopy {
    return { exact, substring }
}
