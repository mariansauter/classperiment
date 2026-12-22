// Column descriptions of the codebook, group 8 of round v0.26. Same rules as
// columnDescriptions.ts: every description is written from the code that
// computes the value, `source` names that code, and tests/codebook.test.ts
// keeps version and fingerprint in step.

import { MAIN, type ColumnDescription, type TaskColumnDescriptions } from "../descriptionHelpers"

// German percentages carry a no-break space before the sign
const NBSP = " "

function same(en: string, de: string, unit?: ColumnDescription["unit"]): ColumnDescription {
    return unit ? { en, de, unit } : { en, de }
}

// --- gabor_contrast ---------------------------------------------------------------

const GABOR_LEVELS_EN = "in the order 1%, 2%, 4%, 8%, 16%, 32%"
const GABOR_LEVELS_DE = `in der Reihenfolge 1${NBSP}%, 2${NBSP}%, 4${NBSP}%, 8${NBSP}%, 16${NBSP}%, 32${NBSP}%`
const GABOR_VALID_EN = "a valid answer is an answer within 1.8 s on a technically valid trial"
const GABOR_VALID_DE = "eine gültige Antwort ist eine Antwort innerhalb von 1,8 s in einem technisch gültigen Durchgang"
const GABOR_SEGMENTS_EN = "three values separated by \"|\" for the frame measurements before the practice, before block 1 and before block 2, in that order; \"x\" where that measurement did not take place"
const GABOR_SEGMENTS_DE = "drei Werte, getrennt durch \"|\", für die Bildwechselmessungen vor der Übung, vor Block 1 und vor Block 2, in dieser Reihenfolge; \"x\", wo diese Messung nicht stattfand"

function gaborLevel(percent: number): ColumnDescription {
    return same(`The same percent correct at the nominal contrast ${percent}%.`, `Derselbe Anteil richtiger Antworten beim nominellen Kontrast ${percent}${NBSP}%.`, "percent")
}

const GABOR_CONTRAST: TaskColumnDescriptions = {
    version: "1.0",
    source: {
        file: "gaborLogic.ts",
        functions: ["computeGaborSummary", "countLevel", "outcomeOf", "percentOrNull", "joinPipe", "buildGaborTrialRecord", "countLongIntervals", "trialCodeOf", "outcomeCodeOf", "TECHNICAL_CODES", "realisedContrastPercent", "backingStoreSize"],
        fingerprint: "ffbbc7f4"
    },
    columns: {
        acc1: {
            en: `Percent correct at the nominal contrast 1%: the correct answers among the valid answers at this level, in percent with one decimal; ${GABOR_VALID_EN}. Trials without an answer in time and technical failures are left out, not scored as wrong. ${MAIN.en} Empty without a valid answer at this level.`,
            de: `Anteil richtiger Antworten beim nominellen Kontrast 1${NBSP}%: die richtigen unter den gültigen Antworten dieser Stufe, in Prozent mit einer Nachkommastelle; ${GABOR_VALID_DE}. Durchgänge ohne Antwort in der Zeit und technische Ausfälle zählen nicht, auch nicht als falsch. ${MAIN.de} Leer ohne gültige Antwort auf dieser Stufe.`,
            unit: "percent"
        },
        acc2: gaborLevel(2),
        acc4: gaborLevel(4),
        acc8: gaborLevel(8),
        acc16: gaborLevel(16),
        acc32: gaborLevel(32),
        validByLevel: {
            en: `Number of valid answers per contrast level: six whole numbers separated by "|", ${GABOR_LEVELS_EN} (for example "10|9|10|10|8|10"); ${GABOR_VALID_EN}. Each level has 10 main trials. ${MAIN.en}`,
            de: `Anzahl der gültigen Antworten je Kontraststufe: sechs ganze Zahlen, getrennt durch "|", ${GABOR_LEVELS_DE} (zum Beispiel "10|9|10|10|8|10"); ${GABOR_VALID_DE}. Jede Stufe hat 10 Hauptdurchgänge. ${MAIN.de}`
        },
        correctByLevel: {
            en: "Number of correct answers among the valid answers per contrast level, in the same form and order as validByLevel.",
            de: "Anzahl der richtigen unter den gültigen Antworten je Kontraststufe, in derselben Form und Reihenfolge wie validByLevel."
        },
        timeoutsByLevel: {
            en: "Number of technically valid trials without an answer within 1.8 s per contrast level, in the same form and order as validByLevel.",
            de: "Anzahl der technisch gültigen Durchgänge ohne Antwort innerhalb von 1,8 s je Kontraststufe, in derselben Form und Reihenfolge wie validByLevel."
        },
        technicalByLevel: {
            en: "Number of technically invalid trials per contrast level (see technicalCount), in the same form and order as validByLevel.",
            de: "Anzahl der technisch ungültigen Durchgänge je Kontraststufe (siehe technicalCount), in derselben Form und Reihenfolge wie validByLevel."
        },
        evaluable: {
            en: "true when the task was not skipped and every one of the six contrast levels has at least 8 valid answers (the rule for entering the class curve), else false.",
            de: "true, wenn die Aufgabe nicht übersprungen wurde und jede der sechs Kontraststufen mindestens 8 gültige Antworten hat (die Bedingung für die Klassenkurve), sonst false."
        },
        accuracy: {
            en: "The mean of the six level values acc1 to acc32 (each already rounded to one decimal), one decimal. Empty unless evaluable is true.",
            de: "Mittelwert der sechs Stufenwerte acc1 bis acc32 (jeder schon auf eine Nachkommastelle gerundet), eine Nachkommastelle. Leer, wenn evaluable nicht true ist.",
            unit: "percent"
        },
        accLeft: {
            en: `Percent correct among the valid answers on the trials with the stripes tilted left ("\\", top left to bottom right), all contrast levels together, one decimal. ${MAIN.en} Empty without such a valid answer.`,
            de: `Anteil richtiger unter den gültigen Antworten in den Durchgängen mit links geneigten Streifen ("\\", von links oben nach rechts unten), alle Kontraststufen zusammen, eine Nachkommastelle. ${MAIN.de} Leer ohne solche gültige Antwort.`,
            unit: "percent"
        },
        accRight: {
            en: "The same for the stripes tilted right (\"/\", bottom left to top right).",
            de: "Dasselbe für rechts geneigte Streifen (\"/\", von links unten nach rechts oben).",
            unit: "percent"
        },
        accInclOmissions: {
            en: `Correct answers divided by the valid answers plus the trials without an answer in time, in percent with one decimal: a missing answer counts as wrong here, technical failures stay out. ${MAIN.en} Empty when there is neither a valid answer nor a missing one.`,
            de: `Richtige Antworten geteilt durch die gültigen Antworten plus die Durchgänge ohne Antwort in der Zeit, in Prozent mit einer Nachkommastelle: Eine fehlende Antwort zählt hier als falsch, technische Ausfälle zählen nicht. ${MAIN.de} Leer, wenn es weder eine gültige noch eine fehlende Antwort gibt.`,
            unit: "percent"
        },
        omissionPct: {
            en: "Share of all recorded main trials (technical failures included) that were technically valid but had no answer within 1.8 s, in percent with one decimal. Empty without a main trial.",
            de: "Anteil aller aufgezeichneten Hauptdurchgänge (technische Ausfälle eingeschlossen), die technisch gültig waren, aber keine Antwort innerhalb von 1,8 s hatten, in Prozent mit einer Nachkommastelle. Leer ohne Hauptdurchgang.",
            unit: "percent"
        },
        validTotal: same(`Number of valid answers over all levels; ${GABOR_VALID_EN}. ${MAIN.en}`, `Anzahl der gültigen Antworten über alle Stufen; ${GABOR_VALID_DE}. ${MAIN.de}`, "count"),
        timeoutCount: same(
            `Number of technically valid trials without an answer within 1.8 s (an answer arriving later counts as none). ${MAIN.en}`,
            `Anzahl der technisch gültigen Durchgänge ohne Antwort innerhalb von 1,8 s (eine spätere Antwort zählt als keine). ${MAIN.de}`,
            "count"
        ),
        technicalCount: same(
            `Number of technically invalid trials, the sum of techHidden, techGeometry and techTiming. Such a trial is not repeated and is scored neither as correct nor as wrong. ${MAIN.en}`,
            `Anzahl der technisch ungültigen Durchgänge, die Summe aus techHidden, techGeometry und techTiming. Ein solcher Durchgang wird nicht wiederholt und weder als richtig noch als falsch gewertet. ${MAIN.de}`,
            "count"
        ),
        techHidden: same(
            "Technically invalid trials because the page was hidden between the onset of the pattern and the end of the answer phase (also when the answer time ran out while the page was hidden). Main trials only.",
            "Technisch ungültige Durchgänge, weil die Seite zwischen dem Beginn des Musters und dem Ende der Antwortphase verdeckt war (auch wenn die Antwortzeit ablief, während die Seite verdeckt war). Nur Hauptdurchgänge.",
            "count"
        ),
        techGeometry: same(
            "Technically invalid trials because the stimulus area, the window width, the orientation, the browser zoom or the pinch zoom changed between the onset of the pattern and the end of the blank. Main trials only.",
            "Technisch ungültige Durchgänge, weil sich zwischen dem Beginn des Musters und dem Ende der leeren Fläche der Reizbereich, die Fensterbreite, die Ausrichtung, der Browserzoom oder der Fingerzoom geändert hat. Nur Hauptdurchgänge.",
            "count"
        ),
        techTiming: same(
            "Technically invalid trials because of the pattern's frames: an interval between two frames of the pattern longer than 1.5 median frames, or a measured pattern duration more than one median frame away from the planned duration (with 1000/60 ms as the frame when no median was measured). Main trials only.",
            "Technisch ungültige Durchgänge wegen der Bildwechsel des Musters: ein Abstand zwischen zwei Bildwechseln des Musters länger als 1,5 mittlere Bildwechsel oder eine gemessene Musterdauer, die um mehr als einen mittleren Bildwechsel von der geplanten abweicht (mit 1000/60 ms als Bildwechsel, wenn kein Median gemessen wurde). Nur Hauptdurchgänge.",
            "count"
        ),
        earlyPresses: same(
            "Number of new presses of F or J, or presses on an answer button, during a trial before its answer phase began; they were discarded. Summed over the main trials.",
            "Anzahl neuer Drücke auf F oder J oder auf eine Antwortschaltfläche während eines Durchgangs vor dem Beginn seiner Antwortphase; sie wurden verworfen. Summe über die Hauptdurchgänge.",
            "count"
        ),
        practiceCorrect: same(
            `Number of correctly answered practice trials (8 practice trials, all at 32% contrast). An answer within 1.8 s counts even when the trial failed the frame check.`,
            `Anzahl der richtig beantworteten Übungsdurchgänge (8 Übungsdurchgänge, alle mit 32${NBSP}% Kontrast). Eine Antwort innerhalb von 1,8 s zählt auch, wenn der Durchgang die Prüfung der Bildwechsel nicht bestand.`,
            "count"
        ),
        frameMs: {
            en: `The median frame interval in ms, two decimals, ${GABOR_SEGMENTS_EN} or gave no usable median (none, or one outside 2 to 100 ms).`,
            de: `Der Median des Bildwechselabstands in ms, zwei Nachkommastellen, ${GABOR_SEGMENTS_DE} oder keinen brauchbaren Median ergab (keinen oder einen außerhalb von 2 bis 100 ms).`
        },
        framesPlanned: {
            en: `The number of frames the pattern was shown for to approximate the nominal 100 ms (the nearest whole number, at least 1; with 1000/60 ms per frame when no median frame was measured), ${GABOR_SEGMENTS_EN}.`,
            de: `Die Zahl der Bildwechsel, für die das Muster gezeigt wurde, um die nominellen 100 ms zu treffen (die nächste ganze Zahl, mindestens 1; mit 1000/60 ms je Bildwechsel, wenn kein Median gemessen wurde), ${GABOR_SEGMENTS_DE}.`
        },
        measureLongIntervals: {
            en: `The number of measured frame intervals longer than 1.5 times the median frame (0 without a median), ${GABOR_SEGMENTS_EN}.`,
            de: `Die Zahl der gemessenen Bildwechselabstände, die länger als das 1,5-Fache des Medians waren (0 ohne Median), ${GABOR_SEGMENTS_DE}.`
        },
        durationMedianMs: same(
            "Median of the measured pattern durations (from the frame of the pattern to the frame of the following blank) over all main trials with such a measurement, technical failures included, one decimal. Empty without one.",
            "Median der gemessenen Musterdauern (vom Bildwechsel des Musters bis zum Bildwechsel der folgenden leeren Fläche) über alle Hauptdurchgänge mit einer solchen Messung, technische Ausfälle eingeschlossen, eine Nachkommastelle. Leer ohne Messung.",
            "ms"
        ),
        realisedContrast: {
            en: `The median Michelson contrast of the 8-bit image as drawn, (max minus min) divided by (max plus min) in percent, per contrast level over the main trials: six values with two decimals separated by "|", ${GABOR_LEVELS_EN}; "x" for a level without a value.`,
            de: `Der Median des Michelson-Kontrasts des tatsächlich gezeichneten 8-Bit-Bilds, (Maximum minus Minimum) geteilt durch (Maximum plus Minimum) in Prozent, je Kontraststufe über die Hauptdurchgänge: sechs Werte mit zwei Nachkommastellen, getrennt durch "|", ${GABOR_LEVELS_DE}; "x" für eine Stufe ohne Wert.`
        },
        trialsBlock1: {
            en: "The main trials of block 1 (the first 30) in the order shown, separated by commas, 12 characters per trial: the level 1 to 6 (1% to 32%); the shown tilt L (\"\\\") or R (\"/\"); the phase in whole degrees, three digits; the answer L, R or \"-\" (none); the time from the onset of the answer phase in ms, four digits, or xxxx without an answer; the outcome v (valid), o (no answer in time), h (page hidden), g (stimulus area, window width or orientation changed), z (zoom or pinch zoom changed), f (a frame of the pattern stalled), d (the pattern's duration off by more than a frame); the number of early presses, 0 to 9 (9 for more). Example: 3R127L0642v0. A trial that failed the frame check (f or d) keeps its answer and time.",
            de: "Die Hauptdurchgänge von Block 1 (die ersten 30) in der gezeigten Reihenfolge, durch Kommas getrennt, 12 Zeichen je Durchgang: die Stufe 1 bis 6 (1 % bis 32 %); die gezeigte Neigung L (\"\\\") oder R (\"/\"); die Phase in ganzen Grad, dreistellig; die Antwort L, R oder \"-\" (keine); die Zeit ab Beginn der Antwortphase in ms, vierstellig, oder xxxx ohne Antwort; das Ergebnis v (gültig), o (keine Antwort in der Zeit), h (Seite verdeckt), g (Reizbereich, Fensterbreite oder Ausrichtung geändert), z (Zoom oder Fingerzoom geändert), f (ein Bildwechsel des Musters stockte), d (die Musterdauer um mehr als einen Bildwechsel daneben); die Zahl der zu frühen Drücke, 0 bis 9 (9 für mehr). Beispiel: 3R127L0642v0. Ein Durchgang, der die Prüfung der Bildwechsel nicht bestand (f oder d), behält Antwort und Zeit."
        },
        trialsBlock2: {
            en: "The same for the main trials of block 2 (trials 31 to 60).",
            de: "Dasselbe für die Hauptdurchgänge von Block 2 (Durchgänge 31 bis 60)."
        },
        mainTrials: same("Number of recorded main trials, technical failures included (60 in a complete run).", "Anzahl der aufgezeichneten Hauptdurchgänge, technische Ausfälle eingeschlossen (60 in einem vollständigen Durchlauf).", "count"),
        skipped: {
            en: "true when the student chose to skip the task before any main trial was recorded, else false.",
            de: "true, wenn die Aufgabe übersprungen wurde, bevor ein Hauptdurchgang aufgezeichnet war, sonst false."
        },
        endedEarly: {
            en: "true when the student chose to skip the task after at least one main trial had been recorded, else false.",
            de: "true, wenn die Aufgabe abgebrochen wurde, nachdem mindestens ein Hauptdurchgang aufgezeichnet war, sonst false."
        },
        suspectCount: same(
            "Always 0: this task has no rule for too fast answers (the answer phase begins only after the pattern and the blank).",
            "Immer 0: Diese Aufgabe hat keine Regel für zu schnelle Antworten (die Antwortphase beginnt erst nach dem Muster und der leeren Fläche).",
            "count"
        ),
        timeoutRate: {
            en: "Always 0: the share of missing answers is omissionPct.",
            de: "Immer 0: Der Anteil fehlender Antworten steht in omissionPct."
        },
        seed: {
            en: "The seed from which the whole trial sequence of the run was drawn. Empty without the run's closing record.",
            de: "Der Startwert, aus dem die ganze Durchgangsfolge des Durchlaufs gezogen wurde. Leer ohne den Abschlussdatensatz des Durchlaufs."
        },
        generatorVersion: {
            en: "The version of the sequence generator, \"gabor-gen-1\" in this task version.",
            de: "Die Version des Folgengenerators, in dieser Aufgabenversion \"gabor-gen-1\"."
        },
        devicePixelRatio: {
            en: "The device pixel ratio the field was drawn for (the window's at the end when the field was never drawn), three decimals.",
            de: "Das Verhältnis von Geräte- zu CSS-Bildpunkten, für das das Feld gezeichnet wurde (das des Fensters am Ende, wenn das Feld nie gezeichnet wurde), drei Nachkommastellen."
        },
        canvasPx: {
            en: "The side of the drawn field in device pixels: 320 times the device pixel ratio, rounded. Empty when the field was never drawn.",
            de: "Die Seitenlänge des gezeichneten Felds in Gerätebildpunkten: 320 mal das Verhältnis von Geräte- zu CSS-Bildpunkten, gerundet. Leer, wenn das Feld nie gezeichnet wurde."
        },
        uiLanguage: {
            en: "The language code of the app's interface at the end of the run (for example \"de\" or \"en\"). Empty without the run's closing record.",
            de: "Der Sprachcode der Oberfläche der App am Ende des Durchlaufs (zum Beispiel \"de\" oder \"en\"). Leer ohne den Abschlussdatensatz des Durchlaufs."
        }
    }
}

