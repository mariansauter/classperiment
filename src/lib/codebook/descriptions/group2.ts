// Column descriptions of the codebook, group 2 of round v0.26. Same rules as
// columnDescriptions.ts: every description is written from the code that
// computes the value, `source` names that code, and tests/codebook.test.ts
// keeps version and fingerprint in step.

import type { ColumnDescription, TaskColumnDescriptions } from "../descriptionHelpers"

// --- emotional attentional blink -------------------------------------------------

// the order of every per-condition text of the task
const EAB_ORDER = {
    en: "four whole numbers separated by \"|\", in the order E3|E8|N3|N8 (negative-emotional second word at lag 3, negative-emotional at lag 8, neutral at lag 3, neutral at lag 8)",
    de: "vier ganze Zahlen, getrennt durch \"|\", in der Reihenfolge E3|E8|N3|N8 (negativ-emotionales zweites Wort bei Lag 3, negativ-emotional bei Lag 8, neutral bei Lag 3, neutral bei Lag 8)"
}
const EAB_NOT_CORRECT = {
    en: "\"Don't know\", a wrong option and no answer within 3 s all count as not correct.",
    de: "„Weiß ich nicht“, eine falsche Option und keine Antwort innerhalb von 3 s zählen als nicht richtig."
}

function eabByCell(en: string, de: string): ColumnDescription {
    return {
        en: `Per condition: ${en}; ${EAB_ORDER.en}. Main trials only; practice trials do not count.`,
        de: `Je Bedingung: ${de}; ${EAB_ORDER.de}. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht.`
    }
}

function eabT2GivenT1(conditionEn: string, conditionDe: string): ColumnDescription {
    return {
        en: `Second word (T2) given a correct first word (T1), ${conditionEn}: among the technically valid main trials of this condition in which T1 was answered correctly, the share in which T2 was answered correctly too, in percent, rounded to one decimal. ${EAB_NOT_CORRECT.en} Practice trials do not count. Empty when no such trial had a correct T1.`,
        de: `Zweites Wort (T2) bei richtigem erstem Wort (T1), ${conditionDe}: unter den technisch gültigen Hauptdurchgängen dieser Bedingung mit richtig beantwortetem T1 der Anteil, in dem auch T2 richtig beantwortet wurde, in Prozent, auf eine Nachkommastelle gerundet. ${EAB_NOT_CORRECT.de} Übungsdurchgänge zählen nicht. Leer, wenn kein solcher Durchgang ein richtiges T1 hatte.`,
        unit: "percent"
    }
}

function eabT1(conditionEn: string, conditionDe: string): ColumnDescription {
    return {
        en: `First word (T1) correct, ${conditionEn}: the share of the technically valid main trials of this condition in which T1 was answered correctly, in percent, rounded to one decimal. ${EAB_NOT_CORRECT.en} Practice trials do not count. Empty without a technically valid trial in this condition.`,
        de: `Erstes Wort (T1) richtig, ${conditionDe}: Anteil der technisch gültigen Hauptdurchgänge dieser Bedingung, in denen T1 richtig beantwortet wurde, in Prozent, auf eine Nachkommastelle gerundet. ${EAB_NOT_CORRECT.de} Übungsdurchgänge zählen nicht. Leer ohne technisch gültigen Durchgang in dieser Bedingung.`,
        unit: "percent"
    }
}

const EAB_SEGMENT_ORDER = {
    en: "one value per part, separated by \"|\", in the order practice|block 1|block 2, each from the last accepted frame measurement before that part; x for a part without one",
    de: "ein Wert je Teil, getrennt durch \"|\", in der Reihenfolge Übung|Block 1|Block 2, jeweils aus der letzten angenommenen Bildmessung vor diesem Teil; x für einen Teil ohne eine solche"
}

