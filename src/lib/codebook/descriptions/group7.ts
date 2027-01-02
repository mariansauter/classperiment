// Column descriptions of the codebook, group 7 of round v0.26. Same rules as
// columnDescriptions.ts: every description is written from the code that
// computes the value, `source` names that code, and tests/codebook.test.ts
// keeps version and fingerprint in step.

import { MAIN, SUSPECT_NOT_CHECKED, type ColumnDescription, type TaskColumnDescriptions, type VersionColumnDescriptions } from "../descriptionHelpers"

// --- sperling_partial_report ---------------------------------------------------

// a main trial is technically invalid when the page was hidden, the view
// changed before the end of the cue, or the field or the cue missed its frames
const SPR_VALID = {
    en: "Technically valid: a main trial that was not voided by a hidden page, a change of the window, the stimulus area, the zoom or the orientation before the end of the cue, or a timing fault of the field or the cue.",
    de: "Technisch gültig: ein Hauptdurchgang, der nicht durch eine verborgene Seite, eine Änderung von Fenster, Reizfläche, Zoom oder Ausrichtung vor dem Ende des Hinweises oder einen Zeitfehler von Feld oder Hinweis ungültig wurde."
}

function sprRowRate(delayEn: string, delayDe: string, rowEn: string, rowDe: string): ColumnDescription {
    return {
        en: `Letters at their original position, ${delayEn}, ${rowEn} queried: the correct positions over all positions (4 per trial, 3 in a 3 x 3 field) of the technically valid main trials of that cue time and row, in percent with one decimal. "?" and empty positions count as wrong. Empty when that cue time and row have no technically valid trial.`,
        de: `Buchstaben an der ursprünglichen Position, ${delayDe}, ${rowDe} abgefragt: richtige Positionen über alle Positionen (4 je Durchgang, 3 im 3 x 3 Feld) der technisch gültigen Hauptdurchgänge dieser Hinweiszeit und Zeile, in Prozent mit einer Nachkommastelle. \"?\" und leere Positionen zählen als falsch. Leer, wenn diese Hinweiszeit und Zeile keinen technisch gültigen Durchgang haben.`,
        unit: "percent"
    }
}

const SPR_CELL_ORDER = {
    en: "Six values separated by \"|\" in the order immediate cue top, middle, bottom row, delayed cue top, middle, bottom row.",
    de: "Sechs Werte, getrennt durch \"|\", in der Reihenfolge sofortiger Hinweis obere, mittlere, untere Zeile, verzögerter Hinweis obere, mittlere, untere Zeile."
}

const SPR_BY_DELAY = {
    en: "Two counts separated by \"|\": immediate cue, then delayed cue.",
    de: "Zwei Anzahlen, getrennt durch \"|\": zuerst sofortiger, dann verzögerter Hinweis."
}

const SPR_SEGMENT_ORDER = {
    en: "Four values separated by \"|\" for the practice, block 1, block 2 and block 3, each from the last measurement of that part that let it start; x where the part has no such measurement.",
    de: "Vier Werte, getrennt durch \"|\", für die Übung, Block 1, Block 2 und Block 3, jeweils aus der letzten Messung dieses Teils, nach der er starten durfte; x, wo der Teil keine solche Messung hat."
}

