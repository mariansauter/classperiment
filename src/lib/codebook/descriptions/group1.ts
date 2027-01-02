// Column descriptions of the codebook, group 1 of round v0.26. Same rules as
// columnDescriptions.ts: every description is written from the code that
// computes the value, `source` names that code, and tests/codebook.test.ts
// keeps version and fingerprint in step.

import type { ColumnDescription, TaskColumnDescriptions } from "../descriptionHelpers"

// --- affect_misattribution ----------------------------------------------------------

const AMP_MAIN = { en: "Main trials only; practice trials do not count.", de: "Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht." }
const AMP_CONDITIONS = {
    pos: { en: "after a positive photo", de: "nach einem positiven Foto" },
    neu: { en: "after the grey square", de: "nach dem grauen Quadrat" },
    neg: { en: "after a negative photo", de: "nach einem negativen Foto" }
} as const
const AMP_VALID = {
    en: "A judgement is valid when the trial was technically valid and the answer came 100 to 5000 ms after the onset of the mask (both inclusive).",
    de: "Ein Urteil ist gültig, wenn der Durchgang technisch gültig war und die Antwort 100 bis 5000 ms nach Beginn der Maske kam (beide Grenzen eingeschlossen)."
}

function ampCounts(prefix: "pos" | "neu" | "neg"): Record<string, ColumnDescription> {
    const condition = AMP_CONDITIONS[prefix]
    return {
        [`${prefix}Pleasant`]: {
            en: `Number of valid judgements "rather pleasant" ${condition.en}. ${AMP_VALID.en} ${AMP_MAIN.en}`,
            de: `Anzahl der gültigen Urteile "eher angenehm" ${condition.de}. ${AMP_VALID.de} ${AMP_MAIN.de}`,
            unit: "count"
        },
        [`${prefix}Valid`]: {
            en: `Number of valid judgements ${condition.en}, whichever answer. ${AMP_MAIN.en}`,
            de: `Anzahl der gültigen Urteile ${condition.de}, gleich welche Antwort. ${AMP_MAIN.de}`,
            unit: "count"
        },
        [`${prefix}Timeout`]: {
            en: `Number of technically valid trials ${condition.en} without an answer within 5000 ms of the onset of the mask. ${AMP_MAIN.en}`,
            de: `Anzahl der technisch gültigen Durchgänge ${condition.de} ohne Antwort innerhalb von 5000 ms nach Beginn der Maske. ${AMP_MAIN.de}`,
            unit: "count"
        },
        [`${prefix}Anticipation`]: {
            en: `Number of technically valid trials ${condition.en} answered less than 100 ms after the onset of the mask (anticipations, not scored). ${AMP_MAIN.en}`,
            de: `Anzahl der technisch gültigen Durchgänge ${condition.de}, die weniger als 100 ms nach Beginn der Maske beantwortet wurden (vorschnelle Antworten, nicht gewertet). ${AMP_MAIN.de}`,
            unit: "count"
        },
        [`${prefix}Technical`]: {
            en: `Number of technically invalid trials ${condition.en} (see technicalCount). ${AMP_MAIN.en}`,
            de: `Anzahl der technisch ungültigen Durchgänge ${condition.de} (siehe technicalCount). ${AMP_MAIN.de}`,
            unit: "count"
        }
    }
}

const AFFECT_MISATTRIBUTION: TaskColumnDescriptions = {
    version: "1.0",
    source: {
        file: "affectMisattributionLogic.ts",
        functions: ["computeAffectMisattributionSummary", "countCondition", "classifyAmpTrial", "percentOrNull", "finiteMedian", "buildAmpTrialRecord", "isAmpTimingInvalid", "isTimelyPracticeAnswer", "countedPracticeTrials", "ampTrialCode", "ampOutcomeCode"],
        fingerprint: "c3e41c41"
    },
    columns: {
        ampDelta: {
            en: "The personal effect: positivePct minus negativePct, in percentage points with three decimals. Positive: symbols were judged \"rather pleasant\" more often after positive photos than after negative ones. Empty when effectReason is filled, that is unless all 60 main trials were run and every one of the three conditions has at least 12 valid judgements.",
            de: "Der persönliche Effekt: positivePct minus negativePct, in Prozentpunkten mit drei Nachkommastellen. Positiv: Nach positiven Fotos wurden die Zeichen häufiger als \"eher angenehm\" beurteilt als nach negativen. Leer, wenn effectReason gefüllt ist, also wenn nicht alle 60 Hauptdurchgänge liefen oder eine der drei Bedingungen weniger als 12 gültige Urteile hat.",
            unit: "points"
        },
        effectReason: {
            en: "Why ampDelta is empty; empty when ampDelta has a value. The first that applies: \"skipped\" (the student chose to skip the task on the start screen and no main trial was run), \"practiceFailed\" (no main trial was run and no practice round had at least 4 answers in time), \"incomplete\" (fewer than 60 main trials were run), \"tooFewValid\" (fewer than 12 valid judgements in at least one of the three conditions).",
            de: "Warum ampDelta leer ist; leer, wenn ampDelta einen Wert hat. Der erste zutreffende Grund: \"skipped\" (auf dem Startbildschirm wurde die Aufgabe übersprungen und kein Hauptdurchgang lief), \"practiceFailed\" (kein Hauptdurchgang lief und keine Übungsrunde hatte mindestens 4 rechtzeitige Antworten), \"incomplete\" (weniger als 60 Hauptdurchgänge liefen), \"tooFewValid\" (weniger als 12 gültige Urteile in mindestens einer der drei Bedingungen)."
        },
        positivePct: {
            en: `Share of the valid judgements after a positive photo that were "rather pleasant", in percent with three decimals (12 of 18 is 66.667). ${AMP_VALID.en} Filled whether or not ampDelta is; empty without a valid judgement in this condition. ${AMP_MAIN.en}`,
            de: `Anteil der gültigen Urteile nach einem positiven Foto, die "eher angenehm" lauteten, in Prozent mit drei Nachkommastellen (12 von 18 ergibt 66.667). ${AMP_VALID.de} Gefüllt, auch wenn ampDelta leer ist; leer ohne gültiges Urteil in dieser Bedingung. ${AMP_MAIN.de}`,
            unit: "percent"
        },
        neutralPct: {
            en: "The same share after the grey square.",
            de: "Derselbe Anteil nach dem grauen Quadrat.",
            unit: "percent"
        },
        negativePct: {
            en: "The same share after a negative photo.",
            de: "Derselbe Anteil nach einem negativen Foto.",
            unit: "percent"
        },
        ...ampCounts("pos"),
        ...ampCounts("neu"),
        ...ampCounts("neg"),
        mainTrials: {
            en: "Number of main trials run, technically invalid ones included (60 planned, in two sections of 30; an invalid trial is not replaced).",
            de: "Anzahl der gelaufenen Hauptdurchgänge, technisch ungültige eingeschlossen (60 geplant, in zwei Abschnitten zu 30; ein ungültiger Durchgang wird nicht ersetzt).",
            unit: "count"
        },
        complete: {
            en: "true when all 60 main trials were run, else false.",
            de: "true, wenn alle 60 Hauptdurchgänge liefen, sonst false."
        },
        validCount: {
            en: `Number of valid judgements over all three conditions. ${AMP_VALID.en} ${AMP_MAIN.en}`,
            de: `Anzahl der gültigen Urteile über alle drei Bedingungen. ${AMP_VALID.de} ${AMP_MAIN.de}`,
            unit: "count"
        },
        timeoutCount: {
            en: `Number of technically valid trials without an answer within 5000 ms of the onset of the mask. ${AMP_MAIN.en}`,
            de: `Anzahl der technisch gültigen Durchgänge ohne Antwort innerhalb von 5000 ms nach Beginn der Maske. ${AMP_MAIN.de}`,
            unit: "count"
        },
        anticipationCount: {
            en: `Number of technically valid trials answered less than 100 ms after the onset of the mask (anticipations, not scored). ${AMP_MAIN.en}`,
            de: `Anzahl der technisch gültigen Durchgänge, die weniger als 100 ms nach Beginn der Maske beantwortet wurden (vorschnelle Antworten, nicht gewertet). ${AMP_MAIN.de}`,
            unit: "count"
        },
        technicalCount: {
            en: `Number of technically invalid trials: the page was hidden, the window lost the focus, or the window width, the zoom, the pinch zoom, the orientation or the position of the stimulus area changed between the fixation cross and the answer (the run paused), or a measured photo, blank or symbol phase was more than 35 ms off its plan of 75, 125 or 100 ms. Such a trial is never scored, even when it has an answer. The four tech columns split this count. ${AMP_MAIN.en}`,
            de: `Anzahl der technisch ungültigen Durchgänge: Die Seite war verborgen, das Fenster verlor den Fokus, oder Fensterbreite, Zoom, Pinch-Zoom, Ausrichtung oder Lage der Reizfläche änderten sich zwischen Fixationskreuz und Antwort (die Aufgabe pausierte), oder eine gemessene Foto-, Leer- oder Zeichenphase lag mehr als 35 ms neben ihrer Sollzeit von 75, 125 oder 100 ms. Ein solcher Durchgang wird nie gewertet, auch wenn er eine Antwort hat. Die vier tech-Spalten teilen diese Zahl auf. ${AMP_MAIN.de}`,
            unit: "count"
        },
        techHidden: {
            en: "Number of main trials made invalid because the page was hidden (in the background).",
            de: "Anzahl der Hauptdurchgänge, die ungültig wurden, weil die Seite verborgen war (im Hintergrund).",
            unit: "count"
        },
        techBlur: {
            en: "Number of main trials made invalid because the window lost the focus.",
            de: "Anzahl der Hauptdurchgänge, die ungültig wurden, weil das Fenster den Fokus verlor.",
            unit: "count"
        },
        techLayout: {
            en: "Number of main trials made invalid because the window width, the zoom, the pinch zoom, the orientation or the position of the stimulus area changed.",
            de: "Anzahl der Hauptdurchgänge, die ungültig wurden, weil sich Fensterbreite, Zoom, Pinch-Zoom, Ausrichtung oder Lage der Reizfläche änderten.",
            unit: "count"
        },
        techTiming: {
            en: "Number of main trials made invalid because a measured photo, blank or symbol phase was more than 35 ms off its plan.",
            de: "Anzahl der Hauptdurchgänge, die ungültig wurden, weil eine gemessene Foto-, Leer- oder Zeichenphase mehr als 35 ms neben ihrer Sollzeit lag.",
            unit: "count"
        },
        earlyPresses: {
            en: `Number of new presses of F or J and presses on an answer field from the fixation cross up to the onset of the mask, summed over the trials. They were ignored; a key held down does not count. ${AMP_MAIN.en}`,
            de: `Anzahl neuer Drücke auf F oder J und Drücke auf ein Antwortfeld vom Fixationskreuz bis zum Beginn der Maske, summiert über die Durchgänge. Sie wurden ignoriert; eine gehaltene Taste zählt nicht. ${AMP_MAIN.de}`,
            unit: "count"
        },
        allSameResponse: {
            en: "true when every valid judgement of the main trials got the same answer, false when both answers occur. Empty when effectReason is filled. Descriptive only; it excludes no one.",
            de: "true, wenn alle gültigen Urteile der Hauptdurchgänge dieselbe Antwort hatten, false, wenn beide Antworten vorkommen. Leer, wenn effectReason gefüllt ist. Nur beschreibend; es schließt niemanden aus."
        },
        rtMedian: {
            en: `Median time from the onset of the mask to the answer, over the valid judgements, whole milliseconds. For data quality only. Empty without a valid judgement. ${AMP_MAIN.en}`,
            de: `Median der Zeit vom Beginn der Maske bis zur Antwort, über die gültigen Urteile, in ganzen Millisekunden. Nur für die Datenqualität. Leer ohne gültiges Urteil. ${AMP_MAIN.de}`,
            unit: "ms"
        },
        primeMsMedian: {
            en: "Median of the measured duration of the photo or grey square (planned 75 ms), from the frame timestamps, one decimal, over all main trials with a measurement, technically invalid ones included. Empty without a measurement.",
            de: "Median der gemessenen Dauer des Fotos oder grauen Quadrats (geplant 75 ms), aus den Zeitstempeln der Bildwechsel, eine Nachkommastelle, über alle Hauptdurchgänge mit Messung, technisch ungültige eingeschlossen. Leer ohne Messung.",
            unit: "ms"
        },
        blankMsMedian: {
            en: "The same median for the empty frame between photo and symbol (planned 125 ms).",
            de: "Derselbe Median für den leeren Rahmen zwischen Foto und Zeichen (geplant 125 ms).",
            unit: "ms"
        },
        symbolMsMedian: {
            en: "The same median for the symbol (planned 100 ms).",
            de: "Derselbe Median für das Zeichen (geplant 100 ms).",
            unit: "ms"
        },
        frameMs: {
            en: "Median of the measured frame durations of the screen (measured before each practice round, before each section and after each pause), two decimals. Empty without a successful measurement.",
            de: "Median der gemessenen Bilddauern des Bildschirms (gemessen vor jeder Übungsrunde, vor jedem Abschnitt und nach jeder Pause), zwei Nachkommastellen. Leer ohne erfolgreiche Messung.",
            unit: "ms"
        },
        awareness: {
            en: "The answer to the question after the 60 trials, whether the answers were based mainly on the symbols or on the preceding pictures: \"symbols\", \"pictures\", \"both\", \"unsure\" or \"none\" (prefer not to say). Exploratory, it excludes no one. Empty when the question was not reached.",
            de: "Die Antwort auf die Frage nach den 60 Durchgängen, ob die Urteile vor allem auf den Zeichen oder auf den vorangehenden Bildern beruhten: \"symbols\" (die Zeichen), \"pictures\" (die Bilder), \"both\" (beides), \"unsure\" (unsicher) oder \"none\" (keine Angabe). Explorativ, es schließt niemanden aus. Leer, wenn die Frage nicht erreicht wurde."
        },
        practiceRounds: {
            en: "Number of practice rounds finished (0 to 2; a round has 6 trials, a second round follows only when the first had fewer than 4 answers in time).",
            de: "Anzahl der abgeschlossenen Übungsrunden (0 bis 2; eine Runde hat 6 Durchgänge, eine zweite folgt nur, wenn die erste weniger als 4 rechtzeitige Antworten hatte).",
            unit: "count"
        },
        practiceTimely1: {
            en: "Number of answers in practice round 1 given within 5000 ms of the onset of the mask, whatever the answer and also under 100 ms. A practice trial voided by an interruption is shown again and only the repeat counts. Empty when the round was not finished.",
            de: "Anzahl der Antworten in Übungsrunde 1 innerhalb von 5000 ms nach Beginn der Maske, gleich welche Antwort und auch unter 100 ms. Ein durch eine Unterbrechung ungültiger Übungsdurchgang wird wiederholt, und nur die Wiederholung zählt. Leer, wenn die Runde nicht abgeschlossen wurde.",
            unit: "count"
        },
        practiceTimely2: {
            en: "The same for practice round 2. Empty when there was no second round.",
            de: "Dasselbe für Übungsrunde 2. Leer, wenn es keine zweite Runde gab.",
            unit: "count"
        },
        practicePassed: {
            en: "true when a practice round had at least 4 answers in time (practiceTimely1 or practiceTimely2 at least 4), else false.",
            de: "true, wenn eine Übungsrunde mindestens 4 rechtzeitige Antworten hatte (practiceTimely1 oder practiceTimely2 mindestens 4), sonst false."
        },
        pleasantSide: {
            en: "The answer field that meant \"rather pleasant\" in this run: \"left\" (key F) or \"right\" (key J); the other field meant \"rather unpleasant\". Empty when not recorded.",
            de: "Das Antwortfeld, das in diesem Durchlauf \"eher angenehm\" bedeutete: \"left\" (links, Taste F) oder \"right\" (rechts, Taste J); das andere Feld bedeutete \"eher unangenehm\". Leer, wenn nicht aufgezeichnet."
        },
        language: {
            en: "The page language of the run, as a language code such as \"en\" or \"de\". Empty when not recorded.",
            de: "Die Seitensprache des Durchlaufs als Sprachcode, etwa \"en\" oder \"de\". Leer, wenn nicht aufgezeichnet."
        },
        materialVersion: {
            en: "The version of the photos and symbols, \"amp-1\" in this version.",
            de: "Die Version der Fotos und Zeichen, in dieser Version \"amp-1\"."
        },
        generatorVersion: {
            en: "The version of the generator of the trial orders, \"amp-gen-1\" in this version.",
            de: "Die Version des Generators der Durchgangsreihenfolgen, in dieser Version \"amp-gen-1\"."
        },
        seed: {
            en: "The number the trial orders of the run were generated from (both sections, the symbols on their places and the practice orders); with generatorVersion it reproduces them. Empty when not recorded.",
            de: "Die Zahl, aus der die Durchgangsreihenfolgen des Durchlaufs erzeugt wurden (beide Abschnitte, die Zuordnung der Zeichen und die Übungsreihenfolgen); mit generatorVersion lassen sie sich nachbilden. Leer, wenn nicht aufgezeichnet."
        },
        trialsSection1: {
            en: "The main trials of section 1 (trials 1 to 30) in the order shown, one code of 12 characters per trial, separated by commas. Each code: the prime (p positive photo, n negative photo, g grey square), the photo number in three digits (000 for the grey square), the symbol number in two digits (01 to 60), the answer (a rather pleasant, u rather unpleasant, x none), the time from the onset of the mask in four digits (---- without an answer) and the outcome (v valid, e under 100 ms, o no answer in time, h page hidden, b window lost the focus, g window width, orientation or stimulus area changed, z zoom or pinch zoom changed, t a phase more than 35 ms off its plan). Example: p25617a0743v. A trial with outcome t keeps its answer and time. Empty when no trial of the section was run.",
            de: "Die Hauptdurchgänge von Abschnitt 1 (Durchgang 1 bis 30) in der gezeigten Reihenfolge, ein Code aus 12 Zeichen je Durchgang, durch Kommas getrennt. Jeder Code: der Vorreiz (p positives Foto, n negatives Foto, g graues Quadrat), die Fotonummer dreistellig (000 für das graue Quadrat), die Zeichennummer zweistellig (01 bis 60), die Antwort (a eher angenehm, u eher unangenehm, x keine), die Zeit ab Beginn der Maske vierstellig (---- ohne Antwort) und das Ergebnis (v gültig, e unter 100 ms, o keine Antwort in der Zeit, h Seite verborgen, b Fenster verlor den Fokus, g Fensterbreite, Ausrichtung oder Reizfläche geändert, z Zoom oder Pinch-Zoom geändert, t eine Phase mehr als 35 ms neben ihrer Sollzeit). Beispiel: p25617a0743v. Ein Durchgang mit Ergebnis t behält Antwort und Zeit. Leer, wenn kein Durchgang des Abschnitts lief."
        },
        trialsSection2: {
            en: "The same for section 2 (trials 31 to 60).",
            de: "Dasselbe für Abschnitt 2 (Durchgang 31 bis 60)."
        },
        skipped: {
            en: "true when the student chose to skip the task on the start screen and no main trial was run, else false.",
            de: "true, wenn auf dem Startbildschirm die Aufgabe übersprungen wurde und kein Hauptdurchgang lief, sonst false."
        },
        repeat: {
            en: "true when this run is a repeat: the first practice trial of this task had already been started on this device in the same session run. A repeat keeps its values but stays out of the class figures.",
            de: "true, wenn dieser Durchlauf eine Wiederholung ist: Der erste Übungsdurchgang dieser Aufgabe war auf diesem Gerät im selben Sitzungsdurchlauf schon einmal gestartet worden. Eine Wiederholung behält ihre Werte, bleibt aber aus den Klassenwerten heraus."
        },
        qualityExclude: {
            en: "true exactly when repeat is true: the run stays out of the class figures. Anticipations, timeouts and technically invalid trials never set it.",
            de: "true genau dann, wenn repeat true ist: Der Durchlauf bleibt aus den Klassenwerten heraus. Vorschnelle Antworten, Zeitüberschreitungen und technisch ungültige Durchgänge setzen es nie."
        },
        suspectCount: {
            en: "Always 0: this task counts answers under 100 ms in anticipationCount instead.",
            de: "Immer 0: Diese Aufgabe zählt Antworten unter 100 ms stattdessen in anticipationCount.",
            unit: "count"
        },
        timeoutRate: {
            en: "Always 0: this task counts trials without an answer in time in timeoutCount instead.",
            de: "Immer 0: Diese Aufgabe zählt Durchgänge ohne rechtzeitige Antwort stattdessen in timeoutCount."
        }
    }
}

