// Descriptions of the summary columns of the class CSV, per task, in English
// and German (v0.25.0, owner decisions 1 and 2). The codebook page shows them
// next to the column list of src/lib/codebook/summaryColumns.ts; a column
// without an entry here is listed there and marked "not yet described".
//
// Every description was written from the code that computes the value: the
// task's summary function named in `source` (and the runner's trial record
// where a description names a threshold, such as the 150 ms below which a
// response counts as too fast). tests/codebook.test.ts checks that each
// described column exists in the task's columns for `version`, that
// `version` is the task's current standard version, and that the summary
// function's text still has the fingerprint it had when the descriptions
// were checked. A change to the function, or a new task version, fails that
// test until the descriptions are checked again: a new task version can
// change what a column means.
//
// Units: only where the code gives them. Never a description from memory or
// from older documentation that was not checked against the code.
//
// Relative imports only: the codebook pages and the unit tests read this.

import {
    MAIN,
    AFTER_WARMUP,
    suspectWarning,
    SUSPECT_NOT_CHECKED,
    timeoutWarning,
    suspectCount,
    timeoutRate,
    medianRt,
    medianRtAnyAnswer,
    errorPercent,
    accuracyPercent,
    difference,
    dPrime,
    NOT_USED,
    CONGRUENT_ERR,
    INCONGRUENT_ERR,
    type TaskColumnDescriptions
} from "./descriptionHelpers"
import { GROUP_1_DESCRIPTIONS } from "./descriptions/group1"
import { GROUP_2_DESCRIPTIONS } from "./descriptions/group2"
import { GROUP_3_DESCRIPTIONS } from "./descriptions/group3"
import { GROUP_4_DESCRIPTIONS } from "./descriptions/group4"
import { GROUP_5_DESCRIPTIONS } from "./descriptions/group5"
import { GROUP_6_DESCRIPTIONS } from "./descriptions/group6"
import { GROUP_7_DESCRIPTIONS } from "./descriptions/group7"
import { GROUP_8_DESCRIPTIONS } from "./descriptions/group8"
import { GROUP_9_DESCRIPTIONS } from "./descriptions/group9"
import { GROUP_10_DESCRIPTIONS } from "./descriptions/group10"
import { GROUP_11_DESCRIPTIONS } from "./descriptions/group11"

export type { ColumnUnit, ColumnDescription, TaskColumnDescriptions } from "./descriptionHelpers"