const SPERLING: TaskColumnDescriptions = {
    version: "1.0",
    source: { file: "sperlingLogic.ts", functions: ["computeSperlingSummary", "scoreCells", "isEvaluable", "delayAccuracy", "buildSperlingTrialRecord", "scoreSlots", "validityCodeOf", "responseCodeOf", "planCodeOf", "checkSperlingPresentation", "recipeField", "refreshTooSlow", "percentOrNull", "joinPipe"], fingerprint: "9c27b035" },
    columns: {
        accImmediatePct: {
            en: `Accuracy with the immediate cue: the unweighted mean of the three row rates immTopPct, immMiddlePct and immBottomPct (each unrounded), in percent with one decimal. A letter counts only at its original position. Empty when one of the three rows has no technically valid trial. ${MAIN.en}`,
            de: `Trefferquote mit sofortigem Hinweis: ungewichteter Mittelwert der drei Zeilenwerte immTopPct, immMiddlePct und immBottomPct (jeweils ungerundet), in Prozent mit einer Nachkommastelle. Ein Buchstabe zählt nur an seiner ursprünglichen Position. Leer, wenn eine der drei Zeilen keinen technisch gültigen Durchgang hat. ${MAIN.de}`,
            unit: "percent"
        },
        accDelayedPct: {
            en: `The same accuracy with the delayed cue (1000 ms after the field), from delTopPct, delMiddlePct and delBottomPct. ${MAIN.en}`,
            de: `Dieselbe Trefferquote mit verzögertem Hinweis (1000 ms nach dem Feld), aus delTopPct, delMiddlePct und delBottomPct. ${MAIN.de}`,
            unit: "percent"
        },
        cueAdvantagePp: {
            en: "Advantage of the immediate cue: accImmediatePct minus accDelayedPct (the two rounded values), in percentage points with one decimal. Positive: more letters at their position with the immediate cue. Empty unless the run is evaluable, that is at least 12 technically valid main trials per cue time and at least 3 in each row within each cue time (effectReason is then empty).",
            de: "Vorteil des sofortigen Hinweises: accImmediatePct minus accDelayedPct (die beiden gerundeten Werte), in Prozentpunkten mit einer Nachkommastelle. Positiv: mit sofortigem Hinweis mehr Buchstaben an ihrer Position. Leer, außer der Durchlauf ist auswertbar, also mindestens 12 technisch gültige Hauptdurchgänge je Hinweiszeit und mindestens 3 in jeder Zeile innerhalb jeder Hinweiszeit (effectReason ist dann leer)."
        },
        effectReason: {
            en: "Why cueAdvantagePp is empty; empty when the run is evaluable. \"displayTooSlow\": the run ended at the display check (under 49.5 frames per second measured, or no plausible measurement); \"skipped\": the task was skipped before the first main trial; \"endedEarly\": the task was skipped during the main trials; \"tooFewValid\": fewer than 12 technically valid main trials in a cue time or fewer than 3 in a row within a cue time. Checked in this order.",
            de: "Warum cueAdvantagePp leer ist; leer, wenn der Durchlauf auswertbar ist. \"displayTooSlow\": Der Durchlauf endete bei der Bildschirmprüfung (unter 49,5 Bildwechsel pro Sekunde gemessen oder keine plausible Messung); \"skipped\": Die Aufgabe wurde vor dem ersten Hauptdurchgang übersprungen; \"endedEarly\": Die Aufgabe wurde während der Hauptdurchgänge übersprungen; \"tooFewValid\": weniger als 12 technisch gültige Hauptdurchgänge in einer Hinweiszeit oder weniger als 3 in einer Zeile innerhalb einer Hinweiszeit. In dieser Reihenfolge geprüft."
        },
        immTopPct: sprRowRate("immediate cue", "sofortiger Hinweis", "top row", "obere Zeile"),
        immMiddlePct: sprRowRate("immediate cue", "sofortiger Hinweis", "middle row", "mittlere Zeile"),
        immBottomPct: sprRowRate("immediate cue", "sofortiger Hinweis", "bottom row", "untere Zeile"),
        delTopPct: sprRowRate("delayed cue", "verzögerter Hinweis", "top row", "obere Zeile"),
        delMiddlePct: sprRowRate("delayed cue", "verzögerter Hinweis", "middle row", "mittlere Zeile"),
        delBottomPct: sprRowRate("delayed cue", "verzögerter Hinweis", "bottom row", "untere Zeile"),
        validImmediate: {
            en: `Number of technically valid main trials with the immediate cue. ${SPR_VALID.en} Empty when the task was skipped before the first main trial.`,
            de: `Anzahl der technisch gültigen Hauptdurchgänge mit sofortigem Hinweis. ${SPR_VALID.de} Leer, wenn die Aufgabe vor dem ersten Hauptdurchgang übersprungen wurde.`,
            unit: "count"
        },
        validDelayed: {
            en: "The same count for the delayed cue. Empty when the task was skipped before the first main trial.",
            de: "Dieselbe Anzahl für den verzögerten Hinweis. Leer, wenn die Aufgabe vor dem ersten Hauptdurchgang übersprungen wurde.",
            unit: "count"
        },
        validByCell: {
            en: `Technically valid main trials per cue time and queried row, as a text. ${SPR_CELL_ORDER.en}`,
            de: `Technisch gültige Hauptdurchgänge je Hinweiszeit und abgefragter Zeile, als Text. ${SPR_CELL_ORDER.de}`
        },
        correctByCell: {
            en: `Correct positions (letter at its original position) in those trials, as a text. ${SPR_CELL_ORDER.en}`,
            de: `Richtige Positionen (Buchstabe an seiner ursprünglichen Position) in diesen Durchgängen, als Text. ${SPR_CELL_ORDER.de}`
        },
        mainTrials: {
            en: "Number of main trials recorded (36 in a full run; fewer when the task was ended early). Technically invalid trials are included; they are not repeated.",
            de: "Anzahl der aufgezeichneten Hauptdurchgänge (36 in einem vollständigen Durchlauf, weniger bei vorzeitigem Ende). Technisch ungültige Durchgänge zählen mit; sie werden nicht wiederholt.",
            unit: "count"
        },
        validCount: {
            en: `Number of technically valid main trials. ${SPR_VALID.en}`,
            de: `Anzahl der technisch gültigen Hauptdurchgänge. ${SPR_VALID.de}`,
            unit: "count"
        },
        invalidCount: {
            en: "Number of technically invalid main trials: mainTrials minus validCount. They count in no rate.",
            de: "Anzahl der technisch ungültigen Hauptdurchgänge: mainTrials minus validCount. Sie zählen in keiner Quote.",
            unit: "count"
        },
        invalidHidden: {
            en: "Technically invalid main trials because the page was hidden between the fixation and the answer.",
            de: "Technisch ungültige Hauptdurchgänge, weil die Seite zwischen Fixation und Antwort verborgen war.",
            unit: "count"
        },
        invalidGeometry: {
            en: "Technically invalid main trials because the window width, the stimulus area, the orientation, the zoom or the pinch zoom changed between the fixation and the end of the cue.",
            de: "Technisch ungültige Hauptdurchgänge, weil sich Fensterbreite, Reizfläche, Ausrichtung, Zoom oder Fingerzoom zwischen Fixation und Ende des Hinweises änderten.",
            unit: "count"
        },
        invalidTiming: {
            en: "Technically invalid main trials because of a timing fault: a frame interval over 1.5 median frames in the field or at the switch to the cue, the field's measured duration more than one median frame off its plan, or the cue's onset more than one median frame off its plan.",
            de: "Technisch ungültige Hauptdurchgänge wegen eines Zeitfehlers: ein Bildintervall über dem 1,5-Fachen des Median-Bildwechsels im Feld oder beim Wechsel zum Hinweis, die gemessene Felddauer mehr als einen Median-Bildwechsel neben dem Plan oder der Beginn des Hinweises mehr als einen Median-Bildwechsel neben dem Plan.",
            unit: "count"
        },
        technicalByDelay: {
            en: `Technically invalid main trials per cue time, as a text. ${SPR_BY_DELAY.en}`,
            de: `Technisch ungültige Hauptdurchgänge je Hinweiszeit, als Text. ${SPR_BY_DELAY.de}`
        },
        blankByDelay: {
            en: `Technically valid main trials with every position left empty (no letter and no "?"), per cue time, as a text. ${SPR_BY_DELAY.en}`,
            de: `Technisch gültige Hauptdurchgänge, in denen jede Position leer blieb (kein Buchstabe und kein \"?\"), je Hinweiszeit, als Text. ${SPR_BY_DELAY.de}`
        },
        deadlineByDelay: {
            en: `Technically valid main trials in which the answer time ran out before a confirmation, per cue time, as a text. ${SPR_BY_DELAY.en}`,
            de: `Technisch gültige Hauptdurchgänge, in denen die Antwortzeit vor einer Bestätigung ablief, je Hinweiszeit, als Text. ${SPR_BY_DELAY.de}`
        },
        layoutInResponseCount: {
            en: "Technically valid main trials in which the window size, the zoom or the orientation changed while the answer was due (validity r or R). These trials stay valid.",
            de: "Technisch gültige Hauptdurchgänge, in denen sich Fenstergröße, Zoom oder Ausrichtung änderten, während die Antwort fällig war (validity r oder R). Diese Durchgänge bleiben gültig.",
            unit: "count"
        },
        deadlineCount: {
            en: "Technically valid main trials in which the answer time (answerSeconds) ran out before a confirmation; a confirmation after the limit counts the same. The positions set by then are scored; the trial stays in every rate.",
            de: "Technisch gültige Hauptdurchgänge, in denen die Antwortzeit (answerSeconds) vor einer Bestätigung ablief; eine Bestätigung nach der Grenze zählt ebenso. Die bis dahin gesetzten Positionen werden gewertet; der Durchgang bleibt in jeder Quote.",
            unit: "count"
        },
        deadlinePct: {
            en: "deadlineCount as a share of validCount, in percent with one decimal. Empty without a technically valid main trial.",
            de: "deadlineCount als Anteil an validCount, in Prozent mit einer Nachkommastelle. Leer ohne technisch gültigen Hauptdurchgang.",
            unit: "percent"
        },
        blankCount: {
            en: "Technically valid main trials with every position left empty (no letter and no \"?\").",
            de: "Technisch gültige Hauptdurchgänge, in denen jede Position leer blieb (kein Buchstabe und kein \"?\").",
            unit: "count"
        },
        emptySlotCount: {
            en: "Positions left empty (no letter and no \"?\") over all technically valid main trials.",
            de: "Leer gebliebene Positionen (kein Buchstabe und kein \"?\") über alle technisch gültigen Hauptdurchgänge.",
            unit: "count"
        },
        emptySlotPct: {
            en: "emptySlotCount as a share of all positions of the technically valid main trials (4 per trial, 3 in a 3 x 3 field), in percent with one decimal. Empty without a technically valid main trial.",
            de: "emptySlotCount als Anteil an allen Positionen der technisch gültigen Hauptdurchgänge (4 je Durchgang, 3 im 3 x 3 Feld), in Prozent mit einer Nachkommastelle. Leer ohne technisch gültigen Hauptdurchgang.",
            unit: "percent"
        },
        dontKnowSlotCount: {
            en: "Positions answered \"?\" (Don't know) over all technically valid main trials.",
            de: "Mit \"?\" (Weiß ich nicht) beantwortete Positionen über alle technisch gültigen Hauptdurchgänge.",
            unit: "count"
        },
        dontKnowSlotPct: {
            en: "dontKnowSlotCount as a share of all positions of the technically valid main trials, in percent with one decimal. Empty without a technically valid main trial.",
            de: "dontKnowSlotCount als Anteil an allen Positionen der technisch gültigen Hauptdurchgänge, in Prozent mit einer Nachkommastelle. Leer ohne technisch gültigen Hauptdurchgang.",
            unit: "percent"
        },
        confirmMsMedian: {
            en: "Median time from the onset of the answer screen to the confirmation, over the technically valid main trials confirmed within the answer time, whole milliseconds. Empty when there is no such trial.",
            de: "Median der Zeit vom Beginn des Antwortbildschirms bis zur Bestätigung, über die technisch gültigen Hauptdurchgänge, die innerhalb der Antwortzeit bestätigt wurden, in ganzen Millisekunden. Leer, wenn es keinen solchen Durchgang gibt.",
            unit: "ms"
        },
        practiceCorrectSlots: {
            en: "Correct positions (letter at its original position) summed over the practice trials (6 trials, at most 24 positions, 18 in a 3 x 3 field). Technically invalid practice trials are included. 0 without practice trials.",
            de: "Richtige Positionen (Buchstabe an seiner ursprünglichen Position), summiert über die Übungsdurchgänge (6 Durchgänge, höchstens 24 Positionen, 18 im 3 x 3 Feld). Technisch ungültige Übungsdurchgänge zählen mit. 0 ohne Übungsdurchgänge.",
            unit: "count"
        },
        frameMs: {
            en: `The measured median frame interval in milliseconds with two decimals, as a text. ${SPR_SEGMENT_ORDER.en}`,
            de: `Das gemessene Median-Bildintervall in Millisekunden mit zwei Nachkommastellen, als Text. ${SPR_SEGMENT_ORDER.de}`
        },
        fieldFrames: {
            en: `The planned frames of the letter field (the whole number of frames nearest to fieldMsSetting), as a text. ${SPR_SEGMENT_ORDER.en}`,
            de: `Die geplanten Bildwechsel des Buchstabenfelds (die ganze Zahl von Bildwechseln, die fieldMsSetting am nächsten kommt), als Text. ${SPR_SEGMENT_ORDER.de}`
        },
        slowDisplayCount: {
            en: "Number of frame measurements that refused to start a part: fewer than 49.5 frames per second measured, or no plausible measurement.",
            de: "Anzahl der Bildmessungen, nach denen ein Teil nicht starten durfte: weniger als 49,5 Bildwechsel pro Sekunde gemessen oder keine plausible Messung.",
            unit: "count"
        },
        fieldMsMedian: {
            en: "Median of the measured duration of the letter field (from its first frame to the frame of the next screen), over all main trials with a measurement, technically invalid ones included, in milliseconds with one decimal. Empty without a measurement.",
            de: "Median der gemessenen Dauer des Buchstabenfelds (vom ersten Bild bis zum Bild des nächsten Bildschirms), über alle Hauptdurchgänge mit Messung, technisch ungültige eingeschlossen, in Millisekunden mit einer Nachkommastelle. Leer ohne Messung.",
            unit: "ms"
        },
        delayedCueMsMedian: {
            en: "Median of the measured onset of the delayed cue after the end of the field (planned 1000 ms in whole frames), over all delayed main trials with a measurement, technically invalid ones included, in milliseconds with one decimal. Empty without a measurement.",
            de: "Median des gemessenen Beginns des verzögerten Hinweises nach dem Ende des Felds (geplant 1000 ms in ganzen Bildwechseln), über alle verzögerten Hauptdurchgänge mit Messung, technisch ungültige eingeschlossen, in Millisekunden mit einer Nachkommastelle. Leer ohne Messung.",
            unit: "ms"
        },
        baseOrderImmediate: {
            en: "The random order of the 18 letters from which the fields of the immediate cue are built, as one text of 18 letters. The field of shift s holds at grid position p (0 top left, row by row) the letter at place (s + p) mod 18 of this order; the queried row is s mod 3 (0 top).",
            de: "Die zufällige Reihenfolge der 18 Buchstaben, aus der die Felder des sofortigen Hinweises gebildet werden, als ein Text aus 18 Buchstaben. Das Feld der Verschiebung s enthält an Rasterposition p (0 oben links, zeilenweise) den Buchstaben an Stelle (s + p) mod 18 dieser Reihenfolge; abgefragt wird Zeile s mod 3 (0 oben)."
        },
        baseOrderDelayed: {
            en: "The same for the fields of the delayed cue.",
            de: "Dasselbe für die Felder des verzögerten Hinweises."
        },
        trialPlan: {
            en: "The main trials in the order shown, separated by \"|\": per trial I (immediate cue) or D (delayed cue) and the shift with two digits, 00 to 17 (for example \"I07\"). With baseOrderImmediate or baseOrderDelayed the shift gives the whole field and the queried row.",
            de: "Die Hauptdurchgänge in der gezeigten Reihenfolge, getrennt durch \"|\": je Durchgang I (sofortiger Hinweis) oder D (verzögerter Hinweis) und die Verschiebung zweistellig, 00 bis 17 (zum Beispiel \"I07\"). Mit baseOrderImmediate oder baseOrderDelayed ergibt die Verschiebung das ganze Feld und die abgefragte Zeile."
        },
        responses: {
            en: "The answers of the main trials in the order of trialPlan, separated by \"|\": one character per position, left to right (4, or 3 in a 3 x 3 field): the letter entered, ? for Don't know, _ for an empty position; x at every position when the answer screen was never shown.",
            de: "Die Antworten der Hauptdurchgänge in der Reihenfolge von trialPlan, getrennt durch \"|\": ein Zeichen je Position von links nach rechts (4, oder 3 im 3 x 3 Feld): der eingegebene Buchstabe, ? für Weiß ich nicht, _ für eine leere Position; x an jeder Position, wenn der Antwortbildschirm nie erschien."
        },
        validity: {
            en: "One character per main trial in the order of trialPlan, without separator. Valid: v (confirmed in time), e (answer time ran out), r (the window size, zoom or orientation changed while the answer was due), R (the same with the answer time run out). Technically invalid: h (page hidden), g (window size, stimulus area or orientation changed), z (zoom or pinch zoom changed), f (a frame interval over 1.5 median frames in the field or at the switch to the cue), d (the field's duration more than one median frame off), c (the cue's onset more than one median frame off).",
            de: "Ein Zeichen je Hauptdurchgang in der Reihenfolge von trialPlan, ohne Trennzeichen. Gültig: v (rechtzeitig bestätigt), e (Antwortzeit abgelaufen), r (Fenstergröße, Zoom oder Ausrichtung änderten sich, während die Antwort fällig war), R (dasselbe mit abgelaufener Antwortzeit). Technisch ungültig: h (Seite verborgen), g (Fenstergröße, Reizfläche oder Ausrichtung geändert), z (Zoom oder Fingerzoom geändert), f (ein Bildintervall über dem 1,5-Fachen des Median-Bildwechsels im Feld oder beim Wechsel zum Hinweis), d (Felddauer mehr als einen Median-Bildwechsel daneben), c (Beginn des Hinweises mehr als einen Median-Bildwechsel daneben)."
        },
        confirmTimes: {
            en: "The confirmation times of the main trials in the order of trialPlan, separated by commas: whole milliseconds from the onset of the answer screen (capped at 99999) for a technically valid trial confirmed within the answer time, x otherwise.",
            de: "Die Bestätigungszeiten der Hauptdurchgänge in der Reihenfolge von trialPlan, getrennt durch Kommas: ganze Millisekunden ab Beginn des Antwortbildschirms (höchstens 99999) für einen technisch gültigen, innerhalb der Antwortzeit bestätigten Durchgang, sonst x."
        },
        skipped: {
            en: "true when the student skipped the task before the first main trial (also when the run stopped at the display check), else false.",
            de: "true, wenn die Aufgabe vor dem ersten Hauptdurchgang übersprungen wurde (auch wenn der Durchlauf bei der Bildschirmprüfung endete), sonst false."
        },
        endedEarly: {
            en: "true when the student skipped the task after at least one main trial, else false.",
            de: "true, wenn die Aufgabe nach mindestens einem Hauptdurchgang übersprungen wurde, sonst false."
        },
        suspectCount: {
            en: "Always 0: this task does not count too fast responses; its own rule (validImmediate, validDelayed) decides whether a run is evaluated.",
            de: "Immer 0: Diese Aufgabe zählt keine zu schnellen Antworten; ihre eigene Regel (validImmediate, validDelayed) entscheidet, ob ein Durchlauf ausgewertet wird.",
            unit: "count"
        },
        timeoutRate: {
            en: "Always 0: a run-out answer time never removes a trial here (see deadlineCount and deadlinePct).",
            de: "Immer 0: Eine abgelaufene Antwortzeit entfernt hier nie einen Durchgang (siehe deadlineCount und deadlinePct).",
            unit: "percent"
        },
        seed: {
            en: "The seed from which the run's letters and order were drawn; with generatorVersion it rebuilds the material. Empty when the run recorded none.",
            de: "Der Startwert, aus dem Buchstaben und Reihenfolge des Durchlaufs gezogen wurden; mit generatorVersion lässt sich das Material wiederherstellen. Leer, wenn der Durchlauf keinen aufgezeichnet hat."
        },
        generatorVersion: {
            en: "The version of the generator that drew the material from the seed, \"spr-gen-1\".",
            de: "Die Version des Generators, der das Material aus dem Startwert gezogen hat, \"spr-gen-1\"."
        },
        devicePixelRatio: {
            en: "The browser's device pixel ratio at the end of the run, three decimals. Empty when unknown.",
            de: "Das Gerätepixelverhältnis des Browsers am Ende des Durchlaufs, drei Nachkommastellen. Leer, wenn unbekannt."
        },
        uiLanguage: {
            en: "The language code of the interface at the end of the run (for example \"en\", \"de\"). Empty when the run recorded none.",
            de: "Der Sprachcode der Oberfläche am Ende des Durchlaufs (zum Beispiel \"en\", \"de\"). Leer, wenn der Durchlauf keinen aufgezeichnet hat."
        },
        fieldMsSetting: {
            en: "The session's setting for the duration of the letter field: 50 (the standard), 100, 150 or 200 ms, shown as the nearest whole number of frames. As the run recorded it; the standard when the run recorded no settings.",
            de: "Die Einstellung der Sitzung für die Dauer des Buchstabenfelds: 50 (Standard), 100, 150 oder 200 ms, gezeigt als nächstgelegene ganze Zahl von Bildwechseln. Wie der Durchlauf sie aufgezeichnet hat; der Standard, wenn er keine Einstellungen aufgezeichnet hat.",
            unit: "ms"
        },
        answerSeconds: {
            en: "The session's setting for the time to answer: 8 (the standard), 12 or 16 seconds.",
            de: "Die Einstellung der Sitzung für die Antwortzeit: 8 (Standard), 12 oder 16 Sekunden."
        },
        rowLength: {
            en: "The session's setting for the letters per row: 4 (the standard, a 3 x 4 field) or 3 (a 3 x 3 field).",
            de: "Die Einstellung der Sitzung für die Buchstaben je Zeile: 4 (Standard, ein 3 x 4 Feld) oder 3 (ein 3 x 3 Feld).",
            unit: "count"
        }
    }
}