// --- affective_priming --------------------------------------------------------------

const AFP_MAIN = AMP_MAIN
const AFP_CELLS = {
    pp: { en: "positive prime, positive target (matching)", de: "positiver Prime, positives Zielwort (passend)" },
    nn: { en: "negative prime, negative target (matching)", de: "negativer Prime, negatives Zielwort (passend)" },
    pn: { en: "positive prime, negative target (not matching)", de: "positiver Prime, negatives Zielwort (nicht passend)" },
    np: { en: "negative prime, positive target (not matching)", de: "negativer Prime, positives Zielwort (nicht passend)" }
} as const
const AFP_USABLE = {
    en: "Usable: a technically valid trial answered correctly 200 to 1800 ms after the onset of the target (both inclusive).",
    de: "Verwertbar: ein technisch gültiger Durchgang, der 200 bis 1800 ms nach Beginn des Zielworts richtig beantwortet wurde (beide Grenzen eingeschlossen)."
}

function afpCellCounts(prefix: "pp" | "nn" | "pn" | "np"): Record<string, ColumnDescription> {
    const cell = AFP_CELLS[prefix]
    return {
        [`${prefix}Technical`]: {
            en: `Number of technically invalid trials, ${cell.en} (see technicalCount). ${AFP_MAIN.en}`,
            de: `Anzahl der technisch ungültigen Durchgänge, ${cell.de} (siehe technicalCount). ${AFP_MAIN.de}`,
            unit: "count"
        },
        [`${prefix}Timeout`]: {
            en: `Number of technically valid trials, ${cell.en}, without an answer within 1800 ms of the onset of the target. ${AFP_MAIN.en}`,
            de: `Anzahl der technisch gültigen Durchgänge, ${cell.de}, ohne Antwort innerhalb von 1800 ms nach Beginn des Zielworts. ${AFP_MAIN.de}`,
            unit: "count"
        },
        [`${prefix}Fast`]: {
            en: `Number of technically valid trials, ${cell.en}, answered less than 200 ms after the onset of the target, correct or not. ${AFP_MAIN.en}`,
            de: `Anzahl der technisch gültigen Durchgänge, ${cell.de}, die weniger als 200 ms nach Beginn des Zielworts beantwortet wurden, richtig oder falsch. ${AFP_MAIN.de}`,
            unit: "count"
        },
        [`${prefix}Error`]: {
            en: `Number of technically valid trials, ${cell.en}, answered wrongly 200 to 1800 ms after the onset of the target. ${AFP_MAIN.en}`,
            de: `Anzahl der technisch gültigen Durchgänge, ${cell.de}, die 200 bis 1800 ms nach Beginn des Zielworts falsch beantwortet wurden. ${AFP_MAIN.de}`,
            unit: "count"
        },
        [`${prefix}Usable`]: {
            en: `Number of usable trials, ${cell.en}. ${AFP_USABLE.en} ${AFP_MAIN.en}`,
            de: `Anzahl der verwertbaren Durchgänge, ${cell.de}. ${AFP_USABLE.de} ${AFP_MAIN.de}`,
            unit: "count"
        },
        [`${prefix}Correct`]: {
            en: `Number of technically valid trials, ${cell.en}, answered correctly within 1800 ms, answers under 200 ms included (the numerator of the accuracy). ${AFP_MAIN.en}`,
            de: `Anzahl der technisch gültigen Durchgänge, ${cell.de}, die innerhalb von 1800 ms richtig beantwortet wurden, Antworten unter 200 ms eingeschlossen (der Zähler der Trefferquote). ${AFP_MAIN.de}`,
            unit: "count"
        }
    }
}

