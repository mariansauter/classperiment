import { isBaseLocale, localeInfo } from "../../locale/info"
import { applyBidiRuntimeCopy } from "../../locale/bidi"
import { applyPseudoRuntimeCopy } from "../../locale/pseudo"
import { taskDefinitions } from "../taskMetadata"
import { RUNTIME_COPY_LOADERS, RUNTIME_COPY_MANIFEST, STATIC_RUNTIME_COPY } from "./locales"
import type {
    LocaleRuntimeCopy,
    RuntimeCopyLoaders,
    RuntimeCopyManifestEntry,
    RuntimeReplacementTable,
    RuntimeSection,
    RuntimeSectionCopy,
    RuntimeSectionsCopy,
    TaskRuntimeCopyEntry
} from "./types"

export { applyRuntimeReplacements } from "./apply"
export type {
    LocaleRuntimeCopy,
    RuntimeCopyManifestEntry,
    RuntimeReplacementTable,
    RuntimeSection,
    RuntimeSectionCopy,
    RuntimeSectionsCopy,
    TaskRuntimeCopyEntry
} from "./types"

// The task runtime copy for N locales (v0.22.0, Batch 7 B1).
//
// Resolution: the locale itself, then its base language ("pt-BR" -> "pt"),
// then nothing (English stays). A locale counts when the generated index
// (locales.ts) lists it, i.e. it has a folder src/lib/tasks/runtimeCopy/<code>/
// and status live or preview in the locale registry. The pseudo locale
// (fr-XA) has no files: its table is the English identity over the German
// keys, handed to applyPseudoRuntimeCopy (src/lib/locale/pseudo.ts).
//
// Policy, per task block, from the manifest in locales.ts (every locale with a
// dictionary except the reference locale de, which the smoke gate keeps
// complete and which is always used; en has no dictionary):
// - all or nothing (production, and every build without the switch below): a
//   block the English template does not find complete yields the EMPTY table,
//   so the whole task stays English and no sentence mixes two languages; an
//   intentionally empty block (stroop_short, left_right, hearts_and_flowers)
//   keeps its copy in code: complete (with the shared table) only where that
//   code copy has the locale, i.e. its material has a variant for it
//   (coverage.ts, X2); a task without any block (endowment_hypothetical, whose
//   texts are versioned material) is complete as soon as the shared table is;
// - per string, for translators' review: a build with
//   NEXT_PUBLIC_RUNTIME_COPY_PARTIAL=1 (read below as a literal, so Next
//   inlines it) uses whatever pairs an incomplete block has. Never for a live
//   locale: en and de behave the same with and without the switch, and a
//   locale that goes live later is held to the manifest like any other.
//
// Loading: the base locales (en, de) are imported statically (the en/de
// bundle is the one of v0.21); every other locale, live (fr, es, it, pt-BR
// since v0.23) or preview, is a dynamic import per file, cached here.
// Since v0.24.0 a request names its task: loadRuntimeCopy(locale, task)
// fetches the shared table and that task's block only (before, the whole
// language: 89 files), and the task page, the instructions page and the try
// page wait for that request (useRuntimeCopyReady in runtimeLocalization.tsx)
// behind their loading spinner. A request settles when its files have loaded
// or failed, or after RUNTIME_COPY_TIMEOUT_MS: then the page opens in English
// for that task, and a file that arrives later is still taken up by the views
// that follow late loads (the instructions, previews, result views), never by
// a running runner. A failed file leaves only the tasks that need it in
// English (a failed shared table: the task of that request; another task's
// request tries it again), and a reload tries everything again. Node tests and
// scripts get every locale synchronously through the test-only entry ./all.ts.

const PARTIAL_MODE = process.env.NEXT_PUBLIC_RUNTIME_COPY_PARTIAL === "1"

// The reference locale: its keys are the English template's, the smoke gate
// fails the build when a rendered string has no entry, and the index records
// no completeness lists for it (they stay out of the bundle).
export const REFERENCE_RUNTIME_COPY_LOCALE = "de"

const EMPTY_SECTION: RuntimeSectionCopy = { exact: {}, substring: {} }

function emptyTable(): RuntimeReplacementTable {
    return {
        exact: {},
        substringEntries: [] as Array<[string, string]>
    }
}