// --- visual_masking ---------------------------------------------------------------

const MSK_VALID_EN = "a valid answer is a choice within 2 s on a technically intact trial"
const MSK_VALID_DE = "eine gültige Antwort ist eine Wahl innerhalb von 2 s in einem technisch intakten Durchgang"
const MSK_CONDITIONS_EN = "four values separated by \"|\" in the order without mask, ISI 0 ms, ISI 50 ms, ISI 150 ms"
const MSK_CONDITIONS_DE = "vier Werte, getrennt durch \"|\", in der Reihenfolge ohne Maske, ISI 0 ms, ISI 50 ms, ISI 150 ms"
const MSK_SEGMENTS_EN = "three entries separated by \"|\" for the parts practice, block 1 and block 2, each from the last accepted frame measurement before that part; \"x\" where there is none"
const MSK_SEGMENTS_DE = "drei Einträge, getrennt durch \"|\", für die Teile Übung, Block 1 und Block 2, jeweils aus der letzten angenommenen Bildwechselmessung vor diesem Teil; \"x\", wo es keine gibt"

function mskCondition(en: string, de: string): ColumnDescription {
    return same(`The same accuracy ${en}.`, `Dieselbe Trefferquote ${de}.`, "percent")
}

const VISUAL_MASKING: TaskColumnDescriptions = {
    version: "1.0",
    source: {
        file: "visualMaskingLogic.ts",
        functions: [
            "computeVisualMaskingSummary",
            "scoreCells",
            "isEvaluable",
            "conditionAccuracy",
            "finiteMedian",
            "percentOrNull",
            "joinPipe",
            "outcomeOf",
            "buildVisualMaskingTrialRecord",
            "checkMaskingPresentation",
            "framePlanFor",
            "framePlanCode",
            "refreshTooSlow",
            "irregularDisplay",
            "planCodeOf",
            "responseCodeOf",
            "validityCodeOf",
            "CONDITION_CODES"
        ],
        fingerprint: "7dfc989f"
    },
    columns: {
        accUnmaskedPct: {
            en: `Accuracy without a mask: for each of the four directions of the T's crossbar the correct choices among the valid answers, then the unweighted mean of the four direction rates, in percent with one decimal; ${MSK_VALID_EN}. Trials without a choice in time and technically invalid trials are left out, not scored as wrong. ${MAIN.en} Empty when one direction has no valid answer.`,
            de: `Trefferquote ohne Maske: für jede der vier Richtungen des T-Querbalkens die richtigen Wahlen unter den gültigen Antworten, dann der ungewichtete Mittelwert der vier Richtungsquoten, in Prozent mit einer Nachkommastelle; ${MSK_VALID_DE}. Fehlende Antworten und technisch ungültige Durchgänge zählen nicht, auch nicht als falsch. ${MAIN.de} Leer, wenn eine Richtung keine gültige Antwort hat.`,
            unit: "percent"
        },
        accIsi0Pct: mskCondition("with the mask right after the T (ISI 0 ms)", "mit der Maske direkt nach dem T (ISI 0 ms)"),
        accIsi50Pct: mskCondition("with the mask 50 ms after the end of the T", "mit der Maske 50 ms nach dem Ende des T"),
        accIsi150Pct: mskCondition("with the mask 150 ms after the end of the T", "mit der Maske 150 ms nach dem Ende des T"),
        maskingEffectPp: {
            en: "accUnmaskedPct minus accIsi0Pct (both as rounded in their columns), in percentage points with one decimal: the masking effect. Positive: fewer correct identifications with the mask right after the T. Empty unless every condition has at least 12 valid answers and every direction within it at least 2 (then effectReason is empty).",
            de: "accUnmaskedPct minus accIsi0Pct (beide wie in ihren Spalten gerundet), in Prozentpunkten mit einer Nachkommastelle: der Maskierungseffekt. Positiv: weniger richtige Erkennungen mit der Maske direkt nach dem T. Leer, außer jede Bedingung hat mindestens 12 gültige Antworten und jede Richtung darin mindestens 2 (dann ist effectReason leer).",
            unit: "points"
        },
        effectReason: {
            en: "Why maskingEffectPp is empty; empty when it has a value. \"displayTooSlow\": the run ended with Skip today at the display check (fewer than 49.5 frames per second, or no plausible measurement); \"skipped\": the task was skipped before any main trial; \"endedEarly\": the task was ended during the main trials; \"tooFewValid\": fewer than 12 valid answers in a condition or fewer than 2 in a direction of one. The first that applies, in this order.",
            de: "Warum maskingEffectPp leer ist; leer, wenn es einen Wert hat. \"displayTooSlow\": Der Durchlauf endete mit \"Heute überspringen\" bei der Bildschirmprüfung (weniger als 49,5 Bilder pro Sekunde oder keine plausible Messung); \"skipped\": Die Aufgabe wurde vor dem ersten Hauptdurchgang übersprungen; \"endedEarly\": Die Aufgabe wurde während der Hauptdurchgänge beendet; \"tooFewValid\": weniger als 12 gültige Antworten in einer Bedingung oder weniger als 2 in einer Richtung einer Bedingung. Es gilt der erste zutreffende Grund in dieser Reihenfolge."
        },
        validByCondition: {
            en: `Number of valid answers per condition: ${MSK_CONDITIONS_EN} (16 main trials per condition); ${MSK_VALID_EN}. ${MAIN.en}`,
            de: `Anzahl der gültigen Antworten je Bedingung: ${MSK_CONDITIONS_DE} (16 Hauptdurchgänge je Bedingung); ${MSK_VALID_DE}. ${MAIN.de}`
        },
        omissionsByCondition: {
            en: "Number of technically intact trials without a choice within 2 s per condition, in the same form and order as validByCondition (a choice after 2 s or before the answer fields appeared counts as none).",
            de: "Anzahl der technisch intakten Durchgänge ohne Wahl innerhalb von 2 s je Bedingung, in derselben Form und Reihenfolge wie validByCondition (eine Wahl nach 2 s oder vor dem Erscheinen der Antwortfelder zählt als keine)."
        },
        technicalByCondition: {
            en: "Number of technically invalid trials per condition (see technicalCount), in the same form and order as validByCondition.",
            de: "Anzahl der technisch ungültigen Durchgänge je Bedingung (siehe technicalCount), in derselben Form und Reihenfolge wie validByCondition."
        },
        omissionPctByCondition: {
            en: "Per condition the trials without a choice in time as a share of the technically intact trials (valid answers plus those without a choice), in percent with one decimal, in the same form and order as validByCondition; \"x\" for a condition without such a trial.",
            de: "Je Bedingung die Durchgänge ohne Wahl in der Zeit als Anteil der technisch intakten Durchgänge (gültige Antworten plus die ohne Wahl), in Prozent mit einer Nachkommastelle, in derselben Form und Reihenfolge wie validByCondition; \"x\" für eine Bedingung ohne solchen Durchgang."
        },
        validByCell: {
            en: "Number of valid answers per condition and direction: 16 whole numbers separated by \"|\", condition by condition (without mask, ISI 0, ISI 50, ISI 150) and within each the directions of the crossbar up, right, down, left (4 main trials per cell). Main trials only.",
            de: "Anzahl der gültigen Antworten je Bedingung und Richtung: 16 ganze Zahlen, getrennt durch \"|\", Bedingung für Bedingung (ohne Maske, ISI 0, ISI 50, ISI 150) und darin die Richtungen des Querbalkens oben, rechts, unten, links (4 Hauptdurchgänge je Zelle). Nur Hauptdurchgänge."
        },
        correctByCell: {
            en: "Number of correct choices among the valid answers per condition and direction, in the same form and order as validByCell.",
            de: "Anzahl der richtigen Wahlen unter den gültigen Antworten je Bedingung und Richtung, in derselben Form und Reihenfolge wie validByCell."
        },
        mainTrials: same("Number of recorded main trials, technically invalid ones included (64 in a complete run).", "Anzahl der aufgezeichneten Hauptdurchgänge, technisch ungültige eingeschlossen (64 in einem vollständigen Durchlauf).", "count"),
        validCount: same(`Number of valid answers over all conditions; ${MSK_VALID_EN}. ${MAIN.en}`, `Anzahl der gültigen Antworten über alle Bedingungen; ${MSK_VALID_DE}. ${MAIN.de}`, "count"),
        omissionCount: same(`Number of technically intact trials without a choice within 2 s. ${MAIN.en}`, `Anzahl der technisch intakten Durchgänge ohne Wahl innerhalb von 2 s. ${MAIN.de}`, "count"),
        technicalCount: same(
            `Number of technically invalid trials, the sum of invalidHidden, invalidGeometry and invalidTiming. Such a trial is not repeated and is scored neither as correct nor as wrong. ${MAIN.en}`,
            `Anzahl der technisch ungültigen Durchgänge, die Summe aus invalidHidden, invalidGeometry und invalidTiming. Ein solcher Durchgang wird nicht wiederholt und weder als richtig noch als falsch gewertet. ${MAIN.de}`,
            "count"
        ),
        invalidHidden: same(
            "Technically invalid trials because the page was hidden during the trial before a choice was made (from the fixation dot to the end of the answer time). Main trials only.",
            "Technisch ungültige Durchgänge, weil die Seite während des Durchgangs verdeckt war, bevor gewählt wurde (vom Fixationspunkt bis zum Ende der Antwortzeit). Nur Hauptdurchgänge.",
            "count"
        ),
        invalidGeometry: same(
            "Technically invalid trials because the stimulus area, the window width, the orientation, the browser zoom or the pinch zoom changed between the onset of the T and the onset of the answer fields. Main trials only.",
            "Technisch ungültige Durchgänge, weil sich zwischen dem Beginn des T und dem Erscheinen der Antwortfelder der Reizbereich, die Fensterbreite, die Ausrichtung, der Browserzoom oder der Fingerzoom geändert hat. Nur Hauptdurchgänge.",
            "count"
        ),
        invalidTiming: same(
            "Technically invalid trials because of the frames between the onset of the T and the onset of the answer fields: an interval longer than 1.5 median frames, or the duration of the T, the onset of the mask after the end of the T, the duration of the mask or the onset of the answer fields after the end of the T more than one median frame off its plan. The choice of such a trial stays in responses but is not scored. Main trials only.",
            "Technisch ungültige Durchgänge wegen der Bildwechsel zwischen dem Beginn des T und dem Erscheinen der Antwortfelder: ein Abstand länger als 1,5 mittlere Bildwechsel oder die Dauer des T, der Beginn der Maske nach dem Ende des T, die Dauer der Maske oder das Erscheinen der Antwortfelder nach dem Ende des T um mehr als einen mittleren Bildwechsel neben dem Plan. Die Wahl eines solchen Durchgangs bleibt in responses stehen, wird aber nicht gewertet. Nur Hauptdurchgänge.",
            "count"
        ),
        earlyPresses: same(
            "Number of new presses of a digit 1 to 4, or presses on an answer field, during a trial before the answer fields appeared; they were discarded. Summed over the main trials.",
            "Anzahl neuer Drücke auf eine Ziffer 1 bis 4 oder auf ein Antwortfeld während eines Durchgangs, bevor die Antwortfelder erschienen; sie wurden verworfen. Summe über die Hauptdurchgänge.",
            "count"
        ),
        practiceCorrect: same(
            "Number of correct choices in the 8 practice trials (each direction once without a mask and once with ISI 150 ms), counted on technically intact trials only.",
            "Anzahl der richtigen Wahlen in den 8 Übungsdurchgängen (jede Richtung einmal ohne Maske und einmal mit ISI 150 ms), nur in technisch intakten Durchgängen gezählt.",
            "count"
        ),
        frameMs: {
            en: `The median frame interval in ms, two decimals, ${MSK_SEGMENTS_EN}.`,
            de: `Der Median des Bildwechselabstands in ms, zwei Nachkommastellen, ${MSK_SEGMENTS_DE}.`
        },
        framePlan: {
            en: `The planned whole frames, ${MSK_SEGMENTS_EN}. Each entry is five numbers separated by commas: the T (nominal 33.3 ms), ISI 50 ms, ISI 150 ms, the mask (100 ms) and the time from the end of the T to the answer fields (300 ms), each the nearest whole number of frames, at least 1.`,
            de: `Die geplanten ganzen Bildwechsel, ${MSK_SEGMENTS_DE}. Jeder Eintrag sind fünf Zahlen, getrennt durch Kommas: das T (nominell 33,3 ms), ISI 50 ms, ISI 150 ms, die Maske (100 ms) und die Zeit vom Ende des T bis zu den Antwortfeldern (300 ms), jeweils die nächste ganze Zahl von Bildwechseln, mindestens 1.`
        },
        slowDisplayCount: same(
            "Number of frame measurements after which the next part did not start: fewer than 49.5 frames per second, or no plausible median frame.",
            "Anzahl der Bildwechselmessungen, nach denen der nächste Teil nicht begann: weniger als 49,5 Bilder pro Sekunde oder kein plausibler Median.",
            "count"
        ),
        irregularNotices: same(
            "Number of frame measurements after which the notice of an irregular display was shown before the part: at least 3 measured intervals longer than 1.5 median frames, or at least 25% of the trials of the part before (the practice before block 1, block 1 before block 2) technically invalid.",
            `Anzahl der Bildwechselmessungen, nach denen vor dem Teil der Hinweis auf eine unregelmäßige Anzeige erschien: mindestens 3 gemessene Abstände länger als 1,5 mittlere Bildwechsel oder mindestens 25${NBSP}% technisch ungültige Durchgänge im Teil davor (die Übung vor Block 1, Block 1 vor Block 2).`,
            "count"
        ),
        targetMsMedian: same(
            "Median of the measured duration of the T over the main trials that reached the answer fields, technically invalid ones included, one decimal. Empty without one.",
            "Median der gemessenen Dauer des T über die Hauptdurchgänge, die bis zu den Antwortfeldern kamen, technisch ungültige eingeschlossen, eine Nachkommastelle. Leer ohne solchen Durchgang.",
            "ms"
        ),
        soaMsMedians: {
            en: "Median of the measured time from the onset of the T to the onset of the mask (the SOA) per masked condition, one decimal: three values separated by \"|\" in the order ISI 0, ISI 50, ISI 150; \"x\" for a condition without a measurement. Main trials that reached the answer fields, technically invalid ones included.",
            de: "Median der gemessenen Zeit vom Beginn des T bis zum Beginn der Maske (die SOA) je Bedingung mit Maske, eine Nachkommastelle: drei Werte, getrennt durch \"|\", in der Reihenfolge ISI 0, ISI 50, ISI 150; \"x\" für eine Bedingung ohne Messung. Hauptdurchgänge, die bis zu den Antwortfeldern kamen, technisch ungültige eingeschlossen."
        },
        maskMsMedian: same(
            "Median of the measured duration of the mask over the masked main trials that reached the answer fields, technically invalid ones included, one decimal. Empty without one.",
            "Median der gemessenen Dauer der Maske über die Hauptdurchgänge mit Maske, die bis zu den Antwortfeldern kamen, technisch ungültige eingeschlossen, eine Nachkommastelle. Leer ohne solchen Durchgang.",
            "ms"
        ),
        answerOnsetMsMedian: same(
            "Median of the measured time from the end of the T to the onset of the answer fields over the main trials that reached them, technically invalid ones included, one decimal. Empty without one.",
            "Median der gemessenen Zeit vom Ende des T bis zum Erscheinen der Antwortfelder über die Hauptdurchgänge, die bis dahin kamen, technisch ungültige eingeschlossen, eine Nachkommastelle. Leer ohne solchen Durchgang.",
            "ms"
        ),
        seed: {
            en: "The seed from which the masks and the trial order of the run were drawn. Empty without the run's closing record.",
            de: "Der Startwert, aus dem die Masken und die Durchgangsfolge des Durchlaufs gezogen wurden. Leer ohne den Abschlussdatensatz des Durchlaufs."
        },
        generatorVersion: {
            en: "The version of the generator of masks and order, \"msk-gen-1\" in this task version.",
            de: "Die Version des Generators für Masken und Reihenfolge, in dieser Aufgabenversion \"msk-gen-1\"."
        },
        materialVersion: {
            en: "The version of the material (size of the T, density of the mask), \"msk-mat-1\" in this task version.",
            de: "Die Version des Materials (Größe des T, Dichte der Maske), in dieser Aufgabenversion \"msk-mat-1\"."
        },
        trialPlan: {
            en: "The main trials in the order shown, separated by \"|\", four characters each: the condition U (without mask), A (ISI 0), B (ISI 50) or C (ISI 150); the mask number 00 to 15 (for a trial without mask a planning number only); the direction of the crossbar as its answer digit 1 (up), 2 (right), 3 (down), 4 (left). Example: A071. The masks themselves follow from seed and generatorVersion.",
            de: "Die Hauptdurchgänge in der gezeigten Reihenfolge, getrennt durch \"|\", je vier Zeichen: die Bedingung U (ohne Maske), A (ISI 0), B (ISI 50) oder C (ISI 150); die Maskennummer 00 bis 15 (bei einem Durchgang ohne Maske nur eine Planungsnummer); die Richtung des Querbalkens als ihre Antwortziffer 1 (oben), 2 (rechts), 3 (unten), 4 (links). Beispiel: A071. Die Masken selbst ergeben sich aus seed und generatorVersion."
        },
        responses: {
            en: "The choice per main trial, in the order of trialPlan, separated by \"|\": the digit 1 to 4 chosen, or x without a choice within 2 s. A trial made technically invalid by its frames keeps its choice; a trial interrupted by a hidden page or a changed view has x.",
            de: "Die Wahl je Hauptdurchgang, in der Reihenfolge von trialPlan, getrennt durch \"|\": die gewählte Ziffer 1 bis 4 oder x ohne Wahl innerhalb von 2 s. Ein wegen seiner Bildwechsel technisch ungültiger Durchgang behält seine Wahl; ein durch eine verdeckte Seite oder eine geänderte Ansicht unterbrochener Durchgang hat x."
        },
        validity: {
            en: "One character per main trial, in the order of trialPlan, without a separator: v (valid), o (no choice within 2 s), h (page hidden), g (stimulus area, window width or orientation changed), z (zoom or pinch zoom changed), f (a frame interval over 1.5 median frames), d (duration of the T off), m (onset or duration of the mask off), a (onset of the answer fields off), each \"off\" meaning more than one median frame away from the plan.",
            de: "Ein Zeichen je Hauptdurchgang, in der Reihenfolge von trialPlan, ohne Trennzeichen: v (gültig), o (keine Wahl innerhalb von 2 s), h (Seite verdeckt), g (Reizbereich, Fensterbreite oder Ausrichtung geändert), z (Zoom oder Fingerzoom geändert), f (ein Bildwechselabstand über 1,5 mittleren Bildwechseln), d (Dauer des T daneben), m (Beginn oder Dauer der Maske daneben), a (Erscheinen der Antwortfelder daneben), wobei \"daneben\" jeweils mehr als einen mittleren Bildwechsel vom Plan entfernt heißt."
        },
        responseTimes: {
            en: "The time from the onset of the answer fields to the choice per main trial in whole ms (0 to 2000), in the order of trialPlan, separated by \"|\"; x for a trial without a valid answer.",
            de: "Die Zeit vom Erscheinen der Antwortfelder bis zur Wahl je Hauptdurchgang in ganzen ms (0 bis 2000), in der Reihenfolge von trialPlan, getrennt durch \"|\"; x für einen Durchgang ohne gültige Antwort."
        },
        skipped: {
            en: "true when the student skipped the task (Skip task, or Skip today at the display check) before any main trial was recorded, else false.",
            de: "true, wenn die Aufgabe übersprungen wurde (\"Aufgabe überspringen\" oder \"Heute überspringen\" bei der Bildschirmprüfung), bevor ein Hauptdurchgang aufgezeichnet war, sonst false."
        },
        endedEarly: {
            en: "true when the student skipped the task (Skip task, or Skip today at the display check) after at least one main trial had been recorded, else false.",
            de: "true, wenn die Aufgabe abgebrochen wurde (\"Aufgabe überspringen\" oder \"Heute überspringen\" bei der Bildschirmprüfung), nachdem mindestens ein Hauptdurchgang aufgezeichnet war, sonst false."
        },
        suspectCount: same(
            "Always 0: this task has no rule for too fast answers; its own rule (effectReason) decides.",
            "Immer 0: Diese Aufgabe hat keine Regel für zu schnelle Antworten; ihre eigene Regel (effectReason) entscheidet.",
            "count"
        ),
        timeoutRate: {
            en: "Always 0: the missing choices are in omissionsByCondition and omissionPctByCondition.",
            de: "Immer 0: Die fehlenden Wahlen stehen in omissionsByCondition und omissionPctByCondition."
        },
        devicePixelRatio: {
            en: "The window's device pixel ratio at the end of the run, three decimals. Empty without the run's closing record.",
            de: "Das Verhältnis von Geräte- zu CSS-Bildpunkten des Fensters am Ende des Durchlaufs, drei Nachkommastellen. Leer ohne den Abschlussdatensatz des Durchlaufs."
        },
        uiLanguage: {
            en: "The language code of the app's interface at the end of the run (for example \"de\" or \"en\"). Empty without the run's closing record.",
            de: "Der Sprachcode der Oberfläche der App am Ende des Durchlaufs (zum Beispiel \"de\" oder \"en\"). Leer ohne den Abschlussdatensatz des Durchlaufs."
        }
    }
}

