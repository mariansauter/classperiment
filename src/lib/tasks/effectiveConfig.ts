// The settings a session will really get, for the instructor's create form.
// The create API runs the task's validateConfig and then clampConfigToFields
// on whatever the form posts (api/instructor/session/route.ts), so a value
// can change on the way: card sorting raises Max Cards to the smallest cap
// with which all 6 categories are reachable (minimumCardSortingMaxCards).
// The form runs the same two steps when an edit is finished, so the
// instructor sees that value before the session exists, not after.
//
// Relative imports only: the unit tests (tests/effectiveConfig.test.ts)
// import this without the @/ alias.

import { clampConfigToFields, type TaskDefinition } from "./taskMetadata"

type ConfigSource = Pick<TaskDefinition, "configFields" | "validateConfig">

// Writes back only the declared fields whose effective value differs and
// returns `config` itself when there are none, so keys the form does not
// show stay as they are. For every task except card sorting and Letter
// Search this is a no-op on in-range whole numbers (validateConfig is
// idempotent there, checked for every task in the tests); card sorting's Max
// Cards only ever rises, and Letter Search's Frequent Quarter / 24 settles on
// the nearest multiple of 3 (a typed 13 becomes 12).
export function withEffectiveConfig(definition: ConfigSource, config: Record<string, number>): Record<string, number> {
    const effective = clampConfigToFields(definition, definition.validateConfig({ ...config }))
    let next = config
    for (const field of definition.configFields) {
        const value = effective[field.key]
        if (typeof value === "number" && value !== config[field.key]) {
            if (next === config) next = { ...config }
            next[field.key] = value
        }
    }
    return next
}

// Whether one step down from the current value would stick. False when the
// effective value would be the current one again (card sorting's Max Cards
// at the minimum for the chosen criterion), so the form can disable "−"
// instead of offering a button that does nothing.
export function canStepDown(definition: ConfigSource, config: Record<string, number>, fieldKey: string): boolean {
    const field = definition.configFields.find((item) => item.key === fieldKey)
    const current = config[fieldKey]
    if (!field || typeof current !== "number" || !Number.isFinite(current)) return true
    const candidate = Math.max(field.min, Math.round(current - (field.step ?? 1)))
    if (candidate >= current) return false
    return withEffectiveConfig(definition, { ...config, [fieldKey]: candidate })[fieldKey] < current
}

type DefaultsSource = Pick<TaskDefinition, "defaultConfig" | "defaultsFor">

// v0.29.0: the defaults that hold for these settings: the task's default
// settings, with the fields whose default depends on another setting
// (TaskDefinition.defaultsFor: Posner cueing's trial count and SOA follow
// the cue type). The form compares against them (the blue box) and falls
// back to them when a field is left empty.
export function defaultsForConfig(definition: DefaultsSource, config: Record<string, unknown>): Record<string, number> {
    const base = definition.defaultConfig as Record<string, number>
    return definition.defaultsFor ? { ...base, ...definition.defaultsFor(config) } : base
}

// v0.29.0: an edit that changes the defaults of other fields (a new cue
// type) carries along every such field the instructor had left at its old
// default: it takes the new default. A field the instructor set keeps its
// value (the task's validateConfig then raises it to a new minimum, as the
// create route does), and so does the field being edited. `edited` holds
// the values the instructor entered in the form (withEditedSetting): such
// a field gets its entered value back, so a round trip (flash, arrow,
// flash) neither loses a value that happens to equal the other cue type's
// default nor keeps a value the arrow's minimum raised (200 ms, 300 on the
// arrow, 200 again on the flash). Without `edited` a field counts as set
// when it differs from its old default. Returns `next` itself when nothing
// moves; a task without defaultsFor never moves.
export function withDependentDefaults(definition: DefaultsSource, previous: Record<string, number>, next: Record<string, number>, edited?: Readonly<Record<string, number>>): Record<string, number> {
    if (!definition.defaultsFor) return next
    const before = defaultsForConfig(definition, previous)
    const after = defaultsForConfig(definition, next)
    let result = next
    for (const key of Object.keys(after)) {
        if (after[key] === before[key]) continue
        // the field just edited keeps what was entered
        if (next[key] !== previous[key]) continue
        const value = edited && Object.prototype.hasOwnProperty.call(edited, key)
            ? edited[key]
            : previous[key] === before[key] ? after[key] : next[key]
        if (value === result[key]) continue
        if (result === next) result = { ...next }
        result[key] = value
    }
    return result
}

// v0.29.0: the values the instructor entered for a task with dependent
// defaults (withDependentDefaults), after a settled edit of `fieldKey`. A
// value equal to the field's default for these settings counts as left at
// the default (it is dropped), any other value as entered. A task without
// defaultsFor keeps no such record.
export function withEditedSetting(definition: DefaultsSource, edited: Readonly<Record<string, number>> | undefined, config: Record<string, number>, fieldKey: string, value: number): Record<string, number> | undefined {
    if (!definition.defaultsFor) return undefined
    const rest = { ...(edited ?? {}) }
    delete rest[fieldKey]
    return defaultsForConfig(definition, { ...config, [fieldKey]: value })[fieldKey] === value ? rest : { ...rest, [fieldKey]: value }
}