const EMOTIONAL_ATTENTIONAL_BLINK: TaskColumnDescriptions = {
    version: "1.0",
    source: {
        file: "emotionalAttentionalBlinkLogic.ts",
        functions: [
            "computeEmotionalAttentionalBlinkSummary",
            "scoreCells",
            "percentOf",
            "isEvaluable",
            "buildEabTrialRecord",
            "answerOf",
            "checkRsvpPresentation",
            "CELL_CODES",
            "TECHNICAL_CODES",
            "planCodeOf",
            "validityCodeOf",
            "framePlanFor",
            "plannedTimesFor",
            "framePlanCode",
            "refreshTooSlow",
            "irregularDisplay",
            "joinPipe",
            "finiteMedian"
        ],
        fingerprint: "d327d8a0"
    },
    columns: {
        t2gE3Pct: eabT2GivenT1("negative-emotional T2 at lag 3", "negativ-emotionales T2 bei Lag 3"),
        t2gE8Pct: eabT2GivenT1("negative-emotional T2 at lag 8", "negativ-emotionales T2 bei Lag 8"),
        t2gN3Pct: eabT2GivenT1("neutral T2 at lag 3", "neutrales T2 bei Lag 3"),
        t2gN8Pct: eabT2GivenT1("neutral T2 at lag 8", "neutrales T2 bei Lag 8"),
        t1E3Pct: eabT1("negative-emotional T2 at lag 3", "negativ-emotionales T2 bei Lag 3"),
        t1E8Pct: eabT1("negative-emotional T2 at lag 8", "negativ-emotionales T2 bei Lag 8"),
        t1N3Pct: eabT1("neutral T2 at lag 3", "neutrales T2 bei Lag 3"),
        t1N8Pct: eabT1("neutral T2 at lag 8", "neutrales T2 bei Lag 8"),
        contrastLag3Pp: {
            en: "t2gE3Pct minus t2gN3Pct (from the rounded values), rounded to one decimal, in percentage points. Positive: at lag 3 the negative-emotional second word was answered correctly more often (given a correct first word) than the neutral one. Empty when the person is not evaluable (see evaluable) or one of the two values is missing.",
            de: "t2gE3Pct minus t2gN3Pct (aus den gerundeten Werten), auf eine Nachkommastelle gerundet, in Prozentpunkten. Positiv: Bei Lag 3 wurde das negativ-emotionale zweite Wort (bei richtigem erstem Wort) häufiger richtig beantwortet als das neutrale. Leer, wenn die Person nicht auswertbar ist (siehe evaluable) oder einer der beiden Werte fehlt.",
            unit: "points"
        },
        contrastLag8Pp: {
            en: "t2gE8Pct minus t2gN8Pct, computed as contrastLag3Pp at lag 8.",
            de: "t2gE8Pct minus t2gN8Pct, berechnet wie contrastLag3Pp, bei Lag 8.",
            unit: "points"
        },
        interactionPp: {
            en: "contrastLag3Pp minus contrastLag8Pp, rounded to one decimal, in percentage points. Positive: the advantage of the negative-emotional words is larger at lag 3 than at lag 8. Empty when one of the two is missing.",
            de: "contrastLag3Pp minus contrastLag8Pp, auf eine Nachkommastelle gerundet, in Prozentpunkten. Positiv: Der Vorteil der negativ-emotionalen Wörter ist bei Lag 3 größer als bei Lag 8. Leer, wenn einer der beiden Werte fehlt.",
            unit: "points"
        },
        evaluable: {
            en: "true when every one of the four conditions has at least 8 technically valid main trials with a correct first word and the run did not end at the display check (\"Skip today\" after the frame rate was too low), else false.",
            de: "true, wenn jede der vier Bedingungen mindestens 8 technisch gültige Hauptdurchgänge mit richtigem erstem Wort hat und der Durchlauf nicht bei der Anzeigeprüfung endete („Heute überspringen“ nach zu niedriger Bildrate), sonst false."
        },
        effectReason: {
            en: "Why the person is not evaluable; empty when evaluable is true. \"displayTooSlow\": the run ended at the display check (\"Skip today\"); \"skipped\": the task was skipped before the first main trial; \"endedEarly\": the task was skipped after main trials had begun (at the break between the blocks); \"tooFewT1Correct\": fewer than 8 technically valid main trials with a correct first word in at least one condition. The first reason that applies, in this order.",
            de: "Warum die Person nicht auswertbar ist; leer, wenn evaluable true ist. \"displayTooSlow\": Der Durchlauf endete bei der Anzeigeprüfung („Heute überspringen“); \"skipped\": Die Aufgabe wurde vor dem ersten Hauptdurchgang übersprungen; \"endedEarly\": Die Aufgabe wurde übersprungen, nachdem Hauptdurchgänge begonnen hatten (in der Pause zwischen den Blöcken); \"tooFewT1Correct\": weniger als 8 technisch gültige Hauptdurchgänge mit richtigem erstem Wort in mindestens einer Bedingung. Der erste zutreffende Grund in dieser Reihenfolge."
        },
        validByCell: eabByCell("the number of technically valid trials", "die Zahl der technisch gültigen Durchgänge"),
        t1CorrectByCell: eabByCell("the number of technically valid trials with a correct first word (T1)", "die Zahl der technisch gültigen Durchgänge mit richtigem erstem Wort (T1)"),
        t2GivenT1ByCell: eabByCell("the number of technically valid trials with both T1 and the second word (T2) correct", "die Zahl der technisch gültigen Durchgänge, in denen T1 und das zweite Wort (T2) richtig waren"),
        t2CorrectByCell: eabByCell("the number of technically valid trials with a correct second word (T2), whatever the answer to T1", "die Zahl der technisch gültigen Durchgänge mit richtigem zweitem Wort (T2), gleich wie T1 beantwortet wurde"),
        technicalByCell: eabByCell("the number of technically invalid trials", "die Zahl der technisch ungültigen Durchgänge"),
        dontKnowT1ByCell: eabByCell("the number of technically valid trials answered \"Don't know\" at the first question", "die Zahl der technisch gültigen Durchgänge, in denen die erste Frage mit „Weiß ich nicht“ beantwortet wurde"),
        dontKnowT2ByCell: eabByCell("the number of technically valid trials answered \"Don't know\" at the second question", "die Zahl der technisch gültigen Durchgänge, in denen die zweite Frage mit „Weiß ich nicht“ beantwortet wurde"),
        timeoutT1ByCell: eabByCell("the number of technically valid trials without an answer to the first question within 3 s", "die Zahl der technisch gültigen Durchgänge ohne Antwort auf die erste Frage innerhalb von 3 s"),
        timeoutT2ByCell: eabByCell("the number of technically valid trials without an answer to the second question within 3 s", "die Zahl der technisch gültigen Durchgänge ohne Antwort auf die zweite Frage innerhalb von 3 s"),
        mainTrials: {
            en: "Number of main trials recorded, technically invalid ones included (48 in a complete run). Practice trials do not count.",
            de: "Anzahl der aufgezeichneten Hauptdurchgänge, technisch ungültige eingeschlossen (48 bei einem vollständigen Durchlauf). Übungsdurchgänge zählen nicht.",
            unit: "count"
        },
        technicalCount: {
            en: "Number of technically invalid main trials: the page was hidden from the fixation to the end of the second question, the window width, the field, the zoom, the pinch zoom or the orientation changed during the word stream, or the stream's timing failed (a frame interval longer than 1.5 median frames, or a word's time on screen, an SOA or the distance between the two targets more than one median frame off the plan). Their answers are not scored.",
            de: "Anzahl der technisch ungültigen Hauptdurchgänge: Die Seite war zwischen dem Fixationskreuz und dem Ende der zweiten Frage verborgen, Fensterbreite, Feld, Zoom, Pinch-Zoom oder Ausrichtung änderten sich während der Wortfolge, oder das Timing der Folge stimmte nicht (ein Bildintervall länger als 1,5 Median-Bilder oder die Anzeigedauer eines Wortes, ein SOA oder der Abstand der beiden Ziele mehr als ein Median-Bild neben dem Plan). Ihre Antworten werden nicht gewertet.",
            unit: "count"
        },
        technicalByCause: {
            en: "The technically invalid main trials by cause, three whole numbers separated by \"|\": page hidden|view changed (window width, field, orientation, zoom or pinch zoom)|timing of the stream.",
            de: "Die technisch ungültigen Hauptdurchgänge nach Ursache, drei ganze Zahlen, getrennt durch \"|\": Seite verborgen|Ansicht geändert (Fensterbreite, Feld, Ausrichtung, Zoom oder Pinch-Zoom)|Timing der Folge."
        },
        earlyPresses: {
            en: "Number of presses that came before a question accepted them and were discarded: a digit key or a press on the field from the fixation to the first question, and a digit key or a press on an option within 200 ms of the second question. Main trials only; practice trials do not count.",
            de: "Anzahl der Eingaben, die kamen, bevor eine Frage sie annahm, und verworfen wurden: eine Zifferntaste oder ein Druck auf das Feld zwischen dem Fixationskreuz und der ersten Frage sowie eine Zifferntaste oder ein Druck auf eine Option innerhalb von 200 ms nach Beginn der zweiten Frage. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht.",
            unit: "count"
        },
        blurCount: {
            en: "Number of times the browser window lost the focus while a trial was running, practice trials included. Recorded only; it never makes a trial invalid.",
            de: "Wie oft das Browserfenster den Fokus verlor, während ein Durchgang lief, Übungsdurchgänge eingeschlossen. Nur aufgezeichnet; ein Durchgang wird dadurch nie ungültig.",
            unit: "count"
        },
        practiceCorrect: {
            en: "The practice result as \"T1|T2\": the number of the 8 practice trials (the last attempt of each, since an interrupted practice trial is shown again) with a correct first word, and with a correct second word, each counted on its own. A technically invalid attempt counts as not correct. \"0|0\" without practice.",
            de: "Das Übungsergebnis als \"T1|T2\": die Zahl der 8 Übungsdurchgänge (jeweils der letzte Versuch, da ein unterbrochener Übungsdurchgang wiederholt wird) mit richtigem erstem Wort und mit richtigem zweitem Wort, jeweils für sich gezählt. Ein technisch ungültiger Versuch zählt als nicht richtig. \"0|0\" ohne Übung."
        },
        frameMs: {
            en: `The measured frame duration in ms (the median of the frame intervals of the measurement), rounded to two decimals; ${EAB_SEGMENT_ORDER.en}.`,
            de: `Die gemessene Bilddauer in ms (der Median der Bildintervalle der Messung), auf zwei Nachkommastellen gerundet; ${EAB_SEGMENT_ORDER.de}.`
        },
        framePlan: {
            en: `The planned whole frames per stream position as "soa,word,blank": the frames from one word's onset to the next (the SOA of nominally 100 ms, at least 2), the frames the word stays on screen (nominally 80 ms, at least 1 and at least one frame less than the SOA) and the empty frames after it; ${EAB_SEGMENT_ORDER.en}.`,
            de: `Die geplanten ganzen Bilder je Position der Folge als "soa,word,blank": die Bilder vom Beginn eines Wortes bis zum nächsten (der SOA von nominell 100 ms, mindestens 2), die Bilder, die das Wort sichtbar bleibt (nominell 80 ms, mindestens 1 und mindestens ein Bild weniger als der SOA), und die leeren Bilder danach; ${EAB_SEGMENT_ORDER.de}.`
        },
        lagPlanMs: {
            en: `The planned distances between the onsets of the two targets as "lag3,lag8" in ms: 3 and 8 times the planned SOA frames times the measured frame duration, each rounded to one decimal; ${EAB_SEGMENT_ORDER.en}.`,
            de: `Die geplanten Abstände zwischen dem Beginn der beiden Ziele als "lag3,lag8" in ms: 3 und 8 mal die geplanten SOA-Bilder mal die gemessene Bilddauer, jeweils auf eine Nachkommastelle gerundet; ${EAB_SEGMENT_ORDER.de}.`
        },
        lagMsMedians: {
            en: "The medians of the measured distances between the onsets of the first and the second word, as \"lag3|lag8\" in ms, rounded to one decimal; over all main trials of the lag with a measured distance, technically invalid ones included. x for a lag without one.",
            de: "Die Mediane der gemessenen Abstände zwischen dem Beginn des ersten und des zweiten Wortes, als \"lag3|lag8\" in ms, auf eine Nachkommastelle gerundet; über alle Hauptdurchgänge des Lags mit gemessenem Abstand, technisch ungültige eingeschlossen. x für einen Lag ohne einen solchen."
        },
        slowDisplayCount: {
            en: "Number of frame measurements that refused to start a part: below 49.5 frames per second or without a plausible measurement. Every attempt counts (\"Try again\" measures again), over the practice and both blocks.",
            de: "Anzahl der Bildmessungen, nach denen ein Teil nicht startete: unter 49,5 Bildern pro Sekunde oder ohne plausible Messung. Jeder Versuch zählt („Erneut versuchen“ misst erneut), über die Übung und beide Blöcke.",
            unit: "count"
        },
        irregularNotices: {
            en: "Number of times the notice about an irregular display was shown before block 2: at least 3 of the measured frame intervals longer than 1.5 median frames, or at least 25% of the main trials of block 1 technically invalid.",
            de: "Wie oft vor Block 2 der Hinweis auf eine unregelmäßige Anzeige erschien: mindestens 3 der gemessenen Bildintervalle länger als 1,5 Median-Bilder oder mindestens 25 % der Hauptdurchgänge von Block 1 technisch ungültig.",
            unit: "count"
        },
        seed: {
            en: "The seed of the run's random plan (the word streams, the options and their places, the trial order); with generatorVersion and language it rebuilds every trial. Empty without an end record.",
            de: "Der Startwert des zufälligen Plans des Durchlaufs (Wortfolgen, Optionen und ihre Plätze, Reihenfolge der Durchgänge); mit generatorVersion und language lässt sich jeder Durchgang rekonstruieren. Leer ohne Abschlussdatensatz."
        },
        generatorVersion: {
            en: "The version of the generator that drew the plan from the seed, \"eab-gen-1\" in this version.",
            de: "Die Version des Generators, der den Plan aus dem Startwert zog, in dieser Version \"eab-gen-1\"."
        },
        language: {
            en: "The word list of the run: \"de\" the German list, \"en\" the English list.",
            de: "Die Wortliste des Durchlaufs: \"de\" die deutsche, \"en\" die englische Liste."
        },
        materialVersion: {
            en: "The version of the word list: \"eab-de-1\" or \"eab-en-1\".",
            de: "Die Version der Wortliste: \"eab-de-1\" oder \"eab-en-1\"."
        },
        devicePixelRatio: {
            en: "The device's pixel ratio (device pixels per CSS pixel) at the end of the run, three decimals.",
            de: "Das Pixelverhältnis des Geräts (Gerätepixel je CSS-Pixel) am Ende des Durchlaufs, drei Nachkommastellen."
        },
        trialPlan: {
            en: "One code per main trial in the order shown, separated by \"|\": the condition (A negative-emotional lag 3, B negative-emotional lag 8, C neutral lag 3, D neutral lag 8), the position of the first word in the stream of 18 (5, 6 or 7), then the second word and the first word, each as one base-36 digit (0 to 9, a, b) giving its place in the material's list (the negative-emotional or neutral list for the second word, the list of first words for the first).",
            de: "Ein Code je Hauptdurchgang in der gezeigten Reihenfolge, getrennt durch \"|\": die Bedingung (A negativ-emotional Lag 3, B negativ-emotional Lag 8, C neutral Lag 3, D neutral Lag 8), die Position des ersten Wortes in der Folge von 18 (5, 6 oder 7), dann das zweite und das erste Wort, jeweils als eine Ziffer zur Basis 36 (0 bis 9, a, b) für seinen Platz in der Liste des Materials (die negativ-emotionale oder neutrale Liste für das zweite Wort, die Liste der ersten Wörter für das erste)."
        },
        answers: {
            en: "Two characters per main trial in the order shown, first question then second, separated by \"|\": 1 to 4 the chosen option in reading order (1 top left, 2 top right, 3 bottom left, 4 bottom right), d \"Don't know\", t no answer within 3 s, x the question was not asked (the trial was interrupted before it). Technically invalid trials keep their answers here.",
            de: "Zwei Zeichen je Hauptdurchgang in der gezeigten Reihenfolge, erste Frage, dann zweite, getrennt durch \"|\": 1 bis 4 die gewählte Option in Leserichtung (1 oben links, 2 oben rechts, 3 unten links, 4 unten rechts), d „Weiß ich nicht“, t keine Antwort innerhalb von 3 s, x die Frage wurde nicht gestellt (der Durchgang wurde vorher unterbrochen). Technisch ungültige Durchgänge behalten hier ihre Antworten."
        },
        correctSlots: {
            en: "Two digits per main trial in the order shown, first question then second, separated by \"|\": the place of the correct option, 1 to 4 as in answers.",
            de: "Zwei Ziffern je Hauptdurchgang in der gezeigten Reihenfolge, erste Frage, dann zweite, getrennt durch \"|\": der Platz der richtigen Option, 1 bis 4 wie bei answers."
        },
        validity: {
            en: "One character per main trial in the order shown, without separator: v valid, h page hidden, g window width, field or orientation changed, z zoom or pinch zoom changed, f a frame interval longer than 1.5 median frames in the stream, w a word's time on screen, s an SOA, l the distance between the two targets more than one median frame off the plan.",
            de: "Ein Zeichen je Hauptdurchgang in der gezeigten Reihenfolge, ohne Trennzeichen: v gültig, h Seite verborgen, g Fensterbreite, Feld oder Ausrichtung geändert, z Zoom oder Pinch-Zoom geändert, f ein Bildintervall länger als 1,5 Median-Bilder in der Folge, w die Anzeigedauer eines Wortes, s ein SOA, l der Abstand der beiden Ziele mehr als ein Median-Bild neben dem Plan."
        },
        lagMs: {
            en: "The measured distance between the onsets of the first and the second word per main trial in the order shown, whole ms (at least 0), separated by \"|\"; x when the trial has none (for instance when it was interrupted before the questions).",
            de: "Der gemessene Abstand zwischen dem Beginn des ersten und des zweiten Wortes je Hauptdurchgang in der gezeigten Reihenfolge, in ganzen ms (mindestens 0), getrennt durch \"|\"; x, wenn der Durchgang keinen hat (etwa wenn er vor den Fragen unterbrochen wurde)."
        },
        skipped: {
            en: "true when the student chose \"Skip task\" or, at the display check, \"Skip today\" before any main trial was recorded, else false.",
            de: "true, wenn vor dem ersten aufgezeichneten Hauptdurchgang „Aufgabe überspringen“ oder bei der Anzeigeprüfung „Heute überspringen“ gewählt wurde, sonst false."
        },
        repeat: {
            en: "true when this device had already started the main trials of this task in the same session run (a reload, the back button), else false. The marker is set when the first word of the first main stream appears.",
            de: "true, wenn dieses Gerät die Hauptdurchgänge dieser Aufgabe im selben Sitzungsdurchlauf schon einmal begonnen hatte (Neuladen, Zurück-Taste), sonst false. Die Markierung wird gesetzt, wenn das erste Wort der ersten Hauptfolge erscheint."
        },
        qualityExclude: {
            en: "true when repeat is true (a repeated run stays out of the class result), else false.",
            de: "true, wenn repeat true ist (ein wiederholter Durchlauf bleibt aus dem Klassenergebnis), sonst false."
        },
        suspectCount: {
            en: "Always 0: this task does not count too fast responses.",
            de: "Immer 0: Diese Aufgabe zählt keine zu schnellen Antworten.",
            unit: "count"
        },
        timeoutRate: {
            en: "Always 0: missing answers are reported per condition in timeoutT1ByCell and timeoutT2ByCell.",
            de: "Immer 0: Fehlende Antworten stehen je Bedingung in timeoutT1ByCell und timeoutT2ByCell.",
            unit: "percent"
        }
    }
}

// --- emotional dot probe -----------------------------------------------------------

const EDP_VALID_RT = {
    en: "valid reaction times: correct, technically intact answers of 150 to 1500 ms, from the dot's first frame",
    de: "gültige Reaktionszeiten: richtige, technisch intakte Antworten von 150 bis 1500 ms, ab dem ersten Bild des Punktes"
}
const EDP_CELL_ORDER = {
    en: "in the order eLpL|eRpR|eLpR|eRpL (emotional word left and dot left, emotional word right and dot right, emotional word left and dot right, emotional word right and dot left)",
    de: "in der Reihenfolge eLpL|eRpR|eLpR|eRpL (emotionales Wort links und Punkt links, emotionales Wort rechts und Punkt rechts, emotionales Wort links und Punkt rechts, emotionales Wort rechts und Punkt links)"
}
const EDP_STATUS_ORDER = {
    en: "five whole numbers separated by \"|\": correct|error|timeout|premature|technical. Correct and error: an answer of 150 to 1500 ms on the dot's side or the other side; timeout: no answer within 1500 ms; premature: an answer under 150 ms; technical: a technically disturbed trial (see technicalCount)",
    de: "fünf ganze Zahlen, getrennt durch \"|\": richtig|falsch|keine Antwort|verfrüht|technisch. Richtig und falsch: eine Antwort von 150 bis 1500 ms auf der Seite des Punktes oder der anderen Seite; keine Antwort: keine Antwort innerhalb von 1500 ms; verfrüht: eine Antwort unter 150 ms; technisch: ein technisch gestörter Durchgang (siehe technicalCount)"
}
const EDP_BLOCK_CODES = {
    en: "Main trials of this block only, in the order shown",
    de: "Nur Hauptdurchgänge dieses Blocks, in der gezeigten Reihenfolge"
}

