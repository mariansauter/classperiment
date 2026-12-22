// The shared types and sentence builders of the codebook's column descriptions
// (v0.26.0): the descriptions live in columnDescriptions.ts and, since the
// round that described the remaining tasks, in descriptions/group<N>.ts; both
// import from here. A builder states a rule that the code of several tasks
// shares; use one only where the task's code really follows that rule.
//
// Relative imports only: the codebook pages and the unit tests read this.

import type { SummaryColumnKind } from "./summaryColumns"

export type ColumnUnit = "ms" | "percent" | "proportion" | "count" | "msPerItem" | "msPerDegree" | "msPerMinute" | "items" | "points"

export interface ColumnDescription {
    en: string
    de: string
    unit?: ColumnUnit
    // where the file's cell differs from the declared type: a percentage the
    // summary keeps as a text with one decimal ("12.5") is a number in the file
    kind?: SummaryColumnKind
}

// the summary function (and helpers) descriptions were checked against, in src/lib/tasks
export interface DescriptionSource {
    file: string
    functions: readonly string[]
    // code of other files in src/lib/tasks that the described values depend
    // on (a shared scoring, a table, thresholds): part of the same fingerprint
    shared?: readonly { file: string; functions: readonly string[] }[]
    fingerprint: string
}

// the descriptions of the column set of one other version of a task
export interface VersionColumnDescriptions {
    source: DescriptionSource
    columns: Readonly<Record<string, ColumnDescription>>
}

export interface TaskColumnDescriptions {
    // the task version the descriptions were checked against
    version: string
    source: DescriptionSource
    columns: Readonly<Record<string, ColumnDescription>>
    // the column sets of the task's other versions, by version: a session
    // with other settings runs them (digit span's one-sequence protocol)
    otherVersions?: Readonly<Record<string, VersionColumnDescriptions>>
}

export type Text = { en: string; de: string }

// the trials a task's values are computed over, as a closing sentence
export const MAIN: Text = { en: "Main trials only; practice trials do not count.", de: "Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht." }
export const ALL: Text = { en: "Over all trials of the run.", de: "Über alle Durchgänge." }
export const AFTER_WARMUP: Text = { en: "Over the trials after the warm-up block.", de: "Über die Durchgänge nach dem Aufwärmblock." }

export function sentence(...parts: string[]): string {
    return parts.filter((part) => part.length > 0).join(" ")
}

export function suspectWarning(ms: number, scope: Text): ColumnDescription {
    return {
        en: sentence(`true when more than 10% of the trials had a response faster than ${ms} ms (too fast to be a real reaction), else false.`, scope.en),
        de: sentence(`true, wenn in mehr als 10 % der Durchgänge schneller als ${ms} ms geantwortet wurde (zu schnell für eine echte Reaktion), sonst false.`, scope.de)
    }
}

export const SUSPECT_NOT_CHECKED: ColumnDescription = {
    en: "Always false: this task does not check for too fast responses.",
    de: "Immer false: Diese Aufgabe prüft nicht auf zu schnelle Antworten."
}

export function timeoutWarning(scope: Text, trials?: Text): ColumnDescription {
    return {
        en: sentence(`true when more than 10% of the ${trials?.en ?? "trials"} ended without a response in time, else false.`, scope.en),
        de: sentence(`true, wenn mehr als 10 % der ${trials?.de ?? "Durchgänge"} ohne Antwort in der vorgegebenen Zeit endeten, sonst false.`, scope.de)
    }
}

export function suspectCount(ms: number, scope: Text): ColumnDescription {
    return {
        en: sentence(`Number of trials with a response faster than ${ms} ms.`, scope.en),
        de: sentence(`Anzahl der Durchgänge mit einer Antwort schneller als ${ms} ms.`, scope.de),
        unit: "count"
    }
}

export function timeoutRate(scope: Text): ColumnDescription {
    return {
        en: sentence("Share of the trials without a response in time, in percent (whole number).", scope.en),
        de: sentence("Anteil der Durchgänge ohne Antwort in der vorgegebenen Zeit, in Prozent (ganze Zahl).", scope.de),
        unit: "percent"
    }
}

// the median RT of the correct trials of one condition
export function medianRt(condition: Text, ms: number, scope: Text): ColumnDescription {
    return {
        en: sentence(`Median reaction time, ${condition.en}. Correct responses only, without timeouts and responses under ${ms} ms.`, scope.en, "Empty when there is no such response."),
        de: sentence(`Median der Reaktionszeit, ${condition.de}. Nur richtige Antworten, ohne Zeitüberschreitungen und Antworten unter ${ms} ms.`, scope.de, "Leer, wenn es keine solche Antwort gibt."),
        unit: "ms"
    }
}