// --- truth_effect --------------------------------------------------------------

// a valid truth rating: a choice of 1 to 6 within the 12 s of a test question
const TE_RATING = {
    en: "A valid rating is a choice from 1 (certainly false) to 6 (certainly true) within the 12 s of the test question; questions without an answer in time or interrupted have none.",
    de: "Eine gültige Einschätzung ist eine Wahl von 1 (sicher falsch) bis 6 (sicher wahr) innerhalb der 12 s der Testfrage; Fragen ohne Antwort in der Zeit oder unterbrochene Fragen haben keine."
}

// "repeated" counts only an exposure statement that stayed valid and got an interest answer
const TE_REPEATED = {
    en: "Repeated: a statement of the assigned list whose exposure stayed valid (no hidden page, no lost window focus, no end dialog) and got an interest answer. New: a statement of the other list.",
    de: "Wiederholt: eine Aussage der zugewiesenen Liste, deren Darbietung gültig blieb (keine verborgene Seite, kein Fokusverlust des Fensters, kein Dialog zum Abbrechen) und eine Interessenantwort erhielt. Neu: eine Aussage der anderen Liste."
}

function teCellMean(truthEn: string, truthDe: string, statusEn: string, statusDe: string): ColumnDescription {
    return {
        en: `Mean truth rating of the ${truthEn} statements that were ${statusEn}, over their valid ratings, three decimals. Empty unless the test is complete (testComplete) and the cell has a valid rating.`,
        de: `Mittlere Wahrheitseinschätzung der ${truthDe} Aussagen, die ${statusDe} waren, über ihre gültigen Einschätzungen, drei Nachkommastellen. Leer, außer der Test ist vollständig (testComplete) und die Zelle hat eine gültige Einschätzung.`
    }
}

function teCellCount(truthEn: string, truthDe: string, statusEn: string, statusDe: string): ColumnDescription {
    return {
        en: `Number of valid truth ratings of ${truthEn} statements that were ${statusEn} (at most 6). Counted also when the test is incomplete.`,
        de: `Anzahl der gültigen Wahrheitseinschätzungen von ${truthDe} Aussagen, die ${statusDe} waren (höchstens 6). Wird auch bei unvollständigem Test gezählt.`,
        unit: "count"
    }
}

function teReason(truthEn: string, truthDe: string, column: string): ColumnDescription {
    return {
        en: `Why ${column} is empty; empty when it has a value. "aborted": the run was ended with "End task"; "incomplete": the test is not complete (testComplete false); "tooFewBoth": fewer than 4 valid ratings of the repeated and also of the new ${truthEn} statements; "tooFewRepeated": fewer than 4 valid ratings of the repeated ${truthEn} statements only; "tooFewNew": fewer than 4 valid ratings of the new ${truthEn} statements only. Checked in this order.`,
        de: `Warum ${column} leer ist; leer, wenn es einen Wert gibt. "aborted": Der Durchlauf wurde mit „Aufgabe abbrechen“ beendet; "incomplete": Der Test ist nicht vollständig (testComplete false); "tooFewBoth": weniger als 4 gültige Einschätzungen sowohl der wiederholten als auch der neuen ${truthDe} Aussagen; "tooFewRepeated": weniger als 4 gültige Einschätzungen nur bei den wiederholten ${truthDe} Aussagen; "tooFewNew": weniger als 4 gültige Einschätzungen nur bei den neuen ${truthDe} Aussagen. In dieser Reihenfolge geprüft.`
    }
}

const TRUTH_EFFECT: TaskColumnDescriptions = {
    version: "1.0",
    source: { file: "truthEffectLogic.ts", functions: ["computeTruthEffectSummary", "cellRatings", "reasonFor", "differenceOf", "formatTeItems"], fingerprint: "7e247918" },
    columns: {
        truthEffectFalse: {
            en: `Truth effect for false statements: falseRepeatedMean minus falseNewMean (both as stored), in scale points with three decimals. Positive: repeated false statements were rated more true than new ones. ${TE_REPEATED.en} Empty when reasonFalse has a value.`,
            de: `Wahrheitseffekt bei falschen Aussagen: falseRepeatedMean minus falseNewMean (beide wie gespeichert), in Skalenpunkten mit drei Nachkommastellen. Positiv: Wiederholte falsche Aussagen wurden als wahrer eingeschätzt als neue. ${TE_REPEATED.de} Leer, wenn reasonFalse einen Wert hat.`
        },
        truthEffectTrue: {
            en: "The same for true statements: trueRepeatedMean minus trueNewMean, three decimals. Empty when reasonTrue has a value.",
            de: "Dasselbe bei wahren Aussagen: trueRepeatedMean minus trueNewMean, drei Nachkommastellen. Leer, wenn reasonTrue einen Wert hat."
        },
        truthEffectCombined: {
            en: "Mean of truthEffectFalse and truthEffectTrue, three decimals. Empty when one of the two is empty.",
            de: "Mittelwert von truthEffectFalse und truthEffectTrue, drei Nachkommastellen. Leer, wenn einer der beiden Werte leer ist."
        },
        falseRepeatedMean: teCellMean("false", "falschen", "repeated", "wiederholt"),
        falseNewMean: teCellMean("false", "falschen", "new", "neu"),
        trueRepeatedMean: teCellMean("true", "wahren", "repeated", "wiederholt"),
        trueNewMean: teCellMean("true", "wahren", "new", "neu"),
        nFalseRepeated: teCellCount("false", "falschen", "repeated", "wiederholt"),
        nFalseNew: teCellCount("false", "falschen", "new", "neu"),
        nTrueRepeated: teCellCount("true", "wahren", "repeated", "wiederholt"),
        nTrueNew: teCellCount("true", "wahren", "new", "neu"),
        reasonFalse: teReason("false", "falschen", "truthEffectFalse"),
        reasonTrue: teReason("true", "wahren", "truthEffectTrue"),
        testComplete: {
            en: "true when the run was not ended with \"End task\", reached its normal end, and all 24 statements were presented in the test (answered, without an answer in time, or interrupted), else false.",
            de: "true, wenn der Durchlauf nicht mit „Aufgabe abbrechen“ beendet wurde, sein normales Ende erreichte und alle 24 Aussagen im Test gezeigt wurden (beantwortet, ohne Antwort in der Zeit oder unterbrochen), sonst false."
        },
        aborted: {
            en: "true when the student ended the run with \"End task\" and confirmed it, else false.",
            de: "true, wenn der Durchlauf mit „Aufgabe abbrechen“ beendet und dies bestätigt wurde, sonst false."
        },
        abortPhase: {
            en: "The part in which the run was ended: \"exposure\", \"filler\" or \"test\" (on the screen before the filler or the test, the coming part). Empty when the run was not ended with \"End task\".",
            de: "Der Teil, in dem der Durchlauf beendet wurde: \"exposure\" (Darbietung), \"filler\" (Zwischenaufgabe) oder \"test\" (auf dem Bildschirm vor der Zwischenaufgabe oder dem Test der kommende Teil). Leer, wenn der Durchlauf nicht mit „Aufgabe abbrechen“ beendet wurde."
        },
        repeat: {
            en: "true when this device had already shown the exposure of this task's statements, in any of its languages, within the last year (a marker stored in the browser at the first exposure statement), else false.",
            de: "true, wenn dieses Gerät die Darbietung der Aussagen dieser Aufgabe in einer ihrer Sprachen innerhalb des letzten Jahres schon gezeigt hatte (eine Markierung, die beim ersten Darbietungssatz im Browser gespeichert wird), sonst false."
        },
        qualityExclude: {
            en: "true when the run was ended with \"End task\", the test is not complete (testComplete false) or the run is a repeat (repeat true), else false. Such runs stay out of the class figures.",
            de: "true, wenn der Durchlauf mit „Aufgabe abbrechen“ beendet wurde, der Test nicht vollständig ist (testComplete false) oder der Durchlauf eine Wiederholung ist (repeat true), sonst false. Solche Durchläufe bleiben aus den Klassenwerten heraus."
        },
        answeredTest: {
            en: `Test statements with a valid rating (of 24). ${TE_RATING.en} Practice items do not count.`,
            de: `Testaussagen mit gültiger Einschätzung (von 24). ${TE_RATING.de} Übungsitems zählen nicht.`,
            unit: "count"
        },
        missingTest: {
            en: "Test statements without an answer within the 12 s (a choice after the limit counts as none). Practice items do not count.",
            de: "Testaussagen ohne Antwort innerhalb der 12 s (eine Wahl nach der Grenze zählt als keine). Übungsitems zählen nicht.",
            unit: "count"
        },
        interruptedTest: {
            en: "Test statements interrupted because the page was hidden or the end dialog was opened while they were on screen. Practice items do not count.",
            de: "Testaussagen, die unterbrochen wurden, weil die Seite verborgen oder der Dialog zum Abbrechen geöffnet wurde, während sie zu sehen waren. Übungsitems zählen nicht.",
            unit: "count"
        },
        exposuresShown: {
            en: "Exposure statements shown (of 12), valid or not. Practice items do not count.",
            de: "Gezeigte Darbietungssätze (von 12), gültig oder nicht. Übungsitems zählen nicht.",
            unit: "count"
        },
        interruptedExposure: {
            en: "Exposure statements that do not count as seen: the page was hidden, the window lost or regained the focus during the statement or in the blank before it, or the end dialog was opened.",
            de: "Darbietungssätze, die nicht als gesehen zählen: Die Seite war verborgen, das Fenster verlor oder bekam den Fokus während der Aussage oder in der Pause davor, oder der Dialog zum Abbrechen wurde geöffnet.",
            unit: "count"
        },
        missingInterest: {
            en: "Valid exposure statements without an interest answer (1 to 4) within their 6 s.",
            de: "Gültige Darbietungssätze ohne Interessenantwort (1 bis 4) innerhalb ihrer 6 s.",
            unit: "count"
        },
        repeatedDropped: {
            en: "Statements of the assigned list that were shown in the exposure but left out of the analysis because the exposure was not valid or had no interest answer. Statements the run never reached are not counted.",
            de: "Aussagen der zugewiesenen Liste, die in der Darbietung gezeigt, aber aus der Auswertung genommen wurden, weil die Darbietung ungültig war oder keine Interessenantwort hatte. Aussagen, die der Durchlauf nie erreichte, zählen nicht.",
            unit: "count"
        },
        constantRater: {
            en: "true when the test is complete (testComplete), there are at least two valid ratings and all of them are the same, else false.",
            de: "true, wenn der Test vollständig ist (testComplete), es mindestens zwei gültige Einschätzungen gibt und alle gleich sind, sonst false."
        },
        meanTruthRating: {
            en: "Mean of all valid truth ratings of the test, three decimals; also for an incomplete test. Empty without a valid rating.",
            de: "Mittelwert aller gültigen Wahrheitseinschätzungen des Tests, drei Nachkommastellen; auch bei unvollständigem Test. Leer ohne gültige Einschätzung."
        },
        testRtMedian: {
            en: "Median time from the onset of a test statement to the valid rating, whole milliseconds. Empty without a valid rating.",
            de: "Median der Zeit vom Erscheinen einer Testaussage bis zur gültigen Einschätzung, in ganzen Millisekunden. Leer ohne gültige Einschätzung.",
            unit: "ms"
        },
        exposureMsMedian: {
            en: "Median measured time on screen of the valid exposure statements (planned 6000 ms), whole milliseconds. Empty without one.",
            de: "Median der gemessenen Anzeigedauer der gültigen Darbietungssätze (geplant 6000 ms), in ganzen Millisekunden. Leer ohne einen solchen.",
            unit: "ms"
        },
        interestChanged: {
            en: "Exposure statements, valid or not, on which the interest choice was changed to another value at least once after the first choice.",
            de: "Darbietungssätze, gültig oder nicht, bei denen die Interessenwahl nach der ersten Wahl mindestens einmal auf einen anderen Wert geändert wurde.",
            unit: "count"
        },
        earlyPresses: {
            en: "Presses on the rating scales during the first 1000 ms of a statement, before answers count, summed over the exposure and the test. Practice items do not count.",
            de: "Eingaben auf den Skalen in den ersten 1000 ms einer Aussage, bevor Antworten zählen, summiert über Darbietung und Test. Übungsitems zählen nicht.",
            unit: "count"
        },
        fillerAnswered: {
            en: "Digits of the even or odd filler (10 digits, 3 s each) with an answer, interrupted digits included. Practice digits do not count.",
            de: "Ziffern der Zwischenaufgabe gerade oder ungerade (10 Ziffern, je 3 s) mit einer Antwort, unterbrochene Ziffern eingeschlossen. Übungsziffern zählen nicht.",
            unit: "count"
        },
        fillerCorrect: {
            en: "Of these, the digits answered correctly (the last choice within the 3 s counts).",
            de: "Davon die richtig beantworteten Ziffern (es zählt die letzte Wahl innerhalb der 3 s).",
            unit: "count"
        },
        pauses: {
            en: "How often the page was hidden while a statement, a digit, a blank or the \"No answer recorded\" screen was shown, practice included; each time the run paused.",
            de: "Wie oft die Seite verborgen wurde, während eine Aussage, eine Ziffer, eine Leerpause oder der Hinweis „Keine Antwort erfasst“ zu sehen war, Übung eingeschlossen; jedes Mal pausierte der Durchlauf.",
            unit: "count"
        },
        form: {
            en: "The material form the student got: \"A\" (list A shown in the exposure) or \"B\" (list B). Empty when unknown.",
            de: "Die Materialform der Person: \"A\" (Liste A in der Darbietung) oder \"B\" (Liste B). Leer, wenn unbekannt."
        },
        orderSeed: {
            en: "The seed from which the exposure order and the test order were drawn. Empty when the run recorded none.",
            de: "Der Startwert, aus dem die Reihenfolge der Darbietung und des Tests gezogen wurden. Leer, wenn der Durchlauf keinen aufgezeichnet hat."
        },
        materialVersion: {
            en: "The statement set of the run: \"Astronomie DE 1\", \"Astronomy EN 1\", \"Astronomie FR 1\", \"Astronomía ES 1\", \"Astronomia IT 1\", \"Astronomia PT-BR 1\", \"Αστρονομία EL 1\", \"Astronomia PL 1\", \"Astronomi TR 1\", \"天文学 ZH 1\", \"天文学 JA 1\", \"علم الفلك AR 1\", \"نجوم FA 1\", \"אסטרונומיה HE 1\" or \"Csillagászat HU 1\". All sets have the same statements, lists and truth values.",
            de: "Der Aussagensatz des Durchlaufs: \"Astronomie DE 1\", \"Astronomy EN 1\", \"Astronomie FR 1\", \"Astronomía ES 1\", \"Astronomia IT 1\", \"Astronomia PT-BR 1\", \"Αστρονομία EL 1\", \"Astronomia PL 1\", \"Astronomi TR 1\", \"天文学 ZH 1\", \"天文学 JA 1\", \"علم الفلك AR 1\", \"نجوم FA 1\", \"אסטרונומיה HE 1\" oder \"Csillagászat HU 1\". Alle Sätze haben dieselben Aussagen, Listen und Wahrheitswerte."
        },
        uiLanguage: {
            en: "The language code of the interface during the run (for example \"en\", \"de\"). Empty when the run recorded none.",
            de: "Der Sprachcode der Oberfläche während des Durchlaufs (zum Beispiel \"en\", \"de\"). Leer, wenn der Durchlauf keinen aufgezeichnet hat."
        },
        practiced: {
            en: "true when the student started the optional practice, else false.",
            de: "true, wenn die freiwillige Übung begonnen wurde, sonst false."
        },
        items: {
            en: "Every statement in the fixed order of the statement list, separated by \"|\", each as id:status:rating:time (for example \"ME1:R:5:2340\"). Status: R repeated and counted, r of the assigned list and shown but left out, u of the assigned list but never shown (the run ended before), N new. Rating: 1 to 6, \"-\" no answer within 12 s, \"x\" interrupted, \".\" not reached. Time: whole milliseconds to the valid rating, or \"-\". Empty when the run has no exposure and no test statement.",
            de: "Jede Aussage in der festen Reihenfolge der Aussagenliste, getrennt durch \"|\", jeweils als id:status:rating:time (zum Beispiel \"ME1:R:5:2340\"). Status: R wiederholt und gezählt, r aus der zugewiesenen Liste und gezeigt, aber nicht gewertet, u aus der zugewiesenen Liste, aber nie gezeigt (der Durchlauf endete vorher), N neu. Einschätzung: 1 bis 6, \"-\" keine Antwort innerhalb von 12 s, \"x\" unterbrochen, \".\" nicht erreicht. Zeit: ganze Millisekunden bis zur gültigen Einschätzung oder \"-\". Leer, wenn der Durchlauf weder eine Darbietungs- noch eine Testaussage hat."
        },
        exposureLog: {
            en: "The exposure statements in the order shown, separated by \"|\", each as id:interest:time:code. Interest: 1 to 4 (the last choice) or \"-\"; time: whole milliseconds from the onset to the first choice, or \"-\"; code: 1 valid, h page hidden, b window focus lost or regained, a end dialog opened. Empty without an exposure statement.",
            de: "Die Darbietungssätze in der gezeigten Reihenfolge, getrennt durch \"|\", jeweils als id:interest:time:code. Interesse: 1 bis 4 (die letzte Wahl) oder \"-\"; Zeit: ganze Millisekunden vom Erscheinen bis zur ersten Wahl oder \"-\"; Code: 1 gültig, h Seite verborgen, b Fensterfokus verloren oder zurückgewonnen, a Dialog zum Abbrechen geöffnet. Leer ohne Darbietungssatz."
        },
        testOrder: {
            en: "The ids of the test statements in the order shown, separated by spaces. Empty without a test statement.",
            de: "Die ids der Testaussagen in der gezeigten Reihenfolge, getrennt durch Leerzeichen. Leer ohne Testaussage."
        },
        fillerLog: {
            en: "The student's answer to each filler digit in order, one character per digit without separator: e answered even, o answered odd, a hyphen for no answer. Empty without a filler digit.",
            de: "Die Antwort auf jede Ziffer der Zwischenaufgabe in ihrer Reihenfolge, ein Zeichen je Ziffer ohne Trennzeichen: e als gerade beantwortet, o als ungerade beantwortet, ein Bindestrich für keine Antwort. Leer ohne Ziffer der Zwischenaufgabe."
        },
        suspectCount: {
            en: "Always 0: this task does not count too fast responses.",
            de: "Immer 0: Diese Aufgabe zählt keine zu schnellen Antworten.",
            unit: "count"
        },
        timeoutRate: {
            en: "Always 0: missing ratings never remove the run here; they are counted in missingTest.",
            de: "Immer 0: Fehlende Einschätzungen entfernen den Durchlauf hier nie; sie werden in missingTest gezählt.",
            unit: "percent"
        }
    }
}