function afpCellRt(prefix: "pp" | "nn" | "pn" | "np"): ColumnDescription {
    const cell = AFP_CELLS[prefix]
    return {
        en: `Median reaction time of the usable trials, ${cell.en}, in milliseconds (whole or ending in .5, not rounded further). ${AFP_USABLE.en} ${AFP_MAIN.en} Empty without a usable trial.`,
        de: `Median der Reaktionszeit der verwertbaren Durchgänge, ${cell.de}, in Millisekunden (ganz oder auf .5 endend, nicht weiter gerundet). ${AFP_USABLE.de} ${AFP_MAIN.de} Leer ohne verwertbaren Durchgang.`,
        unit: "ms"
    }
}

function afpCellAcc(prefix: "pp" | "nn" | "pn" | "np"): ColumnDescription {
    const cell = AFP_CELLS[prefix]
    return {
        en: `Accuracy, ${cell.en}: the correct answers within 1800 ms (answers under 200 ms included) as a share of the technically valid trials, in percent with one decimal; a trial without an answer in time counts as not correct. ${AFP_MAIN.en} Empty without a technically valid trial.`,
        de: `Trefferquote, ${cell.de}: die richtigen Antworten innerhalb von 1800 ms (Antworten unter 200 ms eingeschlossen) als Anteil der technisch gültigen Durchgänge, in Prozent mit einer Nachkommastelle; ein Durchgang ohne rechtzeitige Antwort zählt als nicht richtig. ${AFP_MAIN.de} Leer ohne technisch gültigen Durchgang.`,
        unit: "percent"
    }
}

const AFFECTIVE_PRIMING: TaskColumnDescriptions = {
    version: "1.0",
    source: {
        file: "affectivePrimingLogic.ts",
        functions: ["computeAffectivePrimingSummary", "tallyCell", "classifyTrial", "percentOrNull", "finiteMedian", "countsAsPracticeCorrect"],
        fingerprint: "3fdd914b"
    },
    columns: {
        primingEffect: {
            en: "The personal priming effect: mismatchRt minus matchRt (computed from the unrounded means), one decimal. Positive: targets after a prime of the same valence were classified faster. Empty when effectReason is filled, that is unless all 96 main trials were run and each of the four prime and target combinations has at least 12 usable trials.",
            de: "Der persönliche Priming-Effekt: mismatchRt minus matchRt (aus den ungerundeten Mittelwerten), eine Nachkommastelle. Positiv: Zielwörter nach einem Prime gleicher Valenz wurden schneller eingeordnet. Leer, wenn effectReason gefüllt ist, also wenn nicht alle 96 Hauptdurchgänge liefen oder eine der vier Kombinationen aus Prime und Zielwort weniger als 12 verwertbare Durchgänge hat.",
            unit: "ms"
        },
        effectReason: {
            en: "Why primingEffect is empty; empty when it has a value. The first that applies: \"practiceFailed\" (no main trial was run and no practice round had at least 8 correct answers in time), \"incomplete\" (fewer than 96 main trials were run), \"tooFewTrials\" (fewer than 12 usable trials in at least one of the four combinations).",
            de: "Warum primingEffect leer ist; leer, wenn er einen Wert hat. Der erste zutreffende Grund: \"practiceFailed\" (kein Hauptdurchgang lief und keine Übungsrunde hatte mindestens 8 richtige Antworten in der Zeit), \"incomplete\" (weniger als 96 Hauptdurchgänge liefen), \"tooFewTrials\" (weniger als 12 verwertbare Durchgänge in mindestens einer der vier Kombinationen)."
        },
        matchRt: {
            en: "The mean of ppRt and nnRt (matching valences), one decimal. Filled whether or not primingEffect is; empty when one of the two medians is missing.",
            de: "Mittelwert von ppRt und nnRt (passende Valenzen), eine Nachkommastelle. Gefüllt, auch wenn primingEffect leer ist; leer, wenn einer der beiden Mediane fehlt.",
            unit: "ms"
        },
        mismatchRt: {
            en: "The mean of pnRt and npRt (valences not matching), one decimal. Filled whether or not primingEffect is; empty when one of the two medians is missing.",
            de: "Mittelwert von pnRt und npRt (nicht passende Valenzen), eine Nachkommastelle. Gefüllt, auch wenn primingEffect leer ist; leer, wenn einer der beiden Mediane fehlt.",
            unit: "ms"
        },
        ppRt: afpCellRt("pp"),
        nnRt: afpCellRt("nn"),
        pnRt: afpCellRt("pn"),
        npRt: afpCellRt("np"),
        accPP: afpCellAcc("pp"),
        accNN: afpCellAcc("nn"),
        accPN: afpCellAcc("pn"),
        accNP: afpCellAcc("np"),
        accuracy: {
            en: "The same accuracy over all four combinations together.",
            de: "Dieselbe Trefferquote über alle vier Kombinationen zusammen.",
            unit: "percent"
        },
        ...afpCellCounts("pp"),
        ...afpCellCounts("nn"),
        ...afpCellCounts("pn"),
        ...afpCellCounts("np"),
        mainTrials: {
            en: "Number of main trials run, technically invalid ones included (96 planned, in three sections of 32; an invalid trial is not repeated).",
            de: "Anzahl der gelaufenen Hauptdurchgänge, technisch ungültige eingeschlossen (96 geplant, in drei Abschnitten zu 32; ein ungültiger Durchgang wird nicht wiederholt).",
            unit: "count"
        },
        technicalCount: {
            en: `Number of technically invalid trials: the page was hidden, the window lost the focus, or keys and side buttons were both used within the trial (each of these paused the run), or, once the target had appeared, the measured prime or blank phase was more than 50 ms off its plan of 200 or 100 ms. Such a trial is never scored. ${AFP_MAIN.en}`,
            de: `Anzahl der technisch ungültigen Durchgänge: Die Seite war verborgen, das Fenster verlor den Fokus, oder in einem Durchgang wurden Tasten und Seitenknöpfe gemischt (jeweils mit Pause), oder nach Erscheinen des Zielworts lag die gemessene Prime- oder Leerphase mehr als 50 ms neben ihrer Sollzeit von 200 oder 100 ms. Ein solcher Durchgang wird nie gewertet. ${AFP_MAIN.de}`,
            unit: "count"
        },
        timeoutCount: {
            en: "The sum of the four Timeout columns.",
            de: "Die Summe der vier Timeout-Spalten.",
            unit: "count"
        },
        fastCount: {
            en: "The sum of the four Fast columns.",
            de: "Die Summe der vier Fast-Spalten.",
            unit: "count"
        },
        errorCount: {
            en: "The sum of the four Error columns.",
            de: "Die Summe der vier Error-Spalten.",
            unit: "count"
        },
        usableCount: {
            en: "The sum of the four Usable columns.",
            de: "Die Summe der vier Usable-Spalten.",
            unit: "count"
        },
        timingInvalidCount: {
            en: `The part of technicalCount made invalid by the timing rule (a prime or blank phase more than 50 ms off its plan). ${AFP_MAIN.en}`,
            de: `Der Teil von technicalCount, der durch die Zeitregel ungültig wurde (eine Prime- oder Leerphase mehr als 50 ms neben ihrer Sollzeit). ${AFP_MAIN.de}`,
            unit: "count"
        },
        earlyPresses: {
            en: `Number of new presses of F or J (or a side button) within a trial before the target appeared, summed over the trials. They were ignored; a key held down does not count. ${AFP_MAIN.en}`,
            de: `Anzahl neuer Drücke auf F oder J (oder einen Seitenknopf) in einem Durchgang, bevor das Zielwort erschien, summiert über die Durchgänge. Sie wurden ignoriert; eine gehaltene Taste zählt nicht. ${AFP_MAIN.de}`,
            unit: "count"
        },
        primeMsMedian: {
            en: "Median of the measured duration of the prime (planned 200 ms), from the frame timestamps, whole milliseconds, over all main trials in which the phase ended, technically invalid ones included. Empty without a measurement.",
            de: "Median der gemessenen Dauer des Primes (geplant 200 ms), aus den Zeitstempeln der Bildwechsel, in ganzen Millisekunden, über alle Hauptdurchgänge, in denen die Phase endete, technisch ungültige eingeschlossen. Leer ohne Messung.",
            unit: "ms"
        },
        blankMsMedian: {
            en: "The same median for the empty word area between prime and target (planned 100 ms).",
            de: "Derselbe Median für die leere Wortfläche zwischen Prime und Zielwort (geplant 100 ms).",
            unit: "ms"
        },
        keyMapping: {
            en: "The keys of the run: \"positiveLeft\" (F or the left button for positive, J or the right one for negative) or \"positiveRight\" (the other way round). Empty when not recorded.",
            de: "Die Tastenbelegung des Durchlaufs: \"positiveLeft\" (F oder der linke Knopf für positiv, J oder der rechte für negativ) oder \"positiveRight\" (umgekehrt). Leer, wenn nicht aufgezeichnet."
        },
        materialVersion: {
            en: "The word set used, by material language: \"de-1\", \"en-1\", \"fr-1\", \"es-1\", \"it-1\", \"pt-BR-1\", \"el-1\", \"pl-1\", \"tr-1\", \"zh-1\", \"ja-1\", \"ar-1\", \"fa-1\", \"he-1\" or \"hu-1\" (\"de-1\" when not recorded).",
            de: "Das verwendete Wortmaterial nach Materialsprache: \"de-1\", \"en-1\", \"fr-1\", \"es-1\", \"it-1\", \"pt-BR-1\", \"el-1\", \"pl-1\", \"tr-1\", \"zh-1\", \"ja-1\", \"ar-1\", \"fa-1\", \"he-1\" oder \"hu-1\" (\"de-1\", wenn nicht aufgezeichnet)."
        },
        uiLanguage: {
            en: "The page language of the run, as a language code such as \"en\" or \"de\". Empty when not recorded.",
            de: "Die Seitensprache des Durchlaufs als Sprachcode, etwa \"en\" oder \"de\". Leer, wenn nicht aufgezeichnet."
        },
        practiceRounds: {
            en: "Number of practice rounds started (0 to 2; a round has 12 trials, a second round follows only when the first had fewer than 8 correct answers in time).",
            de: "Anzahl der begonnenen Übungsrunden (0 bis 2; eine Runde hat 12 Durchgänge, eine zweite folgt nur, wenn die erste weniger als 8 richtige Antworten in der Zeit hatte).",
            unit: "count"
        },
        practiceCorrect1: {
            en: "Number of correct answers within 1800 ms in practice round 1 (answers under 200 ms included; a trial made invalid by an interruption does not count and is not repeated). Empty when the round was not finished.",
            de: "Anzahl der richtigen Antworten innerhalb von 1800 ms in Übungsrunde 1 (Antworten unter 200 ms eingeschlossen; ein durch eine Unterbrechung ungültiger Durchgang zählt nicht und wird nicht wiederholt). Leer, wenn die Runde nicht abgeschlossen wurde.",
            unit: "count"
        },
        practiceCorrect2: {
            en: "The same for practice round 2. Empty when there was no finished second round.",
            de: "Dasselbe für Übungsrunde 2. Leer ohne abgeschlossene zweite Runde.",
            unit: "count"
        },
        practicePassed: {
            en: "true when a practice round had at least 8 correct answers in time (practiceCorrect1 or practiceCorrect2 at least 8), else false.",
            de: "true, wenn eine Übungsrunde mindestens 8 richtige Antworten in der Zeit hatte (practiceCorrect1 oder practiceCorrect2 mindestens 8), sonst false."
        },
        orderSeed: {
            en: "The number the trial orders of the run were drawn from (both practice rounds and the three sections). Empty when not recorded.",
            de: "Die Zahl, aus der die Durchgangsreihenfolgen des Durchlaufs gezogen wurden (beide Übungsrunden und die drei Abschnitte). Leer, wenn nicht aufgezeichnet."
        }
    }
}

// --- evaluative_conditioning -------------------------------------------------------

