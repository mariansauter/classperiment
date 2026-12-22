// The trial file of a task (v0.32.0, a lecturer's wish): a second download
// beside the class CSV with one row per person and main trial, for analyses
// of the raw data (the colour report: a mixture model of the errors after
// Zhang and Luck, 2008, needs the signed error of every trial). The class
// CSV keeps its columns: the trial file is read back from a run's summary
// (its compact per-trial strings, and the seed that rebuilds the stimuli),
// so nothing new is measured, sent or stored.
//
// Shared by the server (src/lib/server/trialCsv.ts writes the file), the
// dashboard (the second download button appears for a task with an entry
// here) and the codebook page (the columns with their descriptions).
// Relative imports only: the unit tests read this module.

import { colorReportTrialRows } from "./colorReportLogic"

export type TrialFileColumnKind = "number" | "text" | "boolean"

export interface TrialFileColumn {
    key: string
    kind: TrialFileColumnKind
    unit?: "ms"
    description: { en: string; de: string }
}

export interface TrialFileDefinition {
    // the task's own columns, after the leading ones
    columns: readonly TrialFileColumn[]
    // the rows of one run, in the order shown, with exactly the columns' keys
    rows: (summary: Record<string, unknown>) => Array<Record<string, unknown>>
}

// the columns every trial file starts with
export const TRIAL_FILE_LEADING_COLUMNS: readonly TrialFileColumn[] = [
    { key: "task", kind: "text", description: { en: "The task's internal name.", de: "Der interne Name der Aufgabe." } },
    { key: "task_version", kind: "text", description: { en: "The task version of the run.", de: "Die Aufgabenversion des Durchlaufs." } },
    { key: "app_version", kind: "text", description: { en: "The version of the app that wrote the file.", de: "Die Version der App, die die Datei geschrieben hat." } },
    {
        key: "participant",
        kind: "text",
        description: {
            en: "The running label of the person, the same as in the class CSV of this session (P001, P002, ...), in the order of submission. It identifies no device and no person.",
            de: "Die laufende Kennung der Person, dieselbe wie in der Klassen-CSV dieser Sitzung (P001, P002, ...), in der Reihenfolge der Abgabe. Sie bezeichnet weder ein Gerät noch eine Person."
        }
    },
    {
        key: "repeat",
        kind: "boolean",
        description: {
            en: "true for the trials of a repeated run on the same device (kept apart from the class result), else false.",
            de: "true für die Durchgänge eines wiederholten Durchlaufs auf demselben Gerät (vom Klassenergebnis getrennt), sonst false."
        }
    },
    {
        key: "in_class_result",
        kind: "boolean",
        description: {
            en: "true when the run counts in the class result, as in the class CSV.",
            de: "true, wenn der Durchlauf im Klassenergebnis zählt, wie in der Klassen-CSV."
        }
    }
]

// only in the file of a rehearsal session, after participant
export const TRIAL_FILE_SIMULATED_COLUMN: TrialFileColumn = {
    key: "simulated",
    kind: "boolean",
    description: {
        en: "Only in the file of a rehearsal: true for a simulated student. Such rows repeat the trials of the lecturer's own test run and are no data.",
        de: "Nur in der Datei einer Probe: true für simulierte Studierende. Solche Zeilen wiederholen die Durchgänge des eigenen Testlaufs der Lehrperson und sind keine Daten."
    }
}

