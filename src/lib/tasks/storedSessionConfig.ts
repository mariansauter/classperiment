// The settings of a STORED session as its runner reads them (v0.25.0).
//
// Runners get the session's raw stored config. The practice blocks that
// v0.25.0 brought to most speeded tasks read a missing practiceTrials as 0
// (clampPracticeTrials(config.practiceTrials, 0)), so a session stored before
// its task had the setting runs without practice. The task's validateConfig,
// on the other hand, fills a missing practiceTrials with the task's default
// (4 for most tasks). Every place that shows, exports, stores or previews the
// settings of a stored session therefore passes its config through this
// helper first: the class CSV, the settings stored with a publication and
// their "standard" comparison, the participant preview of a session and the
// duration estimate of a session.
//
// New sessions, the playground without a session, clones and the codebook's
// defaults keep the task's default and do not use this.
//
// Relative imports only: the unit tests import this module.

import { getTaskDefinition } from "./taskMetadata"

const PRACTICE_KEY = "practiceTrials"

// The tasks whose runner reads a missing practiceTrials through the task's
// own validator, which gives the task's default: their practice block came
// before v0.25.0, and a session without the key ran it. For every other task
// with the setting, a missing key means no practice.
export const PRACTICE_DEFAULT_WHEN_MISSING: ReadonlySet<string> = new Set([
    "card_sorting",
    "location_probability",
    "posner_cueing",
    "redundant_target",
    "visual_search_2afc"
])

function asRecord(value: unknown): Record<string, unknown> | null {
    return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null
}

// A copy of the stored config with practiceTrials 0 when the task has that
// setting, its runner reads a missing value as 0 and the config has no such
// key; otherwise a copy of the config as it is. Not a record (no config at
// all) counts as an empty config. An unknown task gets its config back
// unchanged in the same way.
export function storedSessionConfig(taskName: string, config: unknown): Record<string, unknown> {
    const source = { ...(asRecord(config) ?? {}) }
    const definition = getTaskDefinition(taskName)
    if (!definition || PRACTICE_DEFAULT_WHEN_MISSING.has(taskName)) return source
    if (Object.prototype.hasOwnProperty.call(source, PRACTICE_KEY)) return source
    if (!definition.configFields.some((field) => field.key === PRACTICE_KEY)) return source
    return { ...source, [PRACTICE_KEY]: 0 }
}