// --- prior_entry ----------------------------------------------------------------

const PEN_VALID_EN = "a valid answer is an answer within 2.5 s from the frame showing both shapes, not too early, on a technically intact main trial"
const PEN_VALID_DE = "eine gültige Antwort ist eine Antwort innerhalb von 2,5 s ab dem Bildwechsel mit beiden Formen, nicht zu früh, in einem technisch intakten Hauptdurchgang"
const PEN_LEVELS_EN = "the nine onset differences in steps of about 33 ms from the shape in the marked box about 133 ms later to about 133 ms earlier"
const PEN_LEVELS_DE = "die neun Abstände in Schritten von etwa 33 ms, von der Form im markierten Kästchen etwa 133 ms später bis etwa 133 ms früher"
const PEN_DESCRIBED_EN = "Empty when the part did not run all 54 main trials or ran with a switched frame plan (status \"notRun\" or \"mixedStep\")"
const PEN_DESCRIBED_DE = "Leer, wenn der Teil nicht alle 54 Hauptdurchgänge durchlief oder mit gewechseltem Bildwechselplan lief (Status \"notRun\" oder \"mixedStep\")"
const PEN_TOKEN_EN = "Each token: the onset difference as 0 to 8 (4 = both shapes in the same frame, 5 to 8 = the shape in the marked box 1 to 4 steps first, 3 to 0 = 1 to 4 steps later); the marked side l or r (n = no marking; then the next letter names the shape in the left box); the shape in the marked box c (circle) or q (square); the answer c or q in the order part (the shape named first), g (same time) or n (in sequence) in the simultaneity part, \"-\" without one; the status v (valid), a (too early: a press from the marking on, before both shapes), s (no answer within 2.5 s), h (page hidden), z (window width, zoom, pinch zoom, orientation or stage changed), u (irregular frames); the input k (key), t (touch), m (mouse), p (pen), x (assistive), \"-\" without one; then after a dot the answer time in whole ms from the frame showing both shapes (x without an answer) and after another dot the measured onset difference in whole ms (x without the frame of both shapes). Example: 8lccvk.512.133. Since November 2026 the input x no longer occurs: an activation by assistive technology is recorded as k."
const PEN_TOKEN_DE = "Jedes Kürzel: der Abstand als 0 bis 8 (4 = beide Formen im selben Bildwechsel, 5 bis 8 = die Form im markierten Kästchen 1 bis 4 Schritte zuerst, 3 bis 0 = 1 bis 4 Schritte später); die markierte Seite l oder r (n = keine Markierung; dann nennt der nächste Buchstabe die Form im linken Kästchen); die Form im markierten Kästchen c (Kreis) oder q (Quadrat); die Antwort c oder q im Reihenfolgeteil (die als erste genannte Form), g (gleichzeitig) oder n (nacheinander) im Gleichzeitigkeitsteil, \"-\" ohne Antwort; der Status v (gültig), a (zu früh: ein Druck ab der Markierung, vor beiden Formen), s (keine Antwort innerhalb von 2,5 s), h (Seite verdeckt), z (Fensterbreite, Zoom, Fingerzoom, Ausrichtung oder Bühne geändert), u (unregelmäßige Bildwechsel); die Eingabe k (Taste), t (Touch), m (Maus), p (Stift), x (Hilfstechnik), \"-\" ohne Eingabe; dann nach einem Punkt die Antwortzeit in ganzen ms ab dem Bildwechsel mit beiden Formen (x ohne Antwort) und nach einem weiteren Punkt der gemessene Abstand in ganzen ms (x ohne den Bildwechsel mit beiden Formen). Beispiel: 8lccvk.512.133. Seit November 2026 kommt die Eingabe x nicht mehr vor: Eine Auslösung durch Hilfstechnik wird als k aufgezeichnet."