// the median RT of all responses in time of one condition, correct or not
export function medianRtAnyAnswer(condition: Text, ms: number, scope: Text): ColumnDescription {
    return {
        en: sentence(`Median reaction time, ${condition.en}. Every response in time and not faster than ${ms} ms, correct or not.`, scope.en, "Empty when there is no such response."),
        de: sentence(`Median der Reaktionszeit, ${condition.de}. Alle Antworten in der Zeit und nicht schneller als ${ms} ms, richtig oder falsch.`, scope.de, "Leer, wenn es keine solche Antwort gibt."),
        unit: "ms"
    }
}

// the share of the trials of one condition answered wrongly, kept as a text with one decimal
export function errorPercent(condition: Text, scope: Text): ColumnDescription {
    return {
        en: sentence(`Error rate, ${condition.en}: the share of trials not answered correctly (a wrong response or none in time), in percent with one decimal; 0.0 when there is no such trial.`, scope.en),
        de: sentence(`Fehlerrate, ${condition.de}: Anteil der nicht richtig beantworteten Durchgänge (falsche Antwort oder keine in der Zeit), in Prozent mit einer Nachkommastelle; 0.0, wenn es keinen solchen Durchgang gibt.`, scope.de),
        unit: "percent",
        kind: "number"
    }
}

// the share of the trials of one condition answered correctly, a whole percentage
export function accuracyPercent(condition: Text, scope: Text, options: { timeouts: "error" | "left out"; ms?: number; empty: "zero" | "empty" }): ColumnDescription {
    const timeoutsEn = options.timeouts === "error"
        ? "a trial without a response in time counts as an error"
        : `trials without a response in time${options.ms ? ` or with one faster than ${options.ms} ms` : ""} are left out`
    const timeoutsDe = options.timeouts === "error"
        ? "ein Durchgang ohne Antwort in der Zeit zählt als Fehler"
        : `Durchgänge ohne Antwort in der Zeit${options.ms ? ` oder mit einer schneller als ${options.ms} ms` : ""} zählen nicht`
    return {
        en: sentence(`Accuracy, ${condition.en}: the share of trials answered correctly, in percent (whole number); ${timeoutsEn}.`, scope.en, options.empty === "zero" ? "0 when there is no such trial." : "Empty when there is no such trial."),
        de: sentence(`Trefferquote, ${condition.de}: Anteil der richtig beantworteten Durchgänge, in Prozent (ganze Zahl); ${timeoutsDe}.`, scope.de, options.empty === "zero" ? "0, wenn es keinen solchen Durchgang gibt." : "Leer, wenn es keinen solchen Durchgang gibt."),
        unit: "percent"
    }
}

// a difference of two medians
export function difference(en: string, de: string): ColumnDescription {
    return {
        en: `${en} Positive: the second condition is faster. Empty when one of the two medians is missing.`,
        de: `${de} Positiv: die zweite Bedingung ist schneller. Leer, wenn einer der beiden Mediane fehlt.`,
        unit: "ms"
    }
}

// d' and the rates it comes from (signal detection, n-back, rapid visual processing)
export function dPrime(extra: Text): ColumnDescription {
    return {
        en: sentence("Sensitivity d′: z(hit rate) minus z(false-alarm rate), two decimals. Both rates with the log-linear correction (Hautus, 1995) before the z transform: 0.5 is added to the hits and to the false alarms, 1 to the number of trials each rate is taken over, on every run. The hitRate and falseAlarmRate columns stay the uncorrected rates.", extra.en),
        de: sentence("Sensitivität d′: z(Trefferrate) minus z(Falsch-Alarm-Rate), zwei Nachkommastellen. Beide Raten vor der z-Transformation mit der log-linearen Korrektur (Hautus, 1995): Zu den Treffern und zu den falschen Alarmen wird 0,5 addiert, zur Zahl der Durchgänge, über die die Rate berechnet wird, 1, in jedem Durchlauf. Die Spalten hitRate und falseAlarmRate bleiben die unkorrigierten Raten.", extra.de)
    }
}

export const NOT_USED: ColumnDescription = { en: "Not used in this version: always empty.", de: "In dieser Version nicht verwendet: immer leer." }

export const CONGRUENT_ERR = { en: "congruent trials", de: "kongruente Durchgänge" }
export const INCONGRUENT_ERR = { en: "incongruent trials", de: "inkongruente Durchgänge" }