const COLOR_REPORT_COLUMNS: readonly TrialFileColumn[] = [
    { key: "trial", kind: "number", description: { en: "The main trial in the order shown, from 1.", de: "Der Hauptdurchgang in der gezeigten Reihenfolge, ab 1." } },
    { key: "block", kind: "number", description: { en: "The block of the trial, 1 or 2.", de: "Der Block des Durchgangs, 1 oder 2." } },
    { key: "load", kind: "number", description: { en: "The number of coloured squares shown.", de: "Die Zahl der gezeigten farbigen Quadrate." } },
    {
        key: "target_position",
        kind: "number",
        description: {
            en: "The place of the square that was asked for: 1 to 8 on a circle, 1 at the top, clockwise.",
            de: "Der Platz des abgefragten Quadrats: 1 bis 8 auf einem Kreis, 1 oben, im Uhrzeigersinn."
        }
    },
    {
        key: "target_angle",
        kind: "number",
        description: {
            en: "The colour of that square as its angle on the colour circle (an even number from 0 to 358 degrees).",
            de: "Die Farbe dieses Quadrats als Winkel auf dem Farbkreis (eine gerade Zahl von 0 bis 358 Grad)."
        }
    },
    {
        key: "response_angle",
        kind: "number",
        description: {
            en: "The confirmed colour as its angle on the colour circle; empty without a confirmed colour.",
            de: "Die bestätigte Farbe als Winkel auf dem Farbkreis; leer ohne bestätigte Farbe."
        }
    },
    {
        key: "signed_error",
        kind: "number",
        description: {
            en: "The answer minus the target on the colour circle by the shortest way, in degrees from -180 to 179; empty without a confirmed colour. The values a mixture model of the errors is fitted to.",
            de: "Antwort minus Ziel auf dem Farbkreis auf dem kürzesten Weg, in Grad von -180 bis 179; leer ohne bestätigte Farbe. An diese Werte lässt sich ein Mischmodell der Fehler anpassen."
        }
    },
    { key: "abs_error", kind: "number", description: { en: "The size of signed_error, 0 to 180 degrees.", de: "Der Betrag von signed_error, 0 bis 180 Grad." } },
    {
        key: "quality",
        kind: "text",
        description: {
            en: "v (valid), o (no colour confirmed in time), h (page hidden), g (size or orientation changed), z (zoom changed), f (a stalled frame while the squares were shown), d (the squares' duration off by more than a frame).",
            de: "v (gültig), o (keine Farbe rechtzeitig bestätigt), h (Seite verdeckt), g (Größe oder Ausrichtung geändert), z (Zoom geändert), f (ein Bildwechsel blieb hängen, während die Quadrate zu sehen waren), d (Dauer der Quadrate um mehr als einen Bildwechsel daneben)."
        }
    },
    {
        key: "valid",
        kind: "boolean",
        description: {
            en: "true for a trial that enters the person's values (quality v), else false. Use only these rows for a model.",
            de: "true für einen Durchgang, der in die Werte der Person eingeht (quality v), sonst false. Für ein Modell nur diese Zeilen verwenden."
        }
    },
    {
        key: "confirm_ms",
        kind: "number",
        unit: "ms",
        description: {
            en: "The time from the appearance of the colour circle to the confirmed answer; empty unless the trial is valid.",
            de: "Die Zeit vom Erscheinen des Farbkreises bis zur bestätigten Antwort; leer, wenn der Durchgang nicht gültig ist."
        }
    },
    {
        key: "first_select_ms",
        kind: "number",
        unit: "ms",
        description: {
            en: "The time from the appearance of the colour circle to the first selected colour; empty without a selection.",
            de: "Die Zeit vom Erscheinen des Farbkreises bis zur ersten gewählten Farbe; leer ohne Auswahl."
        }
    },
    {
        key: "array_ms",
        kind: "number",
        unit: "ms",
        description: {
            en: "The measured time the squares were shown; empty when it was not measured.",
            de: "Die gemessene Zeit, die die Quadrate zu sehen waren; leer, wenn sie nicht gemessen wurde."
        }
    }
]

export const TRIAL_FILES: Record<string, TrialFileDefinition> = {
    color_report: {
        columns: COLOR_REPORT_COLUMNS,
        rows: (summary) => colorReportTrialRows(summary).map((row) => ({
            trial: row.trial,
            block: row.block,
            load: row.load,
            target_position: row.targetPosition,
            target_angle: row.targetAngle,
            response_angle: row.responseAngle,
            signed_error: row.signedError,
            abs_error: row.absError,
            quality: row.quality,
            valid: row.valid ? "true" : "false",
            confirm_ms: row.confirmMs,
            first_select_ms: row.firstSelectMs,
            array_ms: row.arrayMs
        }))
    }
}

export function trialFileOf(taskName: string): TrialFileDefinition | undefined {
    return Object.prototype.hasOwnProperty.call(TRIAL_FILES, taskName) ? TRIAL_FILES[taskName] : undefined
}

export function hasTrialFile(taskName: string | null | undefined): boolean {
    return typeof taskName === "string" && trialFileOf(taskName) !== undefined
}