const PRIOR_ENTRY: TaskColumnDescriptions = {
    version: "1.0",
    source: {
        file: "priorEntryLogic.ts",
        functions: [
            "computePriorEntrySummary",
            "scoreJudgment",
            "penLevelCounts",
            "penSpearmanKarber",
            "penSjCentroid",
            "penOrderCorrectPct",
            "penSjContrast",
            "enoughValid",
            "penTojStatus",
            "penSjStatus",
            "penMedian",
            "share",
            "roundTo",
            "countsText",
            "penPracticeRound",
            "penPracticeCorrect",
            "blockSegmentOf",
            "practiceSegmentOf",
            "penToken",
            "buildPenTrialRecord",
            "penCorrectResponse",
            "checkPriorEntryPresentation",
            "penUsableFrameMs",
            "penFramePlan",
            "penPlanText"
        ],
        fingerprint: "f699f532"
    },
    columns: {
        peToj: {
            en: `Shift towards the marked shape in the order judgment, in ms with one decimal: minus the point of subjective simultaneity by the Spearman-Kärber method, PSS = x8 + s/2 minus s times the sum of the nine shares p, where s is the step of the part's first main trial (frames per step times the median frame, about 33.3 ms), x8 = 4 s, and p is the share of valid answers naming the shape in the marked box as the first one at each onset difference (no smoothing). Positive: the marked shape is judged first even when it comes somewhat later. ${PEN_VALID_EN}. Empty unless tojStatus is "ok".`,
            de: `Verschiebung zugunsten der markierten Form im Reihenfolgeurteil, in ms mit einer Nachkommastelle: minus der Punkt subjektiver Gleichzeitigkeit nach Spearman-Kärber, PSS = x8 + s/2 minus s mal die Summe der neun Anteile p; s ist der Schritt des ersten Hauptdurchgangs des Teils (Bildwechsel je Schritt mal mittlerer Bildwechsel, etwa 33,3 ms), x8 = 4 s, und p ist je Abstand der Anteil der gültigen Antworten, die die Form im markierten Kästchen als erste nennen (ohne Glättung). Positiv: Die markierte Form wird auch dann als erste beurteilt, wenn sie etwas später kommt. ${PEN_VALID_DE}. Leer, wenn tojStatus nicht "ok" ist.`,
            unit: "ms"
        },
        peSj: {
            en: "Shift towards the marked shape in the simultaneity judgment, in ms with one decimal: minus the centroid of the \"same time\" answers, the sum of x times q divided by the sum of q over the nine onset differences, where x is the onset difference in ms (the step of the part's first main trial times minus 4 to 4, positive when the marked shape came first) and q the share of valid answers \"same time\" there. Positive: \"same time\" is answered most around differences where the marked shape came later. Empty unless sjStatus is \"ok\".",
            de: "Verschiebung zugunsten der markierten Form im Gleichzeitigkeitsurteil, in ms mit einer Nachkommastelle: minus der Schwerpunkt der Antworten \"gleichzeitig\", die Summe aus x mal q geteilt durch die Summe der q über die neun Abstände; x ist der Abstand in ms (Schritt des ersten Hauptdurchgangs des Teils mal minus 4 bis 4, positiv, wenn die markierte Form zuerst kam), q der Anteil der gültigen Antworten \"gleichzeitig\" dort. Positiv: \"gleichzeitig\" wird vor allem bei Abständen geantwortet, in denen die markierte Form später kam. Leer, wenn sjStatus nicht \"ok\" ist.",
            unit: "ms"
        },
        peDiff: same("peToj minus peSj, one decimal. Empty when one of the two is missing.", "peToj minus peSj, eine Nachkommastelle. Leer, wenn einer der beiden Werte fehlt.", "ms"),
        tojStatus: {
            en: "Whether the order part gives a value, the first that applies in this order: \"notRun\" (the order part did not finish all 54 main trials), \"mixedStep\" (a new frame measurement during its main trials was more than 10% off the part's first one, so the frame plan switched), \"tooFew\" (fewer than 3 valid answers at one of the nine onset differences, or fewer than 40 valid answers in all), \"noOrder\" (tojOrderCorrectPct below 75), else \"ok\".",
            de: `Ob der Reihenfolgeteil einen Wert ergibt, der erste zutreffende Fall in dieser Reihenfolge: "notRun" (der Reihenfolgeteil hat nicht alle 54 Hauptdurchgänge abgeschlossen), "mixedStep" (eine neue Bildwechselmessung während seiner Hauptdurchgänge lag mehr als 10${NBSP}% neben der ersten des Teils, der Bildwechselplan wechselte daher), "tooFew" (weniger als 3 gültige Antworten bei einem der neun Abstände oder weniger als 40 gültige Antworten insgesamt), "noOrder" (tojOrderCorrectPct unter 75), sonst "ok".`
        },
        sjStatus: {
            en: "The same for the simultaneity part, with \"flat\" in place of \"noOrder\": sjContrastPts below 25 points (or not computable).",
            de: "Dasselbe für den Gleichzeitigkeitsteil, mit \"flat\" statt \"noOrder\": sjContrastPts unter 25 Punkten (oder nicht berechenbar)."
        },
        blockOrder: {
            en: "Which part came first: \"tojFirst\" (the order judgment) or \"sjFirst\" (the simultaneity judgment), as the server assigned it (drawn at random on the try-out page).",
            de: "Welcher Teil zuerst kam: \"tojFirst\" (das Reihenfolgeurteil) oder \"sjFirst\" (das Gleichzeitigkeitsurteil), wie vom Server zugewiesen (auf der Ausprobierseite zufällig gezogen)."
        },
        tojCuedFirst: {
            en: `Order part, per onset difference "k/n": n valid answers, k of them naming the shape in the marked box as the first one; nine entries separated by "|" for ${PEN_LEVELS_EN} (the fifth entry: both in the same frame). Always filled, also for an unfinished part; ${PEN_VALID_EN}.`,
            de: `Reihenfolgeteil, je Abstand "k/n": n gültige Antworten, davon k, die die Form im markierten Kästchen als erste nennen; neun Einträge, getrennt durch "|", für ${PEN_LEVELS_DE} (der fünfte Eintrag: beide im selben Bildwechsel). Immer gefüllt, auch bei einem nicht beendeten Teil; ${PEN_VALID_DE}.`
        },
        sjSimultaneous: {
            en: "Simultaneity part, in the same form: k counts the answers \"same time\".",
            de: "Gleichzeitigkeitsteil, in derselben Form: k zählt die Antworten \"gleichzeitig\"."
        },
        tojAt0Pct: {
            en: `At the onset difference 0 (both shapes in the same frame): the share of valid order answers naming the shape in the marked box as the first one, in percent with one decimal. ${PEN_DESCRIBED_EN}, or without such an answer.`,
            de: `Beim Abstand 0 (beide Formen im selben Bildwechsel): Anteil der gültigen Reihenfolgeantworten, die die Form im markierten Kästchen als erste nennen, in Prozent mit einer Nachkommastelle. ${PEN_DESCRIBED_DE}, oder ohne solche Antwort.`,
            unit: "percent"
        },
        sjAt0Pct: {
            en: `At the onset difference 0: the share of valid simultaneity answers "same time", in percent with one decimal. ${PEN_DESCRIBED_EN}, or without such an answer.`,
            de: `Beim Abstand 0: Anteil der gültigen Gleichzeitigkeitsantworten "gleichzeitig", in Prozent mit einer Nachkommastelle. ${PEN_DESCRIBED_DE}, oder ohne solche Antwort.`,
            unit: "percent"
        },
        tojOrderCorrectPct: {
            en: `Correct orders at the four largest onset differences (about 100 and 133 ms, either direction): the valid order answers there that named the shape that really came first, as a share of all valid order answers there, in percent with one decimal. ${PEN_DESCRIBED_EN}, or without such an answer.`,
            de: `Richtige Reihenfolgen bei den vier größten Abständen (etwa 100 und 133 ms, in beide Richtungen): die gültigen Reihenfolgeantworten dort, die die tatsächlich erste Form nannten, als Anteil aller gültigen Reihenfolgeantworten dort, in Prozent mit einer Nachkommastelle. ${PEN_DESCRIBED_DE}, oder ohne solche Antwort.`,
            unit: "percent"
        },
        sjContrastPts: {
            en: `The mean share of "same time" at the three smallest onset differences (about 33 ms either way and 0) minus the mean share at the four largest (about 100 and 133 ms either way), each share over the valid simultaneity answers at its onset difference, the means unweighted, in percentage points with one decimal. ${PEN_DESCRIBED_EN}, or when one of these seven onset differences has no valid answer.`,
            de: `Der mittlere Anteil "gleichzeitig" bei den drei kleinsten Abständen (etwa 33 ms in beide Richtungen und 0) minus der mittlere Anteil bei den vier größten (etwa 100 und 133 ms in beide Richtungen), jeder Anteil über die gültigen Gleichzeitigkeitsantworten bei seinem Abstand, die Mittel ungewichtet, in Prozentpunkten mit einer Nachkommastelle. ${PEN_DESCRIBED_DE}, oder wenn einer dieser sieben Abstände keine gültige Antwort hat.`,
            unit: "points"
        },
        circleFirstPct: {
            en: `Share of the valid order answers naming the circle as the first shape, all onset differences together, in percent with one decimal. ${PEN_DESCRIBED_EN} (for the order part), or without such an answer.`,
            de: `Anteil der gültigen Reihenfolgeantworten, die den Kreis als erste Form nennen, alle Abstände zusammen, in Prozent mit einer Nachkommastelle. ${PEN_DESCRIBED_DE} (für den Reihenfolgeteil), oder ohne solche Antwort.`,
            unit: "percent"
        },
        medianAnswerMs: {
            en: "\"order|simultaneity\": per part the median answer time of the valid main answers, from the frame showing both shapes, in whole ms; x when the part did not run all 54 main trials, ran with a switched frame plan, or has no valid answer.",
            de: "\"order|simultaneity\" (Reihenfolge|Gleichzeitigkeit): je Teil der Median der Antwortzeit der gültigen Hauptantworten, ab dem Bildwechsel mit beiden Formen, in ganzen ms; x, wenn der Teil nicht alle 54 Hauptdurchgänge durchlief, mit gewechseltem Bildwechselplan lief oder keine gültige Antwort hat."
        },
        trialCounts: {
            en: "\"v,a,s,t|v,a,s,t\": per part (order first, then simultaneity, whatever the order of the run) the numbers of main trials that were valid, too early (a press from the marking on, before both shapes), without an answer within 2.5 s, and technically invalid (h + z + u of technicalByCause). A technically invalid trial counts as such even when it was also too early or unanswered.",
            de: "\"v,a,s,t|v,a,s,t\": je Teil (zuerst Reihenfolge, dann Gleichzeitigkeit, unabhängig von der Reihenfolge im Durchlauf) die Zahl der Hauptdurchgänge, die gültig, zu früh (ein Druck ab der Markierung, vor beiden Formen), ohne Antwort innerhalb von 2,5 s und technisch ungültig (h + z + u aus technicalByCause) waren. Ein technisch ungültiger Durchgang zählt als solcher, auch wenn er zugleich zu früh oder unbeantwortet war."
        },
        technicalByCause: {
            en: "\"h,z,u|h,z,u\": per part (order, then simultaneity) the technically invalid main trials by cause: h the page was hidden, z the window width, zoom, pinch zoom, orientation or stage changed (both from the onset of the cross to the end of the trial), u irregular frames (an interval over 1.5 median frames from the marking to just after both shapes appeared, a measured onset difference more than one median frame off its plan, or a measured marking-to-first-shape time more than one median frame off its plan).",
            de: "\"h,z,u|h,z,u\": je Teil (Reihenfolge, dann Gleichzeitigkeit) die technisch ungültigen Hauptdurchgänge nach Ursache: h Seite verdeckt, z Fensterbreite, Zoom, Fingerzoom, Ausrichtung oder Bühne geändert (beides vom Beginn des Kreuzes bis zum Ende des Durchgangs), u unregelmäßige Bildwechsel (ein Abstand über 1,5 mittlere Bildwechsel von der Markierung bis kurz nach dem Erscheinen beider Formen, ein gemessener Abstand der Formen oder eine gemessene Zeit von der Markierung bis zur ersten Form mehr als einen mittleren Bildwechsel neben dem Plan)."
        },
        earlyPresses: same(
            "Number of presses during the fixation cross (counted and otherwise ignored), summed over the main trials of both parts.",
            "Anzahl der Drücke während des Fixationskreuzes (gezählt, sonst ignoriert), Summe über die Hauptdurchgänge beider Teile.",
            "count"
        ),
        windowBlurs: same(
            "Number of times the browser window lost the focus while the task ran (preparations, trials, pauses and the screens after a practice and between the parts; not the start screen). Only counted.",
            "Anzahl der Male, die das Browserfenster den Fokus verlor, während die Aufgabe lief (Vorbereitungen, Durchgänge, Pausen und die Bildschirme nach einer Übung und zwischen den Teilen; nicht der Startbildschirm). Nur gezählt.",
            "count"
        ),
        inputMethods: {
            en: "\"key|touch|mouse|pen|assistive\": the number of main trials of both parts with an answer given by each input (assistive: a click without a pointer press, as from assistive technology). Too early presses are not answers and are not counted here. Since November 2026 an activation by assistive technology is recorded as a key press; the fifth number is then 0.",
            de: "\"key|touch|mouse|pen|assistive\" (Taste, Touch, Maus, Stift, Hilfstechnik): die Zahl der Hauptdurchgänge beider Teile mit einer Antwort über die jeweilige Eingabe (Hilfstechnik: ein Klick ohne Zeigerdruck, etwa durch assistive Technik). Zu frühe Drücke sind keine Antworten und zählen hier nicht. Seit November 2026 wird eine Auslösung durch Hilfstechnik als Tastendruck aufgezeichnet; die fünfte Zahl ist dann 0."
        },
        practiceCorrect: {
            en: "\"t1|t2|s1|s2\": correct answers (of 4) in the order practice round 1 and its optional repeat round 2, then the simultaneity practice rounds 1 and 2; x for a round that did not run. Per place the last attempt that was not voided by a hidden page or a changed view counts, and only a valid answer can be correct.",
            de: "\"t1|t2|s1|s2\": richtige Antworten (von 4) in Übungsrunde 1 der Reihenfolge und ihrer freiwilligen Wiederholung, Runde 2, dann in den Übungsrunden 1 und 2 der Gleichzeitigkeit; x für eine Runde, die nicht lief. Je Platz zählt der letzte Versuch, der nicht durch eine verdeckte Seite oder eine geänderte Ansicht ungültig wurde, und nur eine gültige Antwort kann richtig sein."
        },
        practiceInterrupted: same(
            "Number of practice trials voided by a hidden page or a changed view (each was shown again).",
            "Anzahl der Übungsdurchgänge, die durch eine verdeckte Seite oder eine geänderte Ansicht ungültig wurden (jeder wurde erneut gezeigt).",
            "count"
        ),
        mainTrials: same("Number of recorded main trials of both parts, technically invalid ones included (108 in a complete run).", "Anzahl der aufgezeichneten Hauptdurchgänge beider Teile, technisch ungültige eingeschlossen (108 in einem vollständigen Durchlauf).", "count"),
        frameMs: {
            en: "\"order practice|order|simultaneity practice|simultaneity\": the median frame interval in ms of the last recorded frame measurement of each section, two decimals; x when it gave no plausible median (the 60 Hz plan was used), \"-\" for a section that did not run.",
            de: "\"order practice|order|simultaneity practice|simultaneity\" (Übung Reihenfolge|Reihenfolge|Übung Gleichzeitigkeit|Gleichzeitigkeit): der Median des Bildwechselabstands in ms aus der letzten aufgezeichneten Bildwechselmessung jedes Abschnitts, zwei Nachkommastellen; x, wenn sie keinen plausiblen Median ergab (der 60-Hz-Plan galt), \"-\" für einen Abschnitt, der nicht lief."
        },
        framePlan: {
            en: "\"c,g,u|c,g,u\": per main part (order, then simultaneity) the frame plan of its first main trial in whole frames: c the marking (nearest to 50 ms), g the gap to the first shape (nearest to 100 ms minus c, at least 1), u one step of the onset differences (nearest to 33.3 ms); \"-\" for a part without a main trial.",
            de: "\"c,g,u|c,g,u\": je Hauptteil (Reihenfolge, dann Gleichzeitigkeit) der Bildwechselplan seines ersten Hauptdurchgangs in ganzen Bildwechseln: c die Markierung (am nächsten an 50 ms), g die Lücke bis zur ersten Form (am nächsten an 100 ms, minus c, mindestens 1), u ein Schritt der Abstände (am nächsten an 33,3 ms); \"-\" für einen Teil ohne Hauptdurchgang."
        },
        stepMs: {
            en: "\"order|simultaneity\": the step of the onset differences of each part's first main trial, u frames times the median frame (1000/60 ms without a plausible median), in ms with one decimal; \"-\" for a part without a main trial.",
            de: "\"order|simultaneity\" (Reihenfolge|Gleichzeitigkeit): der Schritt der Abstände im ersten Hauptdurchgang jedes Teils, u Bildwechsel mal mittlerer Bildwechsel (1000/60 ms ohne plausiblen Median), in ms mit einer Nachkommastelle; \"-\" für einen Teil ohne Hauptdurchgang."
        },
        soaMeasuredMedians: {
            en: "\"a,b,c,d|a,b,c,d\": per part (order, then simultaneity) the median measured onset difference of the two shapes, in whole ms, at 1, 2, 3 and 4 steps (about 33, 67, 100 and 133 ms, both directions together), over the main trials with that measurement, technically invalid ones included; x where there is none.",
            de: "\"a,b,c,d|a,b,c,d\": je Teil (Reihenfolge, dann Gleichzeitigkeit) der Median des gemessenen Abstands der beiden Formen in ganzen ms bei 1, 2, 3 und 4 Schritten (etwa 33, 67, 100 und 133 ms, beide Richtungen zusammen), über die Hauptdurchgänge mit dieser Messung, technisch ungültige eingeschlossen; x, wo es keine gibt."
        },
        ctiMeasuredMedian: same(
            "Median of the measured time from the frame of the marking to the frame of the first shape (at 0 ms: of both shapes), over the main trials of both parts with that measurement, technically invalid ones included, one decimal (planned: about 100 ms). Empty without one.",
            "Median der gemessenen Zeit vom Bildwechsel der Markierung bis zum Bildwechsel der ersten Form (bei 0 ms: beider Formen), über die Hauptdurchgänge beider Teile mit dieser Messung, technisch ungültige eingeschlossen, eine Nachkommastelle (geplant: etwa 100 ms). Leer ohne Messung.",
            "ms"
        ),
        devicePixelRatio: {
            en: "The window's device pixel ratio at the end of the run, three decimals. Empty without the run's closing record.",
            de: "Das Verhältnis von Geräte- zu CSS-Bildpunkten des Fensters am Ende des Durchlaufs, drei Nachkommastellen. Leer ohne den Abschlussdatensatz des Durchlaufs."
        },
        tojTrials1: {
            en: `The main trials 1 to 18 of the order part in the order shown, one token each, separated by ";". ${PEN_TOKEN_EN}`,
            de: `Die Hauptdurchgänge 1 bis 18 des Reihenfolgeteils in der gezeigten Reihenfolge, je ein Kürzel, getrennt durch ";". ${PEN_TOKEN_DE}`
        },
        tojTrials2: { en: "The same for the order part's main trials 19 to 36.", de: "Dasselbe für die Hauptdurchgänge 19 bis 36 des Reihenfolgeteils." },
        tojTrials3: { en: "The same for the order part's main trials 37 to 54.", de: "Dasselbe für die Hauptdurchgänge 37 bis 54 des Reihenfolgeteils." },
        sjTrials1: { en: "The same as tojTrials1 for the simultaneity part's main trials 1 to 18.", de: "Dasselbe wie tojTrials1 für die Hauptdurchgänge 1 bis 18 des Gleichzeitigkeitsteils." },
        sjTrials2: { en: "The same for the simultaneity part's main trials 19 to 36.", de: "Dasselbe für die Hauptdurchgänge 19 bis 36 des Gleichzeitigkeitsteils." },
        sjTrials3: { en: "The same for the simultaneity part's main trials 37 to 54.", de: "Dasselbe für die Hauptdurchgänge 37 bis 54 des Gleichzeitigkeitsteils." },
        practiceTrials: {
            en: "\"t:…|s:…\": the 4 tokens (as in tojTrials1, separated by \";\") of the last practice round that ran in the order part (after \"t:\") and in the simultaneity part (after \"s:\"), in plan order, per place the last attempt not voided by a hidden page or a changed view; nothing after the colon when no round ran.",
            de: "\"t:…|s:…\": die 4 Kürzel (wie in tojTrials1, getrennt durch \";\") der letzten gelaufenen Übungsrunde im Reihenfolgeteil (nach \"t:\") und im Gleichzeitigkeitsteil (nach \"s:\"), in der Reihenfolge des Plans, je Platz der letzte Versuch, der nicht durch eine verdeckte Seite oder eine geänderte Ansicht ungültig wurde; nichts nach dem Doppelpunkt, wenn keine Runde lief."
        },
        seed: {
            en: "The seed from which the whole plan of the run (both parts and all practice rounds) was drawn. Empty without the run's closing record.",
            de: "Der Startwert, aus dem der ganze Plan des Durchlaufs (beide Teile und alle Übungsrunden) gezogen wurde. Leer ohne den Abschlussdatensatz des Durchlaufs."
        },
        generatorVersion: {
            en: "The version of the plan generator, \"pen-gen-1\" in this task version.",
            de: "Die Version des Plangenerators, in dieser Aufgabenversion \"pen-gen-1\"."
        },
        materialVersion: {
            en: "The version of the material (boxes, cross, circle and square drawn in code), \"prior-entry-visual-1\" in this task version.",
            de: "Die Version des Materials (Kästchen, Kreuz, Kreis und Quadrat im Code gezeichnet), in dieser Aufgabenversion \"prior-entry-visual-1\"."
        },
        uiLanguage: {
            en: "\"de\" or \"en\": the language of the task's texts in this run, German for a German interface and English for every other one (also without the run's closing record).",
            de: "\"de\" oder \"en\": die Sprache der Aufgabentexte in diesem Durchlauf, Deutsch bei deutscher Oberfläche und Englisch bei jeder anderen (auch ohne Abschlussdatensatz des Durchlaufs)."
        },
        durationSec: same(
            "Time from the opening of the task's start screen to the end of the run, in whole seconds. Empty without the run's closing record.",
            "Zeit vom Öffnen des Startbildschirms der Aufgabe bis zum Ende des Durchlaufs, in ganzen Sekunden. Leer ohne den Abschlussdatensatz des Durchlaufs."
        ),
        skipped: {
            en: "true when the student chose Skip task (on the start screen) and no main trial was recorded, else false.",
            de: "true, wenn \"Aufgabe überspringen\" (auf dem Startbildschirm) gewählt wurde und kein Hauptdurchgang aufgezeichnet ist, sonst false."
        },
        endedEarly: {
            en: "true when the student ended the task with End task (possible from the first practice on), else false.",
            de: "true, wenn die Aufgabe mit \"Aufgabe beenden\" beendet wurde (ab der ersten Übung möglich), sonst false."
        },
        abortPhase: {
            en: "Where the task was ended with End task, by position in the run: \"practice1\", \"block1\" (the first part's practice and main trials), \"switch\" (the screen between the parts), \"practice2\", \"block2\" (the second part's); which judgment a part had follows from blockOrder. Empty unless endedEarly is true.",
            de: "Wo die Aufgabe mit \"Aufgabe beenden\" beendet wurde, nach Position im Durchlauf: \"practice1\", \"block1\" (Übung und Hauptdurchgänge des ersten Teils), \"switch\" (der Bildschirm zwischen den Teilen), \"practice2\", \"block2\" (die des zweiten Teils); welches Urteil ein Teil hatte, ergibt sich aus blockOrder. Leer, wenn endedEarly nicht true ist."
        },
        repeat: {
            en: "true when this browser had already reached the first fixation cross of the first main part of this task in the same session run before this run started (a repeat on the device), else false. Always false outside a session.",
            de: "true, wenn dieser Browser im selben Sitzungsdurchlauf schon früher das erste Fixationskreuz des ersten Hauptteils dieser Aufgabe erreicht hatte, bevor dieser Durchlauf begann (eine Wiederholung auf dem Gerät), sonst false. Außerhalb einer Sitzung immer false."
        },
        qualityExclude: {
            en: "true when repeat, skipped or endedEarly is true: the run stays in the file with its values but is left out of the class result. Else false.",
            de: "true, wenn repeat, skipped oder endedEarly true ist: Der Durchlauf bleibt mit seinen Werten in der Datei, zählt aber nicht zum Klassenergebnis. Sonst false."
        },
        suspectCount: same("Always 0: the task's own rules (the status columns and qualityExclude) decide.", "Immer 0: Die eigenen Regeln der Aufgabe (die Statusspalten und qualityExclude) entscheiden.", "count"),
        timeoutRate: {
            en: "Always 0: trials without an answer are counted in trialCounts.",
            de: "Immer 0: Durchgänge ohne Antwort stehen in trialCounts."
        }
    }
}