const EC_LOG = {
    en: "One code per item in the order shown, separated by \"|\": the item, the answer, \"r\" when the item was shown again after an interruption, and after an answer \"@\" with the time from the item's onset in whole milliseconds. The answer is the rating with its sign (+1, 0, -2), \"t\" for no answer in time or \"x\" for an item voided by a second interruption.",
    de: "Ein Code je Element in der gezeigten Reihenfolge, durch \"|\" getrennt: das Element, die Antwort, \"r\", wenn das Element nach einer Unterbrechung erneut gezeigt wurde, und nach einer Antwort \"@\" mit der Zeit ab Erscheinen des Elements in ganzen Millisekunden. Die Antwort ist die Bewertung mit Vorzeichen (+1, 0, -2), \"t\" für keine Antwort in der Zeit oder \"x\" für ein Element, das durch eine zweite Unterbrechung ungültig wurde."
}
const EC_NAMES = {
    en: "R Ranu, T Tovi, L Lefa, M Meko, S Suna, V Vepi (in the Spanish set L Lepa and M Mebo, in the Polish set R Rilu and M Mebo, in the Turkish set M Mepo and S Suta, in the Japanese set M Mupe and S Semu; in the Arabic set R رالو (Ralu), T تيشا (Tisha), L لوغي (Lughi), M موكي (Muki), S سوتا (Suta) and V فيزو (Vizo), in the Persian set R رافو (Rafu), T تیسی (Tisi), L لادو (Ladu), M موکی (Muki), S سانو (Sanu) and V واپی (Vapi), in the Hebrew set R ריגי (Rigi), T טולו (Tolu), L לוגה (Luga), M מיבו (Mibo), S סוזה (Suza) and V ויטי (Viti), in the Hungarian set T Tovo, M Mebo and S Sigu)",
    de: "R Ranu, T Tovi, L Lefa, M Meko, S Suna, V Vepi (im spanischen Material L Lepa und M Mebo, im polnischen R Rilu und M Mebo, im türkischen M Mepo und S Suta, im japanischen M Mupe und S Semu; im arabischen R رالو (Ralu), T تيشا (Tisha), L لوغي (Lughi), M موكي (Muki), S سوتا (Suta) und V فيزو (Vizo), im persischen R رافو (Rafu), T تیسی (Tisi), L لادو (Ladu), M موکی (Muki), S سانو (Sanu) und V واپی (Vapi), im hebräischen R ריגי (Rigi), T טולו (Tolu), L לוגה (Luga), M מיבו (Mibo), S סוזה (Suza) und V ויטי (Viti), im ungarischen T Tovo, M Mebo und S Sigu)"
}
const EC_FOUR_NAMES = {
    en: "both names paired with pleasant and both paired with unpleasant words have a valid rating before and after the pairings",
    de: "beide mit angenehmen und beide mit unangenehmen Wörtern gepaarten Namen vor und nach den Paarungen gültig bewertet wurden"
}
const EC_RATING = {
    en: "Ratings run from -3 (very unpleasant) to +3 (very pleasant); a rating without an answer in time or voided by a second interruption is missing, never 0.",
    de: "Die Bewertungen reichen von -3 (sehr unangenehm) bis +3 (sehr angenehm); eine Bewertung ohne Antwort in der Zeit oder durch eine zweite Unterbrechung ungültig fehlt, sie ist nie 0."
}

function ecChange(group: { en: string; de: string }): ColumnDescription {
    return {
        en: `Mean change of the two names paired with ${group.en} words: rating after the pairings minus rating before, averaged over the two names, in scale points with two decimals. Positive: the names were liked more afterwards. ${EC_RATING.en} Empty unless both names have a valid rating before and after.`,
        de: `Mittlere Veränderung der beiden mit ${group.de} Wörtern gepaarten Namen: Bewertung nach den Paarungen minus Bewertung davor, gemittelt über die beiden Namen, in Skalenpunkten mit zwei Nachkommastellen. Positiv: Die Namen gefielen danach besser. ${EC_RATING.de} Leer, wenn nicht beide Namen vorher und nachher gültig bewertet wurden.`
    }
}

function ecGroupMean(group: { en: string; de: string }, when: { en: string; de: string }, rule: "four" | "neutral"): ColumnDescription {
    return {
        en: rule === "four"
            ? `Mean rating ${when.en} the pairings of the two names paired with ${group.en} words, two decimals. Empty unless ${EC_FOUR_NAMES.en}.`
            : `Mean rating ${when.en} the pairings of the two names paired with ${group.en} words, two decimals. Empty unless both of them have a valid rating before and after the pairings.`,
        de: rule === "four"
            ? `Mittlere Bewertung ${when.de} den Paarungen der beiden mit ${group.de} Wörtern gepaarten Namen, zwei Nachkommastellen. Leer, außer wenn ${EC_FOUR_NAMES.de}.`
            : `Mittlere Bewertung ${when.de} den Paarungen der beiden mit ${group.de} Wörtern gepaarten Namen, zwei Nachkommastellen. Leer, außer wenn beide vorher und nachher gültig bewertet wurden.`
    }
}

function ecWordMean(group: { en: string; de: string }, ids: string): ColumnDescription {
    return {
        en: `Mean rating of the four ${group.en} words (${ids}) in the word check after the second rating of the names, two decimals. Empty with fewer than 3 valid ratings of these words.`,
        de: `Mittlere Bewertung der vier ${group.de} Wörter (${ids}) in der Wortprüfung nach der zweiten Bewertung der Namen, zwei Nachkommastellen. Leer bei weniger als 3 gültigen Bewertungen dieser Wörter.`
    }
}

const EC_PLEASANT = { en: "pleasant", de: "angenehmen" }
const EC_UNPLEASANT = { en: "unpleasant", de: "unangenehmen" }
const EC_NEUTRAL = { en: "neutral", de: "neutralen" }
const EC_BEFORE = { en: "before", de: "vor" }
const EC_AFTER = { en: "after", de: "nach" }