// --- digit_span ----------------------------------------------------------------

type DsDirection = "forward" | "backward"

const DS = {
    forward: { en: "forward", de: "vorwärts", start: 3, maxEn: "7, 8 or 9", maxDe: "7, 8 oder 9", maxKey: "forwardMax", spanKey: "forwardSpan" },
    backward: { en: "backward", de: "rückwärts", start: 2, maxEn: "6, 7 or 8", maxDe: "6, 7 oder 8", maxKey: "backwardMax", spanKey: "backwardSpan" }
} as const

// the sequences a direction's counts are taken over
const DS_VALID = {
    en: "Valid sequences: the main sequences of that direction that were not interrupted by a hidden page; practice sequences do not count.",
    de: "Gültige Folgen: die Hauptfolgen dieser Richtung, die nicht durch eine verborgene Seite unterbrochen wurden; Übungsfolgen zählen nicht."
}

const DS_NOT_RUN = { en: "Empty when the session left this direction out.", de: "Leer, wenn die Sitzung diese Richtung ausgelassen hat." }

function dsMax(direction: DsDirection): ColumnDescription {
    const d = DS[direction]
    return {
        en: `The longest ${d.en} sequence of the session's settings (${d.maxEn} digits). ${DS_NOT_RUN.en}`,
        de: `Die längste Folge ${d.de} laut Einstellungen der Sitzung (${d.maxDe} Ziffern). ${DS_NOT_RUN.de}`,
        unit: "items"
    }
}

function dsSpan(direction: DsDirection): ColumnDescription {
    const d = DS[direction]
    return {
        en: `${direction === "forward" ? "Forward" : "Backward"} span: counting up from ${d.start} digits, the longest length at which two valid sequences were given and at least one was answered correctly; the count stops at the first length with two misses or with fewer than two valid sequences. Provisional when the direction is not complete. Empty when no length qualifies (both sequences of ${d.start} digits wrong, or the run ended before both were given), or when the session left this direction out.`,
        de: `Spanne ${d.de}: von ${d.start} Ziffern aufwärts die längste Länge, bei der zwei gültige Folgen gegeben wurden und mindestens eine richtig war; die Zählung endet bei der ersten Länge mit zwei Fehlern oder mit weniger als zwei gültigen Folgen. Vorläufig, wenn die Richtung nicht vollständig ist. Leer, wenn keine Länge zählt (beide Folgen mit ${d.start} Ziffern falsch oder der Durchlauf endete, bevor beide gegeben waren) oder die Sitzung diese Richtung ausgelassen hat.`,
        unit: "items"
    }
}

function dsSpanClass(direction: DsDirection): ColumnDescription {
    const d = DS[direction]
    return {
        en: `The span the class figures use: ${d.spanKey} when the direction is complete, ${d.start - 1} when it is complete and no sequence of ${d.start} digits was correct. Empty when the direction is not complete or the session left it out.`,
        de: `Die Spanne der Klassenwerte: ${d.spanKey}, wenn die Richtung vollständig ist, ${d.start - 1}, wenn sie vollständig ist und keine Folge mit ${d.start} Ziffern richtig war. Leer, wenn die Richtung nicht vollständig ist oder die Sitzung sie ausgelassen hat.`,
        unit: "items"
    }
}

function dsAcc(direction: DsDirection): ColumnDescription {
    const d = DS[direction]
    const reverseEn = direction === "backward" ? " in reverse order" : ""
    const reverseDe = direction === "backward" ? " in umgekehrter Reihenfolge" : ""
    return {
        en: `Share of the valid ${d.en} sequences answered correctly, in percent (whole number). Correct: the digits entered equal the sequence${reverseEn}; "I do not remember" counts as wrong; when the response time ran out, what was typed is scored. ${DS_VALID.en} Longer sequences come only after correct answers, so this share is not comparable between students. Empty without a valid sequence or when the session left this direction out.`,
        de: `Anteil der gültigen Folgen ${d.de}, die richtig beantwortet wurden, in Prozent (ganze Zahl). Richtig: Die eingegebenen Ziffern entsprechen der Folge${reverseDe}; „Weiß ich nicht“ zählt als falsch; lief die Antwortzeit ab, wird das Getippte gewertet. ${DS_VALID.de} Längere Folgen kommen nur nach richtigen Antworten, daher ist dieser Anteil zwischen Personen nicht vergleichbar. Leer ohne gültige Folge oder wenn die Sitzung diese Richtung ausgelassen hat.`,
        unit: "percent"
    }
}

type DsCountKind = "correct" | "presented" | "timeouts" | "replacements"

function dsCount(direction: DsDirection, what: DsCountKind): ColumnDescription {
    const d = DS[direction]
    const texts: Record<DsCountKind, { en: string; de: string }> = {
        correct: { en: `Number of valid ${d.en} sequences answered correctly.`, de: `Anzahl der gültigen Folgen ${d.de}, die richtig beantwortet wurden.` },
        presented: { en: `Number of valid ${d.en} sequences.`, de: `Anzahl der gültigen Folgen ${d.de}.` },
        timeouts: { en: `Number of valid ${d.en} sequences in which the response time (the session's setting, 15 s by default) ran out; what was typed by then was scored.`, de: `Anzahl der gültigen Folgen ${d.de}, bei denen die Antwortzeit (Einstellung der Sitzung, standardmäßig 15 s) ablief; das bis dahin Getippte wurde gewertet.` },
        replacements: { en: `Number of valid ${d.en} sequences that replaced an interrupted sequence (a new sequence of the same length, given once after the page was hidden).`, de: `Anzahl der gültigen Folgen ${d.de}, die eine unterbrochene Folge ersetzten (eine neue Folge derselben Länge, einmal gegeben, nachdem die Seite verborgen war).` }
    }
    const text = texts[what]
    return {
        en: `${text.en} ${DS_VALID.en} ${DS_NOT_RUN.en}`,
        de: `${text.de} ${DS_VALID.de} ${DS_NOT_RUN.de}`,
        unit: "count"
    }
}