// --- oddball --------------------------------------------------------------------

const ODD_VALID_EN = "a valid trial has the correct key or field and an answer time, rounded to whole ms, of 150 to 1500 ms from the shape's frame, without a technical fault"
const ODD_VALID_DE = "ein gültiger Durchgang hat die richtige Taste oder das richtige Feld und eine auf ganze ms gerundete Antwortzeit von 150 bis 1500 ms ab dem Bildwechsel der Form, ohne technischen Fehler"
const ODD_HAS_EFFECT_EN = "Empty unless the run is complete and both parts have at least 40 valid frequent and 10 valid rare trials"
const ODD_HAS_EFFECT_DE = "Leer, außer der Durchlauf ist vollständig und beide Teile haben mindestens 40 gültige häufige und 10 gültige seltene Durchgänge"
const ODD_PART_ORDER_EN = "four values separated by \"|\" in the order frequent part 1, rare part 1, frequent part 2, rare part 2"
const ODD_PART_ORDER_DE = "vier Werte, getrennt durch \"|\", in der Reihenfolge häufig Teil 1, selten Teil 1, häufig Teil 2, selten Teil 2"
const ODD_STATUS_EN = "v (valid), e (the other key or field), s (no answer within 1500 ms), a (too early: under 150 ms), h (page hidden), w (another window took the focus), z (window width, zoom, pinch zoom, orientation or stage changed), u (the shape's first frame interval over 1.5 median frames)"
const ODD_STATUS_DE = "v (gültig), e (die andere Taste oder das andere Feld), s (keine Antwort innerhalb von 1500 ms), a (zu früh: unter 150 ms), h (Seite verdeckt), w (ein anderes Fenster bekam den Fokus), z (Fensterbreite, Zoom, Fingerzoom, Ausrichtung oder Bühne geändert), u (der erste Bildwechselabstand der Form über 1,5 mittleren Bildwechseln)"

const ODDBALL: TaskColumnDescriptions = {
    version: "1.0",
    source: {
        file: "oddballLogic.ts",
        functions: [
            "computeOddballSummary",
            "scoreOddballPart",
            "oddEffectsOf",
            "oddMedian",
            "fixed",
            "percentOf",
            "medianText",
            "pipe",
            "statusRow",
            "oddPracticeRound",
            "oddPracticeCorrect",
            "oddInputMain",
            "rtText",
            "oddMainToken",
            "oddPracticeToken",
            "buildOddTrialRecord",
            "classifyOddTrial",
            "oddFrameFault",
            "usableOddFrameMs"
        ],
        fingerprint: "f7bf558d"
    },
    columns: {
        oddballEffect: {
            en: `rtRare minus rtFrequent, two decimals: the oddball effect. Positive: slower answers to the rare shape. ${ODD_HAS_EFFECT_EN}.`,
            de: `rtRare minus rtFrequent, zwei Nachkommastellen: der Oddball-Effekt. Positiv: langsamere Antworten auf die seltene Form. ${ODD_HAS_EFFECT_DE}.`,
            unit: "ms"
        },
        rtFrequent: {
            en: `The mean of the two part medians of the answer times on the valid frequent trials (the 4 lead-in trials of each part not counted), two decimals; ${ODD_VALID_EN}. ${MAIN.en} ${ODD_HAS_EFFECT_EN}.`,
            de: `Mittelwert der beiden Teilmediane der Antwortzeiten in den gültigen häufigen Durchgängen (ohne die 4 Einstiegsdurchgänge je Teil), zwei Nachkommastellen; ${ODD_VALID_DE}. ${MAIN.de} ${ODD_HAS_EFFECT_DE}.`,
            unit: "ms"
        },
        rtRare: {
            en: "The same mean for the valid rare trials.",
            de: "Derselbe Mittelwert für die gültigen seltenen Durchgänge.",
            unit: "ms"
        },
        rtByPart: {
            en: `The part medians of the answer times on the valid trials, ${ODD_PART_ORDER_EN}, in whole ms or ending in .5; x for a frequent median with fewer than 40 valid trials or a rare one with fewer than 10. Filled also for an incomplete run.`,
            de: `Die Teilmediane der Antwortzeiten in den gültigen Durchgängen, ${ODD_PART_ORDER_DE}, in ganzen ms oder auf .5 endend; x für einen häufigen Median mit weniger als 40 gültigen Durchgängen oder einen seltenen mit weniger als 10. Auch bei einem unvollständigen Durchlauf gefüllt.`
        },
        validByPart: {
            en: `The numbers of valid trials, ${ODD_PART_ORDER_EN} (of 64 frequent and 16 rare scored trials per part).`,
            de: `Die Zahlen der gültigen Durchgänge, ${ODD_PART_ORDER_DE} (von 64 häufigen und 16 seltenen gewerteten Durchgängen je Teil).`
        },
        switchEffect: {
            en: "rtRareSwitch minus rtFrequentSwitch, one decimal. Empty unless oddballEffect has a value and both cells have at least 10 valid trials (switchCounts).",
            de: "rtRareSwitch minus rtFrequentSwitch, eine Nachkommastelle. Leer, außer oddballEffect hat einen Wert und beide Zellen haben mindestens 10 gültige Durchgänge (switchCounts).",
            unit: "ms"
        },
        rtRareSwitch: {
            en: "Median answer time of the valid rare trials right after a change of shape, both parts together, one decimal: the trial before in the same part (a lead-in trial included) showed the other shape and was valid, and no pause lay in between. Empty under the same condition as switchEffect.",
            de: "Median der Antwortzeit der gültigen seltenen Durchgänge direkt nach einem Formwechsel, beide Teile zusammen, eine Nachkommastelle: Der Durchgang davor im selben Teil (auch ein Einstiegsdurchgang) zeigte die andere Form und war gültig, und dazwischen lag keine Pause. Leer unter derselben Bedingung wie switchEffect.",
            unit: "ms"
        },
        rtFrequentSwitch: {
            en: "The same median for the valid frequent trials right after a rare one.",
            de: "Derselbe Median für die gültigen häufigen Durchgänge direkt nach einem seltenen.",
            unit: "ms"
        },
        switchCounts: {
            en: "\"rare after change|frequent after change\": the numbers of valid trials in the two cells of rtRareSwitch and rtFrequentSwitch, both parts together. Always filled.",
            de: "\"selten nach Wechsel|häufig nach Wechsel\": die Zahlen der gültigen Durchgänge in den beiden Zellen von rtRareSwitch und rtFrequentSwitch, beide Teile zusammen. Immer gefüllt."
        },
        errFrequentPct: {
            en: "Share of the frequent scored trials answered with the other key or field, among those valid, wrong or without an answer (too early and technically invalid trials left out), both parts together, in percent with one decimal. Empty unless the run is complete.",
            de: "Anteil der häufigen gewerteten Durchgänge mit der anderen Taste oder dem anderen Feld unter den gültigen, falschen oder unbeantworteten (zu frühe und technisch ungültige Durchgänge zählen nicht), beide Teile zusammen, in Prozent mit einer Nachkommastelle. Leer, außer der Durchlauf ist vollständig.",
            unit: "percent"
        },
        errRarePct: {
            en: "The same share for the rare scored trials.",
            de: "Derselbe Anteil für die seltenen gewerteten Durchgänge.",
            unit: "percent"
        },
        errorEffect: {
            en: "errRarePct minus errFrequentPct, in percentage points with one decimal. Positive: more wrong answers to the rare shape. Empty when one of the two is missing.",
            de: "errRarePct minus errFrequentPct, in Prozentpunkten mit einer Nachkommastelle. Positiv: mehr falsche Antworten auf die seltene Form. Leer, wenn einer der beiden Werte fehlt.",
            unit: "points"
        },
        errByPart: {
            en: `The same error shares per part, ${ODD_PART_ORDER_EN}, each with one decimal (for example "3.1"); x where the part has no such trial. Filled also for an incomplete run.`,
            de: `Dieselben Fehleranteile je Teil, ${ODD_PART_ORDER_DE}, jeweils mit einer Nachkommastelle (zum Beispiel "3.1"); x, wo der Teil keinen solchen Durchgang hat. Auch bei einem unvollständigen Durchlauf gefüllt.`
        },
        effectReason: {
            en: "Why oddballEffect is empty; empty when it has a value. \"skipped\": the task was skipped; \"ended\": the task was ended early or the run is not complete; \"fewValid\": complete, but a part has fewer than 40 valid frequent or 10 valid rare trials.",
            de: "Warum oddballEffect leer ist; leer, wenn es einen Wert hat. \"skipped\": Die Aufgabe wurde übersprungen; \"ended\": Die Aufgabe wurde vorzeitig beendet oder der Durchlauf ist nicht vollständig; \"fewValid\": vollständig, aber ein Teil hat weniger als 40 gültige häufige oder 10 gültige seltene Durchgänge."
        },
        statusFrequent: {
            en: "\"v|e|s|a|t\": the frequent scored trials of both parts (lead-in trials not counted) by status: valid, the other key or field, no answer within 1500 ms, too early (under 150 ms), technically invalid (h, w, z and u of technicalByCause). The status follows the precedence technical, too early, no answer, other key, valid.",
            de: "\"v|e|s|a|t\": die häufigen gewerteten Durchgänge beider Teile (ohne Einstiegsdurchgänge) nach Status: gültig, andere Taste oder anderes Feld, keine Antwort innerhalb von 1500 ms, zu früh (unter 150 ms), technisch ungültig (h, w, z und u aus technicalByCause). Der Status folgt der Rangfolge technisch, zu früh, keine Antwort, andere Taste, gültig."
        },
        statusRare: {
            en: "The same for the rare scored trials.",
            de: "Dasselbe für die seltenen gewerteten Durchgänge."
        },
        technicalByCause: {
            en: "\"h|w|z|u\": the technically invalid main trials of both parts, lead-in trials included, by cause: h the page was hidden, w another window took the focus, z the window width, zoom, pinch zoom, orientation or stage changed (these three from the onset of the cross to the answer), u the shape's first frame interval longer than 1.5 median frames.",
            de: "\"h|w|z|u\": die technisch ungültigen Hauptdurchgänge beider Teile, Einstiegsdurchgänge eingeschlossen, nach Ursache: h Seite verdeckt, w ein anderes Fenster bekam den Fokus, z Fensterbreite, Zoom, Fingerzoom, Ausrichtung oder Bühne geändert (diese drei vom Beginn des Kreuzes bis zur Antwort), u der erste Bildwechselabstand der Form länger als 1,5 mittlere Bildwechsel."
        },
        mainTrials: same("Number of recorded main trials of both parts, lead-in and technically invalid trials included (168 in a complete run).", "Anzahl der aufgezeichneten Hauptdurchgänge beider Teile, Einstiegsdurchgänge und technisch ungültige eingeschlossen (168 in einem vollständigen Durchlauf).", "count"),
        complete: {
            en: "true when the run has its closing record, was neither skipped nor ended early, and both parts have all 84 trials, else false.",
            de: "true, wenn der Durchlauf seinen Abschlussdatensatz hat, weder übersprungen noch vorzeitig beendet wurde und beide Teile alle 84 Durchgänge haben, sonst false."
        },
        earlyPresses: same(
            "Number of presses on F, J or an answer field while the answer fields were not yet open (during the fixation cross); they were ignored. Summed over the main trials.",
            "Anzahl der Drücke auf F, J oder ein Antwortfeld, solange die Antwortfelder noch nicht offen waren (während des Fixationskreuzes); sie wurden ignoriert. Summe über die Hauptdurchgänge.",
            "count"
        ),
        windowBlurs: same(
            "Number of times the browser window lost the focus between trials or on the screens of the run (preparation, practice end, break, pause, end dialog); only counted. A loss of focus during a trial voids that trial instead (h or w) and is not counted here.",
            "Anzahl der Male, die das Browserfenster zwischen Durchgängen oder auf den Bildschirmen des Durchlaufs (Vorbereitung, Übungsende, Pause zwischen den Teilen, Unterbrechung, Beenden-Dialog) den Fokus verlor; nur gezählt. Ein Fokusverlust während eines Durchgangs macht stattdessen diesen ungültig (h oder w) und zählt hier nicht.",
            "count"
        ),
        practiceCorrect: {
            en: "\"r1|r2\": the valid trials (of 8) in practice round 1 and in the optional repeat round 2; x for a round that did not run. Per place the last attempt not voided by h, w or z counts.",
            de: "\"r1|r2\": die gültigen Durchgänge (von 8) in Übungsrunde 1 und in der freiwilligen Wiederholung, Runde 2; x für eine Runde, die nicht lief. Je Platz zählt der letzte Versuch, der nicht durch h, w oder z ungültig wurde."
        },
        inputMethods: {
            en: "\"key|mouse|touch|pen|assistive\": the number of main trials (lead-in included) whose first answer within 1500 ms came by each input (mouse includes a touchpad; assistive: a click without a pointer press, as from assistive technology). Since November 2026 an activation by assistive technology is recorded as a key press; the fifth number is then 0.",
            de: "\"key|mouse|touch|pen|assistive\" (Taste, Maus, Touch, Stift, Hilfstechnik): die Zahl der Hauptdurchgänge (mit Einstieg), deren erste Antwort innerhalb von 1500 ms über die jeweilige Eingabe kam (Maus schließt ein Touchpad ein; Hilfstechnik: ein Klick ohne Zeigerdruck, etwa durch assistive Technik). Seit November 2026 wird eine Auslösung durch Hilfstechnik als Tastendruck aufgezeichnet; die fünfte Zahl ist dann 0."
        },
        inputMain: {
            en: "The main input of the run from inputMethods: \"pointer\" when more than one answer in ten came by mouse, touchpad or pen; else \"keys\" when at least nine in ten came by key; else \"touch\" when at least nine in ten came by touch; else \"mixed\". Empty without any answer. A \"pointer\" run stays in the file but leaves the class headline.",
            de: "Die Haupteingabe des Durchlaufs aus inputMethods: \"pointer\", wenn mehr als eine von zehn Antworten über Maus, Touchpad oder Stift kam; sonst \"keys\", wenn mindestens neun von zehn über Tasten kamen; sonst \"touch\", wenn mindestens neun von zehn über Touch kamen; sonst \"mixed\". Leer ohne Antwort. Ein \"pointer\"-Durchlauf bleibt in der Datei, fällt aber aus der Kennzahl der Klasse."
        },
        rareFirst: {
            en: "The shape that was rare in part 1, \"square\" or \"diamond\" (in part 2 the other one), as the server assigned it; without the closing record taken from the first trial of part 1.",
            de: "Die Form, die in Teil 1 selten war, \"square\" (Quadrat) oder \"diamond\" (Raute), in Teil 2 die andere, wie vom Server zugewiesen; ohne Abschlussdatensatz aus dem ersten Durchgang von Teil 1 abgeleitet."
        },
        frameMs: {
            en: "\"practice|part 1|part 2\": the median frame interval in ms of the last frame measurement before each section, one decimal; x where there was none or it gave no plausible median (the section ran with 1000/60 ms).",
            de: "\"practice|part 1|part 2\" (Übung|Teil 1|Teil 2): der Median des Bildwechselabstands in ms aus der letzten Bildwechselmessung vor jedem Abschnitt, eine Nachkommastelle; x, wo es keine gab oder sie keinen plausiblen Median ergab (der Abschnitt lief mit 1000/60 ms)."
        },
        seed: {
            en: "The seed from which the whole plan of the run (practice rounds and both parts) was drawn. Empty without the run's closing record.",
            de: "Der Startwert, aus dem der ganze Plan des Durchlaufs (Übungsrunden und beide Teile) gezogen wurde. Leer ohne den Abschlussdatensatz des Durchlaufs."
        },
        generatorVersion: {
            en: "The version of the plan generator, \"oddball-gen-1\" in this task version.",
            de: "Die Version des Plangenerators, in dieser Aufgabenversion \"oddball-gen-1\"."
        },
        materialVersion: {
            en: "The version of the material (the two shapes drawn in code), \"oddball-shapes-1\" in this task version.",
            de: "Die Version des Materials (die beiden im Code gezeichneten Formen), in dieser Aufgabenversion \"oddball-shapes-1\"."
        },
        uiLanguage: {
            en: "\"de\" or \"en\": the language of the task's texts in this run, German for a German interface and English for every other one (also without the run's closing record).",
            de: "\"de\" oder \"en\": die Sprache der Aufgabentexte in diesem Durchlauf, Deutsch bei deutscher Oberfläche und Englisch bei jeder anderen (auch ohne Abschlussdatensatz des Durchlaufs)."
        },
        devicePixelRatio: {
            en: "The window's device pixel ratio at the end of the run, three decimals. Empty without the run's closing record.",
            de: "Das Verhältnis von Geräte- zu CSS-Bildpunkten des Fensters am Ende des Durchlaufs, drei Nachkommastellen. Leer ohne den Abschlussdatensatz des Durchlaufs."
        },
        durationSec: same(
            "Time from the opening of the task's start screen to the end of the run, in whole seconds. Empty without the run's closing record.",
            "Zeit vom Öffnen des Startbildschirms der Aufgabe bis zum Ende des Durchlaufs, in ganzen Sekunden. Leer ohne den Abschlussdatensatz des Durchlaufs."
        ),
        trials1a: {
            en: `The trials 1 to 42 of part 1 in the order shown (the first 4 are the lead-in), one token each, separated by ";". Each token: the kind r (rare), f (frequent) or l (lead-in), in capitals R, F, L for the first trial after a pause within the part; the cross duration as 0 to 3 (300, 400, 500, 600 ms); the status ${ODD_STATUS_EN}; the input k (key), m (mouse), t (touch), p (pen), x (assistive), "-" without one; the answer time in whole ms from the shape's frame (also for e and a), x without an answer within 1500 ms. Example: f2vk512. The shape follows from the kind, the part and rareFirst. Since November 2026 the input x no longer occurs: an activation by assistive technology is recorded as k.`,
            de: `Die Durchgänge 1 bis 42 von Teil 1 in der gezeigten Reihenfolge (die ersten 4 sind der Einstieg), je ein Kürzel, getrennt durch ";". Jedes Kürzel: die Art r (selten), f (häufig) oder l (Einstieg), in Großbuchstaben R, F, L für den ersten Durchgang nach einer Pause innerhalb des Teils; die Kreuzdauer als 0 bis 3 (300, 400, 500, 600 ms); der Status ${ODD_STATUS_DE}; die Eingabe k (Taste), m (Maus), t (Touch), p (Stift), x (Hilfstechnik), "-" ohne Eingabe; die Antwortzeit in ganzen ms ab dem Bildwechsel der Form (auch bei e und a), x ohne Antwort innerhalb von 1500 ms. Beispiel: f2vk512. Die Form ergibt sich aus Art, Teil und rareFirst. Seit November 2026 kommt die Eingabe x nicht mehr vor: Eine Auslösung durch Hilfstechnik wird als k aufgezeichnet.`
        },
        trials1b: { en: "The same for the trials 43 to 84 of part 1.", de: "Dasselbe für die Durchgänge 43 bis 84 von Teil 1." },
        trials2a: { en: "The same for the trials 1 to 42 of part 2 (the shapes' roles swapped).", de: "Dasselbe für die Durchgänge 1 bis 42 von Teil 2 (die Rollen der Formen getauscht)." },
        trials2b: { en: "The same for the trials 43 to 84 of part 2.", de: "Dasselbe für die Durchgänge 43 bis 84 von Teil 2." },
        trialsPractice: {
            en: "The 8 trials of the last practice round that ran, in plan order, per place the last attempt not voided by h, w or z, separated by \";\"; each token as in trials1a, but starting with the shape q (square) or d (diamond). Empty when no practice round ran.",
            de: "Die 8 Durchgänge der letzten gelaufenen Übungsrunde in der Reihenfolge des Plans, je Platz der letzte Versuch, der nicht durch h, w oder z ungültig wurde, getrennt durch \";\"; jedes Kürzel wie in trials1a, aber beginnend mit der Form q (Quadrat) oder d (Raute). Leer, wenn keine Übungsrunde lief."
        },
        skipped: {
            en: "true when the student chose Skip task (on the start screen) and no main trial was recorded, else false.",
            de: "true, wenn \"Aufgabe überspringen\" (auf dem Startbildschirm) gewählt wurde und kein Hauptdurchgang aufgezeichnet ist, sonst false."
        },
        endedEarly: {
            en: "true when the student ended the task with End task (possible from the practice on), else false.",
            de: "true, wenn die Aufgabe mit \"Aufgabe beenden\" beendet wurde (ab der Übung möglich), sonst false."
        },
        abortPhase: {
            en: "Where the task was ended with End task: \"practice\", \"practiceEnd\" (the screen after the practice), \"part1\", \"break\" (the break between the parts), \"part2\" or \"paused\" (a pause screen). Empty unless endedEarly is true.",
            de: "Wo die Aufgabe mit \"Aufgabe beenden\" beendet wurde: \"practice\", \"practiceEnd\" (der Bildschirm nach der Übung), \"part1\", \"break\" (die Pause zwischen den Teilen), \"part2\" oder \"paused\" (ein Unterbrechungsbildschirm). Leer, wenn endedEarly nicht true ist."
        },
        repeat: {
            en: "true when this browser had already reached the first fixation cross of part 1 of this task in the same session run before this run started (a repeat on the device), else false. Always false outside a session.",
            de: "true, wenn dieser Browser im selben Sitzungsdurchlauf schon früher das erste Fixationskreuz von Teil 1 dieser Aufgabe erreicht hatte, bevor dieser Durchlauf begann (eine Wiederholung auf dem Gerät), sonst false. Außerhalb einer Sitzung immer false."
        },
        qualityExclude: {
            en: "true when repeat, skipped or endedEarly is true: the run stays in the file but is left out of the class figures. Else false. A \"pointer\" run (inputMain) is not excluded here.",
            de: "true, wenn repeat, skipped oder endedEarly true ist: Der Durchlauf bleibt in der Datei, zählt aber nicht zu den Kennzahlen der Klasse. Sonst false. Ein \"pointer\"-Durchlauf (inputMain) wird hier nicht ausgeschlossen."
        },
        suspectCount: same("Always 0: the task's own rules (too early answers in statusFrequent and statusRare, qualityExclude) decide.", "Immer 0: Die eigenen Regeln der Aufgabe (zu frühe Antworten in statusFrequent und statusRare, qualityExclude) entscheiden.", "count"),
        timeoutRate: {
            en: "Always 0: trials without an answer are counted in statusFrequent and statusRare.",
            de: "Immer 0: Durchgänge ohne Antwort stehen in statusFrequent und statusRare."
        }
    }
}