export const TASK_COLUMN_DESCRIPTIONS: Readonly<Record<string, TaskColumnDescriptions>> = {
    stroop_short: {
        version: "1.0",
        source: { file: "stroop.tsx", functions: ["computeStroopSummary"], fingerprint: "a3189cdc" },
        columns: {
            medCongruent: medianRt({ en: "congruent trials (word and ink colour match)", de: "kongruente Durchgänge (Wort und Farbe stimmen überein)" }, 150, MAIN),
            medIncongruent: medianRt({ en: "incongruent trials (word and ink colour differ)", de: "inkongruente Durchgänge (Wort und Farbe weichen ab)" }, 150, MAIN),
            errCongruent: errorPercent(CONGRUENT_ERR, MAIN),
            errIncongruent: errorPercent(INCONGRUENT_ERR, MAIN),
            stroopEffect: difference("medIncongruent minus medCongruent: the Stroop effect.", "medIncongruent minus medCongruent: der Stroop-Effekt."),
            suspectCount: suspectCount(150, MAIN),
            suspectWarning: suspectWarning(150, MAIN),
            timeoutRate: timeoutRate(MAIN),
            timeoutWarning: timeoutWarning(MAIN),
            directionCorrect: NOT_USED,
            magnitudeDelta: NOT_USED
        }
    },
    flanker: {
        version: "1.0",
        source: { file: "flanker.tsx", functions: ["computeFlankerSummary"], fingerprint: "3612bd9b" },
        columns: {
            medCongruent: medianRt({ en: "congruent trials (the flanking arrows point the same way as the centre arrow)", de: "kongruente Durchgänge (die Nachbarpfeile zeigen in dieselbe Richtung wie der mittlere Pfeil)" }, 150, MAIN),
            medIncongruent: medianRt({ en: "incongruent trials (the flanking arrows point the other way)", de: "inkongruente Durchgänge (die Nachbarpfeile zeigen in die andere Richtung)" }, 150, MAIN),
            errCongruent: errorPercent(CONGRUENT_ERR, MAIN),
            errIncongruent: errorPercent(INCONGRUENT_ERR, MAIN),
            flankerEffect: difference("medIncongruent minus medCongruent: the flanker effect.", "medIncongruent minus medCongruent: der Flanker-Effekt."),
            suspectCount: suspectCount(150, MAIN),
            suspectWarning: suspectWarning(150, MAIN),
            timeoutRate: timeoutRate(MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    simon: {
        version: "1.0",
        source: { file: "simonLogic.ts", functions: ["computeSimonSummary"], fingerprint: "d4179bec" },
        columns: {
            medCongruent: medianRt({ en: "congruent trials (the stimulus appears on the side of its response key)", de: "kongruente Durchgänge (der Reiz erscheint auf der Seite seiner Antworttaste)" }, 150, MAIN),
            medIncongruent: medianRt({ en: "incongruent trials (the stimulus appears on the other side)", de: "inkongruente Durchgänge (der Reiz erscheint auf der anderen Seite)" }, 150, MAIN),
            errCongruent: errorPercent(CONGRUENT_ERR, MAIN),
            errIncongruent: errorPercent(INCONGRUENT_ERR, MAIN),
            simonEffect: difference("medIncongruent minus medCongruent: the Simon effect.", "medIncongruent minus medCongruent: der Simon-Effekt."),
            suspectCount: suspectCount(150, MAIN),
            suspectWarning: suspectWarning(150, MAIN),
            timeoutRate: timeoutRate(MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    visual_search_2afc: {
        version: "2.0",
        source: { file: "visualSearchLogic.ts", functions: ["computeVisualSearchSummary"], fingerprint: "bf3651a7" },
        columns: {
            featureSlope: {
                en: "Search slope in feature search: the least-squares slope of the reaction time over the number of items on the screen, over the correct responses without timeouts and responses under 150 ms. Main trials only; practice trials do not count. Empty when the correct responses cover fewer than two display sizes.",
                de: "Suchsteigung bei der Merkmalssuche: Steigung der Regressionsgeraden (kleinste Quadrate) der Reaktionszeit über der Zahl der Elemente auf dem Bildschirm, über die richtigen Antworten ohne Zeitüberschreitungen und Antworten unter 150 ms. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht. Leer, wenn die richtigen Antworten weniger als zwei Anzeigegrößen abdecken.",
                unit: "msPerItem"
            },
            conjunctionSlope: {
                en: "The same search slope in conjunction search.",
                de: "Dieselbe Suchsteigung bei der Konjunktionssuche.",
                unit: "msPerItem"
            },
            medFeatureRt: medianRt({ en: "feature search", de: "Merkmalssuche" }, 150, MAIN),
            medConjunctionRt: medianRt({ en: "conjunction search", de: "Konjunktionssuche" }, 150, MAIN),
            featureRt8: medianRt({ en: "feature search with 8 items on the screen", de: "Merkmalssuche mit 8 Elementen auf dem Bildschirm" }, 150, MAIN),
            featureRt16: medianRt({ en: "feature search with 16 items on the screen", de: "Merkmalssuche mit 16 Elementen auf dem Bildschirm" }, 150, MAIN),
            featureRt24: medianRt({ en: "feature search with 24 items on the screen", de: "Merkmalssuche mit 24 Elementen auf dem Bildschirm" }, 150, MAIN),
            featureRt32: medianRt({ en: "feature search with 32 items on the screen", de: "Merkmalssuche mit 32 Elementen auf dem Bildschirm" }, 150, MAIN),
            conjunctionRt8: medianRt({ en: "conjunction search with 8 items on the screen", de: "Konjunktionssuche mit 8 Elementen auf dem Bildschirm" }, 150, MAIN),
            conjunctionRt16: medianRt({ en: "conjunction search with 16 items on the screen", de: "Konjunktionssuche mit 16 Elementen auf dem Bildschirm" }, 150, MAIN),
            conjunctionRt24: medianRt({ en: "conjunction search with 24 items on the screen", de: "Konjunktionssuche mit 24 Elementen auf dem Bildschirm" }, 150, MAIN),
            conjunctionRt32: medianRt({ en: "conjunction search with 32 items on the screen", de: "Konjunktionssuche mit 32 Elementen auf dem Bildschirm" }, 150, MAIN),
            errFeature: errorPercent({ en: "feature search", de: "Merkmalssuche" }, MAIN),
            errConjunction: errorPercent({ en: "conjunction search", de: "Konjunktionssuche" }, MAIN),
            suspectCount: suspectCount(150, MAIN),
            suspectWarning: suspectWarning(150, MAIN),
            timeoutRate: timeoutRate(MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    // 1.2 (v0.29.0): checked again for the cue type; the summary function is
    // unchanged and serves both versions (1.1 the flash, which keeps its
    // version, 1.2-central the arrow, whose runs have no neutral trial)
    posner_cueing: {
        version: "1.1",
        source: { file: "posnerCueingLogic.ts", functions: ["computePosnerSummary"], fingerprint: "1b6fab50" },
        columns: {
            medValid: medianRt({ en: "valid cue (the target appears at the cued location: in the flashing box, or in the box the arrow points to)", de: "valider Hinweisreiz (das Ziel erscheint am angezeigten Ort: im aufblinkenden Kasten oder in dem Kasten, auf den der Pfeil zeigt)" }, 150, MAIN),
            medInvalid: medianRt({ en: "invalid cue (the target appears at the other location)", de: "invalider Hinweisreiz (das Ziel erscheint am anderen Ort)" }, 150, MAIN),
            medNeutral: {
                ...medianRt({ en: "neutral cue (both boxes flash)", de: "neutraler Hinweisreiz (beide Kästen blinken)" }, 150, MAIN),
                en: `${medianRt({ en: "neutral cue (both boxes flash)", de: "" }, 150, MAIN).en} Always empty with the central arrow (setting_cueType 1, task_version 1.2-central), which has no neutral trials.`,
                de: `${medianRt({ en: "", de: "neutraler Hinweisreiz (beide Kästen blinken)" }, 150, MAIN).de} Mit dem zentralen Pfeil (setting_cueType 1, task_version 1.2-central) immer leer, weil er keine neutralen Durchgänge hat.`
            },
            errValid: errorPercent({ en: "valid cue", de: "valider Hinweisreiz" }, MAIN),
            errInvalid: errorPercent({ en: "invalid cue", de: "invalider Hinweisreiz" }, MAIN),
            errNeutral: {
                ...errorPercent({ en: "neutral cue (both boxes flash)", de: "neutraler Hinweisreiz (beide Kästen blinken)" }, MAIN),
                en: `${errorPercent({ en: "neutral cue (both boxes flash)", de: "" }, MAIN).en} Always 0.0 with the central arrow (setting_cueType 1, task_version 1.2-central), which has no neutral trials: there it means no trial, not no error.`,
                de: `${errorPercent({ en: "", de: "neutraler Hinweisreiz (beide Kästen blinken)" }, MAIN).de} Mit dem zentralen Pfeil (setting_cueType 1, task_version 1.2-central) immer 0.0, weil er keine neutralen Durchgänge hat: Dort heißt es kein Durchgang, nicht kein Fehler.`
            },
            cueingEffect: difference("medInvalid minus medValid: the cueing effect.", "medInvalid minus medValid: der Cueing-Effekt."),
            suspectCount: suspectCount(150, MAIN),
            suspectWarning: suspectWarning(150, MAIN),
            timeoutRate: timeoutRate(MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    inhibition_of_return: {
        version: "1.1",
        source: { file: "inhibitionOfReturnLogic.ts", functions: ["computeIorSummary"], fingerprint: "c29aa6fe" },
        columns: {
            medRtCued: medianRt({ en: "cued location (the target appears where the cue was)", de: "angezeigter Ort (das Ziel erscheint dort, wo der Hinweisreiz war)" }, 150, MAIN),
            medRtUncued: medianRt({ en: "uncued location", de: "nicht angezeigter Ort" }, 150, MAIN),
            iorEffect: difference("medRtCued minus medRtUncued: inhibition of return when positive.", "medRtCued minus medRtUncued: positiv bei Inhibition of Return."),
            suspectCount: suspectCount(150, MAIN),
            suspectWarning: suspectWarning(150, MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    popout_search: {
        version: "1.0",
        source: { file: "popoutSearchLogic.ts", functions: ["computePopoutSummary"], fingerprint: "01f5bbcb" },
        columns: {
            medRtPopout: medianRtAnyAnswer({ en: "pop-out search (target present and absent)", de: "Pop-out-Suche (Ziel vorhanden und nicht vorhanden)" }, 150, MAIN),
            medRtHard: medianRtAnyAnswer({ en: "difficult search (target present and absent)", de: "schwierige Suche (Ziel vorhanden und nicht vorhanden)" }, 150, MAIN),
            errRate: errorPercent({ en: "all trials", de: "alle Durchgänge" }, MAIN),
            slopePopout: {
                en: "Search slope in pop-out search: the least-squares slope of the reaction time over the set size, over the correct target-present responses in time and not faster than 150 ms, rounded to a whole number. Main trials only; practice trials do not count. Empty when they cover fewer than two set sizes.",
                de: "Suchsteigung bei der Pop-out-Suche: Steigung der Regressionsgeraden (kleinste Quadrate) der Reaktionszeit über der Anzahl der Elemente, über die richtigen Antworten in Durchgängen mit Ziel, in der Zeit und nicht schneller als 150 ms, auf ganze Zahlen gerundet. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht. Leer, wenn sie weniger als zwei Anzahlen abdecken.",
                unit: "msPerItem"
            },
            slopeHard: {
                en: "The same search slope in difficult search.",
                de: "Dieselbe Suchsteigung bei der schwierigen Suche.",
                unit: "msPerItem"
            },
            suspectWarning: suspectWarning(150, MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    change_detection: {
        version: "1.0",
        source: { file: "changeDetectionLogic.ts", functions: ["computeChangeSummary"], fingerprint: "68bf2cc1" },
        columns: {
            k2: {
                en: "Cowan's K at set size 2: 2 × (hit rate minus false-alarm rate), negative values set to 0, two decimals. A hit is \"different\" on a change trial, a false alarm \"different\" on a no-change trial. Over the responses in time and not faster than 150 ms. Main trials only; practice trials do not count. Empty without both kinds of trial.",
                de: "Cowans K bei 2 Elementen: 2 × (Trefferrate minus Falsch-Alarm-Rate), negative Werte auf 0 gesetzt, zwei Nachkommastellen. Ein Treffer ist \"anders\" bei einer Veränderung, ein falscher Alarm \"anders\" ohne Veränderung. Über die Antworten in der Zeit und nicht schneller als 150 ms. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht. Leer, wenn eine der beiden Durchgangsarten fehlt.",
                unit: "items"
            },
            k4: { en: "Cowan's K at set size 4, computed as k2.", de: "Cowans K bei 4 Elementen, berechnet wie k2.", unit: "items" },
            k6: { en: "Cowan's K at set size 6, computed as k2.", de: "Cowans K bei 6 Elementen, berechnet wie k2.", unit: "items" },
            acc2: accuracyPercent({ en: "set size 2", de: "2 Elemente" }, MAIN, { timeouts: "left out", ms: 150, empty: "empty" }),
            acc4: accuracyPercent({ en: "set size 4", de: "4 Elemente" }, MAIN, { timeouts: "left out", ms: 150, empty: "empty" }),
            acc6: accuracyPercent({ en: "set size 6", de: "6 Elemente" }, MAIN, { timeouts: "left out", ms: 150, empty: "empty" }),
            overallCapacityK: { en: "The mean of k4 and k6, two decimals. Empty when one of them is missing.", de: "Mittelwert von k4 und k6, zwei Nachkommastellen. Leer, wenn einer der beiden fehlt.", unit: "items" },
            medRt: medianRtAnyAnswer({ en: "all set sizes", de: "alle Anzahlen" }, 150, MAIN),
            suspectWarning: suspectWarning(150, MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    signal_detection: {
        version: "1.1",
        source: { file: "signalDetectionLogic.ts", functions: ["computeSignalSummary"], fingerprint: "da8871c7" },
        columns: {
            hitRate: {
                en: "Hit rate: the share of signal trials answered \"signal\", in percent (whole number), over the responses in time and not faster than 150 ms. Empty without such a trial. Main trials only; practice trials do not count.",
                de: "Trefferrate: Anteil der Durchgänge mit Signal, die mit \"Signal\" beantwortet wurden, in Prozent (ganze Zahl), über die Antworten in der Zeit und nicht schneller als 150 ms. Leer ohne solchen Durchgang. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht.",
                unit: "percent"
            },
            falseAlarmRate: {
                en: "False-alarm rate: the share of noise trials answered \"signal\", in percent (whole number), over the same responses. Empty without such a trial. Main trials only; practice trials do not count.",
                de: "Falsch-Alarm-Rate: Anteil der Durchgänge ohne Signal, die mit \"Signal\" beantwortet wurden, in Prozent (ganze Zahl), über dieselben Antworten. Leer ohne solchen Durchgang. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht.",
                unit: "percent"
            },
            dPrime: dPrime({ en: "Empty when one of the two rates is missing.", de: "Leer, wenn eine der beiden Raten fehlt." }),
            criterionC: {
                en: "Response criterion c: minus the mean of z(hit rate) and z(false-alarm rate), with the same corrected rates as d′, two decimals. Positive: a conservative bias towards \"no signal\". Empty when one of the two rates is missing.",
                de: "Antwortkriterium c: minus der Mittelwert von z(Trefferrate) und z(Falsch-Alarm-Rate), mit denselben korrigierten Raten wie bei d′, zwei Nachkommastellen. Positiv: eine vorsichtige Tendenz zu \"kein Signal\". Leer, wenn eine der beiden Raten fehlt."
            },
            medRt: medianRtAnyAnswer({ en: "signal and noise trials", de: "Durchgänge mit und ohne Signal" }, 150, MAIN),
            suspectWarning: suspectWarning(150, MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    attentional_blink: {
        version: "1.0",
        source: { file: "attentionalBlinkLogic.ts", functions: ["computeBlinkSummary"], fingerprint: "98235c6d" },
        columns: {
            t1Acc: {
                en: "Share of the trials in which the first target (T1) was identified correctly, in percent (whole number); 0 without trials. Main trials only; practice trials do not count.",
                de: "Anteil der Durchgänge, in denen das erste Ziel (T1) richtig erkannt wurde, in Prozent (ganze Zahl); 0 ohne Durchgänge. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht.",
                unit: "percent"
            },
            t2AccLag2: {
                en: "Accuracy for the second target (T2) at lag 2, given T1 was correct: among the lag-2 trials with T1 correct, the share with T2 correct, in percent (whole number). Main trials only; practice trials do not count. Empty when no lag-2 trial had T1 correct.",
                de: "Trefferquote für das zweite Ziel (T2) bei Lag 2, wenn T1 richtig war: unter den Lag-2-Durchgängen mit richtigem T1 der Anteil mit richtigem T2, in Prozent (ganze Zahl). Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht. Leer, wenn kein Lag-2-Durchgang ein richtiges T1 hatte.",
                unit: "percent"
            },
            t2AccLag4: { en: "The same at lag 4.", de: "Dasselbe bei Lag 4.", unit: "percent" },
            t2AccLag8: { en: "The same at lag 8.", de: "Dasselbe bei Lag 8.", unit: "percent" },
            blinkMagnitude: {
                en: "t2AccLag8 minus t2AccLag2 in percentage points, at least 0: the size of the attentional blink. Empty when one of the two is missing.",
                de: "t2AccLag8 minus t2AccLag2 in Prozentpunkten, mindestens 0: die Größe des Attentional Blink. Leer, wenn einer der beiden Werte fehlt.",
                unit: "points"
            }
        }
    },
    motion_decision: {
        version: "1.0",
        source: { file: "motionDecisionLogic.ts", functions: ["computeMotionSummary"], fingerprint: "9b7409fa" },
        columns: {
            acc5: accuracyPercent({ en: "5% coherence", de: "5 % Kohärenz" }, MAIN, { timeouts: "left out", ms: 150, empty: "empty" }),
            acc15: accuracyPercent({ en: "15% coherence", de: "15 % Kohärenz" }, MAIN, { timeouts: "left out", ms: 150, empty: "empty" }),
            acc30: accuracyPercent({ en: "30% coherence", de: "30 % Kohärenz" }, MAIN, { timeouts: "left out", ms: 150, empty: "empty" }),
            rt5: medianRt({ en: "5% coherence", de: "5 % Kohärenz" }, 150, MAIN),
            rt15: medianRt({ en: "15% coherence", de: "15 % Kohärenz" }, 150, MAIN),
            rt30: medianRt({ en: "30% coherence", de: "30 % Kohärenz" }, 150, MAIN),
            slopeAcc: {
                en: "The least-squares slope of the three accuracies (in percent) over the coherence written as 0.05, 0.15 and 0.30, rounded to a whole number: percentage points per full coherence (1.0). Main trials only; practice trials do not count. Empty unless all three accuracies exist.",
                de: "Steigung der Regressionsgeraden (kleinste Quadrate) der drei Trefferquoten (in Prozent) über der Kohärenz, geschrieben als 0,05, 0,15 und 0,30, auf ganze Zahlen gerundet: Prozentpunkte je voller Kohärenz (1,0). Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht. Leer, wenn nicht alle drei Trefferquoten vorliegen."
            },
            suspectWarning: suspectWarning(150, MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    navon_global_local: {
        version: "1.0",
        source: { file: "navonLogic.ts", functions: ["computeNavonSummary"], fingerprint: "1a5f5047" },
        columns: {
            medRtGlobal: medianRt({ en: "target at the global level (the large letter)", de: "Ziel auf der globalen Ebene (der große Buchstabe)" }, 150, MAIN),
            medRtLocal: medianRt({ en: "target at the local level (the small letters)", de: "Ziel auf der lokalen Ebene (die kleinen Buchstaben)" }, 150, MAIN),
            medRtCongruent: medianRt({ en: "congruent figures (both levels agree)", de: "kongruente Figuren (beide Ebenen stimmen überein)" }, 150, MAIN),
            medRtIncongruent: medianRt({ en: "incongruent figures", de: "inkongruente Figuren" }, 150, MAIN),
            globalPrecedenceEffect: difference("medRtLocal minus medRtGlobal: global precedence when positive.", "medRtLocal minus medRtGlobal: positiv bei globalem Vorrang."),
            interferenceEffect: difference("medRtIncongruent minus medRtCongruent.", "medRtIncongruent minus medRtCongruent."),
            suspectWarning: suspectWarning(150, MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    mental_rotation_letters: {
        version: "1.0",
        source: { file: "mentalRotationLogic.ts", functions: ["computeRotationLettersSummary", "buildSummary", "rotationSlope", "errorRate"], fingerprint: "7136f226" },
        columns: {
            accOverall: accuracyPercent({ en: "all angles", de: "alle Winkel" }, MAIN, { timeouts: "error", empty: "zero" }),
            medRt0: medianRt({ en: "rotation 0°, normal and mirror letters alike", de: "Drehung 0°, normale und gespiegelte Buchstaben gemeinsam" }, 150, MAIN),
            medRt60: medianRt({ en: "rotation 60°, normal and mirror letters alike", de: "Drehung 60°, normale und gespiegelte Buchstaben gemeinsam" }, 150, MAIN),
            medRt120: medianRt({ en: "rotation 120°, normal and mirror letters alike", de: "Drehung 120°, normale und gespiegelte Buchstaben gemeinsam" }, 150, MAIN),
            medRt180: medianRt({ en: "rotation 180°, normal and mirror letters alike", de: "Drehung 180°, normale und gespiegelte Buchstaben gemeinsam" }, 150, MAIN),
            rotationSlopeMsPerDegree: {
                en: "The least-squares slope through the medians medRt0 to medRt180 that exist, over the angle, two decimals. Empty with fewer than two medians.",
                de: "Steigung der Regressionsgeraden (kleinste Quadrate) durch die vorhandenen Mediane medRt0 bis medRt180 über dem Winkel, zwei Nachkommastellen. Leer bei weniger als zwei Medianen.",
                unit: "msPerDegree"
            },
            errAngle0: {
                en: "Error rate at rotation 0°: the share of trials not answered correctly (a wrong response or none in time), normal and mirror letters alike, in percent with one decimal. Main trials only; practice trials do not count. Empty when there is no such trial.",
                de: "Fehlerrate bei Drehung 0°: Anteil der nicht richtig beantworteten Durchgänge (falsche Antwort oder keine in der Zeit), normale und gespiegelte Buchstaben gemeinsam, in Prozent mit einer Nachkommastelle. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht. Leer, wenn es keinen solchen Durchgang gibt.",
                unit: "percent"
            },
            errAngle60: { en: "The same error rate at rotation 60°.", de: "Dieselbe Fehlerrate bei Drehung 60°.", unit: "percent" },
            errAngle120: { en: "The same error rate at rotation 120°.", de: "Dieselbe Fehlerrate bei Drehung 120°.", unit: "percent" },
            errAngle180: { en: "The same error rate at rotation 180°.", de: "Dieselbe Fehlerrate bei Drehung 180°.", unit: "percent" },
            suspectWarning: suspectWarning(150, MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    mental_rotation_objects: {
        version: "1.0",
        source: { file: "mentalRotationLogic.ts", functions: ["computeRotationObjectsSummary", "buildSummary", "rotationSlope", "errorRate"], fingerprint: "f438727e" },
        columns: {
            accOverall: accuracyPercent({ en: "all angles, same and mirrored pairs", de: "alle Winkel, gleiche und gespiegelte Paare" }, MAIN, { timeouts: "error", empty: "zero" }),
            medRt0: medianRt({ en: "rotation 0°, pairs of the same object only (mirrored pairs left out)", de: "Drehung 0°, nur Paare desselben Objekts (gespiegelte Paare zählen nicht)" }, 250, MAIN),
            medRt60: medianRt({ en: "rotation 60°, pairs of the same object only", de: "Drehung 60°, nur Paare desselben Objekts" }, 250, MAIN),
            medRt120: medianRt({ en: "rotation 120°, pairs of the same object only", de: "Drehung 120°, nur Paare desselben Objekts" }, 250, MAIN),
            medRt180: medianRt({ en: "rotation 180°, pairs of the same object only", de: "Drehung 180°, nur Paare desselben Objekts" }, 250, MAIN),
            rotationSlopeMsPerDegree: {
                en: "The least-squares slope through the medians medRt0 to medRt180 that exist, over the angle, two decimals. Empty with fewer than two medians.",
                de: "Steigung der Regressionsgeraden (kleinste Quadrate) durch die vorhandenen Mediane medRt0 bis medRt180 über dem Winkel, zwei Nachkommastellen. Leer bei weniger als zwei Medianen.",
                unit: "msPerDegree"
            },
            errAngle0: {
                en: "Error rate at rotation 0°: the share of trials not answered correctly (a wrong response or none in time), same and mirrored pairs alike, in percent with one decimal. Main trials only; practice trials do not count. Empty when there is no such trial.",
                de: "Fehlerrate bei Drehung 0°: Anteil der nicht richtig beantworteten Durchgänge (falsche Antwort oder keine in der Zeit), gleiche und gespiegelte Paare gemeinsam, in Prozent mit einer Nachkommastelle. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht. Leer, wenn es keinen solchen Durchgang gibt.",
                unit: "percent"
            },
            errAngle60: { en: "The same error rate at rotation 60°.", de: "Dieselbe Fehlerrate bei Drehung 60°.", unit: "percent" },
            errAngle120: { en: "The same error rate at rotation 120°.", de: "Dieselbe Fehlerrate bei Drehung 120°.", unit: "percent" },
            errAngle180: { en: "The same error rate at rotation 180°.", de: "Dieselbe Fehlerrate bei Drehung 180°.", unit: "percent" },
            suspectWarning: suspectWarning(250, MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    task_switching: {
        version: "1.0",
        source: { file: "task_switching.tsx", functions: ["computeSwitchSummary"], fingerprint: "be57f00c" },
        columns: {
            accOverall: accuracyPercent({ en: "all trials", de: "alle Durchgänge" }, MAIN, { timeouts: "error", empty: "zero" }),
            medRtRepeat: medianRt({ en: "task repeats from the trial before (the first main trial left out)", de: "die Aufgabe wiederholt sich gegenüber dem vorigen Durchgang (ohne den ersten Hauptdurchgang)" }, 150, MAIN),
            medRtSwitch: medianRt({ en: "task switches from the trial before (the first main trial left out)", de: "die Aufgabe wechselt gegenüber dem vorigen Durchgang (ohne den ersten Hauptdurchgang)" }, 150, MAIN),
            switchCostMs: difference("medRtSwitch minus medRtRepeat: the switch cost.", "medRtSwitch minus medRtRepeat: die Wechselkosten."),
            suspectCount: suspectCount(150, MAIN),
            suspectWarning: suspectWarning(150, MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    n_back: {
        version: "1.1",
        source: { file: "nBackLogic.ts", functions: ["computeNBackSummary"], fingerprint: "d1d8f106" },
        columns: {
            accOverall: {
                en: "Share of the scored trials answered correctly, in percent (whole number); 0 without trials. Scored: the main trials after the first N, which cannot hold a match (practice trials do not count).",
                de: "Anteil der gewerteten Durchgänge, die richtig beantwortet wurden, in Prozent (ganze Zahl); 0 ohne Durchgänge. Gewertet: die Hauptdurchgänge nach den ersten N, die noch keine Übereinstimmung enthalten können (Übungsdurchgänge zählen nicht).",
                unit: "percent"
            },
            hitRate: {
                en: "Hit rate: the share of scored target trials answered \"match\", in percent (whole number); a target without a response in time counts as a miss, responses under 150 ms are left out. 0 without target trials.",
                de: "Trefferrate: Anteil der gewerteten Zieldurchgänge, die mit \"Übereinstimmung\" beantwortet wurden, in Prozent (ganze Zahl); ein Ziel ohne Antwort in der Zeit zählt als verpasst, Antworten unter 150 ms zählen nicht. 0 ohne Zieldurchgänge.",
                unit: "percent"
            },
            falseAlarmRate: {
                en: "False-alarm rate: the share of scored non-target trials answered \"match\", in percent (whole number), over the responses in time and not faster than 150 ms. 0 without such trials.",
                de: "Falsch-Alarm-Rate: Anteil der gewerteten Durchgänge ohne Ziel, die mit \"Übereinstimmung\" beantwortet wurden, in Prozent (ganze Zahl), über die Antworten in der Zeit und nicht schneller als 150 ms. 0 ohne solche Durchgänge.",
                unit: "percent"
            },
            dPrime: dPrime({ en: "Computed from the counts behind the two rates; without such trials for a rate the corrected rate is 0.5.", de: "Berechnet aus den Anzahlen hinter den beiden Raten; ohne Durchgänge für eine Rate ist die korrigierte Rate 0,5." }),
            medRt: medianRt({ en: "scored trials", de: "gewertete Durchgänge" }, 150, { en: "", de: "" }),
            suspectWarning: suspectWarning(150, MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    rapid_visual_processing: {
        version: "1.1",
        source: { file: "rapidVisualProcessingLogic.ts", functions: ["computeRapidVisualProcessingSummary"], fingerprint: "afad88a8" },
        columns: {
            accuracy: accuracyPercent({ en: "all trials", de: "alle Durchgänge" }, MAIN, { timeouts: "error", empty: "zero" }),
            hitRate: {
                en: "Hit rate: the share of target trials answered \"present\", in percent (whole number), over the responses in time and not faster than 150 ms. 0 without such trials. Main trials only; practice trials do not count.",
                de: "Trefferrate: Anteil der Zieldurchgänge, die mit \"vorhanden\" beantwortet wurden, in Prozent (ganze Zahl), über die Antworten in der Zeit und nicht schneller als 150 ms. 0 ohne solche Durchgänge. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht.",
                unit: "percent"
            },
            falseAlarmRate: {
                en: "False-alarm rate: the share of non-target trials answered \"present\", in percent (whole number), over the same responses. 0 without such trials. Main trials only; practice trials do not count.",
                de: "Falsch-Alarm-Rate: Anteil der Durchgänge ohne Ziel, die mit \"vorhanden\" beantwortet wurden, in Prozent (ganze Zahl), über dieselben Antworten. 0 ohne solche Durchgänge. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht.",
                unit: "percent"
            },
            dPrime: dPrime({ en: "Computed from the counts behind the two rates; without such trials for a rate the corrected rate is 0.5.", de: "Berechnet aus den Anzahlen hinter den beiden Raten; ohne Durchgänge für eine Rate ist die korrigierte Rate 0,5." }),
            medRt: medianRt({ en: "all trials", de: "alle Durchgänge" }, 150, MAIN),
            suspectWarning: suspectWarning(150, MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    mueller_lyer: {
        version: "1.1",
        source: { file: "mueller_lyer.tsx", functions: ["computeMuellerLyerSummary"], fingerprint: "cbead9cb" },
        columns: {
            equalLengthBiasPct: {
                en: "On the trials where both central lines were equally long: the share on which the line with the outward-pointing fins was chosen as the longer one, in percent (whole number). Responses in time and not faster than 150 ms; main trials only. Empty without such a trial.",
                de: "In den Durchgängen mit gleich langen mittleren Linien: Anteil, in dem die Linie mit den nach außen zeigenden Flossen als die längere gewählt wurde, in Prozent (ganze Zahl). Antworten in der Zeit und nicht schneller als 150 ms; nur Hauptdurchgänge. Leer ohne solchen Durchgang.",
                unit: "percent"
            },
            reversalRatePct: {
                en: "On the trials where the line with the inward-pointing fins was physically longer: the share on which the line with the outward-pointing fins was still chosen, in percent (whole number). Same responses as above. Empty without such a trial.",
                de: "In den Durchgängen, in denen die Linie mit den nach innen zeigenden Flossen tatsächlich länger war: Anteil, in dem trotzdem die Linie mit den nach außen zeigenden Flossen gewählt wurde, in Prozent (ganze Zahl). Dieselben Antworten wie oben. Leer ohne solchen Durchgang.",
                unit: "percent"
            },
            medRt: medianRtAnyAnswer({ en: "all trials, whichever line was chosen", de: "alle Durchgänge, gleich welche Linie gewählt wurde" }, 150, MAIN),
            suspectWarning: suspectWarning(150, MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    stop_signal: {
        version: "1.0",
        source: { file: "stop_signal.tsx", functions: ["computeStopSignalSummary"], fingerprint: "4938b318" },
        columns: {
            goAccuracy: accuracyPercent({ en: "go trials (no stop signal)", de: "Go-Durchgänge (kein Stoppsignal)" }, MAIN, { timeouts: "error", empty: "zero" }),
            goMedianRt: medianRt({ en: "go trials", de: "Go-Durchgänge" }, 150, MAIN),
            stopSuccessRate: {
                en: "Share of the stop trials on which the response was withheld, in percent (whole number); 0 without stop trials. Main trials only.",
                de: "Anteil der Stopp-Durchgänge, in denen die Antwort zurückgehalten wurde, in Prozent (ganze Zahl); 0 ohne Stopp-Durchgänge. Nur Hauptdurchgänge.",
                unit: "percent"
            },
            meanStopDelay: {
                en: "Mean stop-signal delay over the stop trials, whole milliseconds. Empty without stop trials.",
                de: "Mittlere Verzögerung des Stoppsignals über die Stopp-Durchgänge, in ganzen Millisekunden. Leer ohne Stopp-Durchgänge.",
                unit: "ms"
            },
            approxSsrt: {
                en: "Approximate stop-signal reaction time: goMedianRt minus meanStopDelay, at least 0. Empty when one of the two is missing.",
                de: "Ungefähre Stoppsignal-Reaktionszeit: goMedianRt minus meanStopDelay, mindestens 0. Leer, wenn einer der beiden Werte fehlt.",
                unit: "ms"
            },
            suspectWarning: suspectWarning(150, MAIN),
            timeoutWarning: timeoutWarning(MAIN, { en: "go trials", de: "Go-Durchgänge" })
        }
    },
    attentional_network: {
        version: "1.0",
        source: { file: "attentional_network.tsx", functions: ["computeAntSummary"], fingerprint: "40fee80c" },
        columns: {
            accOverall: accuracyPercent({ en: "all trials", de: "alle Durchgänge" }, MAIN, { timeouts: "error", empty: "zero" }),
            alertingBenefit: difference("Median reaction time without a cue minus the median with a double cue: the alerting effect.", "Median der Reaktionszeit ohne Hinweisreiz minus Median mit doppeltem Hinweisreiz: der Alerting-Effekt."),
            orientingBenefit: difference("Median reaction time with a central cue minus the median with a spatial cue: the orienting effect.", "Median der Reaktionszeit mit zentralem Hinweisreiz minus Median mit räumlichem Hinweisreiz: der Orienting-Effekt."),
            conflictCost: difference("Median reaction time with incongruent flankers minus the median with congruent flankers: the conflict effect.", "Median der Reaktionszeit mit inkongruenten Nachbarpfeilen minus Median mit kongruenten: der Konflikt-Effekt."),
            medRt: medianRt({ en: "all trials", de: "alle Durchgänge" }, 150, MAIN),
            suspectWarning: suspectWarning(150, MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    serial_reaction_time: {
        version: "1.0",
        source: { file: "serial_reaction_time.tsx", functions: ["computeSerialReactionTimeSummary"], fingerprint: "b45dcdf3" },
        columns: {
            sequenceMedianRt: medianRt({ en: "sequence blocks: the last 16 sequence trials before the first random block and every sequence trial after it", de: "Sequenzblöcke: die letzten 16 Sequenzdurchgänge vor dem ersten Zufallsblock und alle Sequenzdurchgänge danach" }, 150, AFTER_WARMUP),
            randomMedianRt: medianRt({ en: "random blocks", de: "Zufallsblöcke" }, 150, AFTER_WARMUP),
            disruptionCost: difference("randomMedianRt minus sequenceMedianRt: what the learned sequence saves.", "randomMedianRt minus sequenceMedianRt: was die gelernte Sequenz spart."),
            sequenceAccuracy: accuracyPercent({ en: "all sequence trials", de: "alle Sequenzdurchgänge" }, AFTER_WARMUP, { timeouts: "error", empty: "zero" }),
            randomAccuracy: accuracyPercent({ en: "all random trials", de: "alle Zufallsdurchgänge" }, AFTER_WARMUP, { timeouts: "error", empty: "zero" }),
            suspectWarning: suspectWarning(150, AFTER_WARMUP),
            timeoutWarning: timeoutWarning(AFTER_WARMUP)
        }
    },
    negative_priming: {
        version: "1.0",
        source: { file: "negativePrimingLogic.ts", functions: ["computeNegativePrimingSummary"], fingerprint: "c9d26112" },
        columns: {
            accOverall: accuracyPercent({ en: "all trials", de: "alle Durchgänge" }, MAIN, { timeouts: "error", empty: "zero" }),
            medRtControl: medianRt({ en: "control trials (target and distractor both differ from the trial before)", de: "Kontrolldurchgänge (Ziel und Ablenker unterscheiden sich beide vom vorigen Durchgang)" }, 150, MAIN),
            medRtNegativePriming: medianRt({ en: "negative-priming trials (the target is the distractor of the trial before)", de: "Negative-Priming-Durchgänge (das Ziel ist der Ablenker des vorigen Durchgangs)" }, 150, MAIN),
            negativePrimingEffect: difference("medRtNegativePriming minus medRtControl: the negative priming effect.", "medRtNegativePriming minus medRtControl: der Negative-Priming-Effekt."),
            suspectWarning: suspectWarning(150, MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    left_right: {
        version: "1.0",
        source: { file: "leftRightLogic.ts", functions: ["computeLeftRightSummary"], fingerprint: "e665cc37" },
        columns: {
            correspondingRt: medianRt({ en: "corresponding trials (stimulus position and response side match)", de: "korrespondierende Durchgänge (Position des Reizes und Antwortseite stimmen überein)" }, 150, MAIN),
            nonCorrespondingRt: medianRt({ en: "non-corresponding trials", de: "nicht korrespondierende Durchgänge" }, 150, MAIN),
            spatialEffect: difference("nonCorrespondingRt minus correspondingRt.", "nonCorrespondingRt minus correspondingRt."),
            correspondingAcc: accuracyPercent({ en: "corresponding trials", de: "korrespondierende Durchgänge" }, MAIN, { timeouts: "error", empty: "zero" }),
            nonCorrespondingAcc: accuracyPercent({ en: "non-corresponding trials", de: "nicht korrespondierende Durchgänge" }, MAIN, { timeouts: "error", empty: "zero" }),
            suspectWarning: suspectWarning(150, MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    donders_response_types: {
        version: "1.0",
        source: { file: "dondersLogic.ts", functions: ["computeDondersSummary"], fingerprint: "68979bb5" },
        columns: {
            simpleRt: medianRt({ en: "simple reaction block", de: "Block mit einfacher Reaktion" }, 120, MAIN),
            goNoGoRt: medianRt({ en: "go stimuli of the go/no-go block", de: "Go-Reize des Go/No-Go-Blocks" }, 120, MAIN),
            choiceRt: medianRt({ en: "choice reaction block", de: "Block mit Wahlreaktion" }, 120, MAIN),
            noGoAccuracy: {
                en: "Share of the no-go trials on which no response was given (correct), in percent (whole number); 0 without such trials. Main trials only; practice trials do not count.",
                de: "Anteil der No-Go-Durchgänge, in denen richtigerweise nicht reagiert wurde, in Prozent (ganze Zahl); 0 ohne solche Durchgänge. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht.",
                unit: "percent"
            },
            choiceAccuracy: accuracyPercent({ en: "choice reaction block", de: "Block mit Wahlreaktion" }, MAIN, { timeouts: "error", empty: "zero" }),
            goNoGoCost: difference("goNoGoRt minus simpleRt.", "goNoGoRt minus simpleRt."),
            choiceCost: difference("choiceRt minus simpleRt.", "choiceRt minus simpleRt."),
            suspectWarning: suspectWarning(120, MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    stimulus_quality: {
        version: "1.0",
        source: { file: "stimulusQualityLogic.ts", functions: ["computeStimulusQualitySummary", "percentCorrectOrNull"], fingerprint: "e31051ca" },
        columns: {
            clearRt: medianRt({ en: "clear stimuli", de: "klare Reize" }, 150, MAIN),
            degradedRt: medianRt({ en: "degraded stimuli", de: "verrauschte Reize" }, 150, MAIN),
            qualityCost: difference("degradedRt minus clearRt.", "degradedRt minus clearRt."),
            clearAcc: accuracyPercent({ en: "clear stimuli", de: "klare Reize" }, MAIN, { timeouts: "error", empty: "empty" }),
            degradedAcc: accuracyPercent({ en: "degraded stimuli", de: "verrauschte Reize" }, MAIN, { timeouts: "error", empty: "empty" }),
            suspectWarning: suspectWarning(150, MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    posner_letter_match: {
        version: "2.0",
        source: { file: "posnerLetterMatchLogic.ts", functions: ["computePosnerLetterMatchSummary"], fingerprint: "3db0750c" },
        columns: {
            physicalRt: medianRt({ en: "physically identical pairs (AA, aa)", de: "physisch gleiche Paare (AA, aa)" }, 150, MAIN),
            nameRt: medianRt({ en: "pairs with the same name in different case (Aa, aA)", de: "namensgleiche Paare in verschiedener Schreibweise (Aa, aA)" }, 150, MAIN),
            nameCost: difference("nameRt minus physicalRt.", "nameRt minus physicalRt."),
            differentRt: medianRt({ en: "pairs of different letters", de: "Paare verschiedener Buchstaben" }, 150, MAIN),
            accPhysical: accuracyPercent({ en: "physically identical pairs", de: "physisch gleiche Paare" }, MAIN, { timeouts: "error", empty: "empty" }),
            accName: accuracyPercent({ en: "same-name pairs", de: "namensgleiche Paare" }, MAIN, { timeouts: "error", empty: "empty" }),
            accDifferent: accuracyPercent({ en: "different-letter pairs", de: "Paare verschiedener Buchstaben" }, MAIN, { timeouts: "error", empty: "empty" }),
            suspectCount: suspectCount(150, MAIN),
            suspectWarning: suspectWarning(150, MAIN),
            timeoutRate: timeoutRate(MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    hearts_and_flowers: {
        version: "1.0",
        source: { file: "heartsAndFlowersLogic.ts", functions: ["computeHeartsAndFlowersSummary"], fingerprint: "be5d9964" },
        columns: {
            congruentRt: medianRt({ en: "hearts block (press on the same side)", de: "Herzen-Block (auf derselben Seite drücken)" }, 150, MAIN),
            incongruentRt: medianRt({ en: "flowers block (press on the opposite side)", de: "Blumen-Block (auf der Gegenseite drücken)" }, 150, MAIN),
            mixedRt: medianRt({ en: "mixed block", de: "gemischter Block" }, 150, MAIN),
            congruentAcc: accuracyPercent({ en: "hearts block", de: "Herzen-Block" }, MAIN, { timeouts: "error", empty: "zero" }),
            incongruentAcc: accuracyPercent({ en: "flowers block", de: "Blumen-Block" }, MAIN, { timeouts: "error", empty: "zero" }),
            mixedAcc: accuracyPercent({ en: "mixed block", de: "gemischter Block" }, MAIN, { timeouts: "error", empty: "zero" }),
            mixedCost: difference("mixedRt minus congruentRt.", "mixedRt minus congruentRt."),
            incongruentCost: difference("incongruentRt minus congruentRt.", "incongruentRt minus congruentRt."),
            suspectWarning: suspectWarning(150, MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    psychomotor_vigilance: {
        version: "1.0",
        source: { file: "psychomotorVigilanceLogic.ts", functions: ["computePsychomotorVigilanceSummary", "computeTimeOnTaskSlope"], fingerprint: "09e3bd73" },
        columns: {
            medianRt: medianRtAnyAnswer({ en: "all responses", de: "alle Antworten" }, 100, MAIN),
            medianRtShortForeperiod: {
                en: "Median reaction time on trials with a foreperiod under 2500 ms, over the responses in time and not faster than 100 ms, whole milliseconds. Empty with fewer than 3 such responses. Main trials only; practice trials do not count.",
                de: "Median der Reaktionszeit in Durchgängen mit einer Vorperiode unter 2500 ms, über die Antworten in der Zeit und nicht schneller als 100 ms, in ganzen Millisekunden. Leer bei weniger als 3 solchen Antworten. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht.",
                unit: "ms"
            },
            medianRtLongForeperiod: {
                en: "The same median on trials with a foreperiod of 2500 ms or more.",
                de: "Derselbe Median in Durchgängen mit einer Vorperiode von 2500 ms oder mehr.",
                unit: "ms"
            },
            foreperiodEffectMs: {
                en: "medianRtShortForeperiod minus medianRtLongForeperiod. Empty when one of the two is missing.",
                de: "medianRtShortForeperiod minus medianRtLongForeperiod. Leer, wenn einer der beiden Werte fehlt.",
                unit: "ms"
            },
            timeOnTaskSlopeMsPerMin: {
                en: "The least-squares slope of the reaction time over the time of the stimulus onset in minutes, over the responses in time and not faster than 100 ms, one decimal. Positive: slower as the run goes on. Empty with fewer than 10 such responses. Main trials only; practice trials do not count.",
                de: "Steigung der Regressionsgeraden (kleinste Quadrate) der Reaktionszeit über dem Zeitpunkt des Reizbeginns in Minuten, über die Antworten in der Zeit und nicht schneller als 100 ms, eine Nachkommastelle. Positiv: im Lauf der Aufgabe langsamer. Leer bei weniger als 10 solchen Antworten. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht.",
                unit: "msPerMinute"
            },
            lapseCount: {
                en: "Number of lapses: trials with a reaction time of 500 ms or more, or without a response in time. Main trials only; practice trials do not count.",
                de: "Anzahl der Aussetzer: Durchgänge mit einer Reaktionszeit von 500 ms oder mehr oder ohne Antwort in der Zeit. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht.",
                unit: "count"
            },
            lapseRate: {
                en: "lapseCount divided by the number of main trials without a response faster than 100 ms, as a proportion from 0 to 1 (not rounded). Empty without such trials.",
                de: "lapseCount geteilt durch die Zahl der Hauptdurchgänge ohne Antwort schneller als 100 ms, als Anteil von 0 bis 1 (nicht gerundet). Leer ohne solche Durchgänge.",
                unit: "proportion"
            },
            slowTrialPct: {
                en: "lapseCount as a share of all main trials, in percent (whole number); 0 without trials.",
                de: "lapseCount als Anteil an allen Hauptdurchgängen, in Prozent (ganze Zahl); 0 ohne Durchgänge.",
                unit: "percent"
            },
            rtVariability: {
                en: "Standard deviation (population formula) of the reaction times of the responses in time and not faster than 100 ms, whole milliseconds. Empty without such responses. Main trials only; practice trials do not count.",
                de: "Standardabweichung (Formel der Grundgesamtheit) der Reaktionszeiten der Antworten in der Zeit und nicht schneller als 100 ms, in ganzen Millisekunden. Leer ohne solche Antworten. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht.",
                unit: "ms"
            },
            timeoutRate: timeoutRate(MAIN),
            suspectWarning: suspectWarning(100, MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    symbol_digit_substitution: {
        version: "1.0",
        source: { file: "symbolDigitSubstitutionLogic.ts", functions: ["computeSymbolDigitSubstitutionSummary"], fingerprint: "2a8af393" },
        columns: {
            correctCount: { en: "Number of trials answered correctly. Main trials only; practice trials do not count.", de: "Anzahl der richtig beantworteten Durchgänge. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht.", unit: "count" },
            accuracy: accuracyPercent({ en: "all trials", de: "alle Durchgänge" }, MAIN, { timeouts: "error", empty: "zero" }),
            medianRt: medianRt({ en: "all trials", de: "alle Durchgänge" }, 120, MAIN),
            earlyRt: {
                en: "Median reaction time of the first half of the correct responses (in order, without timeouts and responses under 120 ms). Main trials only; practice trials do not count. Empty when there is none.",
                de: "Median der Reaktionszeit der ersten Hälfte der richtigen Antworten (in ihrer Reihenfolge, ohne Zeitüberschreitungen und Antworten unter 120 ms). Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht. Leer, wenn es keine gibt.",
                unit: "ms"
            },
            lateRt: {
                en: "The same median for the second half. Empty with fewer than two such responses.",
                de: "Derselbe Median für die zweite Hälfte. Leer bei weniger als zwei solchen Antworten.",
                unit: "ms"
            },
            fatigueCost: {
                en: "lateRt minus earlyRt: positive when the second half was slower. Empty when one of the two is missing.",
                de: "lateRt minus earlyRt: positiv, wenn die zweite Hälfte langsamer war. Leer, wenn einer der beiden Werte fehlt.",
                unit: "ms"
            },
            suspectWarning: suspectWarning(120, MAIN),
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    trail_making: {
        version: "1.0",
        source: { file: "trailMakingLogic.ts", functions: ["computeTrailMakingSummary"], fingerprint: "19697a9c" },
        columns: {
            completionA: {
                en: "Time to complete part A (numbers in order); the time limit when the part ran out of time. The practice board before the part does not count. Empty without a recorded part A.",
                de: "Zeit für Teil A (Zahlen der Reihe nach); das Zeitlimit, wenn die Zeit für den Teil ablief. Das Übungsbrett vor dem Teil zählt nicht. Leer ohne aufgezeichneten Teil A.",
                unit: "ms"
            },
            completionB: {
                en: "The same for part B (numbers and letters alternating).",
                de: "Dasselbe für Teil B (Zahlen und Buchstaben im Wechsel).",
                unit: "ms"
            },
            switchCost: {
                en: "completionB minus completionA. Empty when one of the two is missing.",
                de: "completionB minus completionA. Leer, wenn einer der beiden Werte fehlt.",
                unit: "ms"
            },
            meanSegmentA: {
                en: "completionA divided by the number of connections between the circles, whole milliseconds.",
                de: "completionA geteilt durch die Zahl der Verbindungen zwischen den Kreisen, in ganzen Millisekunden.",
                unit: "ms"
            },
            meanSegmentB: { en: "The same for part B.", de: "Dasselbe für Teil B.", unit: "ms" },
            errorsA: { en: "Number of taps or clicks on a circle that was not the next one in part A (the practice board not counted).", de: "Anzahl der Klicks oder Tipps auf einen Kreis, der in Teil A nicht der nächste war (ohne das Übungsbrett).", unit: "count" },
            errorsB: { en: "The same for part B.", de: "Dasselbe für Teil B.", unit: "count" },
            suspectWarning: SUSPECT_NOT_CHECKED,
            timeoutWarning: {
                en: "true when more than 10% of the parts ran out of time (practice boards not counted), else false.",
                de: "true, wenn bei mehr als 10 % der Teile die Zeit ablief (ohne Übungsbretter), sonst false."
            }
        }
    },
    spatial_working_memory: {
        version: "1.0",
        source: { file: "spatialWorkingMemoryLogic.ts", functions: ["computeCorsiSummary"], fingerprint: "8b71a2c4" },
        columns: {
            meanSpanEstimate: {
                en: "Estimated span: going up from length 3, the longest sequence length up to which every length was reproduced correctly on at least 50% of its trials; 2 when length 3 stayed below 50%. Main trials only; practice trials do not count.",
                de: "Geschätzte Spanne: von Länge 3 aufwärts die längste Sequenzlänge, bis zu der jede Länge in mindestens 50 % ihrer Durchgänge richtig wiedergegeben wurde; 2, wenn Länge 3 unter 50 % blieb. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht.",
                unit: "items"
            },
            maxSpanReached: {
                en: "The longest sequence length reproduced correctly at least once; 0 when none was. Main trials only; practice trials do not count.",
                de: "Die längste Sequenzlänge, die mindestens einmal richtig wiedergegeben wurde; 0, wenn keine. Nur Hauptdurchgänge; Übungsdurchgänge zählen nicht.",
                unit: "items"
            },
            accOverall: accuracyPercent({ en: "all sequences", de: "alle Sequenzen" }, MAIN, { timeouts: "error", empty: "zero" }),
            accLength3: accuracyPercent({ en: "sequences of length 3", de: "Sequenzen der Länge 3" }, MAIN, { timeouts: "error", empty: "zero" }),
            accLength4: accuracyPercent({ en: "sequences of length 4", de: "Sequenzen der Länge 4" }, MAIN, { timeouts: "error", empty: "zero" }),
            accLength5: accuracyPercent({ en: "sequences of length 5", de: "Sequenzen der Länge 5" }, MAIN, { timeouts: "error", empty: "zero" }),
            accLength6: accuracyPercent({ en: "sequences of length 6", de: "Sequenzen der Länge 6" }, MAIN, { timeouts: "error", empty: "zero" }),
            accLength7: accuracyPercent({ en: "sequences of length 7", de: "Sequenzen der Länge 7" }, MAIN, { timeouts: "error", empty: "zero" }),
            suspectWarning: SUSPECT_NOT_CHECKED,
            timeoutWarning: timeoutWarning(MAIN)
        }
    },
    // the tasks described in round v0.26, one file per group of tasks
    ...GROUP_1_DESCRIPTIONS,
    ...GROUP_2_DESCRIPTIONS,
    ...GROUP_3_DESCRIPTIONS,
    ...GROUP_4_DESCRIPTIONS,
    ...GROUP_5_DESCRIPTIONS,
    ...GROUP_6_DESCRIPTIONS,
    ...GROUP_7_DESCRIPTIONS,
    ...GROUP_8_DESCRIPTIONS,
    ...GROUP_9_DESCRIPTIONS,
    ...GROUP_10_DESCRIPTIONS,
    ...GROUP_11_DESCRIPTIONS
}

// the descriptions of a task, or undefined
export function columnDescriptionsFor(taskName: string): TaskColumnDescriptions | undefined {
    return Object.prototype.hasOwnProperty.call(TASK_COLUMN_DESCRIPTIONS, taskName) ? TASK_COLUMN_DESCRIPTIONS[taskName] : undefined
}