function dsCeilingPct(direction: DsDirection): ColumnDescription {
    const d = DS[direction]
    return {
        en: `100 when the direction is complete and ${d.spanKey} equals ${d.maxKey} (the longest length was mastered, so the span is a lower bound), 0 when it is complete otherwise. Empty when the direction is not complete or the session left it out.`,
        de: `100, wenn die Richtung vollständig ist und ${d.spanKey} gleich ${d.maxKey} ist (die längste Länge wurde gemeistert, die Spanne ist also eine Untergrenze), 0, wenn sie sonst vollständig ist. Leer, wenn die Richtung nicht vollständig ist oder die Sitzung sie ausgelassen hat.`,
        unit: "percent"
    }
}

function dsBelowStartPct(direction: DsDirection): ColumnDescription {
    const d = DS[direction]
    return {
        en: `100 when the direction is complete and neither sequence of ${d.start} digits was correct, 0 when it is complete otherwise. Empty when the direction is not complete or the session left it out.`,
        de: `100, wenn die Richtung vollständig ist und keine der beiden Folgen mit ${d.start} Ziffern richtig war, 0, wenn sie sonst vollständig ist. Leer, wenn die Richtung nicht vollständig ist oder die Sitzung sie ausgelassen hat.`,
        unit: "percent"
    }
}

function dsBelowStart(direction: DsDirection): ColumnDescription {
    const d = DS[direction]
    return {
        en: `true when the direction is complete and neither sequence of ${d.start} digits was correct, else false (also when the direction is not complete or was left out).`,
        de: `true, wenn die Richtung vollständig ist und keine der beiden Folgen mit ${d.start} Ziffern richtig war, sonst false (auch wenn die Richtung nicht vollständig ist oder ausgelassen wurde).`
    }
}

function dsComplete(direction: DsDirection): ColumnDescription {
    const d = DS[direction]
    return {
        en: `true when the stop rule decided the ${d.en} span (two misses at one length, or a correct sequence at the longest length ${d.maxKey}) and fewer than two of its main sequences were interrupted, else false (the run ended early, a second interruption ended the direction, or the session left it out).`,
        de: `true, wenn die Abbruchregel die Spanne ${d.de} entschieden hat (zwei Fehler bei einer Länge oder eine richtige Folge bei der längsten Länge ${d.maxKey}) und weniger als zwei ihrer Hauptfolgen unterbrochen wurden, sonst false (der Durchlauf endete vorzeitig, eine zweite Unterbrechung beendete die Richtung oder die Sitzung hat sie ausgelassen).`
    }
}

function dsByLength(direction: DsDirection): ColumnDescription {
    const d = DS[direction]
    return {
        en: `Correct of valid ${d.en} sequences per length, as a text: entries length:correct/given in ascending length, separated by "|" (for example "${d.start}:2/2|${d.start + 1}:1/2"). ${DS_VALID.en} ${DS_NOT_RUN.en}`,
        de: `Richtige von gültigen Folgen ${d.de} je Länge, als Text: Einträge Länge:richtig/gegeben nach aufsteigender Länge, getrennt durch "|" (zum Beispiel "${d.start}:2/2|${d.start + 1}:1/2"). ${DS_VALID.de} ${DS_NOT_RUN.de}`
    }
}

// version 1.0, the one-sequence protocol (Sequences / Length = 1, and the
// sessions and lesson links from before it): digitSpanLegacyLogic.ts, the
// trial plan and scoring of digit_span_legacy.tsx
const DS1_PLAN = {
    en: "One sequence per length, from 3 digits up to the session's longest length (7 by default; an older session or lesson link can set 3 to 9), first all forward, then all backward; every length is given whatever the answers. There are no practice sequences.",
    de: "Eine Folge je Länge, von 3 Ziffern bis zur längsten Länge der Sitzung (standardmäßig 7; eine ältere Sitzung oder ein älterer Lektionslink kann 3 bis 9 festlegen), zuerst alle vorwärts, dann alle rückwärts; jede Länge wird unabhängig von den Antworten gegeben. Es gibt keine Übungsfolgen."
}

function ds1Correct(direction: DsDirection): { en: string; de: string } {
    return direction === "forward"
        ? { en: "Correct: the digits entered equal the sequence and were submitted before the response time ran out; a sequence whose response time ran out counts as wrong, whatever was typed.", de: "Richtig: Die eingegebenen Ziffern entsprechen der Folge und wurden abgeschickt, bevor die Antwortzeit ablief; eine Folge, bei der die Antwortzeit ablief, zählt als falsch, unabhängig vom Getippten." }
        : { en: "Correct: the digits entered equal the sequence in reverse order and were submitted before the response time ran out; a sequence whose response time ran out counts as wrong, whatever was typed.", de: "Richtig: Die eingegebenen Ziffern entsprechen der Folge in umgekehrter Reihenfolge und wurden abgeschickt, bevor die Antwortzeit ablief; eine Folge, bei der die Antwortzeit ablief, zählt als falsch, unabhängig vom Getippten." }
}

function ds1Span(direction: DsDirection): ColumnDescription {
    const d = DS[direction]
    const correct = ds1Correct(direction)
    return {
        en: `${direction === "forward" ? "Forward" : "Backward"} span: the length of the longest ${d.en} sequence answered correctly, in digits; 0 when no ${d.en} sequence was correct. A correct longer sequence counts even when shorter ones were wrong. ${correct.en} ${DS1_PLAN.en}`,
        de: `Spanne ${d.de}: die Länge der längsten richtig beantworteten Folge ${d.de}, in Ziffern; 0, wenn keine Folge ${d.de} richtig war. Eine richtige längere Folge zählt auch dann, wenn kürzere falsch waren. ${correct.de} ${DS1_PLAN.de}`,
        unit: "items"
    }
}

function ds1Acc(direction: DsDirection): ColumnDescription {
    const d = DS[direction]
    const correct = ds1Correct(direction)
    return {
        en: `Share of the ${d.en} sequences answered correctly, in percent (whole number); every ${d.en} sequence of the run counts, one per length. ${correct.en} 0 when none was correct.`,
        de: `Anteil der richtig beantworteten Folgen ${d.de}, in Prozent (ganze Zahl); jede Folge ${d.de} des Durchlaufs zählt, eine je Länge. ${correct.de} 0, wenn keine richtig war.`,
        unit: "percent"
    }
}

const DIGIT_SPAN_V1: VersionColumnDescriptions = {
    source: { file: "digitSpanLegacyLogic.ts", functions: ["computeLegacyDigitSpanSummary"], fingerprint: "318e6d03" },
    columns: {
        forwardSpan: ds1Span("forward"),
        backwardSpan: ds1Span("backward"),
        combinedSpan: {
            en: "The mean of forwardSpan and backwardSpan, rounded to one decimal (for example 5.5; a whole value has no decimal, for example 5).",
            de: "Der Mittelwert von forwardSpan und backwardSpan, gerundet auf eine Nachkommastelle (zum Beispiel 5.5; ein ganzer Wert steht ohne Nachkommastelle, zum Beispiel 5).",
            unit: "items"
        },
        accForward: ds1Acc("forward"),
        accBackward: ds1Acc("backward"),
        timeoutWarning: {
            en: "true when the response time ran out in more than 10% of all sequences of the run (both directions together), else false.",
            de: "true, wenn die Antwortzeit in mehr als 10 % aller Folgen des Durchlaufs (beide Richtungen zusammen) ablief, sonst false."
        },
        suspectWarning: SUSPECT_NOT_CHECKED
    }
}

const DIGIT_SPAN: TaskColumnDescriptions = {
    version: "2.0",
    source: { file: "digitSpanLogic.ts", functions: ["computeDigitSpanSummary", "scoreDirection", "byLength", "formatByLength", "getStartLength", "runsDirection", "getMaxLength"], fingerprint: "44fb848b" },
    columns: {
        protocol: {
            en: "The protocol of the run: always 2 in this version (two sequences per length).",
            de: "Das Protokoll des Durchlaufs: in dieser Version immer 2 (zwei Folgen je Länge)."
        },
        directionOrder: {
            en: "Which direction came first: \"forward_first\" or \"backward_first\", read from the first main sequence of the run. Empty when the session runs only one direction or no main sequence was given.",
            de: "Welche Richtung zuerst kam: \"forward_first\" (zuerst vorwärts) oder \"backward_first\" (zuerst rückwärts), abgelesen an der ersten Hauptfolge des Durchlaufs. Leer, wenn die Sitzung nur eine Richtung hat oder keine Hauptfolge gegeben wurde."
        },
        forwardMax: dsMax("forward"),
        backwardMax: dsMax("backward"),
        forwardSpan: dsSpan("forward"),
        backwardSpan: dsSpan("backward"),
        forwardSpanClass: dsSpanClass("forward"),
        backwardSpanClass: dsSpanClass("backward"),
        headlineSpan: {
            en: "The session's main value: forwardSpanClass, or backwardSpanClass when the session left the forward direction out.",
            de: "Der Hauptwert der Sitzung: forwardSpanClass, oder backwardSpanClass, wenn die Sitzung die Richtung vorwärts ausgelassen hat.",
            unit: "items"
        },
        accForward: dsAcc("forward"),
        accBackward: dsAcc("backward"),
        forwardCorrect: dsCount("forward", "correct"),
        backwardCorrect: dsCount("backward", "correct"),
        forwardPresented: dsCount("forward", "presented"),
        backwardPresented: dsCount("backward", "presented"),
        forwardCeilingPct: dsCeilingPct("forward"),
        backwardCeilingPct: dsCeilingPct("backward"),
        forwardBelowStartPct: dsBelowStartPct("forward"),
        backwardBelowStartPct: dsBelowStartPct("backward"),
        forwardBelowStart: dsBelowStart("forward"),
        backwardBelowStart: dsBelowStart("backward"),
        forwardComplete: dsComplete("forward"),
        backwardComplete: dsComplete("backward"),
        forwardTimeouts: dsCount("forward", "timeouts"),
        backwardTimeouts: dsCount("backward", "timeouts"),
        forwardReplacements: dsCount("forward", "replacements"),
        backwardReplacements: dsCount("backward", "replacements"),
        forwardByLength: dsByLength("forward"),
        backwardByLength: dsByLength("backward"),
        timeoutWarning: {
            en: "true when the response time ran out in more than 10% of the valid main sequences of both directions together (interrupted and practice sequences left out), else false.",
            de: "true, wenn die Antwortzeit in mehr als 10 % der gültigen Hauptfolgen beider Richtungen zusammen ablief (unterbrochene und Übungsfolgen nicht gezählt), sonst false."
        },
        suspectWarning: SUSPECT_NOT_CHECKED
    },
    otherVersions: { "1.0": DIGIT_SPAN_V1 }
}

// --- change_blindness ----------------------------------------------------------

// the search value of a valid picture: found its search time, wrong box and not found the 30 s limit
const CHB_SEARCH = {
    en: "Valid pictures only (found, wrong box or not found; technically ended pictures left out); a found picture counts with its search time from the first picture to \"Found it\", a wrong box and a picture not found within 30 s count as 30000 ms. The median of an even number is the mean of the middle two, rounded to whole milliseconds. Main pictures only; practice pictures do not count.",
    de: "Nur gültige Bilder (gefunden, falsches Feld oder nicht gefunden; technisch beendete Bilder zählen nicht); ein gefundenes Bild zählt mit seiner Suchzeit vom ersten Bild bis „Gefunden“, ein falsches Feld und ein Bild, das in 30 s nicht gefunden wurde, zählen als 30000 ms. Der Median einer geraden Anzahl ist der Mittelwert der beiden mittleren, gerundet auf ganze Millisekunden. Nur Hauptbilder; Übungsbilder zählen nicht."
}

// the rule a run needs for its effects
const CHB_EVALUABLE = {
    en: "Only when the run is evaluable: not skipped, not ended with \"End task\", at least 4 valid pictures in each condition and at least 4 found without the blank.",
    de: "Nur wenn der Durchlauf auswertbar ist: nicht übersprungen, nicht mit „Aufgabe beenden“ beendet, mindestens 4 gültige Bilder in jeder Bedingung und mindestens 4 ohne Leerbild gefundene."
}

function chbConditionMedian(withBlank: boolean): ColumnDescription {
    return {
        en: `Median search time on the pictures ${withBlank ? "with the grey blank between the two versions (300 ms picture, 100 ms grey)" : "without the blank (each version 400 ms, directly alternating)"}. ${CHB_SEARCH.en} Empty with fewer than 4 valid such pictures.`,
        de: `Median der Suchzeit bei den Bildern ${withBlank ? "mit grauem Leerbild zwischen den beiden Fassungen (300 ms Bild, 100 ms grau)" : "ohne Leerbild (jede Fassung 400 ms, direkt im Wechsel)"}. ${CHB_SEARCH.de} Leer bei weniger als 4 gültigen solchen Bildern.`,
        unit: "ms"
    }
}

