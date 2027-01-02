// The columns of the class CSV that mean the same in every task (v0.25.0,
// owner decisions 1 and 2), in the order of the file, for the codebook page
// (/<locale>/codebook). The texts are in English and German; the page shows
// the English text in every other language and says so. Each definition was
// written from the code that fills the column: src/lib/server/sessionCsv.ts,
// the class result rule (src/lib/classResultRows.ts, qualityExclusion.ts), the
// summary payload of the result page (quality, sentAtIso) and the device class
// (src/lib/deviceClass.ts).
//
// tests/codebookPages.test.ts checks that this list names every fixed column
// the export module writes, in its order.
//
// Relative imports only: the pages and the unit tests read this module.

import type { SummaryColumnKind } from "./summaryColumns"
import type { ColumnUnit } from "./columnDescriptions"

export interface GenericColumn {
    // the column's name in the file; a name ending in "_" is a prefix (one
    // column per factor or setting)
    name: string
    kind: SummaryColumnKind
    unit?: ColumnUnit
    // "testSessions": only in the file of a test session; "assignment": only
    // with a random assignment; "afterReveal": only for a task that closes
    // at the reveal; "settings": only for a task with settings
    onlyIn?: "testSessions" | "assignment" | "afterReveal" | "settings"
    en: string
    de: string
}