const EVALUATIVE_CONDITIONING: TaskColumnDescriptions = {
    version: "1.0",
    source: {
        file: "evaluativeConditioningLogic.ts",
        functions: ["computeEcSummary", "scoreEcRatings", "ecPersonalValues", "ecChangeOf", "ecWordGroupMeans", "ecAttributionOutcome", "ecTimingQuality", "ecRatingCode", "ecQuestionCode", "rtSuffix", "encodeEcPairings", "formatEcKey", "ecKeyOf", "ecMeasuredPhaseMs", "ecPairingsShown", "round2", "decodeEcRatings", "buildEcRunPlan"],
        fingerprint: "fcecf613"
    },
    columns: {
        materialVersion: {
            en: "The names and words used, by material language: \"ec-word-de-v1\", \"ec-word-en-v1\", \"ec-word-fr-v1\", \"ec-word-es-v1\", \"ec-word-it-v1\", \"ec-word-pt-BR-v1\", \"ec-word-el-v1\", \"ec-word-pl-v1\", \"ec-word-tr-v1\", \"ec-word-zh-v1\", \"ec-word-ja-v1\", \"ec-word-ar-v1\", \"ec-word-fa-v1\", \"ec-word-he-v1\" or \"ec-word-hu-v1\" (\"ec-word-de-v1\" when not recorded).",
            de: "Die verwendeten Namen und Wörter nach Materialsprache: \"ec-word-de-v1\", \"ec-word-en-v1\", \"ec-word-fr-v1\", \"ec-word-es-v1\", \"ec-word-it-v1\", \"ec-word-pt-BR-v1\", \"ec-word-el-v1\", \"ec-word-pl-v1\", \"ec-word-tr-v1\", \"ec-word-zh-v1\", \"ec-word-ja-v1\", \"ec-word-ar-v1\", \"ec-word-fa-v1\", \"ec-word-he-v1\" oder \"ec-word-hu-v1\" (\"ec-word-de-v1\", wenn nicht aufgezeichnet)."
        },
        valenceOrder: {
            en: "The word group of the three name pairs of namePairs, in their order: one of \"PUN\", \"PNU\", \"UPN\", \"UNP\", \"NPU\", \"NUP\" (P pleasant, U unpleasant, N neutral). Empty without a valid assignment.",
            de: "Die Wortgruppe der drei Namenspaare aus namePairs, in ihrer Reihenfolge: eines von \"PUN\", \"PNU\", \"UPN\", \"UNP\", \"NPU\", \"NUP\" (P angenehm, U unangenehm, N neutral). Leer ohne gültige Zuordnung."
        },
        namePairs: {
            en: `The six names split into three pairs, by their initials (${EC_NAMES.en}), the pairs separated by \"-\": one of 15 values such as \"RT-LM-SV\"; the first pair holds R. With valenceOrder it gives the assignment: the first pair gets the first letter of valenceOrder, and so on. Empty without a valid assignment.`,
            de: `Die sechs Namen in drei Paaren, nach ihren Anfangsbuchstaben (${EC_NAMES.de}), die Paare durch \"-\" getrennt: einer von 15 Werten wie \"RT-LM-SV\"; das erste Paar enthält R. Zusammen mit valenceOrder ergibt sich die Zuordnung: Das erste Paar bekommt den ersten Buchstaben von valenceOrder und so weiter. Leer ohne gültige Zuordnung.`
        },
        ecKey: {
            en: "The assignment in readable form: each name of the run's material with its word group, in the order R, T, L, M, S, V, separated by commas, such as \"Ranu:P,Tovi:P,Lefa:U,Meko:U,Suna:N,Vepi:N\". Empty without a valid assignment.",
            de: "Die Zuordnung lesbar: jeder Name aus dem Material des Durchlaufs mit seiner Wortgruppe, in der Reihenfolge R, T, L, M, S, V, durch Kommas getrennt, etwa \"Ranu:P,Tovi:P,Lefa:U,Meko:U,Suna:N,Vepi:N\". Leer ohne gültige Zuordnung."
        },
        uiLanguage: {
            en: "The page language of the run, as a language code such as \"en\" or \"de\". Empty when not recorded.",
            de: "Die Seitensprache des Durchlaufs als Sprachcode, etwa \"en\" oder \"de\". Leer, wenn nicht aufgezeichnet."
        },
        orderSeed: {
            en: "The number every order of the run was drawn from (both rating orders of the names, the two blocks of pairings, the word check and the questions). Empty when not recorded.",
            de: "Die Zahl, aus der alle Reihenfolgen des Durchlaufs gezogen wurden (beide Reihenfolgen der Namensbewertungen, die beiden Paarungsblöcke, die Wortprüfung und die Fragen). Leer, wenn nicht aufgezeichnet."
        },
        complete: {
            en: "true when the pairing phase was complete (pairingComplete) and the run reached its end, the six attribution questions presented; else false.",
            de: "true, wenn die Paarungsphase vollständig war (pairingComplete) und der Durchlauf sein Ende erreichte, also die sechs Zuordnungsfragen gezeigt wurden; sonst false."
        },
        pairingComplete: {
            en: "true when both blocks of 24 pairings ran through without an interruption, else false.",
            de: "true, wenn beide Blöcke mit je 24 Paarungen ohne Unterbrechung durchliefen, sonst false."
        },
        pairingsShown: {
            en: "Number of pairings whose word appeared, over both blocks (0 to 48).",
            de: "Anzahl der Paarungen, deren Wort erschien, über beide Blöcke (0 bis 48).",
            unit: "count"
        },
        studyInterrupted: {
            en: "true when the pairing phase was broken off: during a block the page was hidden, the window lost the focus, or the window width, the zoom, the pinch zoom, the orientation or the stimulus box changed. The pairings are not shown again; the run ends. Else false.",
            de: "true, wenn die Paarungsphase abgebrochen wurde: Während eines Blocks war die Seite verborgen, das Fenster verlor den Fokus, oder Fensterbreite, Zoom, Pinch-Zoom, Ausrichtung oder die Reizfläche änderten sich. Die Paarungen werden nicht wiederholt; der Durchlauf endet. Sonst false."
        },
        interruptReason: {
            en: "Why the pairing phase was broken off: \"hidden\" (page hidden), \"blur\" (window lost the focus), \"width\", \"zoom\", \"pinch\" (pinch zoom), \"orientation\" or \"stage\" (the stimulus box changed). Empty when studyInterrupted is false.",
            de: "Warum die Paarungsphase abgebrochen wurde: \"hidden\" (Seite verborgen), \"blur\" (Fenster verlor den Fokus), \"width\" (Fensterbreite), \"zoom\", \"pinch\" (Pinch-Zoom), \"orientation\" (Ausrichtung) oder \"stage\" (die Reizfläche änderte sich). Leer, wenn studyInterrupted false ist."
        },
        skipped: {
            en: "true when the student chose to skip the task, else false. skippedAt tells where.",
            de: "true, wenn die Aufgabe übersprungen wurde, sonst false. skippedAt sagt, wo."
        },
        skippedAt: {
            en: "Where the task was skipped: \"start\" (the start screen), \"pairings\" (the screen before the pairings, after the first ratings) or \"pause\" (the pause between the two blocks). Empty when skipped is false.",
            de: "Wo die Aufgabe übersprungen wurde: \"start\" (Startbildschirm), \"pairings\" (der Bildschirm vor den Paarungen, nach den ersten Bewertungen) oder \"pause\" (die Pause zwischen den beiden Blöcken). Leer, wenn skipped false ist."
        },
        repeat: {
            en: "true when this run is a repeat: the first block of pairings of this task had already been started on this device in the same session run. A repeat keeps its values but stays out of the class figures.",
            de: "true, wenn dieser Durchlauf eine Wiederholung ist: Der erste Paarungsblock dieser Aufgabe war auf diesem Gerät im selben Sitzungsdurchlauf schon einmal gestartet worden. Eine Wiederholung behält ihre Werte, bleibt aber aus den Klassenwerten heraus."
        },
        qualityExclude: {
            en: "true when pairingComplete is false (the pairing phase was broken off, skipped or never reached) or repeat is true: the run stays out of the class figures. Timeouts, equal ratings or a reversed change never set it.",
            de: "true, wenn pairingComplete false ist (die Paarungsphase wurde abgebrochen, übersprungen oder nicht erreicht) oder repeat true ist: Der Durchlauf bleibt aus den Klassenwerten heraus. Zeitüberschreitungen, gleiche Bewertungen oder eine umgekehrte Veränderung setzen es nie."
        },
        ecContrast: {
            en: `The personal effect: posChange minus negChange, in scale points with two decimals (from -12 to +12). Positive: the names paired with pleasant words gained more (or lost less) than the names paired with unpleasant words. Empty unless ${EC_FOUR_NAMES.en}.`,
            de: `Der persönliche Effekt: posChange minus negChange, in Skalenpunkten mit zwei Nachkommastellen (von -12 bis +12). Positiv: Die mit angenehmen Wörtern gepaarten Namen gewannen mehr (oder verloren weniger) als die mit unangenehmen Wörtern gepaarten. Leer, außer wenn ${EC_FOUR_NAMES.de}.`
        },
        posChange: ecChange(EC_PLEASANT),
        negChange: ecChange(EC_UNPLEASANT),
        neuChange: ecChange(EC_NEUTRAL),
        posPre: ecGroupMean(EC_PLEASANT, EC_BEFORE, "four"),
        posPost: ecGroupMean(EC_PLEASANT, EC_AFTER, "four"),
        negPre: ecGroupMean(EC_UNPLEASANT, EC_BEFORE, "four"),
        negPost: ecGroupMean(EC_UNPLEASANT, EC_AFTER, "four"),
        neuPre: ecGroupMean(EC_NEUTRAL, EC_BEFORE, "neutral"),
        neuPost: ecGroupMean(EC_NEUTRAL, EC_AFTER, "neutral"),
        wordPosMean: ecWordMean(EC_PLEASANT, "P1 to P4"),
        wordNegMean: ecWordMean(EC_UNPLEASANT, "U1 to U4"),
        wordNeuMean: ecWordMean(EC_NEUTRAL, "N1 to N4"),
        attribCorrect: {
            en: "Of the six questions which words appeared mostly with a name: the number answered with the name's actual word group in this run. 0 when the questions were not reached.",
            de: "Von den sechs Fragen, welche Wörter überwiegend mit einem Namen erschienen: Anzahl der Antworten mit der tatsächlichen Wortgruppe des Namens in diesem Durchlauf. 0, wenn die Fragen nicht erreicht wurden.",
            unit: "count"
        },
        attribWrong: {
            en: "The number of these questions answered with another word group.",
            de: "Anzahl dieser Fragen, die mit einer anderen Wortgruppe beantwortet wurden.",
            unit: "count"
        },
        attribDontKnow: {
            en: "The number of these questions answered with \"don't know\".",
            de: "Anzahl dieser Fragen, die mit \"weiß ich nicht\" beantwortet wurden.",
            unit: "count"
        },
        attribMissing: {
            en: "The number of these questions without an answer in time (6 s) or voided by a second interruption.",
            de: "Anzahl dieser Fragen ohne Antwort in der Zeit (6 s) oder durch eine zweite Unterbrechung ungültig.",
            unit: "count"
        },
        timeoutsPre: {
            en: "Number of name ratings before the pairings without an answer within 6 s.",
            de: "Anzahl der Namensbewertungen vor den Paarungen ohne Antwort innerhalb von 6 s.",
            unit: "count"
        },
        timeoutsPost: {
            en: "Number of name ratings after the pairings without an answer within 6 s.",
            de: "Anzahl der Namensbewertungen nach den Paarungen ohne Antwort innerhalb von 6 s.",
            unit: "count"
        },
        timeoutsWord: {
            en: "Number of word ratings in the word check without an answer within 4 s.",
            de: "Anzahl der Wortbewertungen in der Wortprüfung ohne Antwort innerhalb von 4 s.",
            unit: "count"
        },
        timeoutsQuestion: {
            en: "Number of attribution questions without an answer within 6 s.",
            de: "Anzahl der Zuordnungsfragen ohne Antwort innerhalb von 6 s.",
            unit: "count"
        },
        interruptedRatings: {
            en: "Number of interruptions (page hidden or window lost the focus) while a name rating, a word rating or a question was on screen. The first interruption of an item shows it again with a fresh time limit, the second voids it; an item interrupted twice counts 2. The practice rating does not count.",
            de: "Anzahl der Unterbrechungen (Seite verborgen oder Fenster verlor den Fokus), während eine Namensbewertung, eine Wortbewertung oder eine Frage zu sehen war. Die erste Unterbrechung eines Elements zeigt es erneut mit frischer Zeitgrenze, die zweite macht es ungültig; ein zweimal unterbrochenes Element zählt 2. Die Übungsbewertung zählt nicht.",
            unit: "count"
        },
        practiceRating: {
            en: "The practice rating of the made-up name Daku (in the Chinese set Dako, in the Japanese set Dimo, in the Arabic set داكو (Daku), in the Persian set داکو (Daku), in the Hebrew set דאקו (Daku); -3 to +3, no time limit). Not used in any other value. Empty when it was not given.",
            de: "Die Übungsbewertung des erfundenen Namens Daku (im chinesischen Material Dako, im japanischen Material Dimo, im arabischen Material داكو (Daku), im persischen Material داکو (Daku), im hebräischen Material דאקו (Daku); -3 bis +3, ohne Zeitgrenze). Geht in keinen anderen Wert ein. Leer, wenn sie nicht abgegeben wurde."
        },
        preLog: {
            en: `The name ratings before the pairings. ${EC_LOG.en} The items are the names' initials: ${EC_NAMES.en}. Example: \"R+1@812\" is Ranu rated +1 after 812 ms, \"Tt\" is Tovi without an answer in time. Empty when no rating of this part was recorded.`,
            de: `Die Namensbewertungen vor den Paarungen. ${EC_LOG.de} Die Elemente sind die Anfangsbuchstaben der Namen: ${EC_NAMES.de}. Beispiel: \"R+1@812\" heißt Ranu mit +1 bewertet nach 812 ms, \"Tt\" Tovi ohne Antwort in der Zeit. Leer, wenn keine Bewertung dieses Teils aufgezeichnet wurde.`
        },
        postLog: {
            en: "The same for the name ratings after the pairings.",
            de: "Dasselbe für die Namensbewertungen nach den Paarungen."
        },
        wordLog: {
            en: `The word ratings of the word check, coded as preLog; the items are the word ids P1 to P4 (pleasant), U1 to U4 (unpleasant) and N1 to N4 (neutral). Example: \"P3-2r@1450\" is the third pleasant word rated -2 after it was shown again. Empty when the word check was not reached.`,
            de: `Die Wortbewertungen der Wortprüfung, kodiert wie preLog; die Elemente sind die Wortkennungen P1 bis P4 (angenehm), U1 bis U4 (unangenehm) und N1 bis N4 (neutral). Beispiel: \"P3-2r@1450\" heißt drittes angenehmes Wort mit -2 bewertet, nachdem es erneut gezeigt wurde. Leer, wenn die Wortprüfung nicht erreicht wurde.`
        },
        questionLog: {
            en: "The attribution questions, coded as preLog with the names' initials, but the answer is \"P\" (pleasant words), \"U\" (unpleasant words), \"N\" (neutral words) or \"D\" (don't know), or \"t\" or \"x\" as above. Example: \"RP@2310\". Empty when the questions were not reached.",
            de: "Die Zuordnungsfragen, kodiert wie preLog mit den Anfangsbuchstaben der Namen, die Antwort ist aber \"P\" (angenehme Wörter), \"U\" (unangenehme Wörter), \"N\" (neutrale Wörter) oder \"D\" (weiß ich nicht), oder \"t\" bzw. \"x\" wie oben. Beispiel: \"RP@2310\". Leer, wenn die Fragen nicht erreicht wurden."
        },
        pairingOrder: {
            en: "The planned order of the 48 pairings, rebuilt from orderSeed and the assignment: each pairing as the name's initial and the word id (three characters, such as \"RP2\"), the two blocks of 24 separated by \"|\". It is the plan; pairingsShown tells how many of them appeared. Empty without a valid seed and assignment.",
            de: "Die geplante Reihenfolge der 48 Paarungen, aus orderSeed und der Zuordnung nachgebildet: jede Paarung als Anfangsbuchstabe des Namens und Wortkennung (drei Zeichen, etwa \"RP2\"), die beiden Blöcke zu 24 durch \"|\" getrennt. Es ist der Plan; pairingsShown sagt, wie viele davon erschienen. Leer ohne gültigen Startwert und gültige Zuordnung."
        },
        pairingMaxDevMs: {
            en: "The largest distance of a measured pairing phase from its plan (fixation 400 ms, name alone 400 ms, name with word 1200 ms, blank 400 ms), from the frame timestamps, whole milliseconds, over the blocks that began. Reported only, never an exclusion. Empty without a measured phase.",
            de: "Der größte Abstand einer gemessenen Paarungsphase von ihrer Sollzeit (Fixation 400 ms, Name allein 400 ms, Name mit Wort 1200 ms, Leere 400 ms), aus den Zeitstempeln der Bildwechsel, in ganzen Millisekunden, über die begonnenen Blöcke. Nur berichtet, nie ein Ausschluss. Leer ohne gemessene Phase.",
            unit: "ms"
        },
        pairingOffCount: {
            en: "Number of measured pairing phases more than 50 ms off their plan, over the blocks that began. Reported only, never an exclusion.",
            de: "Anzahl der gemessenen Paarungsphasen mehr als 50 ms neben ihrer Sollzeit, über die begonnenen Blöcke. Nur berichtet, nie ein Ausschluss.",
            unit: "count"
        },
        viewport: {
            en: "The window's inner width and height in CSS pixels at the start of the first block, and the device pixel ratio (up to two decimals), such as \"1366x768@1\". Empty when the pairings never started.",
            de: "Innere Breite und Höhe des Fensters in CSS-Pixeln zu Beginn des ersten Blocks und das Pixelverhältnis des Geräts (bis zu zwei Nachkommastellen), etwa \"1366x768@1\". Leer, wenn die Paarungen nie begannen."
        },
        pauseSeconds: {
            en: "The length of the self-ended pause between the two blocks, until Continue or a skip there, in seconds with one decimal. Empty when the pause did not end that way.",
            de: "Die Dauer der selbst beendeten Pause zwischen den beiden Blöcken, bis Weiter oder einem Überspringen dort, in Sekunden mit einer Nachkommastelle. Leer, wenn die Pause nicht so endete."
        },
        suspectCount: {
            en: "Always 0: this task does not check for too fast responses.",
            de: "Immer 0: Diese Aufgabe prüft nicht auf zu schnelle Antworten.",
            unit: "count"
        },
        timeoutRate: {
            en: "Always 0: this task counts ratings without an answer in time in the timeouts columns instead.",
            de: "Immer 0: Diese Aufgabe zählt Bewertungen ohne rechtzeitige Antwort stattdessen in den timeouts-Spalten."
        }
    }
}

