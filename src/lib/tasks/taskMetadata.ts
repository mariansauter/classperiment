// A setting of a task on the create page. A quantity (ms, s, counts,
// percent) is a number stepper within min..max in steps of step. A setting
// with named options (v0.21.0: Field Format tall / wide, Filler Task none /
// every student / half of the class, the 0/1 flags) is a drop-down select;
// the option's number stays the stored value, so sessions, the CSV and the
// server clamp keep their numbers (clampConfigToFields additionally snaps a
// value to the nearest option). min and max still bound the options.
export interface TaskConfigOption {
    value: number
    // short (at most 24 characters), lecturer register, no numbers; German
    // through the message generator (tasks.meta.<task>.configFields.<key>.options.<value>)
    label: string
    labelKey?: string
}

export interface TaskConfigField {
    key: string
    label: string
    labelKey?: string
    min: number
    max: number
    step?: number
    description?: string
    descriptionKey?: string
    // the options of a choice setting, in the order the select lists them
    options?: ReadonlyArray<TaskConfigOption>
}

export interface TaskResponseButton {
    key: string
    label: string
    labelKey?: string
}

// Which end of the headline metric ranks FIRST on the public leaderboard.
// "lower" for costs, RTs, and error counts; "higher" for capacities,
// sensitivities, and phenomenon strength. Scientific-editorial calls — see
// the policy note above rawTaskDefinitions.
export type MetricDirection = "higher" | "lower"

// Typical range reported in classic lab studies for this task's headline
// metric, in the metric's own units. Shown as a band with its citation and
// phrased as "consistent with", never as pass/fail — browser runs with short
// blocks legitimately land outside it. Data-only: correcting a range or
// citation is a one-line PR.
export interface TaskEffectBenchmark {
    min: number
    max: number
    // compact classic citation, shown verbatim in both locales
    source: string
}

export interface TaskDistributionDescriptor {
    label: string
    labelKey?: string
    getValue: (summary: Record<string, unknown>) => number | null
    betterDirection: MetricDirection
    benchmark?: TaskEffectBenchmark
    // How the value is shown. Numbers appear as they are; "delayStage" (delay
    // discounting) is a step of the delay scale that the pages render as a
    // span of time (delayDisplay.ts).
    valueFormat?: "delayStage"
    // not a performance, so the public list is sorted by value without
    // better or worse, and shows no medals: "preference" (delay
    // discounting), or "observed" (v0.16.3), an observed difference that is
    // neither a performance nor a preference (the D score of the IAT), with
    // its own wording on the rankings page
    measure?: "preference" | "observed"
    // v0.16.3: the centre of the class on the student's class card and the
    // published class value (publish.ts): the class mean (the IAT's main
    // value) instead of the median
    classCentre?: "mean"
    // v0.16.7: the headline takes only these whole-number steps (DRM: -100
    // to +100 points in steps of 50). The class histograms (the student's
    // class card, the dashboard's distribution, the projector's rows) then
    // have one row per step, empty ones included, labelled by the step
    // ("+50"; signed: a plus sign for positive steps) instead of a span
    steps?: { min: number; max: number; step: number; signed?: boolean }
    // The headline of a session can depend on its settings (digit span: the
    // combined span in the one-sequence protocol, the forward span in the
    // two-sequence one, the backward span when only that block runs). Returns
    // what differs from the fields above; a benchmark of null means none.
    // getValue reads the summary and must agree with it. Only sessions with
    // the default headline can be published (the rankings list one metric).
    headlineFor?: (config: Record<string, unknown>) => {
        label?: string
        labelKey?: string
        benchmark?: TaskEffectBenchmark | null
    }
}

export type TaskMobileInputMode = "shared_pad" | "task_ui"

// A factor of the random assignment in a session (v0.14.0): every student
// gets one of its levels. Levels are short codes. The dashboard's names for
// the levels of a condition live under tasks.meta.<task>.assignment.<key>.
export interface AssignmentFactor {
    key: string
    levels: readonly string[]
    // v0.16.3: the key of an EARLIER counterbalance factor of the same
    // design. This factor is then balanced in its own random blocks within
    // each level of that factor (the IAT: the side of "pleasant" within each
    // start order), so its counts differ by at most one inside every level.
    within?: string
}

// The between-subjects design of a session. The server assigns every
// student at the first start of the task, in random blocks that hold each
// level once, so the counts of any two levels differ by at most one
// (assignment.ts). `condition` is the experimental comparison: two to four
// versions, and the dashboard compares the groups. `counterbalance` factors
// balance material versions, orders, pairings and sides, within each
// condition level when there is one; they are never shown as groups.
export interface TaskAssignmentDesign {
    condition?: AssignmentFactor
    counterbalance?: readonly AssignmentFactor[]
}

// The word-colour pairing of Quick Colour Naming as two balanced factors:
// a base order of the four colours (the six orders up to rotation, blue
// first) and a rotation of it (0 to 3). Word i gets the colour at position
// i + rotation, so every four students each word has had every colour once,
// and all 24 orders stay reachable. The logic module checks that its colour
// ids are these.
export const CL_COLOUR_IDS = ["blue", "green", "orange", "violet"] as const
export const CL_PAIRING_BASES = [
    "blue-green-orange-violet",
    "blue-green-violet-orange",
    "blue-orange-green-violet",
    "blue-orange-violet-green",
    "blue-violet-green-orange",
    "blue-violet-orange-green"
] as const
export const CL_PAIRING_ROTATIONS = ["0", "1", "2", "3"] as const

// a task's least stimulus area (TaskDefinition.minStage / minStageFor), the
// shape of taskRoom.ts StageMinimum (kept here: this module stays import-free)
export type StageArea = { width: number; height: number; landscape?: { width: number; height: number }; chrome?: { width: number; height: number } }

export interface TaskDefinition {
    taskVersion: string
    // the name students see before and during the run (neutral where the
    // name would give the effect away)
    displayName: string
    displayNameKey: string
    // the scientific name for instructors (library, dashboard, the projector
    // after the reveal) where it differs from the neutral student name
    instructorName?: string
    instructorNameKey?: string
    description: string
    descriptionKey: string
    defaultConfig: any
    validateConfig: (config: any) => any
    configFields: TaskConfigField[]
    responseButtons?: TaskResponseButton[]
    mobileInputMode: TaskMobileInputMode
    landscapeRequired: boolean
    // v0.21.0: landscape by the session's settings (the wide cancellation
    // field); without it landscapeRequired holds for every session. Read
    // through landscapeRequiredFor (catalog.ts) with the session's or the
    // preview's config.
    landscapeRequiredFor?: (config: Record<string, unknown>) => boolean
    mobileTouchHint: string
    mobileTouchHintKey: string
    distribution: TaskDistributionDescriptor
    // Keeps the student's own result (tiles, result hint, download) off the
    // session result page until the instructor reveals the class result or
    // ends the session — for tasks whose own result would tell classmates who
    // are still working what the task is about. /try is not affected.
    holdResultUntilReveal?: boolean
    // The reveal closes the data collection (v0.16.0): a summary that
    // reaches the server after the session's first reveal is stored and
    // exported (CSV column after_reveal) but left out of every class result
    // and counted apart as "after the reveal" (serverStore.getAggregates).
    // For tasks whose class result shows the hypothesis to students who are
    // still working. Cleared with the session's reset.
    closesAtReveal?: true
    // The random assignment of a session with these settings (a condition
    // and/or counterbalance factors, see TaskAssignmentDesign), or null when
    // everyone works on the same conditions. The server allocates it at the
    // first task start; /try draws it at random.
    assignmentFor?: (config: Record<string, unknown>) => TaskAssignmentDesign | null
    // "experimental": a new task whose Classperiment version (materials,
    // shortening, scoring) has not been tried in class yet. Shown as a badge
    // with a note before the start and next to the results; a session keeps
    // the status it was created with (SessionMeta.experimental). Lifted only
    // on the owner's word, by removing the status here.
    status?: "experimental"
    experimental: boolean
    // With a status: only sessions whose settings satisfy this are
    // experimental (digit span: the two-sequence protocol, not the previous
    // one). Without it every session of the task is. The catalog badge shows
    // the status either way; see isExperimentalConfig.
    experimentalWhen?: (config: Record<string, unknown>) => boolean
    // The version a session runs, by its settings (digit span: "1.0" for the
    // one-sequence protocol it always had, "2.0" for the two-sequence one), so
    // results of two protocols are never pooled: sessions, rankings, compare
    // page and COIL all compare versions. Without it every session runs
    // taskVersion. versions lists every value it can return.
    versionFor?: (config: Record<string, unknown>) => string
    // v0.33.0: the scientific name of a session with these settings where it
    // differs from instructorName (the colour report with four colours as
    // its larger load): the English text and a full message key; null: the
    // task's own name. The library keeps the task's own name
    instructorNameFor?: (config: Record<string, unknown>) => { name: string; nameKey: string } | null
    versions?: readonly string[]
    // v0.29.0: defaults that depend on another setting (Posner cueing: the
    // trial count and the SOA of the cue type). Returns the fields whose
    // default differs from defaultConfig for these settings; defaultConfig
    // stays the default session's. The task's validateConfig fills a missing
    // field with this default and enforces any minimum that comes with it;
    // the create page compares and carries the fields along with it
    // (effectiveConfig.ts defaultsForConfig, withDependentDefaults).
    defaultsFor?: (config: Record<string, unknown>) => Record<string, number>
    // v0.29.0: the session's settings make a variant whose result hint is
    // the library's variantResultHint (Posner cueing's central arrow), on the
    // result page and on /try (resultHint.ts resultHintText)
    variantResultHintFor?: (config: Record<string, unknown>) => boolean
    // Summary keys that a summary labelled with a given taskVersion must
    // contain (null values allowed). A page of v0.12.3 or earlier labels its
    // summary with the session's version but computes it the old way;
    // without these keys the server refuses it with
    // summary_rejected_outdated_app, and a reload computes it again. Later
    // pages label the summary with their own version, so the version check
    // in serverStore.ingestSummary answers them with the same code.
    requiredSummaryKeys?: Readonly<Record<string, readonly string[]>>
    // Side buttons of the shared pad that follow the student's assignment
    // (v0.16.0: a balanced key mapping, positive on the left or on the
    // right). The task page and /try ask this with the device's assignment
    // and fall back to responseButtons, which stay the catalog's buttons for
    // every other purpose. Labels carry their message keys (responseLabels).
    responseButtonsFor?: (assignment: Record<string, string> | null | undefined) => TaskResponseButton[] | null
    // the words of such buttons, by id: tasks.meta.<task>.responseLabels.<id>
    responseLabels?: Readonly<Record<string, string>>
    // v0.16.3: a press on a side button that begins while another finger is
    // still down on a rail is not passed on to the runner (parallel touches;
    // useRailPressGuard.ts). The runner's own held-key guard covers keys.
    // Runners can also put their current categories on the rails
    // (taskRails.ts), without a setting here.
    railPressGuard?: true
    // v0.16.3: a touch phone turned to portrait mid-run keeps the runner
    // mounted under the rotate overlay (hidden, inert, aria-hidden) and
    // tells it so (taskCover.ts TASK_COVERED_EVENT) instead of unmounting
    // it, which would start the run afresh. Only for a runner that handles
    // the event (the IAT: covered = a hidden page; since v0.25.0 the speeded
    // runners through useCoverPause.ts: covered = paused, the trial on screen
    // starts again); every other task keeps the remount.
    keepMountedWhenRotated?: true
    // The least stimulus area the task needs, in CSS pixels (v0.16.1). The
    // page's room gate asks the window for this plus the page around the
    // runner (taskRoom.ts windowMinimumFor) instead of the general 300 x 220,
    // and the runner checks its own stimulus box before the start (the
    // font-size task also measures every word in the loaded font).
    // v0.16.2: a landscape layout as the alternative for short windows
    // (the window passes with either, taskRoom.ts windowMinimaFor) and the
    // page margin the runner leaves around the area on a narrow screen.
    minStage?: { width: number; height: number; landscape?: { width: number; height: number }; chrome?: { width: number; height: number } }
    // v0.21.0: the stimulus area by the session's settings (line bisection:
    // the "Confirm" row with the movable marker; cancellation: the wide
    // field), undefined for none; without it minStage holds for every
    // session. Read through windowMinimaFor (taskRoom.ts) with the config.
    minStageFor?: (config: Record<string, unknown>) => StageArea | undefined
    // v0.16.5: the task is never listed in Rankings and Preferences: its
    // sessions cannot be published (the publish route refuses them, the
    // dashboard says why) and the rankings page leaves it out of its task
    // list. For a result that depends on the room's screens as much as on
    // the students (the Gabor patches' nominal contrast). Dashboard,
    // projector and CSV are unaffected.
    notRanked?: true
    // v0.16.6: a short note on the material before the start (the AMP: "The
    // task contains pleasant and unpleasant pictures ..."), shown in the
    // library, on the instructions page and on the runner's start screen;
    // its words by message key (tasks.meta.<task>.contentNote)
    contentNote?: string
    contentNoteKey?: string
    // v0.21.0: the task page's focus pill after a hidden page ("This task
    // noticed that the browser lost focus."): "hidden", or the task's own
    // words (English label; the German by message key, by default
    // tasks.meta.<task>.focusPill from the generator); see taskFocusPill.ts
    focusPill?: "hidden" | { label: string; labelKey?: string }
    // v0.16.8: the dashboard's line while the separate view by device is not
    // available (too few evaluable persons in a device group), by message
    // key, in place of the platform's requirement sentence; the counts per
    // device group stay under it. Only for a task whose specification words
    // that line itself (the Sperling partial report) or whose evaluable
    // persons are a selected group (v0.16.9, transitive inference: the
    // students who reached the learning criterion).
    deviceSplitUnavailableKey?: string
}

// the message key of a word in TaskDefinition.responseLabels
export function responseLabelKey(taskName: string, id: string): string {
    return `tasks.meta.${taskName}.responseLabels.${id}`
}

const pairButtons = (leftKey: string, leftLabel: string, rightKey: string, rightLabel: string): TaskResponseButton[] => ([
    { key: leftKey, label: leftLabel },
    { key: rightKey, label: rightLabel }
])

// Shared instructor-facing practice-block field; tasks opting into the
// practice mechanism append this to their configFields. Kept here (not in
// practice.tsx) because this module must stay import-free for the message
// catalog generator.
export const PRACTICE_CONFIG_FIELD: TaskConfigField = {
    key: "practiceTrials",
    label: "Practice Trials",
    min: 0,
    max: 8,
    step: 2,
    description: "Unscored warm-up trials shown before the main block."
}

export function clampPracticeTrials(value: unknown, fallback: number): number {
    const parsed = Number(value)
    if (!Number.isFinite(parsed)) return fallback
    return Math.min(PRACTICE_CONFIG_FIELD.max, Math.max(PRACTICE_CONFIG_FIELD.min, Math.round(parsed)))
}

// --- Card sorting (taskVersion 2.0) ---
// Shared by the runner (card_sorting.tsx), the scoring (cardSortingLogic.ts)
// and the duration model; here because this module stays import-free.

// The run ends after this many completed categories (colour, shape, number,
// twice; Heaton et al., 1993) or after maxCards cards
export const CARD_SORTING_CATEGORIES = 6

// a type, not an interface: it must fit Record<string, unknown> (clampConfigToFields)
export type CardSortingSettings = {
    criterionRun: number
    maxCards: number
    timeoutMs: number
    practiceTrials: number
}

export const CARD_SORTING_DEFAULT_CONFIG: CardSortingSettings = { criterionRun: 6, maxCards: 64, timeoutMs: 15000, practiceTrials: 4 }

const CARD_SORTING_CRITERION_FIELD: TaskConfigField = {
    key: "criterionRun",
    label: "Correct in a Row",
    min: 4,
    max: 10,
    step: 1,
    description: "Correct sorts in a row that complete a category; then the rule changes without warning. 6 is a pragmatic lecture choice after Nelson (1976); the standard test uses 10."
}

const CARD_SORTING_MAX_CARDS_FIELD: TaskConfigField = {
    key: "maxCards",
    label: "Max Cards",
    min: 24,
    max: 128,
    step: 8,
    description: "The task ends after 6 categories or after this many cards, whichever comes first. A value too small for 6 categories is raised automatically."
}

const CARD_SORTING_TIMEOUT_FIELD: TaskConfigField = {
    key: "timeoutMs",
    label: "Timeout (ms)",
    min: 5000,
    max: 30000,
    step: 1000,
    description: "After this long without an answer the next card appears. That counts as no response, not as an error, and the clock pauses while the page is in the background."
}

// v0.16.7: a setting with a few allowed values (the font-size task's 45 or
// 60 s of recall, DRM's 6 or 10 s response window): the nearest allowed
// value, the larger one on a tie; garbage and Infinity take the fallback.
// The runner gets the raw stored config, so its validator snaps by itself.
export function nearestChoice(value: unknown, choices: readonly number[], fallback: number): number {
    const parsed = Number(value)
    if (!Number.isFinite(parsed) || choices.length === 0) return fallback
    let best = choices[0]
    for (const choice of choices) {
        if (Math.abs(choice - parsed) <= Math.abs(best - parsed)) best = choice
    }
    return best
}

// Number() of the value rounded into the field's bounds; garbage, Infinity
// and 0 take the default (as `Number(x) || default` does for other tasks)
function boundedWholeNumber(value: unknown, fallback: number, field: TaskConfigField): number {
    const parsed = Number(value)
    if (!Number.isFinite(parsed) || parsed === 0) return fallback
    return Math.min(field.max, Math.max(field.min, Math.round(parsed)))
}

// Smallest card cap with which 6 categories are reachable at all: even a
// sorter who switches right after the first "Wrong" needs criterionRun cards
// for category 1 and criterionRun + 1 for each later one (one unavoidable
// error per unannounced change), 6c + 5 in total. Rounded up to the
// stepper's grid (24, 32, 40, ...): 48 at the default criterion 6, 72 at 10.
export function minimumCardSortingMaxCards(criterionRun: number): number {
    const needed = CARD_SORTING_CATEGORIES * criterionRun + (CARD_SORTING_CATEGORIES - 1)
    const step = CARD_SORTING_MAX_CARDS_FIELD.step ?? 1
    const min = CARD_SORTING_MAX_CARDS_FIELD.min
    return min + Math.ceil(Math.max(0, needed - min) / step) * step
}

// Also used by the runner, which receives the session's RAW config: the
// result is always within the field bounds, and maxCards is raised to the
// minimum above, so clampConfigToFields afterwards changes nothing.
// Sessions created before v0.12.5 (taskVersion 1.0) stored
// { trialsCount, ruleRunLength, timeoutMs, practiceTrials }. Their configs
// still reach the new runner (running sessions, the restart snapshot, preset
// links), so the old keys win when present: the rule run length becomes the
// criterion, the trial count the card cap (then raised to the minimum), and
// the speeded 3.5 s limit of version 1.0 gives way to the default.
export function validateCardSortingConfig(config: unknown): CardSortingSettings {
    const source: Record<string, unknown> = config !== null && typeof config === "object" ? config as Record<string, unknown> : {}
    const legacy = "ruleRunLength" in source || "trialsCount" in source
    const defaults = CARD_SORTING_DEFAULT_CONFIG
    const criterionRun = boundedWholeNumber(legacy ? source.ruleRunLength : source.criterionRun, defaults.criterionRun, CARD_SORTING_CRITERION_FIELD)
    const maxCards = boundedWholeNumber(legacy ? source.trialsCount : source.maxCards, defaults.maxCards, CARD_SORTING_MAX_CARDS_FIELD)

    return {
        criterionRun,
        maxCards: Math.max(maxCards, minimumCardSortingMaxCards(criterionRun)),
        timeoutMs: legacy ? defaults.timeoutMs : boundedWholeNumber(source.timeoutMs, defaults.timeoutMs, CARD_SORTING_TIMEOUT_FIELD),
        practiceTrials: clampPracticeTrials(source.practiceTrials, defaults.practiceTrials)
    }
}

// Clamps every declared numeric config field to its min/max bounds. Runs
// AFTER the task's validateConfig (which supplies defaults for garbage): the
// instructor UI's steppers respect the bounds, but the create API and preset
// links accept arbitrary JSON — without this, a crafted request could start a
// session with 100000 trials or a 1 ms timeout. Values validateConfig turned
// into defaults (including 0, which `Number(x) || default` swallows) are
// already in range, so clamping is a no-op for them. Undeclared keys pass
// through untouched.
export function clampConfigToFields(definition: Pick<TaskDefinition, "configFields">, config: Record<string, unknown>): Record<string, unknown> {
    const clamped: Record<string, unknown> = { ...config }
    for (const configField of definition.configFields) {
        const value = clamped[configField.key]
        if (typeof value === "number") {
            // non-finite numbers (Infinity survives `Number(x) || default`)
            // must not fail open past the bounds check. Every declared field
            // counts in whole numbers (trials, milliseconds, percent): a typed
            // 9.5 is rounded, because a fractional trial count makes some
            // runners deal a deck that never reaches its end (Simon).
            const bounded = Number.isFinite(value)
                ? Math.min(configField.max, Math.max(configField.min, Math.round(value)))
                : configField.min
            // a choice setting (v0.21.0) keeps one of its options: the
            // nearest, the larger on a tie (nearestChoice); the validators
            // of the converted tasks already snap, so this is a guard
            clamped[configField.key] = configField.options && configField.options.length > 0
                ? nearestChoice(bounded, configField.options.map((option) => option.value), bounded)
                : bounded
        }
    }
    return clamped
}

// The option a choice setting shows for a stored value (v0.21.0): the
// nearest option, as the server clamp snaps; undefined for a stepper
export function configOptionFor(field: Pick<TaskConfigField, "options">, value: unknown): TaskConfigOption | undefined {
    const options = field.options
    if (!options || options.length === 0) return undefined
    const chosen = nearestChoice(value, options.map((option) => option.value), options[0].value)
    return options.find((option) => option.value === chosen)
}

type TaskDefinitionInput = Omit<TaskDefinition, "taskVersion" | "displayNameKey" | "descriptionKey" | "mobileInputMode" | "landscapeRequired" | "mobileTouchHint" | "mobileTouchHintKey" | "experimental" | "contentNoteKey"> & {
    taskVersion?: string
    mobileInputMode?: TaskMobileInputMode
    landscapeRequired?: boolean
    mobileTouchHint?: string
    displayNameKey?: string
    descriptionKey?: string
    mobileTouchHintKey?: string
}

function getDefaultMobileInputMode(responseButtons?: TaskResponseButton[]): TaskMobileInputMode {
    if (!responseButtons || responseButtons.length === 0) {
        return "task_ui"
    }

    return responseButtons.length <= 2 ? "shared_pad" : "task_ui"
}

function getDefaultMobileTouchHint(
    mobileInputMode: TaskMobileInputMode,
    responseButtons?: TaskResponseButton[]
) {
    if (mobileInputMode === "shared_pad") {
        if (responseButtons?.length === 1) {
            return "Use either side rail in landscape, or the matching keyboard key shown in the instructions."
        }

        return "Use the left and right side rails in landscape, or the matching keyboard keys shown in the instructions."
    }

    if (responseButtons && responseButtons.length > 0) {
        return "Use the task's on-screen touch controls in landscape, or the matching keyboard keys if you have one."
    }

    return "Use the task's on-screen touch targets in landscape, or a pointer device on desktop."
}

function getTaskFieldLabelKey(taskName: string, fieldKey: string) {
    return `tasks.meta.${taskName}.configFields.${fieldKey}.label`
}

function getTaskFieldDescriptionKey(taskName: string, fieldKey: string) {
    return `tasks.meta.${taskName}.configFields.${fieldKey}.description`
}

// a choice setting's option (v0.21.0), by its stored number
function getTaskFieldOptionKey(taskName: string, fieldKey: string, value: number) {
    return `tasks.meta.${taskName}.configFields.${fieldKey}.options.${value}`
}

function getTaskButtonLabelKey(taskName: string, key: string) {
    return `tasks.meta.${taskName}.responseButtons.${key}.label`
}

const defineTask = (taskName: string, definition: TaskDefinitionInput): TaskDefinition => {
    const mobileInputMode = definition.mobileInputMode ?? getDefaultMobileInputMode(definition.responseButtons)

    return {
        taskVersion: definition.taskVersion ?? "1.0",
        displayName: definition.displayName,
        displayNameKey: definition.displayNameKey ?? `tasks.meta.${taskName}.displayName`,
        ...(definition.instructorName ? { instructorName: definition.instructorName, instructorNameKey: definition.instructorNameKey ?? `tasks.meta.${taskName}.instructorName` } : {}),
        description: definition.description,
        descriptionKey: definition.descriptionKey ?? `tasks.meta.${taskName}.description`,
        defaultConfig: definition.defaultConfig,
        validateConfig: definition.validateConfig,
        configFields: definition.configFields.map((field) => ({
            ...field,
            labelKey: field.labelKey ?? getTaskFieldLabelKey(taskName, field.key),
            descriptionKey: field.description ? (field.descriptionKey ?? getTaskFieldDescriptionKey(taskName, field.key)) : field.descriptionKey,
            ...(field.options ? { options: field.options.map((option) => ({ ...option, labelKey: option.labelKey ?? getTaskFieldOptionKey(taskName, field.key, option.value) })) } : {})
        })),
        responseButtons: definition.responseButtons?.map((button) => ({
            ...button,
            labelKey: button.labelKey ?? getTaskButtonLabelKey(taskName, button.key)
        })),
        mobileInputMode,
        landscapeRequired: definition.landscapeRequired ?? true,
        ...(definition.landscapeRequiredFor ? { landscapeRequiredFor: definition.landscapeRequiredFor } : {}),
        mobileTouchHint: definition.mobileTouchHint ?? getDefaultMobileTouchHint(mobileInputMode, definition.responseButtons),
        mobileTouchHintKey: definition.mobileTouchHintKey ?? `tasks.meta.${taskName}.mobileTouchHint`,
        distribution: {
            ...definition.distribution,
            labelKey: definition.distribution.labelKey ?? `tasks.meta.${taskName}.distribution.label`
        },
        holdResultUntilReveal: definition.holdResultUntilReveal ?? false,
        ...(definition.closesAtReveal ? { closesAtReveal: true as const } : {}),
        ...(definition.assignmentFor ? { assignmentFor: definition.assignmentFor } : {}),
        ...(definition.status ? { status: definition.status } : {}),
        experimental: definition.status === "experimental",
        ...(definition.experimentalWhen ? { experimentalWhen: definition.experimentalWhen } : {}),
        ...(definition.versionFor ? { versionFor: definition.versionFor, versions: definition.versions ?? [definition.taskVersion ?? "1.0"] } : {}),
        ...(definition.defaultsFor ? { defaultsFor: definition.defaultsFor } : {}),
        ...(definition.instructorNameFor ? { instructorNameFor: definition.instructorNameFor } : {}),
        ...(definition.variantResultHintFor ? { variantResultHintFor: definition.variantResultHintFor } : {}),
        // only tasks that declare required keys carry the field
        ...(definition.requiredSummaryKeys ? { requiredSummaryKeys: definition.requiredSummaryKeys } : {}),
        ...(definition.responseButtonsFor ? { responseButtonsFor: definition.responseButtonsFor } : {}),
        ...(definition.responseLabels ? { responseLabels: definition.responseLabels } : {}),
        ...(definition.railPressGuard ? { railPressGuard: true as const } : {}),
        ...(definition.keepMountedWhenRotated ? { keepMountedWhenRotated: true as const } : {}),
        ...(definition.focusPill ? { focusPill: definition.focusPill === "hidden" ? "hidden" as const : { label: definition.focusPill.label, labelKey: definition.focusPill.labelKey ?? `tasks.meta.${taskName}.focusPill` } } : {}),
        ...(definition.minStage ? { minStage: { ...definition.minStage } } : {}),
        ...(definition.minStageFor ? { minStageFor: definition.minStageFor } : {}),
        ...(definition.notRanked ? { notRanked: true as const } : {}),
        ...(definition.contentNote ? { contentNote: definition.contentNote, contentNoteKey: `tasks.meta.${taskName}.contentNote` } : {}),
        ...(definition.deviceSplitUnavailableKey ? { deviceSplitUnavailableKey: definition.deviceSplitUnavailableKey } : {})
    }
}

// Letter Search (location_probability): settings, timing and version live here
// rather than in locationProbabilityLogic.ts because the duration model and the
// message generator need them too, and this module has to stay import-free.
// The logic module and taskDuration.ts import them from here.
// Bump the version if the meaning of the summary changes (it also prefixes the
// summary's `design` string).
export const LPL_TASK_VERSION = "1.0"

// Fixed runner timing, shared with the duration model so the two cannot drift
// apart
export const LPL_TIMING = {
    GET_READY_MS: 2000,
    FIXATION_MS: 500,
    BLANK_MS: 400,
    FEEDBACK_MS: 600,
    QUESTION_LIMIT_MS: 30000,
    QUESTION_ARM_MS: 400
} as const

export interface LplConfig {
    trainingBlocks: number
    testBlocks: number
    richPer24: number
    itemsPerQuadrant: number
    lOffset: number
    timeoutMs: number
    practiceTrials: number
    errorFeedback: number
    confidenceQuestion: number
}

export const LPL_DEFAULT_CONFIG: LplConfig = {
    trainingBlocks: 4,
    testBlocks: 2,
    richPer24: 12,
    itemsPerQuadrant: 3,
    lOffset: 3,
    timeoutMs: 4000,
    practiceTrials: 8,
    errorFeedback: 1,
    confidenceQuestion: 1
}

// Whole number within [min, max]. Anything that is not a finite number or a
// numeric string gives the fallback; unlike `Number(x) || fallback`, a valid 0
// survives.
export function clampWhole(value: unknown, min: number, max: number, fallback: number): number {
    const parsed = typeof value === "number" ? value : typeof value === "string" && value.trim() !== "" ? Number(value) : NaN
    return Number.isFinite(parsed) ? Math.min(max, Math.max(min, Math.round(parsed))) : fallback
}

// The runner gets the raw stored config and /try validates the default config
// without the create route's clamping, so this validator clamps by itself.
export function validateLplConfig(config: unknown): LplConfig {
    const c = (config !== null && typeof config === "object" ? config : {}) as Record<string, unknown>
    const rich = clampWhole(c.richPer24, 6, 18, 12)
    return {
        trainingBlocks: clampWhole(c.trainingBlocks, 1, 8, 4),
        // 0 is valid (no test part): never use `|| default` here
        testBlocks: clampWhole(c.testBlocks, 0, 4, 2),
        // the rest of a block of 24 splits evenly over the three other
        // quarters only when the frequent quarter's share is a multiple of 3
        richPer24: Math.min(18, Math.max(6, 3 * Math.round(rich / 3))),
        itemsPerQuadrant: clampWhole(c.itemsPerQuadrant, 2, 4, 3),
        lOffset: clampWhole(c.lOffset, 0, 8, 3),
        timeoutMs: clampWhole(c.timeoutMs, 2000, 6000, 4000),
        practiceTrials: clampPracticeTrials(c.practiceTrials, 8),
        errorFeedback: clampWhole(c.errorFeedback, 0, 1, 1),
        confidenceQuestion: clampWhole(c.confidenceQuestion, 0, 1, 1)
    }
}

// Labels stay short because the settings cell truncates them; the
// descriptions become tooltips. A typed 13 for richPer24 becomes 12 when the
// edit is finished (the create form shows the effective config,
// effectiveConfig.ts); the description states the rounding as well.
export const LPL_CONFIG_FIELDS: TaskConfigField[] = [
    { key: "trainingBlocks", label: "Training Blocks", min: 1, max: 8, step: 1, description: "Blocks of 24 trials in which the T appears in one quarter more often (4 = 96 trials)." },
    { key: "testBlocks", label: "Test Blocks", min: 0, max: 4, step: 1, description: "Blocks of 24 trials after training with every quarter equally likely; 0 = no test part." },
    { key: "richPer24", label: "Frequent Quarter / 24", min: 6, max: 18, step: 3, description: "Targets in the frequent quarter per block of 24: 6, 9, 12, 15 or 18 (6 = no bias). Other values are rounded to a multiple of 3." },
    { key: "itemsPerQuadrant", label: "Letters / Quarter", min: 2, max: 4, step: 1, description: "Letters in each quarter of the display (3 = 12 letters)." },
    { key: "lOffset", label: "L Offset", min: 0, max: 8, step: 1, description: "Distance of each L's joint from the end of its bar, in 24ths of the letter size (0 = plain L; higher = more T-like, harder search)." },
    { key: "timeoutMs", label: "Timeout (ms)", min: 2000, max: 6000, step: 250 },
    { key: "errorFeedback", label: "Error Feedback", min: 0, max: 1, step: 1, description: "After errors: 'Wrong' or 'Too slow' after errors in the scored trials. Practice only: feedback in the practice trials only.", options: [{ value: 1, label: "After errors" }, { value: 0, label: "Practice only" }] },
    { key: "confidenceQuestion", label: "Confidence Question", min: 0, max: 1, step: 1, description: "Ask: after the final question, ask how sure the student is. Skip: leave this question out.", options: [{ value: 1, label: "Ask" }, { value: 0, label: "Skip" }] },
    PRACTICE_CONFIG_FIELD
]

// Redundant target task (redundant_target): settings, timing and version live
// here for the same reason as Letter Search's: the runner, the logic module
// (redundantTargetLogic.ts), the duration model and the message generator all
// need them, and this module has to stay import-free.
// 1.1 (v0.12.8, after the colleague's answers): the one-dot value is the
// mean of the left and the right value instead of the pooled median, twice
// as many two-dot as one-dot trials per side, no pause between trials, and
// the fixation cross stays on. Summaries of 1.0 are not comparable (the
// version check refuses them in a 1.1 session, see taskVersionCompat.ts).
export const RTE_TASK_VERSION = "1.1"

// Fixed runner timing, shared with the duration model. The design follows
// the lab of the colleague who asked for the task: fixation cross for
// 1000-1750 ms, dots for 150 ms, 1.5 s from dot onset to respond, and the
// next wait starts right after the response (no blank pause).
export const RTE_TIMING = {
    GET_READY_MS: 1500,
    // the dots are flashed briefly, as in the classic studies; the response
    // window (timeoutMs) runs from their onset
    STIMULUS_MS: 150,
    // a press this soon after a wait began is ignored: it is the tail of a
    // double tap on the previous dot, not an anticipation of the next one
    EARLY_IGNORE_MS: 250,
    // "Please press only when one or two dots appear." after an early
    // response or a false alarm
    NOTICE_MS: 1000,
    // an early response restarts the waiting time of its trial this often;
    // further early presses are only counted, so key mashing cannot stall the run
    MAX_RESTARTS: 2,
    // "Start the real task" reacts only after this time: the space bar and
    // Enter are response keys here, and a press meant for the next practice
    // trial must not start the scored trials
    TRANSITION_ARM_MS: 1000
} as const

// a type, not an interface: it must fit Record<string, unknown> (clampConfigToFields)
export type RedundantTargetSettings = {
    // trials with a dot on the left, and as many with a dot on the right;
    // trials with two dots are twice that, so one and two dots are shown
    // equally often
    trialsPerSide: number
    catchTrials: number
    minForeperiodMs: number
    maxForeperiodMs: number
    timeoutMs: number
    practiceTrials: number
}

export const RTE_DEFAULT_CONFIG: RedundantTargetSettings = {
    trialsPerSide: 16,
    catchTrials: 8,
    minForeperiodMs: 1000,
    maxForeperiodMs: 1750,
    timeoutMs: 1500,
    practiceTrials: 4
}

export const RTE_CONFIG_FIELDS: TaskConfigField[] = [
    { key: "trialsPerSide", label: "Trials / Side", min: 4, max: 40, step: 2, description: "Trials with a dot on the left and with a dot on the right; trials with dots on both sides are twice that, so one and two dots are shown equally often (16 = 64 trials with a dot)." },
    { key: "catchTrials", label: "Catch Trials", min: 0, max: 40, step: 2, description: "Trials without a dot; a response there counts as a false alarm. 0 = none." },
    { key: "minForeperiodMs", label: "Min Delay (ms)", min: 500, max: 3000, step: 50 },
    { key: "maxForeperiodMs", label: "Max Delay (ms)", min: 800, max: 5000, step: 50 },
    { key: "timeoutMs", label: "Response Timeout (ms)", min: 500, max: 3000, step: 50 },
    PRACTICE_CONFIG_FIELD
]

// The runner gets the raw stored config, so this validator clamps by itself.
// The two delays are not coupled here (a valid value never moves another
// field); the runner and the duration model take the smaller one as the
// lower bound.
export function validateRedundantTargetConfig(config: unknown): RedundantTargetSettings {
    const c = (config !== null && typeof config === "object" ? config : {}) as Record<string, unknown>
    const defaults = RTE_DEFAULT_CONFIG
    return {
        trialsPerSide: clampWhole(c.trialsPerSide, 4, 40, defaults.trialsPerSide),
        // 0 is valid (no catch trials): never use `|| default` here
        catchTrials: clampWhole(c.catchTrials, 0, 40, defaults.catchTrials),
        minForeperiodMs: clampWhole(c.minForeperiodMs, 500, 3000, defaults.minForeperiodMs),
        maxForeperiodMs: clampWhole(c.maxForeperiodMs, 800, 5000, defaults.maxForeperiodMs),
        timeoutMs: clampWhole(c.timeoutMs, 500, 3000, defaults.timeoutMs),
        practiceTrials: clampPracticeTrials(c.practiceTrials, defaults.practiceTrials)
    }
}

export type RedundantTargetCondition = "left" | "right" | "both" | "catch"

// Practice runs through the kinds of dot trial in this order; no catch
// trial in practice, so every practice trial is a reaction to practise
const RTE_PRACTICE_CYCLE: readonly RedundantTargetCondition[] = ["both", "left", "right"]

export function getRtePracticeConditions(practiceTrials: number): RedundantTargetCondition[] {
    const count = Math.max(0, Math.floor(practiceTrials))
    return Array.from({ length: count }, (_, index) => RTE_PRACTICE_CYCLE[index % RTE_PRACTICE_CYCLE.length])
}

// Visual search (visual_search_2afc) reports its slopes per item on the
// screen since 2.0. Version 1.0 counted the items of one of the two boxes, so
// its slopes and gap effects are twice as large and not comparable. The
// runner (visual_search.tsx) takes its version from here.
export const VISUAL_SEARCH_TASK_VERSION = "2.0"

// The median RT per search type and number of items on the screen, new in
// version 2.0 (computeVisualSearchSummary). A summary labelled 2.0 without
// them was computed per box by a page loaded before 2.0.
export const VISUAL_SEARCH_RT_KEYS = [
    "featureRt8", "featureRt16", "featureRt24", "featureRt32",
    "conjunctionRt8", "conjunctionRt16", "conjunctionRt24", "conjunctionRt32"
] as const

// N-back, signal detection and rapid visual processing compute d′ from the
// log-linear corrected rates since 1.1 (v0.25.0, sdtLogLinear in
// taskMath.ts; Hautus, 1995). 1.0 limited both rates to 0.005 and 0.995, so a
// run without a miss or a false alarm got 5.15 whatever the number of trials:
// the d′ values of 1.0 are not comparable, and a session of 1.0 takes no 1.1
// summaries (taskVersionCompat.ts). The runners take their version from here.
export const N_BACK_TASK_VERSION = "1.1"
export const SIGNAL_DETECTION_TASK_VERSION = "1.1"
export const RAPID_VISUAL_PROCESSING_TASK_VERSION = "1.1"

// Digit span (digit_span): settings, timing and versions live here because
// the runner, the logic module (digitSpanLogic.ts), the duration model and
// the message generator need them, and this module has to stay import-free.
// Two protocols with their own versions (TaskDefinition.versionFor):
// "2.0" (v0.13.1) two sequences per length with a stop rule; "1.0" the one
// sequence per length the task always had (digit_span_legacy.tsx), which
// sessions and lesson links from before v0.13.1 (maxSpan) keep running.
export const DIGIT_SPAN_TASK_VERSION = "2.0"
export const DIGIT_SPAN_LEGACY_VERSION = "1.0"
// keys a 2.0 summary must carry
export const DIGIT_SPAN_V2_KEYS = ["protocol", "forwardCorrect", "backwardCorrect", "headlineSpan"] as const
export const DS_TIMING = {
    GET_READY_MS: 1000,
    // "Recall forward" / "Recall backward" before every sequence
    HINT_MS: 1200,
    ITI_MS: 500,
    // fixation cross, then each digit on and a blank after it, also after the last
    FIXATION_MS: 500,
    DIGIT_MS: 800,
    BLANK_MS: 200,
    // "Time is up; response recorded." after a timeout
    TIMEOUT_NOTE_MS: 1500,
    // the note after an interruption, before the replacement
    RESUME_NOTE_MS: 2000,
    // the ungraded practice sequence of a direction may be repeated this often
    PRACTICE_RETRIES: 1,
    // the one-sequence protocol (digit_span_legacy.tsx): "Repeat ..." 1200 ms,
    // each digit 700 ms back to back, 300 ms before the entry, 500 ms between
    LEGACY_INSTRUCTION_MS: 1200,
    LEGACY_DIGIT_MS: 700,
    LEGACY_END_MS: 300
} as const
// a type, not an interface: it must fit Record<string, unknown> (clampConfigToFields)
export type DigitSpanSettings = {
    sequencesPerLength: number
    forwardBlock: number
    backwardBlock: number
    forwardMaxLength: number
    backwardMaxLength: number
    responseTimeoutMs: number
    directionOrder: number
    // the one-sequence protocol only: its longest length in both directions
    // (not a form field; lesson links from before v0.13.1 carry it)
    maxSpan: number
}
export const DIGIT_SPAN_DEFAULT_CONFIG: DigitSpanSettings = {
    sequencesPerLength: 2,
    forwardBlock: 1,
    backwardBlock: 1,
    forwardMaxLength: 9,
    backwardMaxLength: 8,
    responseTimeoutMs: 15000,
    directionOrder: 0,
    maxSpan: 7
}
export const DIGIT_SPAN_CONFIG_FIELDS: TaskConfigField[] = [
    { key: "sequencesPerLength", label: "Sequences / Length", min: 1, max: 2, step: 1, description: "Two per length: two different sequences at every length; a length counts with at least one correct sequence, and a direction ends after two misses at one length (new, in testing). One per length (older): the previous protocol, unchanged (one sequence per length from 3 to 7 digits, forward first); of the settings below only the response time applies, and its results are kept apart.", options: [{ value: 2, label: "Two per length" }, { value: 1, label: "One per length (older)" }] },
    { key: "forwardBlock", label: "Forward Block", min: 0, max: 1, step: 1, description: "Included: sequences repeated in the same order. Left out: a shorter session without this direction. One of the two blocks always stays included.", options: [{ value: 1, label: "Included" }, { value: 0, label: "Left out" }] },
    { key: "backwardBlock", label: "Backward Block", min: 0, max: 1, step: 1, description: "Included: sequences repeated in reverse order. Left out: a shorter session without this direction. One of the two blocks always stays included.", options: [{ value: 1, label: "Included" }, { value: 0, label: "Left out" }] },
    { key: "forwardMaxLength", label: "Forward: Longest Sequence", min: 7, max: 9, step: 1, description: "Forward sequences grow from 3 digits up to this length (7, 8 or 9)." },
    { key: "backwardMaxLength", label: "Backward: Longest Sequence", min: 6, max: 8, step: 1, description: "Backward sequences grow from 2 digits up to this length (6, 7 or 8)." },
    { key: "responseTimeoutMs", label: "Response Time (ms)", min: 12000, max: 20000, step: 1000, description: "Time to enter a sequence: 15 s by default, 12 to 20 s as a marked adaptation; what is typed when it runs out is scored." },
    { key: "directionOrder", label: "Block Order", min: 0, max: 2, step: 1, description: "Balanced: across the class, forward first for every second student. Forward first or Backward first: the same order for everyone.", options: [{ value: 0, label: "Balanced" }, { value: 1, label: "Forward first" }, { value: 2, label: "Backward first" }] }
]
// The runner gets the raw stored config and /try validates the default
// config without the create route's clamping, so this validator clamps by
// itself. A config from before v0.13.1 (maxSpan, no sequencesPerLength)
// keeps its protocol: one sequence per length from 3 to maxSpan in both
// directions, forward first, its response time.
export function validateDigitSpanConfig(config: unknown): DigitSpanSettings {
    const c = (config !== null && typeof config === "object" ? config : {}) as Record<string, unknown>
    const d = DIGIT_SPAN_DEFAULT_CONFIG
    if (c.sequencesPerLength === undefined && c.maxSpan !== undefined) {
        return {
            ...d,
            sequencesPerLength: 1,
            directionOrder: 1,
            maxSpan: clampWhole(c.maxSpan, 3, 9, 7),
            responseTimeoutMs: clampWhole(c.responseTimeoutMs, 4000, 20000, 12000)
        }
    }
    const sequencesPerLength = clampWhole(c.sequencesPerLength, 1, 2, d.sequencesPerLength)
    // the two-sequence protocol: 12 to 20 s, as the form allows; one
    // sequence per length keeps the shorter times older links may carry
    const responseTimeoutMs = sequencesPerLength === 2
        ? clampWhole(c.responseTimeoutMs, 12000, 20000, d.responseTimeoutMs)
        : clampWhole(c.responseTimeoutMs, 4000, 20000, d.responseTimeoutMs)
    const settings: DigitSpanSettings = {
        sequencesPerLength,
        forwardBlock: clampWhole(c.forwardBlock, 0, 1, d.forwardBlock),
        backwardBlock: clampWhole(c.backwardBlock, 0, 1, d.backwardBlock),
        forwardMaxLength: clampWhole(c.forwardMaxLength, 7, 9, d.forwardMaxLength),
        backwardMaxLength: clampWhole(c.backwardMaxLength, 6, 8, d.backwardMaxLength),
        responseTimeoutMs,
        directionOrder: clampWhole(c.directionOrder, 0, 2, d.directionOrder),
        maxSpan: clampWhole(c.maxSpan, 3, 9, d.maxSpan)
    }
    // a session needs at least one direction
    if (settings.forwardBlock === 0 && settings.backwardBlock === 0) {
        settings.forwardBlock = 1
        settings.backwardBlock = 1
    }
    return settings
}

// Delay discounting (delay_discounting): five decisions, no settings. The
// amounts, delays and steps are fixed in delayDiscountingLogic.ts; the
// runner and the duration model share these numbers.
export const DELAY_DISCOUNTING_TASK_VERSION = "1.0"
export const DD_DECISIONS = 5
export const DD_TIMING = {
    // blank between two decisions, so the cards visibly change
    BETWEEN_MS: 250,
    // "Your five decisions are complete." before the result
    DONE_MS: 1000
} as const
// a type, not an interface: it must fit Record<string, unknown> (clampConfigToFields)
export type DelayDiscountingSettings = Record<string, never>

// Colour-word contingency learning (contingency_learning): a lecture version
// with one setting, the preview (the string in white before its colour; 0 ms
// is the 1.0 procedure). The stimulus lists, the words and the scoring live
// in contingencyLearningLogic.ts; the runner, the scoring and the duration
// model share these numbers. 1.1 (v0.18.17): the keys S D J K instead of
// F G H J, the preview, and the effect split by the words whose dominant
// colour the student named in the questions.
export const CONTINGENCY_LEARNING_TASK_VERSION = "1.1"
export const CL_STRUCTURE = {
    WORDS: 4,
    BLOCKS: 3,
    TRIALS_PER_BLOCK: 48,
    // per word and block: 9 trials in its dominant colour, 1 in each other
    DOMINANT_PER_WORD: 9,
    PRACTICE_TRIALS: 16,
    // correct practice responses needed for the test, and the attempts
    PRACTICE_PASS: 12,
    PRACTICE_ATTEMPTS: 2
} as const
export const CL_TIMING = {
    FIXATION_MS: 300,
    STIMULUS_LIMIT_MS: 2000,
    PRACTICE_FEEDBACK_MS: 500,
    ITI_MS: 300,
    // "Thank you" before the result
    THANKS_MS: 1200,
    // a screen with answer buttons ignores clicks this long after it appears,
    // so the second click of a double-click cannot answer it unseen
    ARM_MS: 400
} as const
export const CL_THRESHOLDS = {
    // RTs count from here (faster = premature, an error) up to the limit
    RT_MIN_MS: 250,
    RT_MAX_MS: 2000,
    // a personal effect needs this many usable RTs and this accuracy
    MIN_FREQUENT_RTS: 54,
    MIN_RARE_RTS: 18,
    MIN_ACCURACY_PCT: 75,
    // a block's means, and the means of the words named or not named in the
    // questions, need this many usable RTs
    BLOCK_MIN_FREQUENT_RTS: 18,
    BLOCK_MIN_RARE_RTS: 6
} as const
// the preview (1.1): the string in white before its colour appears (ms); 0
// shows it coloured at once, as 1.0 did
export const CL_PREVIEW = {
    DEFAULT_MS: 250,
    MIN_MS: 0,
    MAX_MS: 500,
    STEP_MS: 50
} as const
// a type, not an interface: it must fit Record<string, unknown> (clampConfigToFields)
export type ContingencyLearningSettings = {
    previewMs: number
}
export const CL_DEFAULT_CONFIG: ContingencyLearningSettings = { previewMs: CL_PREVIEW.DEFAULT_MS }
export const CL_CONFIG_FIELDS: TaskConfigField[] = [
    { key: "previewMs", label: "Preview (ms)", min: CL_PREVIEW.MIN_MS, max: CL_PREVIEW.MAX_MS, step: CL_PREVIEW.STEP_MS, description: "The string appears in white this long before its colour; the reaction time counts from the colour. 0 = coloured at once (the classic procedure)." }
]
// the runner gets the raw stored config, so this validator clamps by itself
export function validateContingencyLearningConfig(config: unknown): ContingencyLearningSettings {
    const c = (config !== null && typeof config === "object" ? config : {}) as Record<string, unknown>
    return { previewMs: clampWhole(c.previewMs, CL_PREVIEW.MIN_MS, CL_PREVIEW.MAX_MS, CL_DEFAULT_CONFIG.previewMs) }
}

// Serial position, free recall (serial_position): lists of 15 words shown
// one at a time, then free recall typed one word at a time. Pools, forms
// and scoring: serialPositionLogic.ts; the runner, the scoring and the
// duration model share these numbers.
export const SERIAL_POSITION_TASK_VERSION = "1.0"
// v0.20.9: a session with the filler task (every student or half of the
// class) is a marked variant with its own version: the 30 s of counting
// remove the recency part by design, so its results are never pooled with
// the standard (rankings, compare page, COIL)
export const SERIAL_POSITION_FILLER_VERSION = "1.0-filler"
export const SP_STRUCTURE = {
    LIST_LENGTH: 15,
    LISTS: 2,
    PRACTICE_WORDS: 3,
    // 15 cyclic shifts × 2 list orders
    FORMS: 30,
    MAX_ENTRY_CHARS: 40,
    MAX_ENTRIES: 40,
    // the typo-tolerant pass needs this many letters
    FUZZY_MIN_LETTERS: 5
} as const
export const SP_TIMING = {
    FIXATION_MS: 1000,
    WORD_MS: 1000,
    BLANK_MS: 500,
    PRACTICE_RECALL_MS: 12000,
    // from the end of one recall to the next list's fixation: "Time is up"
    // (RECALL_END_MS), then "The next list will begin shortly"
    SWITCH_MS: 5000,
    // "Time is up" before the next step
    RECALL_END_MS: 1500,
    // v0.20.9 (a lecturer's wish): the filler task between the last word and the
    // recall, counting backwards in threes (Glanzer & Cunitz, 1966, Exp. 2);
    // the practice list has a short one so the input is known beforehand
    FILLER_MS: 30000,
    PRACTICE_FILLER_MS: 10000
} as const
// the filler task setting: 0 none (the standard), 1 every student, 2 half
// of the class (the server assigns filler or none for the whole run)
export const SP_FILLER = { NONE: 0, ALL: 1, HALF: 2 } as const
// the condition factor of the "half of the class" setting (TaskAssignmentDesign)
export const SP_FILLER_GROUPS = ["noFiller", "filler"] as const
export type SpFillerGroup = typeof SP_FILLER_GROUPS[number]
// a type, not an interface: it must fit Record<string, unknown> (clampConfigToFields)
export type SerialPositionSettings = {
    lists: number
    recallSeconds: number
    fillerTask: number
}
export const SERIAL_POSITION_DEFAULT_CONFIG: SerialPositionSettings = { lists: 2, recallSeconds: 60, fillerTask: SP_FILLER.NONE }
export const SERIAL_POSITION_CONFIG_FIELDS: TaskConfigField[] = [
    { key: "lists", label: "Lists", min: 1, max: 2, step: 1, description: "Two lists of 15 words are the standard; one list saves about 85 seconds and gives a coarser personal curve." },
    { key: "recallSeconds", label: "Recall Time (s)", min: 45, max: 60, step: 15, description: "Free recall after each list. 60 s is the standard; 45 s changes the recall conditions and should be reported as such." },
    { key: "fillerTask", label: "Filler Task", min: 0, max: 2, step: 1, description: "30 s of counting backwards in threes between the last word and the recall (Glanzer & Cunitz, 1966). None: the standard. Every student: everyone counts. Half of the class: assigned at random, so the dashboard compares both curves. A session with the filler task is a variant of its own and is not published in the rankings.", options: [{ value: 0, label: "None" }, { value: 1, label: "Every student" }, { value: 2, label: "Half of the class" }] }
]
// Semantic priming (semantic_priming): a fixed lecture version, no
// settings. Material, versions and scoring: semanticPrimingMaterials.ts and
// semanticPrimingLogic.ts; the runner, the scoring and the duration model
// share these numbers.
export const SEMANTIC_PRIMING_TASK_VERSION = "1.0"
export const SPM_STRUCTURE = {
    BLOCKS: 3,
    // 8 related, 8 unrelated and 16 nonword targets per block
    TRIALS_PER_BLOCK: 32,
    PRACTICE_TRIALS: 12,
    PRACTICE_PASS: 10,
    PRACTICE_ATTEMPTS: 2,
    // at most this many answers of one kind (word or nonword) in a row
    MAX_RUN: 4
} as const
export const SPM_TIMING = {
    FIXATION_MS: 500,
    // the prime; the target replaces it without a blank (SOA 200 ms)
    PRIME_MS: 200,
    TARGET_LIMIT_MS: 1500,
    PRACTICE_FEEDBACK_MS: 500,
    ITI_MS: 500,
    THANKS_MS: 1500,
    // a screen with answer buttons ignores clicks this long after it appears
    ARM_MS: 400
} as const
export const SPM_THRESHOLDS = {
    RT_MIN_MS: 200,
    RT_MAX_MS: 1500,
    // a personal effect needs this many usable RTs per word condition and this accuracy
    MIN_RTS_PER_CONDITION: 12,
    MIN_ACCURACY_PCT: 80
} as const
export type SemanticPrimingSettings = Record<string, never>

// Risky-choice framing (framing): one decision, no settings. The wording
// (gain or loss) is the condition the server assigns, the order of the two
// programmes is balanced within each wording. Material: framingMaterials.ts;
// records and scoring: framingLogic.ts.
export const FRAMING_TASK_VERSION = "1.0"
export const FRAMING_TIMING = {
    // "Your decision is saved." before the result
    DONE_MS: 1000
} as const
export type FramingSettings = Record<string, never>

// Inhibition of return (inhibition_of_return): 1.1 (v0.18.21) answers to
// the target's shape (a triangle pointing up or down), never to its
// location, so the flash cannot prime the response; the mean cue-target SOA
// is a setting, jittered per trial. The deck and the scoring live in
// inhibitionOfReturnLogic.ts; the runner and the duration model share these
// numbers.
export const IOR_TASK_VERSION = "1.1"
export const IOR_TIMING = {
    GET_READY_MS: 1000,
    FIXATION_MS: 1000,
    // the flash in one outer box
    CUE_MS: 150,
    // every trial's SOA is the setting plus or minus up to this much
    SOA_JITTER_MS: 100,
    // the blank between trials, uniform in this range
    ITI_MIN_MS: 500,
    ITI_MAX_MS: 1000
} as const
// a type, not an interface: it must fit Record<string, unknown> (clampConfigToFields)
export type InhibitionOfReturnSettings = {
    trialsCount: number
    timeoutMs: number
    // the mean interval from the flash's onset to the target (ms)
    soaMs: number
    // v0.25.0: the practice block (a session stored before it has none; its
    // runner then shows no practice, a clone gets the default)
    practiceTrials: number
}
export const IOR_DEFAULT_CONFIG: InhibitionOfReturnSettings = { trialsCount: 50, timeoutMs: 1500, soaMs: 600, practiceTrials: 4 }
export const IOR_CONFIG_FIELDS: TaskConfigField[] = [
    { key: "trialsCount", label: "Total Trials", min: 8, max: 240, step: 4 },
    { key: "soaMs", label: "Cue-Target SOA (ms)", min: 300, max: 1500, step: 50, description: "The mean interval from the onset of the flash to the target; every trial varies it by up to 100 ms either way. Inhibition of return needs about 300 ms or more; 1.0 used 500 to 700." },
    { key: "timeoutMs", label: "Timeout (ms)", min: 250, max: 5000, step: 50 },
    PRACTICE_CONFIG_FIELD
]
// the runner gets the raw stored config (a 1.0 session has no SOA), so
// this validator clamps by itself
export function validateInhibitionOfReturnConfig(config: unknown): InhibitionOfReturnSettings {
    const c = (config !== null && typeof config === "object" ? config : {}) as Record<string, unknown>
    const defaults = IOR_DEFAULT_CONFIG
    return {
        trialsCount: clampWhole(c.trialsCount, 8, 240, defaults.trialsCount),
        timeoutMs: clampWhole(c.timeoutMs, 250, 5000, defaults.timeoutMs),
        soaMs: clampWhole(c.soaMs, 300, 1500, defaults.soaMs),
        practiceTrials: clampPracticeTrials(c.practiceTrials, defaults.practiceTrials)
    }
}

// Posner cueing (posner_cueing): 1.1 (v0.18.20) answers to the target's
// shape (a triangle pointing up or down), never to its location, so the
// cue cannot prime the response; the cue-target SOA and the share of valid
// directional cues are settings. The deck and the scoring live in
// posnerCueingLogic.ts; the runner and the duration model share these numbers.
// 1.2 (v0.29.0, a lecturer's wish): the setting cueType. Peripheral (0, the
// default) is 1.1 unchanged (deck, timing, drawing, scoring, texts). Central
// (1) puts an arrow at the fixation cross that points to one box and stays
// until the answer (endogenous orienting): no neutral trials, 64 trials by
// default, an SOA of 500 ms by default and at least 300 ms. The arrow is a
// variant with its own version (POSNER_CENTRAL_VERSION, versionFor), so its
// results are never pooled or ranked with the flash. The flash keeps the
// stored version 1.1, as every task that gained a settings variant kept its
// standard version (Sperling 1.0 / 1.0-set, DRM 1.0 / 1.0-a10): a 1.1
// session that is open at the update continues, and the published 1.1 rows
// stay in the rankings, comparable with new flash sessions. "1.2" names
// the task's release with the cue type and the arrow's variant version.
export const POSNER_CUEING_TASK_VERSION = "1.1"
export const POSNER_CENTRAL_VERSION = "1.2-central"
// the stored values of the setting cueType
export const POSNER_CUE_TYPE = { PERIPHERAL: 0, CENTRAL: 1 } as const
export const POSNER_TIMING = {
    GET_READY_MS: 2000,
    FIXATION_MIN_MS: 400,
    FIXATION_MAX_MS: 800,
    // the peripheral flash; the blank up to the SOA follows
    CUE_MS: 100,
    ITI_MS: 300
} as const
export const POSNER_STRUCTURE = {
    // trials with both boxes flashing (neutral cue)
    NEUTRAL_SHARE: 0.2
} as const
// the central arrow (cueType 1): its own default trial count (no neutral
// trials: 48 valid and 16 invalid at 75 %) and SOA, and the least SOA (an
// arrow needs about 300 ms for its full effect; Chica et al., 2014)
export const POSNER_CENTRAL = {
    TRIALS: 64,
    SOA_MS: 500,
    MIN_SOA_MS: 300
} as const
// a type, not an interface: it must fit Record<string, unknown> (clampConfigToFields)
export type PosnerCueingSettings = {
    trialsCount: number
    timeoutMs: number
    practiceTrials: number
    // from the cue's onset to the target (ms)
    soaMs: number
    // the share of the directional cues that point to the target's box (percent)
    validPct: number
    // 1.2: POSNER_CUE_TYPE, 0 the peripheral flash, 1 the central arrow
    cueType: number
}
export const POSNER_DEFAULT_CONFIG: PosnerCueingSettings = { trialsCount: 48, timeoutMs: 1500, practiceTrials: 4, soaMs: 150, validPct: 75, cueType: POSNER_CUE_TYPE.PERIPHERAL }
export const POSNER_CONFIG_FIELDS: TaskConfigField[] = [
    { key: "cueType", label: "Cue Type", min: 0, max: 1, step: 1, description: "Peripheral (flash): before the target one box flashes for 100\u00a0ms, or both boxes (one trial in five, neutral). Central (arrow): the cross in the center turns into an arrow that points to one box and stays until the answer; there are no neutral trials. Switching the cue type also switches Total Trials (48 or 64) and the SOA (150 or 500\u00a0ms) to the other type's default unless you changed them; an SOA below the central minimum of 300\u00a0ms is raised to 300. A session with the arrow is a variant of its own and is not published in the rankings.", options: [{ value: POSNER_CUE_TYPE.PERIPHERAL, label: "Peripheral (flash)" }, { value: POSNER_CUE_TYPE.CENTRAL, label: "Central (arrow)" }] },
    { key: "trialsCount", label: "Total Trials", min: 12, max: 240, step: 4 },
    { key: "soaMs", label: "Cue-Target SOA (ms)", min: 100, max: 1000, step: 50, description: "From the onset of the cue to the target. Peripheral flash (lasts 100\u00a0ms): 100 to 1,000\u00a0ms, 150 by default; short values (100-200) show exogenous facilitation, long ones let inhibition of return set in. Central arrow (stays until the answer): 300 to 1,000\u00a0ms, 500 by default, because an arrow needs about 300\u00a0ms for its full effect." },
    { key: "validPct", label: "Valid Cues (%)", min: 50, max: 95, step: 5, description: "Share of the directional cues that point to the target's box; 50 = a non-predictive cue. With the peripheral flash one trial in five has a neutral cue (both boxes flash); the central arrow has no neutral trials." },
    { key: "timeoutMs", label: "Timeout (ms)", min: 250, max: 5000, step: 50 },
    PRACTICE_CONFIG_FIELD
]
// the cue type of a config: the nearest of the two values, the peripheral
// flash for a config without one (every session and link from before 1.2)
export function posnerCueTypeOf(config: unknown): number {
    const c = (config !== null && typeof config === "object" ? config : {}) as Record<string, unknown>
    const given = typeof c.cueType === "number" || (typeof c.cueType === "string" && c.cueType.trim() !== "") ? c.cueType : undefined
    return nearestChoice(given, [POSNER_CUE_TYPE.PERIPHERAL, POSNER_CUE_TYPE.CENTRAL], POSNER_CUE_TYPE.PERIPHERAL)
}
// the defaults that depend on the cue type (TaskDefinition.defaultsFor):
// the trial count and the SOA, and the least SOA the cue type allows
export function posnerDefaultsForCueType(cueType: number): { trialsCount: number; soaMs: number; minSoaMs: number } {
    return cueType === POSNER_CUE_TYPE.CENTRAL
        ? { trialsCount: POSNER_CENTRAL.TRIALS, soaMs: POSNER_CENTRAL.SOA_MS, minSoaMs: POSNER_CENTRAL.MIN_SOA_MS }
        : { trialsCount: POSNER_DEFAULT_CONFIG.trialsCount, soaMs: POSNER_DEFAULT_CONFIG.soaMs, minSoaMs: 100 }
}
// the runner gets the raw stored config (a 1.0 session has no SOA or
// validity, a 1.1 session no cue type), so this validator clamps by itself.
// 1.2: a missing trial count or SOA takes the cue type's default, and the
// central arrow raises any SOA below 300 ms to 300 (a stored central
// session never runs below it, whatever its config says)
export function validatePosnerCueingConfig(config: unknown): PosnerCueingSettings {
    const c = (config !== null && typeof config === "object" ? config : {}) as Record<string, unknown>
    const defaults = POSNER_DEFAULT_CONFIG
    const cueType = posnerCueTypeOf(c)
    const byCue = posnerDefaultsForCueType(cueType)
    return {
        trialsCount: clampWhole(c.trialsCount, 12, 240, byCue.trialsCount),
        timeoutMs: clampWhole(c.timeoutMs, 250, 5000, defaults.timeoutMs),
        practiceTrials: clampPracticeTrials(c.practiceTrials, defaults.practiceTrials),
        soaMs: clampWhole(c.soaMs, byCue.minSoaMs, 1000, byCue.soaMs),
        validPct: clampWhole(c.validPct, 50, 95, defaults.validPct),
        cueType
    }
}

// Anchoring (anchoring): four estimation questions, no settings. The anchor
// group (all four low or all four high) is the condition the server
// assigns, the order of the items is balanced within each group. Material
// and facts: anchoringMaterials.ts; records and scoring: anchoringLogic.ts.
// 1.1 (v0.18.19): the comparison question has two answers again (smaller,
// larger); 1.0 also offered "about the same".
export const ANCHORING_TASK_VERSION = "1.1"
export const ANCHORING_TIMING = {
    // "Your answers are saved." before the result
    DONE_MS: 1000
} as const
export type AnchoringSettings = Record<string, never>

// Representativeness (representativeness): two conjunction cases and two
// base-rate cases, no settings. The share in the file (30 or 70 of 100) is
// the condition the server assigns; the order of the cases within the two
// parts and the order of the two statements are balanced within each
// group. Material: representativenessMaterials.ts; records and scoring:
// representativenessLogic.ts.
export const REPRESENTATIVENESS_TASK_VERSION = "1.0"
export const REPRESENTATIVENESS_TIMING = {
    // "Your answers are saved." before the result
    DONE_MS: 1000
} as const
export type RepresentativenessSettings = Record<string, never>

// Affective / evaluative priming (affective_priming): a fixed lecture
// version, no settings. The key mapping (positive on the left or on the
// right) is the one balanced factor the server assigns; the order of the
// trials is drawn per student. Material: affectivePrimingMaterials.ts;
// records and scoring: affectivePrimingLogic.ts; the runner, the scoring and
// the duration model share these numbers.
export const AFFECTIVE_PRIMING_TASK_VERSION = "1.0"
// the frozen German word set; a changed word is a new version
export const AFP_MATERIAL_VERSION = "de-1"
// one frozen set per material language (Batch 10: fr, es, it and the
// Brazilian set under the language pt; Batch 11: en; December 2026: el, pl, tr, zh, ja; January 2027: ar, fa, he, hu; the
// ids as delivered)
export const AFP_MATERIAL_VERSIONS = { de: AFP_MATERIAL_VERSION, en: "en-1", fr: "fr-1", es: "es-1", it: "it-1", pt: "pt-BR-1", el: "el-1", pl: "pl-1", tr: "tr-1", zh: "zh-1", ja: "ja-1", ar: "ar-1", fa: "fa-1", he: "he-1", hu: "hu-1" } as const
export const AFP_STRUCTURE = {
    SECTIONS: 3,
    // 8 trials of each of the four cells per section
    TRIALS_PER_SECTION: 32,
    MAIN_TRIALS: 96,
    PRACTICE_TRIALS: 12,
    // at least this many correct first answers in time out of 12
    PRACTICE_PASS: 8,
    PRACTICE_ATTEMPTS: 2,
    // at most this many equal target valences or equal match conditions in a row
    MAX_RUN: 3
} as const
export const AFP_TIMING = {
    FIXATION_MS: 400,
    PRIME_MS: 200,
    // the empty word area between prime and target (SOA 300 ms)
    BLANK_MS: 100,
    TARGET_LIMIT_MS: 1800,
    // after the answer or the time limit; in practice its first 300 ms carry the feedback
    ITI_MS: 500,
    PRACTICE_FEEDBACK_MS: 300,
    THANKS_MS: 1500,
    // a measured prime or blank phase further than this from its plan marks the trial technically invalid
    TIMING_TOLERANCE_MS: 50,
    // a screen with buttons ignores clicks this long after it appears
    ARM_MS: 400
} as const
export const AFP_THRESHOLDS = {
    // usable reaction times: correct first answers from 200 to 1800 ms inclusive
    RT_MIN_MS: 200,
    RT_MAX_MS: 1800,
    // a personal difference needs this many usable reaction times in each of the four cells
    MIN_USABLE_PER_CELL: 12
} as const
export const AFP_KEY_MAPPINGS = ["positiveLeft", "positiveRight"] as const
export type AfpKeyMapping = (typeof AFP_KEY_MAPPINGS)[number]
export type AffectivePrimingSettings = Record<string, never>

// Metamemory illusion: font size and judgments of learning (font_size_jol):
// 24 words, 12 in small and 12 in large print, each followed by a judgement
// of learning (0 to 100 %, at most 5 s), then one free recall. The only
// setting is the recall time: 60 s (standard) or 45 s, a marked variant
// with its own version, so the two are never pooled. Material:
// fontSizeJolMaterials.ts; forms, records and scoring: fontSizeJolLogic.ts;
// the runner, the scoring and the duration model share these numbers.
export const FONT_SIZE_JOL_TASK_VERSION = "1.0"
export const FONT_SIZE_JOL_SHORT_RECALL_VERSION = "1.0-45s"
// the frozen German word pool; a changed word is a new version
export const FSJ_MATERIAL_VERSION = "font-de-own-v1"
export const FSJ_STRUCTURE = {
    WORDS: 24,
    PER_SIZE: 12,
    PRACTICE_WORDS: 2,
    // 24 cyclic shifts of the base order x 2 complementary size sequences
    SHIFTS: 24,
    // the server hands the forms out in shuffled blocks of all 48
    FORMS: 48,
    // the expectation and calibration measures need this many valid
    // judgements in each size
    MIN_VALID_JOLS: 10,
    // the typo-tolerant pass looks at targets of at least this many characters
    FUZZY_MIN_CHARS: 5,
    MAX_ENTRY_CHARS: 40,
    MAX_ENTRIES: 40
} as const
// the eleven values of the judgement of learning, in percent
export const FSJ_JOL_VALUES = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100] as const
// CSS pixels of the two print sizes (the app's Public Sans, weight 400):
// they never follow the window and set no physical size
export const FSJ_SIZES = { SMALL_PX: 24, LARGE_PX: 64 } as const
export const FSJ_TIMING = {
    // before the first word of the test
    FIXATION_MS: 1000,
    WORD_MS: 1500,
    // the judgement page without the word: a choice ends it at once
    JOL_LIMIT_MS: 5000,
    BLANK_MS: 500,
    PRACTICE_RECALL_MS: 10000,
    // "Time is up" after a recall, before the next screen
    RECALL_END_MS: 1500,
    // a page with buttons ignores presses this long after it appears
    ARM_MS: 400
} as const
// the least stimulus area (CSS pixels); every word must also fit on one line
// at both sizes in the loaded font
export const FSJ_STAGE = { MIN_WIDTH_PX: 280, MIN_HEIGHT_PX: 180 } as const
// the 48 forms "0" to "47" (fontSizeJolLogic.ts formFromId): the size
// sequence (1 = large-small-small-large six times, 2 = the complement) and
// the cyclic shift of the base order (0 to 23), as one factor so that a
// complete block of 48 students holds every form once
export const FSJ_FORMS: readonly string[] = Array.from({ length: 48 }, (_, index) => String(index))
// a type, not an interface: it must fit Record<string, unknown> (clampConfigToFields)
export type FontSizeJolSettings = {
    recallSeconds: number
}
export const FONT_SIZE_JOL_DEFAULT_CONFIG: FontSizeJolSettings = { recallSeconds: 60 }
export const FONT_SIZE_JOL_CONFIG_FIELDS: TaskConfigField[] = [
    { key: "recallSeconds", label: "Recall Time (s)", min: 45, max: 60, step: 15, description: "Free recall after the 24 words. 60 s is the standard; 45 s is a marked variant with its own task version, kept apart from 60-s sessions (not published in the rankings)." }
]
// the runner gets the raw stored config and /try validates the default
// config: 45 or 60 s only, other values go to the nearer
export function validateFontSizeJolConfig(config: unknown): FontSizeJolSettings {
    const raw = (config && typeof config === "object" ? config : {}) as Record<string, unknown>
    return { recallSeconds: nearestChoice(raw.recallSeconds, [45, 60], FONT_SIZE_JOL_DEFAULT_CONFIG.recallSeconds) }
}

// Continuous colour report with two or six colours (color_report): a
// lecture version with one setting since v0.33.0, the larger load (6, the
// standard, or 4). Every student gets an individual
// sequence from a seeded, versioned generator (colorReportLogic.ts), so no
// assignment by the server. The palette and the geometry live in
// colorReportMaterials.ts; the runner, the scoring, the room check and the
// duration model share these numbers.
export const COLOR_REPORT_TASK_VERSION = "1.0"
// v0.33.0 (a lecturer's remark, an owner's decision): a session whose
// larger load is 4 instead of 6 runs this variant. Its headline, its
// summary keys (err4, valid4, e4b1Pct ... in place of those with a 6) and
// its name differ, so it is never ranked or compared with standard classes
// (the publish route's variant_not_ranked)
export const COLOR_REPORT_LOAD4_VERSION = "1.0-load4"
export const COLOR_REPORT_DEFAULT_CONFIG = { largerLoad: 6 }
// the generator of the stimulus sequence: a changed rule or draw order is
// a new version (the summary carries it with the seed, which together
// reproduce every array, target and wheel rotation)
export const CCR_GENERATOR_VERSION = "ccr-gen-1"
export const CCR_STRUCTURE = {
    // the two memory loads (coloured squares in the array)
    LOADS: [2, 6],
    MAIN_TRIALS: 48,
    TRIALS_PER_LOAD: 24,
    BLOCKS: 2,
    TRIALS_PER_BLOCK: 24,
    PER_LOAD_PER_BLOCK: 12,
    PRACTICE_TRIALS: 6,
    PRACTICE_PER_LOAD: 3,
    // eight places on a circle, position 1 at the top, numbered clockwise
    POSITIONS: 8,
    // per load every position is the target exactly this often
    TARGETS_PER_POSITION: 3,
    // per load the targets fall twice into each of the twelve 30-degree sectors
    SECTORS: 12,
    TARGETS_PER_SECTOR: 2,
    // at most this many trials of one load in a row, over all 48
    MAX_RUN: 3,
    PALETTE_SIZE: 180,
    // smallest circular distance between two colours of one array (degrees)
    MIN_COLOR_DISTANCE_DEG: 30,
    // the error profile: six fixed bins of 30 degrees
    ERROR_BINS: 6
} as const
export const CCR_TIMING = {
    FIXATION_MS: 500,
    // nominal: set to the nearest whole number of frames before each block
    ARRAY_MS: 200,
    // from the frame that hides the array
    RETENTION_MS: 900,
    RESPONSE_LIMIT_MS: 8000,
    // practice and demo: target, choice and deviation after a confirmed answer
    FEEDBACK_MS: 1000,
    // "No confirmed colour recorded" after the time limit
    OMISSION_MS: 1000,
    ITI_MS: 400,
    THANKS_MS: 1500,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400
} as const
export const CCR_THRESHOLDS = {
    // confirmed, technically valid answers needed per load for a personal difference
    MIN_VALID_PER_LOAD: 16,
    // a class mean difference below this many degrees gets the sentence
    // "the expected load difference is not clearly visible"
    UNCLEAR_EFFECT_DEG: 5
} as const
// CSS pixels (fixed, never derived from the window)
export const CCR_GEOMETRY = {
    STAGE_PX: 320,
    POSITION_RADIUS_PX: 80,
    SQUARE_PX: 28,
    WHEEL_INNER_PX: 108,
    WHEEL_OUTER_PX: 132,
    // a press this far outside the ring still selects (same angle rule)
    TAP_TOLERANCE_PX: 12,
    BACKGROUND: "#777777"
} as const
// the area the runner needs: the 320 x 320 field with the confirm row below
// (upright) or the controls beside it (short landscape windows), with a
// margin of 8 px on each side of a narrow screen (a 336 px window passes)
export const CCR_STAGE = {
    width: 320,
    height: 420,
    landscape: { width: 480, height: 340 },
    chrome: { width: 16, height: 40 }
} as const
export interface ColorReportSettings {
    // the larger of the two loads: 6 (the standard) or 4
    largerLoad: 4 | 6
}

// 4 only when the setting says 4; anything else (a stored session from
// before the setting, an odd value) is the standard
export function validateColorReportConfig(config: unknown): ColorReportSettings {
    const raw = (config && typeof config === "object" ? config : {}) as Record<string, unknown>
    return { largerLoad: Number(raw.largerLoad) === 4 ? 4 : 6 }
}

export const COLOR_REPORT_CONFIG_FIELDS: TaskConfigField[] = [
    {
        key: "largerLoad",
        label: "Larger memory load (colours)",
        min: 4,
        max: 6,
        step: 2,
        description: "Every run compares two colours with a larger number of colours. 6 is the standard. With 4 the task is less frustrating and should still show a clear difference to two colours. A session with 4 is evaluated on its own and is not listed in the rankings."
    }
]

// Flower-insect Implicit Association Test (iat_flowers_insects): the
// seven-section standard procedure with 190 classifications (Greenwald,
// McGhee & Schwartz, 1998; structure after Greenwald et al., 2022) and the
// D score with built-in error correction (Greenwald, Nosek & Banaji,
// 2003). No settings. The start order (A or B first) and the side of
// "pleasant" (within each start order) are the two balanced factors the
// server assigns. Material: iatMaterials.ts; plan, records and scoring:
// iatLogic.ts; the runner, the scoring and the duration model share these
// numbers.
export const IAT_TASK_VERSION = "1.0"
// the frozen German word set; a changed word is a new version
export const IAT_MATERIAL_VERSION = "de-1"
// one frozen set per material language (Batch 10: fr, es, it and the
// Brazilian set under the language pt; December 2026: el, pl, tr, zh, ja; January 2027: ar, fa, he, hu; the ids as delivered)
export const IAT_MATERIAL_VERSIONS = { de: IAT_MATERIAL_VERSION, en: "en-1", fr: "fr-1", es: "es-1", it: "it-1", pt: "pt-BR-1", el: "el-1", pl: "pl-1", tr: "tr-1", zh: "zh-1", ja: "ja-1", ar: "ar-1", fa: "fa-1", he: "he-1", hu: "hu-1" } as const
export const IAT_STRUCTURE = {
    SECTIONS: 7,
    // trials of sections 1 to 7: 190 in all; 3, 4, 6 and 7 (120) enter D
    SECTION_TRIALS: [20, 20, 20, 40, 30, 20, 40],
    TOTAL_TRIALS: 190,
    // at most this many equal correct sides in a row, in every section
    MAX_RUN: 3
} as const
export const IAT_TIMING = {
    // the empty word area after the confirmed start of a section, and after Continue
    SECTION_BLANK_MS: 500,
    // the empty word area after a correct answer
    ITI_MS: 250,
    // after this long without the correct side the neutral reminder line appears
    REMINDER_MS: 10000,
    THANKS_MS: 1500,
    // a screen with buttons ignores clicks this long after it appears
    ARM_MS: 400
} as const
export const IAT_THRESHOLDS = {
    // times above this (whole ms) leave the D computation; exactly 10 000 stays
    MAX_RT_MS: 10000,
    // a time to the correct answer below this counts as very fast
    FAST_RT_MS: 300,
    // more than this share of very fast remaining combined trials: no D
    // (exactly 10 % is allowed)
    MAX_FAST_SHARE: 0.1,
    // the Classperiment minimum: remaining trials in each short (of 20) and
    // each long (of 40) combined section
    MIN_SHORT: 16,
    MIN_LONG: 32
} as const
// AB: combination A (flowers + pleasant together) in sections 3 and 4, B
// in 6 and 7; BA the other way round
export const IAT_START_ORDERS = ["AB", "BA"] as const
export type IatStartOrder = (typeof IAT_START_ORDERS)[number]
export const IAT_SIDES = ["left", "right"] as const
export type IatSide = (typeof IAT_SIDES)[number]
export type IatSettings = Record<string, never>

// Illusory truth: repetition and credibility (truth_effect, v0.16.4): 12 of
// 24 German astronomy statements are first rated for interest (6 s each),
// then, after a 30-s digit filler, all 24 are rated for truth on a six-step
// scale. Within subjects 2 x 2 (repeated or new x true or false), six
// statements per cell; which list is shown first (form A or B) is balanced
// by the server. No settings. Material: truthEffectMaterials.ts; orders,
// records and scoring: truthEffectLogic.ts; the runner, the scoring and the
// duration model share these numbers.
export const TRUTH_EFFECT_TASK_VERSION = "1.0"
// the frozen German statement pool; a changed sentence is a new version
export const TE_MATERIAL_VERSION = "Astronomie DE 1"
// form A shows list A first, form B list B: a material form, not a group
export const TE_FORMS = ["A", "B"] as const
export type TeForm = (typeof TE_FORMS)[number]
export const TE_STRUCTURE = {
    STATEMENTS: 24,
    // shown in the exposure (one list)
    EXPOSED: 12,
    // planned statements per repetition x truth cell
    PER_CELL: 6,
    // a cell enters a personal difference with at least this many valid ratings
    MIN_VALID_PER_CELL: 4,
    // the test order: at most this many equal truth or repetition states in a row
    MAX_RUN: 3,
    FILLER_DIGITS: 10,
    PRACTICE_DIGITS: 2
} as const
export const TE_TIMING = {
    // every exposure statement stays this long, whatever the answer
    EXPOSURE_MS: 6000,
    // the empty screen after every statement
    BLANK_MS: 300,
    // answers count from this long after a statement's onset (both ratings)
    ANSWER_DELAY_MS: 1000,
    DIGIT_MS: 3000,
    TRUTH_LIMIT_MS: 12000,
    // "No answer recorded" after a truth rating's limit
    NO_ANSWER_MS: 1000,
    // the closing line before the result
    DONE_MS: 1000,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400
} as const
export const TE_THRESHOLDS = {
    // a class difference below this (in scale points, either sign) gets the
    // specification's "hardly differ" sentence
    NO_EFFECT_POINTS: 0.1,
    // the form-imbalance warning: the smaller form has fewer than this share
    // of the valid persons, with at least IMBALANCE_MIN_VALID valid persons
    IMBALANCE_SHARE: 1 / 3,
    IMBALANCE_MIN_VALID: 6,
    // the equal-weighted mean of the two form means needs this many valid
    // persons in each form
    FORM_CONTROL_MIN: 2
} as const
// the four interest steps and the six truth steps
export const TE_INTEREST_VALUES = [1, 2, 3, 4] as const
export const TE_TRUTH_VALUES = [1, 2, 3, 4, 5, 6] as const
export type TruthEffectSettings = Record<string, never>

// Gabor patches: contrast and detectability (gabor_contrast, v0.16.5): a
// two-choice orientation judgement of brief Gabor patches at six nominal
// image contrasts, the stripes tilted 45 degrees to the left or to the
// right. Within each person 6 levels x 2 directions, 60 main trials in two
// blocks of 30 (every level five times per block), 8 practice trials at
// 32 % with feedback. No settings and no assignment: every student gets an
// individual sequence from a seeded, versioned generator (gaborLogic.ts).
// The runner, the scoring, the presenter and the duration model share
// these numbers.
export const GABOR_CONTRAST_TASK_VERSION = "1.0"
// the generator of the trial sequence: a changed rule or draw order is a
// new version (the summary carries it with the seed)
export const GABOR_GENERATOR_VERSION = "gabor-gen-1"
export const GABOR_STRUCTURE = {
    // the nominal image contrasts C, ascending; shown as 1 % ... 32 %
    LEVELS: [0.01, 0.02, 0.04, 0.08, 0.16, 0.32],
    LEVEL_PERCENTS: [1, 2, 4, 8, 16, 32],
    MAIN_TRIALS: 60,
    BLOCKS: 2,
    TRIALS_PER_BLOCK: 30,
    // per level: 10 trials, 5 tilted left and 5 tilted right; 5 per block,
    // split 3/2 or 2/3 between the directions in block 1 and the other way
    // round in block 2 (three levels start with 3 left, so each block holds
    // 15 left and 15 right)
    PER_LEVEL: 10,
    PER_LEVEL_PER_BLOCK: 5,
    PRACTICE_TRIALS: 8,
    PRACTICE_CONTRAST: 0.32,
    // the sequence: at most this many equal directions in a row, never the
    // same level twice in a row, no strictly rising or falling run of more
    // than this many levels (both over the whole sequence, the block
    // boundary included)
    MAX_DIRECTION_RUN: 3,
    MAX_MONOTONE_RUN: 3
} as const
export const GABOR_TIMING = {
    FIXATION_MS: 500,
    // nominal: set to the nearest whole number of frames before the
    // practice and before each block (6 at 60 Hz)
    PATTERN_MS: 100,
    BLANK_MS: 200,
    RESPONSE_LIMIT_MS: 1800,
    ITI_MS: 300,
    // "No answer recorded." after the limit (main trials): it stands on the
    // grey field during the inter-trial interval itself (no extra time)
    TIMEOUT_NOTE_MS: 300,
    // practice: "Correct" or "Correct would be: ..." after every trial
    FEEDBACK_MS: 500,
    THANKS_MS: 1500,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400
} as const
export const GABOR_THRESHOLDS = {
    // a person contributes to the class curve with at least this many valid
    // answers at every one of the six levels
    MIN_VALID_PER_LEVEL: 8,
    // the class mean needs two evaluable persons; under this many the
    // small-group line stands
    SMALL_GROUP_LIMIT: 10,
    // the rough 75 % range is named from this many evaluable persons only
    RANGE_MIN_PERSONS: 10,
    // the orientation value for a contrast threshold and the chance level
    // with two answer options (percent correct)
    TARGET_PERCENT: 75,
    CHANCE_PERCENT: 50
} as const
// CSS pixels of the canvas (fixed, never derived from the window); the
// backing store has round(320 x devicePixelRatio) device pixels
export const GABOR_GEOMETRY = {
    STAGE_PX: 320,
    FIELD_PX: 192,
    // outside this radius only the background
    RADIUS_PX: 96,
    // the circular Gaussian envelope's standard deviation
    SIGMA_PX: 32,
    // one cycle of the stripes, measured across them
    PERIOD_PX: 16,
    // the 8-bit grey of the background and the pattern's mean (sRGB 0.5
    // rounded: 127.5 cannot be shown)
    MEAN_8BIT: 128,
    FIXATION_RADIUS_PX: 3,
    FIXATION_8BIT: 31
} as const
// the area the runner needs: the status line, the 320 x 320 field and the
// row of the two answer buttons (upright only: a short landscape window gets
// the room message), with 8 px on each side of a narrow screen
export const GABOR_STAGE = {
    width: 320,
    height: 410,
    chrome: { width: 16, height: 40 }
} as const
export type GaborContrastSettings = Record<string, never>

// Affect Misattribution Procedure (affect_misattribution, v0.16.6): a photo
// (positive or negative, from OASIS) or a plain grey square appears for 75
// ms, then 125 ms of empty frame, an abstract symbol of our own for 100 ms,
// then a black-and-white mask until the student judges the symbol as rather
// pleasant or rather unpleasant (F / J or two answer fields; which side means
// pleasant is balanced by the server). 6 practice trials, then 60 trials in
// two sections of 30, 20 per prime condition. No settings. Material:
// affectMisattributionMaterials.ts (24 photos, 68 symbols, the mask);
// orders, records and scoring: affectMisattributionLogic.ts; the runner, the
// scoring, the presenter and the duration model share these numbers.
export const AFFECT_MISATTRIBUTION_TASK_VERSION = "1.0"
// the frozen photo set, symbols and mask; any change is a new task version
export const AMP_MATERIAL_VERSION = "amp-1"
// the generator of the trial orders (summary and CSV carry it with the seed)
export const AMP_GENERATOR_VERSION = "amp-gen-1"
// the side of "rather pleasant": F / left or J / right (balanced in blocks of two)
export const AMP_PLEASANT_SIDES = ["left", "right"] as const
export type AmpPleasantSide = (typeof AMP_PLEASANT_SIDES)[number]
export const AMP_STRUCTURE = {
    PRACTICE_TRIALS: 6,
    // at least this many answers within the window from the mask's onset
    PRACTICE_PASS: 4,
    PRACTICE_ATTEMPTS: 2,
    SECTIONS: 2,
    TRIALS_PER_SECTION: 30,
    MAIN_TRIALS: 60,
    PER_CONDITION: 20,
    // at most this many equal prime conditions in a row (and never two grey squares)
    MAX_CONDITION_RUN: 2,
    // at least this many other trials between the two showings of a photo
    MIN_PHOTO_GAP: 5
} as const
export const AMP_TIMING = {
    FIXATION_MS: 500,
    PRIME_MS: 75,
    // the empty frame between photo and symbol (SOA 200 ms)
    BLANK_MS: 125,
    SYMBOL_MS: 100,
    // the mask stays until the first answer, at most this long from its onset
    RESPONSE_LIMIT_MS: 5000,
    // the empty interval after an answer or the limit (main part)
    ITI_MS: 300,
    // practice: "Answer recorded" / "Please answer once the pattern appears"
    // (the owner's decision: 300 ms cannot be read)
    PRACTICE_ITI_MS: 1000,
    // the chosen answer field is marked this long (no colour for right or wrong)
    HIGHLIGHT_MS: 200,
    // a measured photo, blank or symbol phase further than this from its plan
    // makes the trial technically invalid (a rule of this version)
    TIMING_TOLERANCE_MS: 35,
    THANKS_MS: 1500,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400
} as const
export const AMP_THRESHOLDS = {
    // a valid judgement: answered from 100 to 5000 ms after the mask's onset
    // (both inclusive); earlier answers are anticipations
    RT_MIN_MS: 100,
    RT_MAX_MS: 5000,
    // a personal contrast needs all 60 trials and this many valid judgements per condition
    MIN_VALID_PER_CONDITION: 12
} as const
// CSS pixels, fixed (never derived from the window)
export const AMP_GEOMETRY = {
    FRAME_WIDTH_PX: 250,
    FRAME_HEIGHT_PX: 200,
    SYMBOL_PX: 160,
    // the neutral prime and the frame around the photos: mid grey
    GREY: "#808080"
} as const
// the area the runner needs: the progress line, the 250 x 200 frame and the
// two answer fields under it, centred on a working area at least 320 px
// wide (the runner takes the page's side padding on narrow screens, so a
// 320 px phone in portrait offers it)
export const AMP_STAGE = {
    width: 320,
    height: 300,
    chrome: { width: 0, height: 40 }
} as const
export type AffectMisattributionSettings = Record<string, never>

// DRM: semantic lists and false recognition (drm_false_recognition,
// v0.16.7), shown to students as "Recognising Words": two of four German
// theme lists of 12 words (the theme word itself never shown), then a
// recognition test of 28 questions with "Seen" / "Not seen": first the four
// theme words (two of studied, two of unstudied themes), then 12 studied
// and 12 new control words. The server balances the pair of studied themes
// (blocks of six), the study order within each pair (alternating) and the
// side of "Seen". The one setting is the response window: 6 s (standard)
// or 10 s, an accessible mode with its own version, never pooled.
// Material: drmMaterials.ts; forms, records and scoring: drmLogic.ts; the
// runner, the scoring, the presenter and the duration model share these.
export const DRM_TASK_VERSION = "1.0"
export const DRM_ACCESSIBLE_VERSION = "1.0-a10"
// the frozen German lists; a changed word is a new version
export const DRM_MATERIAL_VERSION = "drm-de-own-v1"
// the four themes by their letter: Schlaf, Arzt, Fenster, Musik
export const DRM_THEMES = ["S", "A", "F", "M"] as const
export type DrmTheme = (typeof DRM_THEMES)[number]
// the six pairs of studied themes (random blocks of six)
export const DRM_THEME_PAIRS = ["SA", "SF", "SM", "AF", "AM", "FM"] as const
// "12": the pair's first theme is studied first; "21": its second
// (alternating within each pair, random start)
export const DRM_STUDY_ORDERS = ["12", "21"] as const
// the side of "Seen": F / left or J / right (random blocks of two)
export const DRM_SEEN_SIDES = ["left", "right"] as const
export const DRM_STRUCTURE = {
    LISTS: 2,
    LIST_LENGTH: 12,
    // the positions of a list that are tested (old words of a studied
    // list, new controls of an unstudied one)
    TESTED_POSITIONS: [2, 4, 6, 8, 10, 12],
    LURES: 4,
    OLD_WORDS: 12,
    NEW_WORDS: 12,
    QUESTIONS: 28,
    PRACTICE_WORDS: 2,
    PRACTICE_QUESTIONS: 2,
    // at most this many equal correct categories (old / new) in a row
    MAX_CATEGORY_RUN: 3,
    // a hit or false-alarm rate enters the class figures with at least
    // this many answered questions of its 12
    MIN_ANSWERED_FOR_RATE: 9
} as const
export const DRM_TIMING = {
    WORD_MS: 1200,
    BLANK_MS: 300,
    // before each study list
    FIXATION_MS: 1000,
    // "Next list" between the two lists
    NEXT_LIST_MS: 3000,
    // "Decide now for each word whether it appeared in the two lists."
    TRANSITION_MS: 5000,
    QUESTION_FIXATION_MS: 300,
    // after an answer or the time limit ("No answer recorded" after a timeout)
    QUESTION_BLANK_MS: 300,
    THANKS_MS: 1500,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400
} as const
// the response windows of a question in seconds: 6 (standard), 10 (accessible mode)
export const DRM_RESPONSE_WINDOWS_S = [6, 10] as const
// CSS pixels of every study and test word (fixed, never derived from the window)
export const DRM_WORD_PX = 32
// a type, not an interface: it must fit Record<string, unknown> (clampConfigToFields)
export type DrmSettings = {
    responseWindowS: number
}
export const DRM_DEFAULT_CONFIG: DrmSettings = { responseWindowS: 6 }
export const DRM_CONFIG_FIELDS: TaskConfigField[] = [
    { key: "responseWindowS", label: "Response Window (s)", min: 6, max: 10, step: 4, description: "Time for each recognition answer. 6 s is the standard; 10 s is an accessible mode with its own task version: its results and its duration are labelled and never pooled with 6-s sessions (not published in the rankings)." }
]
// the runner gets the raw stored config and /try validates the default
// config: 6 or 10 s only, other values go to the nearer
export function validateDrmConfig(config: unknown): DrmSettings {
    const raw = (config && typeof config === "object" ? config : {}) as Record<string, unknown>
    return { responseWindowS: nearestChoice(raw.responseWindowS, DRM_RESPONSE_WINDOWS_S, DRM_DEFAULT_CONFIG.responseWindowS) }
}

// Sperling partial report: cue delay (sperling_partial_report, v0.16.8): a
// 3 x 4 field of capital letters is shown for a nominal 50 ms (a whole
// number of frames); a black arrow left of one row follows on the frame the
// field disappears (immediate cue) or 1,000 ms later (delayed cue) and
// stays for 200 ms; the student then enters the four letters of that row
// on the task's own letter pad within 8 s. Within each person 2 delays x 3
// rows x 6 repetitions = 36 main trials in three blocks of 12, after 3
// untimed examples and 6 practice trials. No assignment (v0.20.9: three
// settings, SPR_SETTINGS, the defaults the protocol above):
// every student gets an individual material and order from a seeded,
// versioned generator (sperlingLogic.ts). The runner, the scoring, the
// presenter and the duration model share these numbers.
export const SPERLING_TASK_VERSION = "1.0"
// v0.21.0: a session with any other setting than the defaults (50 ms, 8 s,
// 4 letters per row) runs a variant with its own version, as DRM's
// accessible mode does: its results are never pooled with the standard
// (sessions, rankings, compare page, COIL) and it is not published. Not a
// bump: sessions created before keep their version and keep running.
export const SPERLING_SETTINGS_VERSION = "1.0-set"
// the generator of the material and the order: a changed rule or draw order
// is a new version (the summary carries it with the seed)
export const SPR_GENERATOR_VERSION = "spr-gen-1"
// the specification's pool of exactly 18 capital letters, in the fixed
// alphabetical order of the letter pad (6 columns x 3 rows)
export const SPR_LETTERS = ["B", "C", "D", "F", "G", "H", "J", "K", "L", "M", "N", "P", "R", "S", "T", "V", "W", "Z"] as const
export const SPR_STRUCTURE = {
    ROWS: 3,
    COLUMNS: 4,
    // grid positions 0 (top left) to 11 (bottom right), row by row
    CELLS: 12,
    POOL_SIZE: 18,
    // every trial asks for exactly this many positions (one row)
    SLOTS: 4,
    EXAMPLES: 3,
    PRACTICE_TRIALS: 6,
    MAIN_TRIALS: 36,
    BLOCKS: 3,
    TRIALS_PER_BLOCK: 12,
    // main trials per delay and per delay x row, and per delay x row in a block
    PER_DELAY: 18,
    PER_CELL: 6,
    PER_CELL_PER_BLOCK: 2,
    // at most this many equal delays / equal queried rows in a row, over the
    // whole sequence of 36 (the block boundaries included)
    MAX_DELAY_RUN: 3,
    MAX_ROW_RUN: 2
} as const
export const SPR_TIMING = {
    FIXATION_MS: 500,
    // nominal: the nearest whole number of frames, set before the practice
    // and before each block (3 frames at 60 Hz)
    FIELD_MS: 50,
    // the delayed cue begins this long after the field's last frame (the
    // immediate cue on the frame that hides the field)
    LONG_DELAY_MS: 1000,
    CUE_MS: 200,
    RESPONSE_LIMIT_MS: 8000,
    ITI_MS: 300,
    // practice: the correct row and the answer, each position marked
    FEEDBACK_MS: 1000,
    THANKS_MS: 1500,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400,
    // a block does not start below this many observed frames per second
    // (1000 / the median of the 60 measured intervals)
    MIN_REFRESH_HZ: 50,
    // the measurement's rounding: refused only below MIN_REFRESH_HZ minus
    // this (49.5 frames per second, a median interval over about 20.2 ms),
    // so a 50 Hz display is never refused by chance
    REFRESH_TOLERANCE_HZ: 0.5
} as const
export const SPR_THRESHOLDS = {
    // technically valid main trials a person needs per delay, and per queried
    // row within each delay, for a personal comparison
    MIN_VALID_PER_DELAY: 12,
    MIN_VALID_PER_ROW: 3,
    // the class summary from 2 evaluable persons; under this many the
    // small-group line stands
    SMALL_GROUP_LIMIT: 10,
    // the class mean of the unanswered slots (percent, everyone counted)
    // from which the warning stands
    MANY_EMPTY_SLOTS_PCT: 20
} as const
// CSS pixels (fixed, never derived from the window); colours fixed for the
// light and the dark theme alike
export const SPR_GEOMETRY = {
    // the stage: the letter field in the middle, the arrow left of it
    STAGE_WIDTH_PX: 284,
    STAGE_HEIGHT_PX: 160,
    FONT_PX: 32,
    // column and row centres this far apart
    SPACING_PX: 40,
    // the arrow's tip at least this far left of the field's left edge
    // (the first column's centre minus half a spacing)
    ARROW_GAP_PX: 20,
    ARROW_LENGTH_PX: 30,
    ARROW_HEIGHT_PX: 20,
    FIXATION_RADIUS_PX: 3,
    // one key of the letter pad and the gap between keys (6 x 44 + 5 x 4 = 284)
    KEY_PX: 44,
    KEY_GAP_PX: 4,
    BACKGROUND: "#EEEEEE",
    INK: "#000000"
} as const
// the area the runner needs: the status line, the 160 px stage and the
// letter pad with its button row under it (upright), or the pad beside the
// stage (short landscape windows), with 8 px on each side of a narrow screen
// (a 300 px window passes: the runner takes the page's padding back)
export const SPR_STAGE = {
    width: 284,
    height: 390,
    landscape: { width: 590, height: 200 },
    chrome: { width: 16, height: 40 }
} as const
// v0.20.9 (a lecturer's report): three settings, the defaults the 1.0 protocol. The
// field's duration (in whole frames as before), the time to answer, and
// the letters per row (3: a 3 x 3 field; the pad keeps its 18 letters)
export const SPR_SETTINGS = {
    FIELD_MS: [50, 100, 150, 200],
    ANSWER_SECONDS: [8, 12, 16],
    ROW_LENGTHS: [3, 4]
} as const
// a type, not an interface: it must fit Record<string, unknown> (clampConfigToFields)
export type SperlingSettings = {
    fieldMs: number
    answerSeconds: number
    rowLength: number
}
export const SPR_DEFAULT_CONFIG: SperlingSettings = { fieldMs: SPR_TIMING.FIELD_MS, answerSeconds: SPR_TIMING.RESPONSE_LIMIT_MS / 1000, rowLength: SPR_STRUCTURE.COLUMNS }
export const SPR_CONFIG_FIELDS: TaskConfigField[] = [
    { key: "fieldMs", label: "Field Duration (ms)", min: 50, max: 200, step: 50, description: "How long the letter field stays on screen, in whole frames. 50 ms is the classic procedure; a longer field makes the task easier but measures less of the brief visual store (iconic memory). A longer field makes the session a variant with its own version (not published in the rankings)." },
    { key: "answerSeconds", label: "Answer Time (s)", min: 8, max: 16, step: 4, description: "Time to enter and confirm the marked row. 8 s is the standard; 12 or 16 s help when students enter the letters on a phone. A longer time makes the session a variant with its own version (not published in the rankings)." },
    { key: "rowLength", label: "Letters per Row", min: 3, max: 4, step: 1, description: "3 × 4 field: 3 rows of 4 letters (the standard). 3 × 3 field: 3 rows of 3 letters, an easier field with fewer letters to hold. The letter pad keeps its 18 letters. Any setting other than the standard makes the session a variant with its own version (not published in the rankings).", options: [{ value: 4, label: "3 × 4 field" }, { value: 3, label: "3 × 3 field" }] }
]
// the runner gets the raw stored config, so this validator clamps by itself
// (other values go to the nearest choice; a stored 1.0 session without
// settings keeps the standard)
export function validateSperlingConfig(config: unknown): SperlingSettings {
    const raw = (config !== null && typeof config === "object" ? config : {}) as Record<string, unknown>
    // only numbers (or numeric strings) count; null or "" keep the standard
    const given = (value: unknown) => (typeof value === "number" || (typeof value === "string" && value.trim() !== "") ? value : undefined)
    return {
        fieldMs: nearestChoice(given(raw.fieldMs), SPR_SETTINGS.FIELD_MS, SPR_DEFAULT_CONFIG.fieldMs),
        answerSeconds: nearestChoice(given(raw.answerSeconds), SPR_SETTINGS.ANSWER_SECONDS, SPR_DEFAULT_CONFIG.answerSeconds),
        rowLength: nearestChoice(given(raw.rowLength), SPR_SETTINGS.ROW_LENGTHS, SPR_DEFAULT_CONFIG.rowLength)
    }
}
// the version of a session with these settings: the standard at the
// defaults, the settings variant otherwise
export function sperlingVersionFor(config: unknown): string {
    const settings = validateSperlingConfig(config)
    const standard = settings.fieldMs === SPR_DEFAULT_CONFIG.fieldMs && settings.answerSeconds === SPR_DEFAULT_CONFIG.answerSeconds && settings.rowLength === SPR_DEFAULT_CONFIG.rowLength
    return standard ? SPERLING_TASK_VERSION : SPERLING_SETTINGS_VERSION
}

// Transitive inference: learning a hidden order (transitive_inference,
// v0.16.9), shown to students as "Discover a ranking": six invented names
// form one fixed ranking (A over B over C over D over E over F), the names
// drawn to the six ranks at random on each device and kept for the run.
// Only the five neighbouring pairs are trained, with feedback, in two to
// four blocks of 20 (each pair four times, the higher name twice left and
// twice right) until two consecutive blocks each have at least 17 of 20
// correct and at least 3 of 4 for every pair; then 48 test questions
// without feedback in two halves of 24: the untrained inner pairs BD, CE
// and BE eight times each (the primary transfer value), every trained
// neighbour and every untrained pair with an endpoint (A or F) twice. No
// settings and no assignment (the rank draw is local, 720 orders). Material
// and pairs: transitiveInferenceMaterials.ts; orders, criterion, records and
// scoring: transitiveInferenceLogic.ts; the runner, the scoring and the
// duration model share these numbers.
export const TRANSITIVE_INFERENCE_TASK_VERSION = "1.0"
// the six names and the practice pair are the same in both languages; only
// the instructions differ, so the class pools both versions (the CSV names
// the version and the language)
export const TI_MATERIAL_VERSIONS = { de: "transitive-six-de-v1", en: "transitive-six-en-v1" } as const
export const TI_STRUCTURE = {
    ITEMS: 6,
    PRACTICE_TRIALS: 4,
    // a learning block: each of the five neighbouring pairs four times
    BLOCK_TRIALS: 20,
    PER_PAIR_PER_BLOCK: 4,
    MIN_BLOCKS: 2,
    MAX_BLOCKS: 4,
    TEST_TRIALS: 48,
    HALF_TRIALS: 24,
    // each inner pair: 8 test questions, 4 in each half (2 left, 2 right)
    INNER_PER_PAIR: 8,
    INNER_PER_HALF: 4,
    // each trained neighbour and each endpoint pair: twice (once per half)
    OTHER_PER_PAIR: 2,
    // at most this many equal correct sides in a row (learning blocks and
    // the test, across the block and half boundaries too)
    MAX_SIDE_RUN: 3
} as const
export const TI_TIMING = {
    // learning and practice: fixation, pair, feedback, blank
    LEARN_FIXATION_MS: 400,
    PAIR_LIMIT_MS: 4000,
    FEEDBACK_MS: 800,
    LEARN_BLANK_MS: 300,
    // the test: fixation, pair, blank (no feedback)
    TEST_FIXATION_MS: 300,
    TEST_BLANK_MS: 300,
    // answers count from this long after the pair's onset
    ANSWER_DELAY_MS: 200,
    // the neutral note between two learning blocks
    BLOCK_NOTE_MS: 3000,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400,
    // the closing line before the result
    DONE_MS: 1500
} as const
export const TI_THRESHOLDS = {
    // the learning criterion, for each of two consecutive blocks: at least
    // this many of 20 correct and at least this many of 4 for every pair
    // (a timeout counts as not correct)
    CRITERION_BLOCK_CORRECT: 17,
    CRITERION_PAIR_CORRECT: 3,
    // more than this many test questions without an answer (10 of 48): every
    // test value is shown to the person only ("too many missing decisions");
    // the run stays in the run and learning statistics
    MAX_TEST_TIMEOUTS: 9,
    // the time comparison needs at least this many correct answers in each
    // of the three inner pairs
    RT_MIN_CORRECT: 4,
    // a group with fewer values gets the small-group line
    SMALL_GROUP_LIMIT: 5
} as const
// the names on the cards, in fixed CSS pixels
export const TI_NAME_PX = 36
export type TransitiveInferenceSettings = Record<string, never>

// >>> b3:21
// False consensus (false_consensus): four preference questions, each an
// own choice A or B and an estimate of the share of A in the course, no
// settings. The order of the questions (four cyclic orders) and, per
// question, which option comes first are balanced by the server. Material:
// falseConsensusMaterials.ts; records, summary and the progress kept in the
// tab: falseConsensusLogic.ts; class result: falseConsensusPresenter.ts.
export const FALSE_CONSENSUS_TASK_VERSION = "1.0"
export const FALSE_CONSENSUS_TIMING = {
    // "Your answers are saved." before the result
    DONE_MS: 1000,
    // a press of a page's buttons within ARM_MS of its appearance does
    // nothing (the second click of a double click on the page before)
    ARM_MS: 400
} as const
export type FalseConsensusSettings = Record<string, never>
// <<< b3:21
// >>> b3:22a
// Allais choices (allais_choices, v0.17.2), shown to students as "Two
// choices": the default mode of entry 22. One comprehension question with
// one retry, then two hypothetical lottery decisions, A or B (pair 1) and C
// or D (pair 2), each also "Both equally attractive" or skipped; no time
// limit, no feedback, no settings. The server assigns the order of the
// pairs in random blocks of two and, within each order, the offer on the
// first card of each pair in its own blocks of two; the summary carries the
// levels under the factor keys. Material (German and English, identical
// numbers, pooled): allaisChoicesMaterials.ts; records and scoring:
// allaisChoicesLogic.ts. The separate variant with repeated pair choices is
// its own task (repeated_pair_choices).
export const ALLAIS_TASK_VERSION = "1.0"
export const ALLAIS_MATERIAL_VERSIONS = { de: "allais-de-1", en: "allais-en-1" } as const
// the order of the pairs: pair 1 (A or B) first, or pair 2 (C or D) first
export const ALLAIS_ORDERS = ["P1P2", "P2P1"] as const
// the offers in card order (the first card: left on a wide screen, on top on a phone)
export const ALLAIS_PAIR1_SIDES = ["AB", "BA"] as const
export const ALLAIS_PAIR2_SIDES = ["CD", "DC"] as const
export const ALLAIS_TIMING = {
    // the closing line after the second decision
    DONE_MS: 1200,
    // the neutral end after the comprehension question was not solved
    END_MS: 3500
} as const
export type AllaisChoicesSettings = Record<string, never>
// <<< b3:22a
// >>> b3:22b
// Repeated pair choices (repeated_pair_choices, v0.17.2), the separate
// intransitivity variant of entry 22 after Tversky (1969), shown to students
// as "Repeated pair choices": five fixed lotteries (L1 pays 5.00 EUR in 7 of
// 24 cases ... L5 4.00 EUR in 11 of 24, otherwise 0 EUR), all ten unordered
// pairs four times: 40 self-paced decisions in four sections of ten, each
// pair once per section and twice in each left-right position over the run
// (the positions drawn in advance per pair, the order of every section drawn
// independently, the same pair never directly across a section boundary),
// after the comprehension question of the Allais task (one retry; a second
// wrong answer or a skip ends the run without decisions). Seeded on the
// device; no settings and no assignment. A pair direction is supported when
// at least 3 of its 4 answers strictly prefer the same lottery; a triad is
// checked only with three determined directions. Separate from the Allais
// task (allais_choices): its own catalogue entry, version and results, never
// pooled. Material: repeatedPairChoicesMaterials.ts; schedule, scoring and
// the reconciler: repeatedPairChoicesLogic.ts.
export const REPEATED_PAIR_CHOICES_TASK_VERSION = "1.0"
// the amounts and chances are the same in both languages, only the texts
// differ: the class pools both versions (the CSV and the methods block name
// the version and the language)
export const RPC_MATERIAL_VERSIONS = { de: "pair-lotteries-de-1", en: "pair-lotteries-en-1" } as const
export const RPC_STRUCTURE = {
    LOTTERIES: 5,
    PAIRS: 10,
    // every pair four times, once per section, twice on each side
    REPEATS: 4,
    SECTIONS: 4,
    PER_SECTION: 10,
    TRIALS: 40,
    TRIADS: 10,
    // the cases of a lottery
    CASES: 24
} as const
export const RPC_THRESHOLDS = {
    // a pair's direction: at least this many of its 4 answers strictly for the same lottery
    DIRECTION_MIN: 3
} as const
export const RPC_TIMING = {
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400,
    // the closing line before the result
    DONE_MS: 1500
} as const
export type RepeatedPairChoicesSettings = Record<string, never>
// <<< b3:22b
// >>> b3:23
// Mere exposure: repetition and liking (mere_exposure, v0.17.3), shown to
// students as "Looking at shapes": twelve own abstract polygons (material
// version shapes-12 v1, mereExposureMaterials.ts) are shown passively 0, 2 or
// 8 times (40 presentations of 1000 ms with 500 ms blank after a 1000 ms
// empty field, about 61 s), then all twelve are rated once on a 1-7 liking
// scale. Within subjects, four shapes per level; which fixed group of four
// gets which frequency follows one of three material rotations, balanced by
// the server in random blocks of three (a counterbalancing, not three
// groups). No settings. Orders, records and scoring: mereExposureLogic.ts;
// the runner, the scoring, the presenter and the duration model share these
// numbers.
export const MERE_EXPOSURE_TASK_VERSION = "1.0"
// the frozen shape geometry; a changed radius is a new version
export const ME_MATERIAL_VERSION = "shapes-12 v1"
// the seeded order generator (mereExposureLogic.ts buildMePlan)
export const ME_GENERATOR_VERSION = "me-order-1"
export const ME_ROTATIONS = ["R0", "R1", "R2"] as const
export type MeRotation = (typeof ME_ROTATIONS)[number]
export const ME_STRUCTURE = {
    SHAPES: 12,
    // shapes per frequency level
    PER_LEVEL: 4,
    // the frequency levels: previous presentations before the rating
    LEVELS: [0, 2, 8],
    // 4 x 8 + 4 x 2
    PRESENTATIONS: 40,
    // at least this many other shapes between two presentations of one shape
    MIN_GAP: 2,
    // the progress units: the viewing phase, then the twelve ratings
    PROGRESS_UNITS: 13
} as const
export const ME_TIMING = {
    // the empty field after the start (and after a continued interruption)
    LEAD_MS: 1000,
    SHAPE_MS: 1000,
    BLANK_MS: 500,
    // a measured shape duration further than this from SHAPE_MS is a
    // presentation fault (a disturbance)
    SHAPE_TOLERANCE_MS: 100,
    // the rating values are enabled this long after a rating page appears
    RATING_ARM_MS: 500,
    // the empty field between two rating pages
    RATING_BLANK_MS: 300,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400,
    // the closing line before the result
    DONE_MS: 800,
    // a hidden page this soon after the window's blur is the same switch to
    // another tab or app (logged as a hidden page, counted once)
    BLUR_HIDDEN_MS: 1000
} as const
// fixed CSS pixels and colours, the same in light and dark mode and never
// derived from the window
export const ME_GEOMETRY = {
    FIELD_PX: 200,
    CENTRE_PX: 100,
    FILL: "#404040",
    BACKGROUND: "#FFFFFF"
} as const
// the area the runner needs: the 200 x 200 field with its line above, on a
// working area at least 320 px wide (on narrow screens the runner takes the
// page's side padding back, so a 320 px phone in portrait offers it)
export const ME_STAGE = {
    width: 320,
    height: 260,
    chrome: { width: 0, height: 40 }
} as const
// the seven separately selectable liking values
export const ME_RATING_VALUES = [1, 2, 3, 4, 5, 6, 7] as const
export type MereExposureSettings = Record<string, never>
// <<< b3:23
// >>> b3:24
// Ease of retrieval (ease_of_retrieval, v0.17.4): recall three or eight own
// everyday situations as short keywords within at most two minutes, then
// one self-rating (1-7) and, on its own page, how easy the recall was
// (1-7). The requested number is the condition the server assigns
// (retrievalGroup). 3 / 8, the two minutes and both questions are fixed:
// a version nearer the original 6 / 12 would be a task version of its own.
// The keywords never leave the runner (not in the records, the summary, the
// store, the CSV or any request). Material: easeOfRetrievalMaterials.ts;
// records and scoring: easeOfRetrievalLogic.ts.
export const EOR_TASK_VERSION = "1.0"
export const EOR_LEVELS = ["three", "eight"] as const
export const EOR_STRUCTURE = {
    // a field counts as filled with this many characters after trimming
    FIELD_MIN_CHARS: 3,
    // and holds at most this many
    FIELD_MAX_CHARS: 120
} as const
export const EOR_TIMING = {
    // the recall phase, from "Start the recall phase"; the deadline keeps
    // running while the page is hidden or the window has no focus
    RECALL_MS: 120000,
    // the countdown is redrawn this often (whole seconds are shown)
    TICK_MS: 250,
    // the rating pages ignore presses this long after they appear
    ARM_MS: 500,
    // "Your answers are saved." before the result
    DONE_MS: 1000
} as const
export type EaseOfRetrievalSettings = Record<string, never>
// <<< b3:24
// >>> b3:25
// Visual masking with a pattern mask (visual_masking, v0.17.5), shown to
// students as "Recognising Brief Shapes": after a fixation dot (500 ms) a
// black T on a fixed 320 x 320 px light field for a nominal 33.3 ms (whole
// frames), its crossbar up, right, down or left; a pattern mask of 32 black
// lines on the same spot follows 0, 50 or 150 ms after the T's end (the
// ISI) for 100 ms, or the spot stays empty (the unmasked control). The four
// answer fields (the rotated Ts, digits 1-4) appear 300 ms after the T's
// end in every condition, for at most 2 s; the first choice counts. Within
// each person 4 conditions x 4 directions x 4 = 64 main trials in two
// blocks of 32 (each cell twice per block), after 8 practice trials. No
// settings and no assignment: every student gets an individual material
// (16 masks) and order from a seeded, versioned generator
// (visualMaskingLogic.ts). The runner, the scoring, the presenter and the
// duration model share these numbers.
export const VISUAL_MASKING_TASK_VERSION = "1.0"
// the generator of the masks and the order: a changed rule or draw order is
// a new version (the summary carries it with the seed)
export const MSK_GENERATOR_VERSION = "msk-gen-1"
// the material (T size, mask density): a changed density or target size is
// a new material version
export const MSK_MATERIAL_VERSION = "msk-mat-1"
export const MSK_STRUCTURE = {
    CONDITIONS: 4,
    DIRECTIONS: 4,
    // the masks of one participation (each once per masked condition and as
    // the planning index of one unmasked trial)
    MASKS: 16,
    PRACTICE_MASKS: 4,
    MAIN_TRIALS: 64,
    BLOCKS: 2,
    TRIALS_PER_BLOCK: 32,
    PER_CONDITION: 16,
    PER_CELL: 4,
    PER_CELL_PER_BLOCK: 2,
    // each direction once unmasked and once with the 150 ms ISI
    PRACTICE_TRIALS: 8,
    // at most this many equal conditions / directions in a row, over the
    // whole sequence (the block boundary included)
    MAX_CONDITION_RUN: 3,
    MAX_DIRECTION_RUN: 3
} as const
export const MSK_TIMING = {
    FIXATION_MS: 500,
    // nominal: each segment the nearest whole number of frames (at least
    // one), set before the practice and before each block
    TARGET_MS: 100 / 3,
    ISI50_MS: 50,
    ISI150_MS: 150,
    MASK_MS: 100,
    // the answer fields appear this long after the T's end, in every condition
    ANSWER_ONSET_MS: 300,
    RESPONSE_LIMIT_MS: 2000,
    // practice: the correct T and "A match" / "This T was shown"
    FEEDBACK_MS: 700,
    ITI_MS: 400,
    THANKS_MS: 1500,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400,
    // a block does not start below this many observed frames per second
    MIN_REFRESH_HZ: 50,
    // the measurement's rounding: refused only below 49.5 frames per second
    // (a median interval over about 20.2 ms), so a 50 Hz display is never
    // refused by chance
    REFRESH_TOLERANCE_HZ: 0.5
} as const
export const MSK_THRESHOLDS = {
    // valid answers a person needs per condition, and per direction within
    // each condition, for the complete comparison
    MIN_VALID_PER_CONDITION: 12,
    MIN_VALID_PER_DIRECTION: 2,
    // class means from 2 complete persons; under this many the small-group line
    SMALL_GROUP_LIMIT: 10,
    // four answer options
    CHANCE_PERCENT: 25,
    // the irregular-display notice before the next part: at least this many
    // of the 60 measured intervals over 1.5 median frames, or at least this
    // share of the previous part's trials technically invalid
    IRREGULAR_LONG_INTERVALS: 3,
    IRREGULAR_TECHNICAL_SHARE: 0.25
} as const
// CSS pixels (fixed, never derived from the window); colours fixed for the
// light and the dark theme alike
export const MSK_GEOMETRY = {
    STAGE_PX: 320,
    BACKGROUND: "#EEEEEE",
    INK: "#000000",
    FIXATION_RADIUS_PX: 3,
    // the T: bar from (-12,-12) to (12,-12), stem from (0,-12) to (0,12),
    // 4 px strokes with butt ends, around the stage's centre
    T_ARM_PX: 12,
    T_STROKE_PX: 4,
    // the mask: 32 strokes (8 at each angle) of 24 x 4 px with butt ends,
    // centres on whole pixels in [-22, 22] on both axes (so every stroke
    // stays in the central 72 x 72 square), at least 12 centre lines through
    // the central 28 x 28 target square
    MASK_HALF_PX: 36,
    MASK_ANGLES: [0, 45, 90, 135],
    MASK_STROKES_PER_ANGLE: 8,
    MASK_STROKE_LENGTH_PX: 24,
    MASK_STROKE_WIDTH_PX: 4,
    MASK_CENTRE_RANGE_PX: 22,
    TARGET_HALF_PX: 14,
    MIN_CROSSINGS: 12,
    // the answer fields: the rotated T at its real size on a light square
    ANSWER_ICON_PX: 32
} as const
// the area the runner needs: the status line, the 320 px stage and the
// 2 x 2 answer fields under it (upright), or the fields beside the stage
// (short landscape windows), with 8 px on each side of a narrow screen
// (the runner takes the page's padding back)
export const MSK_STAGE = {
    width: 320,
    height: 474,
    landscape: { width: 516, height: 346 },
    chrome: { width: 16, height: 40 }
} as const
export type VisualMaskingSettings = Record<string, never>
// <<< b3:25
// >>> b3:26
// Line bisection: midpoint and lateral bias (line_bisection, v0.17.6): the
// middle of horizontal lines of three lengths at two positions is marked
// with one press on a fixed 320 x 320 CSS px field. Within each person 3
// lengths x 2 midpoints x 2 Ready sides x 2 repetitions = 24 main trials in
// a seeded, versioned order (lineBisectionLogic.ts), 4 practice trials with
// lengths and midpoints of their own. One setting (marking, below), no
// assignment. The runner, the scoring, the presenter and the duration
// model share these numbers.
// 1.1 (v0.20.9, a lecturer's wish): the first press in the answer
// band places a marker that can be dragged or moved by a further tap and
// counts after "Confirm" (marking 1, the default); marking 0 keeps the 1.0
// protocol (the first press counts). Sessions created before 1.1 do not
// continue (the platform's version guard).
export const LINE_BISECTION_TASK_VERSION = "1.1"
// the generator of the trial order: a changed rule or draw order is a new
// version (the summary carries it with the seed)
export const LB_GENERATOR_VERSION = "lb-gen-1"
// the geometry of the field, the lines, the Ready buttons and the answer
// band below; any change is a new version (the cell codes of the trial
// strings stand for these endpoints)
export const LB_GEOMETRY_VERSION = "lb-geom-1"
// CSS pixels (fixed, never derived from the window)
export const LB_GEOMETRY = {
    STAGE_PX: 320,
    BACKGROUND: "#EEEEEE",
    LINE_COLOR: "#000000",
    // the centre of the 2 px stroke
    LINE_Y: 130,
    STROKE_PX: 2,
    LENGTHS: [120, 180, 240],
    MIDPOINTS: [144, 176],
    PRACTICE_LENGTHS: [150, 210],
    PRACTICE_MIDPOINTS: [152, 168],
    // the centre of the Ready button on the left and on the right, and its size
    READY_X_LEFT: 40,
    READY_X_RIGHT: 280,
    READY_Y: 270,
    READY_WIDTH_PX: 64,
    READY_HEIGHT_PX: 44,
    // the invisible answer band: the line's length from end to end, and this
    // far above and below the stroke's edges (y 107 to 153)
    BAND_PX: 22
} as const
export const LB_STRUCTURE = {
    MAIN_TRIALS: 24,
    // each length x midpoint x Ready side twice
    REPETITIONS: 2,
    PRACTICE_TRIALS: 4,
    // at most this many equal lengths or equal Ready sides in a row
    MAX_RUN: 3,
    // the six length x midpoint combinations, four main trials each
    CELLS: 6,
    PER_CELL: 4,
    // a person is evaluable with at least this many valid markings in every
    // combination, at least one of them from each Ready side
    MIN_VALID_PER_CELL: 3
} as const
export const LB_TIMING = {
    // the empty field after the Ready button is released
    BLANK_MS: 250,
    // the line stays at most this long
    LINE_LIMIT_MS: 10000,
    // after a marking (or a note) until the next Ready button
    ITI_MS: 350,
    // "No marking recorded" after the time limit
    OMISSION_NOTE_MS: 1000,
    // practice only: "Marking recorded"
    PRACTICE_CONFIRM_MS: 800,
    THANKS_MS: 1500,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400,
    // the adjustable marker (marking 1): from the first press to "Confirm"
    // at most this long; at the limit the marker counts where it stands
    // (flagged in the record)
    ADJUST_LIMIT_MS: 20000
} as const
// The adjustable marker (marking 1), CSS px in field coordinates: a thin
// vertical stroke across the line, from above the answer band to just
// below the line, with a small downward cap above the band, so that a
// thumb on the line leaves the upper part and the cap in view; never a
// hint where the middle is. A drag that moves the marker at least
// DRAG_COUNT_PX from where its press began counts as an adjustment (a
// further press in the band always does)
export const LB_MARKER = {
    COLOR: "#1F3A93",
    STROKE_PX: 2,
    TOP_Y: 80,
    BOTTOM_Y: 152,
    // the cap: a triangle from y 64 (its base, 14 px wide) to its tip at TOP_Y
    CAP_TOP_Y: 64,
    CAP_HALF_WIDTH_PX: 7,
    DRAG_COUNT_PX: 2,
    // the handle above the band: a press this close to the marker's x, from
    // HANDLE_SLACK_PX above the cap down to the band's top edge, grabs the
    // marker where it stands (a drag, never a jump and never a press outside
    // the band); presses in the band keep their own rule
    HANDLE_HALF_WIDTH_PX: 22,
    HANDLE_SLACK_PX: 8,
    // "Confirm": a fixed row below the field, 44 px high
    CONFIRM_ROW_PX: 44,
    CONFIRM_GAP_PX: 6
} as const
export const LB_THRESHOLDS = {
    // under this many evaluable persons: the small-group line
    SMALL_GROUP_LIMIT: 10,
    // the dot strip's smallest half-range around 0 (% of the line length)
    MIN_SPAN_PERCENT: 5,
    // every personal value within this many % of the line length: the
    // note that the axis is strongly magnified (the possible range is +-50)
    MAGNIFIED_WITHIN_PERCENT: 5,
    // ... while the strip as drawn (widened by the class mean's interval at
    // a small n) stays within this half-range, a fifth of the possible one
    MAGNIFIED_AXIS_MAX_PERCENT: 10,
    // the ends of a line: -50 % and +50 %
    BOUND_PERCENT: 50
} as const
// the area the runner needs: the status line and the 320 x 320 field
// (upright only), with 8 px on each side of a narrow screen
export const LB_STAGE = {
    width: 320,
    height: 350,
    chrome: { width: 16, height: 40 }
} as const
// with the adjustable marker (marking 1) the "Confirm" row below the field
// as well (350 + 6 + 44 px)
export const LB_STAGE_MARKER = {
    width: 320,
    height: 400,
    chrome: { width: 16, height: 40 }
} as const
// v0.21.0: the area a session's marking needs, for the platform's room gate
// (minStageFor) and the runner's own check before every screen's button
export function lineBisectionStage(config: unknown): typeof LB_STAGE | typeof LB_STAGE_MARKER {
    return validateLineBisectionConfig(config).marking === 1 ? LB_STAGE_MARKER : LB_STAGE
}
// a type, not an interface: it must fit Record<string, unknown> (clampConfigToFields)
export type LineBisectionSettings = {
    // 1 = the adjustable marker, then "Confirm" (1.1, the default); 0 = the
    // first press counts (the 1.0 protocol)
    marking: number
}
export const LB_DEFAULT_CONFIG: LineBisectionSettings = { marking: 1 }
export const LB_CONFIG_FIELDS: TaskConfigField[] = [
    { key: "marking", label: "Marking", min: 0, max: 1, step: 1, description: "Movable marker: the first tap or click on the line places a marker; students can drag it or tap again to move it and then choose “Confirm” (version 1.1, the default). First tap counts: the first tap or click counts and cannot be corrected (the original version 1.0).", options: [{ value: 1, label: "Movable marker" }, { value: 0, label: "First tap counts" }] }
]
// the runner gets the raw stored config, so this validator clamps by itself
export function validateLineBisectionConfig(config: unknown): LineBisectionSettings {
    const c = (config !== null && typeof config === "object" ? config : {}) as Record<string, unknown>
    return { marking: clampWhole(c.marking, 0, 1, LB_DEFAULT_CONFIG.marking) }
}
// <<< b3:26
// >>> b3:27
// Probabilistic category learning: weather prediction (weather_prediction,
// v0.17.7), shown to students as "Predicting the weather from cues": four
// black symbols (circle, triangle, square, plus) on 56 x 56 CSS px cards in
// four fixed places, one to three of them per screen; the student predicts
// sun or rain and sees the weather prepared for that trial. The internal
// cues 1-4 carry the construction weights -2, -1, +1, +2, so a combination
// has P(sun) = (4 + the sum of its weights) / 8; the 14 combinations (never
// 0000 or 1111) appear 8 times each with exactly their tabled number of
// sunny outcomes (112 trials, 56 sun, 56 rain, 16 on the two 50/50
// combinations). 4 practice trials with a separate star, then 4 blocks of 28
// with an untimed pause after each of the first three. The server balances
// the symbol of each internal cue (the 24 orders below, blocks of 24) and
// the side of "Sun" (blocks of two); the screen place belongs to the symbol,
// so the 24 orders balance the place of every weight with its symbol. No
// settings: version 1.0 has exactly 112 trials. Material and table:
// weatherPredictionMaterials.ts; sequences, records and scoring:
// weatherPredictionLogic.ts; the runner and the duration model share these
// numbers (taskDuration.ts keeps literal copies, checked by the unit tests).
export const WEATHER_PREDICTION_TASK_VERSION = "1.0"
// the symbols and the table are the same in both languages; only the words
// differ, so the class pools both versions (the CSV names the version and
// the language)
export const WP_MATERIAL_VERSIONS = { de: "weather-own-de-v1", en: "weather-own-en-v1" } as const
// the four symbols in the fixed screen order (place 1 to 4, left to right)
export const WP_SYMBOLS = ["circle", "triangle", "square", "plus"] as const
// the 24 assignments of the symbols to the internal cues 1-4: "a-b-c-d" =
// cue 1 is a, cue 2 is b, cue 3 is c, cue 4 is d
export const WP_CUE_MAPPINGS = [
    "circle-triangle-square-plus",
    "circle-triangle-plus-square",
    "circle-square-triangle-plus",
    "circle-square-plus-triangle",
    "circle-plus-triangle-square",
    "circle-plus-square-triangle",
    "triangle-circle-square-plus",
    "triangle-circle-plus-square",
    "triangle-square-circle-plus",
    "triangle-square-plus-circle",
    "triangle-plus-circle-square",
    "triangle-plus-square-circle",
    "square-circle-triangle-plus",
    "square-circle-plus-triangle",
    "square-triangle-circle-plus",
    "square-triangle-plus-circle",
    "square-plus-circle-triangle",
    "square-plus-triangle-circle",
    "plus-circle-triangle-square",
    "plus-circle-square-triangle",
    "plus-triangle-circle-square",
    "plus-triangle-square-circle",
    "plus-square-circle-triangle",
    "plus-square-triangle-circle"
] as const
// the side of the answer "Sun" (F = left, J = right); "Rain" on the other
export const WP_SUN_SIDES = ["left", "right"] as const
export const WP_STRUCTURE = {
    CUES: 4,
    COMBINATIONS: 14,
    // each combination over the run, and per block
    PER_COMBINATION: 8,
    PER_COMBINATION_PER_BLOCK: 2,
    BLOCKS: 4,
    BLOCK_TRIALS: 28,
    MAIN_TRIALS: 112,
    // the twelve combinations with a more frequent category, per block
    NON_TIE_PER_BLOCK: 24,
    TIE_TRIALS: 16,
    PRACTICE_TRIALS: 4,
    // at most this many equal weather outcomes in a row (across the pauses too)
    MAX_OUTCOME_RUN: 4
} as const
export const WP_THRESHOLDS = {
    // the learning curve: at least this many answered non-tie trials in every block
    MIN_NON_TIE_PER_BLOCK: 18,
    // the weather view: a complete run with at least this many answered predictions
    MIN_WEATHER_VALID: 84,
    // a class figure with fewer persons gets the small-group line
    SMALL_GROUP_LIMIT: 10
} as const
export const WP_TIMING = {
    FIXATION_MS: 300,
    // the cards and the answer areas until the answer or this limit
    RESPONSE_LIMIT_MS: 2500,
    // the weather actually prepared for the trial
    FEEDBACK_MS: 700,
    BLANK_MS: 200,
    // a press earlier than this after the onset is discarded (never buffered)
    MIN_RT_MS: 150,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400,
    // the closing line before the result
    DONE_MS: 1500
} as const
// the cards in fixed CSS pixels: four places of 56 px with 8 px between
// them (248 px; the layout fits a 280 px window)
export const WP_CARD_PX = 56
export const WP_CARD_GAP_PX = 8
export type WeatherPredictionSettings = Record<string, never>
// <<< b3:27
// >>> b3:28
// Evaluative conditioning (evaluative_conditioning, v0.17.8), shown to
// students as "Names and Impressions": six made-up names are rated before
// and after 48 visible name-word pairings (two names with pleasant, two with
// unpleasant and two with neutral words), then the 12 words one by one and
// six questions about the pairings. The server balances which names get
// which words as two nested factors that together are the specification's
// 90 assignments: the valence order of the three pair slots (6 levels) and,
// within each valence order, the partition of the six names into three
// pairs (15 levels); one-to-one, every 90 complete starts hold each
// assignment once. Material: evaluativeConditioningMaterials.ts; the plan,
// records and scoring: evaluativeConditioningLogic.ts; the runner, the
// scoring, the presenter and the duration model share these numbers.
export const EVALUATIVE_CONDITIONING_TASK_VERSION = "1.0"
// the own names and words; a changed name or word is a new material version
export const EC_MATERIAL_VERSION = "ec-word-de-v1"
// the six names by their initials: Ranu, Tovi, Lefa, Meko, Suna, Vepi
export const EC_NAME_IDS = ["R", "T", "L", "M", "S", "V"] as const
export type EcNameId = (typeof EC_NAME_IDS)[number]
// P pleasant, U unpleasant, N neutral (the intended word groups)
export const EC_VALENCES = ["P", "U", "N"] as const
export type EcValence = (typeof EC_VALENCES)[number]
// the valence of the three pair slots of a partition: "PUN" = the first
// pair pleasant, the second unpleasant, the third neutral
export const EC_VALENCE_ORDERS = ["PUN", "PNU", "UPN", "UNP", "NPU", "NUP"] as const
// the 15 partitions of the names into three pairs: slot 1 is the pair with
// Ranu, slot 2 the pair with the first remaining name in list order, slot 3
// the rest; every pair in list order ("RT-LM-SV": Ranu + Tovi, Lefa + Meko,
// Suna + Vepi)
export const EC_NAME_PAIRS = [
    "RT-LM-SV", "RT-LS-MV", "RT-LV-MS",
    "RL-TM-SV", "RL-TS-MV", "RL-TV-MS",
    "RM-TL-SV", "RM-TS-LV", "RM-TV-LS",
    "RS-TL-MV", "RS-TM-LV", "RS-TV-LM",
    "RV-TL-MS", "RV-TM-LS", "RV-TS-LM"
] as const
// the seven answers of every rating: -3 very unpleasant ... 0 neutral ... +3 very pleasant
export const EC_RATING_VALUES = [-3, -2, -1, 0, 1, 2, 3] as const
export const EC_STRUCTURE = {
    NAMES: 6,
    WORDS_PER_GROUP: 4,
    WORDS: 12,
    PAIRINGS: 48,
    BLOCKS: 2,
    PAIRINGS_PER_BLOCK: 24,
    // each name eight times, each of its four group words twice with it
    PAIRINGS_PER_NAME: 8,
    // at most this many pairings of the same valence group in a row
    MAX_VALENCE_RUN: 3,
    QUESTIONS: 6
} as const
export const EC_TIMING = {
    // one pairing: fixation, the name alone, the name with its word below, blank (2.4 s)
    FIXATION_MS: 400,
    NAME_MS: 400,
    NAME_WORD_MS: 1200,
    PAIR_BLANK_MS: 400,
    // the time limits of a name rating, a word rating and an attribution question
    NAME_LIMIT_MS: 6000,
    WORD_LIMIT_MS: 4000,
    QUESTION_LIMIT_MS: 6000,
    // the blank after an answer
    RATING_BLANK_MS: 200,
    // "No rating recorded" after a timeout, in place of the blank (the
    // owner's decision: 200 ms cannot be read)
    NO_RATING_MS: 1000,
    // a rating ignores presses this long after it appears (the second
    // click of a double click on the rating before)
    RATING_ARM_MS: 300,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400,
    DONE_MS: 1500
} as const
export const EC_THRESHOLDS = {
    // a measured pairing phase further than this from its plan is counted
    // (reported in the methods block, never excluded)
    TIMING_TOLERANCE_MS: 50,
    // the small-group line from two persons up to below this many (one is a
    // single observation)
    SMALL_GROUP_LIMIT: 10,
    // a word group's personal mean needs this many valid ratings of its four words
    MIN_VALID_WORDS: 3
} as const
// every name and word in this size, black on a light box, in both themes
export const EC_STIMULUS_PX = 32
// the area the runner needs: the 280 px stimulus box above the question and
// the rating buttons (two rows below a scale width of 344 px), with 8 px on
// each side of a narrow screen
export const EC_STAGE = {
    width: 280,
    height: 250,
    chrome: { width: 16, height: 40 }
} as const
export type EvaluativeConditioningSettings = Record<string, never>
// <<< b3:28
// >>> b3:29
// Schema-guided scene memory (schema_scene_memory, v0.17.9), shown to
// students as "A Room and Its Objects": one of two office pictures (our own
// flat SVG drawings, schemaSceneArt.ts) for 30 s, ten digits to judge as even
// or odd (3 s each), then 16 object names, one at a time, each judged "Seen"
// or "Not seen" (300 ms fixation, at most 6 s). A 2 x 2 design within each
// person: present / missing x office-typical / unusual, four objects per
// cell. The server balances the material form (A shows the first four
// objects of both kinds, B the last four) and the side of "Seen" in
// independent random blocks of two. Material: schemaSceneMaterials.ts;
// forms, records and scoring: schemaSceneLogic.ts; the runner, the scoring,
// the presenter and the duration model share these numbers.
export const SCM_TASK_VERSION = "1.0"
// the frozen pictures and object names; a changed drawing or name is a new version
export const SCM_MATERIAL_VERSION = "scm-de-own-v1"
// A: the first four objects of both kinds present; B: the last four
export const SCM_FORMS = ["A", "B"] as const
export type ScmForm = (typeof SCM_FORMS)[number]
// the side of "Seen": F / left or J / right (random blocks of two, independent of the form)
export const SCM_SEEN_SIDES = ["left", "right"] as const
export const SCM_STRUCTURE = {
    // test items: 4 present typical, 4 present unusual, 4 missing typical, 4 missing unusual
    ITEMS: 16,
    PER_CELL: 4,
    // object places of a picture (typical at 1, 3, 6, 8; unusual at 2, 4, 5, 7)
    SLOTS: 8,
    // a cell enters the comparison with at least this many answered items
    MIN_ANSWERED_PER_CELL: 3,
    // at most this many items of the same presence or typicality in a row
    MAX_RUN: 3,
    // the distractor's digits in their fixed order
    PARITY_DIGITS: [3, 8, 5, 2, 9, 4, 7, 6, 1, 8]
} as const
export const SCM_TIMING = {
    // the picture, on one frame schedule from its first frame
    STUDY_MS: 30000,
    // each digit of the distractor (10 digits, 30 s on one fixed schedule)
    DIGIT_MS: 3000,
    // before each object name
    FIXATION_MS: 300,
    // the longest an object name waits for an answer
    RESPONSE_MS: 6000,
    THANKS_MS: 1500,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400,
    // the picture may leave the visible area this long (a browser bar moving) before the run ends
    OFFSCREEN_GRACE_MS: 400
} as const
// the picture's sizes in CSS pixels (8:5), the largest that fits chosen once
// before the start and frozen for the run; the drawing's own coordinates are
// 800 x 500 with object places of 100 x 100
export const SCM_SCENE = {
    VIEW_WIDTH: 800,
    VIEW_HEIGHT: 500,
    LADDER_WIDTHS: [800, 640, 480, 400, 320],
    SLOT_UNITS: 100
} as const
// the smallest picture (320 x 200) plus a line above and below it
export const SCM_STAGE = {
    width: 320,
    height: 200,
    chrome: { width: 0, height: 40 }
} as const
export const SCM_THRESHOLDS = {
    // the few-errors sentence: the pooled share of "Seen" among the answered
    // missing objects of the headline's persons below this (percent)
    FEW_ERRORS_PCT: 10,
    // the small-group line below this many headline values (from one)
    SMALL_GROUP_LIMIT: 5
} as const
// CSS pixels of every object name in the test (fixed, never derived from the window)
export const SCM_NAME_PX = 30
export type SchemaSceneSettings = Record<string, never>
// <<< b3:29
// >>> b3:30
// Endowment effect, hypothetical valuations (endowment_hypothetical): one
// imagined role for the same notebook, selling (WTA) or buying (WTP), the
// condition the server assigns; no settings (the browser mode, the object
// and every answer rule are fixed in 1.0). Material:
// endowmentHypotheticalMaterials.ts; records and scoring:
// endowmentHypotheticalLogic.ts; class view: endowmentHypotheticalPresenter.ts.
export const ENDOWMENT_TASK_VERSION = "1.0"
export const ENDOWMENT_TIMING = {
    // "Thank you. Your answers are saved." before the result
    DONE_MS: 1200,
    // the closing line after a second role answer that does not match the role
    FAILED_END_MS: 3500
} as const
export type EndowmentSettings = Record<string, never>
// <<< b3:30
// >>> b4:31
// Cancellation task: visualizing search paths (cancellation_task, v0.18.1),
// shown to students as "Cross Out the Circles": every circle open at the
// top is to be marked in two fields of 6 x 10 own Landolt-like circles
// (288 x 480 CSS px), after one practice field of 3 x 4. Each field holds
// exactly 20 targets (a 60 degree gap centred at the top), 20 circles open
// at the bottom and 20 closed ones, one target in each half of every row;
// the fields are drawn per person from one seed (cancellationTaskLogic.ts,
// generator ct-gen-1 on geometry ct-geom-1) and the summary keeps every
// layout. A new press on a cell's 44 x 44 hit area marks it for good with a
// thin diagonal stroke; a second press is a revisit, never a toggle. No
// assignment. The runner, the scoring, the presenter and the duration model
// share these numbers.
// Two settings (v0.20.9, a lecturer's wishes; the defaults keep
// version 1.0 unchanged): fieldFormat 1 shows the same 60 circles as a
// wide field of 10 x 6 (480 x 288 CSS px, the same cells; a phone needs
// landscape), stimulusSet 1 makes the closed circles the targets among
// circles open on the left or on the right (the object-based variant after
// the Broken Hearts test of the Oxford Cognitive Screen). The generators
// of the four combinations: cancellationTaskLogic.ts.
export const CANCELLATION_TASK_VERSION = "1.0"
// the field generator: a changed rule or draw order is a new version (the
// summary carries it with the seed and the layouts); ct-gen-1 is the
// upright field with the gap at the top, the others the v0.20.9 settings
export const CT_GENERATOR_VERSION = "ct-gen-1"
export const CT_GENERATOR_VERSIONS = {
    upright: { gapTop: CT_GENERATOR_VERSION, closed: "ct-gen-1c" },
    wide: { gapTop: "ct-gen-1w", closed: "ct-gen-1wc" }
} as const
// the geometry of the fields and the circles; any change is a new version
// (the cell indices and offsets of the press logs stand for this grid);
// the wide field (10 x 6) is a geometry of its own
export const CT_GEOMETRY_VERSION = "ct-geom-1"
export const CT_GEOMETRY_VERSION_WIDE = "ct-geom-1w"
// CSS pixels (fixed, never derived from the window); angles in degrees,
// 0 at the top, clockwise
export const CT_GEOMETRY = {
    COLS: 6,
    ROWS: 10,
    // the cell pitch: cell centres at x = 24 + 48c, y = 24 + 48r
    CELL_PX: 48,
    FIELD_WIDTH_PX: 288,
    FIELD_HEIGHT_PX: 480,
    RADIUS_PX: 10,
    STROKE_PX: 2,
    GAP_DEG: 60,
    // the centred hit area of every cell (2 px free on each side of a cell border)
    HIT_PX: 44,
    BACKGROUND: "#EEEEEE",
    INK: "#000000",
    // the mark: a thin diagonal stroke from lower left to upper right,
    // the same for every circle type, never red
    MARK_COLOR: "#1F3A93",
    MARK_STROKE_PX: 1.5,
    MARK_HALF_PX: 11,
    PRACTICE_COLS: 3,
    PRACTICE_ROWS: 4,
    // the wide field (fieldFormat 1): the same cells as 10 columns and 6 rows (480 x 288)
    WIDE_COLS: 10,
    WIDE_ROWS: 6
} as const
export const CT_STRUCTURE = {
    MAIN_FIELDS: 2,
    // per main field: 20 of each type, 10 targets in each half (one per row
    // of the upright field); the closed set: 20 closed targets, 20 circles
    // open on the left and 20 open on the right, 10 of each in each half
    TARGETS: 20,
    DOWN_OPEN: 20,
    CLOSED: 20,
    TARGETS_PER_SIDE: 10,
    // per practice field: 4 of each type, one of each per row
    PRACTICE_TARGETS: 4
} as const
export const CT_TIMING = {
    // the practice field ends after this long at the latest, a main field after this
    PRACTICE_LIMIT_MS: 30000,
    FIELD_LIMIT_MS: 60000,
    // the recommended pause between the two fields (self-ended, never locked)
    PAUSE_RECOMMENDED_MS: 5000,
    // a screen with buttons ignores presses this long after it appears;
    // "Done" this long after a field's onset
    ARM_MS: 400,
    THANKS_MS: 1500,
    // the closing line after a field whose time ran out (the time-up line stands above it)
    THANKS_TIME_UP_MS: 3000
} as const
export const CT_THRESHOLDS = {
    // under this many persons with two valid fields: the small-group line
    SMALL_GROUP_LIMIT: 10,
    // the anonymous search paths (projector panel): offered from this many
    // persons with a regularly ended field, at most this many
    PANEL_MIN_PERSONS: 3,
    PANEL_CAP: 60,
    // the panel payload stays under this many characters
    PANEL_MAX_CHARS: 56000,
    // one summary string at most (the server's cap)
    LOG_CHARS: 400
} as const
// the area a field needs: the 288 x 480 field with the status line and
// "Done" (44 px) in one row below it (upright, 480 + 6 + 44 px), or "Done"
// and the status line beside the field (landscape, 288 + 12 + 140 px), in
// the window's height below the sticky app header; the page margin (chrome)
// reclaims the page's padding on a narrow screen and keeps 3 px free above
// and below the area, so the whole area fits below the header without
// scrolling. Upright needs 536 px below the header: a standard phone in
// portrait with its browser bars shown (390 x 664 or 393 x 659 CSS px,
// header 119 px on /try and 123 px in a session) fits
export const CT_STAGE = {
    width: 288,
    height: 530,
    landscape: { width: 440, height: 480 },
    chrome: { width: 16, height: 6 }
} as const
// the wide field (fieldFormat 1): 480 x 288 with the status line and "Done"
// in one row below it (288 + 6 + 44 px), or both beside it (480 + 12 + 140
// px) in a short window; a phone in portrait is too narrow: since v0.21.0
// the platform's rotate cover asks to turn it (below 480 px of height the
// page header is hidden, so a phone in landscape keeps the window's whole
// height)
export const CT_STAGE_WIDE = {
    width: 480,
    height: 338,
    landscape: { width: 632, height: 288 },
    chrome: { width: 16, height: 6 }
} as const
// v0.21.0: the area a session's field format needs (the runner's own check
// before every field); the platform's room gate asks only for the wide field
// (minStageFor), the tall one keeps the runner's check alone
export function cancellationStage(config: unknown): typeof CT_STAGE | typeof CT_STAGE_WIDE {
    return validateCancellationConfig(config).fieldFormat === 1 ? CT_STAGE_WIDE : CT_STAGE
}
// a type, not an interface: it must fit Record<string, unknown> (clampConfigToFields)
export type CancellationTaskSettings = {
    // 0 = tall, 6 x 10 (the default; recorded as "upright"); 1 = wide, 10 x 6
    fieldFormat: number
    // 0 = the circles open at the top are the targets (the default); 1 = the
    // closed circles, among circles open on the left or on the right
    stimulusSet: number
}
export const CT_DEFAULT_CONFIG: CancellationTaskSettings = { fieldFormat: 0, stimulusSet: 0 }
export const CT_CONFIG_FIELDS: TaskConfigField[] = [
    { key: "fieldFormat", label: "Field Format", min: 0, max: 1, step: 1, description: "Tall field: 6 × 10 circles (the default). Wide field: 10 × 6 circles, the same 60 circles, the left half columns 1–5, the right half columns 6–10; on a phone it needs landscape.", options: [{ value: 0, label: "Tall field" }, { value: 1, label: "Wide field" }] },
    { key: "stimulusSet", label: "Stimulus Set", min: 0, max: 1, step: 1, description: "Targets open at the top: the circles open at the top, among circles open at the bottom and closed ones (the default). Targets closed: the closed circles, among circles open on the left or on the right (an object-based variant after the Broken Hearts test of the Oxford Cognitive Screen).", options: [{ value: 0, label: "Targets open at the top" }, { value: 1, label: "Targets closed" }] }
]
// the runner gets the raw stored config, so this validator clamps by itself
export function validateCancellationConfig(config: unknown): CancellationTaskSettings {
    const c = (config !== null && typeof config === "object" ? config : {}) as Record<string, unknown>
    return {
        fieldFormat: clampWhole(c.fieldFormat, 0, 1, CT_DEFAULT_CONFIG.fieldFormat),
        stimulusSet: clampWhole(c.stimulusSet, 0, 1, CT_DEFAULT_CONFIG.stimulusSet)
    }
}
// <<< b4:31
// >>> b4:32
// Emotional Stroop task (emotional_stroop, v0.18.2), shown to students as
// "Words in Colour": name the font colour of negative and neutral words with
// four fields or the keys F G H J (blue, green, orange, violet). A colour
// legend and check, 12 practice trials with "####" (one repeat below 9
// correct), then four blocks of 24 words, each block one set of six words,
// every word once in each colour. The server assigns one of the
// specification's four block orders in hidden blocks of four; the summary
// carries the same key. Material: emotionalStroopMaterials.ts (German and
// English pools); plan, records and scoring: emotionalStroopLogic.ts; the
// runner, the scoring, the presenter and the duration model share these
// numbers.
export const EMOTIONAL_STROOP_TASK_VERSION = "1.0"
// the word pools; a changed word is a new material version
export const ES_MATERIAL_VERSIONS = { de: "estroop-de-1", en: "estroop-en-1" } as const
// the four colours in field order (F G H J from left to right)
export const ES_COLOUR_IDS = ["blue", "green", "orange", "violet"] as const
export type EsColourId = (typeof ES_COLOUR_IDS)[number]
// E1, E2 negative / threat-related words; N1, N2 neutral household and office objects
export const ES_SET_IDS = ["E1", "E2", "N1", "N2"] as const
export type EsSetId = (typeof ES_SET_IDS)[number]
// the specification's four orders (ABBA / BAAB: every set once at every
// position across the four, each category at a mean position of 2.5)
export const ES_BLOCK_ORDERS = ["E1-N1-N2-E2", "N1-E1-E2-N2", "E2-N2-N1-E1", "N2-E2-E1-N1"] as const
export type EsBlockOrder = (typeof ES_BLOCK_ORDERS)[number]
export const ES_TIMING = {
    // the cross at the word's centre
    FIXATION_MS: 400,
    // the word until the first answer, at most this long from its onset
    WORD_LIMIT_MS: 1800,
    // the empty interval after the word (the practice feedback stands in it)
    BLANK_MS: 500,
    // the automatic pause after blocks 1 to 3 (visible time only)
    PAUSE_MS: 10000,
    // answers under this time are "too fast": never in a median
    RT_MIN_MS: 200,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400,
    // the closing line
    THANKS_MS: 1500
} as const
export const ES_STRUCTURE = {
    BLOCKS: 4,
    TRIALS_PER_BLOCK: 24,
    MAIN_TRIALS: 96,
    WORDS_PER_SET: 6,
    PRACTICE_TRIALS: 12,
    // a practice round with fewer correct answers offers one repeat
    PRACTICE_PASS: 9,
    PRACTICE_ATTEMPTS: 2,
    // at most this many trials of one colour in a row (practice and blocks)
    MAX_COLOUR_RUN: 3,
    // a block is evaluable with at least 18 of 24 correct answers and at
    // least 12 correct, technically clean response times of 200 to 1800 ms
    MIN_CORRECT: 18,
    MIN_VALID_RT: 12
} as const
// the size of every word, the cross and the practice string (CSS px, never scaled)
export const ES_WORD_PX = 40
export type EmotionalStroopSettings = Record<string, never>
// <<< b4:32
// >>> b4:33
// Emotional attentional blink: second word target (emotional_attentional_blink,
// v0.18.3), shown to students as "Two Highlighted Words": in a frame-locked
// stream of 18 upper-case words at 28 CSS px on a grey field (#808080), 16
// black distractors and two white targets; the first target (T1, a neutral
// household noun) stands at position 5, 6 or 7, the second (T2, negative-
// emotional or neutral) follows 3 or 8 positions later (Lag 3 / Lag 8 at a
// nominal SOA of 100 ms). After the stream two timed 4-option questions (T1,
// then T2, each with "Don't know", at most 3 s). Within each person 2
// categories x 2 lags x 12 = 48 main trials in two blocks of 24 (6 per cell
// per block), after 8 neutral practice trials. The primary measure is T2
// given a correct T1 per cell (T2|T1). No settings and no assignment: every
// student gets an order of their own from a seeded, versioned generator
// (emotionalAttentionalBlinkLogic.ts); the device's language decides the
// word list (emotionalAttentionalBlinkMaterials.ts). The runner, the
// scoring, the presenter and the duration model share these numbers.
export const EMOTIONAL_ATTENTIONAL_BLINK_TASK_VERSION = "1.0"
// the generator of the orders, streams and options: a changed rule or draw
// order is a new version (the summary carries it with the seed)
export const EAB_GENERATOR_VERSION = "eab-gen-1"
// the two word lists ("Emotion-T2 DE 1" and its English counterpart): a
// changed word is a new material version
export const EAB_MATERIAL_VERSIONS = { de: "eab-de-1", en: "eab-en-1" } as const
export const EAB_STRUCTURE = {
    // positions of one stream; T1 at one of these (1-based); the two lags
    POSITIONS: 18,
    T1_POSITIONS: [5, 6, 7],
    LAGS: [3, 8],
    MAIN_TRIALS: 48,
    BLOCKS: 2,
    TRIALS_PER_BLOCK: 24,
    // trials per cell (category x lag) and per cell and block
    PER_CELL: 12,
    PER_CELL_PER_BLOCK: 6,
    WORDS_PER_CATEGORY: 12,
    T1_WORDS: 12,
    DISTRACTOR_POOL: 24,
    DISTRACTORS_PER_STREAM: 16,
    // the practice: 8 neutral trials, T1 always at position 6, 4 per lag
    PRACTICE_TRIALS: 8,
    PRACTICE_T1_POSITION: 6,
    PRACTICE_PER_LAG: 4,
    // four word options per question (a 2 x 2 grid), "Don't know" in a fifth place
    OPTIONS: 4,
    // the wrong options of the target at index i of a base order: i+1, i+4,
    // i+7 (mod 12); in the practice list i+1, i+3, i+5 (mod 8)
    ALTERNATIVE_OFFSETS: [1, 4, 7],
    PRACTICE_ALTERNATIVE_OFFSETS: [1, 3, 5],
    // at most this many equal lags / T2 categories in a row (the block boundary included)
    MAX_LAG_RUN: 3,
    MAX_CATEGORY_RUN: 3
} as const
export const EAB_TIMING = {
    FIXATION_MS: 400,
    // nominal: the SOA and the word's time on screen are rounded to whole
    // frames (at least one empty frame per position), set before each block
    SOA_MS: 100,
    WORD_MS: 80,
    // the empty field after the stream before the first question
    POST_STREAM_MS: 200,
    // each of the two questions
    RESPONSE_LIMIT_MS: 3000,
    // the second question ignores presses this long after it appears (a
    // double tap or a bounced key meant for the first question)
    SECOND_QUESTION_ARM_MS: 200,
    // practice: both targets and both own choices
    FEEDBACK_MS: 800,
    ITI_MS: 300,
    THANKS_MS: 1500,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400,
    // a block does not start below this many observed frames per second
    MIN_REFRESH_HZ: 50,
    // refused only below 49.5 frames per second (a 50 Hz display always passes)
    REFRESH_TOLERANCE_HZ: 0.5
} as const
export const EAB_THRESHOLDS = {
    // technically valid trials with a correct T1 a person needs in every cell
    // for the complete comparison (a product rule of the teaching version)
    MIN_T1_CORRECT_PER_CELL: 8,
    // class means from 2 evaluable persons; under this many the small-group line
    SMALL_GROUP_LIMIT: 10,
    // four word options
    CHANCE_PERCENT: 25,
    // the irregular-display notice before block 2: at least this many of the
    // 60 measured intervals over 1.5 median frames, or at least this share of
    // block 1 technically invalid
    IRREGULAR_LONG_INTERVALS: 3,
    IRREGULAR_TECHNICAL_SHARE: 0.25,
    // the note that a general advantage alone is no change of the blink: from this many evaluable persons
    GENERAL_ADVANTAGE_NOTE_FROM: 2
} as const
// CSS pixels and colours, fixed (never derived from the window), the same in
// the light and the dark theme
export const EAB_GEOMETRY = {
    STAGE_WIDTH_PX: 320,
    STAGE_HEIGHT_PX: 240,
    BACKGROUND: "#808080",
    DISTRACTOR_INK: "#000000",
    TARGET_INK: "#FFFFFF",
    WORD_PX: 28,
    WORD_WEIGHT: 600,
    // the fixation cross: two 2 px bars of 14 px
    FIXATION_ARM_PX: 7,
    FIXATION_STROKE_PX: 2,
    // the words on the option buttons
    OPTION_PX: 18
} as const
// the area the runner needs: the status line and the 320 x 240 box that
// shows the stream and, in its place, the two questions; 8 px on each side
// of a narrow screen (the runner takes the page's padding back)
export const EAB_STAGE = {
    width: 320,
    height: 268,
    chrome: { width: 16, height: 40 }
} as const
export type EmotionalAttentionalBlinkSettings = Record<string, never>
// <<< b4:33
// >>> b4:34
// Valence contingency learning (valence_contingency, v0.18.4), shown to
// students as "Assigning words quickly": four letter strings (nonwords)
// come before pleasant or unpleasant target words; each string announces
// one category in 9 of its 12 trials per block (75/25). The students
// classify the lower word as pleasant or unpleasant (F / J or the two
// answer areas at the bottom). 12 practice trials with XXXX, 3 blocks of 48,
// then four questions about the letter strings. The main value is the
// extra time in rare pairings, per letter string from blocks 2 and 3, then
// the unweighted mean of the four differences. The server balances which
// two letter strings announce pleasant words (6 splits, random blocks of
// six) and, within each split, the side of "Pleasant" (random blocks of
// two): every 12 complete starts hold each of the 12 combinations once. The
// material follows the device locale (German or English pool, frozen for
// the run). No settings: version 1.0 has exactly 144 main trials. Material:
// valenceContingencyMaterials.ts; plan, records and scoring:
// valenceContingencyLogic.ts; the runner, the presenter and the duration
// model share these numbers (taskDuration.ts keeps literal copies, checked
// by the unit tests).
export const VALENCE_CONTINGENCY_TASK_VERSION = "1.0"
// the own German list and the English pool; a changed word or letter string is a new version
export const VCL_MATERIAL_VERSIONS = { de: "valence-own-de-v1", en: "valence-own-en-v1" } as const
// which two letter strings announce mostly pleasant words, by the initials
// of the German strings: T TAFEKU, B BONIVA (English pool: BOGINU), L LUMASE, R RIPODA
export const VCL_SPLITS = ["TB", "TL", "TR", "BL", "BR", "LR"] as const
export type VclSplit = (typeof VCL_SPLITS)[number]
// "Pleasant" on the left (F) or on the right (J); the codes of affective priming
export const VCL_KEY_MAPPINGS = ["positiveLeft", "positiveRight"] as const
export type VclKeyMapping = (typeof VCL_KEY_MAPPINGS)[number]
export const VCL_STRUCTURE = {
    NONWORDS: 4,
    TARGETS: 6,
    BLOCKS: 3,
    TRIALS_PER_BLOCK: 48,
    MAIN_TRIALS: 144,
    // per letter string and block: 9 frequent (each announced word 3 times) and 3 rare (each other word once)
    PER_NONWORD: 12,
    FREQUENT_PER_NONWORD: 9,
    RARE_PER_NONWORD: 3,
    FREQUENT_REPEATS: 3,
    PRACTICE_TRIALS: 12,
    // the practice: every word twice after XXXX
    PRACTICE_REPEATS: 2,
    // at most this many words of the same category in a row (across the pauses too)
    MAX_VALENCE_RUN: 3,
    // the measurement phase; block 1 is the fixed learning lead-in
    MEASURE_BLOCKS: [2, 3],
    QUESTIONS: 4
} as const
export const VCL_TIMING = {
    FIXATION_MS: 300,
    // the letter string alone, above the later place of the word
    NONWORD_MS: 250,
    // the word (the letter string stays) until the answer or this limit, from the measured onset
    TARGET_LIMIT_MS: 1800,
    // "Falsche Kategorie" / "Keine Antwort" / nothing, then a blank
    FEEDBACK_MS: 300,
    BLANK_MS: 200,
    // each of the four questions, then a blank
    QUESTION_LIMIT_MS: 6000,
    QUESTION_BLANK_MS: 200,
    // a question ignores presses this long after it appears
    QUESTION_ARM_MS: 300,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400,
    // a measured letter-string phase further than this from its 250 ms makes the trial technically invalid
    TIMING_TOLERANCE_MS: 50,
    // the closing line before the result
    DONE_MS: 1500
} as const
export const VCL_THRESHOLDS = {
    // a valid time: 200 to 1,800 ms, both included
    RT_MIN_MS: 200,
    RT_MAX_MS: 1800,
    // the RT contrast: per letter string at least this many valid correct times (blocks 2 and 3)
    MIN_FREQUENT_RTS: 12,
    MIN_RARE_RTS: 4,
    // the error contrast: per letter string at least this many timely answers
    MIN_FREQUENT_ANSWERS: 15,
    MIN_RARE_ANSWERS: 5,
    // the block curve: per block at least this many valid correct times of all four strings
    BLOCK_MIN_FREQUENT: 18,
    BLOCK_MIN_RARE: 6,
    // more technically disturbed main trials than this leave the run out of the class comparison
    MAX_TECHNICAL: 7,
    // below this many practice trials correct and in time the practice screen explains the difficulties
    PRACTICE_GOOD: 10,
    // the specification's small-group line below this many persons
    SMALL_GROUP_LIMIT: 10
} as const
// the white stimulus box in fixed CSS pixels: the letter string (24 px)
// above, the word (32 px) below, their centres 56 px apart, the fixation
// cross between them; the layout fits a 280 px window
export const VCL_STIMULUS = { NONWORD_PX: 24, TARGET_PX: 32, BOX_WIDTH_PX: 280, BOX_HEIGHT_PX: 160, ROW_GAP_PX: 56 } as const
export type ValenceContingencySettings = Record<string, never>
// <<< b4:34
// >>> b4:35
// Classical conditioning: differential expectancy learning
// (classical_expectancy, v0.18.5), shown to students as "Shapes announce
// events" ("Formen kündigen Ereignisse an"). Two black shapes, a circle and
// an upright triangle, each centred in a 96 x 96 CSS px box on a light
// background, announce a self-drawn gold star at different rates; on every
// trial the student rates how likely the star is on eleven buttons 0-100 %
// (nothing preselected, a fixed 3-s window, the first choice counts). Two
// practice trials with a grey square (a star, then none), one initial
// estimate per shape (an order drawn from the seed, at most 6 s, no
// outcome), then 48 trials in one stream: the acquisition, sections 1-4 of 8
// (the CS+ four times with three stars, the CS- four times with one), then
// sections 5-6 without any star. The server balances which shape is the CS+
// (`csPlusShape`, random blocks of two). A trial: 300 ms fixation, 500 ms the
// shape alone, 3,000 ms the shape with the question and the scale, 700 ms
// the prepared outcome beside the shape, 300 ms blank: 4,800 ms whatever the
// answer (Lane C1's ExpectancyTrial.tsx). No settings: version 1.0 fixes the
// structure. Sequence, records and scoring: classicalExpectancyLogic.ts; the
// shapes: classicalExpectancyMaterials.ts; the duration model keeps literal
// copies of these numbers (checked by tests/classicalExpectancy.test.ts).
export const CLASSICAL_EXPECTANCY_TASK_VERSION = "1.0"
// the shapes and the star are the same in both interface languages; the
// outcome texts follow the device's language, so the class pools both
// versions (materialVersion and uiLanguage per summary)
export const CE_MATERIAL_VERSIONS = { de: "classical-expectancy-de-v1", en: "classical-expectancy-en-v1" } as const
// the two main shapes: the levels of the server's csPlusShape
export const CE_SHAPES = ["circle", "triangle"] as const
export const CE_STRUCTURE = {
    PRACTICE_TRIALS: 2,
    BASELINE_ITEMS: 2,
    SECTIONS: 6,
    ACQUISITION_SECTIONS: 4,
    SECTION_TRIALS: 8,
    PER_SHAPE_PER_SECTION: 4,
    MAIN_TRIALS: 48,
    ACQUISITION_TRIALS: 32,
    // stars per acquisition section of 8 (none in sections 5 and 6)
    PLUS_STARS_PER_SECTION: 3,
    MINUS_STARS_PER_SECTION: 1,
    // at most this many trials of the same shape in a row (across the sections too)
    MAX_SHAPE_RUN: 3,
    // the late acquisition: trials 17-32 (sections 3 and 4)
    LATE_FIRST: 17,
    LATE_LAST: 32
} as const
export const CE_THRESHOLDS = {
    // the late acquisition: at least this many valid estimates per shape (of 8)
    LATE_MIN: 6,
    // a section value: at least this many valid estimates per shape (of 4)
    SECTION_MIN: 3,
    // a class figure with fewer persons gets the small-group line
    SMALL_GROUP_LIMIT: 10
} as const
export const CE_TIMING = {
    FIXATION_MS: 300,
    CUE_ALONE_MS: 500,
    RATING_MS: 3000,
    OUTCOME_MS: 700,
    BLANK_MS: 300,
    TRIAL_MS: 4800,
    // the cue's onset to the outcome's onset (cue alone + rating)
    CUE_TO_OUTCOME_MS: 3500,
    // an initial estimate: the shape with the scale until the first choice or this limit, then a blank
    BASELINE_LIMIT_MS: 6000,
    BASELINE_BLANK_MS: 200,
    // presses this soon after the scale appears only count as early
    RATING_ARM_MS: 150,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400,
    // a trial whose cue-to-outcome time or whole length misses its plan by
    // more than this is a timing fault (counted, never an exclusion)
    TIMING_TOLERANCE_MS: 50,
    // the closing line before the result
    DONE_MS: 1500,
    // a hidden page this soon after an interruption by "blur" makes the cause "hidden"
    BLUR_TO_HIDDEN_MS: 1000
} as const
// the cue box (and the outcome box beside it) in fixed CSS px
export const CE_BOX_PX = 96
// the shapes in CSS px, of about the same black area (circle pi x 35^2 =
// 3,848 px^2, triangle 88 x 88 / 2 = 3,872 px^2; the practice square 62 x 62
// = 3,844 px^2)
export const CE_SHAPE_PX = { circle: 70, triangleBase: 88, triangleHeight: 88, square: 62 } as const
export type ClassicalExpectancySettings = Record<string, never>
// <<< b4:35
// >>> b4:36
// Operant learning: fixed-ratio and fixed-interval schedules
// (operant_fixed_schedules, v0.18.6), shown to students as "Points for
// Actions" ("Punkte durch Handlungen"). Two "machines", marked by a circle
// and a square, give game points for presses of the space bar or of an
// on-screen button: one for every 8th accepted press (fixed ratio, FR 8),
// the other for the first press at or after 6,000 ms since the start of the
// round or the last point (fixed interval, FI 6 s). 20 s of practice on a
// separate diamond with FR 1, then four rounds of exactly 75 active seconds
// in the order FR-FI-FI-FR or FI-FR-FR-FI; the server balances the order and
// the rule of the circle independently in blocks of two (four allocation
// forms; the square takes the other rule, a symbol always keeps its rule).
// A 3-s countdown outside the active time starts every round; an untimed
// pause follows the first three. No settings: version 1.0 fixes the rules,
// the round lengths and the feedback. Engine, records, scoring and the
// press-time codec: operantFixedSchedulesLogic.ts; the symbols:
// operantFixedSchedulesMaterials.ts; the duration model keeps literal
// copies of these numbers (checked by tests/operantFixedSchedules.test.ts).
export const OPERANT_FIXED_SCHEDULES_TASK_VERSION = "1.0"
// own shapes, one button and game points; the same in both interface
// languages (the class pools them; uiLanguage per summary)
export const OP_MATERIAL_VERSION = "operant-own-v1"
// the rules of rounds 1-4, and the rule of the circle
export const OP_SCHEDULE_ORDERS = ["FR-FI-FI-FR", "FI-FR-FR-FI"] as const
export const OP_CIRCLE_SCHEDULES = ["FR", "FI"] as const
export const OP_RULES = {
    // a point on every 8th accepted press; the count starts at 0 in every round
    FR_RATIO: 8,
    // a point for the first press at or after this many ms since the start
    // of the round or the actual last point
    FI_MS: 6000,
    // the practice: every press gives a practice point
    PRACTICE_RATIO: 1
} as const
export const OP_STRUCTURE = {
    ROUNDS: 4,
    // each rule twice
    ROUNDS_PER_RULE: 2,
    // the fixed 15-s segments of a round
    SEGMENTS: 5
} as const
export const OP_TIMING = {
    // the active time of a main round and of the practice: 0 <= t < limit
    BLOCK_MS: 75000,
    PRACTICE_MS: 20000,
    // the start countdown (3-2-1), outside the active time
    COUNTDOWN_MS: 3000,
    SEGMENT_MS: 15000,
    // "+1 point" after a point; the input stays active meanwhile
    POINT_FLASH_MS: 150,
    // the neutral flash of every accepted press
    PRESS_FLASH_MS: 80,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400,
    // the screen after a round or after the practice: its button waits
    // longer, so a press that was meant for the round never skips the pause
    // or the line before the main rounds
    ROUND_END_ARM_MS: 1500,
    // after the end of the active time: presses stamped before it that the
    // browser hands over a little later still count
    CLOSE_GRACE_MS: 250,
    // the watchdog of a round: a timer tick every 250 ms; a gap of 1500 ms
    // or more while the page is visible (the device or the browser paused)
    // ends the round as technically interrupted
    HEARTBEAT_MS: 250,
    STALL_GAP_MS: 1500,
    // a tab or app switch blurs the window just before the page is hidden:
    // a hidden page within this time of an interruption by "blur" makes the
    // cause "hidden"
    BLUR_TO_HIDDEN_MS: 1000
} as const
export const OP_THRESHOLDS = {
    // the median time from a point to the next press: at least this many complete intervals per rule
    PRP_MIN_COMPLETE: 3,
    // a class figure with fewer persons gets the small-group line
    SMALL_GROUP_LIMIT: 10
} as const
// the accepted press times of a round in the summary: three keys of at most
// 400 characters (src/lib/server/summaryEvent.ts)
export const OP_CODEC = { CHUNKS_PER_ROUND: 3, CHUNK_CHARS: 400 } as const
// the press area and the machine mark in fixed CSS px (the specification:
// at least 96 x 64 for the area)
export const OP_BUTTON_PX = { width: 160, height: 96 } as const
export const OP_SYMBOL_PX = 80
export type OperantFixedSchedulesSettings = Record<string, never>
// <<< b4:36
// >>> b4:37
// Approach–avoidance: word zoom adaptation (approach_avoidance_zoom,
// v0.18.7; version 2.0 in v0.35.0), shown to students as "Moving words":
// positive and negative words appear one at a time in an invisible square
// frame (260 CSS px on a small screen, larger where the window has room).
// Two movement fields lie under the frame, one above the other: the upper
// one (keys O or E) "moves the word away" (it shrinks to a quarter in 400
// ms), the lower one (keys M or C) "brings it closer" (it grows until it
// fills the frame's width). The word stays until the first answer, so
// every answer is followed by its movement; times from 200 to 2000 ms
// count. Two rule blocks of 64 main trials (rule A: positive closer,
// negative away; rule B: the reverse), each after 8 practice trials (at
// least 6 correct within 2000 ms, one repeat, a second failure ends the
// run). An adaptation of the pull/push task of Chen and Bargh (1999): the
// zoom is the visual goal of the response, no arm movement is measured. The
// server balances the rule order (AB / BA); the fields and keys mean the
// same for everyone and in both blocks. No settings. Material:
// approachAvoidanceZoomMaterials.ts (German and English pools, the device
// language decides); plans, records and scoring:
// approachAvoidanceZoomLogic.ts; the runner, the scoring, the presenter and
// the duration model share these numbers.
// Version 2.0 follows a colleague who works with this task: up to 1.0 the
// two fields lay side by side (F / J, the side of "bring closer" drawn per
// person), the word stayed at most 1500 ms and no movement followed a late
// answer, and the zoom went from 1 to 1.5 or 0.5 in 200 ms.
export const AAZ_TASK_VERSION = "2.0"
// the frozen word pools; a changed word is a new version
export const AAZ_MATERIAL_VERSIONS = { de: "aaz-de-own-v1", en: "aaz-en-own-v1" } as const
// the generator of the trial orders (summary and CSV carry it with the seed)
export const AAZ_GENERATOR_VERSION = "aaz-gen-1"
// AB: rule A (positive closer, negative away) in section 1, rule B in section 2
export const AAZ_RULE_ORDERS = ["AB", "BA"] as const
export type AazRuleOrder = (typeof AAZ_RULE_ORDERS)[number]
export const AAZ_STRUCTURE = {
    // each practice word once per attempt, before each section
    PRACTICE_TRIALS: 8,
    // at least this many correct first answers within 2000 ms
    PRACTICE_PASS: 6,
    PRACTICE_ATTEMPTS: 2,
    SECTIONS: 2,
    TRIALS_PER_SECTION: 64,
    MAIN_TRIALS: 128,
    // every main word this often per section
    REPEATS_PER_WORD: 4,
    // trials per valence x movement cell (all in one section)
    PER_CELL: 32,
    // at most this many words of the same valence in a row
    MAX_VALENCE_RUN: 3
} as const
export const AAZ_TIMING = {
    FIXATION_MS: 400,
    // the chosen movement after the answer (the word stays until the answer:
    // no limit, so no trial ends without its movement)
    ZOOM_MS: 400,
    // the empty frame after the zoom (practice: the feedback word)
    BLANK_MS: 300,
    // a measured fixation or zoom further than this from its plan makes the
    // trial technically invalid (a transparent rule of this version)
    TIMING_TOLERANCE_MS: 50,
    THANKS_MS: 1500,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400
} as const
export const AAZ_THRESHOLDS = {
    // a usable reaction time: a technically valid, correct first answer from
    // 200 to 2000 ms after the word's onset (both inclusive, whole ms); a
    // slower answer still gets its movement and is counted as too late
    RT_MIN_MS: 200,
    RT_MAX_MS: 2000,
    // the teaching rule for a personal contrast: usable times per cell
    MIN_PER_CELL: 16,
    // the small-group line below this many valid contrasts (1 to 4)
    SMALL_GROUP_LIMIT: 5,
    // the start-order control value needs this many valid persons per order
    ORDER_CONTROL_MIN: 2,
    // a strong imbalance of the start orders among the valid persons: the
    // smaller order has under a third of them, with at least six valid
    IMBALANCE_MIN_VALID: 6,
    IMBALANCE_SHARE: 1 / 3
} as const
// CSS pixels. The frame is a square of FRAME_MIN_PX in a short window (so
// the stacked fields need no more room than the fields of version 1.0 did);
// where the window has room it grows in steps of FRAME_STEP_PX up to
// FRAME_MAX_PX, fixed from a screen's button to the end of its block
// (aazFramePx). The word's font grows with the frame (FONT_PX at FRAME_PX,
// the reference frame), so the zoom factors are the same on every screen
export const AAZ_GEOMETRY = {
    FRAME_PX: 260,
    FRAME_MIN_PX: 220,
    FRAME_MAX_PX: 480,
    FRAME_STEP_PX: 20,
    // kept free under the area when the frame grows, so the reveal has room
    FRAME_ROOM_MARGIN_PX: 12,
    // the word's font size in the 260 px frame
    FONT_PX: 24,
    // the cross's font size in the 260 px frame
    FIXATION_FONT_PX: 32,
    // "bring closer": the word grows until it fills this share of the
    // frame's width (and never more than this share of its height)
    APPROACH_FILL: 0.96,
    // the factor when the word could not be measured
    APPROACH_FALLBACK_SCALE: 2.5,
    // "move away": the word shrinks to a quarter
    AVOID_SCALE: 0.25,
    // dark grey on white, in both themes
    TEXT_COLOR: "#404040",
    // the two fields, one above the other
    FIELD_MIN_HEIGHT_PX: 44,
    FIELD_GAP_PX: 8,
    // the fields are this much wider than the frame, the area this much
    FIELDS_EXTRA_PX: 20,
    AREA_EXTRA_PX: 60
} as const
// the area the runner needs at least, on a working area of at least 320 px
// (the runner takes the page's side padding on narrow screens): the
// progress line (20 px) and the rule line (at least 40 px) above the
// smallest frame (220 x 220), the two movement fields under it (44 px each,
// 8 px between), the gaps (4 + 4 + 12) and the area's padding (8 + 12):
// 416 px high, the height version 1.0 needed, so no window that ran 1.0 is
// shut out; the page around it is the reveal's gap of 4 px above and below
// (the runner scrolls the area in). The runner starts only when all of it
// fits below the sticky header, so the rule line stays in view for the
// whole block; a larger frame adds its extra pixels to the height (and,
// above 260 px, to the width)
export const AAZ_STAGE = {
    width: 320,
    height: 416,
    chrome: { width: 0, height: 8 }
} as const
export type ApproachAvoidanceZoomSettings = Record<string, never>
// <<< b4:37
// >>> b4:38
// Emotional word memory and semantic relatedness (emotional_word_memory,
// v0.18.8), shown to students as "Remembering a word list": one study list
// of 36 words (12 negative / threat, 12 neutral tool words, 12 unrelated
// neutral words, emotionalWordMemoryMaterials.ts), each 1,200 ms in the
// middle with 300 ms blank, on one fixed schedule after a 1-s fixation; then
// ten digits, 3 s each, to judge as even or odd; then 90 s of typed free
// recall in any order. Two practice words with a 10-s recall come first.
// The server hands out a joint cyclic offset (0-11) in balanced blocks of
// twelve; within each of the twelve triplets the three groups follow a
// permutation drawn from a per-run seed (emotionalWordMemoryLogic.ts). The
// device's language decides the word pool. The runner, the scoring, the
// presenter and the duration model share these numbers.
export const EMOTIONAL_WORD_MEMORY_TASK_VERSION = "1.0"
// the two word pools: a changed word is a new material version
export const EWM_MATERIAL_VERSIONS = { de: "ewm-de-own-v1", en: "ewm-en-own-v1" } as const
// the list rule (base order, joint cyclic offset, one permutation per
// triplet from the seed): a changed rule is a new version
export const EWM_GENERATOR_VERSION = "ewm-list-1"
// the twelve levels of the joint cyclic offset (the assignment factor and
// the summary key "offset")
export const EWM_OFFSETS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11"] as const
export const EWM_STRUCTURE = {
    GROUPS: 3,
    WORDS_PER_GROUP: 12,
    STUDY_WORDS: 36,
    PRACTICE_WORDS: 2,
    // the specification's digits of the even/odd task, in this order
    PARITY_DIGITS: [8, 3, 6, 1, 4, 9, 2, 7, 5, 6],
    // one entry: at most 40 characters; at most 40 entries per recall
    MAX_ENTRY_CHARS: 40,
    MAX_ENTRIES: 40
} as const
export const EWM_TIMING = {
    // before the first study word (not in the practice), and before the next
    // word when the list goes on after "End task" -> "Continue the task"
    FIXATION_MS: 1000,
    WORD_MS: 1200,
    BLANK_MS: 300,
    // one digit of the even/odd task (no answer shortens it)
    DIGIT_MS: 3000,
    RECALL_MS: 90000,
    PRACTICE_RECALL_MS: 10000,
    // the closing line of a recall before the next screen
    RECALL_END_MS: 2000,
    PRACTICE_RECALL_END_MS: 1500,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400
} as const
// every study and practice word in CSS pixels (fixed, never derived from the window)
export const EWM_WORD_PX = 32
// the least stimulus area (CSS pixels); every word of the device's pool must
// also fit on one line at EWM_WORD_PX in the loaded font
export const EWM_STAGE = { MIN_WIDTH_PX: 280, MIN_HEIGHT_PX: 180 } as const
export type EmotionalWordMemorySettings = Record<string, never>
// <<< b4:38
// >>> b4:39
// Emotional dot probe: a methods demonstration (emotional_dot_probe,
// v0.18.9), shown to students as "Two Words and a Dot": after a fixation
// cross a negative-emotional and a neutral word of equal length stand left
// and right; then both vanish and on the same frame an 8 px dot appears at
// the centre of one of them; F (left area) or J (right area). Within each
// person emotional word left/right x dot at the emotional/neutral word: per
// block every one of the 12 pairs once in each of the four combinations (48
// trials), two blocks drawn independently (96 main trials), after 8 neutral
// practice trials. No settings and no assignment: one seed per run
// (emotionalDotProbeLogic.ts). The runner, the scoring, the presenter and
// the duration model share these numbers.
export const EMOTIONAL_DOT_PROBE_TASK_VERSION = "1.0"
// the generator of the orders: a changed rule or draw order is a new version
export const EDP_GENERATOR_VERSION = "edp-gen-1"
// the two frozen word pools (emotionalDotProbeMaterials.ts); the device
// locale at the start of a run chooses one
export const EDP_MATERIAL_VERSIONS = { de: "dot-probe-de-1", en: "dot-probe-en-1" } as const
export const EDP_STRUCTURE = {
    PAIRS: 12,
    // emotional word left/right x dot at the emotional/neutral word
    CELLS: 4,
    BLOCKS: 2,
    TRIALS_PER_BLOCK: 48,
    MAIN_TRIALS: 96,
    PER_CELL_PER_BLOCK: 12,
    PER_CELL: 24,
    // 2 neutral pairs x 2 word orders x 2 dot sides
    PRACTICE_TRIALS: 8,
    // at most this many equal dot sides / congruences in a row (the block
    // boundary included); a pair never directly twice
    MAX_SIDE_RUN: 3,
    MAX_CONGRUENCE_RUN: 3
} as const
export const EDP_TIMING = {
    // nominal: fixation and word pair rounded to whole frames of the
    // median measured before the part
    FIXATION_MS: 400,
    WORDS_MS: 500,
    // the dot stays until the answer, at most this long
    RESPONSE_LIMIT_MS: 1500,
    // empty, in every trial
    ITI_MS: 300,
    // practice: "Correct" or the dot's side
    FEEDBACK_MS: 500,
    // main part, only after a timeout: "No answer recorded"
    TIMEOUT_NOTE_MS: 500,
    THANKS_MS: 1500,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400
} as const
export const EDP_THRESHOLDS = {
    // a valid RT: a correct answer of 150 to 1500 ms (earlier: premature)
    MIN_RT_MS: 150,
    MAX_RT_MS: 1500,
    // valid correct RTs per combination over both blocks for the overall D
    MIN_PER_CELL: 16,
    // and per combination and block for D1 and D2
    MIN_PER_CELL_PER_BLOCK: 8,
    // class means from 2 persons; under this many the small-group line
    SMALL_GROUP_LIMIT: 10,
    // the D1-D2 point cloud from this many persons (below: a preliminary table)
    SCATTER_MIN: 10
} as const
// CSS pixels (fixed, never derived from the window); colours fixed for the
// light and the dark theme alike
export const EDP_GEOMETRY = {
    STAGE_WIDTH_PX: 320,
    STAGE_HEIGHT_PX: 300,
    BACKGROUND: "#EEEEEE",
    INK: "#000000",
    // the two word centres and the dot's places
    WORD_X_PX: [80, 240],
    WORD_Y_PX: 110,
    WORD_BOX_WIDTH_PX: 140,
    FONT_PX: 22,
    // IBM Plex Mono: cap height 698 of 1000 units (OS/2 sCapHeight), so the
    // visible capitals are centred on WORD_Y_PX with the baseline half a cap
    // height below it
    CAP_HEIGHT_EM: 0.698,
    FIXATION_X_PX: 160,
    // a small cross: two 12 px strokes, 2 px wide
    FIXATION_ARM_PX: 6,
    FIXATION_STROKE_PX: 2,
    DOT_DIAMETER_PX: 8,
    // the two answer areas at the bottom of the stage
    FIELD_LEFT_PX: [10, 170],
    FIELD_TOP_PX: 220,
    FIELD_WIDTH_PX: 140,
    FIELD_HEIGHT_PX: 64
} as const
// the area the runner needs: the status line and the 320 x 300 stage with
// both answer areas, with 8 px on each side of a narrow screen (the runner
// takes the page's padding back)
export const EDP_STAGE = {
    width: 320,
    height: 330,
    chrome: { width: 16, height: 40 }
} as const
export type EmotionalDotProbeSettings = Record<string, never>
// <<< b4:39
// >>> b4:40
// Emotional visual search: schematic faces (emotional_face_search,
// v0.18.10): a given face symbol, "friendly-looking" or "angry-looking"
// (working labels, never shown to students before the ratings), is searched
// among neutral face symbols of our own drawing (the recipe of the
// specification, emotionalFaceSearchGeometry.ts). Within each person target
// symbol (friendly/angry, one per block) x set size (4/8 faces) x target
// (present/absent): 64 main trials in 4 blocks of 16 (block order FAAF or
// AFFA, balanced by the server), 8 practice trials in two halves of 4 (the
// first block's target first), then two optional impression ratings. The
// answer: "Present" on F / the left field or on J / the right field
// (balanced by the server within each block order), the other key "Absent".
// The plan comes from a seeded, versioned generator
// (emotionalFaceSearchLogic.ts); no settings. The runner, the scoring, the
// presenter and the duration model share these numbers.
export const EMOTIONAL_FACE_SEARCH_TASK_VERSION = "1.0"
// the generator of the positions and the order: a changed rule or draw
// order is a new version (the summary carries it with the seed)
export const EFS_GENERATOR_VERSION = "efs-gen-1"
// the three face symbols: a changed coordinate is a new material version
export const EFS_MATERIAL_VERSION = "efs-faces-1"
// the block order (F = the friendly-looking target, A = the angry-looking
// one) and the key of "Present" (F/left or J/right), balanced by the server
export const EFS_BLOCK_ORDERS = ["FAAF", "AFFA"] as const
export type EfsBlockOrder = (typeof EFS_BLOCK_ORDERS)[number]
export const EFS_PRESENT_KEYS = ["F", "J"] as const
export type EfsPresentKey = (typeof EFS_PRESENT_KEYS)[number]
export const EFS_STRUCTURE = {
    MAIN_TRIALS: 64,
    BLOCKS: 4,
    TRIALS_PER_BLOCK: 16,
    // 8 per target x set size x presence; 4 of them in each of the target's two blocks
    PER_CELL: 8,
    PER_CELL_PER_BLOCK: 4,
    // each combination of target x set size x presence once, in two halves of 4
    PRACTICE_TRIALS: 8,
    PRACTICE_HALF: 4,
    // the positions on the invisible circle; set size 4 uses the even or the odd ones
    POSITIONS: 8,
    // at most this many equal set sizes or presence states in a row (within a block)
    MAX_RUN: 3,
    // the impression ratings: 1 "very unfriendly" to 5 "very friendly"
    RATING_MIN: 1,
    RATING_MAX: 5
} as const
export const EFS_TIMING = {
    FIXATION_MS: 500,
    // the complete field until the answer, at most this long
    SEARCH_LIMIT_MS: 3000,
    // the empty field after the answer (and after the timeout note)
    BLANK_MS: 300,
    // practice: the solution on the field
    SOLUTION_MS: 700,
    // main part: "No answer recorded" after the limit, before the blank
    TIMEOUT_NOTE_MS: 700,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400,
    RATING_ARM_MS: 400,
    THANKS_MS: 1500
} as const
export const EFS_THRESHOLDS = {
    // answers faster than this are premature: counted apart, never scored
    PREMATURE_MS: 150,
    // correct, technically valid answers a present-target cell (target x set
    // size) needs for its median; the comparison needs all four
    MIN_RT_PER_CELL: 5,
    // the same for the absent-target medians (the specification gives none)
    MIN_ABSENT_RT_PER_CELL: 5,
    // technically valid, non-premature trials a cell needs for its accuracy
    MIN_ACCURACY_TRIALS: 6,
    // class means from 2 persons; under this many the small-group line
    SMALL_GROUP_LIMIT: 10
} as const
// CSS pixels (fixed, never derived from the window); colours fixed for the
// light and the dark theme alike. The face recipe itself is in
// emotionalFaceSearchGeometry.ts
export const EFS_GEOMETRY = {
    FIELD_PX: 320,
    FACE_DIAMETER_PX: 40,
    // the invisible circle of the eight face centres around the field's middle
    RING_RADIUS_PX: 95,
    BACKGROUND: "#EEEEEE",
    INK: "#000000",
    // the fixation cross in the middle of the field
    FIXATION_ARM_PX: 8,
    FIXATION_STROKE_PX: 2,
    // practice: the neutral ring around the target in the solution
    SOLUTION_RING_RADIUS_PX: 26,
    SOLUTION_RING_STROKE_PX: 3,
    // the two answer fields: equal size, at least 44 x 44
    ANSWER_WIDTH_PX: 150,
    ANSWER_HEIGHT_PX: 56,
    ANSWER_GAP_PX: 20,
    // beside the field (short landscape windows)
    ANSWER_SIDE_WIDTH_PX: 112,
    ANSWER_SIDE_HEIGHT_PX: 96
} as const
// the area the runner needs: the status line, the 320 px field and the two
// answer fields under it (upright), or the fields left and right of the
// field (short landscape windows), with 8 px on each side of a narrow
// screen (the runner takes the page's padding back)
export const EFS_STAGE = {
    width: 320,
    height: 420,
    landscape: { width: 576, height: 350 },
    chrome: { width: 16, height: 40 }
} as const
export type EmotionalFaceSearchSettings = Record<string, never>
// <<< b4:40
// >>> b4:41
// Four decks: learning from gains and losses (four_deck_learning,
// v0.18.11), shown to students as "Four Decks": an own point-based teaching
// adaptation after the Iowa Gambling Task (Bechara et al., 1994; the name
// appears in instructor texts only). Four equal neutral decks 1-4 in one
// fixed row; each student makes exactly 100 free choices, starting with
// 2,000 points (the score may go negative). Behind the four screen
// positions stand the four types A-D (fourDeckLearningMaterials.ts): A and B
// pay +100 per draw, C and D +50; the extra losses come in balanced cycles
// of ten own draws (A 5 x -250, B 1 x -1,250, C 5 x -50, D 1 x -250), so a
// full cycle nets -250 for A and B and +250 for C and D. The loss positions
// of the ten cycles of every type are drawn once per participation from one
// seed, each type from its own stream; a type's draw counter moves only when
// that type is chosen. The server assigns the types to the positions
// (deckOrder, the 24 permutations of "ABCD": "CADB" = position 1 has type C,
// position 2 type A, ...) in random blocks of 24. Two practice draws on a
// separate practice deck (+10 / 0, then +10 / -5) come first. Feedback per
// decision: the gain (800 ms), then gain, extra loss, change and new score
// together (1,200 ms), then a neutral view with the updated score (300 ms).
// No settings: version 1.0 has exactly 100 decisions. Material, logic and
// the runner share these numbers (taskDuration.ts keeps literal copies,
// checked by the unit tests).
export const FOUR_DECK_LEARNING_TASK_VERSION = "1.0"
// the same decks, schedules and numbers in both interface languages (the
// class pools both; every summary records uiLanguage)
export const FDL_MATERIAL_VERSION = "four-decks-own-v1"
// the generator of the loss positions (a changed generator is a new version)
export const FDL_SCHEDULE_VERSION = "four-decks-sched-1"
// the four hidden types, named only after the reveal
export const FDL_TYPES = ["A", "B", "C", "D"] as const
export type FdlType = (typeof FDL_TYPES)[number]
// the 24 assignments of the types to the screen positions 1-4 (left to right)
export const FDL_DECK_ORDERS = [
    "ABCD", "ABDC", "ACBD", "ACDB", "ADBC", "ADCB",
    "BACD", "BADC", "BCAD", "BCDA", "BDAC", "BDCA",
    "CABD", "CADB", "CBAD", "CBDA", "CDAB", "CDBA",
    "DABC", "DACB", "DBAC", "DBCA", "DCAB", "DCBA"
] as const
export const FDL_STRUCTURE = {
    DECKS: 4,
    DECISIONS: 100,
    // the analysis blocks (decisions 1-20, 21-40, ...), never announced
    BLOCKS: 5,
    BLOCK_DECISIONS: 20,
    START_POINTS: 2000,
    // a cycle of own draws of one type, and the cycles prepared per type
    CYCLE: 10,
    CYCLES: 10,
    PRACTICE_DRAWS: 2
} as const
export const FDL_TIMING = {
    // the gain alone
    GAIN_MS: 800,
    // gain, extra loss, change and the new score together
    TOTAL_MS: 1200,
    // the neutral view with the updated score before the next free choice
    INTERIM_MS: 300,
    // the pause line after this long without a choice
    INACTIVITY_MS: 30000,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400,
    // the closing line before the result
    DONE_MS: 1500,
    // the specification's sentence after "End task"
    ENDED_MS: 2500
} as const
// the decks in fixed CSS pixels: four of 64 x 88 with 8 px between them
// (280 px; with the stack's 6-px edge 286 px, which fits a 320-px phone)
export const FDL_DECK_PX = { WIDTH: 64, HEIGHT: 88, GAP: 8 } as const
// a class figure with fewer persons gets the small-group line
export const FDL_SMALL_GROUP_LIMIT = 10
export type FourDeckLearningSettings = Record<string, never>
// <<< b4:41
// >>> b4:42
// Discrimination and generalization (discrimination_generalization,
// v0.18.12), shown to students as "Similar shapes, similar expectations":
// seven own black circle outlines (outer diameters 40 to 130 CSS px in steps
// of 15, a 3-px stroke, one fixed centre) on a light 200 x 200 px stimulus
// box. The learning phase shows only 40 and 130 px in 32 fixed-time
// expectancy trials (four sections of 8); one of the two sizes (the server's
// csPlusSize, random blocks of two) is always followed by the own star
// (16/16), the other never (0/16). The test asks 28 hypothetical ratings
// (seven diameters x 4) without any outcome. Habituation and sensitisation
// are not part of version 1.0. The trial is the Batch 4 expectancy trial
// (ExpectancyTrial.tsx); plan, records and scoring:
// discriminationGeneralizationLogic.ts; geometry:
// discriminationGeneralizationMaterials.ts; taskDuration.ts keeps literal
// copies of the timing (checked by the unit tests).
export const DISCRIMINATION_GENERALIZATION_TASK_VERSION = "1.0"
// the circles are the same in both languages; only the interface words
// differ, so the class pools both versions (the CSV names the version and
// the language)
export const DG_MATERIAL_VERSIONS = { de: "generalization-circle-de-v1", en: "generalization-circle-en-v1" } as const
// the outer diameters in CSS px in physical order (index 0 to 6); only the
// two ends are trained, the five sizes between appear first in the test
export const DG_DIAMETERS = [40, 55, 70, 85, 100, 115, 130] as const
export const DG_GEOMETRY = {
    // the stroke of every circle and of the practice square
    STROKE_PX: 3,
    // the fixed stimulus box (the specification's minimum is 180)
    BOX_PX: 200,
    // the practice square's outer edge
    PRACTICE_SQUARE_PX: 80
} as const
// which trained circle the star follows: small = 40 px, large = 130 px
export const DG_CS_PLUS_SIZES = ["small", "large"] as const
export const DG_STRUCTURE = {
    PRACTICE_TRIALS: 2,
    TRAINING_TRIALS: 32,
    TRAINING_SECTIONS: 4,
    SECTION_TRIALS: 8,
    // every section: four trials of each trained size
    PER_SIZE_PER_SECTION: 4,
    // at most this many equal sizes in a row, across the sections too
    MAX_SIZE_RUN: 3,
    TEST_TRIALS: 28,
    TEST_SECTIONS: 4,
    // the test's sorted-sequence rule: no strictly rising or falling run of
    // this many diameters in a row, across the sections too
    MONOTONE_RUN: 4,
    // the learning criterion reads the last 8 learning trials
    LATE_TRIALS: 8,
    // the canonical distances 0 to 6
    DISTANCES: 7
} as const
export const DG_THRESHOLDS = {
    // valid ratings per trained size among the last 8 learning trials
    MIN_LATE_VALID: 3,
    // the learning criterion: the mean expectation after the circle with the
    // star at least this, after the other one at most this
    CS_PLUS_MIN: 70,
    CS_MINUS_MAX: 30,
    // a complete curve: at least this many valid ratings of 4 at every distance
    MIN_VALID_PER_DISTANCE: 3,
    // a class figure with fewer persons gets the small-group line
    SMALL_GROUP_LIMIT: 10
} as const
export const DG_TIMING = {
    FIXATION_MS: 300,
    CUE_ALONE_MS: 500,
    // practice and learning phase: the rating window runs exactly this long
    TRAINING_RATING_MS: 3000,
    OUTCOME_MS: 700,
    BLANK_MS: 300,
    // test: the rating ends at the first choice or at this limit
    TEST_LIMIT_MS: 4000,
    // presses this soon after the scale's onset only count as early
    RATING_ARM_MS: 150,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400,
    // the closing line before the result
    DONE_MS: 1500
} as const
// the stimulus box with the reserved rating area and the progress line: a
// 320-px phone in portrait and a 1280 x 720 laptop pass (portrait only; a
// landscape phone gets the fit notice). The width: the scale's six columns
// of at least 44 px with 4-px gaps (284 px) beside nothing wider (the box is
// 200 px); below 640 px the runner takes back the task page's and the
// stage's padding, so a phone offers its width minus the main column's
// padding (chrome 32, the platform's default)
export const DG_STAGE = { width: 288, height: 440, chrome: { width: 32, height: 40 } } as const
export type DiscriminationGeneralizationSettings = Record<string, never>
// <<< b4:42
// >>> b5:43
// Proactive and retroactive interference with A–B, A–C word pairs
// (paired_associate_interference, v0.19.1), shown to students as
// "Remembering word pairs": a practice with two pairs and two questions,
// then two lists of 15 word pairs (4 s each, 0.5 s blank) and 20 typed
// cued-recall questions (12 s each), first 10 about the first list, then 10
// about the second, and an optional final question. Ten cue words stand in
// both lists with different second words (A–B, then A–C), ten in one list
// only (the controls); four sets of five units take the four roles by the
// server's rotation (pairRotation 0-3, balanced blocks of four). The
// device's language decides the word pool (pairedAssociateInterferenceMaterials.ts).
// The runner, the scoring, the presenter and the duration model share these
// numbers (pairedAssociateInterferenceLogic.ts).
export const PAIRED_ASSOCIATE_INTERFERENCE_TASK_VERSION = "1.0"
// the two word pools: a changed word is a new material version
export const PAI_MATERIAL_VERSIONS = { de: "pai-de-1", en: "pai-en-1" } as const
// the four levels of the rotation of the sets over the roles (the
// assignment factor and the summary key "pairRotation")
export const PAI_ROTATIONS = ["0", "1", "2", "3"] as const
export const PAI_TIMING = {
    // the empty stage before the first pair of a list (and before the next
    // pair after a pause)
    LIST_LEAD_MS: 1000,
    // a pair on screen, then the empty stage before the next pair
    PAIR_MS: 4000,
    PAIR_BLANK_MS: 500,
    // one question: at most this long from the cue's onset
    ANSWER_LIMIT_MS: 12000,
    // the stage without a cue between two questions
    QUESTION_GAP_MS: 300,
    // "Time is up" at the cue's place after a time-out
    TIMEOUT_NOTE_MS: 500,
    // "Correct." / "The word was: …" after a practice question
    PRACTICE_FEEDBACK_MS: 1500,
    // "Done. Thank you!" before the result page
    END_MS: 1500,
    // a screen's buttons (and the end dialog's) ignore presses this long
    // after it appears; in a question Enter, "Next" and "Don't know" count
    // only this long after the cue (the shared answer field's armMs)
    ARM_MS: 400,
    // a pair onset more than this behind its due time re-bases the rest of
    // the list's schedule on that onset
    REBASE_AFTER_MS: 100,
    // a pair whose onset came more than this late, or that stayed more than
    // this longer than PAIR_MS, is marked "~" (counted, never excluded)
    LATE_MARK_MS: 500
} as const
export const PAI_STRUCTURE = {
    // four sets of five units (cue | w1 | w2), one role per set
    SETS: 4,
    UNITS_PER_SET: 5,
    UNITS: 20,
    LIST_PAIRS: 15,
    BLOCK_QUESTIONS: 10,
    PRACTICE_PAIRS: 2,
    // a cell needs this many valid (not technical) questions for its share
    MIN_VALID_PER_CELL: 4,
    // the small-group line under this many persons in the comparison
    SMALL_GROUP_LIMIT: 20,
    // one typed answer: at most 40 characters
    MAX_ENTRY_CHARS: 40,
    // the typo pass counts a one-edit match of a word with at least 5 letters
    FUZZY_MIN_LENGTH: 5,
    // the list draw is repeated at most this often for its order rule
    MAX_PLAN_ATTEMPTS: 1000
} as const
// the stimulus area, the words and the answer field in CSS pixels (fixed,
// never derived from the window); every word of the device's pool must fit
// on one line at WORD_PX in the loaded font
export const PAI_STAGE = {
    MIN_WIDTH_PX: 280,
    MIN_HEIGHT_PX: 240,
    WORD_PX: 28,
    INPUT_FONT_PX: 20,
    // touch devices in landscape below this window height get the line
    // "hold the phone upright" on the start screen and both test intros
    LANDSCAPE_HINT_MAX_HEIGHT_PX: 500
} as const
export type PairedAssociateInterferenceSettings = Record<string, never>
// <<< b5:43
// >>> b5:44
// Retrieval-induced forgetting (retrieval_induced_forgetting, v0.19.2),
// shown to students as "Categories and examples": 24 pairs of a category
// and an example (6 categories x 4 words,
// retrievalInducedForgettingMaterials.ts), 3 s each with 0.5 s blank on one
// fixed schedule after a 1-s fixation; then an interim quiz that retrieves
// half of the words of half of the categories three times (the category and
// the first two letters, up to 7 s each); ten digits to judge as even or odd
// (3 s each); then a final quiz of all 24 words (the category and the first
// letter, up to 8 s each), the unpractised words of the practised categories
// and their comparison words first. A practice with two weather pairs and
// two sample questions comes first. The server hands out the list version
// (A1, A2, B1, B2) in balanced blocks of four; the device's language at the
// start decides the word pool. The runner, the scoring, the presenter and
// the duration model share these numbers.
// 1.1 (v0.20.9): ten words replaced after the norm check (material
// rif-de-2 / rif-en-2). The runner always takes the current words, and a
// session of 1.0 takes no 1.1 summaries. A page opened before the update
// can still run the old lists in a session of 1.1: its summary is refused
// as outdated and computed again after the reload; that run keeps its
// material version and stays out of the comparison (reason "oldMaterial",
// retrievalInducedForgettingLogic.ts), so the class figures never mix lists
export const RETRIEVAL_INDUCED_FORGETTING_TASK_VERSION = "1.1"
// the two word pools: a changed word is a new material version (the
// retired ones in retrievalInducedForgettingMaterials.ts RIF_RETIRED_WORDS)
export const RIF_MATERIAL_VERSIONS = { de: "rif-de-2", en: "rif-en-2" } as const
// the four list versions (the assignment factor and the summary key
// "listVersion"): the letter names the practised half of the categories
// (A = categories 1, 3, 5; B = 2, 4, 6), the digit the practised set of
// words (1 = words a, b; 2 = words c, d)
export const RIF_LIST_VERSIONS = ["A1", "A2", "B1", "B2"] as const
export const RIF_STRUCTURE = {
    CATEGORIES: 6,
    WORDS_PER_CATEGORY: 4,
    STUDY_PAIRS: 24,
    // every cycle holds one word of every category
    CYCLES: 4,
    PRACTICE_PAIRS: 2,
    PRACTICE_QUESTIONS: 2,
    INTERIM_ROUNDS: 3,
    // the practised words: two words of each of three categories
    PRACTISED_WORDS: 6,
    INTERIM_QUESTIONS: 18,
    TEST_QUESTIONS: 24,
    // questions 1-12: the unpractised words of the practised categories and
    // their comparison words; 13-24: the practised words and theirs
    TEST_PART_QUESTIONS: 12,
    WORDS_PER_CONDITION: 6,
    // the specification's digits of the even/odd task, in this order
    DIGITS: [8, 3, 6, 1, 4, 9, 2, 7, 5, 6],
    // a typed answer of more than this many characters is not scored
    MAX_CHARS: 40
} as const
export const RIF_TIMING = {
    // a practice or study pair on screen, then the blank
    PAIR_MS: 3000,
    BLANK_MS: 500,
    // before the first study pair, and before the next pair, question or
    // digit when the task goes on after "End task" -> "Continue task"
    FIXATION_MS: 1000,
    // the empty cue area before every question (the field stays focused)
    GAP_MS: 400,
    // Enter or "Next" counts from this long after the cue onset
    ANSWER_ARM_MS: 250,
    // the answer windows: the two sample questions, the interim and the final quiz
    PRACTICE_LIMIT_MS: 8000,
    INTERIM_LIMIT_MS: 7000,
    TEST_LIMIT_MS: 8000,
    PRACTICE_FEEDBACK_MS: 1500,
    // one digit of the even/odd task (no answer shortens it)
    DIGIT_MS: 3000,
    // the closing line before the result page
    DONE_MS: 1500,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400
} as const
// the stage in fixed CSS pixels (never derived from the window)
export const RIF_STAGE = {
    MIN_WIDTH_PX: 280,
    MIN_HEIGHT_PX: 200,
    MAX_WIDTH_PX: 560,
    // "Next" stands beside the field from this stage width on, below it on narrower stages
    NEXT_BESIDE_MIN_PX: 340,
    CATEGORY_PX: 20,
    WORD_PX: 32,
    STEM_PX: 32,
    INPUT_PX: 24,
    INPUT_HEIGHT_PX: 48,
    INPUT_MIN_WIDTH_PX: 160,
    PROGRESS_PX: 14
} as const
export const RIF_THRESHOLDS = {
    // in the comparison with at least this many valid questions in Rp- and
    // Nrp- (the practice benefit also in Rp+ and Nrp+)
    MIN_VALID: 5,
    // the small-group line below this many hero values
    SMALL_GROUP_LIMIT: 10,
    // the class mean of Nrp- at or above / at or below these (percent)
    CEILING_PCT: 90,
    FLOOR_PCT: 15,
    // the versions among the comparable persons are uneven when the largest
    // and the smallest count differ by more than max(2, 25 % of the mean)
    IMBALANCE_MIN: 2,
    IMBALANCE_SHARE: 0.25
} as const
export type RetrievalInducedForgettingSettings = Record<string, never>
// <<< b5:44
// >>> b5:45
// Four cards, one rule (wason_selection, v0.19.3), the Wason selection task
// with a letter rule and a drinks rule: everyone solves the same two
// four-card problems in a fixed order without a time limit (the classic vowel
// rule with the cards E, K, 4, 7, then a drinks rule with the same if-then
// form, "Bier ab 18"), then one question on prior knowledge. No settings, no
// server design: the card positions are a seeded permutation per problem on
// the device. Material (German and English, the same roles and numbers,
// pooled): wasonSelectionMaterials.ts; records, scoring and the rehearsal:
// wasonSelectionLogic.ts. taskDuration.ts keeps literal copies of the timing.
export const WASON_TASK_VERSION = "1.0"
export const WASON_MATERIAL_VERSIONS = { de: "wason-de-1", en: "wason-en-1" } as const
export const WASON_TIMING = {
    // the closing line before the records are sent
    DONE_MS: 1200,
    // a page ignores cards and buttons this long after it appears (a double
    // click on the previous page's button never answers on the next one)
    ARM_MS: 300,
    // a saved answer whose page was hidden this long in total is not counted
    // for the class (pageLeft); during problem 1 also the drinks answer
    HIDDEN_LIMIT_MS: 5000
} as const
// the logical roles of the four cards, in the canonical order (p, not-p, q,
// not-q), and the six selection patterns
export const WASON_ROLES = ["P", "NP", "Q", "NQ"] as const
export const WASON_PATTERNS = ["pNotQ", "pQ", "pOnly", "pQNotQ", "all", "other"] as const
// the share's small-group line below this many valid letter answers
export const WASON_SMALL_GROUP_LIMIT = 10
export type WasonSelectionSettings = Record<string, never>
// <<< b5:45
// >>> b5:46
// Psychological refractory period: two tasks in quick succession
// (psychological_refractory_period, v0.19.4), shown to students as "Shape
// and Arrow": in every trial a shape (circle or square) appears in the left
// frame and, 50, 350, 650 or 950 ms later, an arrow (left or right) in the
// right frame; the shape is answered first with D or F (left hand), then the
// arrow with J or K (right hand), on a phone with two thumbs on four fields.
// Within each person: SOA x shape x arrow; 8 practice trials (one optional
// repeat round) and 80 main trials in two blocks of 40, 5 per SOA x shape x
// arrow (so 10 key-compatible and 10 incompatible trials per SOA). No
// settings and no assignment: one seed per run
// (psychologicalRefractoryPeriodLogic.ts). The runner, the scoring, the
// presenter and the duration model share these numbers.
export const PSYCHOLOGICAL_REFRACTORY_PERIOD_TASK_VERSION = "1.0"
// the generator of the plan: a changed rule or draw order is a new version
export const PRP_GENERATOR_VERSION = "prp-gen-1"
// the material: own SVG shapes without language (psychologicalRefractoryPeriodMaterials.ts)
export const PRP_MATERIAL_VERSION = "prp-visual-1"
// the four intervals from the shape's onset to the arrow's (index 0-3), each
// rounded to whole frames of the median measured before the part
export const PRP_SOAS = [50, 350, 650, 950] as const
export const PRP_STRUCTURE = {
    PRACTICE_TRIALS: 8,
    // the practice's fixed SOA order (indices into PRP_SOAS): 950, 650, 350, 50, 650, 50, 950, 350 ms
    PRACTICE_SOA_ORDER: [3, 2, 1, 0, 2, 0, 3, 1],
    // the practice may be repeated once
    PRACTICE_ROUNDS: 2,
    BLOCKS: 2,
    TRIALS_PER_BLOCK: 40,
    MAIN_TRIALS: 80,
    PER_SOA: 20,
    PER_SOA_PER_BLOCK: 10,
    // per SOA x shape x arrow over both blocks
    PER_CELL: 5,
    // at most this many equal SOAs, shapes or arrow directions in a row,
    // the block boundary included
    MAX_SOA_RUN: 3,
    MAX_SHAPE_RUN: 4,
    MAX_ARROW_RUN: 4,
    // the main trials' tokens in five strings of 16 (trials1 ... trials5)
    TOKENS_PER_STRING: 16,
    TRIAL_STRINGS: 5
} as const
export const PRP_TIMING = {
    // empty frames before the fixation (a timer before the frame sequence)
    ITI_MS: 700,
    FIXATION_MS: 500,
    // the arrow stays until the second answer, at most this long
    DEADLINE_AFTER_S2_MS: 3000,
    // main part: only after errors, grouped and one-pointer answers
    MAIN_FEEDBACK_MS: 1000,
    // practice: after every trial
    PRACTICE_FEEDBACK_CORRECT_MS: 600,
    PRACTICE_FEEDBACK_ERROR_MS: 1500,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400,
    THANKS_MS: 1500
} as const
export const PRP_THRESHOLDS = {
    // the response windows of a valid trial (whole ms)
    MIN_RT_MS: 150,
    MAX_RT1_MS: 2500,
    MAX_RT2_MS: 3000,
    // answers less than this far apart are grouped (the task's pragmatic rule)
    GROUPING_IRI_MS: 100,
    // valid trials per SOA for its medians and for the run's three differences
    MIN_VALID_PER_SOA: 8,
    // a run with more than this share of its main-part answers by mouse or
    // pen leaves the class result (touch is no pointer here)
    POINTER_SHARE_MAX: 0.5,
    // every time value of a token is capped here
    TIME_CAP_MS: 9999,
    // a counted run below this frame rate in a part: the methods warning
    LOW_FRAME_RATE_HZ: 50,
    // class means from 2 persons; under this many the small-group line
    SMALL_GROUP_LIMIT: 10,
    // the annotation on the drop from 50 to 350 ms from this many evaluable persons
    DROP_NOTE_FROM: 2,
    // a strict bottleneck lets the arrow's RT fall by at most the SOA step (slope -1)
    STRICT_DROP_MS: 300
} as const
// the trial statuses (the st of a token): valid, wrong shape key, wrong arrow
// key, both wrong, order, grouped, too slow, too early, one pointer for both,
// and the technical causes hidden page, window change, size/zoom/orientation,
// irregular frames
export const PRP_STATUSES = ["v", "1", "2", "b", "o", "g", "s", "a", "e", "h", "w", "z", "u"] as const
// the area the runner needs: the progress line, the 320 x 136 field, the key
// row, the reserved feedback line and the four answer fields (measured in the
// browser check), with 8 px on each side of a narrow screen (the runner takes
// the page's padding back): a 336 x 352 window; a phone in landscape is mostly
// lower and shows the device hint
export const PRP_STAGE = {
    width: 320,
    height: 312,
    chrome: { width: 16, height: 40 }
} as const
export type PsychologicalRefractoryPeriodSettings = Record<string, never>
// <<< b5:46
// >>> b5:47
// Habituation and sensitisation: distraction by a repeated shape
// (habituation_sensitisation, v0.19.5; students see "Which Way Does the
// Arrow Point?"). A small arrow appears for 200 ms in the middle of a fixed
// 320 x 320 CSS px light stage; F (left field) for left, J (right field) for
// right. In a third of the trials a task-irrelevant dark shape appears for
// 100 ms at the edge, ending on the arrow's first frame (SOA 100 ms). Part 1
// (96 trials, 4 sections of 24) always shows the same shape A; part 2 (36
// trials, 6 sixths of 6) adds six times a new shape B at new places; part 3
// (48 trials) shows A again in 8 windows of 6 trials, each after a large dark
// or a small pale square in the middle (ABBA order). The server balances
// which shape repeats (standardShape: the disc at the four corners or the
// cross at the four sides; B is the other one) and the order of the squares
// (eventOrder, nested within standardShape). One seed per run plans the
// practice and all three parts (habituationSensitisationLogic.ts). The
// runner, the scoring, the presenter and the duration model share these
// numbers; no settings.
export const HABITUATION_SENSITISATION_TASK_VERSION = "1.0"
// the generator of the plan: a changed rule or draw order is a new version
export const HS_GENERATOR_VERSION = "hs-gen-1"
// the drawn shapes and squares (both interface languages); it also keys the
// device's material marker (repeatMarker.ts materialMarkerKey)
export const HS_MATERIAL_VERSION = "hs-shapes-1"
// the levels of the two balanced factors (the summary keys carry the same names)
export const HS_STANDARD_SHAPES = ["disc", "cross"] as const
export const HS_EVENT_ORDERS = ["smallFirst", "largeFirst"] as const
export const HS_STRUCTURE = {
    // 4 x left, 4 x right, no shapes, with feedback; a second practice at most once
    PRACTICE_TRIALS: 8,
    PRACTICE_PASS: 6,
    PRACTICE_ROUNDS: 2,
    // part 1: 4 sections of 24, each 8 with shape A and 16 without
    PART1_TRIALS: 96,
    SECTIONS: 4,
    SECTION_TRIALS: 24,
    SECTION_A: 8,
    SECTION_NONE: 16,
    // part 2: 6 sixths of 6, each 1 with the new shape B, 2 with A, 3 without
    PART2_TRIALS: 36,
    SIXTHS: 6,
    SIXTH_TRIALS: 6,
    SIXTH_A: 2,
    SIXTH_B: 1,
    SIXTH_NONE: 3,
    // part 3: 8 units, each a square in the middle, then a window of 6 trials (2 with A, 4 without)
    PART3_TRIALS: 48,
    UNITS: 8,
    WINDOW_TRIALS: 6,
    WINDOW_A: 2,
    WINDOW_NONE: 4,
    MAIN_TRIALS: 180,
    // the four places of each shape
    POSITIONS: 4,
    // the fixation durations, each equally often per section of part 1
    FIXATIONS_MS: [400, 500, 600, 700],
    // at most this many in a row: trials with A (part 1), trials without a shape (part 1), equal directions (every part)
    MAX_A_RUN: 2,
    MAX_NONE_RUN: 5,
    MAX_DIRECTION_RUN: 3
} as const
export const HS_TIMING = {
    // the shape before the arrow (the stimulus onset asynchrony); the cross stays
    PRE_TARGET_MS: 100,
    // the arrow always runs its full time, also after an early answer
    ARROW_MS: 200,
    // the answer window from the arrow's first frame (closesAt is absolute)
    RESPONSE_LIMIT_MS: 1500,
    // empty stage from the later of the answer and the arrow's end
    ITI_MS: 400,
    // practice only: "Correct", "Wrong side", "Too slow", "Too early"
    FEEDBACK_MS: 500,
    // main part, only after a timeout: "No answer recorded"
    TIMEOUT_NOTE_MS: 500,
    // part 3: empty before the square, the square, empty after it
    EVENT_LEAD_MS: 300,
    EVENT_MS: 200,
    EVENT_AFTER_MS: 1000,
    THANKS_MS: 1500,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400
} as const
export const HS_THRESHOLDS = {
    // a valid response time: a correct answer of 150 to 1500 ms (earlier: too early)
    MIN_RT_MS: 150,
    MAX_RT_MS: 1500,
    // per person and part: response times beyond mean +- 2.5 SD are removed
    // (one pass, sample SD), not below 10 valid response times in the part
    OUTLIER_SD: 2.5,
    OUTLIER_MIN_VALID: 10,
    // the least remaining response times per cell after the rule (else the cell is missing, never 0)
    MIN_SECTION_A: 5,
    MIN_SECTION_NONE: 10,
    MIN_P2_A: 8,
    MIN_P2_B: 4,
    MIN_P2_NONE: 12,
    MIN_P3_A: 5,
    MIN_P3_NONE: 10,
    // the quality rule: under 75 % correct with at least 48 trials that were not technically disturbed
    ACCURACY_MIN_PCT: 75,
    ACCURACY_MIN_TRIALS: 48,
    // class means from 2 persons; under this many the small-group line
    SMALL_GROUP_LIMIT: 10
} as const
// CSS pixels (fixed, never derived from the window); colours fixed for the
// light and the dark theme alike
export const HS_GEOMETRY = {
    STAGE_PX: 320,
    CENTRE_PX: 160,
    BACKGROUND: "#EEEEEE",
    BORDER: "#BDBDBD",
    INK: "#1A1A1A",
    // the fixation cross: 16 x 16 with 2-px strokes
    FIXATION_PX: 16,
    FIXATION_STROKE_PX: 2,
    // the arrow: a filled isosceles triangle, 20 px long in its direction and 24 px wide
    ARROW_LENGTH_PX: 20,
    ARROW_BASE_PX: 24,
    // the shapes: a disc of 36 px and a plus of 36 x 36 with 18-px bars
    SHAPE_PX: 36,
    CROSS_BAR_PX: 18,
    // the shapes' centres (stage coordinates): the disc at the four corners,
    // the cross at the four sides, each 127 or 127.3 px from the middle
    DIAGONAL_POSITIONS: [[70, 70], [250, 70], [70, 250], [250, 250]],
    SIDE_POSITIONS: [[160, 33], [287, 160], [160, 287], [33, 160]],
    // part 3: the squares in the middle between two arrows
    LARGE_EVENT_PX: 260,
    LARGE_EVENT_COLOUR: "#1A1A1A",
    SMALL_EVENT_PX: 24,
    SMALL_EVENT_COLOUR: "#BDBDBD",
    // the message box inside the stage: centred at y = 230, 36 px high, at most 280 wide
    MESSAGE_CENTRE_Y_PX: 230,
    MESSAGE_HEIGHT_PX: 36,
    MESSAGE_MAX_WIDTH_PX: 280,
    MESSAGE_BACKGROUND: "#1F1F1F",
    // the status line above the stage and the two answer fields 12 px below it
    STATUS_LINE_PX: 24,
    FIELD_WIDTH_PX: 150,
    FIELD_HEIGHT_PX: 64,
    FIELD_GAP_PX: 20,
    FIELD_TOP_GAP_PX: 12
} as const
// the area the runner needs: the status line (24), the 320 x 320 stage, 12
// px and the 64-px answer fields (+ 4); below 640 px the runner takes back
// the page's padding, so a 336-px window offers the stage with 8 px on each
// side. Portrait only: a landscape phone gets the fit notice.
export const HS_STAGE = {
    width: 320,
    height: 424,
    chrome: { width: 16, height: 40 }
} as const
export type HabituationSensitisationSettings = Record<string, never>
// In the main result: not excluded by the task's quality rule, not a repeat
// in the session, not skipped, not shown on this device before (material
// marker) and not done before by the person's own answer. Shared by the
// headline (distribution.getValue), the presenter and the tests.
export function hsInMain(summary: Record<string, unknown>): boolean {
    return summary.qualityExclude !== true
        && summary.repeat !== true
        && summary.skipped !== true
        && summary.seenOnDevice !== true
        && summary.seenBefore !== "yes"
}
// <<< b5:47
// >>> b6:48
// Decisions about money (risky_lotteries, v0.20.1; instructors see "Risky
// lotteries: risk aversion and the reflection effect"), after Kahneman and
// Tversky (1979): one question on probabilities (the Allais rule: one retry,
// a second wrong answer or a skip ends the run without decisions), then 14
// self-paced choices between a sure amount and a lottery with exactly the
// same expected value (in 50, 75 or 90 of 100 cases, otherwise nothing; six
// pairs as gains, the same six as losses) and two control decisions with a
// clearly better offer, in one seeded mixed order per run; then one
// descriptive question on prior knowledge. The server balances the side of
// the sure card (sureSide, random blocks of two). No settings. Material:
// riskyLotteriesMaterials.ts; the order, records, scoring and the rehearsal:
// riskyLotteriesLogic.ts. taskDuration.ts keeps literal copies of the timing.
export const RISKY_LOTTERIES_TASK_VERSION = "1.0"
export const RL_MATERIAL_VERSIONS = { de: "risky-lotteries-de-1", en: "risky-lotteries-en-1" } as const
// the card of the sure amount: the first (left) or the second (right) card,
// the same on all 14 pages of a person; the summary key carries the level
export const RL_SURE_SIDES = ["left", "right"] as const
export const RL_STRUCTURE = {
    DECISIONS: 14,
    // the main pairs per domain: three probabilities x two amounts
    PAIRS: 6,
    // a domain's share needs at least this many saved main decisions with an offer
    MIN_VALID_PER_DOMAIN: 4,
    // the equally likely cases of every offer
    CASES: 100,
    // the order: at most this many decisions of one domain in a row (the
    // controls count to their domain), a pair and its mirror at least this
    // many positions apart, no control before this position (1-based) and
    // never two controls side by side
    MAX_DOMAIN_RUN: 3,
    MIRROR_DISTANCE: 3,
    FIRST_CONTROL_POSITION: 4
} as const
export const RL_TIMING = {
    // cards and buttons ignore every press this long after a page's first
    // painted frame (a double click on the page before never answers here)
    ARM_MS: 300,
    // the empty page after "Save decision" (only the progress line stays)
    BETWEEN_MS: 400,
    // the closing line before the records are sent
    DONE_MS: 1200,
    // a saved decision faster than this is counted, descriptive only
    FAST_MS: 1500
} as const
// the answers of the final question (the last one: "Skip this question")
export const RL_PRIOR_ANSWERS = ["yes", "no", "unsure", "skipped"] as const
// the headline's small-group line below this many persons
export const RL_SMALL_GROUP_LIMIT = 10
export type RiskyLotteriesSettings = Record<string, never>
// The shares of lottery choices per domain from the summary's counts
// (unrounded, in percent) and the personal difference losses minus gains,
// and who counts for the headline: an evaluable run that the quality rule
// keeps. One source for the headline (distribution.getValue), both series of
// the main figure, the paired panel, the dots, the direction line and the
// class card, so all of them agree exactly, also at rounding boundaries
// (riskyLotteriesLogic.ts re-exports them).
function rlCount(value: unknown): number | null {
    return typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : null
}
function rlShareFromCounts(risky: unknown, valid: unknown): number | null {
    const lottery = rlCount(risky)
    const saved = rlCount(valid)
    return lottery !== null && saved !== null && saved > 0 && lottery <= saved ? 100 * lottery / saved : null
}
export function rlGainShareFromCounts(summary: Record<string, unknown>): number | null {
    return rlShareFromCounts(summary.gainRisky, summary.gainValid)
}
export function rlLossShareFromCounts(summary: Record<string, unknown>): number | null {
    return rlShareFromCounts(summary.lossRisky, summary.lossValid)
}
// 100 * lossRisky / lossValid - 100 * gainRisky / gainValid
export function rlDiffFromCounts(summary: Record<string, unknown>): number | null {
    const gain = rlGainShareFromCounts(summary)
    const loss = rlLossShareFromCounts(summary)
    return gain === null || loss === null ? null : loss - gain
}
export function rlQualifies(summary: Record<string, unknown>): boolean {
    return summary.evaluable === true && summary.qualityExclude !== true
}
// <<< b6:48
// >>> b6:49
// Choosing a room (mouselab_search, v0.20.5; instructors see "Multi-attribute
// decisions with information search (Mouselab)"), after Payne (1976) with our
// own material: one practice decision between two cafés (two covered details),
// then four hypothetical decisions between rooms in a shared flat. The four
// details of every room (rent, travel time, size, light) are covered; a tap or
// a click opens one field, which stays open until the next one opens (at most
// one is open). Two boards with 2 rooms (S1, S2) and two with 5 rooms (L1, L2),
// in the order 2-5-5-2 or 5-2-2-5 (order) and with the rooms as rows or as
// columns (layout); both are counterbalance factors balanced by the server
// (no condition). The headline is the personal difference in the share of
// opened fields, five minus two rooms. No settings. Material and texts:
// mouselabSearchMaterials.ts; the plan, the measures, the tokens, the summary
// and the rehearsal: mouselabSearchLogic.ts. taskDuration.ts keeps literal
// copies of the timing.
export const MOUSELAB_SEARCH_TASK_VERSION = "1.0"
export const MLS_MATERIAL_VERSIONS = { de: "mouselab-de-1", en: "mouselab-en-1" } as const
// the material marker (repeatMarker.ts materialMarkerKey): the device had shown the rooms before
export const MLS_DEVICE_MATERIAL = "rooms-1"
// rows = the rooms as rows (the details as columns), cols = the rooms as columns
export const MLS_LAYOUTS = ["rows", "cols"] as const
// SLLS = decisions 1-4 are S1, L1, L2, S2; LSSL = L1, S1, S2, L2
export const MLS_ORDERS = ["SLLS", "LSSL"] as const
export const MLS_STRUCTURE = {
    DECISIONS: 4,
    DETAILS: 4,
    SMALL_ROOMS: 2,
    LARGE_ROOMS: 5,
    // the fields of the two boards of a size (2 x 2 x 4 and 2 x 5 x 4)
    SMALL_FIELDS: 16,
    LARGE_FIELDS: 40,
    // the openings a token keeps per decision (3 characters each), then "+"
    TOKEN_CAP: 120,
    // the search index of a size needs this many room or detail steps
    SI_MIN_STEPS: 3,
    // a run's input method: at least this share of its openings
    INPUT_SHARE: 0.8
} as const
export const MLS_TIMING = {
    // fields, cards and Save choice ignore every press this long after a
    // board's first painted frame (a double click on the button before never
    // opens a field)
    ARM_MS: 300,
    // a second press on the open field within this time of its opening does
    // nothing (a double click); later it closes the field
    SAME_FIELD_DEBOUNCE_MS: 400,
    // the empty stage after Save choice, before the next decision
    BLANK_MS: 300,
    // the closing line before the records are sent
    DONE_MS: 1200,
    // the button of the screen after the practice answers this long after it appears
    TRANSITION_ARM_MS: 400
} as const
// the fixed CSS px of the boards (never scaled with the window); the
// decision column is 320 px wide; the own result draws L1 smaller
export const MLS_GEOMETRY = {
    CELL_W: 46,
    CELL_H: 44,
    CELL_BORDER: 2,
    CELL_RADIUS: 6,
    GAP: 4,
    PANEL_PAD: 6,
    PANEL_BORDER: 1,
    PANEL_RADIUS: 10,
    // rows: the letter column and the header row with name and unit
    ROWS_LETTER_COL: 24,
    ROWS_HEADER_ROW: 34,
    // cols: the column with name and unit and the header row with the letters
    COLS_LABEL_COL: 56,
    COLS_HEADER_ROW: 22,
    COLUMN_W: 320,
    // the own result's picture of L1
    RESULT_CELL: 40,
    RESULT_GAP: 3,
    RESULT_PAD: 4,
    RESULT_ROWS_LETTER_COL: 20,
    RESULT_ROWS_HEADER_ROW: 30,
    RESULT_COLS_LABEL_COL: 48,
    RESULT_COLS_HEADER_ROW: 20,
    COVERED: "#cfcfcf",
    OPEN: "#ffffff",
    INK: "#1a1a1a",
    CELL_EDGE: "#404040",
    PANEL_FILL: "#f7f7f7",
    PANEL_EDGE: "#d4d4d4"
} as const
// the stage: the 320-px column from the heading to Save choice in the
// tallest layout (rows, 5 rooms: 28 + 8 + 24 + 12 + 288 + 16 + 48 + 12 + 48 =
// 484 px, rounded up to whole 10 px); the window needs 336 x 530 CSS px
export const MLS_STAGE = { width: 320, height: 490, chrome: { width: 16, height: 40 } } as const
// the headline's small-group line below this many persons
export const MLS_SMALL_GROUP_LIMIT = 10
export type MouselabSearchSettings = Record<string, never>
// Who counts for the headline and every class figure: four saved choices,
// each with at least one opened field, not repeated, not ended (headlineValid),
// and not left out by the quality rule.
export function mlsQualifies(summary: Record<string, unknown>): boolean {
    return summary.headlineValid === true && summary.qualityExclude !== true
}
// The shares of opened fields per size, exact (a share of 16 fields moves in
// steps of 6.25 points, of 40 in steps of 2.5; the summary keeps them and
// depthDiff with two decimals, which is exact, and the snap to the step also
// reads a rounded value), and the personal difference five minus two rooms
// from them, equal to depthDiff. One source for
// the headline (distribution.getValue), both series of the main figure and
// the paired panel, so all of them agree exactly, also at rounding
// boundaries (mouselabSearchLogic.ts re-exports them).
function mlsExactShare(value: unknown, fields: number): number | null {
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 100) return null
    return (100 * Math.round((value * fields) / 100)) / fields
}
export function mlsSmallShare(summary: Record<string, unknown>): number | null {
    return mlsExactShare(summary.depthSmall, MLS_STRUCTURE.SMALL_FIELDS)
}
export function mlsLargeShare(summary: Record<string, unknown>): number | null {
    return mlsExactShare(summary.depthLarge, MLS_STRUCTURE.LARGE_FIELDS)
}
// the headline value of a person: depthLarge - depthSmall (exact) of a
// person who counts, else null
export function mlsHeadlineValue(summary: Record<string, unknown>): number | null {
    if (!mlsQualifies(summary) || typeof summary.depthDiff !== "number" || !Number.isFinite(summary.depthDiff)) return null
    const small = mlsSmallShare(summary)
    const large = mlsLargeShare(summary)
    return small === null || large === null ? null : large - small
}
// <<< b6:49
// >>> b6:50
// Oddball task: rare and frequent shapes (oddball, v0.20.3), shown to
// students as "Square or Diamond?": in every trial a filled square or the
// same square turned by 45 degrees (a diamond) appears in the middle of a
// fixed 320 x 300 CSS px light stage and is answered as quickly and
// accurately as possible with F (square) or J (diamond), on a phone or
// tablet with one finger over each of two fields. In each of two parts of
// 84 trials (4 lead-in trials with the frequent shape, then 80 scored trials
// in four segments of 20 with exactly 4 rare shapes each) one shape is rare
// and the other one frequent; part 2 swaps the roles. Which shape is rare in
// part 1 the server balances in random blocks of two (rareFirst). 8 practice
// trials with feedback come first (one optional repeat). No settings:
// version 1.0 is fixed (oddballLogic.ts holds the plan and the scoring). The
// runner, the scoring, the presenter and the duration model share these
// numbers.
export const ODDBALL_TASK_VERSION = "1.0"
// the generator of the plan: a changed rule or draw order is a new version
export const ODD_GENERATOR_VERSION = "oddball-gen-1"
// the material: two shapes drawn in code, without a language
export const ODD_MATERIAL_VERSION = "oddball-shapes-1"
// the two shapes (F / the left field: square, J / the right field: diamond);
// also the levels of the server's factor rareFirst, the shape that is rare
// in part 1 (part 2 makes the other one rare)
export const ODD_SHAPES = ["square", "diamond"] as const
export const ODD_RARE_FIRST_LEVELS = ODD_SHAPES
// the four planned cross durations (ms), in the order of the token's index 0-3
export const ODD_FIXATION_MS = [300, 400, 500, 600] as const
export const ODD_STRUCTURE = {
    PRACTICE_TRIALS: 8,
    // a practice round: each shape 4 times, each cross duration once per shape
    PRACTICE_PER_SHAPE: 4,
    // at most this many equal shapes in a row in a practice round
    PRACTICE_MAX_RUN: 2,
    // one practice round and at most one repeat
    PRACTICE_ROUNDS: 2,
    PARTS: 2,
    TRIALS_PER_PART: 84,
    // trials 1-4 of a part show the frequent shape: recorded, never scored
    LEAD_IN_TRIALS: 4,
    SCORED_PER_PART: 80,
    SEGMENTS_PER_PART: 4,
    SEGMENT_LENGTH: 20,
    RARE_PER_SEGMENT: 4,
    FREQUENT_PER_SEGMENT: 16,
    RARE_PER_PART: 16,
    FREQUENT_PER_PART: 64,
    // never more rare shapes in a row (also across segments)
    MAX_RARE_RUN: 2,
    MAIN_TRIALS: 168,
    // the main trials' tokens in four strings of 42 (trials1a, trials1b, trials2a, trials2b)
    TOKENS_PER_STRING: 42
} as const
export const ODD_TIMING = {
    // the empty stage before the cross (a timer before the frame sequence)
    BLANK_MS: 300,
    // the shape stays until the first answer, at most this long from its frame
    RESPONSE_LIMIT_MS: 1500,
    // main part: only after a wrong key, an early or a missing answer
    MAIN_FEEDBACK_MS: 500,
    // practice: after every trial (the platform's PracticeFeedback times)
    PRACTICE_FEEDBACK_CORRECT_MS: 600,
    PRACTICE_FEEDBACK_ERROR_MS: 1500,
    // a window blur during a trial ends it at once; whether the page was
    // hidden (h) or only another window took the focus (w) is decided this
    // much later (browsers send blur before visibilitychange)
    BLUR_CLASSIFY_MS: 100,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400,
    THANKS_MS: 1500
} as const
export const ODD_THRESHOLDS = {
    // the response window of a valid answer (the RT rounded to whole ms)
    MIN_RT_MS: 150,
    MAX_RT_MS: 1500,
    // per part at least this many valid answers to the rare (of 16) and to
    // the frequent shape (of 64) for the difference
    MIN_VALID_RARE: 10,
    MIN_VALID_FREQUENT: 40,
    // the two cells right after a change of shape (both parts together)
    MIN_VALID_SWITCH: 10,
    // "pointer": more than one answer in POINTER_DIVISOR by mouse, touchpad
    // or pen (10 x (mouse + pen) > all answers)
    POINTER_DIVISOR: 10,
    // "keys" / "touch": at least nine tenths of the answers (10 x n >= 9 x all)
    MAIN_INPUT_TENTHS: 9,
    // the shape's first frame interval over this many median frames: status u
    FRAME_STALL_FACTOR: 1.5,
    // the small-group line below this many evaluable persons
    SMALL_GROUP_LIMIT: 10,
    // the class view's two sentences from this many persons
    NOTE_FROM: 2
} as const
// the fixed stage in CSS px, never scaled with the window; light in both themes
export const ODD_GEOMETRY = {
    STAGE_WIDTH_PX: 320,
    STAGE_HEIGHT_PX: 300,
    BACKGROUND: "#EEEEEE",
    INK: "#111111",
    // the stimulus centre
    CENTRE_X: 160,
    CENTRE_Y: 110,
    // the filled square's edge; the diamond is the same square turned by 45
    // degrees about the centre (equal area and edge length)
    SHAPE_EDGE_PX: 56,
    // the cross: two 12-px strokes, 2 px wide
    FIXATION_SIZE_PX: 12,
    FIXATION_STROKE_PX: 2,
    // the two answer fields at the bottom of the stage: square left, diamond right
    FIELD_LEFT_PX: [10, 170],
    FIELD_TOP_PX: 220,
    FIELD_WIDTH_PX: 140,
    FIELD_HEIGHT_PX: 64,
    // the fields' icons (the square's edge) and their label size
    FIELD_ICON_PX: 20,
    FIELD_LABEL_PX: 16,
    // the feedback pill over the stimulus centre
    FEEDBACK_BACKGROUND: "#1f1f1f",
    FEEDBACK_FONT_PX: 14,
    FEEDBACK_MAX_WIDTH_PX: 280,
    // the status line above the stage (6 px gap)
    STATUS_HEIGHT_PX: 20,
    STATUS_GAP_PX: 6,
    // "End task" at least this far under the answer fields
    END_TASK_GAP_PX: 32
} as const
// the least room: the status line and the 320 x 300 stage with both answer
// fields, with 8 px on each side of a narrow screen (the runner takes the
// page's padding back) and a line above and below: a 336 x 370 window; a
// phone in landscape is mostly too low (no landscape layout in 1.0)
export const ODD_STAGE = {
    width: 320,
    height: 330,
    chrome: { width: 16, height: 40 }
} as const
// assumed when two frame measurements give no plausible median
export const ODD_FALLBACK_FRAME_MS = 1000 / 60
export type OddballSettings = Record<string, never>
// A person in the class result ("evaluable"): a difference (both parts
// complete, at least 10 valid rare and 40 valid frequent answers in each),
// no exclusion by the task's rule (not a repeat, not skipped, not ended
// early) and at most one answer in ten by mouse, touchpad or pen (inputMain
// not "pointer"). Shared by the headline (distribution.getValue), the
// presenter and the tests.
export function oddballQualifies(summary: Record<string, unknown>): boolean {
    return summary.qualityExclude !== true
        && typeof summary.oddballEffect === "number"
        && Number.isFinite(summary.oddballEffect)
        && summary.inputMain !== "pointer"
}
// <<< b6:50
// >>> b6:51
// Response priming with arrows: visible and masked primes (response_priming,
// v0.20.7), shown to students as "Arrows and Patterns": in every trial a
// small double arrow (the prime) flashes in the middle of a fixed 320 x 304
// CSS px light stage for two frames at 60 Hz, then either nothing or for
// 100 ms a pattern of randomly oriented lines (the mask), and above or below
// the middle the large double arrow (the target), whose direction is
// answered as quickly as possible with F (left) or J (right), on a phone with
// two fields. Three conditions, fully within the person (no server factor):
// v without a mask (100 ms empty field between prime and target), k mask
// with target (mask and target together, 100 ms each) and l mask before
// target (100 ms mask, then the target). 12 practice trials with feedback
// (one optional repeat), 168 main trials in two blocks of 84 (per block v 12,
// k 36, l 36, compatibility, target direction and the target's place
// balanced), then 24 identification trials about the small arrow. No
// settings: version 1.0 is fixed (responsePrimingLogic.ts holds the plan and
// the scoring, responsePrimingMaterials.ts the drawings and the 24 masks).
// The runner, the scoring, the presenter, the duration model and the tests
// share these numbers.
export const RESPONSE_PRIMING_TASK_VERSION = "1.0"
// the generator of the plan: a changed rule or draw order is a new version
export const RPR_GENERATOR_VERSION = "rpr-gen-1"
// the generator of the 24 line masks (material seed 51)
export const RPR_MASK_GENERATOR_VERSION = "rpr-mask-gen-1"
// the material: double arrows and 24 line masks drawn in code, no language
export const RPR_MATERIAL_VERSION = "rpr-lines-1"
// the three conditions in the order of every pipe string: without a mask,
// mask with target (mask-target SOA 0 ms), mask before target (100 ms)
export const RPR_CONDITIONS = ["v", "k", "l"] as const
export const RPR_STRUCTURE = {
    CONDITIONS: 3,
    MAIN_TRIALS: 168,
    BLOCKS: 2,
    TRIALS_PER_BLOCK: 84,
    // per cell condition x compatibility over the whole main part
    PER_CELL: { v: 12, k: 36, l: 36 },
    PRACTICE_TRIALS: 12,
    // one practice round and at most one repeat
    PRACTICE_ROUNDS: 2,
    // the practice starts with this many trials without a mask
    PRACTICE_UNMASKED_FIRST: 2,
    ID_TRIALS: 24,
    ID_PER_CONDITION: 8,
    // at most this many equal values in a row in the main part (also across the block boundary)
    MAX_CONDITION_RUN: 3,
    MAX_COMPAT_RUN: 4,
    MAX_DIRECTION_RUN: 4,
    MAX_POSITION_RUN: 4,
    PRACTICE_MAX_CONDITION_RUN: 2,
    ID_MAX_CONDITION_RUN: 3,
    ID_MAX_PRIME_DIRECTION_RUN: 3,
    ID_MAX_POSITION_RUN: 4,
    MASK_COUNT: 24,
    // the main tokens in six strings of 28 (block 1: trials1-3, block 2: trials4-6)
    TRIALS_PER_STRING: 28
} as const
export const RPR_TIMING = {
    // the empty field before every trial (a timer before the frame sequence)
    ITI_MS: 300,
    FIXATION_MS: 400,
    // the prime lasts 1/30 s (33.3 ms: 2 frames at 60 Hz)
    PRIME_PER_SECOND: 30,
    // mask, empty field and target last 1/10 s (100 ms: 6 frames at 60 Hz)
    MASK_PER_SECOND: 10,
    // the standard rates a measured median snaps to (within 2 %)
    NOMINAL_RATES_HZ: [50, 60, 75, 90, 100, 120, 144, 165, 240],
    NOMINAL_TOLERANCE: 0.02,
    // the answer window from the target's first frame
    RESPONSE_LIMIT_MS: 1500,
    FEEDBACK_PRACTICE_CORRECT_MS: 500,
    FEEDBACK_PRACTICE_ERROR_MS: 1000,
    FEEDBACK_MAIN_MS: 800,
    // identification: the empty field between the target's end and the question
    ID_BLANK_MS: 200,
    ID_LIMIT_MS: 4000,
    ID_TIMEOUT_NOTE_MS: 500,
    THANKS_MS: 1500,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400,
    // below 50 measured frames per second a part does not start (refused below 49.5)
    MIN_REFRESH_HZ: 50,
    REFRESH_TOLERANCE_HZ: 0.5,
    // a window blur during a trial ends it at once; whether the page was
    // hidden (h) or another window took the focus (w) is decided this much
    // later (browsers send blur before visibilitychange)
    BLUR_CLASSIFY_MS: 100
} as const
export const RPR_THRESHOLDS = {
    // the answer window of a valid answer (from the target's first frame, whole ms)
    MIN_RT_MS: 150,
    MAX_RT_MS: 1500,
    // the least valid trials per cell (of 12 / 36 / 36) for its median
    MIN_VALID: { v: 6, k: 22, l: 22 },
    // identification: answers per condition (of 8) and over both masked conditions (of 16)
    MIN_ID_PER_CONDITION: 6,
    MIN_ID_MASKED: 12,
    SMALL_GROUP_LIMIT: 10,
    // the interval sentences under the figure from this many evaluable people
    ANNOTATION_MIN_PEOPLE: 10,
    CHANCE_PERCENT: 50,
    // the cautions "mask weak" (masked identification at or above) and
    // "display uncertain" (unmasked identification below), from 2 values
    MASK_WEAK_PERCENT: 75,
    VISIBLE_ID_LOW_PERCENT: 75,
    NOTE_FROM: 2,
    // the irregular-display notice: long intervals in a measurement, or the
    // share of technically invalid trials in the part before
    IRREGULAR_LONG_INTERVALS: 3,
    IRREGULAR_TECHNICAL_SHARE: 0.25
} as const
// the fixed stage in CSS px, never scaled with the window; light in both themes
export const RPR_GEOMETRY = {
    STAGE_WIDTH_PX: 320,
    STAGE_HEIGHT_PX: 304,
    BACKGROUND: "#EEEEEE",
    INK: "#000000",
    RADIUS_PX: 8,
    // the middle C of the stage: prime, cross and mask
    CENTRE_X: 160,
    CENTRE_Y: 92,
    // the cross: two 12-px strokes, 2 px wide
    FIXATION_HALF_PX: 6,
    FIXATION_STROKE_PX: 2,
    // the double chevrons: depth W = half height h; prime 24 x 24, target 48 x 48
    PRIME_HALF_PX: 12,
    PRIME_STROKE_PX: 3,
    TARGET_HALF_PX: 24,
    TARGET_STROKE_PX: 4,
    // the target's centre above (a) or below (b) the middle, 8 px from the mask square
    TARGET_Y: { a: 36, b: 148 },
    // the masks: 20 strokes in the 48 x 48 square around C, from the material seed 51
    MASK_SEED: 51,
    MASK_HALF_PX: 24,
    MASK_STROKES: 20,
    MASK_STROKE_PX: 3,
    MASK_LENGTH_PX: { min: 10, max: 20 },
    // at least this many centre lines cross the prime's 24 x 24 square
    MIN_CROSSINGS: 10,
    // a mask is drawn again this often before the fallback; a stroke this often before its own
    MASK_ATTEMPTS: 60,
    STROKE_ATTEMPTS: 100,
    // the two answer fields at the bottom of the stage: left and right
    FIELD_LEFT_PX: [10, 170],
    FIELD_TOP_PX: 222,
    FIELD_WIDTH_PX: 140,
    FIELD_HEIGHT_PX: 64,
    FIELD_ICON_HALF_PX: 8,
    FIELD_ICON_STROKE_PX: 2.5,
    FIELD_LABEL_PX: 16,
    // the feedback and question line between the stimuli and the fields
    LINE_TOP_PX: 182,
    LINE_HEIGHT_PX: 24,
    LINE_FONT_PX: 16,
    LINE_INK: "#111111",
    // the status line above the stage
    STATUS_HEIGHT_PX: 24,
    STATUS_GAP_PX: 6,
    STATUS_FONT_PX: 14,
    // "End task" at least this far under the answer fields
    END_TASK_GAP_PX: 32
} as const
// the least room: the status line and the 320 x 304 stage with both answer
// fields, with 8 px on each side of a narrow screen and a line above and
// below: a 336 x 374 window; no landscape layout in 1.0
export const RPR_STAGE = {
    width: 320,
    height: 334,
    chrome: { width: 16, height: 40 }
} as const
// assumed when two frame measurements give no plausible median
export const RPR_FALLBACK_FRAME_MS = 1000 / 60
export type ResponsePrimingSettings = Record<string, never>
// A person in the class result ("evaluable"): both effects with a mask (a
// complete main part with at least 22 of 36 valid trials in each of the four
// masked cells) and no exclusion by the task's rule (not a repeat, not
// skipped, not ended before the end of block 2). Shared by the headline
// (distribution.getValue), the presenter and the tests.
export function responsePrimingQualifies(summary: Record<string, unknown>): boolean {
    return summary.qualityExclude !== true
        && typeof summary.effectMaskedShort === "number"
        && Number.isFinite(summary.effectMaskedShort)
        && typeof summary.effectMaskedLong === "number"
        && Number.isFinite(summary.effectMaskedLong)
}
// <<< b6:51
// >>> b6:52
// Prior entry: temporal order vs simultaneity judgments (prior_entry,
// v0.20.6), shown to students as "First or at the Same Time?": on a fixed
// 320 x 300 CSS px light stage two boxes stand left and right of a cross;
// one box is marked (its outline turns 6 px thick for 50 ms), and 100 ms
// after the marking's onset a filled circle and a filled square appear in
// the two boxes, 0 to 133 ms apart in whole frames (nine onset differences,
// symmetric around 0, relative to the shape in the marked box). The marking
// does not predict the order (announced as random). In one part students
// say which shape came first (F circle, J square: the temporal order
// judgment), in the other whether both came at the same time (F same time,
// J in sequence: the simultaneity judgment); the server balances which part
// comes first (blockOrder, random blocks of two). Each part: 4 practice
// trials with feedback (one optional repeat), then 54 main trials without
// feedback (6 per onset difference). No settings: version 1.0 is fixed
// (priorEntryLogic.ts holds the plan, the frame plan and the scoring). The
// runner, the scoring, the presenter and the duration model share these
// numbers.
export const PRIOR_ENTRY_TASK_VERSION = "1.0"
// the generator of the plan: a changed rule or draw order is a new version
export const PEN_GENERATOR_VERSION = "pen-gen-1"
// the material: boxes, a cross, a circle and a square drawn in code, without a language
export const PEN_MATERIAL_VERSION = "prior-entry-visual-1"
// the server's counterbalance factor: which judgment comes first (no condition)
export const PEN_BLOCK_ORDERS = ["tojFirst", "sjFirst"] as const
// the four planned fixation durations (ms), drawn per trial from the seed
export const PEN_FIXATION_MS = [500, 600, 700, 800] as const
export const PEN_STRUCTURE = {
    // the onset differences k = -4 ... +4 (index i = k + 4) in steps of a third of 100 ms
    LEVELS: 9,
    ZERO_INDEX: 4,
    // per part and level: 6 main trials (3 with the marking left, 3 right;
    // 3 with the circle, 3 with the square in the marked box)
    PER_LEVEL: 6,
    PER_LEVEL_SIDE: 3,
    TRIALS_PER_PART: 54,
    PARTS: 2,
    MAIN_TRIALS: 108,
    // the practice of each part: 4 trials, one optional repeat round
    PRACTICE_TRIALS: 4,
    PRACTICE_ROUNDS: 2,
    // the main trials' tokens in three strings of 18 per part
    TOKENS_PER_STRING: 18,
    TRIAL_STRINGS_PER_PART: 3,
    // at most this many equal values in a row within a part
    MAX_SIDE_RUN: 3,
    MAX_SHAPE_RUN: 3,
    MAX_LEVEL_RUN: 2,
    MAX_DIRECTION_RUN: 3
} as const
export const PEN_TIMING = {
    // the boxes without the cross before every trial (a timer before the frames)
    BLANK_MS: 400,
    // the marking (the thick outline), and its onset to the first shape (the cue-target interval)
    CUE_MS: 50,
    CTI_MS: 100,
    // the step between two onset differences (nominal: a third of 100 ms)
    STEP_MS: 100 / 3,
    // answers count from the frame that shows both shapes, this long
    RESPONSE_WINDOW_MS: 2500,
    // practice feedback (correct / wrong or no answer)
    PRACTICE_FEEDBACK_CORRECT_MS: 600,
    PRACTICE_FEEDBACK_ERROR_MS: 1500,
    // a press from the marking's frame to before both shapes: "Too early …"
    EARLY_FEEDBACK_MS: 1000,
    // main part: "No answer recorded"
    MAIN_TIMEOUT_FEEDBACK_MS: 500,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400,
    THANKS_MS: 1500
} as const
export const PEN_THRESHOLDS = {
    // a part gives a value with at least 3 valid answers at every onset
    // difference and at least 40 of 54 valid answers in total
    MIN_VALID_PER_LEVEL: 3,
    MIN_VALID_TOTAL: 40,
    // the order judgment: at least 75 % correct orders at 100 and 133 ms
    MIN_ORDER_CORRECT_PCT: 75,
    // the simultaneity judgment: "same time" at least 25 points more often
    // at the small differences (up to 33 ms) than at 100 and 133 ms
    MIN_SJ_CONTRAST_PTS: 25,
    // a new measurement within a main part more than this far from its first
    // one switches the plan, and the part has no value ("mixedStep")
    FRAME_CHANGE_MAX: 0.1,
    // an interval longer than this many median frames: status u
    FRAME_STALL_FACTOR: 1.5,
    // the methods warnings: a frame rate under 50 Hz, a step more than 10 % off 33.3 ms
    LOW_FRAME_RATE_HZ: 50,
    STEP_DEVIATION_MAX: 0.1,
    // the small-group line below this many evaluable persons
    SMALL_GROUP_LIMIT: 10,
    // the scatter from this many persons with both values (else the anonymous table)
    SCATTER_MIN: 10,
    // the class view's sentence from this many evaluable persons
    NOTE_FROM: 2
} as const
// the fixed stage in CSS px, never scaled with the window; light in both themes
export const PEN_GEOMETRY = {
    STAGE_WIDTH_PX: 320,
    STAGE_HEIGHT_PX: 300,
    BACKGROUND: "#EEEEEE",
    INK: "#000000",
    // the question line (centre at y = 28, 16 px, at most 244 px wide)
    QUESTION_Y: 28,
    QUESTION_PX: 16,
    QUESTION_INK: "#333333",
    QUESTION_MAX_WIDTH_PX: 244,
    // the two boxes: 56 x 56 outside, centres (80, 120) and (240, 120)
    BOX_PX: 56,
    BOX_CENTRES_X: [80, 240],
    CENTRE_Y: 120,
    BOX_STROKE_PX: 2,
    BOX_INK: "#707070",
    // the marking: the outline 6 px and black, inward (the outside size stays)
    CUE_STROKE_PX: 6,
    // the cross: two 12-px strokes (arm 6 px), 2 px wide, at (160, 120)
    CROSS_X: 160,
    FIXATION_SIZE_PX: 12,
    FIXATION_STROKE_PX: 2,
    // the shapes: a filled circle of 28 px and a filled square of 25 px (616 and 625 px²)
    CIRCLE_DIAMETER_PX: 28,
    SQUARE_EDGE_PX: 25,
    // the feedback line: centre at y = 184, 24 px high, one line
    FEEDBACK_Y: 184,
    FEEDBACK_HEIGHT_PX: 24,
    FEEDBACK_PX: 16,
    FEEDBACK_INK: "#111111",
    FEEDBACK_MAX_WIDTH_PX: 300,
    // the two answer fields at the bottom of the stage (F left, J right)
    FIELD_LEFT_PX: [10, 170],
    FIELD_TOP_PX: 220,
    FIELD_WIDTH_PX: 140,
    FIELD_HEIGHT_PX: 64,
    // the shape icon beside the word in the order fields
    FIELD_ICON_PX: 16,
    FIELD_ICON_GAP_PX: 4,
    // the status line above the stage (6 px gap)
    STATUS_HEIGHT_PX: 20,
    STATUS_GAP_PX: 6,
    // "End task" at least this far under the answer fields
    END_TASK_GAP_PX: 32
} as const
// the least room: the status line and the 320 x 300 stage with both answer
// fields, with 8 px on each side of a narrow screen (the runner takes the
// page's padding back) and a line above and below: a 336 x 370 window; a
// phone in landscape is mostly too low (no landscape layout in 1.0)
export const PEN_STAGE = {
    width: 320,
    height: 330,
    chrome: { width: 16, height: 40 }
} as const
// the 60-Hz plan, used when two frame measurements give no plausible median
export const PEN_FALLBACK_FRAME_MS = 1000 / 60
export type PriorEntrySettings = Record<string, never>
// A person in the class headline ("evaluable"): an order value (the order
// part complete with at least 3 valid answers at every onset difference, at
// least 40 of 54 in total, at least 75 % correct orders at 100 and 133 ms
// and no change of the frame rate by more than 10 %) and no exclusion by the
// task's rule (not a repeat, not skipped, not ended early). Shared by the
// headline (distribution.getValue), the presenter and the tests.
export function priorEntryQualifies(summary: Record<string, unknown>): boolean {
    return summary.qualityExclude !== true
        && summary.tojStatus === "ok"
        && typeof summary.peToj === "number"
        && Number.isFinite(summary.peToj)
}
// the simultaneity value's people: the same without the order rule
export function priorEntrySjQualifies(summary: Record<string, unknown>): boolean {
    return summary.qualityExclude !== true
        && summary.sjStatus === "ok"
        && typeof summary.peSj === "number"
        && Number.isFinite(summary.peSj)
}
// <<< b6:52
// >>> b6:53
// Counting Bounces (counting_bounces, v0.20.4; instructors see "Inattentional
// blindness: the unexpected cross"): Classperiment's own adaptation of the
// computer display of Most et al. (2001). Four white and four black L and T
// shapes move on kinked paths inside a fixed 320 x 320 CSS px grey field and
// bounce off its edges; each student silently counts how often the shapes of
// one colour touch the edge (countedColour: white or black, the condition,
// assigned by the server in random blocks of two). Rounds 1 and 2 show only
// the shapes (the correct number follows on the next screen); in round 3 a
// black cross moves horizontally through the middle for 5 s, unannounced;
// then the count, "anything new?" (yes / no) and a choice among four shapes
// of equal area ("noticed" = yes + the cross); round 4 shows the cross again
// without counting (the control with full attention), then what was seen
// there and the question on prior knowledge. The headline compares the share
// "noticed" between the two colours. No settings. Material and texts:
// countingBouncesMaterials.ts; generator, records, scoring and the rehearsal:
// countingBouncesLogic.ts; the moving field: countingBouncesField.tsx.
// taskDuration.ts keeps literal copies of the timing.
export const COUNTING_BOUNCES_TASK_VERSION = "1.0"
export const CB_MATERIAL_VERSION = "cb-shapes-1"
export const CB_GENERATOR_VERSION = "cb-gen-1"
// the colour a student counts; the cross is black for everyone
export const CB_COLOURS = ["white", "black"] as const
export const CB_GEOMETRY = {
    // the field's inner area and the border outside it (324 x 324 in all)
    FIELD_PX: 320,
    BORDER_PX: 2,
    // a shape's box and the width of its bars
    SHAPE_PX: 24,
    BAR_PX: 6,
    // the box's top-left corner moves in [0, 296] x [0, 296]
    RANGE_PX: 296,
    FIELD_COLOUR: "#767676",
    BORDER_COLOUR: "#1A1A1A",
    WHITE: "#FFFFFF",
    BLACK: "#000000",
    // the cross's box at y = 148 (its middle on y = 160), x from -24 to 320
    // (left to right) or back
    CROSS_Y_PX: 148,
    CROSS_FROM_X_PX: -24,
    CROSS_TO_X_PX: 320,
    // the static preview on the instructions page
    PREVIEW_PX: 160,
    PREVIEW_SHAPE_PX: 12,
    // the start screen's two sample boxes
    SAMPLE_WIDTH_PX: 72,
    SAMPLE_HEIGHT_PX: 40,
    // the answer symbols of the shape questions (viewBox 0 0 32 32)
    SYMBOL_PX: 32,
    // the replay's dashed ring around the cross (field units)
    RING_RADIUS: 22,
    RING_STROKE: 2
} as const
export const CB_TIMING = {
    // every round: the shapes stand still, then they move
    STILL_MS: 1000,
    MOTION_MS: 15000,
    // the cross in rounds 3 and 4, in motion time: visible from 5,000 ms
    // up to (not including) 10,000 ms
    CROSS_FROM_MS: 5000,
    CROSS_UNTIL_MS: 10000,
    // new screens with buttons ignore every press this long
    ARM_MS: 300,
    // the closing line before the records are sent
    DONE_MS: 1500
} as const
// generator cb-gen-1 (countingBouncesLogic.ts): rejection sampling with
// seededRandom(seed + ROUND_SEED_STEP * round), the binding draw order and
// the four rules of acceptance
export const CB_GENERATOR = {
    SEGMENT_MIN_MS: 1000,
    SEGMENT_SPAN_MS: 1500,
    SPEED_MIN_PX_S: 50,
    SPEED_SPAN_PX_S: 40,
    ANGLE_MIN_DEG: 25,
    ANGLE_SPAN_DEG: 40,
    // the start centres of all eight shapes at least this far apart
    MIN_START_DISTANCE_PX: 28,
    // the counted shapes touch the edges this often in 15 s
    COUNT_MIN: 16,
    COUNT_MAX: 22,
    // two counted touches at least this far apart, none in the first or last 300 ms
    MIN_GAP_MS: 200,
    EDGE_MS: 300,
    MAX_TRIES: 20000,
    // the plan a round takes when its own seed finds none in MAX_TRIES tries
    FALLBACK_SEED: 53,
    ROUND_SEED_STEP: 1000,
    // the cross's direction and the orders of the two shape questions
    DIRECTION_SEED_OFFSET: 9000,
    ORDER3_SEED_OFFSET: 9001,
    ORDER4_SEED_OFFSET: 9002
} as const
export const CB_THRESHOLDS = {
    // a gap between two frames longer than this, touching the cross's
    // window in round 3, disturbs the round ("stall")
    STALL_MS: 500,
    // a frame interval longer than this many median frames is long (descriptive)
    LONG_FRAME_FACTOR: 1.5,
    // the round-3 count within this share of the correct number
    PLAUSIBLE_SHARE: 0.5
} as const
export const CB_STRUCTURE = {
    ROUNDS: 4,
    // the critical round (counting, the cross) and the control (no counting, the cross)
    CRITICAL_ROUND: 3,
    CONTROL_ROUND: 4,
    // the counted rounds
    COUNTED_ROUNDS: 3,
    // the closing questions: anything new, which shape, round 4, prior knowledge
    QUESTIONS: 4,
    SHAPES: 8,
    ATTENDED: 4,
    // a count has at most two digits (0-99)
    COUNT_DIGITS: 2,
    // the class view: the difference needs this many persons in the
    // comparison per colour (minEvaluable), the task's small-group line
    // below this many per colour
    MIN_PER_COLOUR: 2,
    SMALL_GROUP_LIMIT: 10
} as const
// the least stage: the status line, the 324 x 324 field with its border and
// "End task" (a window of at least 340 x 460 CSS px)
export const CB_STAGE = {
    width: 324,
    height: 420,
    chrome: { width: 16, height: 40 }
} as const
// the example round of the projector's panel "Show round 3"
export const CB_DEMO_SEED = 2001
export type CountingBouncesSettings = Record<string, never>
// A person's headline value: "noticed" in round 3 (100 = "yes" and then the
// cross chosen, 0 = any other answer) of a run in the comparison (inMain),
// else null. One source for the distribution, the presenter's group outcome
// and its cards (countingBouncesLogic.ts re-exports it).
export function cbNoticedInMain(summary: Record<string, unknown>): number | null {
    if (summary.inMain !== true) return null
    return summary.noticed3 === 0 || summary.noticed3 === 100 ? summary.noticed3 : null
}
// <<< b6:53
// >>> b6:54
// Change blindness: the flicker paradigm with and without a blank
// (change_blindness, v0.20.8), shown to students as "What Changes?". Twelve
// flat everyday scenes drawn in code (changeBlindnessArt.ts, material
// cb-scenes-1) alternate with a version in which exactly one object is
// missing: in six scenes with a brief grey field after every picture
// (300 ms picture, 100 ms grey), in six directly (400 ms per version, the
// same rate of change). Students press "Found it" (button or Space) and
// choose the box of the change in a 4 x 3 grid; one try, at most 30 s per
// picture, then the change is shown. 2 practice scenes first (one without,
// one with the grey field). The server balances which half of the scenes
// runs with the grey field (sceneSet, random blocks of two). No settings:
// version 1.0 is fixed (changeBlindnessLogic.ts holds the plan, the steps,
// the tokens and the scoring). The runner, the scoring, the presenter, the
// panel and the duration model share these numbers.
export const CHANGE_BLINDNESS_TASK_VERSION = "1.0"
// the fourteen scenes (no writing, the same in both languages); a change to
// a drawing after publication is a new material version
export const CHB_MATERIAL_VERSION = "cb-scenes-1"
// the generator of the plan: a changed rule or draw order is a new version
// (chb-, not cb-: counting_bounces holds cb-gen-1)
export const CHB_GENERATOR_VERSION = "chb-gen-1"
// the server's counterbalance factor: A = scenes 1-6 (set 1) with the
// blank, 7-12 without; B = the other way round (no condition)
export const CHB_SCENE_SETS = ["A", "B"] as const
export const CHB_TIMING = {
    // the grey field before every picture (the guards arm here)
    PRE_MS: 600,
    // with the blank: picture, grey; without: one version
    IMAGE_MS: 300,
    BLANK_MS: 100,
    DIRECT_MS: 400,
    // the search ends at the first frame at least this long after the first picture
    LIMIT_MS: 30000,
    // steps are planned while their nominal start lies below this (a reserve for slower changes)
    STEP_PLAN_MS: 34000,
    // two blank onsets never closer than this (at most three per second)
    MIN_HALF_CYCLE_MS: 334,
    // the switching tolerance is the measured frame, capped at this
    MAX_TOLERANCE_FRAME_MS: 1000 / 24,
    // the picture partly out of view this long ends the search (cause v)
    OFFSCREEN_GRACE_MS: 400,
    // the screens' buttons, "Next picture" and "Start the pictures": active after this
    ARM_MS: 400,
    // the grid and "Confirm choice": presses count from this long after the grid appeared
    LOCATE_ARM_MS: 300,
    // the closing line before the result
    DONE_MS: 1500,
    // the panel's demonstration stops by itself after this
    DEMO_LIMIT_MS: 60000
} as const
export const CHB_STRUCTURE = {
    MAIN_TRIALS: 12,
    PER_CONDITION: 6,
    PER_CELL: 3,
    PRACTICE_TRIALS: 2,
    // an interrupted practice picture comes again at most this often
    PRACTICE_REPEAT_MAX: 3,
    GRID_COLUMNS: 4,
    GRID_ROWS: 3,
    // at most this many equal conditions / kinds of change in a row
    MAX_RUN_CONDITION: 2,
    MAX_RUN_INTEREST: 2
} as const
export const CHB_THRESHOLDS = {
    // evaluable: at least 4 valid pictures in each condition and at least 4 found without the blank
    MIN_VALID_PER_CONDITION: 4,
    MIN_FOUND_DIRECT: 4,
    // a cell median (3 pictures) needs at least 2 valid ones
    MIN_VALID_PER_CELL: 2,
    // the check value without wrong boxes needs at least 3 such pictures per condition
    MIN_NO_WRONG_PER_CONDITION: 3,
    // people with at least this many wrong boxes with the blank are counted
    WRONG_FLAG: 3,
    SMALL_GROUP_LIMIT: 10,
    // a frame interval above this multiple of the measured frame is a stall
    STALL_FACTOR: 1.5,
    // a run below this frame rate raises the methods warning
    LOW_RATE_HZ: 30
} as const
export const CHB_SCENE = {
    VIEW_WIDTH: 800,
    VIEW_HEIGHT: 600,
    // the 4 x 3 grid of the location answer: fields of 200 x 200 units
    BOX_UNITS: 200,
    GRID_COLUMNS: 4,
    GRID_ROWS: 3,
    // the fixed width ladder in CSS pixels (height = 3/4 of the width)
    LADDER_WIDTHS: [640, 560, 480, 400, 352, 320] as readonly number[],
    // the blank: the grey nearest to the measured mean relative luminance of
    // the 14 scenes (version A, screenshots at 640 px), kept between
    // BLANK_MIN and BLANK_MAX; the starting value was #a3a3a3
    BLANK_COLOUR: "#adadad",
    // the measured mean (cb-scenes-1); every scene's own mean lies within
    // LUMINANCE_TOLERANCE of the blank (CHB_MEASURED_LUMINANCE in the art module)
    MEASURED_MEAN_LUMINANCE: 0.4198,
    BLANK_MIN: "#999999",
    BLANK_MAX: "#c8c8c8",
    LUMINANCE_TOLERANCE: 0.15,
    // the change object: its box centre at most this far from its field's centre
    OBJECT_CENTRE_MAX_OFFSET: 30,
    // ... and its box at least this far inside the field's edges
    FIELD_MARGIN: 16,
    // the change object's box (main scenes): each side and the area
    CHANGE_MIN_SIDE: 50,
    CHANGE_MAX_SIDE: 90,
    CHANGE_MIN_AREA: 3500,
    CHANGE_MAX_AREA: 5500,
    // the practice scenes' change object: each side
    PRACTICE_MIN_SIDE: 90,
    PRACTICE_MAX_SIDE: 120,
    // every object measures at least this much in its larger extent
    MIN_OBJECT_EXTENT: 20,
    MAIN_MIN_OBJECTS: 22,
    MAIN_MAX_OBJECTS: 40,
    PRACTICE_MIN_OBJECTS: 10,
    PRACTICE_MAX_OBJECTS: 16,
    // the area-weighted luminance estimate of the background shapes per scene
    BACKGROUND_MIN_LUMINANCE: 0.25,
    BACKGROUND_MAX_LUMINANCE: 0.65,
    // large light background areas (sky, snow, walls, sand, meadow)
    LARGE_AREA_UNITS: 48000,
    LARGE_AREA_MAX_LUMINANCE: 0.6,
    // central vs marginal: mean centre distance per set and mean box area
    BALANCE_TOLERANCE: 0.15,
    // the dark outline of every object
    OUTLINE: "#1f2937",
    OUTLINE_MIN_WIDTH: 2,
    OUTLINE_MAX_WIDTH: 2.5,
    // the stage: the status row, the message row (two lines of 20 px at 14 px,
    // texts of at most 60 characters), the gaps and the action button; the
    // stage is the picture's height plus STAGE_EXTRA_PX (24 + 40 + 8 + 12 + 52)
    STATUS_ROW_PX: 24,
    MESSAGE_ROW_PX: 40,
    MESSAGE_MAX_CHARS: 60,
    GAP_ABOVE_PICTURE_PX: 8,
    GAP_BELOW_PICTURE_PX: 12,
    ACTION_PX: 52,
    STAGE_EXTRA_PX: 136,
    // the 1-px frame around the picture
    FRAME_COLOUR: "#9ca3af"
} as const
// the smallest stage: a 320 x 240 picture plus 136 px (no landscape layout in 1.0)
export const CHB_STAGE = {
    width: 320,
    height: 376,
    chrome: { width: 32, height: 40 }
} as const
// the headline's people: an evaluable run (not a repeat, not skipped, not
// ended early; at least 4 valid pictures with and without the blank and at
// least 4 found without it), whose with-minus-without difference is set
export function changeBlindnessQualifies(summary: Record<string, unknown>): boolean {
    return summary.qualityExclude !== true
        && typeof summary.blankEffectMs === "number"
        && Number.isFinite(summary.blankEffectMs)
}
// <<< b6:54
// >>> b6:55
// SNARC effect: numbers and space in parity judgments (snarc, v0.20.2),
// shown to students as "Even or Odd?": in every trial one digit (1-9
// without 5) appears in the middle of a fixed 320 x 140 CSS px light field
// and the student answers even or odd as quickly as possible with F (left)
// or J (right), on a phone with the left or the right thumb on two fields.
// Two parts of 80 trials with swapped parity-side assignments (evenLeft /
// evenRight), each after 8 practice trials with feedback (one optional
// repeat); which assignment comes first, the server balances in random
// blocks of two (firstMapping). Every digit is answered 10 times with each
// side. No settings: version 1.0 is fixed (snarcLogic.ts holds the plan and
// the scoring). The runner, the scoring, the presenter and the duration
// model share these numbers.
export const SNARC_TASK_VERSION = "1.0"
// the generator of the plan: a changed rule or draw order is a new version
export const SNARC_GENERATOR_VERSION = "snarc-gen-1"
// the material: the eight digits in the app's IBM Plex Mono, without a language
export const SNARC_MATERIAL_VERSION = "snarc-digits-1"
// small (1-4) and large (6-9) digits each hold two even and two odd ones, so
// size and parity are independent; 5 (the middle) and 0 are not used
export const SNARC_DIGITS = [1, 2, 3, 4, 6, 7, 8, 9] as const
// evenLeft: even -> left (F, left field), odd -> right (J, right field);
// evenRight: the reverse; part 2 always uses the other one
export const SNARC_MAPPINGS = ["evenLeft", "evenRight"] as const
export const SNARC_STRUCTURE = {
    PRACTICE_TRIALS: 8,
    // per assignment one practice round and at most one repeat
    PRACTICE_ROUNDS_PER_PART: 2,
    PARTS: 2,
    TRIALS_PER_PART: 80,
    MAIN_TRIALS: 160,
    // a part: 5 cycles of 16 trials, every digit twice per cycle
    CYCLES_PER_PART: 5,
    CYCLE_LENGTH: 16,
    // trials per cell (digit x side) over both parts
    PER_CELL: 10,
    // at most this many equal correct sides (equal parities) and equal size
    // halves in a row, across the cycles of a part (not across the parts)
    MAX_SIDE_RUN: 4,
    MAX_SIZE_RUN: 4,
    // the practice: at most this many equal sides in a row
    PRACTICE_MAX_SIDE_RUN: 3,
    // the main trials' tokens in four strings of 40 (trials1 ... trials4)
    TOKENS_PER_STRING: 40,
    TRIAL_STRINGS: 4
} as const
export const SNARC_TIMING = {
    // the empty field before the fixation (a timer before the frame sequence)
    BLANK_MS: 300,
    FIXATION_MS: 400,
    // the digit stays until the first answer, at most this long from its frame
    RESPONSE_LIMIT_MS: 1500,
    // main part: only after a wrong, an early or a missing answer
    MAIN_FEEDBACK_MS: 500,
    // practice: after every trial (the platform's PracticeFeedback times)
    PRACTICE_FEEDBACK_CORRECT_MS: 600,
    PRACTICE_FEEDBACK_ERROR_MS: 1500,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400,
    THANKS_MS: 1500
} as const
export const SNARC_THRESHOLDS = {
    // the response window of a valid answer (the RT rounded to whole ms)
    MIN_RT_MS: 200,
    MAX_RT_MS: 1500,
    // a cell (digit x side) has a value with at least this many valid answers (of 10)
    MIN_VALID_PER_CELL: 5,
    // a run with more than this share (whole %) of its main-part answers by
    // mouse or pen leaves the class result (touch is no pointer)
    POINTER_SHARE_MAX_PCT: 50,
    // the digit's first frame interval over this many median frames: status u
    FRAME_STALL_FACTOR: 1.5,
    // the small-group line below this many evaluable persons (the planning
    // simulation's choice, deliberately above the house rule of 10)
    SMALL_GROUP_LIMIT: 20,
    // the direction sentence from this many evaluable persons
    DIRECTION_NOTE_FROM: 2,
    // the sentence on an interval that spans zero from this many
    INTERVAL_NOTE_FROM: 20,
    // the methods block's balanced parity effect from this many persons per start assignment
    BALANCED_MIN_PER_GROUP: 2,
    // the start assignments of the evaluable persons differ by more: the warning
    ORDER_IMBALANCE_MAX: 2,
    // the dot strip's smallest half-range (ms per number step)
    HERO_DOTS_MIN_SPAN: 20
} as const
// the fixed stage in CSS px, never scaled with the window: the status line
// 20, 8, the digit field 320 x 140, 8, the feedback line 24, 8, the answer
// fields 80 = 288 px; light in both themes
export const SNARC_GEOMETRY = {
    STAGE_WIDTH_PX: 320,
    STATUS_HEIGHT_PX: 20,
    GAP_PX: 8,
    FIELD_WIDTH_PX: 320,
    FIELD_HEIGHT_PX: 140,
    FIELD_BACKGROUND: "#EEEEEE",
    FIELD_RADIUS_PX: 8,
    CENTRE_X: 160,
    CENTRE_Y: 70,
    INK: "#111111",
    FIXATION_SIZE_PX: 16,
    FIXATION_STROKE_PX: 2,
    DIGIT_FONT_PX: 64,
    DIGIT_WEIGHT: 600,
    // IBM Plex Mono's cap height (698/1000): the visible digit centred on y = 70
    CAP_HEIGHT_EM: 0.698,
    FEEDBACK_HEIGHT_PX: 24,
    FEEDBACK_FONT_PX: 16,
    ANSWER_HEIGHT_PX: 80,
    ANSWER_WIDTH_PX: 148,
    // the left field at x 0-148, the right one at 172-320 (24 px between)
    ANSWER_LEFT_PX: [0, 172],
    ANSWER_LABEL_PX: 18,
    // "End task" at least this far under the answer fields
    END_TASK_GAP_PX: 32
} as const
// the least room: the 288-px stage with 8 px on each side of a narrow screen
// (the runner takes the page's padding back) and a line above and below it:
// a 336 x 328 window; a phone in landscape is mostly too low
export const SNARC_STAGE = {
    width: 320,
    height: 288,
    chrome: { width: 16, height: 40 }
} as const
// assumed when two frame measurements give no plausible median
export const SNARC_FALLBACK_FRAME_MS = 1000 / 60
// the personal figure on the result page (viewBox 0 0 320 220): the digit d
// at x = LEFT + STEP_X * (d - 1), the value axis symmetric around 0 at ZERO_Y
export const SNARC_PERSONAL_PLOT = {
    WIDTH: 320,
    HEIGHT: 220,
    LEFT: 44,
    RIGHT: 308,
    TOP: 28,
    BOTTOM: 168,
    ZERO_Y: 98,
    STEP_X: 33,
    TICK_Y: 186,
    AXIS_TITLE_Y: 210,
    Y_LABEL_X: 38,
    Y_TITLE_Y: 14,
    MIN_RANGE_MS: 40,
    RANGE_STEP_MS: 20,
    DOT_RADIUS: 4,
    LINE_WIDTH: 1.5
} as const
export type SnarcSettings = Record<string, never>
// A person in the class result: a slope (all 16 cells with at least 5 valid
// answers) and no exclusion by the task's rule (not a repeat, not skipped,
// not ended early, not answered mostly with the mouse or a pen). Shared by
// the headline (distribution.getValue), the presenter and the tests.
export function snarcInMain(summary: Record<string, unknown>): boolean {
    return summary.qualityExclude !== true && typeof summary.snarcSlope === "number" && Number.isFinite(summary.snarcSlope)
}
// <<< b6:55
// Visual foraging: feature and conjunction targets (visual_foraging, v0.31.0),
// shown to students as "Collect the Targets". A teaching version of the
// iPad foraging task of Kristjánsson, Jóhannesson and Thornton (2014, PLOS
// ONE 9(6): e100752): on a black field every target is to be tapped or
// clicked as quickly as possible, a target disappears when pressed, and a
// press on another shape ends the field. Two parts per person: in the
// feature part the two kinds of targets differ from the other shapes by
// colour alone, in the conjunction part by colour and shape together. The
// measure is the order of the presses: the number of runs per field (a run
// = presses on the same kind of target in a row). Differences from the
// original (an owner's decisions): 60 shapes per field instead of 80 (15 of
// each of the four kinds, in the cancellation task's 48 px cells, so a
// phone in portrait shows the field), 4 scored fields per part by default
// instead of 20 (a setting: 4 to 10), at most 2 replacement fields
// per part after a wrong press, and a colour-blind-safe palette instead of
// red, green, blue and yellow. Fields, scoring and strings:
// visualForagingLogic.ts.
export const VISUAL_FORAGING_TASK_VERSION = "1.0"
// the field generator and the geometry: a changed rule is a new version
// (the summary carries both with the seed, and the result views draw the
// fields of a run again from its seed)
export const VF_GENERATOR_VERSION = "vf-gen-1"
export const VF_GEOMETRY_VERSION = "vf-geom-1"
// the two parts, and which comes first (the server's counterbalance factor firstPart)
export const VF_PARTS = ["feature", "conjunction"] as const
export type VfPart = (typeof VF_PARTS)[number]
// which shapes are the targets (the server's counterbalance factor
// targetSet). Feature part: A = blue and yellow disks among cyan and orange
// disks, B the reverse. Conjunction part (blue and yellow only): A = blue
// squares and yellow disks among blue disks and yellow squares, B the reverse
export const VF_TARGET_SETS = ["A", "B"] as const
export type VfTargetSet = (typeof VF_TARGET_SETS)[number]
// CSS pixels (fixed, never derived from the window)
export const VF_GEOMETRY = {
    COLS: 6,
    ROWS: 10,
    // the cell pitch: cell centres at x = 24 + 48c, y = 24 + 48r
    CELL_PX: 48,
    FIELD_WIDTH_PX: 288,
    FIELD_HEIGHT_PX: 480,
    PRACTICE_COLS: 4,
    PRACTICE_ROWS: 5,
    // a shape's centre lies a whole number of pixels from -7 to +7 beside
    // and above or below its cell's centre, so two shapes' centres are at
    // least 34 px apart
    JITTER_PX: 7,
    DISK_RADIUS_PX: 11,
    SQUARE_PX: 20,
    // a press belongs to the nearest shape still on the field whose centre
    // is at most this far away
    HIT_RADIUS_PX: 22,
    BACKGROUND: "#000000",
    // the palette (a simulation of protanopia, deuteranopia and tritanopia
    // after Machado, Oliveira and Fernandes, 2009: the smallest CIEDE2000
    // difference of any two of the four is 30.9; each has at least 4:1
    // contrast against the black field)
    COLOURS: { blue: "#2563EB", yellow: "#FDE047", cyan: "#67E8F9", orange: "#C2410C" }
} as const
export const VF_STRUCTURE = {
    // a scored field: 15 shapes of each of the four kinds
    ITEMS: 60,
    PER_KIND: 15,
    TARGETS: 30,
    // a practice field: 5 of each
    PRACTICE_ITEMS: 20,
    PRACTICE_PER_KIND: 5,
    PRACTICE_TARGETS: 10,
    // the scored fields per part: the setting's range and default
    FIELDS_DEFAULT: 4,
    FIELDS_MIN: 4,
    FIELDS_MAX: 10,
    // a field ended by a wrong press is replaced, at most this often per part
    REPLACEMENTS_MAX: 2,
    // the practice field of a part: after a wrong press it is offered once more
    PRACTICE_ATTEMPTS: 2,
    // a person is in the class result with at least this many complete fields in each part
    MIN_COMPLETE: 2
} as const
export const VF_TIMING = {
    // a practice field ends after this long at the latest, a scored field after this
    PRACTICE_LIMIT_MS: 30000,
    FIELD_LIMIT_MS: 60000,
    // a field ended by a press (the last target or a wrong shape) keeps its
    // empty surface this long, so the click that follows the press never
    // lands on what would take the field's place
    HOLD_MS: 400,
    // a screen with buttons ignores presses this long after it appears
    ARM_MS: 400,
    THANKS_MS: 1500
} as const
export const VF_THRESHOLDS = {
    // under this many persons in the class result: the small-group line
    SMALL_GROUP_LIMIT: 10
} as const
// the area a field needs: the 288 x 480 field with the status line (20 px)
// below it (upright), or the status line beside the field (landscape), in
// the window's height below the sticky app header; the page margin as in
// the cancellation task (CT_STAGE)
export const VF_STAGE = {
    width: 288,
    height: 506,
    landscape: { width: 440, height: 480 },
    chrome: { width: 16, height: 6 }
} as const
// a type, not an interface: it must fit Record<string, unknown> (clampConfigToFields)
export type VisualForagingSettings = {
    // the scored fields per part: 4 (the default) to 10
    fieldsPerCondition: number
}
export const VF_DEFAULT_CONFIG: VisualForagingSettings = { fieldsPerCondition: VF_STRUCTURE.FIELDS_DEFAULT }
export const VF_CONFIG_FIELDS: TaskConfigField[] = [
    { key: "fieldsPerCondition", label: "Fields per Part", min: VF_STRUCTURE.FIELDS_MIN, max: VF_STRUCTURE.FIELDS_MAX, step: 1, description: "The scored fields in each of the two parts (feature and conjunction). Each part also has a practice field, and a field ended by a wrong press is replaced, at most twice per part. 4 fields per part take about 3 minutes, 10 about 6." }
]
// the runner gets the raw stored config, so this validator clamps by itself
export function validateVisualForagingConfig(config: unknown): VisualForagingSettings {
    const c = (config !== null && typeof config === "object" ? config : {}) as Record<string, unknown>
    return { fieldsPerCondition: clampWhole(c.fieldsPerCondition, VF_STRUCTURE.FIELDS_MIN, VF_STRUCTURE.FIELDS_MAX, VF_DEFAULT_CONFIG.fieldsPerCondition) }
}
// A person in the class result: at least two complete fields in each part
// (so both means exist), not a repeat, not skipped. Shared by the headline
// (distribution.getValue), the presenter and the tests.
export function vfInMain(summary: Record<string, unknown>): boolean {
    return summary.skipped !== true && summary.repeat !== true
        && typeof summary.featMeanRuns === "number" && Number.isFinite(summary.featMeanRuns)
        && typeof summary.conjMeanRuns === "number" && Number.isFinite(summary.conjMeanRuns)
        && typeof summary.runsDiff === "number" && Number.isFinite(summary.runsDiff)
}

export function validateSerialPositionConfig(config: unknown): SerialPositionSettings {
    const raw = (config && typeof config === "object" ? config : {}) as Record<string, unknown>
    const lists = Number(raw.lists)
    const recall = Number(raw.recallSeconds)
    return {
        lists: Number.isFinite(lists) ? Math.min(SP_STRUCTURE.LISTS, Math.max(1, Math.round(lists))) : SERIAL_POSITION_DEFAULT_CONFIG.lists,
        // 45 or 60 s only (the specification): other values go to the nearer
        recallSeconds: Number.isFinite(recall) ? (recall < 52.5 ? 45 : 60) : SERIAL_POSITION_DEFAULT_CONFIG.recallSeconds,
        // v0.20.9: 0, 1 or 2; a stored session without the key keeps the standard (none)
        fillerTask: clampWhole(raw.fillerTask, SP_FILLER.NONE, SP_FILLER.HALF, SERIAL_POSITION_DEFAULT_CONFIG.fillerTask)
    }
}

// v0.20.9: the design of a serial position session: the form as two
// counterbalance factors (as before), and with the filler task for half of
// the class a condition factor first (filler or none for the whole run), so
// the forms are balanced within each group
export function serialPositionDesign(config: unknown): TaskAssignmentDesign {
    const counterbalance: AssignmentFactor[] = [
        { key: "listOrder", levels: ["AB", "BA"] },
        { key: "shift", levels: Array.from({ length: SP_STRUCTURE.LIST_LENGTH }, (_, index) => String(index)) }
    ]
    return validateSerialPositionConfig(config).fillerTask === SP_FILLER.HALF
        ? { condition: { key: "fillerGroup", levels: [...SP_FILLER_GROUPS] }, counterbalance }
        : { counterbalance }
}

// DIRECTION POLICY (betterDirection): costs, RTs, slopes, and error counts
// rank ascending ("lower" — less interference / faster / fewer lapses tops the
// board); capacities and sensitivities rank descending ("higher"); for tasks
// whose metric is the STRENGTH of a perceptual/attentional phenomenon rather
// than a performance deficit (cueing, IOR, attentional blink, global
// precedence, negative priming, illusion strength, SRT sequence learning,
// the redundancy gain),
// a LARGER effect is the clearer classroom replication and ranks first.
// These are editorial calls on the public leaderboard — review before pilots;
// flipping one is a one-word change here. Benchmarks (Core tasks): typical
// lab ranges, each with the studies that support it (checked against the
// sources in v0.33.5, 2026-12; a range is this app's rounding of study means,
// no source states it as a range).
const rawTaskDefinitions: Record<string, TaskDefinitionInput> = {
    stroop_short: {
        displayName: "Classic Stroop (2 Color)",
        description: "Color/word interference task",
        defaultConfig: { trialsCount: 24, timeoutMs: 2000, practiceTrials: 4 },
        validateConfig: (config) => ({
            trialsCount: Number(config?.trialsCount) || 24,
            timeoutMs: Number(config?.timeoutMs) || 2000,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
        }),
        configFields: [
            { key: "trialsCount", label: "Total Trials", min: 8, max: 200, step: 4 },
            { key: "timeoutMs", label: "Timeout (ms)", min: 250, max: 5000, step: 50 },
            PRACTICE_CONFIG_FIELD
        ],
        responseButtons: pairButtons("R", "Red", "B", "Blue"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Stroop Effect (ms)",
            betterDirection: "lower",
            // v0.33.5: the band of key-press studies; 100 to 200 ms held for naming aloud
            benchmark: { min: 50, max: 100, source: "Augustinova et al., 2019; Fennell & Ratcliff, 2019; Rouder et al., 2023" },
            getValue: (summary) => typeof summary.stroopEffect === "number" ? summary.stroopEffect : null
        }
    },
    flanker: {
        displayName: "Eriksen Flanker Task",
        description: "Directional congruency task",
        defaultConfig: { trialsCount: 40, timeoutMs: 1500, practiceTrials: 4 },
        validateConfig: (config) => ({
            trialsCount: Number(config?.trialsCount) || 40,
            timeoutMs: Number(config?.timeoutMs) || 1500,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
        }),
        configFields: [
            { key: "trialsCount", label: "Total Trials", min: 8, max: 200, step: 4 },
            { key: "timeoutMs", label: "Timeout (ms)", min: 250, max: 5000, step: 50 },
            PRACTICE_CONFIG_FIELD
        ],
        responseButtons: pairButtons("F", "Left", "J", "Right"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Flanker Effect (ms)",
            betterDirection: "lower",
            // v0.33.5: centred arrows without a cue, in the lab and online
            benchmark: { min: 25, max: 50, source: "Hedge et al., 2018; Anwyl-Irvine et al., 2020; Pronk et al., 2023" },
            getValue: (summary) => typeof summary.flankerEffect === "number" ? summary.flankerEffect : null
        }
    },
    visual_search_2afc: {
        taskVersion: VISUAL_SEARCH_TASK_VERSION,
        requiredSummaryKeys: { [VISUAL_SEARCH_TASK_VERSION]: VISUAL_SEARCH_RT_KEYS },
        displayName: "Visual Search (Feature vs Conjunction)",
        description: "2AFC set-size effect task",
        defaultConfig: { repsPerCell: 6, timeoutMs: 4000, practiceTrials: 6 },
        validateConfig: (config) => ({
            repsPerCell: Number(config?.repsPerCell) || 6,
            timeoutMs: Number(config?.timeoutMs) || 4000,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 6)
        }),
        configFields: [
            { key: "repsPerCell", label: "Reps / Cell", min: 1, max: 20, step: 1 },
            { key: "timeoutMs", label: "Timeout (ms)", min: 500, max: 8000, step: 100 },
            PRACTICE_CONFIG_FIELD
        ],
        responseButtons: pairButtons("F", "Target Left", "J", "Target Right"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Gap Effect (ms/item)",
            betterDirection: "lower",
            // v0.33.5: conjunction minus feature slope on target-present trials
            benchmark: { min: 5, max: 20, source: "Wolfe et al., 1989; Treisman & Sato, 1990; Wolfe, 1998" },
            getValue: (summary) => typeof summary.conjunctionSlope === "number" && typeof summary.featureSlope === "number"
                ? summary.conjunctionSlope - summary.featureSlope
                : null
        }
    },
    simon: {
        displayName: "Simon Task",
        description: "Stimulus-response compatibility",
        // v0.25.0: practice block (a session stored before it has no
        // practiceTrials; its runner then shows none, a clone gets 4)
        defaultConfig: { trialsCount: 40, timeoutMs: 1500, practiceTrials: 4 },
        validateConfig: (config) => ({
            trialsCount: Number(config?.trialsCount) || 40,
            timeoutMs: Number(config?.timeoutMs) || 1500,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
        }),
        configFields: [
            { key: "trialsCount", label: "Total Trials", min: 8, max: 200, step: 4 },
            { key: "timeoutMs", label: "Timeout (ms)", min: 250, max: 5000, step: 50 },
            PRACTICE_CONFIG_FIELD
        ],
        responseButtons: pairButtons("F", "Left / Blue", "J", "Right / Green"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Simon Effect (ms)",
            betterDirection: "lower",
            getValue: (summary) => typeof summary.simonEffect === "number" ? summary.simonEffect : null
        }
    },
    posner_cueing: {
        taskVersion: POSNER_CUEING_TASK_VERSION,
        displayName: "Spatial Attention (Posner Cueing)",
        description: "Spatial cueing: a peripheral flash or a central arrow, a triangle to classify, adjustable SOA",
        defaultConfig: { ...POSNER_DEFAULT_CONFIG },
        validateConfig: validatePosnerCueingConfig,
        configFields: POSNER_CONFIG_FIELDS,
        // 1.2: the central arrow is a variant with its own version, so its
        // results are not pooled, compared or ranked with the flash's (the
        // publish route refuses a variant: variant_not_ranked)
        versionFor: (config) => (posnerCueTypeOf(config) === POSNER_CUE_TYPE.CENTRAL ? POSNER_CENTRAL_VERSION : POSNER_CUEING_TASK_VERSION),
        versions: [POSNER_CUEING_TASK_VERSION, POSNER_CENTRAL_VERSION],
        // 1.2: the arrow's trial count (64) and SOA (500 ms)
        defaultsFor: (config) => {
            const byCue = posnerDefaultsForCueType(posnerCueTypeOf(config))
            return { trialsCount: byCue.trialsCount, soaMs: byCue.soaMs }
        },
        // 1.2: the arrow's result hint names its own reference value
        variantResultHintFor: (config) => posnerCueTypeOf(config) === POSNER_CUE_TYPE.CENTRAL,
        // 1.1: the answer is the triangle's direction, not its box
        responseButtons: pairButtons("F", "Up", "J", "Down"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Cueing Effect (ms)",
            betterDirection: "higher",
            benchmark: { min: 20, max: 50, source: "Chica et al., 2014" },
            // v0.25.0: the band holds for the default SOA and validity only;
            // with a long SOA the cueing effect turns negative (inhibition
            // of return), which is a correct result, not the "opposite
            // direction". Only the benchmark goes: the label stays, so such
            // a session can still be published and ranked.
            // 1.2: the band is the flash's (Chica et al., 2014); the central arrow
            // has none (its reference value, about 30 ms, is a mean, not a
            // range: the variant's result hint names it)
            headlineFor: (config) => {
                const settings = validatePosnerCueingConfig(config)
                return settings.cueType !== POSNER_DEFAULT_CONFIG.cueType || settings.soaMs !== POSNER_DEFAULT_CONFIG.soaMs || settings.validPct !== POSNER_DEFAULT_CONFIG.validPct
                    ? { benchmark: null }
                    : {}
            },
            getValue: (summary) => typeof summary.cueingEffect === "number" ? summary.cueingEffect : null
        }
    },
    popout_search: {
        displayName: "Visual Search (Present/Absent)",
        description: "Feature vs conjunction search with target-absent trials",
        // v0.25.0: practice block (a session stored before it has no
        // practiceTrials; its runner then shows none, a clone gets 4)
        defaultConfig: { repsPerCondition: 2, timeoutMs: 4000, practiceTrials: 4 },
        validateConfig: (config) => ({
            repsPerCondition: Number(config?.repsPerCondition) || 2,
            timeoutMs: Number(config?.timeoutMs) || 4000,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
        }),
        configFields: [
            { key: "repsPerCondition", label: "Reps / Condition", min: 1, max: 20, step: 1 },
            { key: "timeoutMs", label: "Timeout (ms)", min: 500, max: 8000, step: 100 },
            PRACTICE_CONFIG_FIELD
        ],
        responseButtons: pairButtons("F", "Absent", "J", "Present"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Gap Effect (ms/item)",
            betterDirection: "lower",
            getValue: (summary) => typeof summary.slopeHard === "number" && typeof summary.slopePopout === "number"
                ? summary.slopeHard - summary.slopePopout
                : null
        }
    },
    // Student-facing name and description stay neutral: nothing a student sees
    // before the final question may hint at location or frequency
    location_probability: {
        taskVersion: LPL_TASK_VERSION,
        displayName: "Letter Search",
        instructorName: "Location probability learning",
        description: "Find the rotated T among Ls",
        defaultConfig: { ...LPL_DEFAULT_CONFIG },
        validateConfig: validateLplConfig,
        configFields: LPL_CONFIG_FIELDS,
        // F/J report the stem direction, not the side of the target as in
        // visual search, so the rails say so
        responseButtons: pairButtons("F", "Stem Left", "J", "Stem Right"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        holdResultUntilReveal: true,
        distribution: {
            label: "Frequent-Quarter Advantage, Part 1 (ms)",
            betterDirection: "higher",
            getValue: (summary) => typeof summary.effectTrain === "number" ? summary.effectTrain : null
        }
    },
    change_detection: {
        displayName: "Change Detection (Working Memory)",
        description: "Visual working memory capacity",
        // v0.25.0: practice block (a session stored before it has no
        // practiceTrials; its runner then shows none, a clone gets 4)
        defaultConfig: { repsPerSetSize: 5, timeoutMs: 3000, practiceTrials: 4 },
        validateConfig: (config) => ({
            repsPerSetSize: Number(config?.repsPerSetSize) || 5,
            timeoutMs: Number(config?.timeoutMs) || 3000,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
        }),
        configFields: [
            { key: "repsPerSetSize", label: "Reps / Set Size", min: 1, max: 20, step: 1 },
            { key: "timeoutMs", label: "Timeout (ms)", min: 500, max: 8000, step: 100 },
            PRACTICE_CONFIG_FIELD
        ],
        responseButtons: pairButtons("F", "Same", "J", "Different"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Capacity K",
            betterDirection: "higher",
            getValue: (summary) => typeof summary.overallCapacityK === "number" ? summary.overallCapacityK : null
        }
    },
    signal_detection: {
        taskVersion: SIGNAL_DETECTION_TASK_VERSION,
        displayName: "Signal Detection",
        description: "Perceptual sensitivity (d')",
        // v0.25.0: practice block (a session stored before it has no
        // practiceTrials; its runner then shows none, a clone gets 4)
        defaultConfig: { trialsCount: 50, timeoutMs: 2500, signalAmp: 40, practiceTrials: 4 },
        validateConfig: (config) => ({
            trialsCount: Number(config?.trialsCount) || 50,
            timeoutMs: Number(config?.timeoutMs) || 2500,
            signalAmp: Number(config?.signalAmp) || 40,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
        }),
        configFields: [
            { key: "trialsCount", label: "Total Trials", min: 10, max: 240, step: 10 },
            { key: "timeoutMs", label: "Timeout (ms)", min: 250, max: 5000, step: 50 },
            { key: "signalAmp", label: "Signal Strength", min: 8, max: 96, step: 2 },
            PRACTICE_CONFIG_FIELD
        ],
        responseButtons: pairButtons("F", "Noise", "J", "Signal"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Sensitivity d'",
            betterDirection: "higher",
            getValue: (summary) => typeof summary.dPrime === "number" ? summary.dPrime : null
        }
    },
    attentional_blink: {
        displayName: "Attentional Blink",
        description: "Temporal limits of attention",
        // v0.25.0: practice block of 2 whole streams, no feedback (a session
        // stored before it has no practiceTrials; its runner then shows
        // none, a clone gets 2)
        defaultConfig: { trialsPerLag: 10, rsvpRateMs: 100, practiceTrials: 2 },
        validateConfig: (config) => ({
            trialsPerLag: Number(config?.trialsPerLag) || 10,
            rsvpRateMs: Number(config?.rsvpRateMs) || 100,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 2)
        }),
        configFields: [
            { key: "trialsPerLag", label: "Trials / Lag", min: 1, max: 30, step: 1 },
            { key: "rsvpRateMs", label: "RSVP Rate (ms)", min: 50, max: 500, step: 10 },
            PRACTICE_CONFIG_FIELD
        ],
        mobileInputMode: "task_ui",
        mobileTouchHint: "After each RSVP stream, use the on-screen 2-9 keypad in landscape to enter the first and second digits you saw.",
        responseButtons: [
            { key: "2", label: "2" },
            { key: "3", label: "3" },
            { key: "4", label: "4" },
            { key: "5", label: "5" },
            { key: "6", label: "6" },
            { key: "7", label: "7" },
            { key: "8", label: "8" },
            { key: "9", label: "9" }
        ],
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Blink Magnitude (%)",
            betterDirection: "higher",
            getValue: (summary) => typeof summary.blinkMagnitude === "number" ? summary.blinkMagnitude : null
        }
    },
    motion_decision: {
        displayName: "Random Dot Motion (RDK)",
        description: "Perceptual evidence accumulation",
        // v0.25.0: practice block at the easiest coherence (a session stored
        // before it has no practiceTrials; its runner then shows none, a
        // clone gets 4)
        defaultConfig: { trialsPerCoherence: 10, timeoutMs: 4000, practiceTrials: 4 },
        validateConfig: (config) => ({
            trialsPerCoherence: Number(config?.trialsPerCoherence) || 10,
            timeoutMs: Number(config?.timeoutMs) || 4000,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
        }),
        configFields: [
            { key: "trialsPerCoherence", label: "Trials / Coherence", min: 1, max: 30, step: 1 },
            { key: "timeoutMs", label: "Timeout (ms)", min: 500, max: 8000, step: 100 },
            PRACTICE_CONFIG_FIELD
        ],
        responseButtons: pairButtons("F", "Left", "J", "Right"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Sensitivity Slope",
            betterDirection: "higher",
            getValue: (summary) => typeof summary.slopeAcc === "number" ? summary.slopeAcc : null
        }
    },
    navon_global_local: {
        displayName: "Global vs Local (Navon)",
        description: "Hierarchical letter processing",
        // v0.25.0: practice block (a session stored before it has no
        // practiceTrials; its runner then shows none, a clone gets 4)
        defaultConfig: { trialsCount: 48, timeoutMs: 2000, practiceTrials: 4 },
        validateConfig: (config) => ({
            trialsCount: Number(config?.trialsCount) || 48,
            timeoutMs: Number(config?.timeoutMs) || 2000,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
        }),
        configFields: [
            { key: "trialsCount", label: "Total Trials", min: 8, max: 200, step: 4 },
            { key: "timeoutMs", label: "Timeout (ms)", min: 250, max: 5000, step: 50 },
            PRACTICE_CONFIG_FIELD
        ],
        responseButtons: pairButtons("F", "H", "J", "S"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Global Precedence (ms)",
            betterDirection: "higher",
            getValue: (summary) => typeof summary.globalPrecedenceEffect === "number" ? summary.globalPrecedenceEffect : null
        }
    },
    spatial_working_memory: {
        displayName: "Spatial Working Memory (Corsi)",
        description: "Sequential visuospatial capacity",
        // v0.25.0: practice block of two sequences of the shortest length (a
        // session stored before it has no practiceTrials; its runner then
        // shows none, a clone gets 2)
        defaultConfig: { trialsCount: 20, timeoutMs: 8000, practiceTrials: 2 },
        validateConfig: (config) => ({
            trialsCount: Number(config?.trialsCount) || 20,
            timeoutMs: Number(config?.timeoutMs) || 8000,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 2)
        }),
        configFields: [
            { key: "trialsCount", label: "Total Trials", min: 5, max: 50, step: 1 },
            { key: "timeoutMs", label: "Response Timeout (ms)", min: 1000, max: 12000, step: 100 },
            PRACTICE_CONFIG_FIELD
        ],
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Watch the flashing sequence, then tap the squares in the same order. Portrait works best on phones.",
        distribution: {
            label: "Mean Span",
            betterDirection: "higher",
            getValue: (summary) => typeof summary.meanSpanEstimate === "number" ? summary.meanSpanEstimate : null
        }
    },
    mental_rotation_letters: {
        displayName: "Mental Rotation (Letters)",
        description: "2D alphanumeric rotation",
        defaultConfig: { trialsCount: 32, timeoutMs: 3000, practiceTrials: 4 },
        validateConfig: (config) => ({
            trialsCount: Number(config?.trialsCount) || 32,
            timeoutMs: Number(config?.timeoutMs) || 3000,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
        }),
        configFields: [
            { key: "trialsCount", label: "Total Trials", min: 8, max: 200, step: 4 },
            { key: "timeoutMs", label: "Timeout (ms)", min: 500, max: 8000, step: 100 },
            PRACTICE_CONFIG_FIELD
        ],
        responseButtons: pairButtons("F", "Normal", "J", "Mirror"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Rotation Slope (ms/deg)",
            betterDirection: "lower",
            benchmark: { min: 2, max: 5, source: "Cooper & Shepard, 1973; Quan et al., 2017; Ebert et al., 2025" },
            getValue: (summary) => typeof summary.rotationSlopeMsPerDegree === "number" ? summary.rotationSlopeMsPerDegree : null
        }
    },
    inhibition_of_return: {
        taskVersion: IOR_TASK_VERSION,
        displayName: "Inhibition of Return (IOR)",
        description: "Exogenous cueing: non-predictive flash, a triangle to classify, adjustable SOA",
        defaultConfig: { ...IOR_DEFAULT_CONFIG },
        validateConfig: validateInhibitionOfReturnConfig,
        configFields: IOR_CONFIG_FIELDS,
        // 1.1: the answer is the triangle's direction, not its box
        responseButtons: pairButtons("F", "Up", "J", "Down"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "IOR Effect (ms)",
            betterDirection: "higher",
            // v0.25.0: no benchmark today; should one be added, it holds for
            // the default SOA only (the effect's size and sign depend on it).
            // The label stays, so a session with another SOA is still ranked.
            headlineFor: (config) => (validateInhibitionOfReturnConfig(config).soaMs !== IOR_DEFAULT_CONFIG.soaMs ? { benchmark: null } : {}),
            getValue: (summary) => typeof summary.iorEffect === "number" ? summary.iorEffect : null
        }
    },
    task_switching: {
        displayName: "Task Switching",
        description: "Alternating rule costs",
        defaultConfig: { trialsCount: 50, timeoutMs: 2000, practiceTrials: 4 },
        validateConfig: (config) => ({
            trialsCount: Number(config?.trialsCount) || 50,
            timeoutMs: Number(config?.timeoutMs) || 2000,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
        }),
        configFields: [
            { key: "trialsCount", label: "Total Trials", min: 8, max: 240, step: 4 },
            { key: "timeoutMs", label: "Timeout (ms)", min: 250, max: 5000, step: 50 },
            PRACTICE_CONFIG_FIELD
        ],
        responseButtons: pairButtons("F", "Vowel / Odd", "J", "Consonant / Even"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Switch Cost (ms)",
            betterDirection: "lower",
            benchmark: { min: 100, max: 300, source: "Rogers & Monsell, 1995; Monsell, 2003; Friedman et al., 2008" },
            getValue: (summary) => typeof summary.switchCostMs === "number" ? summary.switchCostMs : null
        }
    },
    n_back: {
        taskVersion: N_BACK_TASK_VERSION,
        displayName: "N-Back Task",
        description: "Working memory updating and monitoring",
        defaultConfig: { nLevel: 2, trialsCount: 36, timeoutMs: 1750, practiceTrials: 4 },
        validateConfig: (config) => ({
            nLevel: Math.min(3, Math.max(1, Number(config?.nLevel) || 2)),
            trialsCount: Number(config?.trialsCount) || 36,
            timeoutMs: Number(config?.timeoutMs) || 1750,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
        }),
        configFields: [
            { key: "nLevel", label: "N Level", min: 1, max: 3, step: 1 },
            { key: "trialsCount", label: "Total Trials", min: 12, max: 120, step: 4 },
            { key: "timeoutMs", label: "Timeout (ms)", min: 500, max: 4000, step: 50 },
            PRACTICE_CONFIG_FIELD
        ],
        responseButtons: pairButtons("F", "No Match", "J", "Match"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "d-prime",
            betterDirection: "higher",
            // The band and its source (an owner's decision, v0.33.4). Vogler et
            // al. (2014, Translational Psychiatry 4, e438) report d' = 2.44
            // (SD 0.84) on a 2-back in 2298 healthy young adults. Brought to
            // this task's scale (36 trials, 30 % targets, the log-linear
            // correction), the middle two thirds of such a sample lie at about
            // 1.4 to 3.2; a faultless run gives about 3.7. The source states the
            // mean and SD, not the range: the range is this conversion. The band
            // belongs to the 2-back: a session with another N shows none
            // (headlineFor).
            benchmark: { min: 1.5, max: 3, source: "Vogler et al., 2014" },
            headlineFor: (config) => (Math.min(3, Math.max(1, Number(config?.nLevel) || 2)) !== 2 ? { benchmark: null } : {}),
            getValue: (summary) => typeof summary.dPrime === "number" ? summary.dPrime : null
        }
    },
    mueller_lyer: {
        displayName: "Mueller-Lyer Illusion",
        description: "Perceptual length illusion bias",
        // 1.1 (v0.33.6): the fins are arrowheads. Up to 1.0 each fin was
        // drawn as one wing and a vertical bar between the two wing ends
        // (the polyline's points in the wrong order), so the figure was not
        // the classic one and class values of 1.0 are not comparable.
        // Timing, trial plan and scoring are untouched.
        taskVersion: "1.1",
        defaultConfig: { trialsPerOffset: 4, timeoutMs: 3000, practiceTrials: 2 },
        validateConfig: (config) => ({
            trialsPerOffset: Number(config?.trialsPerOffset) || 4,
            timeoutMs: Number(config?.timeoutMs) || 3000,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 2)
        }),
        configFields: [
            { key: "trialsPerOffset", label: "Trials / Offset", min: 1, max: 12, step: 1 },
            { key: "timeoutMs", label: "Timeout (ms)", min: 1000, max: 6000, step: 100 },
            PRACTICE_CONFIG_FIELD
        ],
        responseButtons: pairButtons("F", "Left Longer", "J", "Right Longer"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Illusion Strength (%)",
            betterDirection: "higher",
            // NO benchmark despite Core status: equalLengthBiasPct is the % of
            // equal-length trials where the wings-out line was chosen (chance =
            // 50%), NOT the classic distortion-magnitude scale the literature
            // reports (~10-25% length bias in adjustment/PSE paradigms). A band
            // for this operationalization needs local calibration first.
            getValue: (summary) => typeof summary.equalLengthBiasPct === "number" ? summary.equalLengthBiasPct : null
        }
    },
    stop_signal: {
        displayName: "Stop Signal Task",
        description: "Reactive response inhibition",
        defaultConfig: { initialStopDelayMs: 250, stopTrialPct: 25, timeoutMs: 1400, trialsCount: 48, practiceTrials: 4 },
        validateConfig: (config) => ({
            initialStopDelayMs: Number(config?.initialStopDelayMs) || 250,
            stopTrialPct: Number(config?.stopTrialPct) || 25,
            timeoutMs: Number(config?.timeoutMs) || 1400,
            trialsCount: Number(config?.trialsCount) || 48,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
        }),
        configFields: [
            { key: "trialsCount", label: "Total Trials", min: 16, max: 160, step: 4 },
            { key: "stopTrialPct", label: "Stop Trials (%)", min: 10, max: 40, step: 1 },
            { key: "initialStopDelayMs", label: "Initial SSD (ms)", min: 50, max: 600, step: 25 },
            { key: "timeoutMs", label: "Go Timeout (ms)", min: 500, max: 3000, step: 50 },
            PRACTICE_CONFIG_FIELD
        ],
        responseButtons: pairButtons("F", "Left", "J", "Right"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Approx. SSRT (ms)",
            betterDirection: "lower",
            // v0.33.5: two browser studies with untrained students and this tracking rule
            benchmark: { min: 200, max: 280, source: "Poulton et al., 2022; Tran et al., 2023" },
            getValue: (summary) => typeof summary.approxSsrt === "number" ? summary.approxSsrt : null
        }
    },
    attentional_network: {
        displayName: "Attentional Network Task",
        description: "Alerting, orienting, and conflict in one task",
        defaultConfig: { timeoutMs: 1700, trialsPerCell: 2, practiceTrials: 4 },
        validateConfig: (config) => ({
            timeoutMs: Number(config?.timeoutMs) || 1700,
            trialsPerCell: Number(config?.trialsPerCell) || 2,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
        }),
        configFields: [
            { key: "trialsPerCell", label: "Trials / Cell", min: 1, max: 8, step: 1 },
            { key: "timeoutMs", label: "Timeout (ms)", min: 500, max: 4000, step: 50 },
            PRACTICE_CONFIG_FIELD
        ],
        responseButtons: pairButtons("F", "Left", "J", "Right"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Conflict Cost (ms)",
            betterDirection: "lower",
            benchmark: { min: 80, max: 130, source: "Fan et al., 2002; Fossella et al., 2002; McConnell & Shore, 2011" },
            getValue: (summary) => typeof summary.conflictCost === "number" ? summary.conflictCost : null
        }
    },
    digit_span: {
        // Two protocols with their own versions: "2.0" two sequences per length
        // (new in Classperiment, experimental), "1.0" one sequence per length
        // as the task always had (digit_span_legacy.tsx). Their results are
        // never pooled. The headline follows the protocol (headlineFor).
        taskVersion: DIGIT_SPAN_TASK_VERSION,
        versionFor: (config) => (validateDigitSpanConfig(config).sequencesPerLength === 2 ? DIGIT_SPAN_TASK_VERSION : DIGIT_SPAN_LEGACY_VERSION),
        versions: [DIGIT_SPAN_TASK_VERSION, DIGIT_SPAN_LEGACY_VERSION],
        status: "experimental",
        experimentalWhen: (config) => validateDigitSpanConfig(config).sequencesPerLength === 2,
        requiredSummaryKeys: { [DIGIT_SPAN_TASK_VERSION]: DIGIT_SPAN_V2_KEYS },
        displayName: "Digit Memory Span",
        description: "Forward and backward immediate memory span",
        defaultConfig: { ...DIGIT_SPAN_DEFAULT_CONFIG },
        validateConfig: validateDigitSpanConfig,
        configFields: DIGIT_SPAN_CONFIG_FIELDS,
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Hold your phone upright and use the on-screen keypad to enter each sequence, then tap Submit.",
        // Block Order 0 with both directions: the server balances which
        // direction comes first (the one-sequence protocol is always forward first)
        assignmentFor: (config) => {
            const settings = validateDigitSpanConfig(config)
            return settings.sequencesPerLength === 2 && settings.directionOrder === 0 && settings.forwardBlock === 1 && settings.backwardBlock === 1
                ? { counterbalance: [{ key: "directionOrder", levels: ["forward_first", "backward_first"] }] }
                : null
        },
        distribution: {
            // two sequences per length: the forward span (the classic digit
            // span); no combined span in this protocol
            label: "Forward Span",
            betterDirection: "higher",
            // v0.33.5: the longest sequence given back correctly, typed, visual
            benchmark: { min: 6, max: 7, source: "Woods et al., 2011; Treviño et al., 2021" },
            headlineFor: (config) => {
                const settings = validateDigitSpanConfig(config)
                // one sequence per length: the combined span it always showed
                if (settings.sequencesPerLength === 1) {
                    return {
                        label: "Combined Span",
                        labelKey: "pages.instructorSession.results.presenter.labels.dsCombinedSpan",
                        // v0.33.5: no band. No study reports the mean of the
                        // longest forward and the longest backward sequence
                        benchmark: null
                    }
                }
                // only the backward direction: its span
                if (settings.forwardBlock === 0) {
                    return { label: "Backward Span", labelKey: "pages.instructorSession.results.presenter.labels.backwardSpan", benchmark: null }
                }
                return {}
            },
            getValue: (summary) => {
                const value = summary.protocol === 2 ? summary.headlineSpan : summary.combinedSpan
                return typeof value === "number" ? value : null
            }
        }
    },
    serial_reaction_time: {
        displayName: "Serial Reaction Time Task",
        description: "Implicit sequence learning",
        defaultConfig: { sequenceRepetitions: 10, timeoutMs: 1400 },
        validateConfig: (config) => ({
            sequenceRepetitions: Number(config?.sequenceRepetitions) || 10,
            timeoutMs: Number(config?.timeoutMs) || 1400
        }),
        configFields: [
            { key: "sequenceRepetitions", label: "Sequence Repetitions", min: 4, max: 14, step: 1 },
            { key: "timeoutMs", label: "Timeout (ms)", min: 500, max: 3000, step: 50 }
        ],
        mobileInputMode: "task_ui",
        mobileTouchHint: "Use the four lane buttons under the stimulus in landscape and tap the lane that lights up.",
        responseButtons: [
            { key: "F", label: "Lane 1" },
            { key: "G", label: "Lane 2" },
            { key: "H", label: "Lane 3" },
            { key: "J", label: "Lane 4" }
        ],
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Disruption Cost (ms)",
            betterDirection: "higher",
            // v0.33.5: two studies with an eight-item sequence and 10 to 13
            // repetitions (random minus sequence about 40 and 73 ms)
            benchmark: { min: 30, max: 100, source: "Krause et al., 2016; Keitel et al., 2018" },
            getValue: (summary) => typeof summary.disruptionCost === "number" ? summary.disruptionCost : null
        }
    },
    mental_rotation_objects: {
        displayName: "Mental Rotation (3D Objects)",
        description: "Shepard & Metzler shapes",
        // v0.25.0: practice block (a session stored before it has no
        // practiceTrials; its runner then shows none, a clone gets 4)
        defaultConfig: { trialsCount: 32, timeoutMs: 7000, practiceTrials: 4 },
        validateConfig: (config) => ({
            trialsCount: Number(config?.trialsCount) || 32,
            timeoutMs: Number(config?.timeoutMs) || 7000,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
        }),
        configFields: [
            { key: "trialsCount", label: "Total Trials", min: 8, max: 200, step: 4 },
            { key: "timeoutMs", label: "Timeout (ms)", min: 500, max: 8000, step: 100 },
            PRACTICE_CONFIG_FIELD
        ],
        responseButtons: pairButtons("F", "Same", "J", "Mirror"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Rotation Slope (ms/deg)",
            betterDirection: "lower",
            getValue: (summary) => typeof summary.rotationSlopeMsPerDegree === "number" ? summary.rotationSlopeMsPerDegree : null
        }
    },
    negative_priming: {
        displayName: "Negative Priming",
        description: "Distractor interference resolution",
        // v0.25.0: practice block, a sequence of its own (a session stored
        // before it has no practiceTrials; its runner then shows none, a
        // clone gets 4)
        defaultConfig: { trialsCount: 50, timeoutMs: 2000, practiceTrials: 4 },
        validateConfig: (config) => ({
            trialsCount: Number(config?.trialsCount) || 50,
            timeoutMs: Number(config?.timeoutMs) || 2000,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
        }),
        configFields: [
            { key: "trialsCount", label: "Total Trials", min: 8, max: 240, step: 4 },
            { key: "timeoutMs", label: "Timeout (ms)", min: 250, max: 5000, step: 50 },
            PRACTICE_CONFIG_FIELD
        ],
        responseButtons: pairButtons("F", "Odd", "J", "Even"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Negative Priming (ms)",
            betterDirection: "higher",
            getValue: (summary) => typeof summary.negativePrimingEffect === "number" ? summary.negativePrimingEffect : null
        }
    },
    left_right: {
        displayName: "Left-Right Task",
        description: "Word meaning versus spatial location",
        // v0.25.0: practice block (a session stored before it has no
        // practiceTrials; its runner then shows none, a clone gets 4)
        defaultConfig: { trialsCount: 40, timeoutMs: 1500, practiceTrials: 4 },
        validateConfig: (config) => ({
            trialsCount: Number(config?.trialsCount) || 40,
            timeoutMs: Number(config?.timeoutMs) || 1500,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
        }),
        configFields: [
            { key: "trialsCount", label: "Total Trials", min: 8, max: 200, step: 4 },
            { key: "timeoutMs", label: "Timeout (ms)", min: 250, max: 5000, step: 50 },
            PRACTICE_CONFIG_FIELD
        ],
        responseButtons: pairButtons("F", "Left", "J", "Right"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Spatial Effect (ms)",
            betterDirection: "lower",
            getValue: (summary) => typeof summary.spatialEffect === "number" ? summary.spatialEffect : null
        }
    },
    donders_response_types: {
        displayName: "Donders Response Types",
        description: "Simple, go/no-go, and choice reaction conditions",
        // v0.25.0: a practice round before each of the three blocks,
        // practiceTrials per block (a session stored before it has no
        // practiceTrials; its runner then shows none, a clone gets 2)
        defaultConfig: { simpleTrials: 10, goNoGoTrials: 16, choiceTrials: 16, timeoutMs: 1400, practiceTrials: 2 },
        validateConfig: (config) => ({
            simpleTrials: Number(config?.simpleTrials) || 10,
            goNoGoTrials: Number(config?.goNoGoTrials) || 16,
            choiceTrials: Number(config?.choiceTrials) || 16,
            timeoutMs: Number(config?.timeoutMs) || 1400,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 2)
        }),
        configFields: [
            { key: "simpleTrials", label: "Simple Trials", min: 4, max: 80, step: 2 },
            { key: "goNoGoTrials", label: "Go/No-Go Trials", min: 8, max: 120, step: 4 },
            { key: "choiceTrials", label: "Choice Trials", min: 8, max: 120, step: 4 },
            { key: "timeoutMs", label: "Timeout (ms)", min: 400, max: 4000, step: 50 },
            // the shared field with its own description: the number is per block
            { ...PRACTICE_CONFIG_FIELD, description: "Unscored warm-up trials shown before each of the three blocks (this many per block)." }
        ],
        responseButtons: pairButtons("F", "Left", "J", "Go / Right"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Choice Cost (ms)",
            betterDirection: "lower",
            getValue: (summary) => typeof summary.choiceCost === "number" ? summary.choiceCost : null
        }
    },
    stimulus_quality: {
        displayName: "Stimulus Quality Task",
        description: "Perceptual degradation and processing speed",
        // v0.25.0: practice block (a session stored before it has no
        // practiceTrials; its runner then shows none, a clone gets 4)
        defaultConfig: { trialsCount: 40, timeoutMs: 1800, practiceTrials: 4 },
        validateConfig: (config) => ({
            trialsCount: Number(config?.trialsCount) || 40,
            timeoutMs: Number(config?.timeoutMs) || 1800,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
        }),
        configFields: [
            { key: "trialsCount", label: "Total Trials", min: 8, max: 200, step: 4 },
            { key: "timeoutMs", label: "Timeout (ms)", min: 400, max: 5000, step: 50 },
            PRACTICE_CONFIG_FIELD
        ],
        responseButtons: pairButtons("F", "2", "J", "5"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Quality Cost (ms)",
            betterDirection: "lower",
            getValue: (summary) => typeof summary.qualityCost === "number" ? summary.qualityCost : null
        }
    },
    posner_letter_match: {
        // 2.0 (v0.12.5): classic name-identity task (Posner & Mitchell, 1967)
        // instead of the cued rule switching of 1.0; nameCost keeps its
        // meaning (Aa minus AA, correct Same answers), the accuracies changed.
        // No benchmark band until the classic numbers are checked.
        taskVersion: "2.0",
        displayName: "Posner Letter Match",
        description: "Letter matching by name: physical vs name identity",
        defaultConfig: { trialsCount: 48, timeoutMs: 2000, practiceTrials: 4 },
        validateConfig: (config) => ({
            trialsCount: Number(config?.trialsCount) || 48,
            timeoutMs: Number(config?.timeoutMs) || 2000,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
        }),
        configFields: [
            { key: "trialsCount", label: "Total Trials", min: 8, max: 200, step: 4 },
            // name matching below ~500 ms is implausible: a shorter limit empties the Aa cell
            { key: "timeoutMs", label: "Timeout (ms)", min: 1000, max: 5000, step: 50 },
            PRACTICE_CONFIG_FIELD
        ],
        responseButtons: pairButtons("F", "Different", "J", "Same"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Name Cost (ms)",
            betterDirection: "lower",
            getValue: (summary) => typeof summary.nameCost === "number" ? summary.nameCost : null
        }
    },
    hearts_and_flowers: {
        displayName: "Hearts and Flowers",
        description: "Congruent, incongruent, and mixed rule blocks",
        // v0.25.0: a practice round before each of the three blocks,
        // practiceTrials per block (a session stored before it has no
        // practiceTrials; its runner then shows none, a clone gets 2)
        defaultConfig: { congruentTrials: 12, incongruentTrials: 12, mixedTrials: 16, timeoutMs: 1800, practiceTrials: 2 },
        validateConfig: (config) => ({
            congruentTrials: Number(config?.congruentTrials) || 12,
            incongruentTrials: Number(config?.incongruentTrials) || 12,
            mixedTrials: Number(config?.mixedTrials) || 16,
            timeoutMs: Number(config?.timeoutMs) || 1800,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 2)
        }),
        configFields: [
            { key: "congruentTrials", label: "Heart Trials", min: 4, max: 80, step: 2 },
            { key: "incongruentTrials", label: "Flower Trials", min: 4, max: 80, step: 2 },
            { key: "mixedTrials", label: "Mixed Trials", min: 4, max: 120, step: 2 },
            { key: "timeoutMs", label: "Timeout (ms)", min: 400, max: 5000, step: 50 },
            // the shared field with its own description: the number is per block
            { ...PRACTICE_CONFIG_FIELD, description: "Unscored warm-up trials shown before each of the three blocks (this many per block)." }
        ],
        responseButtons: pairButtons("F", "Left", "J", "Right"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Mixed Cost (ms)",
            betterDirection: "lower",
            getValue: (summary) => typeof summary.mixedCost === "number" ? summary.mixedCost : null
        }
    },
    psychomotor_vigilance: {
        displayName: "Psychomotor Vigilance Task",
        description: "Sustained readiness with unpredictable foreperiods",
        // v0.25.0: practice block, 2 trials by default, without feedback (no
        // answer is wrong here); a session stored before it has no
        // practiceTrials and its runner then shows none, a clone gets 2
        defaultConfig: { trialsCount: 55, minForeperiodMs: 1000, maxForeperiodMs: 4000, timeoutMs: 2000, practiceTrials: 2 },
        validateConfig: (config) => ({
            trialsCount: Number(config?.trialsCount) || 55,
            minForeperiodMs: Number(config?.minForeperiodMs) || 1000,
            maxForeperiodMs: Number(config?.maxForeperiodMs) || 4000,
            timeoutMs: Number(config?.timeoutMs) || 2000,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 2)
        }),
        configFields: [
            { key: "trialsCount", label: "Total Trials", min: 4, max: 120, step: 1 },
            { key: "minForeperiodMs", label: "Min Delay (ms)", min: 500, max: 4000, step: 100 },
            { key: "maxForeperiodMs", label: "Max Delay (ms)", min: 800, max: 6000, step: 100 },
            { key: "timeoutMs", label: "Response Timeout (ms)", min: 300, max: 4000, step: 50 },
            PRACTICE_CONFIG_FIELD
        ],
        mobileInputMode: "shared_pad",
        mobileTouchHint: "Hold your phone in landscape and tap either side rail the moment the stimulus appears.",
        responseButtons: [{ key: "J", label: "Respond" }],
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "Lapses (RT ≥ 500 ms)",
            betterDirection: "lower",
            getValue: (summary) => typeof summary.lapseCount === "number" ? summary.lapseCount : null
        }
    },
    // Named for students without the effect (like Letter Search): the
    // colleague who asked for it has her students work out the design
    // themselves. The instructor texts name the redundant target effect.
    redundant_target: {
        taskVersion: RTE_TASK_VERSION,
        displayName: "Dot Reaction Task",
        description: "Simple reactions to one or two dots",
        defaultConfig: { ...RTE_DEFAULT_CONFIG },
        validateConfig: validateRedundantTargetConfig,
        configFields: RTE_CONFIG_FIELDS,
        mobileInputMode: "shared_pad",
        mobileTouchHint: "Hold your phone in landscape and tap the same side rail with the thumb of your dominant hand whenever a dot appears.",
        responseButtons: [{ key: "J", label: "Respond" }],
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        // No benchmark band yet: the classic numbers are to be confirmed
        // with the right citation (see the task library entry).
        distribution: {
            label: "Redundancy Gain (ms)",
            betterDirection: "higher",
            getValue: (summary) => typeof summary.redundancyGain === "number" ? summary.redundancyGain : null
        }
    },
    delay_discounting: {
        taskVersion: DELAY_DISCOUNTING_TASK_VERSION,
        status: "experimental",
        displayName: "Delay Discounting",
        description: "Money now or later: five adaptive choices",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap the option you prefer, then confirm. Portrait is fine.",
        // the explanation and the class picture are the point: in a session
        // the own result waits for the instructor's reveal
        holdResultUntilReveal: true,
        // the side of the immediate amount, balanced across the class
        assignmentFor: () => ({ counterbalance: [{ key: "immediateSide", levels: ["left", "right"] }] }),
        // Editorial: longer equivalence delays (less discounting) rank first.
        // The outcome is a preference, not a performance; the public board
        // shows it as a span of time (valueFormat).
        distribution: {
            label: "Equivalence delay",
            betterDirection: "higher",
            valueFormat: "delayStage",
            measure: "preference",
            getValue: (summary) => typeof summary.ed50Stage === "number" ? summary.ed50Stage : null
        }
    },
    contingency_learning: {
        taskVersion: CONTINGENCY_LEARNING_TASK_VERSION,
        status: "experimental",
        // the name must not give the regularity away: students see it before the run
        displayName: "Quick Colour Naming",
        instructorName: "Colour-word contingency learning",
        description: "Match the font colour to the right key or button as fast as you can",
        defaultConfig: { ...CL_DEFAULT_CONFIG },
        validateConfig: validateContingencyLearningConfig,
        configFields: CL_CONFIG_FIELDS,
        mobileInputMode: "task_ui",
        // portrait fits (four buttons in a row from 320 px), and a rotation
        // gate would unmount the runner and restart the run mid-test
        landscapeRequired: false,
        mobileTouchHint: "Tap the colour button that matches the font colour.",
        // the hidden regularity is the point: in a session the own result
        // waits for the instructor's reveal
        holdResultUntilReveal: true,
        // the word-colour pairing, balanced across the class (CL_PAIRING_BASES)
        assignmentFor: () => ({ counterbalance: [{ key: "pairingBase", levels: CL_PAIRING_BASES }, { key: "pairingRotation", levels: CL_PAIRING_ROTATIONS }] }),
        // Editorial: a larger contingency effect is the clearer replication
        // of the learning effect and ranks first.
        distribution: {
            label: "Contingency effect",
            betterDirection: "higher",
            getValue: (summary) => typeof summary.contingencyEffect === "number" ? summary.contingencyEffect : null
        }
    },
    serial_position: {
        taskVersion: SERIAL_POSITION_TASK_VERSION,
        // the name must not give the effect away: students see it before the run
        displayName: "Remembering Words",
        instructorName: "Serial position: free recall",
        description: "Word lists shown one word at a time, recalled in any order",
        defaultConfig: SERIAL_POSITION_DEFAULT_CONFIG,
        validateConfig: validateSerialPositionConfig,
        configFields: SERIAL_POSITION_CONFIG_FIELDS,
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Type each word you remember and tap Add. Portrait is fine.",
        // the curve is the point: in a session the own result waits for the reveal
        holdResultUntilReveal: true,
        // the form, balanced across the class as two factors: which list
        // comes first (every two students) and the cyclic shift (every 15),
        // so a class of 20 is not 15 to 5 on the list order. v0.20.9: with
        // the filler task for half of the class a condition factor
        // (fillerGroup) comes first; such a session compares two groups and
        // is never published (the route's design_not_ranked), so the task
        // keeps no notRanked flag (F2-C: the standard session stays listed)
        assignmentFor: (config) => serialPositionDesign(config),
        // v0.20.9: any filler setting runs the variant version, so a class
        // that counted backwards before every recall is never ranked or
        // compared with standard classes (the route's variant_not_ranked)
        versionFor: (config) => (validateSerialPositionConfig(config).fillerTask === SP_FILLER.NONE ? SERIAL_POSITION_TASK_VERSION : SERIAL_POSITION_FILLER_VERSION),
        versions: [SERIAL_POSITION_TASK_VERSION, SERIAL_POSITION_FILLER_VERSION],
        // Editorial: more words recalled rank first.
        distribution: {
            label: "Words recalled (%)",
            betterDirection: "higher",
            getValue: (summary) => typeof summary.recallPct === "number" ? summary.recallPct : null,
            // v0.20.9: with the filler for half of the class the headline
            // pools both groups, and says so
            headlineFor: (config) => (validateSerialPositionConfig(config).fillerTask === SP_FILLER.HALF
                ? { label: "Words recalled (%), both groups", labelKey: "pages.instructorSession.results.presenter.labels.spRecallBothGroups" }
                : {})
        }
    },
    semantic_priming: {
        taskVersion: SEMANTIC_PRIMING_TASK_VERSION,
        status: "experimental",
        // the name must not give the priming away: students see it before the run
        displayName: "Word or Nonword?",
        instructorName: "Semantic priming: lexical decision",
        description: "Decide quickly whether the second of two strings is a real word in the task language",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        responseButtons: pairButtons("F", "Word", "J", "Nonword"),
        mobileInputMode: "shared_pad",
        landscapeRequired: true,
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        mobileTouchHint: "Hold your phone in landscape: the left button means Word, the right button Nonword.",
        // the priming is the point: in a session the own result waits for the reveal
        holdResultUntilReveal: true,
        // the material version, balanced across the class
        assignmentFor: () => ({ counterbalance: [{ key: "version", levels: ["1", "2"] }] }),
        // Editorial: a larger priming effect is the clearer replication and ranks first.
        distribution: {
            label: "Priming effect",
            betterDirection: "higher",
            getValue: (summary) => typeof summary.primingEffect === "number" ? summary.primingEffect : null
        }
    },
    framing: {
        taskVersion: FRAMING_TASK_VERSION,
        status: "experimental",
        // the name must not give the wording away: students see it before the run
        displayName: "A decision about two programmes",
        instructorName: "Risky-choice framing",
        description: "One decision between two relief programmes for a hypothetical situation",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap the programme you prefer, then confirm. Portrait is fine.",
        // the comparison of the wordings is the point: in a session the own
        // result waits for the instructor's reveal
        holdResultUntilReveal: true,
        // between-subjects: every student gets one wording, assigned by the
        // server in random blocks of two; the order of the programmes is
        // balanced within each wording
        assignmentFor: () => ({
            condition: { key: "frame", levels: ["gain", "loss"] },
            counterbalance: [{ key: "optionOrder", levels: ["SR", "RS"] }]
        }),
        // The headline of one student is whether the risky programme was
        // chosen; the class compares its two groups (not ranked: a session
        // with a condition is never published).
        distribution: {
            label: "Risky option chosen (%)",
            betterDirection: "higher",
            getValue: (summary) => typeof summary.riskyPct === "number" ? summary.riskyPct : null
        }
    },
    anchoring: {
        taskVersion: ANCHORING_TASK_VERSION,
        status: "experimental",
        // the name must not give the anchors away: students see it before the run
        displayName: "Four estimation questions",
        instructorName: "Anchoring",
        description: "Four knowledge questions, each answered as a whole-number estimate",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap an answer, then type your estimate with the keyboard. Portrait is fine.",
        // the anchors and the comparison of the groups are the point: in a
        // session the own result waits for the instructor's reveal
        holdResultUntilReveal: true,
        // between-subjects: every student gets low or high anchors, assigned
        // by the server in random blocks of two; the four item orders are
        // balanced within each anchor group
        assignmentFor: () => ({
            condition: { key: "anchorGroup", levels: ["low", "high"] },
            counterbalance: [{ key: "itemOrder", levels: ["ABDC", "BCAD", "CDBA", "DACB"] }]
        }),
        // The headline of one student is how many of the four estimates are
        // valid; the class compares its two groups per item (not ranked: a
        // session with a condition is never published).
        distribution: {
            label: "Valid estimates (of 4)",
            betterDirection: "higher",
            getValue: (summary) => typeof summary.validCount === "number" ? summary.validCount : null
        }
    },
    representativeness: {
        taskVersion: REPRESENTATIVENESS_TASK_VERSION,
        status: "experimental",
        // the name must not give the heuristics away: students see it before the run
        displayName: "Four short judgement questions",
        instructorName: "Representativeness: conjunction and base rates",
        description: "Four invented short cases: two comparisons of statements, two probabilities in percent",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap a statement or type a percentage with the keyboard. Portrait is fine.",
        // the resolution of both parts is the point: in a session the own
        // result waits for the instructor's reveal
        holdResultUntilReveal: true,
        // between-subjects: every student gets the shares 30 or 70 of 100 in
        // both base-rate cases, assigned by the server in random blocks of
        // two; the order of the cases within the two parts and the order of
        // the two statements of each conjunction case are balanced within
        // each group
        assignmentFor: () => ({
            condition: { key: "baseRateGroup", levels: ["low", "high"] },
            counterbalance: [
                { key: "itemOrder", levels: ["K1K2B1B2", "K1K2B2B1", "K2K1B1B2", "K2K1B2B1"] },
                { key: "k1Order", levels: ["EK", "KE"] },
                { key: "k2Order", levels: ["EK", "KE"] }
            ]
        }),
        // The headline of one student is how many of the four cases have a
        // valid answer; the class looks at the two parts (not ranked: a
        // session with a condition is never published).
        distribution: {
            label: "Valid answers (of 4)",
            betterDirection: "higher",
            getValue: (summary) => typeof summary.validCount === "number" ? summary.validCount : null
        }
    },
    affective_priming: {
        taskVersion: AFFECTIVE_PRIMING_TASK_VERSION,
        status: "experimental",
        // the name must not give the priming away: students see it before the run
        displayName: "Classifying words",
        instructorName: "Affective / evaluative priming",
        description: "Classify the second of two words as positive or negative, quickly and accurately",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the catalog's buttons (positive on the left); the rails follow the
        // student's key mapping through responseButtonsFor
        responseButtons: pairButtons("F", "Positive", "J", "Negative"),
        responseLabels: { positive: "Positive", negative: "Negative" },
        responseButtonsFor: (assignment) => {
            const positive = { label: "Positive", labelKey: responseLabelKey("affective_priming", "positive") }
            const negative = { label: "Negative", labelKey: responseLabelKey("affective_priming", "negative") }
            return assignment?.keyMapping === "positiveRight"
                ? [{ key: "F", ...negative }, { key: "J", ...positive }]
                : [{ key: "F", ...positive }, { key: "J", ...negative }]
        },
        mobileInputMode: "shared_pad",
        landscapeRequired: true,
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        mobileTouchHint: "Hold your phone in landscape: the two side buttons show the two categories.",
        // the priming is the point: in a session the own result waits for the reveal
        holdResultUntilReveal: true,
        // the specification: the reveal closes the data collection; runs
        // finished afterwards are counted apart, not evaluated
        closesAtReveal: true,
        // the key mapping, balanced across the class (blocks of two)
        assignmentFor: () => ({ counterbalance: [{ key: "keyMapping", levels: AFP_KEY_MAPPINGS }] }),
        // Editorial: a larger difference (mismatching minus matching) is the
        // clearer replication and ranks first.
        distribution: {
            label: "Evaluative priming effect",
            betterDirection: "higher",
            getValue: (summary) => typeof summary.primingEffect === "number" ? summary.primingEffect : null
        }
    },
    font_size_jol: {
        taskVersion: FONT_SIZE_JOL_TASK_VERSION,
        // 45 s of recall is a marked variant with its own version: its
        // results are never pooled with the 60-s standard (sessions,
        // rankings, compare page)
        versionFor: (config) => (validateFontSizeJolConfig(config).recallSeconds === 45 ? FONT_SIZE_JOL_SHORT_RECALL_VERSION : FONT_SIZE_JOL_TASK_VERSION),
        versions: [FONT_SIZE_JOL_TASK_VERSION, FONT_SIZE_JOL_SHORT_RECALL_VERSION],
        status: "experimental",
        // the name must not give the print sizes away: students see it before the run
        displayName: "Learning and rating words",
        instructorName: "Metamemory illusion: font size and judgments of learning",
        description: "24 words one at a time: after each, rate how likely you are to remember it, then type the words you remember",
        defaultConfig: FONT_SIZE_JOL_DEFAULT_CONFIG,
        validateConfig: validateFontSizeJolConfig,
        configFields: FONT_SIZE_JOL_CONFIG_FIELDS,
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap a value after each word, then type the words you remember. Portrait is fine. The task keeps your screen on where the browser allows; if your phone locks the screen anyway, the run counts as interrupted.",
        // the comparison of the print sizes is the point: in a session the
        // own result and the word key wait for the reveal
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // the stimulus area of the specification (280 x 180 CSS px); the
        // runner also measures every word at both sizes before the start
        minStage: { width: FSJ_STAGE.MIN_WIDTH_PX, height: FSJ_STAGE.MIN_HEIGHT_PX },
        // the form as one balanced factor (the specification's shuffled
        // blocks of 48 forms): after every 48 students each form has been
        // handed out once, so each word has stood in every position and
        // size equally often; the summary carries the same key ("form") and
        // derives the size sequence and the shift from it
        assignmentFor: () => ({
            counterbalance: [
                { key: "form", levels: FSJ_FORMS }
            ]
        }),
        // Editorial: the headline is the difference of the judgements, large
        // minus small; a larger value is the clearer illusion and ranks first.
        // The recall difference stands next to it on the dashboard.
        distribution: {
            label: "Rating difference, large minus small (pts)",
            betterDirection: "higher",
            getValue: (summary) => typeof summary.jolDiff === "number" ? summary.jolDiff : null
        }
    },
    color_report: {
        taskVersion: COLOR_REPORT_TASK_VERSION,
        status: "experimental",
        // the student name of the specification; the loads are not named
        displayName: "Colours in Memory",
        instructorName: "Continuous colour report: two or six colours",
        // v0.33.0 (an owner's decision): the name follows the setting
        instructorNameFor: (config) => (validateColorReportConfig(config).largerLoad === 4
            ? { name: "Continuous colour report: two or four colours", nameKey: "pages.instructorSession.results.presenter.labels.ccrName4" }
            : null),
        // and so do the result hint and the teaching note (the library's variantResultHint and variantTeachingNote)
        variantResultHintFor: (config) => validateColorReportConfig(config).largerLoad === 4,
        description: "Remember two or six coloured squares, then pick the colour of a marked position on a colour wheel",
        defaultConfig: { ...COLOR_REPORT_DEFAULT_CONFIG },
        validateConfig: validateColorReportConfig,
        configFields: COLOR_REPORT_CONFIG_FIELDS,
        // v0.33.0: four colours as the larger load is the variant version
        versionFor: (config) => (validateColorReportConfig(config).largerLoad === 4 ? COLOR_REPORT_LOAD4_VERSION : COLOR_REPORT_TASK_VERSION),
        versions: [COLOR_REPORT_TASK_VERSION, COLOR_REPORT_LOAD4_VERSION],
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap or drag on the colour wheel, then tap Confirm colour. Portrait is fine; keep the device still while the colours are shown.",
        // the comparison of the loads is the point: in a session the own
        // result waits for the reveal (on /try it shows at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // the 320 x 320 field and the confirm row, or the landscape layout
        minStage: { width: CCR_STAGE.width, height: CCR_STAGE.height, landscape: { ...CCR_STAGE.landscape }, chrome: { ...CCR_STAGE.chrome } },
        // Editorial: a larger load effect (6 minus 2 colours) is the clearer
        // classroom replication and ranks first.
        distribution: {
            label: "Additional deviation with 6 colours (°)",
            betterDirection: "higher",
            getValue: (summary) => typeof summary.loadEffect === "number" ? summary.loadEffect : null,
            // v0.33.0: the headline names the session's larger load
            headlineFor: (config) => (validateColorReportConfig(config).largerLoad === 4
                ? { label: "Additional deviation with 4 colours (°)", labelKey: "pages.instructorSession.results.presenter.labels.ccrHeadline4" }
                : {})
        }
    },
    iat_flowers_insects: {
        taskVersion: IAT_TASK_VERSION,
        status: "experimental",
        // the name must not give the association away: students see it before the run
        displayName: "Sorting words",
        instructorName: "IAT: flowers and insects",
        description: "Sort words to the left or right side as quickly and accurately as possible; the categories change between sections",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the catalog's buttons; on phones the rails show the categories of
        // the current section (the runner reports them, taskRails.ts)
        responseButtons: pairButtons("F", "Left", "J", "Right"),
        mobileInputMode: "shared_pad",
        landscapeRequired: true,
        mobileTouchHint: "Hold your phone in landscape: the two side buttons show the categories of the current section.",
        // two fingers at once never answer
        railPressGuard: true,
        // turned upright mid-run: the run stays (the word on screen is void)
        keepMountedWhenRotated: true,
        // the comparison of the two combinations is the point: in a session
        // the own result waits for the reveal (on /try it shows at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // the start order in random blocks of two, and the side of
        // "pleasant" in random blocks of two within each start order; the
        // summary carries both under the same keys
        assignmentFor: () => ({
            counterbalance: [
                { key: "startOrder", levels: IAT_START_ORDERS },
                { key: "pleasantSide", levels: IAT_SIDES, within: "startOrder" }
            ]
        }),
        // The D score is an observed difference in sorting speed, neither a
        // performance nor a preference: published as "observed" (sorted by
        // value, no medals, no better or worse). The class card of the
        // students and the published class value use the class mean, the
        // class's main value.
        distribution: {
            label: "D score",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => typeof summary.dScore === "number" && Number.isFinite(summary.dScore) ? summary.dScore : null
        }
    },
    truth_effect: {
        taskVersion: TRUTH_EFFECT_TASK_VERSION,
        status: "experimental",
        // the name must not give the repetition away: students see it before the run
        displayName: "Judging statements",
        instructorName: "Illusory truth: repetition and credibility",
        // shown to students on /try: neutral, no word about repetition or credibility
        description: "Read short statements about astronomy and judge them later",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap one of the answer buttons for each statement. Portrait is fine.",
        // the comparison of repeated and new statements is the point: in a
        // session the own result and the facts wait for the reveal
        holdResultUntilReveal: true,
        // the specification: the reveal ends the collection; runs finished
        // afterwards are counted apart, not evaluated
        closesAtReveal: true,
        // the material form (list A or B shown first) in random blocks of
        // two; the summary carries the same key ("form")
        assignmentFor: () => ({ counterbalance: [{ key: "form", levels: TE_FORMS }] }),
        // The difference for false statements (repeated minus new, in scale
        // points) is an observed difference, neither a performance nor a
        // preference: published as "observed" (sorted by value, no medals).
        // The class card and the published value use the class mean.
        distribution: {
            label: "Truth effect, false statements: repeated − new (scale points)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => typeof summary.truthEffectFalse === "number" && Number.isFinite(summary.truthEffectFalse) ? summary.truthEffectFalse : null
        }
    },
    gabor_contrast: {
        taskVersion: GABOR_CONTRAST_TASK_VERSION,
        status: "experimental",
        // the student name of the specification
        displayName: "Spot the Stripes",
        instructorName: "Gabor patches: contrast and detectability",
        // shown to students on /try: the specification's subtitle
        description: "Decide which way the stripes were tilted.",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap one of the two buttons under the grey field after each pattern. Portrait works best; lay the device down so that it stays still.",
        // the class curve is the point: in a session the own result waits
        // for the reveal (on /try it shows at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // the nominal contrast measures the room's screens as much as the
        // students: never published to the rankings
        notRanked: true,
        // the status line, the 320 x 320 field and the answer buttons
        minStage: { width: GABOR_STAGE.width, height: GABOR_STAGE.height, chrome: { ...GABOR_STAGE.chrome } },
        // the mean of the six level accuracies of a person with at least 8
        // valid answers at every level (the people of the class curve)
        distribution: {
            label: "Correct answers, mean of the six contrast levels (%)",
            betterDirection: "higher",
            getValue: (summary) => summary.evaluable === true && typeof summary.accuracy === "number" && Number.isFinite(summary.accuracy) ? summary.accuracy : null
        }
    },
    affect_misattribution: {
        taskVersion: AFFECT_MISATTRIBUTION_TASK_VERSION,
        status: "experimental",
        // the neutral student name of the specification
        displayName: "Judging symbols",
        instructorName: "Affect Misattribution Procedure (AMP)",
        // shown to students on /try: neutral, no word about the photos' influence
        description: "Judge unfamiliar symbols as rather pleasant or rather unpleasant",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the runner's own two answer fields follow the assigned side
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap one of the two answer fields under the picture frame once the black-and-white pattern appears. Portrait works.",
        // the specification's content note before the start
        contentNote: "The task contains pleasant and unpleasant pictures of everyday scenes, animals and nature.",
        // the class comparison is the point: in a session the own result
        // waits for the reveal (on /try it shows at once)
        holdResultUntilReveal: true,
        // the owner's decision B: the reveal closes the data collection; runs
        // finished afterwards are counted apart, not evaluated
        closesAtReveal: true,
        // the side of "rather pleasant", balanced in random blocks of two;
        // the summary carries the same key
        assignmentFor: () => ({ counterbalance: [{ key: "pleasantSide", levels: AMP_PLEASANT_SIDES }] }),
        // the 250 x 200 frame and the two answer fields on a working area of 320 px
        minStage: { width: AMP_STAGE.width, height: AMP_STAGE.height, chrome: { ...AMP_STAGE.chrome } },
        // the owner's decision A: the class difference is listed as an
        // effect, a larger difference (positive minus negative) first
        distribution: {
            label: "Difference in pleasant judgements: positive − negative photo (points)",
            betterDirection: "higher",
            getValue: (summary) => typeof summary.ampDelta === "number" && Number.isFinite(summary.ampDelta) ? summary.ampDelta : null
        }
    },
    drm_false_recognition: {
        taskVersion: DRM_TASK_VERSION,
        // the 10-s response window is the accessible mode with its own
        // version: its results are never pooled with the 6-s standard
        // (sessions, rankings, compare page)
        versionFor: (config) => (validateDrmConfig(config).responseWindowS === 10 ? DRM_ACCESSIBLE_VERSION : DRM_TASK_VERSION),
        versions: [DRM_TASK_VERSION, DRM_ACCESSIBLE_VERSION],
        status: "experimental",
        // the student name of the specification: no word about themes or
        // false memories before the resolution
        displayName: "Recognising Words",
        instructorName: "DRM: semantic lists and false recognition",
        // shown to students on /try: neutral
        description: "Study two short word lists, then decide whether individual words appeared in them",
        defaultConfig: DRM_DEFAULT_CONFIG,
        validateConfig: validateDrmConfig,
        configFields: DRM_CONFIG_FIELDS,
        // the runner's own two buttons follow the assigned side of "Seen"
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap Seen or Not seen under each word. Portrait is fine. Keep the page in front while the word lists are shown. During the lists the screen stays on where the browser allows it.",
        // the comparison of the theme words is the point: in a session the
        // own result and the resolution wait for the reveal (on /try at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // the pair of studied themes in random blocks of six, the study
        // order alternating within each pair (random start), so every 12
        // complete starts hold each ordered pair once; the side of "Seen"
        // in independent random blocks of two. The summary carries the
        // same keys
        assignmentFor: () => ({
            counterbalance: [
                { key: "themePair", levels: DRM_THEME_PAIRS },
                { key: "studyOrder", levels: DRM_STUDY_ORDERS, within: "themePair" },
                { key: "seenSide", levels: DRM_SEEN_SIDES }
            ]
        }),
        // the owner's decision A: listed as an effect, a larger difference
        // (theme studied minus not studied) first. A personal value is one
        // of five steps (two theme words per side). The class value is the
        // equal-weighted mean the dashboard shows (the specification's class
        // value; a median of five steps would jump between them), on the
        // student's class card and in the publication alike
        distribution: {
            label: "Theme words judged seen: theme studied − not studied (points)",
            betterDirection: "higher",
            steps: { min: -100, max: 100, step: 50, signed: true },
            classCentre: "mean",
            getValue: (summary) => typeof summary.lureEffect === "number" && Number.isFinite(summary.lureEffect) ? summary.lureEffect : null
        }
    },
    sperling_partial_report: {
        taskVersion: SPERLING_TASK_VERSION,
        // v0.21.0: other settings than the defaults are a variant with its
        // own version, never pooled with the standard (sessions, rankings,
        // compare page, COIL) and not published, as in DRM
        versionFor: sperlingVersionFor,
        versions: [SPERLING_TASK_VERSION, SPERLING_SETTINGS_VERSION],
        status: "experimental",
        // the student name of the specification: it names neither the cue
        // nor its delay
        displayName: "Letters at a Glance",
        instructorName: "Sperling partial report: cue delay",
        // shown to students on /try: neutral
        description: "A field of letters appears very briefly; afterwards an arrow shows which row to enter",
        defaultConfig: SPR_DEFAULT_CONFIG,
        validateConfig: validateSperlingConfig,
        configFields: SPR_CONFIG_FIELDS,
        // the task's own letter pad (four positions, 18 keys, "Don't know")
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap the letters of the marked row on the letter pad, then tap Confirm row. Portrait is fine; lay the device down so that it stays still.",
        // the comparison of the two cue times is the point: in a session the
        // own result waits for the reveal (on /try it shows at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // the status line, the stage and the letter pad, or the landscape layout
        minStage: { width: SPR_STAGE.width, height: SPR_STAGE.height, landscape: { ...SPR_STAGE.landscape }, chrome: { ...SPR_STAGE.chrome } },
        // the owner's decision: listed in the rankings as an effect, a larger
        // advantage of the immediate cue first. The class value is the mean
        // of the personal advantages (the specification's class value, the
        // dashboard's headline), on the student's class card and in the
        // publication alike
        distribution: {
            label: "Advantage of the immediate cue (points)",
            betterDirection: "higher",
            classCentre: "mean",
            getValue: (summary) => typeof summary.cueAdvantagePp === "number" && Number.isFinite(summary.cueAdvantagePp) ? summary.cueAdvantagePp : null
        },
        // the specification's sentence while the view by device is not available
        deviceSplitUnavailableKey: "pages.instructorSession.devices.taskRequirement.sperling_partial_report"
    },
    transitive_inference: {
        taskVersion: TRANSITIVE_INFERENCE_TASK_VERSION,
        status: "experimental",
        // the student name of the specification: it names neither the inner
        // pairs nor the transfer
        displayName: "Discover a ranking",
        instructorName: "Transitive inference: learning a hidden order",
        // shown to students on /try: neutral
        description: "Six invented names form a fixed ranking; learn which of two names ranks higher",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the two name cards are the answer buttons (F and J on a keyboard)
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap the card with the name that ranks higher. Portrait is fine. Keep this page in the foreground until the end of the test.",
        // the transfer to untrained pairs is the point: in a session the own
        // result and the ranking wait for the reveal (on /try at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // the owner's decision: listed in the rankings as an observed value
        // without medals (the headline is the inner-pair accuracy of the
        // students who reached the learning criterion, a selected group). The
        // class value is the mean the dashboard shows
        distribution: {
            label: "Untrained inner pairs: accuracy of students who reached the learning criterion (%)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => summary.criterionReached === true && summary.testValid === true && summary.qualityExclude !== true && typeof summary.innerPct === "number" && Number.isFinite(summary.innerPct) ? summary.innerPct : null
        },
        // the separate view by device needs five students with the criterion per device group
        deviceSplitUnavailableKey: "pages.instructorSession.devices.taskRequirement.transitive_inference"
    },
    // >>> b3:21
    false_consensus: {
        taskVersion: FALSE_CONSENSUS_TASK_VERSION,
        status: "experimental",
        // the neutral student name of the specification: it names neither
        // the comparison of the choice groups nor the effect
        displayName: "Choosing and estimating",
        instructorName: "False consensus: assumed similarity",
        // shown to students on /try: neutral
        description: "Four short preference questions, each followed by an estimate for your course",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap A or B, then type your estimate with the keyboard. Portrait is fine.",
        // the comparison of the choice groups is the point: in a session the
        // own result and the explanation wait for the reveal (on /try at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection and freezes the denominators;
        // runs finished afterwards are counted apart, not evaluated
        closesAtReveal: true,
        // the specification forbids one class value across the four
        // questions: never published to the rankings
        notRanked: true,
        // everyone answers the same questions: the server balances the four
        // cyclic orders in random blocks of four and, independently per
        // question, which option comes first in random blocks of two
        assignmentFor: () => ({
            counterbalance: [
                { key: "itemOrder", levels: ["P1P2P3P4", "P2P3P4P1", "P3P4P1P2", "P4P1P2P3"] },
                { key: "sideP1", levels: ["AB", "BA"] },
                { key: "sideP2", levels: ["AB", "BA"] },
                { key: "sideP3", levels: ["AB", "BA"] },
                { key: "sideP4", levels: ["AB", "BA"] }
            ]
        }),
        // a technical completeness count, never a result: the class sees four
        // item cards instead (falseConsensusPresenter.ts)
        distribution: {
            label: "Valid pairs (of 4)",
            betterDirection: "higher",
            getValue: (summary) => typeof summary.validCount === "number" ? summary.validCount : null
        },
        // the separate view by device needs, on every question, five complete
        // pairs in both choice groups per device group
        deviceSplitUnavailableKey: "pages.instructorSession.devices.taskRequirement.false_consensus"
    },
    // <<< b3:21
    // >>> b3:22a
    allais_choices: {
        taskVersion: ALLAIS_TASK_VERSION,
        status: "experimental",
        // the specification's neutral student name: it names neither Allais
        // nor the link between the two decisions
        displayName: "Two choices",
        instructorName: "Allais paradox: two lottery choices",
        // shown to students on /try: neutral
        description: "Two choices between imagined money offers, after one question on chances",
        defaultConfig: {},
        validateConfig: () => ({}),
        // amounts, probabilities, the scope and the scoring are fixed by the
        // specification: a change is a new material version
        configFields: [],
        // the offer cards and the two other answers are the task's own radio
        // cards, saved with "Save decision"
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap an offer or one of the two other answers, then tap Save decision. Portrait is fine.",
        // the comparison of the two decisions is the point: in a session the
        // own result and the resolution wait for the reveal (on /try at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // the order of the two decisions in random blocks of two; within each
        // order the offer on the first card of each pair in its own blocks of
        // two. The summary carries the same keys
        assignmentFor: () => ({
            counterbalance: [
                { key: "order", levels: ALLAIS_ORDERS },
                { key: "pair1Side", levels: ALLAIS_PAIR1_SIDES, within: "order" },
                { key: "pair2Side", levels: ALLAIS_PAIR2_SIDES, within: "order" }
            ]
        }),
        // the owner's decision: listed in the rankings as an observed value
        // without medals. A personal value is 100 (A and D) or 0 (another
        // pattern of two strict choices); the class value is the share, the
        // mean the dashboard shows (with a Wilson interval there), on the
        // student's class card and in the publication alike
        distribution: {
            label: "Classic pattern A and D among persons with two strict choices (%)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            steps: { min: 0, max: 100, step: 100 },
            getValue: (summary) => summary.qualityExclude !== true && summary.strict === true && (summary.patternADPct === 100 || summary.patternADPct === 0) ? summary.patternADPct : null
        }
    },
    // <<< b3:22a
    // >>> b3:22b
    repeated_pair_choices: {
        taskVersion: REPEATED_PAIR_CHOICES_TASK_VERSION,
        status: "experimental",
        // the owner's name for the variant (the specification gives none): it
        // names neither cycles nor intransitivity
        displayName: "Repeated pair choices",
        instructorName: "Intransitivity: repeated pair choices (after Tversky, 1969)",
        // shown to students on /try: neutral
        description: "Forty choices between two imagined offers that each pay either an amount of money or €0",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap an offer or one of the two other answers, then save the decision. Portrait is fine.",
        // the cycles are the point: in a session the own result waits for the
        // reveal (on /try at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards are
        // counted apart, not evaluated
        closesAtReveal: true,
        // the owner's decision: never listed in the rankings (a descriptive
        // choice pattern, neither a performance nor a preference)
        notRanked: true,
        // the headline per person: at least one directed cycle (100) or none
        // (0) among the persons with a complete run and at least one decidable
        // triad; the class value is the share (the mean)
        distribution: {
            label: "Persons with at least one directed cycle (among those with a decidable triad, %)",
            betterDirection: "higher",
            classCentre: "mean",
            steps: { min: 0, max: 100, step: 100 },
            getValue: (summary) => summary.complete === true && summary.hasDecidable === true && summary.repeat !== true && summary.qualityExclude !== true && (summary.cyclePct === 0 || summary.cyclePct === 100) ? summary.cyclePct : null
        },
        // the separate view by device needs five persons with a decidable triad per device group
        deviceSplitUnavailableKey: "pages.instructorSession.devices.taskRequirement.repeated_pair_choices"
    },
    // <<< b3:22b
    // >>> b3:23
    mere_exposure: {
        taskVersion: MERE_EXPOSURE_TASK_VERSION,
        status: "experimental",
        // the specification's neutral student name: no word about repetition
        displayName: "Looking at shapes",
        instructorName: "Mere exposure: repetition and liking",
        // shown to students on /try: neutral
        description: "Look at a short sequence of abstract shapes and rate some of them afterwards",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the runner's own scale buttons and Save / Skip
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Watch the shapes for about a minute without touching the screen, then tap a value from 1 to 7 and Save rating for each shape. Portrait is fine. During the viewing phase the screen stays on where the browser allows it.",
        // the comparison of the frequencies is the point: in a session the
        // own result waits for the reveal (on /try at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // the material rotation (which shape group is shown 0, 2 or 8 times)
        // in random blocks of three; the summary carries the same key
        assignmentFor: () => ({ counterbalance: [{ key: "rotation", levels: ME_ROTATIONS }] }),
        // the 200 x 200 field on a working area of 320 px
        minStage: { width: ME_STAGE.width, height: ME_STAGE.height, chrome: { ...ME_STAGE.chrome } },
        // the owner's decision: an observed difference, listed without medals
        // (sorted by value); the class value is the mean of the personal
        // differences, on the student's class card and in the publication
        distribution: {
            label: "Liking difference: 8 − 0 previous presentations (scale points)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => summary.valid === true && typeof summary.delta === "number" && Number.isFinite(summary.delta) ? summary.delta : null
        }
    },
    // <<< b3:23
    // >>> b3:24
    ease_of_retrieval: {
        taskVersion: EOR_TASK_VERSION,
        status: "experimental",
        // the student name of the specification: it names neither the
        // number of examples nor the heuristic
        displayName: "Remembering and judging",
        instructorName: "Availability heuristic: ease of retrieval",
        // shown to students on /try: neutral, no number of situations
        description: "Recall a few everyday situations as short keywords, then answer two short questions",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the runner's own fields and scale buttons
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Type one short keyword into each field with the on-screen keyboard, then tap a value on each of the two scales and save it. Portrait is fine.",
        // the comparison of the two versions is the point: in a session the
        // own result and the explanation wait for the reveal (on /try at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // between-subjects: three or eight situations, assigned by the
        // server at the first start in random blocks of two (the summary
        // carries the level under the same key)
        assignmentFor: () => ({ condition: { key: "retrievalGroup", levels: EOR_LEVELS } }),
        // a self-rating is no leaderboard value (a session with a condition
        // is never published anyway)
        notRanked: true,
        // the headline of one student is the self-rating Y; the class
        // compares the two versions (and the ease of recall) on the dashboard
        distribution: {
            label: "Momentary self-rating (1–7)",
            betterDirection: "higher",
            getValue: (summary) => typeof summary.selfRating === "number" && Number.isFinite(summary.selfRating) ? summary.selfRating : null
        }
    },
    // <<< b3:24
    // >>> b3:25
    visual_masking: {
        taskVersion: VISUAL_MASKING_TASK_VERSION,
        status: "experimental",
        // the student name of the specification: it names neither the mask
        // nor the intervals
        displayName: "Recognising Brief Shapes",
        instructorName: "Visual masking: backward pattern mask",
        // shown to students on /try: neutral
        description: "A T appears very briefly; afterwards choose which way its crossbar pointed",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the task's own four answer fields (digits 1-4 on a keyboard)
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap the answer field with the T you saw once the four fields appear. Portrait is fine; lay the device down so that it stays still.",
        // the comparison of the conditions is the point: in a session the own
        // result waits for the reveal (on /try it shows at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // the status line, the stage and the answer fields, or the landscape layout
        minStage: { width: MSK_STAGE.width, height: MSK_STAGE.height, landscape: { ...MSK_STAGE.landscape }, chrome: { ...MSK_STAGE.chrome } },
        // the owner's decision: listed in the rankings as an effect, a larger
        // loss of recognition (unmasked minus ISI 0) first. The class value is
        // the mean of the personal differences (the specification's class
        // value, the dashboard's headline), on the student's class card and
        // in the publication alike
        distribution: {
            label: "Masking effect: unmasked minus ISI 0 (points)",
            betterDirection: "higher",
            classCentre: "mean",
            getValue: (summary) => typeof summary.maskingEffectPp === "number" && Number.isFinite(summary.maskingEffectPp) ? summary.maskingEffectPp : null
        }
    },
    // <<< b3:25
    // >>> b3:26
    line_bisection: {
        taskVersion: LINE_BISECTION_TASK_VERSION,
        status: "experimental",
        // the neutral student name (the scientific one names the bias)
        displayName: "Mark the Middle",
        instructorName: "Line bisection: midpoint and lateral bias",
        // shown to students on /try: neutral, no word about a side
        description: "Mark the middle of horizontal lines as precisely as you can",
        defaultConfig: { ...LB_DEFAULT_CONFIG },
        validateConfig: validateLineBisectionConfig,
        configFields: LB_CONFIG_FIELDS,
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        // neutral to both markings (the marker and the first press)
        mobileTouchHint: "Tap the middle of each line, always with the same finger. Portrait is fine; keep the device still.",
        // the class figure is the point: in a session the own result waits
        // for the reveal (on /try it shows at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // a signed lateral deviation has no better direction, and it depends
        // on the screens and the input devices of the room: never published
        // to the rankings
        notRanked: true,
        // the status line and the 320 x 320 field, the area both markings
        // need (for a caller without a session config); v0.21.0: the
        // platform's gate asks for the session's own marking (minStageFor:
        // with the "Confirm" row for the movable marker, a window of 336 x
        // 440 CSS px, else 336 x 390), and the runner checks the same area
        // before every screen's button and offers "Skip task" beside its
        // notice (a window that shrinks after the start)
        minStage: { width: LB_STAGE.width, height: LB_STAGE.height, chrome: { ...LB_STAGE.chrome } },
        minStageFor: (config) => {
            const stage = lineBisectionStage(config)
            return { width: stage.width, height: stage.height, chrome: { ...stage.chrome } }
        },
        // the mean signed deviation of a person whose six combinations of
        // length and midpoint all have at least 3 of 4 valid markings with
        // both Ready sides: an observed value, neither a performance nor a
        // preference; the class card shows the class mean
        distribution: {
            label: "Signed deviation from the true middle (% of line length)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => summary.complete === true && typeof summary.signedDev === "number" && Number.isFinite(summary.signedDev) ? summary.signedDev : null
        }
    },
    // <<< b3:26
    // >>> b3:27
    weather_prediction: {
        taskVersion: WEATHER_PREDICTION_TASK_VERSION,
        status: "experimental",
        // the specification's student title: it names the task, not the
        // probabilities or the evaluation
        displayName: "Predicting the weather from cues",
        instructorName: "Probabilistic category learning: weather prediction",
        // shown to students on /try: neutral
        description: "Some cards appear on each screen; predict sun or rain and learn the relations from the feedback",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the two answer areas "Sun" and "Rain" (F = left, J = right)
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap the answer Sun or Rain. Portrait is fine. Keep the page in front and the window size unchanged until the end of the 112 predictions.",
        // the probability table and the evaluation would tell students who
        // are still working which cards predict which weather: in a session
        // the own result waits for the reveal (on /try at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // the symbol of each internal cue in random blocks of 24 (every
        // order once per block) and the side of "Sun" in independent random
        // blocks of two; the summary carries the same keys
        assignmentFor: () => ({
            counterbalance: [
                { key: "cueMapping", levels: WP_CUE_MAPPINGS },
                { key: "sunSide", levels: WP_SUN_SIDES }
            ]
        }),
        // the owner's decision: listed as an effect, a larger rise first.
        // The headline is the mean personal difference block 4 minus block 1
        // of the choices of the more frequent category (points), over the
        // persons with a complete learning curve; the class value is that
        // mean, on the student's class card and in the publication alike
        distribution: {
            label: "Choice of the more frequent category: block 4 − block 1 (points)",
            betterDirection: "higher",
            classCentre: "mean",
            getValue: (summary) => summary.curveEvaluable === true && summary.qualityExclude !== true && typeof summary.majDelta === "number" && Number.isFinite(summary.majDelta) ? summary.majDelta : null
        }
    },
    // <<< b3:27
    // >>> b3:28
    evaluative_conditioning: {
        taskVersion: EVALUATIVE_CONDITIONING_TASK_VERSION,
        status: "experimental",
        // the specification's title: it names neither the conditioning nor
        // the valence of the words
        displayName: "Names and Impressions",
        instructorName: "Evaluative conditioning: names and word pairings",
        // shown to students on /try: what the introduction says, nothing more
        description: "Rate made-up names, watch names together with words, then rate the names again",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the runner's own seven rating buttons and four answer buttons
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap one of the seven buttons for each name and word. Portrait is fine. Keep the page in front while the names and words are shown; during the pairings the screen stays on where the browser allows it.",
        // the change of the paired names is the point: in a session the own
        // result and the own name-to-word key wait for the reveal (on /try at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // the specification's 90 assignments as two nested factors: the
        // valence order of the three pair slots in random blocks of six, the
        // partition of the names into pairs in random blocks of 15 within
        // each valence order, so every 90 complete starts hold each of the 90
        // assignments once and none repeats before. The summary carries the
        // same keys
        assignmentFor: () => ({
            counterbalance: [
                { key: "valenceOrder", levels: EC_VALENCE_ORDERS },
                { key: "namePairs", levels: EC_NAME_PAIRS, within: "valenceOrder" }
            ]
        }),
        // the stimulus box and the rating buttons
        minStage: { width: EC_STAGE.width, height: EC_STAGE.height, chrome: { ...EC_STAGE.chrome } },
        // the owner's decision: listed in the rankings as an effect, a larger
        // difference (pleasant minus unpleasant change) first. The class value
        // is the equal-weighted mean of the personal contrasts (the
        // dashboard's headline), on the student's class card and in the
        // publication alike
        distribution: {
            label: "Change in the pleasantly minus the unpleasantly paired names (scale points)",
            betterDirection: "higher",
            classCentre: "mean",
            getValue: (summary) => typeof summary.ecContrast === "number" && Number.isFinite(summary.ecContrast) ? summary.ecContrast : null
        }
    },
    // <<< b3:28
    // >>> b3:29
    schema_scene_memory: {
        taskVersion: SCM_TASK_VERSION,
        status: "experimental",
        // the specification's neutral title: no word about memory, offices
        // or a test before the resolution
        displayName: "A Room and Its Objects",
        instructorName: "Schema-guided scene memory: what was in the office?",
        // shown to students on /try: the specification's neutral intro (the
        // task card sentence, which announces the memory check, stays in the
        // instructor library)
        description: "Look at a room carefully. A few short tasks follow.",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the runner's own buttons follow the assigned side of "Seen"
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap the buttons on the screen. Portrait is fine; on a small phone, turn it to landscape if the size check asks you to. Keep the page in front while the room is shown. The screen stays on where the browser allows it.",
        // the comparison of the missing objects is the point: in a session
        // the own result, both pictures and the solution wait for the reveal
        // (on /try at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // the material form and the side of "Seen", each in its own random
        // blocks of two (an odd number of starts leaves one form one person
        // ahead); counterbalance factors, not a condition. The summary
        // carries the same keys
        assignmentFor: () => ({
            counterbalance: [
                { key: "sceneForm", levels: SCM_FORMS },
                { key: "seenSide", levels: SCM_SEEN_SIDES }
            ]
        }),
        // the smallest picture of the size ladder; the runner chooses the
        // largest that fits before the start
        minStage: { width: SCM_STAGE.width, height: SCM_STAGE.height, chrome: { ...SCM_STAGE.chrome } },
        // listed as an effect, a larger difference first (the owner's
        // decision for this batch); the class value is the equal-weighted
        // mean the dashboard shows
        distribution: {
            label: "False recognitions: office-typical − unusual missing objects (points)",
            betterDirection: "higher",
            classCentre: "mean",
            getValue: (summary) => summary.mainComparison === true && typeof summary.faDiff === "number" && Number.isFinite(summary.faDiff) ? summary.faDiff : null
        }
    },
    // <<< b3:29
    // >>> b3:30
    endowment_hypothetical: {
        taskVersion: ENDOWMENT_TASK_VERSION,
        status: "experimental",
        // the specification's neutral student name
        displayName: "An object and its price",
        instructorName: "Endowment effect: hypothetical valuations",
        // shown to students on /try: neutral
        description: "An object in an imagined situation and its price; nothing is really bought or sold",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap your answers and type the amount with the keyboard. Portrait is fine.",
        // the comparison of the two roles is the point: in a session the own
        // result waits for the reveal (on /try it shows at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // between-subjects: every student imagines the selling or the buying
        // role, assigned by the server at the first start in random blocks of
        // two; the factor key is the summary's key
        assignmentFor: () => ({ condition: { key: "role", levels: ["sell", "buy"] } }),
        // a hypothetical price judgement is no performance: never in the rankings
        notRanked: true,
        // The headline of one student is whether a price in euros was given
        // (an amount or "would not buy it"); it never pools the two roles in a
        // session, where the group comparison replaces it
        distribution: {
            label: "Price in euros given (%)",
            betterDirection: "higher",
            getValue: (summary) => typeof summary.pricedPct === "number" && Number.isFinite(summary.pricedPct) ? summary.pricedPct : null
        }
    },
    // <<< b3:30
    // >>> b4:31
    cancellation_task: {
        taskVersion: CANCELLATION_TASK_VERSION,
        status: "experimental",
        // the owner's neutral student name (the scientific one names the
        // search paths and would invite a deliberately orderly search)
        displayName: "Cross Out the Circles",
        instructorName: "Cancellation task: visualizing search paths",
        // shown to students on /try: neutral, no word about paths, sides or omissions
        description: "Find every circle that is open at the top and tap or click it",
        defaultConfig: { ...CT_DEFAULT_CONFIG },
        validateConfig: validateCancellationConfig,
        configFields: CT_CONFIG_FIELDS,
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        // v0.21.0: the wide field needs landscape on a touch device; the
        // platform's rotate cover asks for it before the start and covers the
        // runner mid-flow (keepMountedWhenRotated: the runner stays mounted,
        // a field on screen ends as technically interrupted through the
        // stage guard, and the run goes on after turning back)
        landscapeRequiredFor: (config) => validateCancellationConfig(config).fieldFormat === 1,
        keepMountedWhenRotated: true,
        // neutral to both settings: the instructions name the target and
        // say that the wide field needs landscape
        mobileTouchHint: "Tap every target circle once; the instructions show which circles are the targets. The whole field must be visible; for a wide field, turn your phone to landscape.",
        // the class picture and the search paths are the point: in a session
        // the own result waits for the reveal (on /try it shows at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // a ceiling, no better direction and no speed ranking: never published
        // to the rankings
        notRanked: true,
        // no minStage on purpose: the platform's room gate would block a short
        // window with its general hint and without "Skip task"; the runner
        // checks its own area (CT_STAGE, upright or landscape) before every
        // field and shows the specification's sentence with the skip instead.
        // v0.21.0: the wide field's area is the platform's (minStageFor), so
        // a window that has room for neither of its layouts waits before the
        // runner mounts; the runner keeps its check for a window that
        // shrinks later and below the sticky header.
        minStageFor: (config) => {
            if (validateCancellationConfig(config).fieldFormat !== 1) return undefined
            return { width: CT_STAGE_WIDE.width, height: CT_STAGE_WIDE.height, landscape: { ...CT_STAGE_WIDE.landscape }, chrome: { ...CT_STAGE_WIDE.chrome } }
        },
        // No requiredSummaryKeys: a new task has no older page that labels
        // its summary "1.0" (tests/taskVersionIngest.test.ts keeps them to
        // visual search and digit span)
        // the mean of a person's two hit shares (both fields regularly ended,
        // equal weight): an observed value, neither a performance to rank nor a
        // preference; the class card shows the class mean
        distribution: {
            label: "Hit share (mean of both fields, %)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => summary.validFields === 2 && typeof summary.hitShare === "number" && Number.isFinite(summary.hitShare) ? summary.hitShare : null
        }
    },
    // <<< b4:31
    // >>> b4:32
    emotional_stroop: {
        taskVersion: EMOTIONAL_STROOP_TASK_VERSION,
        status: "experimental",
        // the specification's neutral student title: it names neither the
        // word groups nor the comparison
        displayName: "Words in Colour",
        instructorName: "Emotional Stroop task: naming colours",
        // the specification's card text
        description: "Name the font colour of different words and compare the response times.",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the runner's own four colour fields (F G H J or a tap)
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap the field for the font colour: Blue, Green, Orange or Violet. Portrait is fine.",
        // the specification's note before the start, verbatim (in the
        // library, on the instructions page, on /try and on the start screen)
        contentNote: "This task also contains unpleasant words, for example about danger and loss. You can end your participation at any time.",
        // the comparison of the word groups would tell students who are
        // still working what the task is about: in a session the own result
        // waits for the reveal (on /try at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // the specification's four block orders in hidden random blocks of
        // four, fixed for the participation; a counterbalance only, never a
        // group comparison. The summary carries the same key
        assignmentFor: () => ({
            counterbalance: [{ key: "blockOrder", levels: ES_BLOCK_ORDERS }]
        }),
        // the owner's decision: an observed difference, listed without
        // medals (sorted by value); the class value is the mean of the
        // personal differences, on the student's class card and in the publication
        distribution: {
            label: "Negative minus neutral words (ms)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => summary.qualityExclude !== true && typeof summary.contrastMs === "number" && Number.isFinite(summary.contrastMs) ? summary.contrastMs : null
        }
    },
    // <<< b4:32
    // >>> b4:33
    emotional_attentional_blink: {
        taskVersion: EMOTIONAL_ATTENTIONAL_BLINK_TASK_VERSION,
        status: "experimental",
        // the owner's neutral student name: it names neither the emotion of
        // the words nor the blink nor the lags
        displayName: "Two Highlighted Words",
        instructorName: "Emotional attentional blink: second word target",
        // shown to students on /try: neutral
        description: "Words appear quickly one after another; afterwards choose the two highlighted ones",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the task's own option buttons (digits 1-4, 5 for "Don't know")
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap the word you saw, or \u201cDon\u2019t know\u201d, for each of the two questions. Portrait is fine; lay the device down so that it stays still. The screen stays on where the browser allows it.",
        // the comparison of the conditions is the point: in a session the own
        // result waits for the reveal (on /try it shows at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // the specification's sentence before the start (library, the
        // instructions page, the runner's start screen)
        contentNote: "The task contains words about fear, conflicts and pain. You can skip it.",
        // the status line and the 320 x 240 box
        minStage: { width: EAB_STAGE.width, height: EAB_STAGE.height, chrome: { ...EAB_STAGE.chrome } },
        // the owner's decision: listed in the rankings as an observed value
        // without medals (a material-dependent difference, not a
        // performance). The class value is the mean of the personal Lag-3
        // contrasts of the evaluable persons (the dashboard's headline), on
        // the student's class card and in the publication alike
        distribution: {
            label: "Negative minus neutral at Lag 3 (second word given a correct first word, points)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => summary.evaluable === true && summary.qualityExclude !== true && typeof summary.contrastLag3Pp === "number" && Number.isFinite(summary.contrastLag3Pp) ? summary.contrastLag3Pp : null
        },
        // the separate view by device needs five evaluable persons (a
        // selected group: at least 8 correct first words in every condition)
        // per device group
        deviceSplitUnavailableKey: "pages.instructorSession.devices.taskRequirement.emotional_attentional_blink"
    },
    // <<< b4:33
    // >>> b4:34
    valence_contingency: {
        taskVersion: VALENCE_CONTINGENCY_TASK_VERSION,
        status: "experimental",
        // the specification's student title (English: the owner's choice;
        // it avoids the IAT's "Sorting words")
        displayName: "Assigning words quickly",
        instructorName: "Valence contingency learning: predictable word categories",
        // shown to students on /try: neutral
        description: "Decide quickly whether a word names something pleasant or unpleasant; a letter string comes before each word",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the two answer areas "Pleasant" and "Unpleasant" at the bottom (F = left, J = right)
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap Pleasant or Unpleasant at the bottom of the screen. Portrait is fine. Keep the page in front and the window size unchanged while the words are shown.",
        // the letter strings' categories and the evaluation would tell
        // students who are still working what the task is about: in a
        // session the own result waits for the reveal (on /try at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // which two letter strings announce pleasant words (six splits, random
        // blocks of six) and, within each split, the side of "Pleasant"
        // (random blocks of two): the specification's twelve combinations in
        // permuted blocks. The summary carries the same keys
        assignmentFor: () => ({
            counterbalance: [
                { key: "predictorSplit", levels: VCL_SPLITS },
                { key: "keyMapping", levels: VCL_KEY_MAPPINGS, within: "predictorSplit" }
            ]
        }),
        // the owner's decision: listed as an effect, a larger extra time
        // first. The class value is the equal-weighted mean of the personal
        // contrasts (rare minus frequent, blocks 2 and 3), on the student's
        // class card and in the publication alike
        distribution: {
            label: "Additional time for rare combinations (ms)",
            betterDirection: "higher",
            classCentre: "mean",
            getValue: (summary) => summary.rtEvaluable === true && summary.qualityExclude !== true && typeof summary.rtContrast === "number" && Number.isFinite(summary.rtContrast) ? summary.rtContrast : null
        }
    },
    // <<< b4:34
    // >>> b4:35
    classical_expectancy: {
        taskVersion: CLASSICAL_EXPECTANCY_TASK_VERSION,
        status: "experimental",
        // the specification's student title: it names neither the
        // conditioning nor the frequencies
        displayName: "Shapes announce events",
        instructorName: "Classical conditioning: differential expectancy learning",
        // shown to students on /try: neutral, no frequency, no phase
        description: "Two shapes appear again and again; each time, estimate how likely a star is to follow",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the eleven values of the scale on the screen (tap or click, or the arrow keys and Enter)
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap one of the eleven values within 3 seconds. Portrait is fine. Keep the page in front and the window size unchanged during the 48 trials (about 4 minutes).",
        // the frequencies and the class figures would tell students who are
        // still working which shape announces the star: in a session the own
        // result waits for the reveal (on /try at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // which shape announces the star more often, in random blocks of two;
        // the summary carries the same key (no condition: everyone has a CS+
        // and a CS-)
        assignmentFor: () => ({
            counterbalance: [{ key: "csPlusShape", levels: CE_SHAPES }]
        }),
        // no requiredSummaryKeys: version 1.0 is the first version, so no
        // earlier page can label a summary 1.0 and compute it the old way
        // the owner's decision: listed as an effect, a larger difference
        // first. The headline is the mean of the personal differences CS+
        // minus CS- in trials 17-32 (points) over the complete runs with at
        // least 6 valid estimates per shape there; the class value is that
        // mean, on the student's class card and in the publication alike
        distribution: {
            label: "Expectancy difference CS+ − CS−, trials 17–32 (points)",
            betterDirection: "higher",
            classCentre: "mean",
            getValue: (summary) => summary.lateEvaluable === true && summary.qualityExclude !== true && typeof summary.lateDiff === "number" && Number.isFinite(summary.lateDiff) ? summary.lateDiff : null
        }
    },
    // <<< b4:35
    // >>> b4:36
    operant_fixed_schedules: {
        taskVersion: OPERANT_FIXED_SCHEDULES_TASK_VERSION,
        status: "experimental",
        // the specification's student title: it names neither the rules nor the evaluation
        displayName: "Points for Actions",
        instructorName: "Operant learning: fixed-ratio and fixed-interval schedules",
        // shown to students on /try: neutral, no rule
        description: "Try out two machines: press a key or a button and collect game points",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the student chooses the space bar or the on-screen button "Press" before the start
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap the Press button. Portrait is fine. Keep the page in front and the window unchanged during the rounds of 75 seconds.",
        // the rules and the class figures would tell students who are still
        // working what the machines do: in a session the own result waits
        // for the reveal (on /try at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // the owner's decision: not ranked. The rates depend on keyboard or
        // touch in the room, and the specification forbids treating many
        // presses as a better performance
        notRanked: true,
        // the order of the rules and the rule of the circle, each in its own
        // random blocks of two (independent of each other: four allocation
        // forms); the summary carries the same keys
        assignmentFor: () => ({
            counterbalance: [
                { key: "scheduleOrder", levels: OP_SCHEDULE_ORDERS },
                { key: "circleSchedule", levels: OP_CIRCLE_SCHEDULES }
            ]
        }),
        // no requiredSummaryKeys: version 1.0 is the first version, so no
        // earlier page can label a summary 1.0 and compute it the old way
        // (tests/taskVersionIngest.test.ts keeps the field to the rebuilt tasks)
        // the personal press rate under the fixed ratio minus under the fixed
        // interval (presses per minute) of a run with four complete rounds: an
        // observed value, neither a performance nor a preference; the class
        // card shows the class mean
        distribution: {
            label: "FR − FI press rate (presses per minute)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => summary.complete === true && summary.qualityExclude !== true && typeof summary.rateDiff === "number" && Number.isFinite(summary.rateDiff) ? summary.rateDiff : null
        }
    },
    // <<< b4:36
    // >>> b4:37
    approach_avoidance_zoom: {
        taskVersion: AAZ_TASK_VERSION,
        status: "experimental",
        // the specification's neutral student name: it names neither the
        // valence nor a matching or non-matching rule
        displayName: "Moving words",
        // the specification's title: the catalogue and the result call it an adaptation
        instructorName: "Approach–avoidance: word zoom adaptation",
        // shown to students on /try: neutral, no word about an expected difference
        description: "Bring words closer or move them away with two keys or answer fields, following a rule that changes between the sections",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the runner's own two movement fields (O / M or E / C on a keyboard)
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap one of the two movement fields under the frame as soon as the word appears. Portrait is fine; keep using taps for the whole task.",
        // the comparison of the two rules is the point: in a session the own
        // result waits for the reveal (on /try it shows at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // the rule order in random blocks of two; the summary carries it
        // under the same key
        assignmentFor: () => ({
            counterbalance: [
                { key: "ruleOrder", levels: AAZ_RULE_ORDERS }
            ]
        }),
        // the 260 x 260 frame and the two movement fields on a working area of 320 px
        minStage: { width: AAZ_STAGE.width, height: AAZ_STAGE.height, chrome: { ...AAZ_STAGE.chrome } },
        // the owner's decision: an observed difference, listed without
        // medals (sorted by value, no better or worse). The class card and
        // the published class value use the class mean, the class's main value
        distribution: {
            label: "Mapping difference: non-matching − matching rule (ms)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => summary.validContrast === true && typeof summary.delta === "number" && Number.isFinite(summary.delta) ? summary.delta : null
        }
    },
    // <<< b4:37
    // >>> b4:38
    emotional_word_memory: {
        taskVersion: EMOTIONAL_WORD_MEMORY_TASK_VERSION,
        status: "experimental",
        // the owner's neutral student name (the specification's "Wörter
        // merken" is already Remembering Words' name): no word about emotion,
        // word groups or a comparison
        displayName: "Remembering a word list",
        instructorName: "Emotional word memory and semantic relatedness",
        // shown to students on /try: neutral (the task card's sentence about
        // word groups stays in the instructor library)
        description: "Single words one after another, a short task with digits, then type the words you remember",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the runner's own buttons (digits) and the typed recall
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Watch the words, tap even or odd for each digit, then type the words you remember. Portrait is fine. Keep the page in front while the words and digits are shown. The screen stays on where the browser allows it.",
        // the comparison of the word groups is the point: in a session the own
        // result and the word groups wait for the reveal (on /try at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // the joint cyclic offset of the three pools, in balanced blocks of
        // twelve (small classes keep an incomplete block); a counterbalance
        // factor, not a condition. The summary carries the same key
        assignmentFor: () => ({
            counterbalance: [{ key: "offset", levels: EWM_OFFSETS }]
        }),
        // the specification's sentence before the start (library, the
        // instructions page, the runner's start screen)
        contentNote: "Some words refer to danger or unpleasant feelings. You can skip this task or end it at any time.",
        // the word box; every word of the device's pool must fit on one line
        minStage: { width: EWM_STAGE.MIN_WIDTH_PX, height: EWM_STAGE.MIN_HEIGHT_PX },
        // the owner's decision: listed in the rankings as an observed value
        // without medals (an exploratory, material-dependent difference, not
        // a performance). The class value is the mean of the personal
        // differences negative minus tool words of the complete runs (the
        // dashboard's headline), on the class card and in the publication alike
        distribution: {
            label: "Negative minus tool words, recalled (points)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => summary.complete === true && summary.qualityExclude !== true && typeof summary.diffNegTool === "number" && Number.isFinite(summary.diffNegTool) ? summary.diffNegTool : null
        }
        // No requiredSummaryKeys: a new task has no older page that labels
        // its summary "1.0" (tests/taskVersionIngest.test.ts keeps them to
        // visual search and digit span)
    },
    // <<< b4:38
    // >>> b4:39
    emotional_dot_probe: {
        taskVersion: EMOTIONAL_DOT_PROBE_TASK_VERSION,
        status: "experimental",
        // the owner's neutral student name: it names neither emotion, bias
        // nor congruence (explained only after the run)
        displayName: "Two Words and a Dot",
        instructorName: "Emotional dot probe: a methods demonstration",
        // shown to students on /try: neutral
        description: "Two words appear, then a dot: say as quickly as possible whether it is on the left or on the right",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the task's own two answer areas inside the stage (F and J on a keyboard)
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap the left or the right answer area as soon as the dot appears. Portrait is fine; keep the device still.",
        // the explanation (congruent, incongruent) only after the run: in a
        // session the own result waits for the reveal (on /try it shows at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // a class mean of an unreliable bias score is not compared across
        // sessions (owner): never published to the rankings
        notRanked: true,
        // the specification's material note
        contentNote: "Some words relate to fear, conflict and pain. You can skip the task.",
        // the status line and the 320 x 300 stage with both answer areas
        minStage: { width: EDP_STAGE.width, height: EDP_STAGE.height, chrome: { ...EDP_STAGE.chrome } },
        // the personal D (incongruent minus congruent, each the mean of its
        // two side medians, from at least 16 valid correct answers per
        // combination): an observed value of this round, neither a
        // performance nor a preference; the class card shows the class mean
        distribution: {
            label: "Difference: dot at the neutral word minus dot at the emotional word (ms)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => summary.endedEarly !== true && typeof summary.dotProbeD === "number" && Number.isFinite(summary.dotProbeD) ? summary.dotProbeD : null
        }
    },
    // <<< b4:39
    // >>> b4:40
    emotional_face_search: {
        taskVersion: EMOTIONAL_FACE_SEARCH_TASK_VERSION,
        status: "experimental",
        // the owner's neutral student name: it names neither the emotion
        // nor the manipulation
        displayName: "Is the Face There?",
        instructorName: "Emotional visual search: schematic faces",
        // shown to students on /try: neutral, no emotion words
        description: "Search for a given face among other faces and decide whether it is there",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the runner's own two answer fields (F and J on a keyboard)
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap “Present” or “Absent” below the field; tapping a face does nothing. Portrait is fine; lay the device down so that it stays still.",
        // the comparison of the two symbols is the point: in a session the
        // own result waits for the reveal (on /try it shows at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // the owner's decision: the direction depends on this drawing and
        // "no difference" is an equal outcome, so the task is never ranked
        notRanked: true,
        // the block order in random blocks of two, the key of "Present"
        // balanced within each block order (v0.16.3 nesting); the summary
        // carries the same keys
        assignmentFor: () => ({
            counterbalance: [
                { key: "blockOrder", levels: EFS_BLOCK_ORDERS },
                { key: "presentKey", levels: EFS_PRESENT_KEYS, within: "blockOrder" }
            ]
        }),
        // the status line, the field and the answer fields, or the landscape layout
        minStage: { width: EFS_STAGE.width, height: EFS_STAGE.height, landscape: { ...EFS_STAGE.landscape }, chrome: { ...EFS_STAGE.chrome } },
        // the evaluable persons are a selected group (all four present cells
        // with at least 5 correct valid answers): the task's own sentence
        deviceSplitUnavailableKey: "pages.instructorSession.devices.taskRequirement.emotional_face_search",
        // the mean of the two personal differences friendly minus angry (4
        // and 8 faces): an observed value, neither a performance nor a
        // preference; positive = the angry-looking symbol was found faster
        // in this run. Not ranked (above); the class card shows the class mean
        distribution: {
            label: "Search difference friendly − angry, mean of 4 and 8 faces (ms)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => summary.rtComplete === true && summary.qualityExclude !== true && typeof summary.searchDiff === "number" && Number.isFinite(summary.searchDiff) ? summary.searchDiff : null
        }
    },
    // <<< b4:40
    // >>> b4:41
    four_deck_learning: {
        taskVersion: FOUR_DECK_LEARNING_TASK_VERSION,
        status: "experimental",
        // the specification's neutral student title; the instructor name
        // carries the specification's English title (IGT only here)
        displayName: "Four Decks",
        instructorName: "Four-deck learning task (IGT teaching adaptation)",
        // the specification's card sentence (lower-case du in German)
        description: "Choose between four decks and explore how you learn from gains and losses.",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // four decks to tap (F G H J on a keyboard)
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap one of the four decks. Portrait is fine. The task takes about 8–12 minutes; keep the page in front while the feedback runs.",
        // the types, expected values and loss rates would tell students who
        // are still choosing which decks pay: in a session the own result
        // waits for the reveal (on /try at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // the types at the four positions in random blocks of 24 (every
        // order once per block); the summary carries the same key
        assignmentFor: () => ({
            counterbalance: [
                { key: "deckOrder", levels: FDL_DECK_ORDERS }
            ]
        }),
        // the owner's decision: listed as an effect, a larger rise first.
        // The headline is the mean personal difference block 5 minus block 1
        // of the share of choices from the types C and D (percentage
        // points), over the complete first runs; the class value is that
        // mean, on the student's class card and in the publication alike
        distribution: {
            label: "Choices from C and D: block 5 − block 1 (percentage points)",
            betterDirection: "higher",
            classCentre: "mean",
            getValue: (summary) => summary.complete === true && summary.qualityExclude !== true && typeof summary.learnDelta === "number" && Number.isFinite(summary.learnDelta) ? summary.learnDelta : null
        }
    },
    // <<< b4:41
    // >>> b4:42
    discrimination_generalization: {
        taskVersion: DISCRIMINATION_GENERALIZATION_TASK_VERSION,
        status: "experimental",
        // the specification's student title (owner): it names neither
        // discrimination nor generalization nor the contingencies
        displayName: "Similar shapes, similar expectations",
        instructorName: "Discrimination and generalization: judging similar circles",
        // shown to students on /try: what the introduction says, nothing more
        description: "Watch what follows the circles and estimate each time how likely a star is to appear",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the runner's own eleven percentage buttons
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap one of the eleven percentages for each circle. Portrait is fine. Keep the page in front and the window size and zoom unchanged until the end of the test; the screen stays on where the browser allows it.",
        // the names, the contingencies and the class curve would tell
        // students who are still working what the test is about: in a
        // session the own result waits for the reveal (on /try at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // which trained circle the star follows (small 40 px or large
        // 130 px), in random blocks of two; the summary carries the same key
        assignmentFor: () => ({
            counterbalance: [
                { key: "csPlusSize", levels: DG_CS_PLUS_SIZES }
            ]
        }),
        // the stimulus box with the reserved rating area
        minStage: { width: DG_STAGE.width, height: DG_STAGE.height, chrome: { ...DG_STAGE.chrome } },
        // the owner's decision: not ranked (a gradient has no better
        // direction, and the new sizes have no right answer)
        notRanked: true,
        // the headline: the personal transfer contrast (the mean of the new
        // near distances 1 and 2 minus the mean of the new far distances 4
        // and 5, in points) of the persons who reached the learning
        // criterion and have a complete test curve; the class value is the
        // equal-weighted mean, on the student's class card as well
        distribution: {
            label: "Transfer: near minus far new circle sizes (points)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => summary.criterionStatus === "reached" && summary.curveComplete === true && summary.qualityExclude !== true && typeof summary.transferContrast === "number" && Number.isFinite(summary.transferContrast) ? summary.transferContrast : null
        }
    },
    // <<< b4:42
    // >>> b5:43
    paired_associate_interference: {
        taskVersion: PAIRED_ASSOCIATE_INTERFERENCE_TASK_VERSION,
        status: "experimental",
        // the specification's neutral student name: it names neither
        // interference, the overlap of the lists nor a comparison
        displayName: "Remembering word pairs",
        instructorName: "Proactive and retroactive interference: A–B, A–C word pairs",
        // shown to students on /try: neutral
        description: "Pairs of words one after another, then type the second word for a given first word",
        // no settings: version 1.0 has 2 practice pairs, 2 x 15 study pairs,
        // 2 x 10 questions and the final question (another size or timing
        // is a new task version)
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the runner's own field and buttons
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Watch the word pairs, then type the second word for each first word. Please hold the phone upright (portrait). Keep the page in front while the pairs are shown. The screen stays on where the browser allows it.",
        // the comparison of the cue words is the point: in a session the own
        // result waits for the reveal (on /try at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // the owner's decision (Batch 5, F2): none of the five new tasks is
        // ranked; without measure "observed" it stays off that list too
        notRanked: true,
        // the rotation of the four sets over the four roles, in balanced
        // blocks of four; a counterbalance factor, not a condition. The
        // summary carries the same key
        assignmentFor: () => ({
            counterbalance: [{ key: "pairRotation", levels: PAI_ROTATIONS }]
        }),
        // the light stage; every word of the device's pool must fit on one line
        minStage: { width: PAI_STAGE.MIN_WIDTH_PX, height: PAI_STAGE.MIN_HEIGHT_PX },
        // the headline per person: retroactive interference (first list:
        // cue word only there minus cue word in both lists, points) of a
        // comparable run (isPaiComparable in pairedAssociateInterferenceLogic.ts,
        // written out here because this module stays import-free): complete,
        // not repeated, ended, skipped or interrupted, at least one entry,
        // every cell with at least four valid questions; the class card shows
        // the class mean
        distribution: {
            label: "Retroactive interference: list 1 only minus both lists (points)",
            betterDirection: "higher",
            classCentre: "mean",
            getValue: (summary) => summary.complete === true
                && summary.repeat !== true
                && summary.aborted !== true
                && summary.skipped !== true
                && summary.studyInterrupted !== true
                && summary.noEntries !== true
                && summary.qualityExclude !== true
                && [summary.l1ControlPct, summary.l1OverlapPct, summary.l2ControlPct, summary.l2OverlapPct].every((value) => typeof value === "number" && Number.isFinite(value))
                && typeof summary.riDiff === "number" && Number.isFinite(summary.riDiff)
                ? summary.riDiff
                : null
        }
        // No requiredSummaryKeys: a new task has no older page that labels
        // its summary "1.0" (tests/taskVersionIngest.test.ts)
    },
    // <<< b5:43
    // >>> b5:44
    retrieval_induced_forgetting: {
        taskVersion: RETRIEVAL_INDUCED_FORGETTING_TASK_VERSION,
        status: "experimental",
        // the owner's neutral student name (F1): it names the material only,
        // not the practice, the forgetting or any comparison
        displayName: "Categories and examples",
        instructorName: "Retrieval-induced forgetting",
        // shown to students on /try: the specification's neutral short description
        description: "Remember pairs of a category and an example, then type the example for a category and a first letter",
        // a fixed standard version: no settings for times, word lists, language or test format
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // typed answers and the runner's own two even/odd fields
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Type the words with the on-screen keyboard; Enter or “Next” sends the answer. Portrait is fine. Keep the page in front while the pairs are shown. The screen stays on where the browser allows it.",
        // the terms, the comparison and the class result would tell students
        // who are still working what the task is about: in a session the own
        // result waits for the reveal (on /try at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // which half of the categories and which set of words are practised
        // (A1, A2, B1, B2), in balanced blocks of four; a counterbalance
        // factor, not a condition. The summary carries the same key
        assignmentFor: () => ({
            counterbalance: [{ key: "listVersion", levels: RIF_LIST_VERSIONS }]
        }),
        // the cue line, the field and "Next" (a 320 px portrait phone and phones in landscape fit)
        minStage: { width: RIF_STAGE.MIN_WIDTH_PX, height: RIF_STAGE.MIN_HEIGHT_PX },
        // the owner's decision (F2): not ranked
        notRanked: true,
        // the headline: the personal difference Nrp- minus Rp- in points of
        // the comparable persons (retrievalInducedForgettingLogic.ts
        // isRifComparable, repeated here because this module stays
        // import-free); the class value is the equal-weighted mean, on the
        // student's class card as well
        distribution: {
            label: "Comparison words minus unpractised words of practised categories, recalled (points)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => summary.complete === true
                && summary.repeat !== true && summary.skipped !== true && summary.aborted !== true && summary.studyInterrupted !== true && summary.qualityExclude !== true
                && typeof summary.interimAnswered === "number" && summary.interimAnswered >= 1
                && typeof summary.testAnswered === "number" && summary.testAnswered >= 1
                && typeof summary.validRpMinus === "number" && summary.validRpMinus >= RIF_THRESHOLDS.MIN_VALID
                && typeof summary.validNrpMinus === "number" && summary.validNrpMinus >= RIF_THRESHOLDS.MIN_VALID
                && typeof summary.rifPoints === "number" && Number.isFinite(summary.rifPoints)
                ? summary.rifPoints
                : null
        }
        // No requiredSummaryKeys: a new task has no older page that labels
        // its summary "1.0" (tests/taskVersionIngest.test.ts keeps them to
        // visual search and digit span)
    },
    // <<< b5:44
    // >>> b5:45
    wason_selection: {
        taskVersion: WASON_TASK_VERSION,
        status: "experimental",
        // the specification's neutral student name: it names neither Wason,
        // logic nor the expected result
        displayName: "Four cards, one rule",
        instructorName: "Wason selection task: letter rule and drinks rule",
        // shown to students on /try: neutral
        description: "Two rules with four cards each: which cards would you have to turn over?",
        defaultConfig: {},
        validateConfig: () => ({}),
        // rules, cards, order and scoring are fixed by the specification: a
        // change is a new material or task version
        configFields: [],
        // the four cards are the task's own toggle buttons, saved with "Save
        // selection"; the closing question uses the radio cards
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap the cards you want to select, then tap Save selection. Portrait is fine.",
        // the solution and the names would tell students who are still
        // working what the task is about: in a session the own result waits
        // for the reveal (on /try at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection (after the resolution nobody
        // is naive any more); runs finished afterwards are counted apart
        closesAtReveal: true,
        // the owner's decision (Batch 5, F2): none of the five is ranked
        notRanked: true,
        // no requiredSummaryKeys: version 1.0 is the first version, so no
        // earlier page can label a summary 1.0 and compute it the old way
        // (tests/taskVersionIngest.test.ts allows them only for visual search
        // and digit span)
        // the headline: 100 when a person chose exactly E and 7 (p and
        // not-q) for the letter rule, 0 for any other selection, over the
        // valid letter answers of the counted runs; the class value is the
        // share (a Wilson interval on the dashboard), on the student's class
        // card as well. An observed value, neither a performance to rank nor
        // a preference
        distribution: {
            label: "Letter rule solved (%)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            steps: { min: 0, max: 100, step: 100 },
            getValue: (summary) => summary.letterValid === true && summary.qualityExclude !== true && (summary.letterCorrect === 100 || summary.letterCorrect === 0) ? summary.letterCorrect : null
        }
    },
    // <<< b5:45
    // >>> b5:46
    psychological_refractory_period: {
        taskVersion: PSYCHOLOGICAL_REFRACTORY_PERIOD_TASK_VERSION,
        status: "experimental",
        // the neutral student name: it names neither a dual task, the
        // interval nor the slowing (all explained only after the run)
        displayName: "Shape and Arrow",
        instructorName: "Psychological refractory period (PRP): two tasks in quick succession",
        // shown to students on /try: neutral
        description: "Two signs appear in quick succession; answer both in the right order.",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the task's own four answer fields under the field (D F J K on a keyboard)
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Hold the phone upright with both hands: left thumb for circle or square, right thumb for the arrows.",
        // the interval and the effect only after the run: in a session the own
        // result waits for the reveal (on /try it shows at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards are
        // counted apart, not evaluated
        closesAtReveal: true,
        // never ranked (owner, F2): a larger or smaller effect is no better
        // performance; no measure of its own either, so the task is in no
        // rankings list (DECISIONS-B5: it joins no observed or preference list)
        notRanked: true,
        // the progress line, the field with its key row, the feedback line and
        // the four answer fields; no landscape layout in 1.0
        minStage: { width: PRP_STAGE.width, height: PRP_STAGE.height, chrome: { ...PRP_STAGE.chrome } },
        // the personal PRP effect (median RT2 at 50 ms minus at 950 ms, from at
        // least 8 valid trials at every SOA) of the evaluable persons; the class
        // card shows the class mean
        distribution: {
            label: "PRP effect: arrow at 50\u00a0ms minus at 950\u00a0ms (ms)",
            betterDirection: "higher",
            classCentre: "mean",
            getValue: (summary) => summary.qualityExclude !== true && typeof summary.prpEffect === "number" && Number.isFinite(summary.prpEffect) ? summary.prpEffect : null
        }
    },
    // <<< b5:46
    // >>> b5:47
    habituation_sensitisation: {
        taskVersion: HABITUATION_SENSITISATION_TASK_VERSION,
        status: "experimental",
        // the owner's neutral student name: it names only the task, not the
        // shapes or the effect (both are explained after the run)
        displayName: "Which Way Does the Arrow Point?",
        instructorName: "Habituation and sensitisation: distraction by a repeated shape",
        // shown to students on /try: neutral
        description: "An arrow appears briefly in the middle: indicate as quickly as you can which way it points.",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the task's own two answer fields under the stage (F and J on a keyboard)
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap the left or the right field below the picture as soon as the arrow appears. Portrait is fine; keep the device still.",
        // the explanation (habituation, the timing, the stimulus change) only
        // after the run: in a session the own result waits for the reveal
        // (on /try it shows at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // no ranking (owner, F2): an observed value of this round
        notRanked: true,
        // the specification's material note (the large dark patch in part 3)
        contentNote: "In the last part, a large dark patch appears briefly a few times (a single change, no flicker). You can skip the task.",
        // which shape repeats, in random blocks of two, and the order of the
        // squares in part 3 balanced within each level of it (v0.16.3
        // nesting); the summary carries the same keys
        assignmentFor: () => ({
            counterbalance: [
                { key: "standardShape", levels: HS_STANDARD_SHAPES },
                { key: "eventOrder", levels: HS_EVENT_ORDERS, within: "standardShape" }
            ]
        }),
        // the status line, the 320 x 320 stage and the two answer fields
        minStage: { width: HS_STAGE.width, height: HS_STAGE.height, chrome: { ...HS_STAGE.chrome } },
        // the personal decrease in slowing (section 1 minus section 4 of part
        // 1, signed ms): an observed value of this round, neither a
        // performance nor a preference; the class card shows the class mean
        distribution: {
            label: "Decrease in slowing, section 1 − 4 (ms)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => hsInMain(summary) && typeof summary.habituationDecrement === "number" && Number.isFinite(summary.habituationDecrement) ? summary.habituationDecrement : null
        }
        // No requiredSummaryKeys: a new task has no older page that labels
        // its summary "1.0" (tests/taskVersionIngest.test.ts keeps them to
        // visual search and digit span)
    },
    // <<< b5:47
    // >>> b6:48
    risky_lotteries: {
        taskVersion: RISKY_LOTTERIES_TASK_VERSION,
        status: "experimental",
        // the specification's neutral student name: it names the material,
        // not the effect (the student texts say "offer", never "lottery")
        displayName: "Decisions about money",
        instructorName: "Risky lotteries: risk aversion and the reflection effect",
        // shown to students on /try: neutral
        description: "Fourteen choices between two imagined money offers, after one question on probabilities",
        defaultConfig: {},
        validateConfig: () => ({}),
        // amounts, probabilities, the order rules and the scoring are fixed by
        // the specification: a change is a new material or task version
        configFields: [],
        // the two offer cards and "Skip this decision" are the task's own
        // radio cards, saved with "Save decision"
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap an offer, then tap Save decision. Portrait is fine.",
        // the equal expected values and the mirrored losses would tell
        // students who are still working what the task is about: in a
        // session the own result waits for the reveal (on /try at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // the side of the sure card in random blocks of two (the precedent:
        // delay discounting's immediateSide); the summary carries the same key
        assignmentFor: () => ({ counterbalance: [{ key: "sureSide", levels: RL_SURE_SIDES }] }),
        // the owner's decision (Batch 6, F2-C): listed in the rankings as an
        // observed value without medals. The personal difference in points:
        // the share of lottery choices for losses minus that for gains, from
        // the counts (unrounded), for an evaluable run the quality rule keeps;
        // the class value is the mean (a t-interval on the dashboard), on the
        // student's class card as well
        distribution: {
            label: "Lottery chosen: losses minus gains (points)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => (rlQualifies(summary) ? rlDiffFromCounts(summary) : null)
        }
        // No requiredSummaryKeys: a new task has no older page that labels
        // its summary "1.0" (tests/taskVersionIngest.test.ts keeps them to
        // visual search and digit span)
    },
    // <<< b6:48
    // >>> b6:49
    mouselab_search: {
        taskVersion: MOUSELAB_SEARCH_TASK_VERSION,
        status: "experimental",
        // the specification's neutral student name: it names neither the
        // search nor strategies nor the number of rooms
        displayName: "Choosing a room",
        instructorName: "Multi-attribute decisions with information search (Mouselab)",
        // shown to students on /try: neutral
        description: "Four choices between rooms whose details you uncover one at a time",
        defaultConfig: {},
        validateConfig: () => ({}),
        // other boards, details, more decisions, a time limit or opening by
        // hovering are a new material or task version, never a setting
        configFields: [],
        // the board's fields, the room cards and Save choice are the task's own
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap a grey field to uncover it, then choose a room and tap Save choice. Hold the phone upright.",
        // the own result names the measures and the expectation: in a
        // session it waits for the reveal (on /try it shows at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection: who has seen the class
        // result no longer searches without bias
        closesAtReveal: true,
        // ranked as an observed value without medals (owner, DECISIONS-B6
        // F2-C as refined 2026-11-06): two counterbalance factors and no
        // condition, so no notRanked; the experimental notice stays.
        // The layout (rooms as rows or as columns) in random blocks of two,
        // the order of the board sizes in random blocks of two within each
        // layout; the summary carries the same keys (layout, order)
        assignmentFor: () => ({
            counterbalance: [
                { key: "layout", levels: MLS_LAYOUTS },
                { key: "order", levels: MLS_ORDERS, within: "layout" }
            ]
        }),
        // the 320-px column from the heading to Save choice (rows, 5 rooms);
        // no landscape layout in 1.0
        minStage: { width: MLS_STAGE.width, height: MLS_STAGE.height, chrome: { ...MLS_STAGE.chrome } },
        // the personal difference in the share of opened fields, five minus
        // two rooms, in points (exact from the counts), for a person who
        // counts; the class value is the mean (a t-interval on the dashboard),
        // on the student's class card as well. An observed value of this
        // round, neither a performance nor a preference (no medals)
        distribution: {
            label: "Share of fields opened: 5 rooms minus 2 rooms (percentage points)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => mlsHeadlineValue(summary)
        }
        // No requiredSummaryKeys: a new task has no older page that labels
        // its summary "1.0" (tests/taskVersionIngest.test.ts keeps them to
        // visual search and digit span)
    },
    // <<< b6:49
    // >>> b6:50
    oddball: {
        taskVersion: ODDBALL_TASK_VERSION,
        status: "experimental",
        // the neutral student name: it names the two visible shapes, not how
        // often they come (no rarity, frequency or expectation)
        displayName: "Square or Diamond?",
        instructorName: "Oddball task: rare and frequent shapes",
        // shown to students on /try: neutral
        description: "A shape appears in the middle: indicate as quickly as you can whether it is a square or a diamond.",
        defaultConfig: {},
        validateConfig: () => ({}),
        // the share of rare shapes, the trial numbers and the shapes are
        // fixed by the specification: a change is a new task version
        configFields: [],
        // the task's own two answer fields under the shape (F and J on a keyboard)
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap the left field for the square and the right field for the diamond as soon as the shape appears. Hold the phone upright with both hands and keep one thumb over each field.",
        // that one shape is rare (and the other one in part 2) stays unsaid
        // until the reveal: in a session the own result waits for it (on
        // /try it shows at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // ranked as an observed value without medals (owner, DECISIONS-B6
        // F2-C): no notRanked; the experimental notice stays
        // which shape is rare in part 1, in random blocks of two (part 2
        // makes the other one rare); the summary carries the same key
        assignmentFor: () => ({ counterbalance: [{ key: "rareFirst", levels: ODD_RARE_FIRST_LEVELS }] }),
        // the status line and the 320 x 300 stage with both answer fields;
        // no landscape layout in 1.0
        minStage: { width: ODD_STAGE.width, height: ODD_STAGE.height, chrome: { ...ODD_STAGE.chrome } },
        // the personal difference of the evaluable persons: the same shape
        // when rare minus when frequent (the mean over both parts of median
        // rare minus median frequent, ms); the class card shows the class
        // mean. An observed value of this round, neither a performance nor a
        // preference (no medals; a larger difference is no better result)
        distribution: {
            label: "Rare minus frequent shape (ms)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => (oddballQualifies(summary) ? (summary.oddballEffect as number) : null)
        }
        // No requiredSummaryKeys: a new task has no older page that labels
        // its summary "1.0" (tests/taskVersionIngest.test.ts keeps them to
        // visual search and digit span)
    },
    // <<< b6:50
    // >>> b6:51
    response_priming: {
        taskVersion: RESPONSE_PRIMING_TASK_VERSION,
        status: "experimental",
        // the neutral student name: it names the material only (arrows and
        // a pattern), neither priming nor masking nor an effect
        displayName: "Arrows and Patterns",
        instructorName: "Response priming with arrows: visible and masked primes",
        // shown to students on /try: neutral
        description: "A small arrow flashes briefly, then a large one follows: indicate as quickly as you can which way the large arrow points.",
        defaultConfig: {},
        validateConfig: () => ({}),
        // the conditions, the timing, the mask and the trial numbers are
        // fixed by the specification: a change is a new task version
        configFields: [],
        // the task's own two answer fields under the picture (F and J on a keyboard)
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap the left or the right field below the picture as soon as the large arrow appears. Keep looking at the middle. Portrait is fine; keep the device still.",
        // what the small arrow and the pattern do stays unsaid until the
        // reveal: in a session the own result waits for it (on /try it
        // shows at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // ranked as an observed value without medals (owner, DECISIONS-B6
        // F2-C as refined 2026-11-06): the design is fully within the
        // person, no server factor at all (no assignmentFor), so no
        // notRanked; the experimental notice stays
        // the status line and the 320 x 304 stage with both answer fields;
        // no landscape layout in 1.0
        minStage: { width: RPR_STAGE.width, height: RPR_STAGE.height, chrome: { ...RPR_STAGE.chrome } },
        // the personal priming effect with the mask together with the large
        // arrow (median incompatible minus median compatible, whole ms) of
        // the evaluable persons; the class card shows the class mean. An
        // observed value of this round, neither a performance nor a
        // preference (no medals; a larger effect is no better result)
        distribution: {
            label: "Priming effect, pattern with the large arrow: opposite minus same direction (ms)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => (responsePrimingQualifies(summary) ? (summary.effectMaskedShort as number) : null)
        }
        // No requiredSummaryKeys: a new task has no older page that labels
        // its summary "1.0" (tests/taskVersionIngest.test.ts keeps them to
        // visual search and digit span)
    },
    // <<< b6:51
    // >>> b6:52
    prior_entry: {
        taskVersion: PRIOR_ENTRY_TASK_VERSION,
        status: "experimental",
        // the neutral student name: it names both questions, not the marking,
        // attention or a shift
        displayName: "First or at the Same Time?",
        instructorName: "Prior entry: temporal order vs simultaneity judgments",
        // shown to students on /try: neutral
        description: "Two shapes appear in quick succession or at the same time; say which came first or whether both came at the same time.",
        defaultConfig: {},
        validateConfig: () => ({}),
        // the onset differences, the trial numbers, the marking and its
        // interval are fixed by the specification: a change is a new task version
        configFields: [],
        // the task's own two answer fields under the boxes (F and J on a keyboard)
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Hold the phone upright and still; tap the two fields below the boxes.",
        // what the marking does stays unsaid until the reveal: in a session
        // the own result waits for it (on /try it shows at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // ranked as an observed value without medals (owner, DECISIONS-B6
        // F2-C as refined 2026-11-06): the factor below is a counterbalance
        // factor, no condition, so no notRanked; the experimental notice stays
        // which judgment comes first, in random blocks of two; the summary
        // carries the same key (blockOrder)
        assignmentFor: () => ({ counterbalance: [{ key: "blockOrder", levels: PEN_BLOCK_ORDERS }] }),
        // the status line and the 320 x 300 stage with both answer fields;
        // no landscape layout in 1.0
        minStage: { width: PEN_STAGE.width, height: PEN_STAGE.height, chrome: { ...PEN_STAGE.chrome } },
        // the personal shift of the order judgments towards the shape in the
        // marked box (ms) of the evaluable persons; the class card shows the
        // class mean. An observed value of this round, neither a performance
        // nor a preference (no medals; a larger shift is no better result)
        distribution: {
            label: "Shift towards the marked shape in the order judgment (ms)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => (priorEntryQualifies(summary) ? (summary.peToj as number) : null)
        }
        // No requiredSummaryKeys: a new task has no older page that labels
        // its summary "1.0" (tests/taskVersionIngest.test.ts keeps them to
        // visual search and digit span)
    },
    // <<< b6:52
    // >>> b6:53
    counting_bounces: {
        taskVersion: COUNTING_BOUNCES_TASK_VERSION,
        status: "experimental",
        // the specification's neutral student name: it names the counting the
        // students really do and nothing about the cross; the task id is not
        // the wish id (inattentional_blindness), because it stands in the
        // address of /try
        displayName: "Counting Bounces",
        instructorName: "Inattentional blindness: the unexpected cross",
        // shown to students on /try: neutral
        description: "Watch moving shapes and count how often those of one colour touch the edge",
        defaultConfig: {},
        validateConfig: () => ({}),
        // the motion, the rounds, the cross and the questions are fixed by the
        // specification: a change is a new task version (cb-gen-2, ...)
        configFields: [],
        // the task's own buttons, number field and radio cards
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Watch the field and count in your head; type in the number after each round. Portrait is fine.",
        // the cross, the two groups and the name stay hidden from students who
        // are still working: in a session the own result waits for the reveal
        // (on /try at once)
        holdResultUntilReveal: true,
        // after the reveal everyone knows the cross: runs finished afterwards
        // are stored and exported but counted apart
        closesAtReveal: true,
        // the colour a student counts, the condition, in random blocks of two
        // (the framing pattern); the summary carries the level under the same key
        assignmentFor: () => ({ condition: { key: "countedColour", levels: CB_COLOURS } }),
        // the status line, the 324 x 324 field and "End task"
        minStage: { width: CB_STAGE.width, height: CB_STAGE.height, chrome: { ...CB_STAGE.chrome } },
        // no focus pill (v0.21.0): its "noticed" would sit beside the field
        // while the students count, and a page hidden during a round already
        // gets the task's own message (the round again, after the cross the
        // questions)
        focusPill: "hidden",
        // not listed in the rankings (the owner, 2026-11-06, after the wave-2
        // halt): a session with a condition is never published
        // (design_not_ranked), so the list would stay empty. A person's value
        // is "noticed" (100 or 0) of a run in the comparison; the class view
        // compares the two colours (the presenter's group comparison: the
        // difference counted black minus counted white in points); the
        // measure stays an observed value
        notRanked: true,
        distribution: {
            label: "Cross noticed (%)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            steps: { min: 0, max: 100, step: 100 },
            getValue: cbNoticedInMain
        }
        // No requiredSummaryKeys: a new task has no older page that labels
        // its summary "1.0" (tests/taskVersionIngest.test.ts keeps them to
        // visual search and digit span)
    },
    // <<< b6:53
    // >>> b6:54
    change_blindness: {
        taskVersion: CHANGE_BLINDNESS_TASK_VERSION,
        status: "experimental",
        // the neutral student name: it names neither the grey field, nor
        // blindness, nor the comparison
        displayName: "What Changes?",
        instructorName: "Change blindness: the flicker paradigm with and without a blank",
        // shown to students on /try: neutral
        description: "Pictures alternate with a changed version: find what changes.",
        defaultConfig: {},
        validateConfig: () => ({}),
        // timings, picture numbers, scenes and grid are fixed by the
        // specification: a change is a new task or material version
        configFields: [],
        // the flicker is announced, with the offer to skip (library,
        // instructions page and start screen)
        contentNote: "In this task, pictures alternate with a grey field about two and a half times per second, so they flicker. If flickering pictures are unpleasant for you or you are sensitive to flickering light, skip the task. You can choose “End task” at any time; the flickering stops at once.",
        // the task's own "Found it" button and grid (Space or Enter on a keyboard)
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap “Found it” below the picture as soon as you see the change, then tap the box where it was and confirm. Portrait works best.",
        // the comparison stays unsaid until the reveal: in a session the own
        // result waits for it (on /try it shows at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // ranked as an observed value without medals (owner, DECISIONS-B6
        // F2-C as refined 2026-11-06): the scene set is a counterbalance
        // factor, no condition, so no notRanked; the experimental notice
        // stays. Which half of the scenes runs with the grey field, in random
        // blocks of two; the summary carries the same key (sceneSet)
        assignmentFor: () => ({ counterbalance: [{ key: "sceneSet", levels: CHB_SCENE_SETS }] }),
        // the smallest picture (320 x 240) plus its rows and the action
        // button; no landscape layout in 1.0
        minStage: { width: CHB_STAGE.width, height: CHB_STAGE.height, chrome: { ...CHB_STAGE.chrome } },
        deviceSplitUnavailableKey: "pages.instructorSession.devices.taskRequirement.change_blindness",
        // the personal difference of the median search times with minus
        // without the grey field (s) of the evaluable persons; the class card
        // shows the class mean. An observed value of this round, neither a
        // performance nor a preference (no medals)
        distribution: {
            label: "Search time with minus without the blank (s)",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => (changeBlindnessQualifies(summary) ? (summary.blankEffectMs as number) / 1000 : null)
        }
    },
    // <<< b6:54
    // >>> b6:55
    snarc: {
        taskVersion: SNARC_TASK_VERSION,
        status: "experimental",
        // the neutral student name: it names the task, not the effect (no
        // size, no side, no number line)
        displayName: "Even or Odd?",
        instructorName: "SNARC effect: numbers and space in parity judgments",
        // shown to students on /try: neutral
        description: "Digits appear one at a time: decide as quickly as possible whether each is even or odd.",
        defaultConfig: {},
        validateConfig: () => ({}),
        configFields: [],
        // the task's own two answer fields under the digit field (F and J on a keyboard)
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Hold the phone upright with both hands: left thumb for the left field, right thumb for the right one.",
        // the size of the digits is evaluated, which stays unsaid until the
        // reveal: in a session the own result waits for it (on /try it shows
        // at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // ranked as an observed value without medals (owner, DECISIONS-B6
        // F2-C): no notRanked; the experimental notice stays
        // which side stands for even in part 1, in random blocks of two
        // (part 2 uses the other assignment); the summary carries the same key
        assignmentFor: () => ({ counterbalance: [{ key: "firstMapping", levels: SNARC_MAPPINGS }] }),
        // the status line, the digit field, the feedback line and the two
        // answer fields; no landscape layout in 1.0
        minStage: { width: SNARC_STAGE.width, height: SNARC_STAGE.height, chrome: { ...SNARC_STAGE.chrome } },
        // the personal SNARC slope (the least-squares slope of the eight
        // right-minus-left differences over the digit, ms per number step)
        // of the evaluable persons; the class card shows the class mean.
        // Negative = the SNARC direction; an observed value of this round,
        // neither a performance nor a preference (no medals)
        distribution: {
            label: "SNARC slope (ms per number step)",
            betterDirection: "lower",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => (snarcInMain(summary) ? (summary.snarcSlope as number) : null)
        }
        // No requiredSummaryKeys: a new task has no older page that labels
        // its summary "1.0" (tests/taskVersionIngest.test.ts keeps them to
        // visual search and digit span)
    },
    // <<< b6:55
    visual_foraging: {
        taskVersion: VISUAL_FORAGING_TASK_VERSION,
        status: "experimental",
        // the neutral student name: it names what is done, not the order of
        // the presses that is measured
        displayName: "Collect the Targets",
        instructorName: "Visual foraging",
        // shown to students on /try: neutral, no word about the order or the two parts' difference
        description: "Tap or click every target on a field of coloured shapes as quickly as you can.",
        defaultConfig: { ...VF_DEFAULT_CONFIG },
        validateConfig: validateVisualForagingConfig,
        configFields: VF_CONFIG_FIELDS,
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap every target once with one finger; the screen before each part shows which shapes are the targets. Hold the phone upright: the whole field must be visible.",
        // the order of the presses is the point, which stays unsaid until the
        // reveal: in a session the own result waits for it (on /try it shows at once)
        holdResultUntilReveal: true,
        // the reveal closes the data collection; runs finished afterwards
        // are counted apart, not evaluated
        closesAtReveal: true,
        // v0.31.2 (an owner's decision): a class can publish its result, so
        // no notRanked. The rankings list the task as an observed difference,
        // sorted by value without medals and without better or worse (measure
        // "observed" below), and two classes can be compared
        // which part comes first and which shapes are the targets, each in
        // random blocks of two; the summary carries the same keys
        assignmentFor: () => ({ counterbalance: [{ key: "firstPart", levels: VF_PARTS }, { key: "targetSet", levels: VF_TARGET_SETS }] }),
        // no minStage on purpose, as in the cancellation task: the runner
        // checks its own area (VF_STAGE, upright or landscape) before every
        // field and shows its sentence with "Skip task" instead of the
        // platform's general hint
        // the personal difference of the mean number of runs per field,
        // feature part minus conjunction part, of the persons with at least
        // two complete fields in each part; the class card shows the class
        // mean. An observed value of this round, neither a performance nor
        // a preference
        distribution: {
            label: "Runs per field: feature minus conjunction",
            betterDirection: "higher",
            measure: "observed",
            classCentre: "mean",
            getValue: (summary) => (vfInMain(summary) ? (summary.runsDiff as number) : null)
        }
        // No requiredSummaryKeys: a new task has no older page that labels
        // its summary "1.0" (tests/taskVersionIngest.test.ts keeps them to
        // visual search and digit span)
    },
    rapid_visual_processing: {
        taskVersion: RAPID_VISUAL_PROCESSING_TASK_VERSION,
        displayName: "Rapid Visual Processing",
        description: "Rapid digit streams with target sequence monitoring",
        // v0.25.0: practice block, 2 streams by default (each stream is a long
        // trial; a session stored before it has no practiceTrials and its
        // runner then shows none, a clone gets 2)
        defaultConfig: { trialsCount: 24, streamRateMs: 220, timeoutMs: 1500, practiceTrials: 2 },
        validateConfig: (config) => ({
            trialsCount: Number(config?.trialsCount) || 24,
            streamRateMs: Number(config?.streamRateMs) || 220,
            timeoutMs: Number(config?.timeoutMs) || 1500,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 2)
        }),
        configFields: [
            { key: "trialsCount", label: "Total Trials", min: 8, max: 80, step: 2 },
            { key: "streamRateMs", label: "Digit Rate (ms)", min: 100, max: 500, step: 10 },
            { key: "timeoutMs", label: "Response Timeout (ms)", min: 400, max: 4000, step: 50 },
            PRACTICE_CONFIG_FIELD
        ],
        responseButtons: pairButtons("F", "Absent", "J", "Present"),
        // v0.25.0: a turned phone pauses the run (useCoverPause.ts)
        keepMountedWhenRotated: true,
        distribution: {
            label: "d-prime",
            betterDirection: "higher",
            getValue: (summary) => typeof summary.dPrime === "number" ? summary.dPrime : null
        }
    },
    symbol_digit_substitution: {
        displayName: "Symbol Digit Substitution",
        description: "Processing speed with a visible code table",
        // v0.25.0: practice block (a session stored before it has no
        // practiceTrials; its runner then shows none, a clone gets 4)
        defaultConfig: { trialsCount: 28, timeoutMs: 2500, practiceTrials: 4 },
        validateConfig: (config) => ({
            trialsCount: Number(config?.trialsCount) || 28,
            timeoutMs: Number(config?.timeoutMs) || 2500,
            practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
        }),
        configFields: [
            { key: "trialsCount", label: "Total Trials", min: 8, max: 120, step: 4 },
            { key: "timeoutMs", label: "Timeout (ms)", min: 400, max: 5000, step: 50 },
            PRACTICE_CONFIG_FIELD
        ],
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Hold your phone upright, keep the code table in view, and use the on-screen 1-4 keypad beneath the symbol.",
        responseButtons: [
            { key: "1", label: "1" },
            { key: "2", label: "2" },
            { key: "3", label: "3" },
            { key: "4", label: "4" }
        ],
        distribution: {
            label: "Median RT (ms)",
            betterDirection: "lower",
            getValue: (summary) => typeof summary.medianRt === "number" ? summary.medianRt : null
        }
    },
    trail_making: {
        displayName: "Trail Making",
        description: "Sequential visual search and alternating set switching",
        // v0.25.0: practiceTrials is the number of circles on a short practice
        // board before each part: 0 (none), 4, 6 or 8 (trailMakingLogic.ts;
        // a stored 2 counts as 4). A session stored before it has none; its
        // runner then shows no practice board, a clone gets 6.
        defaultConfig: { timeoutMs: 18000, practiceTrials: 6 },
        validateConfig: (config) => ({
            timeoutMs: Number(config?.timeoutMs) || 18000,
            practiceTrials: nearestChoice(config?.practiceTrials, [0, 4, 6, 8], 6)
        }),
        configFields: [
            { key: "timeoutMs", label: "Part Timeout (ms)", min: 5000, max: 30000, step: 500 },
            // the shared practice key as a choice of its own (a stepper would
            // offer 2, which the validator snaps to 4)
            { key: "practiceTrials", label: "Practice Circles", min: 0, max: 8, step: 2, description: "Circles on a short unscored practice board before each part: 4, 6 or 8. No practice board: each part starts with its scored board.", options: [{ value: 0, label: "No practice board" }, { value: 4, label: "Four circles" }, { value: 6, label: "Six circles" }, { value: 8, label: "Eight circles" }] }
        ],
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap the board directly and connect the items in the required order. Portrait works best on phones.",
        distribution: {
            label: "Switch Cost (ms)",
            betterDirection: "lower",
            getValue: (summary) => typeof summary.switchCost === "number" ? summary.switchCost : null
        }
    },
    card_sorting: {
        // 2.0 (v0.12.5): classic Wisconsin/Berg-type card sort (Grant & Berg,
        // 1948) with picture cards and unannounced, performance-based rule
        // changes instead of the fixed-length text-card blocks of 1.0; see
        // cardSortingLogic.ts. The field names carry new meanings, so 1.0 and
        // 2.0 data are not comparable.
        // 2.1 (v0.33.3): on a change of the perseverated-to principle within
        // a category the second and the third of the three wrong sorts count
        // as perseverative errors (2.0 counted none of them). Total errors,
        // the ranking value, are untouched.
        taskVersion: "2.1",
        displayName: "Card Sorting Task",
        // shown above the task on /try: no word about the rule changes
        description: "Sort picture cards by a hidden rule, guided only by feedback (after Grant & Berg, 1948)",
        defaultConfig: CARD_SORTING_DEFAULT_CONFIG,
        validateConfig: validateCardSortingConfig,
        configFields: [
            CARD_SORTING_CRITERION_FIELD,
            CARD_SORTING_MAX_CARDS_FIELD,
            CARD_SORTING_TIMEOUT_FIELD,
            { ...PRACTICE_CONFIG_FIELD, description: "Unscored warm-up with cards identical to a key card; it gives away no sorting rule." }
        ],
        mobileInputMode: "task_ui",
        landscapeRequired: false,
        mobileTouchHint: "Tap one of the four key cards to place the card. Works in portrait and landscape.",
        distribution: {
            // every student who sorted at least one card has a value, and it
            // grows from the ideal sorter (5 errors at the default settings,
            // one per change) to a student stuck on one rule. Perseverative
            // errors depend on how many changes a student met, so they are a
            // tile and a dashboard card, not the ranking. No benchmark band:
            // there is no published norm for this variant (unambiguous deck,
            // criterion 6, card cap).
            label: "Total Errors",
            betterDirection: "lower",
            getValue: (summary) => typeof summary.totalErrors === "number" ? summary.totalErrors : null
        }
    }
}

export const taskDefinitions: Record<string, TaskDefinition> = Object.fromEntries(
    Object.entries(rawTaskDefinitions).map(([taskName, definition]) => [
        taskName,
        defineTask(taskName, definition)
    ])
)

export type TaskMetadata = TaskDefinition

export function getTaskDefinition(taskName: string) {
    // hasOwn: task names arrive from URLs and API payloads — a plain index
    // would resolve "__proto__"/"constructor" to Object.prototype members and
    // crash callers that only check truthiness
    return Object.prototype.hasOwnProperty.call(taskDefinitions, taskName) ? taskDefinitions[taskName] : undefined
}

export function getTaskMetadata(taskName: string) {
    return getTaskDefinition(taskName)
}

// Whether a session with these settings is experimental (see
// TaskDefinition.experimentalWhen): the create route stores the answer on
// the session, and the pages use it as the fallback for sessions created
// before the status existed.
// The headline of a session (label, message key, benchmark) for its settings
export interface TaskHeadline {
    label: string
    labelKey?: string
    benchmark?: TaskEffectBenchmark
    // false when headlineFor changed the label: the session cannot be published
    isDefault: boolean
}

export function getTaskHeadline(definition: Pick<TaskDefinition, "distribution"> | undefined, config: unknown): TaskHeadline | null {
    if (!definition) return null
    const base = definition.distribution
    const override = base.headlineFor?.((config !== null && typeof config === "object" ? config : {}) as Record<string, unknown>)
    if (!override) return { label: base.label, labelKey: base.labelKey, benchmark: base.benchmark, isDefault: true }
    const relabelled = override.label !== undefined && override.label !== base.label
    return {
        label: relabelled ? override.label as string : base.label,
        labelKey: relabelled ? override.labelKey : base.labelKey,
        benchmark: override.benchmark === null ? undefined : (override.benchmark ?? base.benchmark),
        isDefault: !relabelled
    }
}

// The version a session with these settings runs (TaskDefinition.versionFor)
export function taskVersionForConfig(definition: Pick<TaskDefinition, "taskVersion" | "versionFor"> | undefined, config: unknown): string | undefined {
    if (!definition) return undefined
    return definition.versionFor
        ? definition.versionFor((config !== null && typeof config === "object" ? config : {}) as Record<string, unknown>)
        : definition.taskVersion
}

// The scientific name of a session with these settings where it differs from
// the task's own (TaskDefinition.instructorNameFor, v0.33.0); null: the
// task's own name, which the callers read from the localised catalogue
export function instructorNameForConfig(definition: Pick<TaskDefinition, "instructorNameFor"> | undefined, config: unknown): { name: string; nameKey: string } | null {
    if (!definition?.instructorNameFor) return null
    return definition.instructorNameFor((config !== null && typeof config === "object" ? config : {}) as Record<string, unknown>)
}

// The version a page labels its summary with (v0.21.0): the version of the
// session's settings, except for a session stored with the task's standard
// version whose settings now give a settings variant (versions): such a
// session was created before the variant existed (the Sperling settings of
// v0.20.9, whose variant came with v0.21.0) and keeps its version, as the
// server keeps it, so its summaries are not refused as coming from an
// outdated page. The variant computes its summary the same way; a session of
// an earlier version than the standard is not affected (it is refused as
// before). Without a session version: the version of the settings.
export function summaryTaskVersion(definition: Pick<TaskDefinition, "taskVersion" | "versionFor" | "versions"> | undefined, config: unknown, sessionTaskVersion?: string): string | undefined {
    const computed = taskVersionForConfig(definition, config)
    if (!definition || computed === undefined || sessionTaskVersion === undefined) return computed
    if (sessionTaskVersion === definition.taskVersion && computed !== sessionTaskVersion && (definition.versions ?? []).includes(computed)) return sessionTaskVersion
    return computed
}

export function isExperimentalConfig(definition: Pick<TaskDefinition, "experimental" | "experimentalWhen"> | undefined, config: unknown): boolean {
    if (!definition?.experimental) return false
    if (!definition.experimentalWhen) return true
    const c = config !== null && typeof config === "object" ? config as Record<string, unknown> : {}
    return definition.experimentalWhen(c)
}