const EMOTIONAL_DOT_PROBE: TaskColumnDescriptions = {
    version: "1.0",
    source: {
        file: "emotionalDotProbeLogic.ts",
        functions: [
            "computeEmotionalDotProbeSummary",
            "dotProbeScores",
            "round1",
            "percentOf",
            "scoredOf",
            "pipe",
            "buildEmotionalDotProbeTrialRecord",
            "classifyAnswer",
            "checkDotProbePresentation",
            "rounded",
            "TECHNICAL_CODES",
            "planCodeOf",
            "statusCodeOf",
            "rtCodeOf",
            "framePlanFor",
            "framePlanCode",
            "cellOf",
            "probeSideOf"
        ],
        fingerprint: "978bbf49"
    },
    columns: {
        dotProbeD: {
            en: `The dot-probe difference D: incongruentRt minus congruentRt, rounded to one decimal. Positive: dots at the place of the emotional word were answered faster. Computed from the ${EDP_VALID_RT.en}, over both blocks. Empty when the task was skipped or ended early, or when one of the four combinations of emotional word side and dot side has fewer than 16 valid reaction times (see effectReason). It is not the mean of d1 and d2.`,
            de: `Der Dot-Probe-Unterschied D: incongruentRt minus congruentRt, auf eine Nachkommastelle gerundet. Positiv: Punkte am Ort des emotionalen Wortes wurden schneller beantwortet. Berechnet aus den ${EDP_VALID_RT.de}, über beide Blöcke. Leer, wenn die Aufgabe übersprungen oder vorzeitig beendet wurde oder wenn eine der vier Kombinationen aus Seite des emotionalen Wortes und Seite des Punktes weniger als 16 gültige Reaktionszeiten hat (siehe effectReason). Es ist nicht der Mittelwert von d1 und d2.`,
            unit: "ms"
        },
        congruentRt: {
            en: "Congruent trials (the dot at the emotional word's place): the mean of the medians of the two congruent combinations (emotional word and dot left, emotional word and dot right; both sides equal weight), rounded to one decimal, over both blocks. Empty whenever dotProbeD is empty.",
            de: "Kongruente Durchgänge (Punkt am Ort des emotionalen Wortes): Mittelwert der Mediane der beiden kongruenten Kombinationen (emotionales Wort und Punkt links, emotionales Wort und Punkt rechts; beide Seiten gleich gewichtet), auf eine Nachkommastelle gerundet, über beide Blöcke. Leer, wann immer dotProbeD leer ist.",
            unit: "ms"
        },
        incongruentRt: {
            en: "Incongruent trials (the dot at the neutral word's place): the mean of the medians of the two incongruent combinations, computed as congruentRt. Empty whenever dotProbeD is empty.",
            de: "Inkongruente Durchgänge (Punkt am Ort des neutralen Wortes): Mittelwert der Mediane der beiden inkongruenten Kombinationen, berechnet wie congruentRt. Leer, wann immer dotProbeD leer ist.",
            unit: "ms"
        },
        d1: {
            en: "D computed as dotProbeD over the main trials of block 1 alone, rounded to one decimal. Empty when the task was skipped or ended early, or when a combination has fewer than 8 valid reaction times in block 1.",
            de: "D, berechnet wie dotProbeD, nur über die Hauptdurchgänge von Block 1, auf eine Nachkommastelle gerundet. Leer, wenn die Aufgabe übersprungen oder vorzeitig beendet wurde oder wenn eine Kombination in Block 1 weniger als 8 gültige Reaktionszeiten hat.",
            unit: "ms"
        },
        d2: {
            en: "The same for block 2.",
            de: "Dasselbe für Block 2.",
            unit: "ms"
        },
        baseRt1: {
            en: "The mean of the four combination medians of block 1, rounded to one decimal: the general speed in that block. Empty whenever d1 is empty.",
            de: "Mittelwert der vier Kombinationsmediane von Block 1, auf eine Nachkommastelle gerundet: das allgemeine Tempo in diesem Block. Leer, wann immer d1 leer ist.",
            unit: "ms"
        },
        baseRt2: {
            en: "The same for block 2. Empty whenever d2 is empty.",
            de: "Dasselbe für Block 2. Leer, wann immer d2 leer ist.",
            unit: "ms"
        },
        effectReason: {
            en: "Why dotProbeD is empty; empty when it has a value. \"skipped\": \"Skip task\" on the start screen; \"endedEarly\": \"End the task here\" at the block pause or on a pause screen; \"tooFewTrials\": a combination has fewer than 16 valid reaction times over both blocks.",
            de: "Warum dotProbeD leer ist; leer, wenn es einen Wert hat. \"skipped\": „Aufgabe überspringen“ auf dem Startbildschirm; \"endedEarly\": „Aufgabe hier beenden“ in der Blockpause oder auf einem Pausenbildschirm; \"tooFewTrials\": Eine Kombination hat über beide Blöcke weniger als 16 gültige Reaktionszeiten."
        },
        cellMedians: {
            en: `The median of the ${EDP_VALID_RT.en}, per combination over both blocks, each rounded to one decimal, ${EDP_CELL_ORDER.en}; x for a combination without one. Filled whatever the minimum counts.`,
            de: `Median der ${EDP_VALID_RT.de}, je Kombination über beide Blöcke, jeweils auf eine Nachkommastelle gerundet, ${EDP_CELL_ORDER.de}; x für eine Kombination ohne solche. Gefüllt unabhängig von den Mindestzahlen.`
        },
        cellCounts: {
            en: `The number of valid reaction times per combination over both blocks, four whole numbers ${EDP_CELL_ORDER.en}.`,
            de: `Die Zahl der gültigen Reaktionszeiten je Kombination über beide Blöcke, vier ganze Zahlen ${EDP_CELL_ORDER.de}.`
        },
        cellMediansByBlock: {
            en: "The medians of cellMedians computed per block, as \"block 1/block 2\": the four values of block 1, a \"/\", the four values of block 2, each half in the order of cellMedians.",
            de: "Die Mediane von cellMedians je Block berechnet, als \"Block 1/Block 2\": die vier Werte von Block 1, ein \"/\", die vier Werte von Block 2, jede Hälfte in der Reihenfolge von cellMedians."
        },
        cellCountsByBlock: {
            en: "The counts of cellCounts per block, as \"block 1/block 2\" in the same form.",
            de: "Die Anzahlen von cellCounts je Block, als \"Block 1/Block 2\" in derselben Form."
        },
        accCongruentPct: {
            en: "Accuracy on the congruent main trials: correct answers divided by correct answers, errors and timeouts, in percent, rounded to one decimal; premature and technical trials are left out. Empty without such a trial.",
            de: "Trefferquote in den kongruenten Hauptdurchgängen: richtige Antworten geteilt durch richtige, falsche und fehlende Antworten, in Prozent, auf eine Nachkommastelle gerundet; verfrühte und technische Durchgänge zählen nicht. Leer ohne solchen Durchgang.",
            unit: "percent"
        },
        accIncongruentPct: {
            en: "The same for the incongruent main trials.",
            de: "Dasselbe für die inkongruenten Hauptdurchgänge.",
            unit: "percent"
        },
        mainTrials: {
            en: "Number of main trials recorded, technical ones included (96 in a complete run). Practice trials do not count.",
            de: "Anzahl der aufgezeichneten Hauptdurchgänge, technische eingeschlossen (96 bei einem vollständigen Durchlauf). Übungsdurchgänge zählen nicht.",
            unit: "count"
        },
        correctCount: {
            en: "Number of main trials answered on the dot's side within 150 to 1500 ms, technically intact.",
            de: "Anzahl der Hauptdurchgänge, die technisch intakt innerhalb von 150 bis 1500 ms auf der Seite des Punktes beantwortet wurden.",
            unit: "count"
        },
        errorCount: {
            en: "Number of main trials answered on the other side within 150 to 1500 ms, technically intact.",
            de: "Anzahl der Hauptdurchgänge, die technisch intakt innerhalb von 150 bis 1500 ms auf der anderen Seite beantwortet wurden.",
            unit: "count"
        },
        timeoutCount: {
            en: "Number of technically intact main trials without an answer within 1500 ms of the dot.",
            de: "Anzahl der technisch intakten Hauptdurchgänge ohne Antwort innerhalb von 1500 ms nach dem Punkt.",
            unit: "count"
        },
        prematureCount: {
            en: "Number of technically intact main trials answered under 150 ms after the dot, on either side.",
            de: "Anzahl der technisch intakten Hauptdurchgänge, die unter 150 ms nach dem Punkt beantwortet wurden, gleich auf welcher Seite.",
            unit: "count"
        },
        technicalCount: {
            en: "Number of technically disturbed main trials: the page was hidden, or the window width, the field, the orientation, the zoom or the pinch zoom changed from the fixation to the answer; or a frame interval from the fixation to the dot was longer than 1.5 median frames, the word pair's time on screen was more than one median frame off its plan, or the dot's first frame took longer than 1.5 median frames. They are never scored or replaced.",
            de: "Anzahl der technisch gestörten Hauptdurchgänge: Die Seite war verborgen, oder Fensterbreite, Feld, Ausrichtung, Zoom oder Pinch-Zoom änderten sich zwischen Fixationskreuz und Antwort; oder ein Bildintervall zwischen Fixationskreuz und Punkt war länger als 1,5 Median-Bilder, die Anzeigedauer des Wortpaars lag mehr als ein Median-Bild neben dem Plan, oder das erste Bild des Punktes dauerte länger als 1,5 Median-Bilder. Sie werden nie gewertet und nie ersetzt.",
            unit: "count"
        },
        statusCongruent: {
            en: `The congruent main trials by outcome, ${EDP_STATUS_ORDER.en}.`,
            de: `Die kongruenten Hauptdurchgänge nach Ergebnis, ${EDP_STATUS_ORDER.de}.`
        },
        statusIncongruent: {
            en: "The incongruent main trials by outcome, in the same form as statusCongruent.",
            de: "Die inkongruenten Hauptdurchgänge nach Ergebnis, in derselben Form wie statusCongruent."
        },
        technicalByReason: {
            en: "The technically disturbed main trials by reason, six whole numbers separated by \"|\": page hidden|window width, field or orientation changed|zoom or pinch zoom changed|frame interval over 1.5 median frames before the dot|word pair's time off its plan|dot's first frame too long.",
            de: "Die technisch gestörten Hauptdurchgänge nach Grund, sechs ganze Zahlen, getrennt durch \"|\": Seite verborgen|Fensterbreite, Feld oder Ausrichtung geändert|Zoom oder Pinch-Zoom geändert|Bildintervall über 1,5 Median-Bilder vor dem Punkt|Anzeigedauer des Wortpaars neben dem Plan|erstes Bild des Punktes zu lang."
        },
        earlyPresses: {
            en: "Number of presses during the fixation cross and the word pair, which were ignored. Main trials only; practice trials do not count.",
            de: "Anzahl der Eingaben während des Fixationskreuzes und des Wortpaars, die ignoriert wurden. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht.",
            unit: "count"
        },
        windowBlurs: {
            en: "Number of times the browser window lost the focus during a main trial. Counted only; it never makes a trial invalid.",
            de: "Wie oft das Browserfenster während eines Hauptdurchgangs den Fokus verlor. Nur gezählt; ein Durchgang wird dadurch nie ungültig.",
            unit: "count"
        },
        practiceCorrect: {
            en: "Number of the 8 practice trials answered correctly (on the dot's side within 150 to 1500 ms, technically intact).",
            de: "Anzahl der 8 Übungsdurchgänge, die richtig beantwortet wurden (auf der Seite des Punktes innerhalb von 150 bis 1500 ms, technisch intakt).",
            unit: "count"
        },
        frameMs: {
            en: "The measured frame duration in ms (the median of the frame intervals measured before the part), rounded to two decimals; one value per part, separated by \"|\", in the order practice|block 1|block 2, from the last measurement before that part; x for a part without one or without a plausible measurement.",
            de: "Die gemessene Bilddauer in ms (der Median der vor dem Teil gemessenen Bildintervalle), auf zwei Nachkommastellen gerundet; ein Wert je Teil, getrennt durch \"|\", in der Reihenfolge Übung|Block 1|Block 2, aus der letzten Messung vor diesem Teil; x für einen Teil ohne Messung oder ohne plausible Messung."
        },
        framePlan: {
            en: "The planned whole frames as \"fixation,words\": the fixation cross (nominally 400 ms) and the word pair (nominally 500 ms), each rounded to whole frames of the measured frame duration; when the measurement gave no plausible value (x in frameMs for that part), the plan assumes 60 frames per second (16.67 ms per frame). One value per part in the order practice|block 1|block 2, separated by \"|\"; x for a part without a measurement.",
            de: "Die geplanten ganzen Bilder als \"fixation,words\": Fixationskreuz (nominell 400 ms) und Wortpaar (nominell 500 ms), jeweils auf ganze Bilder der gemessenen Bilddauer gerundet; ergab die Messung keinen plausiblen Wert (x in frameMs für diesen Teil), geht der Plan von 60 Bildern pro Sekunde aus (16,67 ms je Bild). Ein Wert je Teil in der Reihenfolge Übung|Block 1|Block 2, getrennt durch \"|\"; x für einen Teil ohne Messung."
        },
        wordMsMedians: {
            en: "The median of the measured time on screen of the word pair (from its onset to the dot's onset), as \"block 1|block 2\" in ms, rounded to one decimal; over the main trials of the block with a measurement, technical ones included. x for a block without one.",
            de: "Median der gemessenen Anzeigedauer des Wortpaars (von seinem Beginn bis zum Beginn des Punktes), als \"Block 1|Block 2\" in ms, auf eine Nachkommastelle gerundet; über die Hauptdurchgänge des Blocks mit Messung, technische eingeschlossen. x für einen Block ohne eine solche."
        },
        trialPlan1: {
            en: `${EDP_BLOCK_CODES.en} (block 1), three characters per trial without separator: the pair's letter (A to L, its place in the material of materialVersion), the side of the emotional word (L or R), and where the dot appeared (E at the emotional word, N at the neutral word).`,
            de: `${EDP_BLOCK_CODES.de} (Block 1), drei Zeichen je Durchgang ohne Trennzeichen: der Buchstabe des Paars (A bis L, sein Platz im Material von materialVersion), die Seite des emotionalen Wortes (L oder R) und wo der Punkt erschien (E am emotionalen Wort, N am neutralen Wort).`
        },
        trialPlan2: {
            en: "The same for block 2.",
            de: "Dasselbe für Block 2."
        },
        status1: {
            en: `${EDP_BLOCK_CODES.en} (block 1), one character per trial without separator: c correct, e error, p premature (under 150 ms), t no answer within 1500 ms, h page hidden, g window width, field or orientation changed, z zoom or pinch zoom changed, f a frame interval over 1.5 median frames from the fixation to the dot, d the word pair more than one median frame off its plan, i the dot's first frame too long.`,
            de: `${EDP_BLOCK_CODES.de} (Block 1), ein Zeichen je Durchgang ohne Trennzeichen: c richtig, e falsch, p verfrüht (unter 150 ms), t keine Antwort innerhalb von 1500 ms, h Seite verborgen, g Fensterbreite, Feld oder Ausrichtung geändert, z Zoom oder Pinch-Zoom geändert, f ein Bildintervall über 1,5 Median-Bilder zwischen Fixationskreuz und Punkt, d das Wortpaar mehr als ein Median-Bild neben dem Plan, i das erste Bild des Punktes zu lang.`
        },
        status2: {
            en: "The same for block 2.",
            de: "Dasselbe für Block 2."
        },
        rt1: {
            en: `${EDP_BLOCK_CODES.en} (block 1), one value per trial separated by "|": the reaction time in whole ms from the dot's first frame for c, e and p, x for every other status.`,
            de: `${EDP_BLOCK_CODES.de} (Block 1), ein Wert je Durchgang, getrennt durch "|": die Reaktionszeit in ganzen ms ab dem ersten Bild des Punktes bei c, e und p, x bei jedem anderen Status.`
        },
        rt2: {
            en: "The same for block 2.",
            de: "Dasselbe für Block 2."
        },
        seed: {
            en: "The seed of the run's random plan (the order of the pairs, word sides and dot sides in the practice and both blocks); with generatorVersion and language it rebuilds the order. Empty without an end record.",
            de: "Der Startwert des zufälligen Plans des Durchlaufs (Reihenfolge der Paare, Wortseiten und Punktseiten in der Übung und beiden Blöcken); mit generatorVersion und language lässt sich die Reihenfolge rekonstruieren. Leer ohne Abschlussdatensatz."
        },
        generatorVersion: {
            en: "The version of the generator that drew the plan from the seed, \"edp-gen-1\" in this version.",
            de: "Die Version des Generators, der den Plan aus dem Startwert zog, in dieser Version \"edp-gen-1\"."
        },
        materialVersion: {
            en: "The version of the word pairs: \"dot-probe-de-1\" or \"dot-probe-en-1\".",
            de: "Die Version der Wortpaare: \"dot-probe-de-1\" oder \"dot-probe-en-1\"."
        },
        language: {
            en: "The word pairs of the run: \"de\" German, \"en\" English.",
            de: "Die Wortpaare des Durchlaufs: \"de\" deutsch, \"en\" englisch."
        },
        devicePixelRatio: {
            en: "The device's pixel ratio (device pixels per CSS pixel) at the end of the run, three decimals.",
            de: "Das Pixelverhältnis des Geräts (Gerätepixel je CSS-Pixel) am Ende des Durchlaufs, drei Nachkommastellen."
        },
        inputMethods: {
            en: "The recorded answers of the main trials by input method, five whole numbers separated by \"|\": key|mouse|touch|pen|assistive (assistive technology). Answers later than 1500 ms and trials ended by an interruption have none. Since November 2026 an activation by assistive technology is recorded as a key press; the fifth number is then 0.",
            de: "Die aufgezeichneten Antworten der Hauptdurchgänge nach Eingabeart, fünf ganze Zahlen, getrennt durch \"|\": key|mouse|touch|pen|assistive (Taste, Maus, Touch, Stift, assistive Technik). Antworten später als 1500 ms und durch eine Unterbrechung beendete Durchgänge haben keine. Seit November 2026 wird eine Auslösung durch Hilfstechnik als Tastendruck aufgezeichnet; die fünfte Zahl ist dann 0."
        },
        skipped: {
            en: "true when the student chose \"Skip task\" on the start screen, so no main trial was recorded, else false.",
            de: "true, wenn auf dem Startbildschirm „Aufgabe überspringen“ gewählt wurde und daher kein Hauptdurchgang aufgezeichnet ist, sonst false."
        },
        endedEarly: {
            en: "true when the student confirmed \"End the task here\" at the block pause or on a pause screen, else false.",
            de: "true, wenn in der Blockpause oder auf einem Pausenbildschirm „Aufgabe hier beenden“ bestätigt wurde, sonst false."
        },
        abortPhase: {
            en: "Where the run was ended early: \"blockPause\" at the pause between the blocks, \"pause-practice\", \"pause-block1\" or \"pause-block2\" on a pause screen during that part. Empty unless endedEarly is true.",
            de: "Wo der Durchlauf vorzeitig beendet wurde: \"blockPause\" in der Pause zwischen den Blöcken, \"pause-practice\", \"pause-block1\" oder \"pause-block2\" auf einem Pausenbildschirm in diesem Teil. Leer, außer wenn endedEarly true ist."
        },
        repeat: {
            en: "true when this device had already begun the main trials of this task in the same session run (a reload, the back button), else false. The marker is set when the first main trial starts.",
            de: "true, wenn dieses Gerät die Hauptdurchgänge dieser Aufgabe im selben Sitzungsdurchlauf schon begonnen hatte (Neuladen, Zurück-Taste), sonst false. Die Markierung wird gesetzt, wenn der erste Hauptdurchgang beginnt."
        },
        qualityExclude: {
            en: "true when repeat or endedEarly is true (the run stays in the file but out of the class figures), else false.",
            de: "true, wenn repeat oder endedEarly true ist (der Durchlauf bleibt in der Datei, aber aus den Klassenwerten), sonst false."
        },
        suspectCount: {
            en: "Always 0: premature answers are counted in prematureCount.",
            de: "Immer 0: Verfrühte Antworten stehen in prematureCount.",
            unit: "count"
        },
        timeoutRate: {
            en: "Always 0: missing answers are counted in timeoutCount.",
            de: "Immer 0: Fehlende Antworten stehen in timeoutCount.",
            unit: "percent"
        }
    }
}