// --- line_bisection -------------------------------------------------------------

const LB_DEVIATION_EN = "The deviation of a marking is 100 times (marked x minus the line's true middle) divided by the line length: negative left of the middle, positive right of it, the ends at minus 50 and 50"
const LB_DEVIATION_DE = "Die Abweichung einer Markierung ist 100 mal (markiertes x minus wahre Mitte der Linie) geteilt durch die Linienlänge: negativ links der Mitte, positiv rechts davon, die Enden bei minus 50 und 50"
const LB_CELL_EN = "per combination of line length and midpoint (4 main trials each) the mean deviation of the valid markings after the Ready button on the left and the mean after it on the right are taken first, then their mean (both Ready sides weighted equally)"
const LB_CELL_DE = "je Kombination aus Linienlänge und Lage der Mitte (je 4 Hauptdurchgänge) werden zuerst der Mittelwert der Abweichungen der gültigen Markierungen nach dem Bereit-Knopf links und der nach ihm rechts gebildet, dann deren Mittelwert (beide Bereit-Seiten gleich gewichtet)"
const LB_COMPLETE_EN = "Empty unless complete is true"
const LB_COMPLETE_DE = "Leer, wenn complete nicht true ist"
const LB_VALID_EN = "a valid marking is a new press in the invisible answer band of the line (its length, 22 px above and below the stroke) within 10 s of the line's onset; with the adjustable marker that first press must meet this rule and the confirmed position counts"
const LB_VALID_DE = "eine gültige Markierung ist ein neuer Druck im unsichtbaren Antwortband der Linie (ihre Länge, 22 px über und unter dem Strich) innerhalb von 10 s nach Erscheinen der Linie; mit dem verschiebbaren Marker muss der erste Druck diese Regel erfüllen, und die bestätigte Position zählt"

function lbLength(kind: "signed" | "abs", length: number): ColumnDescription {
    const what = kind === "signed" ? { en: "signedDev", de: "signedDev" } : { en: "absDev", de: "absDev" }
    return same(
        `As ${what.en}, but only over the two combinations with the ${length} px line (both midpoints), two decimals. ${LB_COMPLETE_EN}.`,
        `Wie ${what.de}, aber nur über die beiden Kombinationen mit der ${length}-px-Linie (beide Lagen der Mitte), zwei Nachkommastellen. ${LB_COMPLETE_DE}.`
    )
}

