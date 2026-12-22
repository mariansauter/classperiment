// The class result's rows per material language (v0.22.0, Batch 7, module
// B2): presenters used to write a German and an English row by hand ("Runs
// with the German material", "Runs in English"); they now hand one row per
// language and get them back in the order of the task's material languages
// (src/lib/tasks/material/languages.ts). For en and de that is de,
// en: the same two rows in the same order as v0.21. A language the index
// does not list (a row written ahead of the index) is kept after the others,
// so no row disappears.

import type { PresenterGroupTableRowDefinition, PresenterRuns, PresenterTaskDefinition } from "../instructorPresenter"
import type { BaseLocale } from "../../locale/registry"
import { materialLanguagesOf } from "./resolve"

export type PresenterMethodRowDefinition = NonNullable<PresenterTaskDefinition["methods"]>["rows"][number]

export function materialLanguageRows<R>(taskName: string, rows: Readonly<Record<string, R>>): R[] {
    const languages = materialLanguagesOf(taskName)
    const ordered = languages.filter((language) => Object.prototype.hasOwnProperty.call(rows, language))
    const rest = Object.keys(rows).filter((language) => !ordered.includes(language))
    return [...ordered, ...rest].map((language) => rows[language] as R)
}

// the two row types the presenters use (non-generic, so the rows' callbacks
// keep their parameter types from the context)
export function materialLanguageMethodRows(taskName: string, rows: Readonly<Record<string, PresenterMethodRowDefinition>>): PresenterMethodRowDefinition[] {
    return materialLanguageRows(taskName, rows)
}

export function materialLanguageGroupTableRows(taskName: string, rows: Readonly<Record<string, PresenterGroupTableRowDefinition>>): PresenterGroupTableRowDefinition[] {
    return materialLanguageRows(taskName, rows)
}

// v0.26 (LANG-7): the interface language of a run for the methods rows "Runs
// with the German / English interface" (and "Runs in German / English"):
// the page locale the result page records with every run since v0.22
// (uiLocale), else the task's own uiLanguage field. Several runners record
// their material language there (German, else English), so a French page
// counted as English; others record the page locale ("fr"), which fell in
// neither row. German and English pages count as before; every further
// language is "other". Null: the run records neither.
export type RunInterfaceLanguage = BaseLocale | "other"

export function runInterfaceLanguage(summary: Record<string, unknown>): RunInterfaceLanguage | null {
    const recorded = typeof summary.uiLocale === "string" && summary.uiLocale !== "" && summary.uiLocale !== "und" ? summary.uiLocale : summary.uiLanguage
    if (typeof recorded !== "string" || recorded === "") return null
    const base = recorded.split(/[-_]/)[0].toLowerCase()
    return base === "de" ? "de" : base === "en" ? "en" : "other"
}

// the row of the runs with any further interface language, after the German
// and the English row; shown only in a session that has such runs, so a
// class on German and English pages looks as before. runsOf: the runs the
// German and English rows of the task count.
export function otherInterfaceLanguageRow(
    row: { id: string; label: string; labelKey: string },
    runsOf: (runs: PresenterRuns) => ReadonlyArray<Record<string, unknown>>
): PresenterMethodRowDefinition {
    const others = (runs: PresenterRuns) => runsOf(runs).filter((summary) => runInterfaceLanguage(summary) === "other").length
    return { ...row, value: { format: "count" }, compute: (runs) => ({ amount: others(runs) }), when: (runs) => others(runs) > 0 }
}