// --- emotional face search -----------------------------------------------------------

const EFS_VALID_RT = {
    en: "correct, technically valid answers of 150 ms to under 3000 ms, timed from the frame that showed the complete field",
    de: "richtige, technisch gültige Antworten von 150 ms bis unter 3000 ms, gemessen ab dem Bild, das das vollständige Feld zeigte"
}
const EFS_ELIGIBLE = {
    en: "technically valid, not premature main trials",
    de: "technisch gültige, nicht verfrühte Hauptdurchgänge"
}
const EFS_FOUR = {
    en: "four whole numbers separated by \"|\", in the order F4|F8|A4|A8 (friendly-looking target face with 4 faces, with 8 faces, angry-looking target face with 4, with 8)",
    de: "vier ganze Zahlen, getrennt durch \"|\", in der Reihenfolge F4|F8|A4|A8 (freundlich wirkendes Zielgesicht bei 4 Gesichtern, bei 8, ärgerlich wirkendes Zielgesicht bei 4, bei 8)"
}
const EFS_EIGHT = {
    en: "eight whole numbers separated by \"|\", in the order PF4|PF8|PA4|PA8|AF4|AF8|AA4|AA8 (first letter P target present or A target absent, then the block's target face F friendly-looking or A angry-looking, then 4 or 8 faces)",
    de: "acht ganze Zahlen, getrennt durch \"|\", in der Reihenfolge PF4|PF8|PA4|PA8|AF4|AF8|AA4|AA8 (erster Buchstabe P Ziel vorhanden oder A Ziel fehlt, dann das Zielgesicht des Blocks, F freundlich wirkend oder A ärgerlich wirkend, dann 4 oder 8 Gesichter)"
}

function efsRt(conditionEn: string, conditionDe: string): ColumnDescription {
    return {
        en: `Median reaction time, target present, ${conditionEn}: over the ${EFS_VALID_RT.en}, rounded to one decimal. Main trials only; practice trials do not count. Empty with fewer than 5 such answers.`,
        de: `Median der Reaktionszeit, Ziel vorhanden, ${conditionDe}: über die ${EFS_VALID_RT.de}, auf eine Nachkommastelle gerundet. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht. Leer bei weniger als 5 solchen Antworten.`,
        unit: "ms"
    }
}

