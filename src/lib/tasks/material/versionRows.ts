// The runs per recorded material version and the mixed-material warning for
// the word tasks without a methods block of their own (Batch 11, review F1:
// affective_priming, iat_flowers_insects, font_size_jol). Since Batch 11 an
// English page runs English words there, so a class can hold runs with two
// word sets, and the class figures pool them. A run's version is the one it
// recorded (versionField: materialVersion, materialSet or poolVersion); a run
// without a version, or with one this build does not list, used the German
// set (fallbackVersion), as fsjMaterialOfVersion reads it.
//
// Only the counted runs decide (the ones the class figures pool). The rows
// and the warning appear only when those runs carry at least two versions;
// with one version the block holds nothing, and the snapshot builder leaves
// it out altogether (omitWhenEmpty), so such a class looks exactly as
// before. One label key with the version as a parameter, one warning key
// shared by the three tasks. Relative imports only.

import type { PresenterRuns, PresenterTaskDefinition } from "../instructorPresenter"
import { countValue, LABEL_PREFIX } from "../presenterKit"
import { materialSpecOf } from "./resolve"

export const MATERIAL_VERSION_RUNS_LABEL_KEY = "pages.instructorSession.results.presenter.labels.materialVersionRuns"
export const MIXED_WORD_SETS_WARNING_KEY = "pages.instructorSession.results.presenter.methodsWarnings.wordSets_mixedLanguages"

type MethodsDefinition = NonNullable<PresenterTaskDefinition["methods"]>

// the version a run used: its recorded one when the task lists it, else the German set
export function recordedMaterialVersion(summary: Record<string, unknown>, versionField: string, versions: readonly string[], fallbackVersion: string): string {
    const value = summary[versionField]
    return typeof value === "string" && versions.includes(value) ? value : fallbackVersion
}

// the methods block of such a task: a row per version present (only in a
// class with two or more versions) and the warning; absent otherwise
export function materialVersionMethods(taskName: string, versionField: string, fallbackVersion: string): MethodsDefinition {
    const versions = materialSpecOf(taskName)?.versions ?? []
    if (!versions.includes(fallbackVersion)) throw new Error(`${taskName}: the fallback version ${fallbackVersion} is not one of the task's versions`)
    const versionOf = (summary: Record<string, unknown>) => recordedMaterialVersion(summary, versionField, versions, fallbackVersion)
    const runsWith = (runs: PresenterRuns, version: string) => runs.counted.filter((summary) => versionOf(summary) === version).length
    const mixed = (runs: PresenterRuns) => new Set(runs.counted.map(versionOf)).size > 1
    return {
        // the title every methods block has ("Methods and counts", the same words in every language)
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.teMethodsTitle`,
        omitWhenEmpty: true,
        rows: versions.map((version) => ({
            id: `runs:${version}`,
            label: `Runs with the material version ${version}`,
            labelKey: MATERIAL_VERSION_RUNS_LABEL_KEY,
            labelValues: { version },
            value: countValue(),
            compute: (runs: PresenterRuns) => ({ amount: runsWith(runs, version) }),
            when: (runs: PresenterRuns) => mixed(runs) && runsWith(runs, version) > 0
        })),
        warnings: [{ id: "mixedLanguages", key: MIXED_WORD_SETS_WARNING_KEY, when: mixed }]
    }
}