// --- mere_exposure -----------------------------------------------------------------

const ME_VALID_ONLY = { en: "Empty unless valid is true.", de: "Leer, außer wenn valid true ist." }

function meLevelMean(times: { en: string; de: string }): ColumnDescription {
    return {
        en: `Mean liking rating (1 to 7) of the four shapes ${times.en} before the rating, three decimals. ${ME_VALID_ONLY.en}`,
        de: `Mittlere Gefallensbewertung (1 bis 7) der vier Formen, die vor der Bewertung ${times.de} gezeigt wurden, drei Nachkommastellen. ${ME_VALID_ONLY.de}`
    }
}

const MERE_EXPOSURE: TaskColumnDescriptions = {
    version: "1.0",
    source: {
        file: "mereExposureLogic.ts",
        functions: ["computeMereExposureSummary", "round", "packOrder", "formatMeRatings", "isGeometryReason", "isMeRatingValue", "isShapeTimingFault"],
        shared: [{ file: "mereExposureMaterials.ts", functions: ["ME_ROTATION_TABLE", "meLevelOf"] }],
        fingerprint: "176b7001"
    },
    columns: {
        rotation: {
            en: "Which group of four shapes was shown how often before the rating: \"R0\" (F01 to F04 never, F05 to F08 twice, F09 to F12 eight times), \"R1\" (F01 to F04 eight times, F05 to F08 never, F09 to F12 twice) or \"R2\" (F01 to F04 twice, F05 to F08 eight times, F09 to F12 never). Empty when not recorded.",
            de: "Welche Vierergruppe von Formen vor der Bewertung wie oft gezeigt wurde: \"R0\" (F01 bis F04 nie, F05 bis F08 zweimal, F09 bis F12 achtmal), \"R1\" (F01 bis F04 achtmal, F05 bis F08 nie, F09 bis F12 zweimal) oder \"R2\" (F01 bis F04 zweimal, F05 bis F08 achtmal, F09 bis F12 nie). Leer, wenn nicht aufgezeichnet."
        },
        valid: {
            en: "true when the run gives the comparison: the rotation is known, the run is no repeat, the viewing phase was not disturbed (exposureDisturbed false) and all 12 shapes were rated (ratingsComplete true); else false. Equal ratings for every shape are valid.",
            de: "true, wenn der Durchlauf den Vergleich liefert: Die Rotation ist bekannt, der Durchlauf ist keine Wiederholung, die Betrachtungsphase war ungestört (exposureDisturbed false) und alle 12 Formen wurden bewertet (ratingsComplete true); sonst false. Gleiche Bewertungen für alle Formen sind gültig."
        },
        m0: meLevelMean({ en: "never shown", de: "nie" }),
        m2: meLevelMean({ en: "shown twice", de: "zweimal" }),
        m8: meLevelMean({ en: "shown eight times", de: "achtmal" }),
        delta: {
            en: `The personal effect: m8 minus m0, in scale points with three decimals (a multiple of 0.25 from -6 to +6). Positive: the shapes seen eight times were liked more than the new ones. ${ME_VALID_ONLY.en}`,
            de: `Der persönliche Effekt: m8 minus m0, in Skalenpunkten mit drei Nachkommastellen (ein Vielfaches von 0,25 zwischen -6 und +6). Positiv: Die achtmal gesehenen Formen gefielen besser als die neuen. ${ME_VALID_ONLY.de}`
        },
        delta2: {
            en: `m2 minus m0, in scale points with three decimals. Positive: the shapes seen twice were liked more than the new ones. ${ME_VALID_ONLY.en}`,
            de: `m2 minus m0, in Skalenpunkten mit drei Nachkommastellen. Positiv: Die zweimal gesehenen Formen gefielen besser als die neuen. ${ME_VALID_ONLY.de}`
        },
        exposureDisturbed: {
            en: "true when the viewing phase did not run as planned: a disturbance was logged (see disturbanceCount), a shape was shown more than 100 ms off its 1000 ms or cut off by a disturbance, not all 40 presentations appeared, or the shapes shown do not match the planned order and frequencies; else false.",
            de: "true, wenn die Betrachtungsphase nicht wie geplant lief: Eine Störung wurde protokolliert (siehe disturbanceCount), eine Form wurde mehr als 100 ms neben ihren 1000 ms gezeigt oder durch eine Störung abgebrochen, nicht alle 40 Darbietungen erschienen, oder die gezeigten Formen passen nicht zur geplanten Reihenfolge und Häufigkeit; sonst false."
        },
        ratingsComplete: {
            en: "true when all 12 shapes got a rating from 1 to 7 (none skipped or not reached), else false.",
            de: "true, wenn alle 12 Formen eine Bewertung von 1 bis 7 bekamen (keine übersprungen oder nicht erreicht), sonst false."
        },
        repeat: {
            en: "true when this run is a repeat: the first shape of the viewing phase of this task had already been shown on this device in the same session run. A repeat keeps its values but stays out of the class figures.",
            de: "true, wenn dieser Durchlauf eine Wiederholung ist: Die erste Form der Betrachtungsphase dieser Aufgabe war auf diesem Gerät im selben Sitzungsdurchlauf schon einmal gezeigt worden. Eine Wiederholung behält ihre Werte, bleibt aber aus den Klassenwerten heraus."
        },
        qualityExclude: {
            en: "true exactly when repeat is true: the run stays out of the class figures. A disturbed or incomplete run is not excluded here; it is counted without values (valid false).",
            de: "true genau dann, wenn repeat true ist: Der Durchlauf bleibt aus den Klassenwerten heraus. Ein gestörter oder unvollständiger Durchlauf wird hier nicht ausgeschlossen; er wird ohne Werte gezählt (valid false)."
        },
        exposurePresented: {
            en: "Number of the 40 planned presentations whose shape appeared, shapes cut off by a disturbance included.",
            de: "Anzahl der 40 geplanten Darbietungen, deren Form erschien, durch eine Störung abgebrochene Formen eingeschlossen.",
            unit: "count"
        },
        disturbanceCount: {
            en: "Number of disturbances of the viewing phase. Each stopped the shapes until Continue, after which the next planned presentation followed (nothing is shown twice). Causes: the page was hidden, the window lost the focus, the window width, the zoom, the pinch zoom, the orientation or the size or place of the field changed, or a shape was shown more than 100 ms off its 1000 ms.",
            de: "Anzahl der Störungen der Betrachtungsphase. Jede hielt die Formen bis Weiter an, danach folgte die nächste geplante Darbietung (nichts wird zweimal gezeigt). Ursachen: Die Seite war verborgen, das Fenster verlor den Fokus, Fensterbreite, Zoom, Pinch-Zoom, Ausrichtung oder Größe oder Lage des Feldes änderten sich, oder eine Form wurde mehr als 100 ms neben ihren 1000 ms gezeigt.",
            unit: "count"
        },
        hiddenCount: {
            en: "Number of these disturbances caused by a hidden page. A loss of the window focus followed within 1 s by a hidden page (one switch to another tab or app) counts here, not in blurCount.",
            de: "Anzahl dieser Störungen durch eine verborgene Seite. Ein Fokusverlust des Fensters, dem innerhalb von 1 s eine verborgene Seite folgt (ein Wechsel in einen anderen Tab oder eine andere App), zählt hier, nicht in blurCount.",
            unit: "count"
        },
        blurCount: {
            en: "Number of these disturbances caused by the window losing the focus.",
            de: "Anzahl dieser Störungen durch einen Fokusverlust des Fensters.",
            unit: "count"
        },
        geometryCount: {
            en: "Number of these disturbances caused by a change of the window width, the zoom, the pinch zoom, the orientation or the size or place of the field.",
            de: "Anzahl dieser Störungen durch eine Änderung von Fensterbreite, Zoom, Pinch-Zoom, Ausrichtung oder Größe oder Lage des Feldes.",
            unit: "count"
        },
        timingFaults: {
            en: "Number of shapes whose measured time on screen was more than 100 ms off the planned 1000 ms.",
            de: "Anzahl der Formen, deren gemessene Zeit auf dem Bildschirm mehr als 100 ms von den geplanten 1000 ms abwich.",
            unit: "count"
        },
        shapeMsMedian: {
            en: "Median of the measured times on screen of the shapes (from the frame that showed a shape to the frame that removed it), one decimal, over the shapes shown to their end; shapes cut off by a disturbance have no measurement. Empty without a measurement.",
            de: "Median der gemessenen Zeiten der Formen auf dem Bildschirm (vom Bild, das eine Form zeigte, bis zu dem, das sie entfernte), eine Nachkommastelle, über die bis zu ihrem Ende gezeigten Formen; durch eine Störung abgebrochene Formen haben keine Messung. Leer ohne Messung.",
            unit: "ms"
        },
        shapeMsMin: {
            en: "The shortest of these measured times, one decimal. Empty without a measurement.",
            de: "Die kürzeste dieser gemessenen Zeiten, eine Nachkommastelle. Leer ohne Messung.",
            unit: "ms"
        },
        shapeMsMax: {
            en: "The longest of these measured times, one decimal. Empty without a measurement.",
            de: "Die längste dieser gemessenen Zeiten, eine Nachkommastelle. Leer ohne Messung.",
            unit: "ms"
        },
        ratingsGiven: {
            en: "Number of shapes rated from 1 to 7 (of 12).",
            de: "Anzahl der mit 1 bis 7 bewerteten Formen (von 12).",
            unit: "count"
        },
        ratingsSkipped: {
            en: "Number of shapes skipped with \"Skip this shape\".",
            de: "Anzahl der Formen, die mit \"Diese Form auslassen\" übersprungen wurden.",
            unit: "count"
        },
        ratingInterruptions: {
            en: "Number of times the page was left (hidden or the window lost the focus) from the page that explains the scale to the end of the ratings, once per leaving. Logged only, never an exclusion.",
            de: "Anzahl der Male, die die Seite verlassen wurde (verborgen oder Fokusverlust des Fensters), von der Seite mit der Erklärung der Skala bis zum Ende der Bewertungen, einmal je Verlassen. Nur protokolliert, nie ein Ausschluss.",
            unit: "count"
        },
        ratingRtMedian: {
            en: "Median time from the appearance of a rating page to Save, over the rated shapes, whole milliseconds. Empty without a rating.",
            de: "Median der Zeit vom Erscheinen einer Bewertungsseite bis zum Speichern, über die bewerteten Formen, in ganzen Millisekunden. Leer ohne Bewertung.",
            unit: "ms"
        },
        keyRatings: {
            en: "Number of saved ratings whose value was chosen with the keyboard.",
            de: "Anzahl der gespeicherten Bewertungen, deren Wert mit der Tastatur gewählt wurde.",
            unit: "count"
        },
        constantRater: {
            en: "true when all 12 shapes were rated and every rating is the same, else false. Valid data, never an exclusion.",
            de: "true, wenn alle 12 Formen bewertet wurden und alle Bewertungen gleich sind, sonst false. Gültige Daten, nie ein Ausschluss."
        },
        uiLanguage: {
            en: "The page language of the run, as a language code such as \"en\" or \"de\". Empty when not recorded.",
            de: "Die Seitensprache des Durchlaufs als Sprachcode, etwa \"en\" oder \"de\". Leer, wenn nicht aufgezeichnet."
        },
        materialVersion: {
            en: "The version of the shapes, \"shapes-12 v1\" in this version.",
            de: "Die Version der Formen, in dieser Version \"shapes-12 v1\"."
        },
        generatorVersion: {
            en: "The version of the generator of the orders, \"me-order-1\" in this version. Empty when not recorded.",
            de: "Die Version des Generators der Reihenfolgen, in dieser Version \"me-order-1\". Leer, wenn nicht aufgezeichnet."
        },
        seed: {
            en: "The number the viewing order and the rating order of the run were drawn from. Empty when not recorded.",
            de: "Die Zahl, aus der die Betrachtungsreihenfolge und die Bewertungsreihenfolge des Durchlaufs gezogen wurden. Leer, wenn nicht aufgezeichnet."
        },
        exposureOrder: {
            en: "The planned order of the 40 presentations as shape ids (F01 to F12), separated by \"|\". Empty when not recorded.",
            de: "Die geplante Reihenfolge der 40 Darbietungen als Formkennungen (F01 bis F12), durch \"|\" getrennt. Leer, wenn nicht aufgezeichnet."
        },
        exposureMs: {
            en: "For each of the 40 planned presentations in order, the measured time on screen in whole milliseconds, or \"-\" without a measurement (not shown, or cut off by a disturbance), separated by commas. Empty when not recorded.",
            de: "Für jede der 40 geplanten Darbietungen der Reihe nach die gemessene Zeit auf dem Bildschirm in ganzen Millisekunden oder \"-\" ohne Messung (nicht gezeigt oder durch eine Störung abgebrochen), durch Kommas getrennt. Leer, wenn nicht aufgezeichnet."
        },
        exposureCodes: {
            en: "One character for each of the 40 planned presentations in order, without separator: \"v\" shown as planned, \"t\" shown but more than 100 ms off its 1000 ms, \"x\" on screen when a disturbance cut it off, \".\" not shown. Empty when not recorded.",
            de: "Ein Zeichen für jede der 40 geplanten Darbietungen der Reihe nach, ohne Trennzeichen: \"v\" wie geplant gezeigt, \"t\" gezeigt, aber mehr als 100 ms neben ihren 1000 ms, \"x\" auf dem Bildschirm, als eine Störung sie abbrach, \".\" nicht gezeigt. Leer, wenn nicht aufgezeichnet."
        },
        ratingOrder: {
            en: "The planned order of the 12 rating pages as shape ids, separated by \"|\". Empty when not recorded.",
            de: "Die geplante Reihenfolge der 12 Bewertungsseiten als Formkennungen, durch \"|\" getrennt. Leer, wenn nicht aufgezeichnet."
        },
        ratings: {
            en: "Every shape in id order (F01 to F12) as \"id:level:rating:time\", separated by \"|\": level is the planned number of presentations before the rating (0, 2 or 8), rating 1 to 7, \"-\" skipped or \".\" not reached, time from the appearance of the rating page to Save or Skip in whole milliseconds, \"-\" without. Example: \"F01:8:6:2345\". Empty when no rating and no end of the run was recorded.",
            de: "Jede Form in der Reihenfolge ihrer Kennung (F01 bis F12) als \"Kennung:Stufe:Bewertung:Zeit\", durch \"|\" getrennt: Die Stufe ist die geplante Zahl der Darbietungen vor der Bewertung (0, 2 oder 8), die Bewertung 1 bis 7, \"-\" übersprungen oder \".\" nicht erreicht, die Zeit vom Erscheinen der Bewertungsseite bis zum Speichern oder Überspringen in ganzen Millisekunden, \"-\" ohne. Beispiel: \"F01:8:6:2345\". Leer, wenn weder eine Bewertung noch das Ende des Durchlaufs aufgezeichnet wurde."
        },
        disturbances: {
            en: "The disturbances of the viewing phase in order, at most the first 40, separated by commas, each as a reason code and a position: h page hidden, b window lost the focus, w window width, z zoom, p pinch zoom, o orientation, s size or place of the field, t a shape more than 100 ms off its 1000 ms. The position is the presentation on screen (for t the shape off its time), otherwise the next planned one. Example: \"h12,b30\". Empty without a disturbance.",
            de: "Die Störungen der Betrachtungsphase der Reihe nach, höchstens die ersten 40, durch Kommas getrennt, jede als Kennbuchstabe des Grundes und Position: h Seite verborgen, b Fenster verlor den Fokus, w Fensterbreite, z Zoom, p Pinch-Zoom, o Ausrichtung, s Größe oder Lage des Feldes, t eine Form mehr als 100 ms neben ihren 1000 ms. Die Position ist die Darbietung auf dem Bildschirm (bei t die Form mit falscher Dauer), sonst die nächste geplante. Beispiel: \"h12,b30\". Leer ohne Störung."
        },
        suspectCount: {
            en: "Always 0: this task does not check for too fast responses.",
            de: "Immer 0: Diese Aufgabe prüft nicht auf zu schnelle Antworten.",
            unit: "count"
        },
        timeoutRate: {
            en: "Always 0: the ratings have no time limit.",
            de: "Immer 0: Die Bewertungen haben keine Zeitgrenze."
        }
    }
}