const EMOTIONAL_FACE_SEARCH: TaskColumnDescriptions = {
    version: "1.0",
    source: {
        file: "emotionalFaceSearchLogic.ts",
        functions: [
            "computeEmotionalFaceSearchSummary",
            "correctRts",
            "inCell",
            "medianIfEnough",
            "roundSigned1",
            "scoreAccuracyCells",
            "cellOf",
            "joinPipe",
            "buildEmotionalFaceSearchTrialRecord",
            "isStalledOnset",
            "isFieldComplete",
            "outcomeOf",
            "TECHNICAL_CODES",
            "planCodeOf",
            "responseCodeOf",
            "validityCodeOf",
            "letterOfTarget",
            "responseOfSide",
            "sideOfResponse"
        ],
        fingerprint: "9eb01ea4"
    },
    columns: {
        rtF4: efsRt("friendly-looking target face, 4 faces", "freundlich wirkendes Zielgesicht, 4 Gesichter"),
        rtF8: efsRt("friendly-looking target face, 8 faces", "freundlich wirkendes Zielgesicht, 8 Gesichter"),
        rtA4: efsRt("angry-looking target face, 4 faces", "ärgerlich wirkendes Zielgesicht, 4 Gesichter"),
        rtA8: efsRt("angry-looking target face, 8 faces", "ärgerlich wirkendes Zielgesicht, 8 Gesichter"),
        diff4: {
            en: "rtF4 minus rtA4, rounded to one decimal (halves away from zero for both signs). Positive: the angry-looking face was found faster with 4 faces. Empty when one of the two is missing.",
            de: "rtF4 minus rtA4, auf eine Nachkommastelle gerundet (genau halbe Werte werden bei beiden Vorzeichen von null weg gerundet). Positiv: Das ärgerlich wirkende Gesicht wurde bei 4 Gesichtern schneller gefunden. Leer, wenn einer der beiden Werte fehlt.",
            unit: "ms"
        },
        diff8: {
            en: "rtF8 minus rtA8, computed as diff4, with 8 faces.",
            de: "rtF8 minus rtA8, berechnet wie diff4, bei 8 Gesichtern.",
            unit: "ms"
        },
        searchDiff: {
            en: "The mean of diff4 and diff8 (from the rounded values), rounded to one decimal in the same way. Positive: the angry-looking face was found faster on average. Empty unless all four medians rtF4, rtF8, rtA4 and rtA8 exist.",
            de: "Mittelwert von diff4 und diff8 (aus den gerundeten Werten), ebenso auf eine Nachkommastelle gerundet. Positiv: Das ärgerlich wirkende Gesicht wurde im Mittel schneller gefunden. Leer, außer wenn alle vier Mediane rtF4, rtF8, rtA4 und rtA8 vorliegen.",
            unit: "ms"
        },
        rtComplete: {
            en: "true when all four medians rtF4, rtF8, rtA4 and rtA8 exist (at least 5 valid answers in each), else false.",
            de: "true, wenn alle vier Mediane rtF4, rtF8, rtA4 und rtA8 vorliegen (jeweils mindestens 5 gültige Antworten), sonst false."
        },
        rtCounts: {
            en: `The number of ${EFS_VALID_RT.en} behind the medians, eight whole numbers separated by "|": target present F4|F8|A4|A8, then target absent F4|F8|A4|A8 (F friendly-looking, A angry-looking target face of the block, then the number of faces).`,
            de: `Die Zahl der ${EFS_VALID_RT.de} hinter den Medianen, acht ganze Zahlen, getrennt durch "|": Ziel vorhanden F4|F8|A4|A8, dann Ziel fehlt F4|F8|A4|A8 (F freundlich wirkendes, A ärgerlich wirkendes Zielgesicht des Blocks, dann die Zahl der Gesichter).`
        },
        rtAbsent: {
            en: `Median reaction times of the trials without the target (all faces neutral), per block target and number of faces, F4|F8|A4|A8, separated by "|": over the ${EFS_VALID_RT.en} (correct means "Absent"), each rounded to one decimal; x with fewer than 5 such answers. Never mixed with the trials with a target.`,
            de: `Mediane der Reaktionszeit der Durchgänge ohne Ziel (nur neutrale Gesichter), je Zielgesicht des Blocks und Zahl der Gesichter, F4|F8|A4|A8, getrennt durch "|": über die ${EFS_VALID_RT.de} (richtig heißt „Nicht vorhanden“), jeweils auf eine Nachkommastelle gerundet; x bei weniger als 5 solchen Antworten. Nie mit den Durchgängen mit Ziel vermischt.`
        },
        accByCell: {
            en: `Accuracy per cell: correct answers among the ${EFS_ELIGIBLE.en} of the cell, in percent with at most one decimal; no answer within 3 s counts as not correct. Eight values separated by "|" in the order PF4|PF8|PA4|PA8|AF4|AF8|AA4|AA8 (see eligibleByCell); x for a cell with fewer than 6 such trials.`,
            de: `Trefferquote je Zelle: richtige Antworten unter den ${EFS_ELIGIBLE.de} der Zelle, in Prozent mit höchstens einer Nachkommastelle; keine Antwort innerhalb von 3 s zählt als nicht richtig. Acht Werte, getrennt durch "|", in der Reihenfolge PF4|PF8|PA4|PA8|AF4|AF8|AA4|AA8 (siehe eligibleByCell); x für eine Zelle mit weniger als 6 solchen Durchgängen.`
        },
        accComplete: {
            en: "true when all eight cells of accByCell have a value (at least 6 technically valid, not premature trials each), else false.",
            de: "true, wenn alle acht Zellen von accByCell einen Wert haben (jeweils mindestens 6 technisch gültige, nicht verfrühte Durchgänge), sonst false."
        },
        eligibleByCell: {
            en: `The number of ${EFS_ELIGIBLE.en} per cell (the denominators of accByCell), ${EFS_EIGHT.en}.`,
            de: `Die Zahl der ${EFS_ELIGIBLE.de} je Zelle (die Nenner von accByCell), ${EFS_EIGHT.de}.`
        },
        correctByCell: {
            en: `The number of correct answers among them, ${EFS_EIGHT.en}.`,
            de: `Die Zahl der richtigen Antworten darunter, ${EFS_EIGHT.de}.`
        },
        missesByCell: {
            en: `Misses: ${EFS_ELIGIBLE.en} with the target present that were answered "Absent", ${EFS_FOUR.en}.`,
            de: `Verpasste Ziele: ${EFS_ELIGIBLE.de} mit vorhandenem Ziel, die mit „Nicht vorhanden“ beantwortet wurden, ${EFS_FOUR.de}.`
        },
        falseAlarmsByCell: {
            en: `False alarms: ${EFS_ELIGIBLE.en} without the target that were answered "Present", ${EFS_FOUR.en} (the block's target face and the number of faces).`,
            de: `Falsche Alarme: ${EFS_ELIGIBLE.de} ohne Ziel, die mit „Vorhanden“ beantwortet wurden, ${EFS_FOUR.de} (Zielgesicht des Blocks und Zahl der Gesichter).`
        },
        timeoutsByCell: {
            en: `The number of ${EFS_ELIGIBLE.en} without an answer within 3 s, ${EFS_EIGHT.en}.`,
            de: `Die Zahl der ${EFS_ELIGIBLE.de} ohne Antwort innerhalb von 3 s, ${EFS_EIGHT.de}.`
        },
        prematureCount: {
            en: "Number of technically valid main trials answered under 150 ms after the field appeared. They are never scored.",
            de: "Anzahl der technisch gültigen Hauptdurchgänge, die unter 150 ms nach Erscheinen des Feldes beantwortet wurden. Sie werden nie gewertet.",
            unit: "count"
        },
        technicalCount: {
            en: "Number of technically invalid main trials (the sum of invalidHidden, invalidGeometry and invalidDraw). They count neither as right nor as wrong and are never repeated.",
            de: "Anzahl der technisch ungültigen Hauptdurchgänge (die Summe von invalidHidden, invalidGeometry und invalidDraw). Sie zählen weder als richtig noch als falsch und werden nie wiederholt.",
            unit: "count"
        },
        invalidHidden: {
            en: "Number of main trials made invalid because the page was hidden between the fixation cross and the answer.",
            de: "Anzahl der Hauptdurchgänge, die ungültig wurden, weil die Seite zwischen Fixationskreuz und Antwort verborgen war.",
            unit: "count"
        },
        invalidGeometry: {
            en: "Number of main trials made invalid because the window width, the zoom, the pinch zoom, the orientation or the field changed between the field's onset and the answer.",
            de: "Anzahl der Hauptdurchgänge, die ungültig wurden, weil sich Fensterbreite, Zoom, Pinch-Zoom, Ausrichtung oder das Feld zwischen dem Erscheinen des Feldes und der Antwort änderten.",
            unit: "count"
        },
        invalidDraw: {
            en: "Number of main trials made invalid because the field was not complete before its onset (not exactly the planned faces at their positions, or not 320 by 320 CSS pixels) or its first frame interval was longer than 1.5 median frames.",
            de: "Anzahl der Hauptdurchgänge, die ungültig wurden, weil das Feld vor seinem Erscheinen nicht vollständig war (nicht genau die geplanten Gesichter an ihren Positionen oder nicht 320 mal 320 CSS-Pixel) oder sein erstes Bildintervall länger als 1,5 Median-Bilder war.",
            unit: "count"
        },
        earlyPresses: {
            en: "Number of presses before the field appeared, which were ignored. Main trials only; practice trials do not count.",
            de: "Anzahl der Eingaben vor dem Erscheinen des Feldes, die ignoriert wurden. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht.",
            unit: "count"
        },
        blurCount: {
            en: "Number of main trials during which the browser window lost the focus before the answer (each trial counted once). Recorded only; it never makes a trial invalid.",
            de: "Anzahl der Hauptdurchgänge, in denen das Browserfenster vor der Antwort den Fokus verlor (jeder Durchgang einmal gezählt). Nur aufgezeichnet; ein Durchgang wird dadurch nie ungültig.",
            unit: "count"
        },
        mainTrials: {
            en: "Number of main trials recorded, technically invalid ones included (64 in a complete run). Practice trials do not count.",
            de: "Anzahl der aufgezeichneten Hauptdurchgänge, technisch ungültige eingeschlossen (64 bei einem vollständigen Durchlauf). Übungsdurchgänge zählen nicht.",
            unit: "count"
        },
        ratingFriendly: {
            en: "The optional impression rating of the friendly-looking face at the end, 1 (\"very unfriendly\") to 5 (\"very friendly\"). Empty when the rating was skipped or not reached.",
            de: "Die freiwillige Einschätzung des freundlich wirkenden Gesichts am Ende, 1 („sehr unfreundlich“) bis 5 („sehr freundlich“). Leer, wenn die Einschätzung übersprungen oder nicht erreicht wurde."
        },
        ratingAngry: {
            en: "The same rating of the angry-looking face.",
            de: "Dieselbe Einschätzung des ärgerlich wirkenden Gesichts."
        },
        ratingOrder: {
            en: "The drawn order of the two ratings: \"FA\" the friendly-looking face first, \"AF\" the angry-looking face first. Empty without an end record.",
            de: "Die gezogene Reihenfolge der beiden Einschätzungen: \"FA\" zuerst das freundlich wirkende Gesicht, \"AF\" zuerst das ärgerlich wirkende. Leer ohne Abschlussdatensatz."
        },
        blockOrder: {
            en: "The target face of the four blocks: \"FAAF\" or \"AFFA\" (F friendly-looking, A angry-looking), from the server's assignment, or drawn at random when there is none.",
            de: "Das Zielgesicht der vier Blöcke: \"FAAF\" oder \"AFFA\" (F freundlich wirkend, A ärgerlich wirkend), aus der Zuteilung des Servers oder zufällig gezogen, wenn es keine gibt."
        },
        presentKey: {
            en: "The key of \"Present\" for the whole run: \"F\" (F key and the left answer field) or \"J\" (J key and the right answer field); the other key means \"Absent\". From the server's assignment, or drawn at random when there is none.",
            de: "Die Taste für „Vorhanden“ im ganzen Durchlauf: \"F\" (Taste F und das linke Antwortfeld) oder \"J\" (Taste J und das rechte Antwortfeld); die andere Taste bedeutet „Nicht vorhanden“. Aus der Zuteilung des Servers oder zufällig gezogen, wenn es keine gibt."
        },
        seed: {
            en: "The seed of the run's random plan (the positions, the trial order, the practice and the order of the ratings); with generatorVersion and blockOrder it rebuilds every trial. Empty without an end record.",
            de: "Der Startwert des zufälligen Plans des Durchlaufs (Positionen, Reihenfolge der Durchgänge, Übung und Reihenfolge der Einschätzungen); mit generatorVersion und blockOrder lässt sich jeder Durchgang rekonstruieren. Leer ohne Abschlussdatensatz."
        },
        generatorVersion: {
            en: "The version of the generator that drew the plan from the seed, \"efs-gen-1\" in this version.",
            de: "Die Version des Generators, der den Plan aus dem Startwert zog, in dieser Version \"efs-gen-1\"."
        },
        materialVersion: {
            en: "The version of the face drawings, \"efs-faces-1\" in this version.",
            de: "Die Version der Gesichterzeichnungen, in dieser Version \"efs-faces-1\"."
        },
        trialPlan: {
            en: "Two characters per main trial in the order shown, without separator: the positions used (E the four even, O the four odd positions, both with 4 faces; A all eight positions, 8 faces), then the target's position 0 to 7 on the circle (0 at the top, clockwise) or \"-\" without a target. Trials 1 to 16 are block 1, 17 to 32 block 2, and so on; the block's target face follows from blockOrder.",
            de: "Zwei Zeichen je Hauptdurchgang in der gezeigten Reihenfolge, ohne Trennzeichen: die belegten Positionen (E die vier geraden, O die vier ungeraden Positionen, beide mit 4 Gesichtern; A alle acht Positionen, 8 Gesichter), dann die Position des Ziels 0 bis 7 auf dem Kreis (0 oben, im Uhrzeigersinn) oder \"-\" ohne Ziel. Die Durchgänge 1 bis 16 sind Block 1, 17 bis 32 Block 2 und so weiter; das Zielgesicht des Blocks ergibt sich aus blockOrder."
        },
        responses: {
            en: "One character per main trial in the order shown, without separator: P \"Present\", N \"Absent\", x no answer within 3 s or a trial interrupted before the answer. A trial whose field failed the drawing check keeps its answer here.",
            de: "Ein Zeichen je Hauptdurchgang in der gezeigten Reihenfolge, ohne Trennzeichen: P „Vorhanden“, N „Nicht vorhanden“, x keine Antwort innerhalb von 3 s oder ein vor der Antwort unterbrochener Durchgang. Ein Durchgang, dessen Feld die Zeichenprüfung nicht bestand, behält hier seine Antwort."
        },
        validity: {
            en: "One character per main trial in the order shown, without separator: v a valid answer, p premature (under 150 ms), t no answer within 3 s, h page hidden, g window width, zoom, pinch zoom, orientation or the field changed, d the field not completely drawn or its first frame interval too long.",
            de: "Ein Zeichen je Hauptdurchgang in der gezeigten Reihenfolge, ohne Trennzeichen: v gültige Antwort, p verfrüht (unter 150 ms), t keine Antwort innerhalb von 3 s, h Seite verborgen, g Fensterbreite, Zoom, Pinch-Zoom, Ausrichtung oder das Feld geändert, d das Feld nicht vollständig gezeichnet oder sein erstes Bildintervall zu lang."
        },
        responseTimes: {
            en: "The reaction time per main trial in the order shown, whole ms from the frame that showed the complete field, separated by \"|\"; premature answers included; x without an answer and for every technically invalid trial.",
            de: "Die Reaktionszeit je Hauptdurchgang in der gezeigten Reihenfolge, in ganzen ms ab dem Bild, das das vollständige Feld zeigte, getrennt durch \"|\"; verfrühte Antworten eingeschlossen; x ohne Antwort und bei jedem technisch ungültigen Durchgang."
        },
        practiceCodes: {
            en: "The practice trials in the order shown, separated by \"|\", five characters each: the target face (F friendly-looking, A angry-looking), the positions used and the target's position as in trialPlan, the answer as in responses and the validity as in validity.",
            de: "Die Übungsdurchgänge in der gezeigten Reihenfolge, getrennt durch \"|\", je fünf Zeichen: das Zielgesicht (F freundlich wirkend, A ärgerlich wirkend), die belegten Positionen und die Position des Ziels wie bei trialPlan, die Antwort wie bei responses und die Gültigkeit wie bei validity."
        },
        frameMs: {
            en: "The measured frame duration in ms (the median of the frame intervals measured before the part; recorded only), rounded to two decimals; one value per part, separated by \"|\", in the order practice|block 1|block 2|block 3|block 4, from the last measurement before that part; x for a part without one.",
            de: "Die gemessene Bilddauer in ms (der Median der vor dem Teil gemessenen Bildintervalle; nur aufgezeichnet), auf zwei Nachkommastellen gerundet; ein Wert je Teil, getrennt durch \"|\", in der Reihenfolge Übung|Block 1|Block 2|Block 3|Block 4, aus der letzten Messung vor diesem Teil; x für einen Teil ohne Messung."
        },
        skipped: {
            en: "true when the student chose \"Skip task\" before any main trial was recorded, else false.",
            de: "true, wenn vor dem ersten aufgezeichneten Hauptdurchgang „Aufgabe überspringen“ gewählt wurde, sonst false."
        },
        skipPhase: {
            en: "Where \"Skip task\" was chosen: \"start\" the start screen, \"practice\" the practice, \"block1\" to \"block4\" the block the run would have continued with (its introduction, or a pause before or in it), \"ratings\" after all 64 main trials with only the ratings left. Empty when the task was not skipped.",
            de: "Wo „Aufgabe überspringen“ gewählt wurde: \"start\" der Startbildschirm, \"practice\" die Übung, \"block1\" bis \"block4\" der Block, mit dem der Durchlauf weitergegangen wäre (seine Einführung oder eine Pause davor oder darin), \"ratings\" nach allen 64 Hauptdurchgängen, als nur noch die Einschätzungen fehlten. Leer, wenn die Aufgabe nicht übersprungen wurde."
        },
        endedEarly: {
            en: "true when \"Skip task\" was chosen after at least one but fewer than all 64 main trials had been recorded, else false.",
            de: "true, wenn „Aufgabe überspringen“ gewählt wurde, nachdem mindestens ein, aber weniger als alle 64 Hauptdurchgänge aufgezeichnet waren, sonst false."
        },
        uiLanguage: {
            en: "The interface language of the page at the end of the run, as its language code (for instance \"en\" or \"de\"). Empty without an end record.",
            de: "Die Oberflächensprache der Seite am Ende des Durchlaufs, als Sprachcode (etwa \"en\" oder \"de\"). Leer ohne Abschlussdatensatz."
        },
        devicePixelRatio: {
            en: "The device's pixel ratio (device pixels per CSS pixel) at the end of the run, three decimals.",
            de: "Das Pixelverhältnis des Geräts (Gerätepixel je CSS-Pixel) am Ende des Durchlaufs, drei Nachkommastellen."
        },
        suspectCount: {
            en: "Always 0: premature answers are counted in prematureCount.",
            de: "Immer 0: Verfrühte Antworten stehen in prematureCount.",
            unit: "count"
        },
        timeoutRate: {
            en: "Always 0: missing answers are counted per cell in timeoutsByCell.",
            de: "Immer 0: Fehlende Antworten stehen je Zelle in timeoutsByCell.",
            unit: "percent"
        },
        repeat: {
            en: "true when this device had already begun the main trials of this task in the same session run (a reload, the back button), else false. The marker is set when the first main trial starts.",
            de: "true, wenn dieses Gerät die Hauptdurchgänge dieser Aufgabe im selben Sitzungsdurchlauf schon begonnen hatte (Neuladen, Zurück-Taste), sonst false. Die Markierung wird gesetzt, wenn der erste Hauptdurchgang beginnt."
        },
        qualityExclude: {
            en: "true when repeat is true (a repeated run stays out of the class figures), else false. A run ended early is not excluded by this column.",
            de: "true, wenn repeat true ist (ein wiederholter Durchlauf bleibt aus den Klassenwerten), sonst false. Ein vorzeitig beendeter Durchlauf wird durch diese Spalte nicht ausgeschlossen."
        }
    }
}