const LINE_BISECTION: TaskColumnDescriptions = {
    version: "1.1",
    source: {
        file: "lineBisectionLogic.ts",
        functions: [
            "computeLineBisectionSummary",
            "scoreCell",
            "buildLbTrialRecord",
            "locatePress",
            "pixelCentreOffset",
            "onDevicePixelEdge",
            "signedDeviation",
            "inAnswerBand",
            "LENGTH_CODES",
            "OUTCOME_CODES",
            "compact",
            "trialCodeOf",
            "adjustCodeOf"
        ],
        fingerprint: "1a169319"
    },
    columns: {
        signedDev: {
            en: `Signed bisection error in percent of the line length, two decimals: ${LB_CELL_EN}; signedDev is the mean of the six combinations. ${LB_DEVIATION_EN}. ${LB_VALID_EN}. ${MAIN.en} ${LB_COMPLETE_EN}.`,
            de: `Signierte Abweichung in Prozent der Linienlänge, zwei Nachkommastellen: ${LB_CELL_DE}; signedDev ist der Mittelwert der sechs Kombinationen. ${LB_DEVIATION_DE}. ${LB_VALID_DE}. ${MAIN.de} ${LB_COMPLETE_DE}.`,
            unit: "percent"
        },
        absDev: {
            en: `The same with the absolute deviation (the inaccuracy, without direction): per Ready side the mean of the absolute deviations, then the two sides' mean, then the mean of the six combinations, two decimals. ${LB_COMPLETE_EN}.`,
            de: `Dasselbe mit der absoluten Abweichung (die Ungenauigkeit, ohne Richtung): je Bereit-Seite der Mittelwert der absoluten Abweichungen, dann der Mittelwert der beiden Seiten, dann der Mittelwert der sechs Kombinationen, zwei Nachkommastellen. ${LB_COMPLETE_DE}.`,
            unit: "percent"
        },
        complete: {
            en: "true when the task was not skipped and every one of the six combinations of length and midpoint has at least 3 of its 4 markings valid, at least one of them after the Ready button on the left and one after it on the right, else false.",
            de: "true, wenn die Aufgabe nicht übersprungen wurde und jede der sechs Kombinationen aus Länge und Lage der Mitte mindestens 3 ihrer 4 Markierungen gültig hat, darunter mindestens eine nach dem Bereit-Knopf links und eine nach ihm rechts, sonst false."
        },
        incompleteCells: same(
            "Number of the six combinations that miss the rule of complete (0 to 6). Empty when the task was skipped.",
            "Anzahl der sechs Kombinationen, die die Regel von complete verfehlen (0 bis 6). Leer, wenn die Aufgabe übersprungen wurde.",
            "count"
        ),
        signed120: { ...lbLength("signed", 120), unit: "percent" },
        signed180: { ...lbLength("signed", 180), unit: "percent" },
        signed240: { ...lbLength("signed", 240), unit: "percent" },
        abs120: { ...lbLength("abs", 120), unit: "percent" },
        abs180: { ...lbLength("abs", 180), unit: "percent" },
        abs240: { ...lbLength("abs", 240), unit: "percent" },
        sideLeftStart: {
            en: `The mean over the six combinations of the mean signed deviation after the Ready button on the left, two decimals (context only, no hypothesis). ${LB_COMPLETE_EN}.`,
            de: `Der Mittelwert über die sechs Kombinationen der mittleren signierten Abweichung nach dem Bereit-Knopf links, zwei Nachkommastellen (nur zur Einordnung, keine Hypothese). ${LB_COMPLETE_DE}.`,
            unit: "percent"
        },
        sideRightStart: {
            en: "The same after the Ready button on the right.",
            de: "Dasselbe nach dem Bereit-Knopf rechts.",
            unit: "percent"
        },
        cellMeans: {
            en: "The side-balanced signed mean of each combination, two decimals, as \"code:value\" separated by \"|\" in the order 1a, 1b, 2a, 2b, 3a, 3b (1, 2, 3 = 120, 180, 240 px long; a, b = middle at x 144 or 176 px), for example \"1a:-0.42|1b:0.10|…\"; x for a combination without a valid marking after the Ready button on the left or without one after the Ready button on the right. Filled also when complete is false.",
            de: "Der seitenbalancierte signierte Mittelwert jeder Kombination, zwei Nachkommastellen, als \"Code:Wert\", getrennt durch \"|\", in der Reihenfolge 1a, 1b, 2a, 2b, 3a, 3b (1, 2, 3 = 120, 180, 240 px lang; a, b = Mitte bei x 144 oder 176 px), zum Beispiel \"1a:-0.42|1b:0.10|…\"; x für eine Kombination, in der nach dem Bereit-Knopf links oder nach dem Bereit-Knopf rechts keine gültige Markierung vorliegt. Auch gefüllt, wenn complete false ist."
        },
        validCount: same(`Number of valid markings; ${LB_VALID_EN}. ${MAIN.en}`, `Anzahl der gültigen Markierungen; ${LB_VALID_DE}. ${MAIN.de}`, "count"),
        omissionCount: same(
            "Number of main lines without a valid marking: no press in the answer band within 10 s (a press reported later counts as none). Technically invalid lines are not counted here.",
            "Anzahl der Hauptlinien ohne gültige Markierung: kein Druck im Antwortband innerhalb von 10 s (ein später gemeldeter Druck zählt als keiner). Technisch ungültige Linien zählen hier nicht.",
            "count"
        ),
        technicalCount: same(
            "Number of technically invalid main lines, the sum of techHidden, techGeometry and techZoom. Such a line is not repeated.",
            "Anzahl der technisch ungültigen Hauptlinien, die Summe aus techHidden, techGeometry und techZoom. Eine solche Linie wird nicht wiederholt.",
            "count"
        ),
        techHidden: same("Technically invalid main lines because the page was hidden while the line was shown.", "Technisch ungültige Hauptlinien, weil die Seite verdeckt war, während die Linie zu sehen war.", "count"),
        techGeometry: same("Technically invalid main lines because the window width, the field or the orientation changed while the line was shown.", "Technisch ungültige Hauptlinien, weil sich Fensterbreite, Feld oder Ausrichtung änderten, während die Linie zu sehen war.", "count"),
        techZoom: same("Technically invalid main lines because the browser zoom or the pinch zoom changed while the line was shown.", "Technisch ungültige Hauptlinien, weil sich Browserzoom oder Fingerzoom änderten, während die Linie zu sehen war.", "count"),
        outsidePresses: same(
            "Number of presses on the field outside the answer band while a main line was shown (none of them a marking; a press on the marker's handle above the band is not counted).",
            "Anzahl der Drücke auf das Feld außerhalb des Antwortbands, während eine Hauptlinie zu sehen war (keiner davon eine Markierung; ein Druck auf den Griff des Markers über dem Band zählt nicht).",
            "count"
        ),
        earlyPresses: same(
            "Number of presses on the field before a main line appeared (during the 250 ms of empty field after Ready); they were ignored.",
            "Anzahl der Drücke auf das Feld, bevor eine Hauptlinie erschien (während der 250 ms leeren Felds nach \"Bereit\"); sie wurden ignoriert.",
            "count"
        ),
        inputMouse: same(
            "Number of valid main markings made with a mouse (with the adjustable marker: the input of the last press that placed it).",
            "Anzahl der gültigen Hauptmarkierungen mit der Maus (mit dem verschiebbaren Marker: die Eingabe des letzten Drucks, der ihn setzte).",
            "count"
        ),
        inputTouch: same("The same with touch.", "Dasselbe mit Touch.", "count"),
        inputPen: same("The same with a pen.", "Dasselbe mit einem Stift.", "count"),
        inputMixed: {
            en: "true when the valid main markings came by more than one input (mouse, touch, pen), else false.",
            de: "true, wenn die gültigen Hauptmarkierungen über mehr als eine Eingabe (Maus, Touch, Stift) kamen, sonst false."
        },
        readyKeyboard: same("Number of main lines whose Ready button was released with Enter or Space.", "Anzahl der Hauptlinien, deren Bereit-Knopf mit Enter oder Leertaste ausgelöst wurde.", "count"),
        correctedCount: same(
            "Number of valid main markings whose x was moved by half a device pixel to the centre of its device pixel (a mouse or pen coordinate exactly on a device-pixel edge); touch coordinates are never moved.",
            "Anzahl der gültigen Hauptmarkierungen, deren x um einen halben Gerätebildpunkt in die Mitte seines Gerätebildpunkts verschoben wurde (eine Maus- oder Stiftkoordinate genau auf einer Grenze zwischen Gerätebildpunkten); Touch-Koordinaten werden nie verschoben.",
            "count"
        ),
        rtMedian: same(
            "Median time from the line's onset to the press of the valid main markings (with the adjustable marker: to its first press, not to Confirm), whole ms. Empty without a valid marking.",
            "Median der Zeit vom Erscheinen der Linie bis zum Druck der gültigen Hauptmarkierungen (mit dem verschiebbaren Marker: bis zu seinem ersten Druck, nicht bis \"Bestätigen\"), in ganzen ms. Leer ohne gültige Markierung.",
            "ms"
        ),
        mainTrials: same("Number of recorded main lines, technically invalid ones included (24 in a complete run).", "Anzahl der aufgezeichneten Hauptlinien, technisch ungültige eingeschlossen (24 in einem vollständigen Durchlauf).", "count"),
        skipped: {
            en: "true when the student chose Skip task and no main line was recorded, else false.",
            de: "true, wenn \"Aufgabe überspringen\" gewählt wurde und keine Hauptlinie aufgezeichnet ist, sonst false."
        },
        endedEarly: {
            en: "true when the student chose Skip task after 1 to 23 main lines had been recorded, else false (a skip after the 24th line is neither).",
            de: "true, wenn \"Aufgabe überspringen\" gewählt wurde, nachdem 1 bis 23 Hauptlinien aufgezeichnet waren, sonst false (ein Überspringen nach der 24. Linie ist keins von beiden)."
        },
        seed: {
            en: "The seed from which the order of the lines was drawn. Empty without the run's closing record.",
            de: "Der Startwert, aus dem die Reihenfolge der Linien gezogen wurde. Leer ohne den Abschlussdatensatz des Durchlaufs."
        },
        generatorVersion: {
            en: "The version of the order generator, \"lb-gen-1\" in this task version.",
            de: "Die Version des Reihenfolgegenerators, in dieser Aufgabenversion \"lb-gen-1\"."
        },
        geometryVersion: {
            en: "The version of the geometry of field, lines, Ready buttons and answer band (the cell codes stand for its line ends), \"lb-geom-1\" in this task version.",
            de: "Die Version der Geometrie von Feld, Linien, Bereit-Knöpfen und Antwortband (die Zellcodes stehen für ihre Linienenden), in dieser Aufgabenversion \"lb-geom-1\"."
        },
        devicePixelRatio: {
            en: "The device pixel ratio at the first main line's Ready release, three decimals (that of the first practice line when no main line has one). Empty without any line.",
            de: "Das Verhältnis von Geräte- zu CSS-Bildpunkten beim Auslösen von \"Bereit\" vor der ersten Hauptlinie, drei Nachkommastellen (das der ersten Übungslinie, wenn keine Hauptlinie eines hat). Leer ohne Linie."
        },
        viewport: {
            en: "The window's inner width and height in CSS px when the main part began, as \"widthxheight\" (for example \"1366x768\"). Empty when the main part never began.",
            de: "Innere Breite und Höhe des Fensters in CSS-Pixeln, als der Hauptteil begann, als \"BreitexHöhe\" (zum Beispiel \"1366x768\"). Leer, wenn der Hauptteil nie begann."
        },
        stageSnapPx: {
            en: "The largest shift, in CSS px with four decimals, that moved the field's corner onto a whole device pixel before a line (practice included); 0 when none was needed.",
            de: "Die größte Verschiebung in CSS-Pixeln mit vier Nachkommastellen, mit der die Ecke des Felds vor einer Linie auf einen ganzen Gerätebildpunkt gesetzt wurde (Übung eingeschlossen); 0, wenn keine nötig war."
        },
        uiLanguage: {
            en: "The language code of the app's interface at the end of the run (for example \"de\" or \"en\"). Empty without the run's closing record.",
            de: "Der Sprachcode der Oberfläche der App am Ende des Durchlaufs (zum Beispiel \"de\" oder \"en\"). Leer ohne den Abschlussdatensatz des Durchlaufs."
        },
        durationSec: same(
            "Time from Start (the beginning of the practice) to the end of the run, in seconds with one decimal. Empty when Start was never pressed.",
            "Zeit von \"Starten\" (dem Beginn der Übung) bis zum Ende des Durchlaufs, in Sekunden mit einer Nachkommastelle. Leer, wenn \"Starten\" nie gedrückt wurde."
        ),
        trialsMain1: {
            en: "The main lines 1 to 8 in the order shown, separated by \"|\", each as eight fields separated by \":\": the combination code and the Ready side (for example 2bL: 180 px, middle at 176, Ready on the left; codes as in cellMeans); the outcome v (valid), o (no marking within 10 s), h (page hidden), g (window size, field or orientation changed), z (zoom or pinch zoom changed); x as reported and x corrected, in CSS px from the field's left edge with two decimals (with the marker: its confirmed position), x without a valid marking; the input of the marking m, t, p or \"-\" followed by that of Ready m, t, p or k (keyboard); the line's onset in seconds since Start, one decimal; the time from the onset to the (first) press in whole ms, x without one; the presses outside the band (at most 99). Example: 2bL:v:131.00:131.50:mm:41.2:1534:0.",
            de: "Die Hauptlinien 1 bis 8 in der gezeigten Reihenfolge, getrennt durch \"|\", jede als acht Felder, getrennt durch \":\": der Kombinationscode und die Bereit-Seite (zum Beispiel 2bL: 180 px, Mitte bei 176, Bereit-Knopf links; Codes wie in cellMeans); das Ergebnis v (gültig), o (keine Markierung innerhalb von 10 s), h (Seite verdeckt), g (Fenstergröße, Feld oder Ausrichtung geändert), z (Zoom oder Fingerzoom geändert); x wie gemeldet und x korrigiert, in CSS-Pixeln vom linken Rand des Felds mit zwei Nachkommastellen (mit dem Marker: seine bestätigte Position), x ohne gültige Markierung; die Eingabe der Markierung m, t, p oder \"-\", gefolgt von der für \"Bereit\" m, t, p oder k (Tastatur); das Erscheinen der Linie in Sekunden seit \"Starten\", eine Nachkommastelle; die Zeit vom Erscheinen bis zum (ersten) Druck in ganzen ms, x ohne Druck; die Drücke außerhalb des Bands (höchstens 99). Beispiel: 2bL:v:131.00:131.50:mm:41.2:1534:0."
        },
        trialsMain2: { en: "The same for the main lines 9 to 16.", de: "Dasselbe für die Hauptlinien 9 bis 16." },
        trialsMain3: { en: "The same for the main lines 17 to 24.", de: "Dasselbe für die Hauptlinien 17 bis 24." },
        trialsPractice: {
            en: "The 4 practice lines in the same form (codes 4, 5 = 150, 210 px long; c, d = middle at x 152 or 168 px).",
            de: "Die 4 Übungslinien in derselben Form (Codes 4, 5 = 150, 210 px lang; c, d = Mitte bei x 152 oder 168 px)."
        },
        marking: {
            en: "The marking of the run as set by the instructor: \"adjust\" (the first press places a marker that can be moved and counts after Confirm, the default) or \"first\" (the first press in the band counts).",
            de: "Die Markierungsart des Durchlaufs laut Einstellung: \"adjust\" (der erste Druck setzt einen verschiebbaren Marker, der nach \"Bestätigen\" zählt, die Voreinstellung) oder \"first\" (der erste Druck im Band zählt)."
        },
        adjustedShare: {
            en: "With the adjustable marker: the share of the valid main markings whose marker was adjusted at least once (a further press in the band, or a drag of at least 2 px), in percent with two decimals. Empty with marking \"first\" or without such a marking.",
            de: "Mit dem verschiebbaren Marker: Anteil der gültigen Hauptmarkierungen, deren Marker mindestens einmal verschoben wurde (ein weiterer Druck im Band oder ein Ziehen um mindestens 2 px), in Prozent mit zwei Nachkommastellen. Leer bei der Markierungsart \"first\" oder ohne solche Markierung.",
            unit: "percent"
        },
        adjustMean: {
            en: "With the adjustable marker: the mean distance between the first press and the confirmed marker over the valid main markings, in percent of the line length without direction, two decimals. Empty with marking \"first\" or without such a marking.",
            de: "Mit dem verschiebbaren Marker: mittlerer Abstand zwischen erstem Druck und bestätigtem Marker über die gültigen Hauptmarkierungen, in Prozent der Linienlänge ohne Richtung, zwei Nachkommastellen. Leer bei der Markierungsart \"first\" oder ohne solche Markierung.",
            unit: "percent"
        },
        adjustLimit: same(
            "Number of valid main markings that the 20 s limit after the first press confirmed (the marker counted where it stood); 0 with marking \"first\".",
            "Anzahl der gültigen Hauptmarkierungen, die das Limit von 20 s nach dem ersten Druck bestätigte (der Marker zählte, wo er stand); 0 bei der Markierungsart \"first\".",
            "count"
        ),
        adjustLog: {
            en: "With the adjustable marker, one entry per main line in the order shown, separated by \"|\": the first press's x in CSS px with two decimals, the number of adjustments (at most 99) and the time from the first press to the confirmation in hundredths of a second (at most 2000), separated by \":\", followed by \"!\" when the 20 s limit confirmed it; for example \"131.50:2:153\"; x for a line without a valid marking. Empty with marking \"first\".",
            de: "Mit dem verschiebbaren Marker ein Eintrag je Hauptlinie in der gezeigten Reihenfolge, getrennt durch \"|\": das x des ersten Drucks in CSS-Pixeln mit zwei Nachkommastellen, die Zahl der Verschiebungen (höchstens 99) und die Zeit vom ersten Druck bis zur Bestätigung in Hundertstelsekunden (höchstens 2000), getrennt durch \":\", gefolgt von \"!\", wenn das Limit von 20 s bestätigte; zum Beispiel \"131.50:2:153\"; x für eine Linie ohne gültige Markierung. Leer bei der Markierungsart \"first\"."
        },
        suspectCount: same("Always 0: the task's own rule (complete) decides.", "Immer 0: Die eigene Regel der Aufgabe (complete) entscheidet.", "count"),
        timeoutRate: {
            en: "Always 0: lines without a marking are counted in omissionCount.",
            de: "Immer 0: Linien ohne Markierung stehen in omissionCount."
        }
    }
}

// --- color_report ---------------------------------------------------------------

const CCR_VALID_EN = "a valid answer is a colour confirmed with \"Confirm colour\" within 8 s of the answer phase's onset on a technically valid trial"
const CCR_VALID_DE = "eine gültige Antwort ist eine Farbe, die innerhalb von 8 s nach Beginn der Antwortphase mit \"Farbe bestätigen\" bestätigt wurde, in einem technisch gültigen Durchgang"
const CCR_ERROR_EN = "The error of an answer is the shortest angular distance on the colour wheel from the target colour to the confirmed colour, in degrees"
const CCR_ERROR_DE = "Der Fehler einer Antwort ist der kürzeste Winkelabstand auf dem Farbrad von der Zielfarbe zur bestätigten Farbe, in Grad"
const CCR_SKIPPED_EN = "Empty when the task was skipped"
const CCR_SKIPPED_DE = "Leer, wenn die Aufgabe übersprungen wurde"
const CCR_BINS: ReadonlyArray<[number, string]> = [[1, "0 to 29"], [2, "30 to 59"], [3, "60 to 89"], [4, "90 to 119"], [5, "120 to 149"], [6, "150 to 180"]]

function ccrBin(load: 2 | 6, bin: number): ColumnDescription {
    const range = CCR_BINS[bin - 1][1]
    const rangeDe = range.replace(" to ", " bis ")
    if (load === 2 && bin === 1) {
        return {
            en: `Share of the valid answers with two colours whose absolute error lies in the first of six fixed 30-degree bins (${range} degrees), in percent with one decimal; the other bins are 30 to 59, 60 to 89, 90 to 119, 120 to 149 and 150 to 180 degrees. ${CCR_ERROR_EN}; ${CCR_VALID_EN}. ${MAIN.en} Empty without a valid answer at this load.`,
            de: `Anteil der gültigen Antworten mit zwei Farben, deren absoluter Fehler im ersten von sechs festen 30-Grad-Bereichen liegt (${rangeDe} Grad), in Prozent mit einer Nachkommastelle; die übrigen Bereiche sind 30 bis 59, 60 bis 89, 90 bis 119, 120 bis 149 und 150 bis 180 Grad. ${CCR_ERROR_DE}; ${CCR_VALID_DE}. ${MAIN.de} Leer ohne gültige Antwort bei dieser Anzahl.`,
            unit: "percent"
        }
    }
    const colours = load === 2 ? { en: "two", de: "zwei" } : { en: "six", de: "sechs" }
    return same(
        `The same share with ${colours.en} colours for the bin ${range} degrees.`,
        `Derselbe Anteil mit ${colours.de} Farben für den Bereich ${rangeDe} Grad.`,
        "percent"
    )
}