// --- iat_flowers_insects -------------------------------------------------------------

const IAT_KEPT = {
    en: "Remaining trials: technically valid trials of the combined sections with a time to the correct answer of at most 10000 ms (whole ms; the time includes the correction after a wrong press).",
    de: "Verbleibende Durchgänge: technisch gültige Durchgänge der kombinierten Abschnitte mit einer Zeit bis zur richtigen Antwort von höchstens 10000 ms (ganze ms; die Zeit schließt die Korrektur nach einem falschen Druck ein)."
}
const IAT_ROLE_TEXT = {
    A1: {
        en: "the short combined section (20 trials) of combination A, where flowers and pleasant share a side: section 3 with startOrder AB, section 6 with BA",
        de: "der kurze kombinierte Abschnitt (20 Durchgänge) der Kombination A, in der Blumen und angenehm auf derselben Seite stehen: Abschnitt 3 bei startOrder AB, Abschnitt 6 bei BA"
    },
    A2: {
        en: "the long combined section (40 trials) of combination A: section 4 with startOrder AB, section 7 with BA",
        de: "der lange kombinierte Abschnitt (40 Durchgänge) der Kombination A: Abschnitt 4 bei startOrder AB, Abschnitt 7 bei BA"
    },
    B1: {
        en: "the short combined section (20 trials) of combination B, where flowers and unpleasant share a side: section 6 with startOrder AB, section 3 with BA",
        de: "der kurze kombinierte Abschnitt (20 Durchgänge) der Kombination B, in der Blumen und unangenehm auf derselben Seite stehen: Abschnitt 6 bei startOrder AB, Abschnitt 3 bei BA"
    },
    B2: {
        en: "the long combined section (40 trials) of combination B: section 7 with startOrder AB, section 4 with BA",
        de: "der lange kombinierte Abschnitt (40 Durchgänge) der Kombination B: Abschnitt 7 bei startOrder AB, Abschnitt 4 bei BA"
    }
} as const
const IAT_COMPLETE_FIRST = {
    en: "Checked only when the run is complete (exStopped false).",
    de: "Nur geprüft, wenn der Durchlauf vollständig ist (exStopped false)."
}
const IAT_MINIMUM = {
    en: "fewer remaining trials than its minimum (16 of 20 in a short, 32 of 40 in a long combined section)",
    de: "weniger verbleibende Durchgänge als sein Minimum (16 von 20 in einem kurzen, 32 von 40 in einem langen kombinierten Abschnitt)"
}

function iatRoleMean(role: "A1" | "A2" | "B1" | "B2"): ColumnDescription {
    return {
        en: `Mean time to the correct answer over the remaining trials of ${IAT_ROLE_TEXT[role].en}, one decimal. ${IAT_KEPT.en} Filled whether or not dScore is; empty without a remaining trial.`,
        de: `Mittlere Zeit bis zur richtigen Antwort über die verbleibenden Durchgänge im Abschnitt: ${IAT_ROLE_TEXT[role].de}, eine Nachkommastelle. ${IAT_KEPT.de} Gefüllt, auch wenn dScore leer ist; leer ohne verbleibenden Durchgang.`,
        unit: "ms"
    }
}

function iatKept(role: "A1" | "A2" | "B1" | "B2", of: number): ColumnDescription {
    return {
        en: `Number of remaining trials (of ${of}) in ${IAT_ROLE_TEXT[role].en}. ${IAT_KEPT.en}`,
        de: `Anzahl der verbleibenden Durchgänge (von ${of}) im Abschnitt: ${IAT_ROLE_TEXT[role].de}. ${IAT_KEPT.de}`,
        unit: "count"
    }
}