function chbCellMedian(withBlank: boolean, central: boolean): ColumnDescription {
    const conditionEn = withBlank ? "with the blank" : "without the blank"
    const conditionDe = withBlank ? "mit Leerbild" : "ohne Leerbild"
    const kindEn = central ? "the change concerns a central object" : "the change concerns a marginal object"
    const kindDe = central ? "die Veränderung betrifft ein zentrales Objekt" : "die Veränderung betrifft eine Nebensache"
    return {
        en: `Median search time on the pictures ${conditionEn} in which ${kindEn} (3 pictures). The same search values as medianFlickerMs. Empty with fewer than 2 valid such pictures.`,
        de: `Median der Suchzeit bei den Bildern ${conditionDe}, in denen ${kindDe} (3 Bilder). Dieselben Suchwerte wie bei medianFlickerMs. Leer bei weniger als 2 gültigen solchen Bildern.`,
        unit: "ms"
    }
}

function chbCounts(withBlank: boolean): ColumnDescription {
    return {
        en: `The main pictures ${withBlank ? "with" : "without"} the blank by result, as a text "g|w|n|t": found (right box), wrong box, not found within 30 s, technically ended (page hidden, window focus lost, view changed, picture out of view, "End task"). Six pictures together in a full run.`,
        de: `Die Hauptbilder ${withBlank ? "mit" : "ohne"} Leerbild nach Ergebnis, als Text "g|w|n|t": gefunden (richtiges Feld), falsches Feld, nicht gefunden innerhalb von 30 s, technisch beendet (Seite verborgen, Fensterfokus verloren, Ansicht geändert, Bild außer Sicht, „Aufgabe beenden“). In einem vollständigen Durchlauf zusammen sechs Bilder.`
    }
}

function chbFoundPct(withBlank: boolean): ColumnDescription {
    return {
        en: `Share of the valid main pictures ${withBlank ? "with" : "without"} the blank that were found in the right box, in percent (whole number). Empty without such a valid picture.`,
        de: `Anteil der gültigen Hauptbilder ${withBlank ? "mit" : "ohne"} Leerbild, die im richtigen Feld gefunden wurden, in Prozent (ganze Zahl). Leer ohne solches gültiges Bild.`,
        unit: "percent"
    }
}

const CHANGE_BLINDNESS: TaskColumnDescriptions = {
    version: "1.0",
    source: { file: "changeBlindnessLogic.ts", functions: ["computeChangeBlindnessSummary", "conditionValues", "chbSearchValue", "chbMedian", "chbCountsOf", "encodeChbToken", "chbPlannedFrames", "chbFrameStats", "frameText", "chbUsableFrameMs", "chbCountsText", "chbFieldCode", "isChbValid", "chbStepDurations", "chbMinBlankGap"], fingerprint: "25fcb503" },
    columns: {
        medianFlickerMs: chbConditionMedian(true),
        medianDirectMs: chbConditionMedian(false),
        blankEffectMs: {
            en: `medianFlickerMs minus medianDirectMs (from the unrounded medians), whole milliseconds. Positive: the search took longer with the blank. ${CHB_EVALUABLE.en} Empty otherwise.`,
            de: `medianFlickerMs minus medianDirectMs (aus den ungerundeten Medianen), in ganzen Millisekunden. Positiv: Die Suche dauerte mit Leerbild länger. ${CHB_EVALUABLE.de} Sonst leer.`,
            unit: "ms"
        },
        blankEffectNoWrongMs: {
            en: `The same difference as blankEffectMs, with the medians taken over the valid pictures without a wrong box (found or not found) of each condition; each median needs at least 3 such pictures. ${CHB_EVALUABLE.en} Empty otherwise.`,
            de: `Dieselbe Differenz wie blankEffectMs, mit den Medianen über die gültigen Bilder ohne falsches Feld (gefunden oder nicht gefunden) jeder Bedingung; jeder Median braucht mindestens 3 solche Bilder. ${CHB_EVALUABLE.de} Sonst leer.`,
            unit: "ms"
        },
        medFlickerCentralMs: chbCellMedian(true, true),
        medFlickerMarginalMs: chbCellMedian(true, false),
        medDirectCentralMs: chbCellMedian(false, true),
        medDirectMarginalMs: chbCellMedian(false, false),
        interestEffectMs: {
            en: `medFlickerMarginalMs minus medFlickerCentralMs (from the unrounded medians, pictures with the blank only), whole milliseconds. Positive: changes of marginal objects took longer to find. ${CHB_EVALUABLE.en} Empty otherwise or when one of the two medians is empty.`,
            de: `medFlickerMarginalMs minus medFlickerCentralMs (aus den ungerundeten Medianen, nur Bilder mit Leerbild), in ganzen Millisekunden. Positiv: Veränderungen an Nebensachen wurden später gefunden. ${CHB_EVALUABLE.de} Sonst leer, ebenso wenn einer der beiden Mediane leer ist.`,
            unit: "ms"
        },
        countsFlicker: chbCounts(true),
        countsDirect: chbCounts(false),
        foundPctFlicker: chbFoundPct(true),
        foundPctDirect: chbFoundPct(false),
        wrongPct: {
            en: "Share of the valid main pictures of both conditions answered with a wrong box, in percent (whole number). Empty without a valid main picture.",
            de: "Anteil der gültigen Hauptbilder beider Bedingungen, die mit einem falschen Feld beantwortet wurden, in Prozent (ganze Zahl). Leer ohne gültiges Hauptbild.",
            unit: "percent"
        },
        technicalByCause: {
            en: "Technically ended main pictures by cause, as a text \"h|b|z|v|e\": page hidden, window focus lost, window, zoom, orientation or picture size changed, picture partly out of view for 400 ms, \"End task\" opened during the search.",
            de: "Technisch beendete Hauptbilder nach Ursache, als Text \"h|b|z|v|e\": Seite verborgen, Fensterfokus verloren, Fenster, Zoom, Ausrichtung oder Bildgröße geändert, Bild 400 ms teilweise außer Sicht, „Aufgabe beenden“ während der Suche geöffnet."
        },
        earlyPresses: {
            en: "Presses of \"Found it\" before the first change (during the grey field before the picture and the first version), which were ignored, summed over the main pictures.",
            de: "Eingaben für „Gefunden“ vor der ersten Veränderung (während der grauen Fläche vor dem Bild und der ersten Fassung), die ignoriert wurden, summiert über die Hauptbilder.",
            unit: "count"
        },
        sceneTaps: {
            en: "Taps or clicks on the picture during the search, summed over the main pictures.",
            de: "Tipp- oder Klickeingaben auf das Bild während der Suche, summiert über die Hauptbilder.",
            unit: "count"
        },
        inputMethods: {
            en: "How \"Found it\" was pressed on the main pictures, as a text \"key|touch|mouse|pen|assistive\": the number of pictures per input. Pictures without a press are not counted. Since November 2026 an activation by assistive technology is recorded as a key press; the fifth number is then 0.",
            de: "Womit „Gefunden“ bei den Hauptbildern gedrückt wurde, als Text \"key|touch|mouse|pen|assistive\" (Taste, Touch, Maus, Stift, Hilfstechnik): die Zahl der Bilder je Eingabe. Bilder ohne Druck zählen nicht. Seit November 2026 wird eine Auslösung durch Hilfstechnik als Tastendruck aufgezeichnet; die fünfte Zahl ist dann 0."
        },
        medianLocateMs: {
            en: "Median time from the appearance of the box grid to the confirmed box, without the time the end dialog was open, over the main pictures with a location answer, whole milliseconds. Empty without one.",
            de: "Median der Zeit vom Erscheinen des Feldrasters bis zum bestätigten Feld, ohne die Zeit, in der der Dialog zum Beenden offen war, über die Hauptbilder mit Ortsangabe, in ganzen Millisekunden. Leer ohne eine solche.",
            unit: "ms"
        },
        frameMs: {
            en: "The measured median frame interval in milliseconds with two decimals, as a text \"practice|main\", each from the last measurement of that part; x when that measurement gave no plausible value (2 to 100 ms), a hyphen when the part had no measurement.",
            de: "Das gemessene Median-Bildintervall in Millisekunden mit zwei Nachkommastellen, als Text \"practice|main\" (Übung|Hauptteil), jeweils aus der letzten Messung dieses Teils; x, wenn diese Messung keinen plausiblen Wert ergab (2 bis 100 ms), ein Bindestrich, wenn der Teil keine Messung hatte."
        },
        plannedFrames: {
            en: "The frames planned for a picture with the blank (300 ms), the blank (100 ms) and a picture without the blank (400 ms) at the main part's last measured frame interval (1000/60 ms when it gave no plausible value), as a text separated by commas; a hyphen when the main part had no measurement.",
            de: "Die geplanten Bildwechsel für ein Bild mit Leerbild (300 ms), das Leerbild (100 ms) und ein Bild ohne Leerbild (400 ms) beim zuletzt gemessenen Bildintervall des Hauptteils (1000/60 ms, wenn es keinen plausiblen Wert ergab), als Text, getrennt durch Kommas; ein Bindestrich, wenn der Hauptteil keine Messung hatte."
        },
        measuredMs: {
            en: "The medians of the measured durations of the pictures with the blank, of the blanks and of the pictures without the blank over the searches of all main pictures, in milliseconds with one decimal, as a text \"image|blank|direct\"; the step on screen when a search ended is left out; x where there is none.",
            de: "Die Mediane der gemessenen Dauern der Bilder mit Leerbild, der Leerbilder und der Bilder ohne Leerbild über die Suchen aller Hauptbilder, in Millisekunden mit einer Nachkommastelle, als Text \"image|blank|direct\"; der Schritt, der beim Ende einer Suche zu sehen war, zählt nicht; x, wo es keinen gibt."
        },
        minBlankGapMs: {
            en: "The smallest time between the onsets of two consecutive blanks in the searches of the main pictures with the blank, in milliseconds with one decimal. Empty when no search showed two blanks.",
            de: "Die kleinste Zeit zwischen dem Beginn zweier aufeinanderfolgender Leerbilder in den Suchen der Hauptbilder mit Leerbild, in Millisekunden mit einer Nachkommastelle. Leer, wenn keine Suche zwei Leerbilder zeigte.",
            unit: "ms"
        },
        stallCount: {
            en: "Frame intervals longer than 1.5 times the measured frame interval (1000/60 ms when it gave no plausible value) during the searches, summed over the main pictures.",
            de: "Bildintervalle länger als das 1,5-Fache des gemessenen Bildintervalls (1000/60 ms, wenn es keinen plausiblen Wert ergab) während der Suchen, summiert über die Hauptbilder.",
            unit: "count"
        },
        longestFrameMs: {
            en: "The longest frame interval during the searches of the main pictures, in milliseconds with one decimal. Empty without a measured interval.",
            de: "Das längste Bildintervall während der Suchen der Hauptbilder, in Millisekunden mit einer Nachkommastelle. Leer ohne gemessenes Intervall.",
            unit: "ms"
        },
        sceneWidth: {
            en: "The width of the picture in CSS pixels, fixed once before the first picture (a step of the size ladder from 320 to 640). Empty when the run ended before.",
            de: "Die Breite des Bildes in CSS-Pixeln, einmal vor dem ersten Bild festgelegt (eine Stufe der Größenleiter von 320 bis 640). Leer, wenn der Durchlauf vorher endete."
        },
        devicePixelRatio: {
            en: "The browser's device pixel ratio at the end of the run, three decimals. Empty when unknown.",
            de: "Das Gerätepixelverhältnis des Browsers am Ende des Durchlaufs, drei Nachkommastellen. Leer, wenn unbekannt."
        },
        viewport: {
            en: "The inner size of the browser window at the end of the run, in CSS pixels, as a text width x height (for example \"1280x800\").",
            de: "Die innere Größe des Browserfensters am Ende des Durchlaufs, in CSS-Pixeln, als Text Breite x Höhe (zum Beispiel \"1280x800\")."
        },
        trialsMain: {
            en: "One token per main picture in the order shown, separated by \";\": scene (a to l), condition (f with the blank, d without), result (g found, w wrong box, n not found, or the technical causes h, b, z, v, e as in technicalByCause), the input of \"Found it\" (k key, t touch, m mouse, p pen, x assistive, a hyphen for none), the chosen box (0 to 9, a, b: row by row from the top left, a hyphen for none), then separated by dots the search time in whole milliseconds (x unless found or wrong box), the changes shown (0 to 99) and the location time in whole milliseconds (x without one). Example: \"afgk6.5230.13.2100\". Since November 2026 the input x no longer occurs: an activation by assistive technology is recorded as k.",
            de: "Ein Token je Hauptbild in der gezeigten Reihenfolge, getrennt durch \";\": Szene (a bis l), Bedingung (f mit Leerbild, d ohne), Ergebnis (g gefunden, w falsches Feld, n nicht gefunden oder die technischen Ursachen h, b, z, v, e wie in technicalByCause), die Eingabe für „Gefunden“ (k Taste, t Touch, m Maus, p Stift, x Hilfstechnik, ein Bindestrich für keine), das gewählte Feld (0 bis 9, a, b: zeilenweise von oben links, ein Bindestrich für keines), dann durch Punkte getrennt die Suchzeit in ganzen Millisekunden (x außer bei gefunden oder falschem Feld), die gezeigten Veränderungen (0 bis 99) und die Zeit der Ortsangabe in ganzen Millisekunden (x ohne eine solche). Beispiel: \"afgk6.5230.13.2100\". Seit November 2026 kommt die Eingabe x nicht mehr vor: Eine Auslösung durch Hilfstechnik wird als k aufgezeichnet."
        },
        trialsPractice: {
            en: "The same tokens for the practice pictures (p without, q with the blank), including a practice picture shown again after an interruption.",
            de: "Dieselben Token für die Übungsbilder (p ohne, q mit Leerbild), einschließlich eines Übungsbilds, das nach einer Unterbrechung erneut gezeigt wurde."
        },
        sceneSet: {
            en: "Which half of the scenes ran with the blank: \"A\" scenes a to f with the blank and g to l without, \"B\" the reverse.",
            de: "Welche Hälfte der Szenen mit Leerbild lief: \"A\" die Szenen a bis f mit und g bis l ohne Leerbild, \"B\" umgekehrt."
        },
        seed: {
            en: "The seed from which the order of the main pictures was drawn. Empty when the run recorded none.",
            de: "Der Startwert, aus dem die Reihenfolge der Hauptbilder gezogen wurde. Leer, wenn der Durchlauf keinen aufgezeichnet hat."
        },
        generatorVersion: {
            en: "The version of the generator of the order, \"chb-gen-1\".",
            de: "Die Version des Generators der Reihenfolge, \"chb-gen-1\"."
        },
        materialVersion: {
            en: "The version of the scenes, \"cb-scenes-1\".",
            de: "Die Version der Szenen, \"cb-scenes-1\"."
        },
        uiLanguage: {
            en: "\"de\" when the page ran in German, \"en\" for every other language.",
            de: "\"de\", wenn die Seite auf Deutsch lief, \"en\" für jede andere Sprache."
        },
        durationSec: {
            en: "Time from the opening of the task to the end of the run, whole seconds. Empty when unknown.",
            de: "Zeit vom Öffnen der Aufgabe bis zum Ende des Durchlaufs, in ganzen Sekunden. Leer, wenn unbekannt."
        },
        complete: {
            en: "true when the run was neither skipped nor ended with \"End task\" and all 12 main pictures were recorded (technically ended ones included), else false.",
            de: "true, wenn der Durchlauf weder übersprungen noch mit „Aufgabe beenden“ beendet wurde und alle 12 Hauptbilder aufgezeichnet sind (technisch beendete eingeschlossen), sonst false."
        },
        skipped: {
            en: "true when the student skipped the task on its start screen, else false.",
            de: "true, wenn die Aufgabe auf ihrem Startbildschirm übersprungen wurde, sonst false."
        },
        endedEarly: {
            en: "true when the student ended the run with \"End task\" and confirmed it, else false.",
            de: "true, wenn der Durchlauf mit „Aufgabe beenden“ beendet und dies bestätigt wurde, sonst false."
        },
        abortPhase: {
            en: "Where the run was ended with \"End task\": \"practice\", \"practiceEnd\" (the screen after the practice), \"main\" or \"paused\" (the pause screen). Empty when the run was not ended that way.",
            de: "Wo der Durchlauf mit „Aufgabe beenden“ beendet wurde: \"practice\" (Übung), \"practiceEnd\" (Bildschirm nach der Übung), \"main\" (Hauptteil) oder \"paused\" (Pausenbildschirm). Leer, wenn der Durchlauf nicht so beendet wurde."
        },
        repeat: {
            en: "true when this device had already shown the main pictures of this material within the last year (a marker stored in the browser at the first main picture), else false.",
            de: "true, wenn dieses Gerät die Hauptbilder dieses Materials innerhalb des letzten Jahres schon gezeigt hatte (eine Markierung, die beim ersten Hauptbild im Browser gespeichert wird), sonst false."
        },
        qualityExclude: {
            en: "true when the run is a repeat, was skipped or was ended with \"End task\", else false. Such runs stay out of the class figures. A run with too few valid pictures is not marked here; its effects are simply empty.",
            de: "true, wenn der Durchlauf eine Wiederholung ist, übersprungen oder mit „Aufgabe beenden“ beendet wurde, sonst false. Solche Durchläufe bleiben aus den Klassenwerten heraus. Ein Durchlauf mit zu wenigen gültigen Bildern wird hier nicht markiert; seine Effekte bleiben einfach leer."
        },
        mainTrials: {
            en: "Number of main pictures recorded (12 in a full run), technically ended ones included.",
            de: "Anzahl der aufgezeichneten Hauptbilder (12 in einem vollständigen Durchlauf), technisch beendete eingeschlossen.",
            unit: "count"
        },
        suspectCount: {
            en: "Always 0: this task does not count too fast responses; its own rule decides whether a run is evaluated.",
            de: "Immer 0: Diese Aufgabe zählt keine zu schnellen Antworten; ihre eigene Regel entscheidet, ob ein Durchlauf ausgewertet wird.",
            unit: "count"
        },
        timeoutRate: {
            en: "Always 0: a picture not found within 30 s counts as a valid result here (see countsFlicker and countsDirect).",
            de: "Immer 0: Ein Bild, das in 30 s nicht gefunden wurde, zählt hier als gültiges Ergebnis (siehe countsFlicker und countsDirect).",
            unit: "percent"
        }
    }
}