// locales injected by tests only (the test-only locale "zz")
const injectedManifest = new Map<string, RuntimeCopyManifestEntry>()
const injectedCopy = new Map<string, LocaleRuntimeCopy>()
// locales other than en and de handed over whole (provideRuntimeCopy: the
// test-only entry ./all.ts)
const loadedCopy = new Map<string, LocaleRuntimeCopy>()
// locales other than en and de, file by file after its dynamic import
const loadedShared = new Map<string, RuntimeSectionsCopy>()
const loadedTasks = new Map<string, TaskRuntimeCopyEntry>()
// files whose import is running ("<code>\0<file>", the file "_shared" or a task)
const pendingFiles = new Map<string, Promise<boolean>>()
// requests ("<code>\0<task>", task "" for the shared table alone) that have
// settled with a file missing (failed or timed out): ready, in English
const settledRequests = new Set<string>()
const pendingRequests = new Map<string, Promise<void>>()
const listeners = new Set<() => void>()
let version = 0

// A task page waits this long for its files, then it opens in English.
export const RUNTIME_COPY_TIMEOUT_MS = 5000

const SHARED_FILE = "_shared"

function fileKey(code: string, file: string): string {
    return `${code}\u0000${file}`
}

function manifestFor(code: string): RuntimeCopyManifestEntry | undefined {
    return injectedManifest.get(code) ?? (Object.prototype.hasOwnProperty.call(RUNTIME_COPY_MANIFEST, code) ? RUNTIME_COPY_MANIFEST[code] : undefined)
}

// The locale whose dictionary a locale uses: itself, then its base language.
export function runtimeCopyLocaleFor(locale: string): string | null {
    if (typeof locale !== "string" || locale.length === 0) return null
    if (manifestFor(locale)) return locale
    const base = locale.split(/[-_]/)[0].toLowerCase()
    if (base !== locale && manifestFor(base)) return base
    return null
}

function isPseudo(locale: string): boolean {
    return localeInfo(locale).status === "pseudo"
}

// Stable for a locale (manifest and registry only, never a table's
// emptiness): decides whether LocalizedTaskRuntime renders its wrapper and
// MutationObserver at all, so a dictionary that arrives later never remounts
// the runner. en and every locale without a dictionary: false.
export function hasRuntimeCopy(locale: string): boolean {
    return isPseudo(locale) || runtimeCopyLocaleFor(locale) !== null
}

function copyFor(code: string): LocaleRuntimeCopy | undefined {
    return injectedCopy.get(code) ?? STATIC_RUNTIME_COPY[code] ?? loadedCopy.get(code)
}

function loadersFor(code: string): RuntimeCopyLoaders | undefined {
    return Object.prototype.hasOwnProperty.call(RUNTIME_COPY_LOADERS, code) ? RUNTIME_COPY_LOADERS[code] : undefined
}

// the files a request needs: the shared table and the task's block, as far
// as the index has a file for them (no task: the shared table alone)
function filesFor(loaders: RuntimeCopyLoaders, taskName: string | undefined): string[] {
    const files: string[] = []
    if (loaders.shared) files.push(SHARED_FILE)
    if (taskName && taskName !== SHARED_FILE && Object.prototype.hasOwnProperty.call(loaders.tasks, taskName)) files.push(taskName)
    return files
}

function isFileLoaded(code: string, file: string): boolean {
    return file === SHARED_FILE ? loadedShared.has(code) : loadedTasks.has(fileKey(code, file))
}

// True when the lookup can answer for this locale and task without waiting:
// no dictionary, a static one (de), a pseudo locale, a locale handed over
// whole, the request's files loaded, or its request settled without them
// (failed or timed out: that task stays English). Without a task: the shared
// table alone.
export function isRuntimeCopyReady(locale: string, taskName?: string): boolean {
    if (isPseudo(locale)) return true
    const code = runtimeCopyLocaleFor(locale)
    if (code === null || copyFor(code) !== undefined) return true
    const loaders = loadersFor(code)
    if (!loaders) return true
    if (settledRequests.has(fileKey(code, taskName ?? ""))) return true
    return filesFor(loaders, taskName).every((file) => isFileLoaded(code, file))
}

function notify() {
    version += 1
    for (const listener of listeners) listener()
}

// One file's dynamic import, shared by every request that needs it. Resolves
// true when it loaded, false when it failed (offline, a stale chunk after a
// redeploy); never rejects. A failed file is tried again by the next request
// that needs it.
function loadFile(code: string, loaders: RuntimeCopyLoaders, file: string): Promise<boolean> {
    if (isFileLoaded(code, file)) return Promise.resolve(true)
    const key = fileKey(code, file)
    const pending = pendingFiles.get(key)
    if (pending) return pending
    const importer = (file === SHARED_FILE ? loaders.shared : loaders.tasks[file]) as () => Promise<{ default: unknown }>
    const load = Promise.resolve()
        .then(() => importer())
        .then(
            (module) => {
                if (file === SHARED_FILE) loadedShared.set(code, module.default as RuntimeSectionsCopy)
                else loadedTasks.set(key, module.default as TaskRuntimeCopyEntry)
                return true
            },
            () => false
        )
        .then((loaded) => {
            pendingFiles.delete(key)
            if (loaded) notify()
            return loaded
        })
    pendingFiles.set(key, load)
    return load
}