// --- emotional stroop ----------------------------------------------------------------

const ES_VALID_TIME = {
    en: "valid times: answers with the shown colour, technically valid, of 200 to 1800 ms (whole ms from the word's painted onset)",
    de: "gültige Zeiten: Antworten mit der gezeigten Farbe, technisch gültig, von 200 bis 1800 ms (ganze ms ab dem gezeichneten Beginn des Wortes)"
}
const ES_BY_BLOCK = {
    en: "per block, four whole numbers separated by \"|\" in the order the blocks were shown (block 1|2|3|4; which word set each block had follows from blockOrder); \"0|0|0|0\" without main trials",
    de: "je Block, vier ganze Zahlen, getrennt durch \"|\", in der gezeigten Reihenfolge der Blöcke (Block 1|2|3|4; welcher Wortsatz in welchem Block stand, ergibt sich aus blockOrder); \"0|0|0|0\" ohne Hauptdurchgänge"
}
const ES_TRIAL_CODE = {
    en: "each trial as one code: the word (0 to 5, its place in the block's word set of materialVersion; # for the practice string ####), the font colour (b blue, g green, o orange, v violet), the colour answered (same letters, \"-\" without an answer), the outcome (c the shown colour with a valid time, w another colour, f too fast under 200 ms, t no answer within 1800 ms, h page hidden, u another window in front) and, when answered, the time in whole ms",
    de: "jeder Durchgang als ein Code: das Wort (0 bis 5, sein Platz im Wortsatz des Blocks in materialVersion; # für die Übungszeichen ####), die Schriftfarbe (b Blau, g Grün, o Orange, v Violett), die geantwortete Farbe (dieselben Buchstaben, \"-\" ohne Antwort), das Ergebnis (c die gezeigte Farbe mit gültiger Zeit, w eine andere Farbe, f zu schnell unter 200 ms, t keine Antwort innerhalb von 1800 ms, h Seite verborgen, u ein anderes Fenster im Vordergrund) und, wenn geantwortet wurde, die Zeit in ganzen ms"
}

function esBlockMedian(set: string, kindEn: string, kindDe: string): ColumnDescription {
    return {
        en: `Median of the ${ES_VALID_TIME.en}, in the block with word set ${set} (${kindEn}), rounded to one decimal. Filled whether or not the block is evaluable. Empty without a valid time.`,
        de: `Median der ${ES_VALID_TIME.de}, im Block mit dem Wortsatz ${set} (${kindDe}), auf eine Nachkommastelle gerundet. Gefüllt, gleich ob der Block auswertbar ist. Leer ohne gültige Zeit.`,
        unit: "ms"
    }
}

function esTrialsBlock(position: number): ColumnDescription {
    return {
        en: `The trials of block ${position} (in the order shown), separated by "|", ${ES_TRIAL_CODE.en}. When the run ended before the block was finished, the planned trials not shown follow as word, colour and "." (for instance "1g."); empty when the main part never started.`,
        de: `Die Durchgänge von Block ${position} (in der gezeigten Reihenfolge), getrennt durch "|", ${ES_TRIAL_CODE.de}. Endete der Durchlauf vor dem Ende des Blocks, folgen die geplanten, nicht gezeigten Durchgänge als Wort, Farbe und "." (etwa "1g."); leer, wenn der Hauptteil nie begann.`
    }
}

const EMOTIONAL_STROOP: TaskColumnDescriptions = {
    version: "1.0",
    source: {
        file: "emotionalStroopLogic.ts",
        functions: [
            "computeEmotionalStroopSummary",
            "esBlockStats",
            "classifyEsTrial",
            "esMedian",
            "round1",
            "mean2",
            "inputModeOf",
            "OUTCOME_CODES",
            "colourCode",
            "encodeEsTrial",
            "encodeEsPlanned",
            "parseEsBlockOrder"
        ],
        fingerprint: "06a0d42d"
    },
    columns: {
        language: {
            en: "The word lists of the run: \"de\" German, \"en\" English.",
            de: "Die Wortlisten des Durchlaufs: \"de\" deutsch, \"en\" englisch."
        },
        materialVersion: {
            en: "The version of the word lists: \"estroop-de-1\" or \"estroop-en-1\".",
            de: "Die Version der Wortlisten: \"estroop-de-1\" oder \"estroop-en-1\"."
        },
        blockOrder: {
            en: "The word sets of the four blocks in the order shown: \"E1-N1-N2-E2\", \"N1-E1-E2-N2\", \"E2-N2-N1-E1\" or \"N2-E2-E1-N1\" (E1 and E2 the negative word sets, N1 and N2 the neutral ones). From the server's assignment, or drawn at random when there is none.",
            de: "Die Wortsätze der vier Blöcke in der gezeigten Reihenfolge: \"E1-N1-N2-E2\", \"N1-E1-E2-N2\", \"E2-N2-N1-E1\" oder \"N2-E2-E1-N1\" (E1 und E2 die negativen Wortsätze, N1 und N2 die neutralen). Aus der Zuteilung des Servers oder zufällig gezogen, wenn es keine gibt."
        },
        orderSeed: {
            en: "The seed of the run's random orders (both prepared practice rounds and the order of the 24 trials within each block); with blockOrder and language it rebuilds them. Empty without a valid seed in the end record.",
            de: "Der Startwert der zufälligen Reihenfolgen des Durchlaufs (beide vorbereiteten Übungsrunden und die Reihenfolge der 24 Durchgänge in jedem Block); mit blockOrder und language lassen sie sich rekonstruieren. Leer ohne gültigen Startwert im Abschlussdatensatz."
        },
        inputMode: {
            en: "How the main trials were answered: \"key\", \"touch\" (a pen counts as touch), \"mouse\" or \"assistive\" when every answer came that way, \"mixed\" when more than one way was used. Empty without an answer. Since November 2026 an activation by assistive technology is recorded as a key press, so \"assistive\" no longer occurs.",
            de: "Wie die Hauptdurchgänge beantwortet wurden: \"key\" (Taste), \"touch\" (ein Stift zählt als Touch), \"mouse\" (Maus) oder \"assistive\" (assistive Technik), wenn jede Antwort so kam, \"mixed\", wenn mehr als ein Weg genutzt wurde. Leer ohne Antwort. Seit November 2026 wird eine Auslösung durch Hilfstechnik als Tastendruck aufgezeichnet, \"assistive\" kommt dann nicht mehr vor."
        },
        skipped: {
            en: "true when the student chose \"Skip today\" at the colour check before the practice, else false.",
            de: "true, wenn bei der Farbprüfung vor der Übung „Heute überspringen“ gewählt wurde, sonst false."
        },
        aborted: {
            en: "true when the student confirmed \"End task\", else false.",
            de: "true, wenn „Aufgabe beenden“ bestätigt wurde, sonst false."
        },
        abortPhase: {
            en: "Where \"End task\" was confirmed: \"practice\" during the practice, \"afterPractice\" on the screen after a practice round, \"main\" during the main part, \"blockPause\" in a pause between blocks. Empty unless aborted is true.",
            de: "Wo „Aufgabe beenden“ bestätigt wurde: \"practice\" während der Übung, \"afterPractice\" auf dem Bildschirm nach einer Übungsrunde, \"main\" im Hauptteil, \"blockPause\" in einer Pause zwischen den Blöcken. Leer, außer wenn aborted true ist."
        },
        complete: {
            en: "true when the run was neither skipped nor ended with \"End task\" and all 96 main trials (24 in each of the four blocks) were recorded, else false.",
            de: "true, wenn der Durchlauf weder übersprungen noch mit „Aufgabe beenden“ beendet wurde und alle 96 Hauptdurchgänge (24 in jedem der vier Blöcke) aufgezeichnet sind, sonst false."
        },
        mainTrials: {
            en: "Number of main trials recorded, technically invalid ones included (96 in a complete run). Practice trials do not count.",
            de: "Anzahl der aufgezeichneten Hauptdurchgänge, technisch ungültige eingeschlossen (96 bei einem vollständigen Durchlauf). Übungsdurchgänge zählen nicht.",
            unit: "count"
        },
        repeat: {
            en: "true when this device had already begun the main part of this task in the same session run (a reload, the back button), else false. The marker is set when the first main word appears.",
            de: "true, wenn dieses Gerät den Hauptteil dieser Aufgabe im selben Sitzungsdurchlauf schon begonnen hatte (Neuladen, Zurück-Taste), sonst false. Die Markierung wird gesetzt, wenn das erste Wort des Hauptteils erscheint."
        },
        qualityExclude: {
            en: "true when repeat is true (a repeated run stays out of the class results), else false.",
            de: "true, wenn repeat true ist (ein wiederholter Durchlauf bleibt aus den Klassenergebnissen), sonst false."
        },
        contrastMs: {
            en: "negMs minus neuMs (from the rounded values), rounded to one decimal. Positive: colour responses were slower with the negative words. Empty when contrastReason has a value.",
            de: "negMs minus neuMs (aus den gerundeten Werten), auf eine Nachkommastelle gerundet. Positiv: Die Farbreaktionen waren bei den negativen Wörtern langsamer. Leer, wenn contrastReason einen Wert hat.",
            unit: "ms"
        },
        negMs: {
            en: "The mean of medE1 and medE2, rounded to one decimal: the negative words. Empty when contrastReason has a value.",
            de: "Mittelwert von medE1 und medE2, auf eine Nachkommastelle gerundet: die negativen Wörter. Leer, wenn contrastReason einen Wert hat.",
            unit: "ms"
        },
        neuMs: {
            en: "The mean of medN1 and medN2, rounded to one decimal: the neutral words. Empty when contrastReason has a value.",
            de: "Mittelwert von medN1 und medN2, auf eine Nachkommastelle gerundet: die neutralen Wörter. Leer, wenn contrastReason einen Wert hat.",
            unit: "ms"
        },
        contrastReason: {
            en: "Why contrastMs is empty; empty when it has a value. The first that applies: \"skipped\" the task was skipped; \"aborted\" it was ended with \"End task\"; \"incomplete\" not all 96 main trials were recorded; \"blockAccuracy\" a block has fewer than 18 of its 24 trials answered with the shown colour (too fast answers count, wrong answers, timeouts and technical trials stay in the 24); \"blockRt\" a block has fewer than 12 valid times (answers with the shown colour, technically valid, 200 to 1800 ms) or no median.",
            de: "Warum contrastMs leer ist; leer, wenn es einen Wert hat. Der erste zutreffende Grund: \"skipped\" die Aufgabe wurde übersprungen; \"aborted\" sie wurde mit „Aufgabe beenden“ beendet; \"incomplete\" nicht alle 96 Hauptdurchgänge sind aufgezeichnet; \"blockAccuracy\" ein Block hat weniger als 18 seiner 24 Durchgänge mit der gezeigten Farbe beantwortet (zu schnelle Antworten zählen, falsche Antworten, Zeitüberschreitungen und technische Durchgänge bleiben in den 24); \"blockRt\" ein Block hat weniger als 12 gültige Zeiten (Antworten mit der gezeigten Farbe, technisch gültig, 200 bis 1800 ms) oder keinen Median."
        },
        medE1: esBlockMedian("E1", "negative words", "negative Wörter"),
        medE2: esBlockMedian("E2", "negative words", "negative Wörter"),
        medN1: esBlockMedian("N1", "neutral words", "neutrale Wörter"),
        medN2: esBlockMedian("N2", "neutral words", "neutrale Wörter"),
        errNegPct: {
            en: "Error rate of the negative words (blocks E1 and E2): trials answered with another colour (too fast ones included) or not answered within 1800 ms, divided by the technically valid trials of these blocks, in percent, rounded to one decimal. Only for a complete run; empty otherwise or without a technically valid trial.",
            de: "Fehlerrate der negativen Wörter (Blöcke E1 und E2): Durchgänge, die mit einer anderen Farbe (zu schnelle eingeschlossen) oder nicht innerhalb von 1800 ms beantwortet wurden, geteilt durch die technisch gültigen Durchgänge dieser Blöcke, in Prozent, auf eine Nachkommastelle gerundet. Nur bei einem vollständigen Durchlauf; sonst oder ohne technisch gültigen Durchgang leer.",
            unit: "percent"
        },
        errNeuPct: {
            en: "The same for the neutral words (blocks N1 and N2).",
            de: "Dasselbe für die neutralen Wörter (Blöcke N1 und N2).",
            unit: "percent"
        },
        correctByBlock: {
            en: `The number of trials answered with the shown colour, at any time (too fast ones included), ${ES_BY_BLOCK.en}.`,
            de: `Die Zahl der mit der gezeigten Farbe beantworteten Durchgänge, gleich zu welcher Zeit (zu schnelle eingeschlossen), ${ES_BY_BLOCK.de}.`
        },
        validByBlock: {
            en: `The number of ${ES_VALID_TIME.en}, ${ES_BY_BLOCK.en}.`,
            de: `Die Zahl der ${ES_VALID_TIME.de}, ${ES_BY_BLOCK.de}.`
        },
        wrongByBlock: {
            en: `The number of technically valid trials answered with another colour within 1800 ms (too fast ones included), ${ES_BY_BLOCK.en}.`,
            de: `Die Zahl der technisch gültigen Durchgänge, die innerhalb von 1800 ms mit einer anderen Farbe beantwortet wurden (zu schnelle eingeschlossen), ${ES_BY_BLOCK.de}.`
        },
        timeoutByBlock: {
            en: `The number of technically valid trials without an answer within 1800 ms, ${ES_BY_BLOCK.en}.`,
            de: `Die Zahl der technisch gültigen Durchgänge ohne Antwort innerhalb von 1800 ms, ${ES_BY_BLOCK.de}.`
        },
        fastByBlock: {
            en: `The number of technically valid trials answered under 200 ms, with whatever colour, ${ES_BY_BLOCK.en}.`,
            de: `Die Zahl der technisch gültigen Durchgänge, die unter 200 ms beantwortet wurden, gleich mit welcher Farbe, ${ES_BY_BLOCK.de}.`
        },
        technicalByBlock: {
            en: `The number of technically invalid trials (page hidden or another window in front between the fixation cross and the answer), ${ES_BY_BLOCK.en}.`,
            de: `Die Zahl der technisch ungültigen Durchgänge (Seite verborgen oder ein anderes Fenster im Vordergrund zwischen Fixationskreuz und Antwort), ${ES_BY_BLOCK.de}.`
        },
        techHidden: {
            en: "Number of main trials made invalid because the page was hidden between the fixation cross and the answer (a window switch followed at once by the page being hidden counts here). They are not shown again.",
            de: "Anzahl der Hauptdurchgänge, die ungültig wurden, weil die Seite zwischen Fixationskreuz und Antwort verborgen war (ein Fensterwechsel, auf den sofort das Verbergen der Seite folgte, zählt hier). Sie werden nicht wiederholt.",
            unit: "count"
        },
        techBlur: {
            en: "Number of main trials made invalid because another window came to the front between the fixation cross and the answer. They are not shown again.",
            de: "Anzahl der Hauptdurchgänge, die ungültig wurden, weil zwischen Fixationskreuz und Antwort ein anderes Fenster in den Vordergrund kam. Sie werden nicht wiederholt.",
            unit: "count"
        },
        earlyPresses: {
            en: "Number of presses before the word was painted, which were ignored. Main trials only; practice trials do not count.",
            de: "Anzahl der Eingaben, bevor das Wort gezeichnet war, die ignoriert wurden. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht.",
            unit: "count"
        },
        practiceRounds: {
            en: "Number of practice rounds of 12 trials started (1, or 2 after a repeat; 0 when the task was skipped before the practice).",
            de: "Anzahl der begonnenen Übungsrunden zu 12 Durchgängen (1, oder 2 nach einer Wiederholung; 0, wenn die Aufgabe vor der Übung übersprungen wurde).",
            unit: "count"
        },
        practiceCorrect: {
            en: "Per finished practice round, the number of trials answered with the shown colour, at any time (an interrupted practice trial is shown again and only its last attempt counts), separated by \"|\" (for instance \"9\" or \"7|10\"). Empty when no round was finished.",
            de: "Je beendeter Übungsrunde die Zahl der mit der gezeigten Farbe beantworteten Durchgänge, gleich zu welcher Zeit (ein unterbrochener Übungsdurchgang wird wiederholt und nur sein letzter Versuch zählt), getrennt durch \"|\" (etwa \"9\" oder \"7|10\"). Leer, wenn keine Runde beendet wurde."
        },
        practicePassed: {
            en: "true when at least one finished practice round had 9 or more of its 12 trials answered with the shown colour, else false. The main part follows in either case.",
            de: "true, wenn mindestens eine beendete Übungsrunde 9 oder mehr ihrer 12 Durchgänge mit der gezeigten Farbe beantwortet hatte, sonst false. Der Hauptteil folgt in beiden Fällen."
        },
        durationSec: {
            en: "Seconds from the start of the main part to the end of the run, pauses included, whole seconds. Empty when the main part never started.",
            de: "Sekunden vom Beginn des Hauptteils bis zum Ende des Durchlaufs, Pausen eingeschlossen, in ganzen Sekunden. Leer, wenn der Hauptteil nie begann."
        },
        trialsPractice: {
            en: `The practice trials: the rounds separated by "/", within a round the trials in position order separated by "|", ${ES_TRIAL_CODE.en}. An interrupted practice trial appears only with its last attempt.`,
            de: `Die Übungsdurchgänge: die Runden getrennt durch "/", innerhalb einer Runde die Durchgänge in der Reihenfolge ihrer Position, getrennt durch "|", ${ES_TRIAL_CODE.de}. Ein unterbrochener Übungsdurchgang erscheint nur mit seinem letzten Versuch.`
        },
        trialsB1: esTrialsBlock(1),
        trialsB2: esTrialsBlock(2),
        trialsB3: esTrialsBlock(3),
        trialsB4: esTrialsBlock(4),
        suspectCount: {
            en: "Always 0: too fast answers are counted per block in fastByBlock.",
            de: "Immer 0: Zu schnelle Antworten stehen je Block in fastByBlock.",
            unit: "count"
        },
        timeoutRate: {
            en: "Always 0: missing answers are counted per block in timeoutByBlock.",
            de: "Immer 0: Fehlende Antworten stehen je Block in timeoutByBlock.",
            unit: "percent"
        }
    }
}