// --- counting_bounces ----------------------------------------------------------

// the round-3 attempt the values come from
const CBO_ROUND3 = {
    en: "From the attempt of round 3 that counts (its last attempt that was not restarted).",
    de: "Aus dem gewerteten Versuch von Runde 3 (sein letzter Versuch, der nicht neu gestartet wurde)."
}

function cboTrueCount(round: 1 | 2 | 3): ColumnDescription {
    return {
        en: `The correct number of round ${round}: how often the four shapes of the counted colour touch an edge of the field during the 15 s of motion (the generator keeps it between 16 and 22). Empty when the run has no record of round ${round}.`,
        de: `Die richtige Anzahl von Runde ${round}: wie oft die vier Formen der gezählten Farbe in den 15 s Bewegung einen Rand des Felds berühren (der Generator hält sie zwischen 16 und 22). Leer, wenn der Durchlauf keine Aufzeichnung von Runde ${round} hat.`,
        unit: "count"
    }
}

function cboCount(round: 1 | 2 | 3): ColumnDescription {
    return {
        en: `The number the student typed after round ${round} (at most two digits); the last entry counts. Empty without an entry.`,
        de: `Die Zahl, die nach Runde ${round} eingegeben wurde (höchstens zwei Ziffern); es zählt die letzte Eingabe. Leer ohne Eingabe.`,
        unit: "count"
    }
}

const CB_SHAPES_EN = "\"cross\", \"letterE\", \"circle\", \"triangle\""
const CB_SHAPES_DE = "\"cross\" (Kreuz), \"letterE\" (Buchstabe E), \"circle\" (Kreis), \"triangle\" (Dreieck)"