export const GENERIC_COLUMNS: readonly GenericColumn[] = [
    {
        name: "task",
        kind: "text",
        en: "The task's internal name, the same on every row (for example stroop_short). It is also the last part of the address of the task's codebook page.",
        de: "Der interne Name der Aufgabe, in jeder Zeile gleich (zum Beispiel stroop_short). Er ist auch der letzte Teil der Adresse der Codebuch-Seite der Aufgabe."
    },
    {
        name: "task_version",
        kind: "text",
        en: "The version of the task the row's values were computed with, as the student's page sent it. The server accepts a run only in the version of its session, so the value is the same on every row. Values of two versions of a task are not comparable: a new version can change what a column means.",
        de: "Die Version der Aufgabe, mit der die Werte der Zeile berechnet wurden, so wie die Seite der Studierenden sie mitgeschickt hat. Der Server nimmt einen Durchlauf nur in der Version seiner Sitzung an, deshalb steht in jeder Zeile derselbe Wert. Werte zweier Versionen einer Aufgabe sind nicht vergleichbar: Eine neue Version kann ändern, was eine Spalte bedeutet."
    },
    {
        name: "app_version",
        kind: "text",
        en: "The version of Classperiment that wrote the file (the server's version at the time of the download), the same on every row. A run does not record the version of the page the student used, so this is not necessarily that version.",
        de: "Die Version von Classperiment, die die Datei geschrieben hat (die Version des Servers beim Herunterladen), in jeder Zeile gleich. Ein Durchlauf speichert nicht, mit welcher Version die Seite der Studierenden lief; es ist also nicht unbedingt diese Version."
    },
    {
        name: "participant",
        kind: "text",
        en: "A pseudonym: P001, P002 and so on, numbered by the time the runs were sent (submittedAtIso). It is numbered anew for each download and identifies no one. A repeated run by the same device follows that device's first row, under the same pseudonym.",
        de: "Ein Pseudonym: P001, P002 und so weiter, nummeriert nach dem Zeitpunkt, zu dem die Durchläufe gesendet wurden (submittedAtIso). Es wird bei jedem Herunterladen neu vergeben und identifiziert niemanden. Ein wiederholter Durchlauf desselben Geräts steht direkt nach der ersten Zeile dieses Geräts, unter demselben Pseudonym."
    },
    {
        name: "submittedAtIso",
        kind: "text",
        en: "When the student's device sent the run, by the device's own clock, as an ISO 8601 time in UTC (for example 2026-11-14T09:15:02.123Z).",
        de: "Wann das Gerät der Studierenden den Durchlauf gesendet hat, nach der Uhr des Geräts, als ISO-8601-Zeit in UTC (zum Beispiel 2026-11-14T09:15:02.123Z)."
    },
    {
        name: "simulated",
        kind: "boolean",
        onlyIn: "testSessions",
        en: "Only in the file of a test session (its file name starts with classperiment_TESTDATA_): true for a row made by the class simulator, false for a real run.",
        de: "Nur in der Datei einer Testsitzung (ihr Dateiname beginnt mit classperiment_TESTDATA_): true für eine Zeile des Klassensimulators, false für einen echten Durchlauf."
    },
    {
        name: "assigned_",
        kind: "text",
        onlyIn: "assignment",
        en: "Only when the task assigns students at random (to a condition, or to a counterbalanced material, order or side): one column per factor, named assigned_ and the factor, with the level the student was assigned. The task's codebook page lists its factors.",
        de: "Nur wenn die Aufgabe die Studierenden zufällig zuteilt (einer Bedingung oder einem ausbalancierten Material, einer Reihenfolge oder Seite): eine Spalte je Faktor, benannt mit assigned_ und dem Faktor, mit der Stufe, der die Person zugeteilt wurde. Die Codebuch-Seite der Aufgabe nennt ihre Faktoren."
    },
    {
        name: "device_class",
        kind: "text",
        en: "The kind of device of the run: laptop (also desktop computers), phone, tablet or unknown.",
        de: "Die Art des Geräts: laptop (auch Desktop-Rechner), phone, tablet oder unknown."
    },
    {
        name: "after_reveal",
        kind: "boolean",
        onlyIn: "afterReveal",
        en: "Only for a task whose class result would give its hypothesis away to students who are still working: true when the run arrived after the first reveal of the class result. Such rows are stored and exported but left out of the class result.",
        de: "Nur bei einer Aufgabe, deren Klassenergebnis Studierenden, die noch arbeiten, die Hypothese verraten würde: true, wenn der Durchlauf nach der ersten Freigabe der Ergebnisse ankam. Solche Zeilen werden gespeichert und exportiert, zählen aber nicht zum Klassenergebnis."
    },
    {
        name: "in_class_result",
        kind: "boolean",
        en: "true when the row counts in the class result the dashboard shows: it is not a repeated run, did not arrive after the reveal of a task that closes at the reveal, and is not excluded for quality (more than half of the trials too fast or without a response in time, or the task excluded the run itself). The class result is computed from the true rows. A true row whose main value for the figure is empty is counted on the dashboard as finished without a valid value, so the dashboard can show fewer valid values than there are true rows.",
        de: "true, wenn die Zeile zum Klassenergebnis zählt, das das Dashboard zeigt: kein wiederholter Durchlauf, nicht nach der Freigabe der Ergebnisse angekommen (bei Aufgaben, deren Freigabe die Erhebung schließt) und nicht wegen der Qualität ausgeschlossen (mehr als die Hälfte der Durchgänge zu schnell oder ohne Antwort in der Zeit, oder die Aufgabe hat den Durchlauf selbst ausgeschlossen). Das Klassenergebnis wird aus den Zeilen mit true berechnet. Eine Zeile mit true, deren Hauptwert für die Grafik leer ist, zählt im Dashboard als abgeschlossen ohne gültigen Wert. Das Dashboard kann deshalb weniger gültige Werte zeigen, als es Zeilen mit true gibt."
    },
    {
        name: "ui_locale",
        kind: "text",
        en: "The language of the page the student ran the task on (en, de, fr, es, it, pt-BR, pl, ja, tr or hu), as the run recorded it. Empty when the run recorded none: runs sent before Classperiment 0.23, and a summary that already had the most keys a run may send (64).",
        de: "Die Sprache der Seite, auf der die Aufgabe lief (en, de, fr, es, it, pt-BR, pl, ja, tr oder hu), so wie der Durchlauf sie gespeichert hat. Leer, wenn der Durchlauf keine gespeichert hat: Durchläufe, die vor Classperiment 0.23 gesendet wurden, und eine Zusammenfassung, die schon die größte erlaubte Zahl von Schlüsseln (64) hatte."
    },
    {
        name: "material_language",
        kind: "text",
        en: "The language of the task's material in the run (zxx: material without language, such as shapes or digits). It can differ from ui_locale when the task has no material in the page's language. Empty in the same cases as ui_locale.",
        de: "Die Sprache des Materials der Aufgabe im Durchlauf (zxx: Material ohne Sprache, etwa Formen oder Ziffern). Sie kann von ui_locale abweichen, wenn die Aufgabe kein Material in der Sprache der Seite hat. Leer in denselben Fällen wie ui_locale."
    },
    {
        name: "quality_suspectRate",
        kind: "number",
        unit: "proportion",
        en: "The task's count of too fast responses (suspectCount) divided by quality_completedTrials, as a proportion from 0 to 1; 0 when the task counts none. Above 0.5 the row does not count in the class result.",
        de: "Die Zahl der zu schnellen Antworten der Aufgabe (suspectCount) geteilt durch quality_completedTrials, als Anteil von 0 bis 1; 0, wenn die Aufgabe keine zählt. Über 0,5 zählt die Zeile nicht zum Klassenergebnis."
    },
    {
        name: "quality_timeoutRate",
        kind: "number",
        unit: "proportion",
        en: "The task's timeoutRate (in percent) divided by 100, as a proportion from 0 to 1; 0 when the task reports none. Above 0.5 the row does not count in the class result.",
        de: "Die timeoutRate der Aufgabe (in Prozent) geteilt durch 100, als Anteil von 0 bis 1; 0, wenn die Aufgabe keine meldet. Über 0,5 zählt die Zeile nicht zum Klassenergebnis."
    },
    {
        name: "quality_completedTrials",
        kind: "number",
        unit: "count",
        en: "The number of scored trials of the run: practice trials do not count.",
        de: "Die Zahl der gewerteten Durchgänge des Durchlaufs: Übungsdurchgänge zählen nicht."
    },
    {
        name: "quality_focusLostRate",
        kind: "number",
        unit: "proportion",
        en: "How often the task noticed that the page lost focus or was hidden during the run, divided by quality_completedTrials; 0 when the task does not count it.",
        de: "Wie oft die Aufgabe bemerkt hat, dass die Seite während des Durchlaufs den Fokus verlor oder verdeckt war, geteilt durch quality_completedTrials; 0, wenn die Aufgabe das nicht zählt."
    },
    {
        name: "quality_isLowPrecision",
        kind: "boolean",
        en: "true when the page was narrower than 768 pixels or the browser reported itself as a mobile browser: a hint that reaction times may be less precise.",
        de: "true, wenn die Seite schmaler als 768 Pixel war oder der Browser sich als mobiler Browser meldete: ein Hinweis, dass die Reaktionszeiten weniger genau sein können."
    },
    {
        name: "setting_",
        kind: "number",
        onlyIn: "settings",
        en: "One column per setting of the task, named setting_ and the setting, at the end of each row: the value the session ran with, as stored when it was created and checked against the allowed range, the same on every row. For a setting the task gained after the session was created, the default the task uses, except practice trials: a session created before its task offered them ran without practice, so the value is 0.",
        de: "Eine Spalte je Einstellung der Aufgabe, benannt mit setting_ und der Einstellung, am Ende jeder Zeile: der Wert, mit dem die Sitzung lief, so wie er beim Anlegen gespeichert und gegen den erlaubten Bereich geprüft wurde, in jeder Zeile gleich. Für eine Einstellung, die die Aufgabe erst nach dem Anlegen der Sitzung bekam, der Standardwert der Aufgabe, außer bei den Übungsdurchgängen: Eine Sitzung, die angelegt wurde, bevor ihre Aufgabe Übungsdurchgänge hatte, lief ohne Übung, deshalb steht dort 0."
    }
]

// the place of the task's summary columns: after this column, before the first quality_ column
export const SUMMARY_COLUMNS_AFTER = "material_language"