// --- emotional word memory -----------------------------------------------------------

const EWM_EXACT = {
    en: "Recalled exactly: a typed entry equal to the word after ignoring case, outer spaces and outer punctuation, with ä/ae, ö/oe, ü/ue and ß/ss alike (no typo tolerance, no similar words).",
    de: "Exakt erinnert: ein getippter Eintrag, der dem Wort gleicht, wenn Groß- und Kleinschreibung, äußere Leerzeichen und äußere Satzzeichen nicht zählen und ä/ae, ö/oe, ü/ue und ß/ss als gleich gelten (keine Tippfehlertoleranz, keine ähnlichen Wörter)."
}
const EWM_NO_RECALL = {
    en: "Empty when there is no finished main recall (the task was skipped or ended with \"End task\").",
    de: "Leer, wenn es keinen beendeten Hauptabruf gibt (die Aufgabe wurde übersprungen oder mit „Aufgabe beenden“ beendet)."
}

function ewmRecalled(groupEn: string, groupDe: string): ColumnDescription {
    return {
        en: `Number of the 12 ${groupEn} recalled exactly in the main recall, 0 to 12. ${EWM_EXACT.en} A finished recall without any word gives 0. ${EWM_NO_RECALL.en}`,
        de: `Anzahl der 12 ${groupDe}, die im Hauptabruf exakt erinnert wurden, 0 bis 12. ${EWM_EXACT.de} Ein beendeter Abruf ohne ein Wort ergibt 0. ${EWM_NO_RECALL.de}`,
        unit: "count"
    }
}

function ewmPct(countColumn: string): ColumnDescription {
    return {
        en: `${countColumn} divided by 12, times 100, in percent with two decimals (for instance 33.33). ${EWM_NO_RECALL.en}`,
        de: `${countColumn} geteilt durch 12, mal 100, in Prozent mit zwei Nachkommastellen (etwa 33.33). ${EWM_NO_RECALL.de}`,
        unit: "percent"
    }
}

function ewmDiff(minuend: string, subtrahend: string, positiveEn: string, positiveDe: string, extraEn: string, extraDe: string): ColumnDescription {
    return {
        en: `(${minuend} minus ${subtrahend}) divided by 12, times 100, in percentage points with two decimals (from the counts, not from the rounded percentages). Positive: ${positiveEn}.${extraEn} ${EWM_NO_RECALL.en}`,
        de: `(${minuend} minus ${subtrahend}) geteilt durch 12, mal 100, in Prozentpunkten mit zwei Nachkommastellen (aus den Anzahlen, nicht aus den gerundeten Prozentwerten). Positiv: ${positiveDe}.${extraDe} ${EWM_NO_RECALL.de}`,
        unit: "points"
    }
}