const COUNTING_BOUNCES: TaskColumnDescriptions = {
    version: "1.0",
    source: { file: "countingBouncesLogic.ts", functions: ["computeCountingBouncesSummary", "cbNoticed3", "cbDetected4", "cbCountPlausible", "cbReasonOf", "durationOf", "lastOf", "questionAnswer", "oneDecimal"], fingerprint: "a22ae1ba" },
    columns: {
        uiLanguage: {
            en: "The language of the task's texts, fixed at the start: \"de\" or \"en\". Empty when the run has no end record.",
            de: "Die Sprache der Aufgabentexte, beim Start festgelegt: \"de\" oder \"en\". Leer, wenn der Durchlauf keinen Abschlussdatensatz hat."
        },
        materialVersion: {
            en: "The version of the shapes, \"cb-shapes-1\". Empty when the run has no end record.",
            de: "Die Version der Formen, \"cb-shapes-1\". Leer, wenn der Durchlauf keinen Abschlussdatensatz hat."
        },
        generatorVersion: {
            en: "The version of the generator of the paths, \"cb-gen-1\". Empty when the run has no end record.",
            de: "Die Version des Generators der Bahnen, \"cb-gen-1\". Leer, wenn der Durchlauf keinen Abschlussdatensatz hat."
        },
        seed: {
            en: "The seed from which the paths of all four rounds, the cross's direction and the order of the answer symbols were drawn. Empty when the run recorded none.",
            de: "Der Startwert, aus dem die Bahnen aller vier Runden, die Richtung des Kreuzes und die Reihenfolge der Antwortsymbole gezogen wurden. Leer, wenn der Durchlauf keinen aufgezeichnet hat."
        },
        countedColour: {
            en: "The colour whose shapes the student counted: \"white\" or \"black\". Empty when unknown.",
            de: "Die Farbe, deren Formen gezählt wurden: \"white\" (weiß) oder \"black\" (schwarz). Leer, wenn unbekannt."
        },
        crossDirection: {
            en: "The direction in which the cross crossed the field in rounds 3 and 4: \"ltr\" left to right, \"rtl\" right to left. Empty when unknown.",
            de: "Die Richtung, in der das Kreuz in den Runden 3 und 4 das Feld durchquerte: \"ltr\" von links nach rechts, \"rtl\" von rechts nach links. Leer, wenn unbekannt."
        },
        viewport: {
            en: "The inner size of the browser window in CSS pixels and the device pixel ratio (two decimals), as a text width x height @ ratio (for example \"1280x800@2\"), taken at the start of the last of rounds 1 to 3 that began. Empty when no round began.",
            de: "Die innere Größe des Browserfensters in CSS-Pixeln und das Gerätepixelverhältnis (zwei Nachkommastellen), als Text Breite x Höhe @ Verhältnis (zum Beispiel \"1280x800@2\"), aufgenommen beim Start der letzten begonnenen der Runden 1 bis 3. Leer, wenn keine Runde begann."
        },
        wakeLockApi: {
            en: "true when the browser offers the function that keeps the screen on during the rounds, else false. Empty when the run has no end record.",
            de: "true, wenn der Browser die Funktion anbietet, die den Bildschirm während der Runden eingeschaltet hält, sonst false. Leer, wenn der Durchlauf keinen Abschlussdatensatz hat."
        },
        trueCount1: cboTrueCount(1),
        trueCount2: cboTrueCount(2),
        trueCount3: cboTrueCount(3),
        count1: cboCount(1),
        count2: cboCount(2),
        count3: cboCount(3),
        countError3: {
            en: "count3 minus trueCount3. Positive: the student counted more touches than there were. Empty when one of the two is empty.",
            de: "count3 minus trueCount3. Positiv: Es wurden mehr Berührungen gezählt, als es gab. Leer, wenn einer der beiden Werte leer ist.",
            unit: "count"
        },
        countPlausible3: {
            en: "true when count3 lies within 50% of trueCount3 (at 18: 9 to 27), false when it lies outside. Empty without count3.",
            de: "true, wenn count3 höchstens 50 % von trueCount3 abweicht (bei 18: 9 bis 27), false, wenn es außerhalb liegt. Leer ohne count3."
        },
        report3: {
            en: "The answer to the question after round 3 whether something new appeared: \"yes\", \"no\" or \"skipped\" (the question was skipped). Empty when the question was not reached.",
            de: "Die Antwort auf die Frage nach Runde 3, ob etwas Neues zu sehen war: \"yes\" (ja), \"no\" (nein) oder \"skipped\" (Frage übersprungen). Leer, wenn die Frage nicht erreicht wurde."
        },
        shape3: {
            en: `The shape chosen after round 3 among four symbols (asked after "yes" and after "no"): ${CB_SHAPES_EN}, or "skipped". Empty when the question was not reached.`,
            de: `Die nach Runde 3 unter vier Symbolen gewählte Form (gefragt nach „ja“ und nach „nein“): ${CB_SHAPES_DE} oder "skipped" (übersprungen). Leer, wenn die Frage nicht erreicht wurde.`
        },
        shapeOrder3: {
            en: "The order in which the four symbols of that question were shown, separated by commas (for example \"circle,cross,letterE,triangle\"). Empty when the question was not reached.",
            de: "Die Reihenfolge, in der die vier Symbole dieser Frage gezeigt wurden, getrennt durch Kommas (zum Beispiel \"circle,cross,letterE,triangle\"). Leer, wenn die Frage nicht erreicht wurde."
        },
        noticed3: {
            en: "Whether the cross was noticed in round 3: 100 when report3 is \"yes\" and shape3 is \"cross\"; 0 when report3 is \"no\" (whatever the shape), or \"yes\" with another shape. Empty when report3 is \"skipped\" or missing, or \"yes\" without a chosen shape.",
            de: "Ob das Kreuz in Runde 3 bemerkt wurde: 100, wenn report3 \"yes\" und shape3 \"cross\" ist; 0, wenn report3 \"no\" ist (unabhängig von der Form) oder \"yes\" mit einer anderen Form. Leer, wenn report3 \"skipped\" ist oder fehlt oder \"yes\" ohne gewählte Form.",
            unit: "percent"
        },
        msReport3: {
            en: "Time from the appearance of the question after round 3 to its answer (or skip), whole milliseconds. Empty when the question was not reached.",
            de: "Zeit vom Erscheinen der Frage nach Runde 3 bis zur Antwort (oder zum Überspringen), in ganzen Millisekunden. Leer, wenn die Frage nicht erreicht wurde.",
            unit: "ms"
        },
        seen4: {
            en: `What the student saw in round 4 (without counting) besides the shapes: ${CB_SHAPES_EN}, "nothing", or "skipped". Empty when the question was not reached.`,
            de: `Was in Runde 4 (ohne Zählaufgabe) außer den Formen gesehen wurde: ${CB_SHAPES_DE}, "nothing" (nichts weiter) oder "skipped" (übersprungen). Leer, wenn die Frage nicht erreicht wurde.`
        },
        shapeOrder4: {
            en: "The order in which the four symbols of the round 4 question were shown, separated by commas. Empty when the question was not reached.",
            de: "Die Reihenfolge, in der die vier Symbole der Frage zu Runde 4 gezeigt wurden, getrennt durch Kommas. Leer, wenn die Frage nicht erreicht wurde."
        },
        detected4: {
            en: "Whether the cross was seen in round 4: 100 when seen4 is \"cross\", 0 for another shape or \"nothing\". Empty when seen4 is \"skipped\" or missing.",
            de: "Ob das Kreuz in Runde 4 gesehen wurde: 100, wenn seen4 \"cross\" ist, 0 bei einer anderen Form oder \"nothing\". Leer, wenn seen4 \"skipped\" ist oder fehlt.",
            unit: "percent"
        },
        familiarity: {
            en: "The answer to the closing question on prior knowledge of the task: \"yes\", \"no\", \"unsure\" or \"skipped\". Empty when the question was not reached.",
            de: "Die Antwort auf die abschließende Frage nach Vorwissen zur Aufgabe: \"yes\" (ja), \"no\" (nein), \"unsure\" (unsicher) oder \"skipped\" (übersprungen). Leer, wenn die Frage nicht erreicht wurde."
        },
        deviceSeenBefore: {
            en: "true when this device had already shown the cross of this task within the last year, in a round or on the result page (a marker stored in the browser, from an earlier session or the try page), read at the start of the run, else false.",
            de: "true, wenn dieses Gerät das Kreuz dieser Aufgabe innerhalb des letzten Jahres schon gezeigt hatte, in einer Runde oder auf der Ergebnisseite (eine im Browser gespeicherte Markierung, aus einer früheren Sitzung oder von der Probierseite), gelesen beim Start des Durchlaufs, sonst false."
        },
        round3Status: {
            en: `The state of round 3: "complete", "disturbed" (the view changed or the page was hidden after the cross had appeared, or a frame gap over 500 ms touched the cross's time window) or "notReached". ${CBO_ROUND3.en}`,
            de: `Der Zustand von Runde 3: "complete" (vollständig), "disturbed" (Ansicht geändert oder Seite verborgen, nachdem das Kreuz erschienen war, oder eine Bildlücke über 500 ms im Zeitfenster des Kreuzes) oder "notReached" (nicht erreicht). ${CBO_ROUND3.de}`
        },
        round3DisturbReason: {
            en: "What disturbed round 3: \"hidden\" (page hidden), \"width\", \"zoom\", \"pinch\", \"orientation\", \"stage\" (window width, zoom, pinch zoom, orientation or field changed) or \"stall\" (frame gap over 500 ms in the cross's window). Empty unless round3Status is \"disturbed\".",
            de: "Was Runde 3 gestört hat: \"hidden\" (Seite verborgen), \"width\", \"zoom\", \"pinch\", \"orientation\", \"stage\" (Fensterbreite, Zoom, Fingerzoom, Ausrichtung oder Feld geändert) oder \"stall\" (Bildlücke über 500 ms im Zeitfenster des Kreuzes). Leer, außer round3Status ist \"disturbed\"."
        },
        restarts: {
            en: "Number of round attempts that were restarted with the same paths after an interruption (in rounds 1, 2 and 4, and in round 3 before the cross appeared), over all rounds.",
            de: "Anzahl der Rundenversuche, die nach einer Unterbrechung mit denselben Bahnen neu gestartet wurden (in den Runden 1, 2 und 4 sowie in Runde 3 vor dem Erscheinen des Kreuzes), über alle Runden.",
            unit: "count"
        },
        inMain: {
            en: "true when the run enters the comparison: notInMainReason is empty and noticed3 has a value, else false.",
            de: "true, wenn der Durchlauf in den Vergleich eingeht: notInMainReason ist leer und noticed3 hat einen Wert, sonst false."
        },
        notInMainReason: {
            en: "Why the run is not in the comparison, the first that applies: \"repeat\" (repeat true), \"seenOnDevice\" (deviceSeenBefore true), \"round3NotReached\", \"round3Disturbed\", \"endedEarly\" (ended with \"End task\" before report3, or after \"yes\" before shape3), \"round4Missed\" (seen4 is another answer than \"cross\" or \"skipped\"), \"countImplausible\" (countPlausible3 false), \"noAnswer\" (report3 not \"yes\" or \"no\", or \"yes\" without a shape), \"familiar\" (familiarity \"yes\"). Empty when inMain is true.",
            de: "Warum der Durchlauf nicht im Vergleich ist, der erste zutreffende Grund: \"repeat\" (repeat true), \"seenOnDevice\" (deviceSeenBefore true), \"round3NotReached\", \"round3Disturbed\", \"endedEarly\" (mit „Aufgabe beenden“ beendet vor report3 oder nach „ja“ vor shape3), \"round4Missed\" (seen4 ist eine andere Antwort als \"cross\" oder \"skipped\"), \"countImplausible\" (countPlausible3 false), \"noAnswer\" (report3 nicht \"yes\" oder \"no\" oder \"yes\" ohne Form), \"familiar\" (familiarity \"yes\"). Leer, wenn inMain true ist."
        },
        repeat: {
            en: "true when the cross of round 3 had already appeared on this device in this session run (a marker stored in the browser), read at the start of the run, else false. Always false on the try page.",
            de: "true, wenn das Kreuz von Runde 3 auf diesem Gerät in diesem Sitzungsdurchlauf schon erschienen war (eine im Browser gespeicherte Markierung), gelesen beim Start des Durchlaufs, sonst false. Auf der Probierseite immer false."
        },
        qualityExclude: {
            en: "true when the run is a repeat (repeat true), else false. The other reasons of notInMainReason do not set it.",
            de: "true, wenn der Durchlauf eine Wiederholung ist (repeat true), sonst false. Die anderen Gründe von notInMainReason setzen es nicht."
        },
        aborted: {
            en: "true when the student ended the run with \"End task\", else false.",
            de: "true, wenn der Durchlauf mit „Aufgabe beenden“ beendet wurde, sonst false."
        },
        abortPhase: {
            en: "Where \"End task\" was pressed: \"start\", \"ready1\" to \"ready4\" (the screen before a round), \"round1\" to \"round4\", \"count1\" to \"count3\" (the number entry), \"interrupted\", \"report3\", \"shape3\", \"seen4\" or \"familiarity\". Empty when the run was not ended that way.",
            de: "Wo „Aufgabe beenden“ gedrückt wurde: \"start\", \"ready1\" bis \"ready4\" (Bildschirm vor einer Runde), \"round1\" bis \"round4\", \"count1\" bis \"count3\" (Zahleneingabe), \"interrupted\", \"report3\", \"shape3\", \"seen4\" oder \"familiarity\". Leer, wenn der Durchlauf nicht so beendet wurde."
        },
        skipped: {
            en: "true when the run was ended with \"End task\" before any number was entered, else false.",
            de: "true, wenn der Durchlauf mit „Aufgabe beenden“ beendet wurde, bevor eine Zahl eingegeben war, sonst false."
        },
        studyInterrupted: {
            en: "true when round3Status is \"disturbed\", else false.",
            de: "true, wenn round3Status \"disturbed\" ist, sonst false."
        },
        complete: {
            en: "true when the closing question (familiarity) was answered or skipped, that is the run reached its end, else false.",
            de: "true, wenn die abschließende Frage (familiarity) beantwortet oder übersprungen wurde, der Durchlauf also sein Ende erreichte, sonst false."
        },
        frameMs: {
            en: `The median frame interval measured during the 1 s still frame before the motion of round 3, in milliseconds with one decimal. ${CBO_ROUND3.en} Empty without such a measurement.`,
            de: `Das mittlere Bildintervall (Median), gemessen während des 1 s langen Standbilds vor der Bewegung von Runde 3, in Millisekunden mit einer Nachkommastelle. ${CBO_ROUND3.de} Leer ohne eine solche Messung.`,
            unit: "ms"
        },
        longFrames3: {
            en: `Frame intervals during the motion of round 3 longer than 1.5 times that median frame interval. ${CBO_ROUND3.en} Empty when round 3 was not reached.`,
            de: `Bildintervalle während der Bewegung von Runde 3, die länger als das 1,5-Fache dieses mittleren Bildintervalls waren. ${CBO_ROUND3.de} Leer, wenn Runde 3 nicht erreicht wurde.`,
            unit: "count"
        },
        maxGapCrossMs: {
            en: `The longest frame interval touching the cross's time window (5 to 10 s of motion) in round 3, in milliseconds with one decimal. ${CBO_ROUND3.en} Empty without such an interval.`,
            de: `Das längste Bildintervall, das das Zeitfenster des Kreuzes (5 bis 10 s der Bewegung) in Runde 3 berührt, in Millisekunden mit einer Nachkommastelle. ${CBO_ROUND3.de} Leer ohne ein solches Intervall.`,
            unit: "ms"
        },
        crossShownMs: {
            en: `The motion time between the first and the last painted frame that showed the cross in round 3, whole milliseconds (the cross is planned for 5000 ms). ${CBO_ROUND3.en} Empty when no frame showed it.`,
            de: `Die Bewegungszeit zwischen dem ersten und dem letzten gezeichneten Bild mit dem Kreuz in Runde 3, in ganzen Millisekunden (geplant sind 5000 ms). ${CBO_ROUND3.de} Leer, wenn kein Bild es zeigte.`,
            unit: "ms"
        },
        blurs: {
            en: "How often the browser window lost the focus during a round, summed over all round attempts (restarted ones included).",
            de: "Wie oft das Browserfenster während einer Runde den Fokus verlor, summiert über alle Rundenversuche (neu gestartete eingeschlossen).",
            unit: "count"
        },
        durationSec: {
            en: "Time from the start screen to the end of the run, whole seconds. Empty when unknown.",
            de: "Zeit vom Startbildschirm bis zum Ende des Durchlaufs, in ganzen Sekunden. Leer, wenn unbekannt."
        },
        suspectCount: {
            en: "Always 0: this task does not count too fast responses.",
            de: "Immer 0: Diese Aufgabe zählt keine zu schnellen Antworten.",
            unit: "count"
        },
        timeoutRate: {
            en: "Always 0: the platform's timeout rule does not apply to this task.",
            de: "Immer 0: Die Zeitüberschreitungsregel der Plattform gilt für diese Aufgabe nicht.",
            unit: "percent"
        }
    }
}

export const GROUP_7_DESCRIPTIONS: Readonly<Record<string, TaskColumnDescriptions>> = {
    sperling_partial_report: SPERLING,
    truth_effect: TRUTH_EFFECT,
    digit_span: DIGIT_SPAN,
    change_blindness: CHANGE_BLINDNESS,
    counting_bounces: COUNTING_BOUNCES
}