const IAT_FLOWERS_INSECTS: TaskColumnDescriptions = {
    version: "1.0",
    source: {
        file: "iatLogic.ts",
        functions: ["computeIatSummary", "scoreIat", "computeIatD", "sampleSd", "meanOf", "scoredTime", "minimumFor", "percentOrNull", "buildIatTrial", "pressIatWord", "buildSectionLayouts"],
        fingerprint: "7c26fa73"
    },
    columns: {
        dScore: {
            en: "The D score: 0.5 × (dShort + dLong), from the unrounded values, three decimals. Positive: faster when flowers and pleasant shared a side (combination A) than when flowers and unpleasant did (combination B). Empty when one of the ex columns is true.",
            de: "Der D-Wert: 0,5 × (dShort + dLong), aus den ungerundeten Werten, drei Nachkommastellen. Positiv: schneller, wenn Blumen und angenehm auf einer Seite standen (Kombination A), als wenn Blumen und unangenehm auf einer Seite standen (Kombination B). Leer, wenn eine der ex-Spalten true ist."
        },
        dShort: {
            en: "The D of the short combined sections: (mB1 minus mA1) divided by sd1, from the unrounded values, three decimals. Empty whenever dScore is empty.",
            de: "Der D-Wert der kurzen kombinierten Abschnitte: (mB1 minus mA1) geteilt durch sd1, aus den ungerundeten Werten, drei Nachkommastellen. Leer, wann immer dScore leer ist."
        },
        dLong: {
            en: "The D of the long combined sections: (mB2 minus mA2) divided by sd2, from the unrounded values, three decimals. Empty whenever dScore is empty.",
            de: "Der D-Wert der langen kombinierten Abschnitte: (mB2 minus mA2) geteilt durch sd2, aus den ungerundeten Werten, drei Nachkommastellen. Leer, wann immer dScore leer ist."
        },
        dAFirst: {
            en: "dScore when startOrder is \"AB\" (combination A came first), else empty.",
            de: "dScore, wenn startOrder \"AB\" ist (Kombination A kam zuerst), sonst leer."
        },
        dBFirst: {
            en: "dScore when startOrder is \"BA\" (combination B came first), else empty.",
            de: "dScore, wenn startOrder \"BA\" ist (Kombination B kam zuerst), sonst leer."
        },
        meanA: {
            en: `Mean time to the correct answer over the remaining trials of both combination A sections together (pooled, not the mean of mA1 and mA2), one decimal. ${IAT_KEPT.en} Filled whether or not dScore is; empty without a remaining trial.`,
            de: `Mittlere Zeit bis zur richtigen Antwort über die verbleibenden Durchgänge beider Abschnitte der Kombination A zusammen (gepoolt, nicht der Mittelwert von mA1 und mA2), eine Nachkommastelle. ${IAT_KEPT.de} Gefüllt, auch wenn dScore leer ist; leer ohne verbleibenden Durchgang.`,
            unit: "ms"
        },
        meanB: {
            en: "The same for the two combination B sections.",
            de: "Dasselbe für die beiden Abschnitte der Kombination B.",
            unit: "ms"
        },
        mA1: iatRoleMean("A1"),
        mA2: iatRoleMean("A2"),
        mB1: iatRoleMean("B1"),
        mB2: iatRoleMean("B2"),
        sd1: {
            en: "Sample standard deviation (n minus 1) of the remaining times of the two short combined sections pooled (A1 and B1), one decimal. Filled whether or not dScore is; empty with fewer than two such times.",
            de: "Stichprobenstandardabweichung (n minus 1) der verbleibenden Zeiten der beiden kurzen kombinierten Abschnitte zusammen (A1 und B1), eine Nachkommastelle. Gefüllt, auch wenn dScore leer ist; leer bei weniger als zwei solchen Zeiten.",
            unit: "ms"
        },
        sd2: {
            en: "The same for the two long combined sections (A2 and B2).",
            de: "Dasselbe für die beiden langen kombinierten Abschnitte (A2 und B2).",
            unit: "ms"
        },
        errPctA: {
            en: "Share of the technically valid trials of both combination A sections whose first press was on the wrong side, in percent with one decimal; trials over 10000 ms included. Never an exclusion. Empty without such trials.",
            de: "Anteil der technisch gültigen Durchgänge beider Abschnitte der Kombination A, deren erster Druck auf der falschen Seite lag, in Prozent mit einer Nachkommastelle; Durchgänge über 10000 ms eingeschlossen. Nie ein Ausschluss. Leer ohne solche Durchgänge.",
            unit: "percent"
        },
        errPctB: {
            en: "The same for the combination B sections.",
            de: "Dasselbe für die Abschnitte der Kombination B.",
            unit: "percent"
        },
        errorsA: {
            en: "Number of technically valid trials of both combination A sections whose first press was on the wrong side (the numerator of errPctA).",
            de: "Anzahl der technisch gültigen Durchgänge beider Abschnitte der Kombination A, deren erster Druck auf der falschen Seite lag (der Zähler von errPctA).",
            unit: "count"
        },
        errorsB: {
            en: "The same for the combination B sections.",
            de: "Dasselbe für die Abschnitte der Kombination B.",
            unit: "count"
        },
        keptA1: iatKept("A1", 20),
        keptA2: iatKept("A2", 40),
        keptB1: iatKept("B1", 20),
        keptB2: iatKept("B2", 40),
        fastCount: {
            en: "Number of the remaining trials of the four combined sections with a time to the correct answer under 300 ms.",
            de: "Anzahl der verbleibenden Durchgänge der vier kombinierten Abschnitte mit einer Zeit bis zur richtigen Antwort unter 300 ms.",
            unit: "count"
        },
        fastPct: {
            en: "fastCount as a share of the remaining trials of the four combined sections, in percent with one decimal (exFast compares the unrounded share with 10). Empty without remaining trials.",
            de: "fastCount als Anteil an den verbleibenden Durchgängen der vier kombinierten Abschnitte, in Prozent mit einer Nachkommastelle (exFast vergleicht den ungerundeten Anteil mit 10). Leer ohne verbleibende Durchgänge.",
            unit: "percent"
        },
        over10sCount: {
            en: "Number of technically valid trials of the four combined sections with a time to the correct answer over 10000 ms (exactly 10000 stays in).",
            de: "Anzahl der technisch gültigen Durchgänge der vier kombinierten Abschnitte mit einer Zeit bis zur richtigen Antwort über 10000 ms (genau 10000 bleibt drin).",
            unit: "count"
        },
        technicalCount: {
            en: "Number of technically invalid trials of the four combined sections (the causes are counted in the invalid columns, over the whole run).",
            de: "Anzahl der technisch ungültigen Durchgänge der vier kombinierten Abschnitte (die Ursachen zählen die invalid-Spalten, über den ganzen Durchlauf).",
            unit: "count"
        },
        invalidHidden: {
            en: "Number of trials of the whole run (all seven sections) made invalid because the page was hidden or covered (a phone turned upright) while the word was on screen; the word was not repeated and the run paused.",
            de: "Anzahl der Durchgänge des ganzen Durchlaufs (alle sieben Abschnitte), die ungültig wurden, weil die Seite verborgen oder verdeckt war (ein ins Hochformat gedrehtes Handy), während das Wort zu sehen war; das Wort wurde nicht wiederholt, und die Aufgabe pausierte.",
            unit: "count"
        },
        invalidBlur: {
            en: "The same for the window losing the focus while the word was on screen.",
            de: "Dasselbe für einen Fokusverlust des Fensters, während das Wort zu sehen war.",
            unit: "count"
        },
        invalidEndDialog: {
            en: "Number of trials of the whole run made invalid because \"End run\" was opened while the word was on screen.",
            de: "Anzahl der Durchgänge des ganzen Durchlaufs, die ungültig wurden, weil \"Durchgang beenden\" geöffnet wurde, während das Wort zu sehen war.",
            unit: "count"
        },
        invalidSwitch: {
            en: "Number of trials of the whole run made invalid because keys and side buttons were both used for one word; such a trial still ran to its correct answer.",
            de: "Anzahl der Durchgänge des ganzen Durchlaufs, die ungültig wurden, weil für ein Wort Tasten und Seitenknöpfe gemischt wurden; ein solcher Durchgang lief trotzdem bis zur richtigen Antwort.",
            unit: "count"
        },
        wrongPresses: {
            en: "Number of presses on the wrong side over the whole run (all seven sections, technically invalid trials included); every wrong press of a word counts.",
            de: "Anzahl der Drücke auf der falschen Seite über den ganzen Durchlauf (alle sieben Abschnitte, technisch ungültige Durchgänge eingeschlossen); jeder falsche Druck bei einem Wort zählt.",
            unit: "count"
        },
        reminderCount: {
            en: "Number of trials of the whole run on which the reminder line appeared because the correct side had not been chosen within 10 s (there is no deadline).",
            de: "Anzahl der Durchgänge des ganzen Durchlaufs, bei denen die Erinnerungszeile erschien, weil nach 10 s noch nicht die richtige Seite gewählt war (es gibt keine Zeitgrenze).",
            unit: "count"
        },
        completedTrials: {
            en: "Number of word presentations recorded, technically invalid ones included (190 in a complete run).",
            de: "Anzahl der aufgezeichneten Wortdarbietungen, technisch ungültige eingeschlossen (190 in einem vollständigen Durchlauf).",
            unit: "count"
        },
        complete: {
            en: "true when all 190 planned words were recorded and the end of the run was recorded, else false.",
            de: "true, wenn alle 190 geplanten Wörter und das Ende des Durchlaufs aufgezeichnet wurden, sonst false."
        },
        stoppedSection: {
            en: "The section (1 to 7) in which the run was ended with the confirmed \"End run\" before the last word. Empty otherwise.",
            de: "Der Abschnitt (1 bis 7), in dem der Durchlauf vor dem letzten Wort mit dem bestätigten \"Durchgang beenden\" beendet wurde. Sonst leer."
        },
        repeat: {
            en: "true when this run is a repeat: section 1 of this task had already been started on this device in the same session run. A repeat keeps its values but stays out of the class figures.",
            de: "true, wenn dieser Durchlauf eine Wiederholung ist: Abschnitt 1 dieser Aufgabe war auf diesem Gerät im selben Sitzungsdurchlauf schon einmal gestartet worden. Eine Wiederholung behält ihre Werte, bleibt aber aus den Klassenwerten heraus."
        },
        qualityExclude: {
            en: "true exactly when repeat is true: the run stays out of the class figures. A run without a D is not excluded here; the ex columns say why it has none.",
            de: "true genau dann, wenn repeat true ist: Der Durchlauf bleibt aus den Klassenwerten heraus. Ein Durchlauf ohne D-Wert wird hier nicht ausgeschlossen; die ex-Spalten sagen, warum er keinen hat."
        },
        exStopped: {
            en: "true when the run is not complete (complete false), for instance ended with \"End run\"; then none of the other ex columns is checked and all of them are false.",
            de: "true, wenn der Durchlauf nicht vollständig ist (complete false), etwa mit \"Durchgang beenden\" beendet; dann wird keine andere ex-Spalte geprüft, und alle sind false."
        },
        exTechnical: {
            en: `true when a combined section has ${IAT_MINIMUM.en} and contains technically invalid trials. ${IAT_COMPLETE_FIRST.en}`,
            de: `true, wenn ein kombinierter Abschnitt ${IAT_MINIMUM.de} hat und technisch ungültige Durchgänge enthält. ${IAT_COMPLETE_FIRST.de}`
        },
        exOver10s: {
            en: `true when a combined section has ${IAT_MINIMUM.en} and contains technically valid trials over 10000 ms. ${IAT_COMPLETE_FIRST.en}`,
            de: `true, wenn ein kombinierter Abschnitt ${IAT_MINIMUM.de} hat und technisch gültige Durchgänge über 10000 ms enthält. ${IAT_COMPLETE_FIRST.de}`
        },
        exFast: {
            en: `true when more than 10% of the remaining trials of the four combined sections had a time under 300 ms (exactly 10% is allowed). ${IAT_COMPLETE_FIRST.en}`,
            de: `true, wenn mehr als 10 % der verbleibenden Durchgänge der vier kombinierten Abschnitte eine Zeit unter 300 ms hatten (genau 10 % sind erlaubt). ${IAT_COMPLETE_FIRST.de}`
        },
        exTooFew: {
            en: `true when at least one combined section has ${IAT_MINIMUM.en}, whatever the cause. ${IAT_COMPLETE_FIRST.en}`,
            de: `true, wenn mindestens ein kombinierter Abschnitt ${IAT_MINIMUM.de} hat, gleich aus welchem Grund. ${IAT_COMPLETE_FIRST.de}`
        },
        exNoSpread: {
            en: `true when sd1 or sd2 is 0 (all pooled times of the short or of the long sections equal). ${IAT_COMPLETE_FIRST.en}`,
            de: `true, wenn sd1 oder sd2 gleich 0 ist (alle gepoolten Zeiten der kurzen oder der langen Abschnitte gleich). ${IAT_COMPLETE_FIRST.de}`
        },
        startOrder: {
            en: "Which combination came first: \"AB\" (combination A, flowers and pleasant on one side, in sections 3 and 4; combination B, flowers and unpleasant on one side, in sections 6 and 7) or \"BA\" (the other way round). Empty when not recorded.",
            de: "Welche Kombination zuerst kam: \"AB\" (Kombination A, Blumen und angenehm auf einer Seite, in den Abschnitten 3 und 4; Kombination B, Blumen und unangenehm auf einer Seite, in den Abschnitten 6 und 7) oder \"BA\" (umgekehrt). Leer, wenn nicht aufgezeichnet."
        },
        pleasantSide: {
            en: "The side of \"pleasant\" for the whole run: \"left\" (key F) or \"right\" (key J); unpleasant was on the other side. Only the sides of flowers and insects swap, from section 5 on. Empty when not recorded.",
            de: "Die Seite von \"angenehm\" für den ganzen Durchlauf: \"left\" (links, Taste F) oder \"right\" (rechts, Taste J); unangenehm stand auf der anderen Seite. Nur die Seiten von Blumen und Insekten wechseln, ab Abschnitt 5. Leer, wenn nicht aufgezeichnet."
        },
        inputMode: {
            en: "How the presses of the run were made: \"key\" (keys F and J only), \"rail\" (the side buttons only) or \"mixed\" (both, within one word or across words). Empty without any press.",
            de: "Wie im Durchlauf gedrückt wurde: \"key\" (nur die Tasten F und J), \"rail\" (nur die Seitenknöpfe) oder \"mixed\" (beides, innerhalb eines Worts oder über die Wörter hinweg). Leer ohne jeden Druck."
        },
        pauses: {
            en: "Number of pauses of the run: the page was hidden or covered, or the window lost the focus, while a word or the empty word area was on screen.",
            de: "Anzahl der Pausen des Durchlaufs: Die Seite war verborgen oder verdeckt, oder das Fenster verlor den Fokus, während ein Wort oder die leere Wortfläche zu sehen war.",
            unit: "count"
        },
        materialSet: {
            en: "The word set used, by material language: \"de-1\", \"en-1\", \"fr-1\", \"es-1\", \"it-1\", \"pt-BR-1\", \"el-1\", \"pl-1\", \"tr-1\", \"zh-1\", \"ja-1\", \"ar-1\", \"fa-1\", \"he-1\" or \"hu-1\" (\"de-1\" when not recorded).",
            de: "Das verwendete Wortmaterial nach Materialsprache: \"de-1\", \"en-1\", \"fr-1\", \"es-1\", \"it-1\", \"pt-BR-1\", \"el-1\", \"pl-1\", \"tr-1\", \"zh-1\", \"ja-1\", \"ar-1\", \"fa-1\", \"he-1\" oder \"hu-1\" (\"de-1\", wenn nicht aufgezeichnet)."
        },
        uiLanguage: {
            en: "The page language of the run, as a language code such as \"en\" or \"de\". Empty when not recorded.",
            de: "Die Seitensprache des Durchlaufs als Sprachcode, etwa \"en\" oder \"de\". Leer, wenn nicht aufgezeichnet."
        },
        orderSeed: {
            en: "The number the word orders of the seven sections were drawn from. Empty when not recorded.",
            de: "Die Zahl, aus der die Wortreihenfolgen der sieben Abschnitte gezogen wurden. Leer, wenn nicht aufgezeichnet."
        }
    }
}

export const GROUP_1_DESCRIPTIONS: Readonly<Record<string, TaskColumnDescriptions>> = {
    affect_misattribution: AFFECT_MISATTRIBUTION,
    affective_priming: AFFECTIVE_PRIMING,
    evaluative_conditioning: EVALUATIVE_CONDITIONING,
    mere_exposure: MERE_EXPOSURE,
    iat_flowers_insects: IAT_FLOWERS_INSECTS
}