// Starts (once per locale and task) the dynamic import of the shared table
// and the task's block of a dictionary other than en's and de's. Never
// rejects. It settles when both files have loaded; when one fails, or when
// they are not there after timeoutMs, the request counts as ready without
// them and the listeners hear it: the page's gate opens and the lookup returns
// empty tables for that task (English). Files that arrive after the timeout
// are kept and reach the views that follow late loads; other tasks are not
// touched by a failure.
export function loadRuntimeCopy(locale: string, taskName?: string, options: { timeoutMs?: number } = {}): Promise<void> {
    if (isRuntimeCopyReady(locale, taskName)) return Promise.resolve()
    const code = runtimeCopyLocaleFor(locale) as string
    const loaders = loadersFor(code) as RuntimeCopyLoaders
    const requestKey = fileKey(code, taskName ?? "")
    const pending = pendingRequests.get(requestKey)
    if (pending) return pending
    const timeoutMs = options.timeoutMs ?? RUNTIME_COPY_TIMEOUT_MS
    const request = new Promise<void>((resolve) => {
        let done = false
        let timer: ReturnType<typeof setTimeout> | undefined
        const settle = (complete: boolean) => {
            if (done) return
            done = true
            if (timer !== undefined) clearTimeout(timer)
            pendingRequests.delete(requestKey)
            if (!complete) {
                settledRequests.add(requestKey)
                notify()
            }
            resolve()
        }
        timer = setTimeout(() => settle(false), timeoutMs)
        void Promise.all(filesFor(loaders, taskName).map((file) => loadFile(code, loaders, file))).then((results) => settle(results.every(Boolean)))
    })
    pendingRequests.set(requestKey, request)
    return request
}

export function subscribeRuntimeCopy(listener: () => void): () => void {
    listeners.add(listener)
    return () => {
        listeners.delete(listener)
    }
}

export function runtimeCopyVersion(): number {
    return version
}

function mergeTable(sharedSection: RuntimeSectionCopy, taskSection: RuntimeSectionCopy): RuntimeReplacementTable {
    const substringEntries = Object.entries({
        ...(sharedSection.substring ?? {}),
        ...(taskSection.substring ?? {})
    }).sort(([left], [right]) => right.length - left.length)

    return {
        exact: {
            ...(sharedSection.exact ?? {}),
            ...(taskSection.exact ?? {})
        },
        substringEntries
    }
}

// The pseudo locale's input: every German key of the task and the shared
// table mapped to itself (the English text), so the pseudo transform knows which
// texts the rewrite reaches.
function englishIdentityTable(taskName: string, section: RuntimeSection): RuntimeReplacementTable {
    const reference = lookupRuntimeReplacementTable("de", taskName, section)
    return {
        exact: Object.fromEntries(Object.keys(reference.exact).map((key) => [key, key])),
        substringEntries: reference.substringEntries.map(([key]) => [key, key] as [string, string])
    }
}

// the pseudo locale's transformed tables, per locale, task and section
const pseudoTables = new Map<string, RuntimeReplacementTable>()

export interface RuntimeCopyPolicy {
    // per-string mode for incomplete blocks (never for live locales)
    partial: boolean
}