const COLOR_REPORT: TaskColumnDescriptions = {
    version: "1.0",
    source: {
        file: "colorReportLogic.ts",
        functions: [
            "computeColorReportSummary",
            "scoreLoad",
            "effectReasonFor",
            "percentOrNull",
            "finiteMedian",
            "binFields",
            "CCR_BIN_KEYS",
            "errorBinOf",
            "signedError",
            "mod360",
            "outcomeOf",
            "TECHNICAL_CODES",
            "qualityCodeOf",
            "responseCodeOf",
            "compactMs",
            "buildCcrTrialRecord"
        ],
        fingerprint: "16b551a0"
    },
    columns: {
        loadEffect: {
            en: "err6 minus err2 (both as rounded in their columns), in degrees with one decimal: the load effect. Positive: larger errors with six colours. Empty unless effectReason is empty (at least 16 valid answers with two and with six colours).",
            de: "err6 minus err2 (beide wie in ihren Spalten gerundet), in Grad mit einer Nachkommastelle: der Effekt der Anzahl. Positiv: größere Fehler mit sechs Farben. Leer, außer effectReason ist leer (mindestens 16 gültige Antworten mit zwei und mit sechs Farben)."
        },
        effectReason: {
            en: "Why loadEffect is empty; empty when it has a value. \"skipped\": the task was skipped; \"tooFewValid2\", \"tooFewValid6\", \"tooFewValidBoth\": fewer than 16 valid answers with two colours, with six colours, or with both.",
            de: "Warum loadEffect leer ist; leer, wenn es einen Wert hat. \"skipped\": Die Aufgabe wurde übersprungen; \"tooFewValid2\", \"tooFewValid6\", \"tooFewValidBoth\": weniger als 16 gültige Antworten mit zwei Farben, mit sechs Farben oder mit beiden."
        },
        err2: {
            en: `Mean absolute error with two colours, in degrees (0 to 180) with one decimal, over the valid answers. ${CCR_ERROR_EN}; ${CCR_VALID_EN}. ${MAIN.en} Empty without a valid answer at this load.`,
            de: `Mittlerer absoluter Fehler mit zwei Farben, in Grad (0 bis 180) mit einer Nachkommastelle, über die gültigen Antworten. ${CCR_ERROR_DE}; ${CCR_VALID_DE}. ${MAIN.de} Leer ohne gültige Antwort bei dieser Anzahl.`
        },
        err6: { en: "The same with six colours.", de: "Dasselbe mit sechs Farben." },
        signedErr2: {
            en: "Mean signed error with two colours over the valid answers, in degrees with one decimal: each error from minus 180 up to under 180, positive when the confirmed colour lies clockwise of the target on the wheel (a higher hue angle). Empty without a valid answer at this load.",
            de: "Mittlerer signierter Fehler mit zwei Farben über die gültigen Antworten, in Grad mit einer Nachkommastelle: jeder Fehler von minus 180 bis unter 180, positiv, wenn die bestätigte Farbe auf dem Rad im Uhrzeigersinn von der Zielfarbe liegt (ein höherer Farbtonwinkel). Leer ohne gültige Antwort bei dieser Anzahl."
        },
        signedErr6: { en: "The same with six colours.", de: "Dasselbe mit sechs Farben." },
        valid2: same(`Number of valid answers with two colours (of 24 main trials); ${CCR_VALID_EN}. ${CCR_SKIPPED_EN}.`, `Anzahl der gültigen Antworten mit zwei Farben (von 24 Hauptdurchgängen); ${CCR_VALID_DE}. ${CCR_SKIPPED_DE}.`, "count"),
        valid6: same("The same with six colours.", "Dasselbe mit sechs Farben.", "count"),
        omit2: same(
            `Number of technically valid trials with two colours without a colour confirmed within 8 s (a selection that was not confirmed counts as none). ${CCR_SKIPPED_EN}.`,
            `Anzahl der technisch gültigen Durchgänge mit zwei Farben ohne innerhalb von 8 s bestätigte Farbe (eine nicht bestätigte Auswahl zählt als keine). ${CCR_SKIPPED_DE}.`,
            "count"
        ),
        omit6: same("The same with six colours.", "Dasselbe mit sechs Farben.", "count"),
        tech2: same(`Number of technically invalid trials with two colours (see techHidden, techGeometry, techTiming). ${CCR_SKIPPED_EN}.`, `Anzahl der technisch ungültigen Durchgänge mit zwei Farben (siehe techHidden, techGeometry, techTiming). ${CCR_SKIPPED_DE}.`, "count"),
        tech6: same("The same with six colours.", "Dasselbe mit sechs Farben.", "count"),
        confirmed2Pct: {
            en: `Share of the main trials with two colours on which a colour was confirmed within 8 s, whatever their technical status (a trial made invalid by the array's frames keeps its confirmation here; an interrupted trial has none), in percent with one decimal. ${CCR_SKIPPED_EN} or without such a trial.`,
            de: `Anteil der Hauptdurchgänge mit zwei Farben, in denen innerhalb von 8 s eine Farbe bestätigt wurde, gleich welcher technische Status (ein wegen der Bildwechsel der Farbanzeige ungültiger Durchgang behält hier seine Bestätigung; ein unterbrochener hat keine), in Prozent mit einer Nachkommastelle. ${CCR_SKIPPED_DE} oder ohne solchen Durchgang.`,
            unit: "percent"
        },
        confirmed6Pct: { en: "The same with six colours.", de: "Dasselbe mit sechs Farben.", unit: "percent" },
        e2b1Pct: ccrBin(2, 1),
        e2b2Pct: ccrBin(2, 2),
        e2b3Pct: ccrBin(2, 3),
        e2b4Pct: ccrBin(2, 4),
        e2b5Pct: ccrBin(2, 5),
        e2b6Pct: ccrBin(2, 6),
        e6b1Pct: ccrBin(6, 1),
        e6b2Pct: ccrBin(6, 2),
        e6b3Pct: ccrBin(6, 3),
        e6b4Pct: ccrBin(6, 4),
        e6b5Pct: ccrBin(6, 5),
        e6b6Pct: ccrBin(6, 6),
        rt2: same(
            `Median time from the answer phase's onset to the confirmation, over the valid answers with two colours, whole ms. ${MAIN.en} Empty without a valid answer at this load.`,
            `Median der Zeit vom Beginn der Antwortphase bis zur Bestätigung über die gültigen Antworten mit zwei Farben, in ganzen ms. ${MAIN.de} Leer ohne gültige Antwort bei dieser Anzahl.`,
            "ms"
        ),
        rt6: same("The same with six colours.", "Dasselbe mit sechs Farben.", "ms"),
        mainTrials: same("Number of recorded main trials, technically invalid ones included (48 in a complete run). The try-out and the 6 practice trials do not count.", "Anzahl der aufgezeichneten Hauptdurchgänge, technisch ungültige eingeschlossen (48 in einem vollständigen Durchlauf). Der Probedurchgang und die 6 Übungsdurchgänge zählen nicht.", "count"),
        techHidden: same(
            "Technically invalid main trials because the page was hidden during the trial before its answer was recorded.",
            "Technisch ungültige Hauptdurchgänge, weil die Seite während des Durchgangs verdeckt war, bevor seine Antwort aufgezeichnet war.",
            "count"
        ),
        techGeometry: same(
            "Technically invalid main trials because the stimulus area, the window width, the orientation, the browser zoom or the pinch zoom changed between the coloured squares and the end of the answer.",
            "Technisch ungültige Hauptdurchgänge, weil sich zwischen den farbigen Quadraten und dem Ende der Antwort der Reizbereich, die Fensterbreite, die Ausrichtung, der Browserzoom oder der Fingerzoom geändert hat.",
            "count"
        ),
        techTiming: same(
            "Technically invalid main trials because of the frames of the coloured squares: an interval longer than 1.5 median frames, or a measured duration more than one median frame away from the planned one (with 1000/60 ms as the frame when no median was measured). The confirmed colour of such a trial stays in responses but is not scored.",
            "Technisch ungültige Hauptdurchgänge wegen der Bildwechsel der farbigen Quadrate: ein Abstand länger als 1,5 mittlere Bildwechsel oder eine gemessene Dauer, die um mehr als einen mittleren Bildwechsel von der geplanten abweicht (mit 1000/60 ms als Bildwechsel, wenn kein Median gemessen wurde). Die bestätigte Farbe eines solchen Durchgangs bleibt in responses stehen, wird aber nicht gewertet.",
            "count"
        ),
        inputMouse: same("Number of valid answers whose last selection on the wheel was made with a mouse. Main trials only.", "Anzahl der gültigen Antworten, deren letzte Auswahl auf dem Rad mit der Maus erfolgte. Nur Hauptdurchgänge.", "count"),
        inputTouch: same("The same with touch or a pen.", "Dasselbe mit Touch oder einem Stift.", "count"),
        inputKeyboard: same("The same with the arrow keys.", "Dasselbe mit den Pfeiltasten.", "count"),
        frameMsB1: same(
            "The median frame interval measured before block 1, two decimals. Empty when the measurement gave no usable median (none, or one outside 2 to 100 ms) or block 1 never began.",
            "Der vor Block 1 gemessene Median des Bildwechselabstands, zwei Nachkommastellen. Leer, wenn die Messung keinen brauchbaren Median ergab (keinen oder einen außerhalb von 2 bis 100 ms) oder Block 1 nie begann.",
            "ms"
        ),
        frameMsB2: same("The same before block 2.", "Dasselbe vor Block 2.", "ms"),
        arrayFramesB1: same(
            "The number of frames the coloured squares were shown for in block 1 to approximate the nominal 200 ms (the nearest whole number, at least 1; with 1000/60 ms per frame when no median was measured). Empty without a block 1 trial.",
            "Die Zahl der Bildwechsel, für die die farbigen Quadrate in Block 1 gezeigt wurden, um die nominellen 200 ms zu treffen (die nächste ganze Zahl, mindestens 1; mit 1000/60 ms je Bildwechsel, wenn kein Median gemessen wurde). Leer ohne Durchgang in Block 1.",
            "count"
        ),
        arrayFramesB2: same("The same for block 2.", "Dasselbe für Block 2.", "count"),
        arrayMsMedian: same(
            "Median of the measured durations of the coloured squares (from the frame that showed them to the frame that hid them) over the main trials with such a measurement, technically invalid ones included, one decimal. Empty without one.",
            "Median der gemessenen Anzeigedauern der farbigen Quadrate (vom Bildwechsel, der sie zeigte, bis zu dem, der sie verbarg) über die Hauptdurchgänge mit einer solchen Messung, technisch ungültige eingeschlossen, eine Nachkommastelle. Leer ohne Messung.",
            "ms"
        ),
        seed: {
            en: "The seed from which every array of the run was drawn (with generatorVersion it rebuilds them). Empty without the run's closing record.",
            de: "Der Startwert, aus dem jede Farbanzeige des Durchlaufs gezogen wurde (mit generatorVersion lassen sie sich wieder erzeugen). Leer ohne den Abschlussdatensatz des Durchlaufs."
        },
        generatorVersion: {
            en: "The version of the stimulus generator, \"ccr-gen-1\" in this task version.",
            de: "Die Version des Reizgenerators, in dieser Aufgabenversion \"ccr-gen-1\"."
        },
        responses: {
            en: "The answer per main trial in the order shown, separated by commas: the confirmed palette angle (an even number from 0 to 358), o for a trial without a confirmed colour, t for a technically invalid trial, followed by its confirmed angle when it has one (for example t12, after a frame fault of the coloured squares).",
            de: "Die Antwort je Hauptdurchgang in der gezeigten Reihenfolge, durch Kommas getrennt: der bestätigte Palettenwinkel (eine gerade Zahl von 0 bis 358), o für einen Durchgang ohne bestätigte Farbe, t für einen technisch ungültigen Durchgang, gefolgt von seinem bestätigten Winkel, wenn er einen hat (zum Beispiel t12, nach einem Bildwechselfehler der farbigen Quadrate)."
        },
        qualityCodes: {
            en: "One character per main trial in the order shown, without a separator: v (valid), o (no colour confirmed within 8 s), h (page hidden), g (stimulus area, window width or orientation changed), z (zoom or pinch zoom changed), f (a stalled frame of the coloured squares), d (their duration off by more than a frame).",
            de: "Ein Zeichen je Hauptdurchgang in der gezeigten Reihenfolge, ohne Trennzeichen: v (gültig), o (keine Farbe innerhalb von 8 s bestätigt), h (Seite verdeckt), g (Reizbereich, Fensterbreite oder Ausrichtung geändert), z (Zoom oder Fingerzoom geändert), f (ein stockender Bildwechsel der farbigen Quadrate), d (ihre Dauer um mehr als einen Bildwechsel daneben)."
        },
        confirmTimes: {
            en: "The time from the answer phase's onset to the confirmation per main trial, in whole ms, in the order shown, separated by commas; x for a trial without a valid answer.",
            de: "Die Zeit vom Beginn der Antwortphase bis zur Bestätigung je Hauptdurchgang in ganzen ms, in der gezeigten Reihenfolge, durch Kommas getrennt; x für einen Durchgang ohne gültige Antwort."
        },
        firstSelectTimes: {
            en: "The time from the answer phase's onset to the first selection on the wheel per main trial, in whole ms (at most 99999), in the order shown, separated by commas; x for a trial without a selection. Recorded for every trial, also without a valid answer.",
            de: "Die Zeit vom Beginn der Antwortphase bis zur ersten Auswahl auf dem Rad je Hauptdurchgang in ganzen ms (höchstens 99999), in der gezeigten Reihenfolge, durch Kommas getrennt; x für einen Durchgang ohne Auswahl. Für jeden Durchgang aufgezeichnet, auch ohne gültige Antwort."
        },
        arrayDurations: {
            en: "The measured duration of the coloured squares per main trial, in ms with at most one decimal (at most 9999.9), in the order shown, separated by commas; x when it was not measured.",
            de: "Die gemessene Anzeigedauer der farbigen Quadrate je Hauptdurchgang in ms mit höchstens einer Nachkommastelle (höchstens 9999.9), in der gezeigten Reihenfolge, durch Kommas getrennt; x, wenn sie nicht gemessen wurde."
        },
        skipped: {
            en: "true when the student chose Skip task on the first screen (no main trial recorded), else false.",
            de: "true, wenn auf dem ersten Bildschirm \"Aufgabe überspringen\" gewählt wurde (kein Hauptdurchgang aufgezeichnet), sonst false."
        },
        uiLanguage: {
            en: "The language code of the app's interface at the end of the run (for example \"de\" or \"en\"). Empty without the run's closing record.",
            de: "Der Sprachcode der Oberfläche der App am Ende des Durchlaufs (zum Beispiel \"de\" oder \"en\"). Leer ohne den Abschlussdatensatz des Durchlaufs."
        }
    }
}

// v0.33.0: a session whose larger load is four colours runs the version
// 1.0-load4 (taskMetadata.ts, COLOR_REPORT_LOAD4_VERSION). It has the same
// columns with a 4 in the larger load's keys (err4, valid4, e4b1Pct ..., and
// none with a 6), computed by the same functions. Its descriptions are the
// standard ones with four colours in place of six; the seed's says that the
// arrays are rebuilt with that load.
function ccrLoad4Key(key: string): string {
    return key.replace(/^(err|signedErr|valid|omit|tech|rt)6$/, "$14").replace(/^confirmed6Pct$/, "confirmed4Pct").replace(/^e6(b[1-6]Pct)$/, "e4$1")
}

function ccrLoad4Text(text: string): string {
    return text
        .replace(/\bsix colours\b/g, "four colours")
        .replace(/\bsechs Farben\b/g, "vier Farben")
        .replace(/\berr6\b/g, "err4")
        .replace(/tooFewValid6/g, "tooFewValid4")
}

function ccrLoad4Columns(columns: Readonly<Record<string, ColumnDescription>>): Record<string, ColumnDescription> {
    const out: Record<string, ColumnDescription> = {}
    for (const [key, description] of Object.entries(columns)) {
        out[ccrLoad4Key(key)] = { ...description, en: ccrLoad4Text(description.en), de: ccrLoad4Text(description.de) }
    }
    out.seed = {
        ...out.seed,
        en: `${out.seed.en} In this version the larger load is four colours, and the arrays are rebuilt with it.`,
        de: `${out.seed.de} In dieser Version ist die größere Menge vier Farben, und damit werden die Farbanzeigen wieder erzeugt.`
    }
    return out
}

const COLOR_REPORT_WITH_LOAD4: TaskColumnDescriptions = {
    ...COLOR_REPORT,
    otherVersions: { "1.0-load4": { source: COLOR_REPORT.source, columns: ccrLoad4Columns(COLOR_REPORT.columns) } }
}

export const GROUP_8_DESCRIPTIONS: Readonly<Record<string, TaskColumnDescriptions>> = {
    gabor_contrast: GABOR_CONTRAST,
    visual_masking: VISUAL_MASKING,
    prior_entry: PRIOR_ENTRY,
    oddball: ODDBALL,
    line_bisection: LINE_BISECTION,
    color_report: COLOR_REPORT_WITH_LOAD4
}