const EMOTIONAL_WORD_MEMORY: TaskColumnDescriptions = {
    version: "1.0",
    source: {
        file: "emotionalWordMemoryLogic.ts",
        functions: [
            "computeEwmSummary",
            "ewmPercent",
            "ewmPoints",
            "round2",
            "finiteOr",
            "parityOfDigit",
            "parityOfSide",
            "buildEwmRecallRecord",
            "EWM_PERMUTATIONS",
            "buildEwmList",
            "basePositionOf",
            "drawBlockPerms",
            "formatBlockPerms",
            "parseBlockPerms",
            "isEwmOffset",
            "ewmOffsetFrom",
            "ewmLoadSeed",
            "wordsShownAt",
            "splitEntryText"
        ],
        shared: [{ file: "freeRecallLogic.ts", functions: ["normalizeEntry", "scoreFreeRecall"] }],
        fingerprint: "aba586af"
    },
    columns: {
        language: {
            en: "The word list of the run: \"de\" German, \"en\" English.",
            de: "Die Wortliste des Durchlaufs: \"de\" deutsch, \"en\" englisch."
        },
        materialVersion: {
            en: "The version of the word list: \"ewm-de-own-v1\" or \"ewm-en-own-v1\".",
            de: "Die Version der Wortliste: \"ewm-de-own-v1\" oder \"ewm-en-own-v1\"."
        },
        generatorVersion: {
            en: "The version of the rule that builds the study list from offset and blockPerms, \"ewm-list-1\" in this version.",
            de: "Die Version der Regel, die die Lernliste aus offset und blockPerms baut, in dieser Version \"ewm-list-1\"."
        },
        offset: {
            en: "The joint cyclic offset of the study list, as text \"0\" to \"11\": the list has twelve triplets, and triplet b (counted from 0) holds word number (b + offset) modulo 12 of each of the three groups in their base order. From the server's assignment, or drawn at random when there is none. \"0\" also when the end record holds no valid offset.",
            de: "Der gemeinsame zyklische Versatz der Lernliste, als Text \"0\" bis \"11\": Die Liste hat zwölf Dreiergruppen, und Dreiergruppe b (ab 0 gezählt) enthält Wort Nummer (b + offset) modulo 12 jeder der drei Gruppen in ihrer Grundreihenfolge. Aus der Zuteilung des Servers oder zufällig gezogen, wenn es keine gibt. \"0\" auch, wenn der Abschlussdatensatz keinen gültigen Versatz enthält."
        },
        orderSeed: {
            en: "The seed from which blockPerms was drawn (kept in the browser tab during a session, so re-entering in the same tab rebuilds the same list). Empty without a valid seed in the end record.",
            de: "Der Startwert, aus dem blockPerms gezogen wurde (im Browser-Tab während einer Sitzung gespeichert, sodass ein erneuter Einstieg im selben Tab dieselbe Liste ergibt). Leer ohne gültigen Startwert im Abschlussdatensatz."
        },
        blockPerms: {
            en: "The order of the three groups within each of the twelve triplets of the study list, twelve digits separated by \"|\": 0 negative, tool, mixed; 1 negative, mixed, tool; 2 tool, negative, mixed; 3 tool, mixed, negative; 4 mixed, negative, tool; 5 mixed, tool, negative. Empty when the end record holds no valid value.",
            de: "Die Reihenfolge der drei Gruppen in jeder der zwölf Dreiergruppen der Lernliste, zwölf Ziffern, getrennt durch \"|\": 0 negativ, Werkzeug, gemischt; 1 negativ, gemischt, Werkzeug; 2 Werkzeug, negativ, gemischt; 3 Werkzeug, gemischt, negativ; 4 gemischt, negativ, Werkzeug; 5 gemischt, Werkzeug, negativ. Leer, wenn der Abschlussdatensatz keinen gültigen Wert enthält."
        },
        negRecalled: ewmRecalled("negative (threat) words", "negativen Wörter (Bedrohung)"),
        toolRecalled: ewmRecalled("neutral tool words (one theme)", "neutralen Werkzeugwörter (ein Thema)"),
        mixedRecalled: ewmRecalled("unrelated neutral words (mixed)", "neutralen Wörter ohne gemeinsames Thema (gemischt)"),
        negPct: ewmPct("negRecalled"),
        toolPct: ewmPct("toolRecalled"),
        mixedPct: ewmPct("mixedRecalled"),
        diffNegTool: ewmDiff("negRecalled", "toolRecalled", "more negative words than tool words were recalled", "Es wurden mehr negative Wörter als Werkzeugwörter erinnert", " The main contrast of the task.", " Der Hauptvergleich der Aufgabe."),
        diffNegMixed: ewmDiff("negRecalled", "mixedRecalled", "more negative words than mixed words were recalled", "Es wurden mehr negative als gemischte Wörter erinnert", " A descriptive comparison.", " Ein beschreibender Vergleich."),
        diffToolMixed: ewmDiff("toolRecalled", "mixedRecalled", "more tool words than mixed words were recalled", "Es wurden mehr Werkzeugwörter als gemischte Wörter erinnert", " A descriptive comparison.", " Ein beschreibender Vergleich."),
        hitsBase: {
            en: `Per word of the list, 1 recalled exactly or 0 not, 36 values separated by "|" in the base order of the material: N1 to N12 the negative words, T1 to T12 the tool words, M1 to M12 the mixed words (not the order shown). ${EWM_NO_RECALL.en}`,
            de: `Je Wort der Liste 1 exakt erinnert oder 0 nicht, 36 Werte, getrennt durch "|", in der Grundreihenfolge des Materials: N1 bis N12 die negativen Wörter, T1 bis T12 die Werkzeugwörter, M1 bis M12 die gemischten Wörter (nicht die gezeigte Reihenfolge). ${EWM_NO_RECALL.de}`
        },
        entries: {
            en: `The accepted entries of the main recall in the order they were entered (at most 40), separated by "|", without the typed text: the kind (h a word of the list, followed by its place 1 to 36 in hitsBase; i one of the two practice words; u an unknown word), "@" and the seconds since the recall began, one decimal (for instance "h3@4.2|u@7.9"). ${EWM_NO_RECALL.en}`,
            de: `Die angenommenen Einträge des Hauptabrufs in der Reihenfolge der Eingabe (höchstens 40), getrennt durch "|", ohne den getippten Text: die Art (h ein Wort der Liste, gefolgt von seinem Platz 1 bis 36 in hitsBase; i eines der beiden Übungswörter; u ein unbekanntes Wort), "@" und die Sekunden seit Beginn des Abrufs, eine Nachkommastelle (etwa "h3@4.2|u@7.9"). ${EWM_NO_RECALL.de}`
        },
        entryCount: {
            en: `Number of accepted entries in the main recall (one word each, at most 40). ${EWM_NO_RECALL.en}`,
            de: `Anzahl der angenommenen Einträge im Hauptabruf (je ein Wort, höchstens 40). ${EWM_NO_RECALL.de}`,
            unit: "count"
        },
        unknownEntries: {
            en: `Number of accepted entries that match neither a word of the list nor a practice word. ${EWM_NO_RECALL.en}`,
            de: `Anzahl der angenommenen Einträge, die weder einem Wort der Liste noch einem Übungswort entsprechen. ${EWM_NO_RECALL.de}`,
            unit: "count"
        },
        practiceWordEntries: {
            en: `Number of accepted entries equal to one of the two practice words (counted apart, never as recalled). ${EWM_NO_RECALL.en}`,
            de: `Anzahl der angenommenen Einträge, die einem der beiden Übungswörter entsprechen (gesondert gezählt, nie als erinnert). ${EWM_NO_RECALL.de}`,
            unit: "count"
        },
        repetitions: {
            en: `Number of entries refused because the same word (after the same normalisation) was already in the list, including such parts of the field's text at the end. ${EWM_NO_RECALL.en}`,
            de: `Anzahl der Einträge, die abgelehnt wurden, weil dasselbe Wort (nach derselben Normalisierung) schon in der Liste stand, einschließlich solcher Teile des Feldtextes am Ende. ${EWM_NO_RECALL.de}`,
            unit: "count"
        },
        invalidRemainder: {
            en: `Number of parts of the text left in the input field at the end (split at commas, semicolons and line breaks) that were not accepted as one word: several words, more than 40 characters, or the limit of 40 entries reached. Not scored. ${EWM_NO_RECALL.en}`,
            de: `Anzahl der Teile des am Ende im Eingabefeld stehenden Textes (an Kommas, Semikolons und Zeilenumbrüchen getrennt), die nicht als ein Wort angenommen wurden: mehrere Wörter, mehr als 40 Zeichen oder die Grenze von 40 Einträgen erreicht. Nicht gewertet. ${EWM_NO_RECALL.de}`,
            unit: "count"
        },
        recallMs: {
            en: `The actual duration of the main recall: 90000 when the time ran out, the measured time when "Finish recall" was confirmed earlier. ${EWM_NO_RECALL.en}`,
            de: `Die tatsächliche Dauer des Hauptabrufs: 90000, wenn die Zeit ablief, die gemessene Zeit, wenn „Abruf abschließen“ früher bestätigt wurde. ${EWM_NO_RECALL.de}`,
            unit: "ms"
        },
        recallEndedEarly: {
            en: "true when the main recall was ended before the 90 s with a confirmed \"Finish recall\" (and the run was neither skipped nor ended with \"End task\"), else false.",
            de: "true, wenn der Hauptabruf vor Ablauf der 90 s mit bestätigtem „Abruf abschließen“ beendet wurde (und der Durchlauf weder übersprungen noch mit „Aufgabe beenden“ beendet wurde), sonst false."
        },
        recallConfirmed: {
            en: "true when the main recall ended, by the time or a confirmed \"Finish recall\", and the run was neither skipped nor ended with \"End task\", else false. A finished recall without any word counts.",
            de: "true, wenn der Hauptabruf endete, durch Zeitablauf oder bestätigtes „Abruf abschließen“, und der Durchlauf weder übersprungen noch mit „Aufgabe beenden“ beendet wurde, sonst false. Ein beendeter Abruf ohne ein Wort zählt."
        },
        recallHiddenCount: {
            en: "Number of times the page was hidden during the main recall. Recorded only; the time kept running. 0 without a finished recall.",
            de: "Wie oft die Seite während des Hauptabrufs verborgen war. Nur aufgezeichnet; die Zeit lief weiter. 0 ohne beendeten Abruf.",
            unit: "count"
        },
        parityAnswered: {
            en: "Number of the 10 digits of the even/odd task that got an answer within their 3 s (the first answer counts). 0 when the digit task was not finished. Not scored.",
            de: "Anzahl der 10 Ziffern der Gerade-ungerade-Aufgabe, die innerhalb ihrer 3 s eine Antwort erhielten (die erste Antwort zählt). 0, wenn die Ziffernaufgabe nicht beendet wurde. Nicht gewertet.",
            unit: "count"
        },
        parityCorrect: {
            en: "Number of those digits answered correctly (even on the left or F, odd on the right or J). Not scored.",
            de: "Anzahl dieser Ziffern, die richtig beantwortet wurden (gerade links oder F, ungerade rechts oder J). Nicht gewertet.",
            unit: "count"
        },
        studyComplete: {
            en: "true when all 36 words of the study list got a frame on screen without an interruption of the list, else false. Also false whenever studyInterrupted is true, so an interruption of the digits makes it false although the list itself was complete.",
            de: "true, wenn alle 36 Wörter der Lernliste ohne Unterbrechung der Liste ein Bild auf dem Bildschirm hatten, sonst false. Auch false, wann immer studyInterrupted true ist; eine Unterbrechung der Ziffern macht es also false, obwohl die Liste selbst vollständig war."
        },
        studyInterrupted: {
            en: "true when the study list or the digit task was interrupted (the page hidden, or a timer so late that a word or a digit never came on screen) in a run that was neither skipped nor ended with \"End task\", else false. The list is not shown again; such a run stays out of the class figures.",
            de: "true, wenn die Lernliste oder die Ziffernaufgabe unterbrochen wurde (die Seite verborgen oder ein Timer so spät, dass ein Wort oder eine Ziffer nie auf dem Bildschirm erschien), in einem Durchlauf, der weder übersprungen noch mit „Aufgabe beenden“ beendet wurde, sonst false. Die Liste wird nicht wiederholt; ein solcher Durchlauf bleibt aus den Klassenwerten."
        },
        interruptPhase: {
            en: "Where the first interruption happened: \"fixation\" before the first word, \"list\" during the words, \"digits\" during the digit task. Empty unless studyInterrupted is true.",
            de: "Wo die erste Unterbrechung geschah: \"fixation\" vor dem ersten Wort, \"list\" während der Wörter, \"digits\" während der Ziffernaufgabe. Leer, außer wenn studyInterrupted true ist."
        },
        interruptReason: {
            en: "Why: \"hidden\" the page was hidden, \"timing\" a timer came so late that a word or a digit never appeared. Empty unless studyInterrupted is true.",
            de: "Warum: \"hidden\" die Seite war verborgen, \"timing\" ein Timer kam so spät, dass ein Wort oder eine Ziffer nie erschien. Leer, außer wenn studyInterrupted true ist."
        },
        wordsShown: {
            en: "Number of study words that had appeared (0 to 36); 36 for a complete list.",
            de: "Anzahl der Lernwörter, die erschienen waren (0 bis 36); 36 bei einer vollständigen Liste.",
            unit: "count"
        },
        studyWordMsMedian: {
            en: "The median measured time on screen of the study words (from the frame that showed a word to the frame that showed the blank after it; planned 1200 ms), one decimal. Empty without such a measurement.",
            de: "Der Median der gemessenen Anzeigedauer der Lernwörter (vom Bild, das ein Wort zeigte, bis zum Bild mit der Lücke danach; geplant 1200 ms), eine Nachkommastelle. Leer ohne solche Messung.",
            unit: "ms"
        },
        studyOnsetDriftMs: {
            en: "The largest deviation of a study word's first frame from its planned onset on the list's fixed schedule, one decimal. Empty without a measurement.",
            de: "Die größte Abweichung des ersten Bildes eines Lernwortes von seinem geplanten Beginn im festen Zeitplan der Liste, eine Nachkommastelle. Leer ohne Messung.",
            unit: "ms"
        },
        blurCount: {
            en: "Number of times the browser window lost the focus during the study list or the digit task. Counted only; it never interrupts the run.",
            de: "Wie oft das Browserfenster während der Lernliste oder der Ziffernaufgabe den Fokus verlor. Nur gezählt; der Durchlauf wird dadurch nie unterbrochen.",
            unit: "count"
        },
        endPauses: {
            en: "Number of times \"End task\" was opened during the study list or the digit task and then \"Continue the task\" was chosen: the list or the digits waited at a word or digit boundary and went on, without missing one. The run stays valid.",
            de: "Wie oft während der Lernliste oder der Ziffernaufgabe „Aufgabe beenden“ geöffnet und dann „Aufgabe fortsetzen“ gewählt wurde: Liste oder Ziffern warteten an einer Wort- oder Zifferngrenze und gingen weiter, ohne eines auszulassen. Der Durchlauf bleibt gültig.",
            unit: "count"
        },
        complete: {
            en: "true when the main recall was finished (recallConfirmed), all 36 words were shown and neither the list nor the digits were interrupted, else false.",
            de: "true, wenn der Hauptabruf beendet wurde (recallConfirmed), alle 36 Wörter gezeigt wurden und weder Liste noch Ziffern unterbrochen wurden, sonst false."
        },
        skipped: {
            en: "true when the student chose \"Skip task\" on the start screen, else false.",
            de: "true, wenn auf dem Startbildschirm „Aufgabe überspringen“ gewählt wurde, sonst false."
        },
        aborted: {
            en: "true when the student confirmed \"End task\" (and did not skip), else false. Such a run has no recall values.",
            de: "true, wenn „Aufgabe beenden“ bestätigt wurde (und nicht übersprungen wurde), sonst false. Ein solcher Durchlauf hat keine Abrufwerte."
        },
        abortPhase: {
            en: "Where \"End task\" was confirmed: \"practice\" during the practice, \"practiceDone\" on the screen after the practice, \"list\" during the study list, \"listInterrupted\" on the screen after an interrupted list, \"digits\" during the digit task, \"digitsInterrupted\" on the screen after interrupted digits, \"recall\" during the main recall. Empty unless aborted is true.",
            de: "Wo „Aufgabe beenden“ bestätigt wurde: \"practice\" während der Übung, \"practiceDone\" auf dem Bildschirm nach der Übung, \"list\" während der Lernliste, \"listInterrupted\" auf dem Bildschirm nach einer unterbrochenen Liste, \"digits\" während der Ziffernaufgabe, \"digitsInterrupted\" auf dem Bildschirm nach unterbrochenen Ziffern, \"recall\" während des Hauptabrufs. Leer, außer wenn aborted true ist."
        },
        repeat: {
            en: "true when this device had already started the study list of this task in the same session run (a reload, the back button), else false. The marker is set with \"Start the word list\".",
            de: "true, wenn dieses Gerät die Lernliste dieser Aufgabe im selben Sitzungsdurchlauf schon gestartet hatte (Neuladen, Zurück-Taste), sonst false. Die Markierung wird mit „Wortliste starten“ gesetzt."
        },
        qualityExclude: {
            en: "true when studyInterrupted or repeat is true (the run stays out of every class figure and is counted apart), else false.",
            de: "true, wenn studyInterrupted oder repeat true ist (der Durchlauf bleibt aus allen Klassenwerten und wird gesondert gezählt), sonst false."
        },
        suspectCount: {
            en: "Always 0: this task has no reaction time rule.",
            de: "Immer 0: Diese Aufgabe hat keine Regel für Reaktionszeiten.",
            unit: "count"
        },
        timeoutRate: {
            en: "Always 0: this task has no timeout rule.",
            de: "Immer 0: Diese Aufgabe hat keine Regel für Zeitüberschreitungen.",
            unit: "percent"
        }
    }
}

export const GROUP_2_DESCRIPTIONS: Readonly<Record<string, TaskColumnDescriptions>> = {
    emotional_attentional_blink: EMOTIONAL_ATTENTIONAL_BLINK,
    emotional_dot_probe: EMOTIONAL_DOT_PROBE,
    emotional_face_search: EMOTIONAL_FACE_SEARCH,
    emotional_stroop: EMOTIONAL_STROOP,
    emotional_word_memory: EMOTIONAL_WORD_MEMORY
}