// The lookup with an explicit policy (tests); getRuntimeReplacementTable is
// this with the build's policy.
export function lookupRuntimeReplacementTable(
    locale: string,
    taskName: string,
    section: RuntimeSection,
    policy: RuntimeCopyPolicy = { partial: PARTIAL_MODE }
): RuntimeReplacementTable {
    if (isPseudo(locale)) {
        // built once per task and section (the German keys are static)
        const cacheKey = `${locale}\u0000${taskName}\u0000${section}`
        const cached = pseudoTables.get(cacheKey)
        if (cached) return cached
        const table = applyPseudoRuntimeCopy(englishIdentityTable(taskName, section), localeInfo(locale))
        pseudoTables.set(cacheKey, table)
        return table
    }

    const code = runtimeCopyLocaleFor(locale)
    if (code === null) return emptyTable()
    const manifest = manifestFor(code)
    if (!manifest) return emptyTable()

    // a name outside the task list ("__shared__" in the smoke gate) gets the
    // shared table alone, as before v0.22
    const isTask = Object.prototype.hasOwnProperty.call(taskDefinitions, taskName)

    // the shared table and the task's block: from a whole dictionary (de, a
    // locale handed over whole) or, file by file, from what has loaded; a
    // block is complete only together with the shared table, so both must be
    // there, else the task stays English (v0.24.0)
    let copy = copyFor(code)
    if (!copy) {
        const loaders = loadersFor(code)
        if (!loaders) return emptyTable()
        if (loaders.shared && !loadedShared.has(code)) return emptyTable()
        const hasTaskFile = isTask && Object.prototype.hasOwnProperty.call(loaders.tasks, taskName)
        const loadedTask = hasTaskFile ? loadedTasks.get(fileKey(code, taskName)) : undefined
        if (hasTaskFile && !loadedTask) return emptyTable()
        copy = {
            shared: loadedShared.get(code) ?? { instructions: EMPTY_SECTION, runner: EMPTY_SECTION, summary: EMPTY_SECTION },
            tasks: loadedTask ? { [taskName]: loadedTask } : {}
        }
    }
    // The reference locale (de) is complete by the smoke gate (every rendered
    // string has an entry, or the build fails); the index records no lists
    // for it, so German never depends on a regenerated index. Every other
    // locale, live ones included: all or nothing, unless partial (which a
    // live locale never gets).
    if (code !== REFERENCE_RUNTIME_COPY_LOCALE && (isBaseLocale(code) || manifest.status === "live" || !policy.partial)) {
        const complete = isTask ? manifest.complete.includes(taskName) : manifest.sharedComplete
        if (!complete) return emptyTable()
    }

    const taskEntry: TaskRuntimeCopyEntry | undefined = isTask && Object.prototype.hasOwnProperty.call(copy.tasks, taskName) ? copy.tasks[taskName] : undefined
    // Arabic, Persian, Hebrew: with invisible direction marks; every other language the table as it is
    return applyBidiRuntimeCopy(mergeTable(copy.shared?.[section] ?? EMPTY_SECTION, taskEntry?.[section] ?? EMPTY_SECTION), localeInfo(code))
}

export function getRuntimeReplacementTable(locale: string, taskName: string, section: RuntimeSection): RuntimeReplacementTable {
    return lookupRuntimeReplacementTable(locale, taskName, section)
}

// ---- compatibility exports (the per-task tests import them through runtimeCopy.ts)

function normalizeEntry(entry?: TaskRuntimeCopyEntry) {
    return {
        instructions: entry?.instructions ?? { exact: {}, substring: {} },
        runner: entry?.runner ?? { exact: {}, substring: {} },
        summary: entry?.summary ?? { exact: {}, substring: {} }
    }
}

const GERMAN = STATIC_RUNTIME_COPY.de

// the German block of every task, three sections each (empty where none)
export const TASK_RUNTIME_COPY_DE: Record<string, TaskRuntimeCopyEntry> = Object.fromEntries(
    Object.keys(taskDefinitions).map((taskName) => [taskName, normalizeEntry(GERMAN.tasks[taskName])])
)

export const TASK_RUNTIME_HELPER_TASKS = Object.keys(TASK_RUNTIME_COPY_DE)

// the German shared table and the German task blocks as written in de/
export const SHARED_RUNTIME_COPY_DE = GERMAN.shared
export const GERMAN_TASK_RUNTIME_COPY: Record<string, TaskRuntimeCopyEntry> = GERMAN.tasks

// ---- test and script hooks

// Hands a dictionary other than en's and de's to the lookup without a dynamic import
// (the test-only entry ./all.ts does this for every locale).
export function provideRuntimeCopy(code: string, copy: LocaleRuntimeCopy): void {
    loadedCopy.set(code, copy)
    notify()
}

// Tests only: a locale the index does not know (the fallback locale "zz").
// Without a copy the locale behaves like a further one whose dictionary has
// not been loaded yet (a loader can then be added to RUNTIME_COPY_LOADERS).
export function injectRuntimeCopyLocaleForTests(code: string, copy: LocaleRuntimeCopy | null, manifest: RuntimeCopyManifestEntry): void {
    if (copy) injectedCopy.set(code, copy)
    else injectedCopy.delete(code)
    injectedManifest.set(code, manifest)
    notify()
}

export function removeInjectedRuntimeCopyLocaleForTests(code: string): void {
    injectedCopy.delete(code)
    injectedManifest.delete(code)
    loadedCopy.delete(code)
    loadedShared.delete(code)
    const prefix = fileKey(code, "")
    for (const map of [loadedTasks, pendingFiles, pendingRequests]) {
        for (const key of [...map.keys()]) if (key.startsWith(prefix)) map.delete(key)
    }
    for (const key of [...settledRequests]) if (key.startsWith(prefix)) settledRequests.delete(key)
    notify()
}
