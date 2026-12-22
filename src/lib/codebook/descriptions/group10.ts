// Column descriptions of the codebook, group 10 of round v0.26. Same rules as
// columnDescriptions.ts: every description is written from the code that
// computes the value, `source` names that code, and tests/codebook.test.ts
// keeps version and fingerprint in step.

import { suspectCount, suspectWarning, timeoutWarning, type ColumnDescription, type TaskColumnDescriptions, type Text } from "../descriptionHelpers"

// ---------------------------------------------------------------------------
// Letter Search (location_probability)
// ---------------------------------------------------------------------------

const LPL_MAIN: Text = {
    en: "Main trials only (training and test); practice trials do not count.",
    de: "Nur Hauptdurchgänge (Training und Test); Übungsdurchgänge zählen nicht."
}

function lplCount(en: string, de: string): ColumnDescription {
    return { en, de, unit: "count" }
}

function lplEpoch(side: "rich" | "sparse", epoch: number): ColumnDescription {
    const training = epoch <= 4
    const partEn = training ? `quarter ${epoch} of the training trials` : `half ${epoch - 4} of the test trials`
    const partDe = training ? `im ${epoch}. Viertel der Trainingsdurchgänge` : `in der ${epoch - 4}. Hälfte der Testdurchgänge`
    if (side === "rich") {
        return {
            en: `Median reaction time in the frequent quarter during ${partEn}, whole milliseconds. The ${training ? "training" : "test"} trials are cut into ${training ? "four quarters" : "two halves"} by their position in the run, errors and timeouts included; the median then uses only the correct responses in time and not faster than 150 ms. Empty with fewer than 3 such responses.`,
            de: `Median der Reaktionszeit im häufigen Viertel ${partDe}, in ganzen Millisekunden. Die ${training ? "Trainingsdurchgänge werden nach ihrer Position im Ablauf in vier Viertel" : "Testdurchgänge werden nach ihrer Position im Ablauf in zwei Hälften"} geteilt, Fehler und Zeitüberschreitungen mitgezählt; der Median nimmt dann nur die richtigen Antworten in der Zeit und nicht schneller als 150 ms. Leer bei weniger als 3 solchen Antworten.`,
            unit: "ms"
        }
    }
    return training
        ? {
            en: `The same for the three other quarters during ${partEn}, computed as rtSparseTrain but with at least 3 responses per cell instead of 4.`,
            de: `Dasselbe für die drei anderen Viertel ${partDe}, berechnet wie rtSparseTrain, aber mit mindestens 3 statt 4 Antworten je Zelle.`,
            unit: "ms"
        }
        : {
            en: `The same for the three other quarters during ${partEn}, computed as rtSparseTest but with at least 3 responses per quarter instead of 4.`,
            de: `Dasselbe für die drei anderen Viertel ${partDe}, berechnet wie rtSparseTest, aber mit mindestens 3 statt 4 Antworten je Viertel.`,
            unit: "ms"
        }
}

// ---------------------------------------------------------------------------
// Cross out circles (cancellation_task)
// ---------------------------------------------------------------------------

function ctSecond(en: string, de: string, unit?: ColumnDescription["unit"]): ColumnDescription {
    return unit ? { en: `The same as ${en} for the second main field.`, de: `Dasselbe wie ${de} für das zweite Hauptfeld.`, unit } : { en: `The same as ${en} for the second main field.`, de: `Dasselbe wie ${de} für das zweite Hauptfeld.` }
}

// ---------------------------------------------------------------------------
// Discover a ranking (transitive_inference)
// ---------------------------------------------------------------------------

const TI_ANSWER_FIELDS: Text = {
    en: "the side of the higher name (\"L\" or \"R\"), the answer (\"L\", \"R\", \"-\" no answer within 4 seconds, \"x\" voided by an interruption), correct (\"1\", \"0\", \"x\" voided) and the time from the onset of the pair in whole milliseconds (\"-\" without an answer)",
    de: "die Seite des höheren Namens (\"L\" oder \"R\"), die Antwort (\"L\", \"R\", \"-\" keine Antwort innerhalb von 4 Sekunden, \"x\" durch eine Unterbrechung ungültig), richtig (\"1\", \"0\", \"x\" ungültig) und die Zeit ab dem Erscheinen des Paares in ganzen Millisekunden (\"-\" ohne Antwort)"
}

function tiLearnBlock(block: number): ColumnDescription {
    if (block === 1) {
        return {
            en: `The comparisons of learning block 1 in their order, separated by "|", each as "AB:L:R:0:812" with fields separated by ":": the pair as rank letters (A the highest rank of the run, F the lowest; the higher first), then ${TI_ANSWER_FIELDS.en}. An unfinished block holds the comparisons it reached. Empty when the block was not reached.`,
            de: `Die Vergleiche von Lernblock 1 in ihrer Reihenfolge, getrennt durch "|", jeder als "AB:L:R:0:812" mit Feldern getrennt durch ":": das Paar als Rangbuchstaben (A der höchste Rang des Durchlaufs, F der niedrigste; der höhere zuerst), dann ${TI_ANSWER_FIELDS.de}. Ein nicht beendeter Block enthält die Vergleiche, die er erreichte. Leer, wenn der Block nicht erreicht wurde.`
        }
    }
    return {
        en: `The same as trialsLearn1 for learning block ${block}.`,
        de: `Dasselbe wie trialsLearn1 für Lernblock ${block}.`
    }
}

function tiInnerPair(pair: string, higher: string, lower: string, distance: number): ColumnDescription {
    return {
        en: `Accuracy for the untrained inner pair ${pair} (rank ${higher} against rank ${lower}, rank distance ${distance}): its correct test answers of 8, in percent with one decimal; a comparison without an answer in time or voided counts as wrong and stays in the 8. Empty unless testComplete is true.`,
        de: `Genauigkeit beim ungeübten inneren Paar ${pair} (Rang ${higher} gegen Rang ${lower}, Rangabstand ${distance}): seine richtigen Testantworten von 8, in Prozent mit einer Nachkommastelle; ein Vergleich ohne Antwort in der Zeit oder ein ungültiger zählt als falsch und bleibt in den 8. Leer, wenn testComplete nicht true ist.`,
        unit: "percent"
    }
}

function tiRtMedian(pair: string): ColumnDescription {
    return {
        en: `Median time of the correct test answers to the inner pair ${pair}, whole milliseconds, from the onset of the pair (answers count from 200 ms on, up to 4000 ms). No minimum number of answers. Empty unless testComplete is true, and empty without a correct answer.`,
        de: `Median der Zeit der richtigen Testantworten beim inneren Paar ${pair}, in ganzen Millisekunden, ab dem Erscheinen des Paares (Antworten zählen ab 200 ms, bis 4000 ms). Keine Mindestzahl von Antworten. Leer, wenn testComplete nicht true ist, und leer ohne richtige Antwort.`,
        unit: "ms"
    }
}

// ---------------------------------------------------------------------------
// Four cards, one rule (wason_selection)
// ---------------------------------------------------------------------------

const WASON_ROLE_CODES: Text = {
    en: "\"P\" the card of the if part (letter rule: E; drinks rule: drinking beer), \"NP\" not P (K; drinking cola), \"Q\" the then part (4; 25 years old), \"NQ\" not Q (7; 15 years old)",
    de: "\"P\" die Karte des Wenn-Teils (Buchstabenregel: E; Getränkeregel: trinkt Bier), \"NP\" nicht P (K; trinkt Cola), \"Q\" der Dann-Teil (4; 25 Jahre alt), \"NQ\" nicht Q (7; 15 Jahre alt)"
}

function wasonCard(role: string, en: string, de: string): ColumnDescription {
    return {
        en: `Letter rule: 100 when the card ${role} (${en}) was in the saved selection, else 0. Empty when the problem was skipped or not reached.`,
        de: `Buchstabenregel: 100, wenn die Karte ${role} (${de}) in der gespeicherten Auswahl war, sonst 0. Leer, wenn die Aufgabe übersprungen oder nicht erreicht wurde.`
    }
}

function wasonDrinkCard(letterKey: string): ColumnDescription {
    return {
        en: `The same as ${letterKey} for the drinks rule.`,
        de: `Dasselbe wie ${letterKey} für die Getränkeregel.`
    }
}

// ---------------------------------------------------------------------------
// Card sorting (card_sorting)
// ---------------------------------------------------------------------------

const CS_MAIN: Text = {
    en: "Main cards only; the practice cards do not count.",
    de: "Nur Hauptkarten; die Übungskarten zählen nicht."
}

function csCategoryErrors(category: number, rule: Text): ColumnDescription {
    return {
        en: `Wrong sorts within category ${category} (rule: ${rule.en}), counted only when the category was completed; timeouts do not count. Empty when category ${category} was not completed.`,
        de: `Falsche Zuordnungen in Kategorie ${category} (Regel: ${rule.de}), nur gezählt, wenn die Kategorie abgeschlossen wurde; Zeitüberschreitungen zählen nicht. Leer, wenn Kategorie ${category} nicht abgeschlossen wurde.`,
        unit: "count"
    }
}

const CS_COLOUR: Text = { en: "colour", de: "Farbe" }
const CS_SHAPE: Text = { en: "shape", de: "Form" }
const CS_NUMBER: Text = { en: "number", de: "Anzahl" }

// ---------------------------------------------------------------------------
// Moving words (approach_avoidance_zoom)
// ---------------------------------------------------------------------------

const AAZ_USABLE: Text = {
    en: "Usable times only: technically valid main trials with a correct first movement from 200 to 2000 ms after the word appeared (both included, whole milliseconds rounded down).",
    de: "Nur auswertbare Zeiten: technisch gültige Hauptdurchgänge mit einer richtigen ersten Bewegung von 200 bis 2000 ms nach dem Erscheinen des Wortes (beide eingeschlossen, ganze Millisekunden abgerundet)."
}

const AAZ_CELL_NAMES: Record<string, Text> = {
    PA: { en: "positive words brought closer (the rule A section)", de: "positive Wörter heranholen (der Abschnitt mit Regel A)" },
    PV: { en: "positive words moved away (the rule B section)", de: "positive Wörter wegbewegen (der Abschnitt mit Regel B)" },
    NA: { en: "negative words brought closer (the rule B section)", de: "negative Wörter heranholen (der Abschnitt mit Regel B)" },
    NV: { en: "negative words moved away (the rule A section)", de: "negative Wörter wegbewegen (der Abschnitt mit Regel A)" }
}

function aazMedian(cell: string): ColumnDescription {
    const name = AAZ_CELL_NAMES[cell]
    return {
        en: `Median reaction time, ${name.en}, one decimal. ${AAZ_USABLE.en} Empty without such a time.`,
        de: `Median der Reaktionszeit, ${name.de}, eine Nachkommastelle. ${AAZ_USABLE.de} Leer ohne solche Zeit.`,
        unit: "ms"
    }
}

function aazAccuracy(cell: string): ColumnDescription {
    const name = AAZ_CELL_NAMES[cell]
    return {
        en: `Accuracy, ${name.en}: correct first movements over the technically valid main trials of this condition, in percent with one decimal; a correct movement counts whatever its time, also under 200 ms or later than 2000 ms. Empty without a technically valid trial.`,
        de: `Trefferquote, ${name.de}: richtige erste Bewegungen über die technisch gültigen Hauptdurchgänge dieser Bedingung, in Prozent mit einer Nachkommastelle; eine richtige Bewegung zählt unabhängig von ihrer Zeit, auch unter 200 ms oder später als 2000 ms. Leer ohne technisch gültigen Durchgang.`,
        unit: "percent"
    }
}

function aazByCell(en: string, de: string, note?: Text): ColumnDescription {
    return {
        en: `${en}, per condition in the order PA|PV|NA|NV (positive closer, positive away, negative closer, negative away), separated by "|", for example "30|29|31|28". Main trials only; each condition has 32 trials when the run is complete.${note ? ` ${note.en}` : ""}`,
        de: `${de}, je Bedingung in der Reihenfolge PA|PV|NA|NV (positiv heran, positiv weg, negativ heran, negativ weg), getrennt durch "|", zum Beispiel "30|29|31|28". Nur Hauptdurchgänge; jede Bedingung hat 32 Durchgänge, wenn der Durchlauf vollständig ist.${note ? ` ${note.de}` : ""}`
    }
}

const AAZ_BLOCK_FORMAT: Text = {
    en: "6 characters per trial, without separators (384 for a complete section): the word as one hexadecimal digit (0 to 7 the positive main words, 8 to f the negative ones, in the order of the material), the movement chosen (\"a\" brought closer, \"v\" moved away, \"x\" none; upper case \"A\", \"V\", \"X\" for a technically invalid trial) and the time from the onset of the word in four digits (0000 to 9999; a longer time is written as 9999; \"----\" without an answer, which only an interrupted trial has); for example \"3a0612\". Whether the movement was correct follows from the section's rule and the word's valence",
    de: "6 Zeichen je Durchgang, ohne Trennzeichen (384 für einen vollständigen Abschnitt): das Wort als eine Hexadezimalziffer (0 bis 7 die positiven Hauptwörter, 8 bis f die negativen, in der Reihenfolge des Materials), die gewählte Bewegung (\"a\" herangeholt, \"v\" wegbewegt, \"x\" keine; Großbuchstaben \"A\", \"V\", \"X\" bei einem technisch ungültigen Durchgang) und die Zeit ab dem Erscheinen des Wortes in vier Ziffern (0000 bis 9999; eine längere Zeit steht als 9999; \"----\" ohne Antwort, was nur ein unterbrochener Durchgang hat); zum Beispiel \"3a0612\". Ob die Bewegung richtig war, folgt aus der Regel des Abschnitts und der Valenz des Wortes"
}

export const GROUP_10_DESCRIPTIONS: Readonly<Record<string, TaskColumnDescriptions>> = {
    location_probability: {
        version: "1.0",
        source: { file: "locationProbabilityLogic.ts", functions: ["computeLplSummary", "percentOrNull", "differenceOrNull", "whole", "oneDecimal", "lplDesignString"], fingerprint: "3498f96c" },
        columns: {
            effectTrain: {
                en: "Advantage of the frequent quarter in training: rtSparseTrain minus rtRichTrain. Positive: faster when the T was in the frequent quarter. It includes the gain from the T appearing in the same quarter as on the trial before. Empty when one of the two is missing, and empty when accuracy is below 80 or missing.",
                de: "Vorteil des häufigen Viertels im Training: rtSparseTrain minus rtRichTrain. Positiv: schneller, wenn das T im häufigen Viertel lag. Der Wert enthält den Gewinn, wenn das T im selben Viertel wie im Durchgang davor erschien. Leer, wenn einer der beiden Werte fehlt, und leer, wenn accuracy unter 80 liegt oder fehlt.",
                unit: "ms"
            },
            rtRichTrain: {
                en: "Median reaction time in the training blocks when the T was in the frequent quarter (the quarter that held the T more often during training), whole milliseconds. Correct responses only, without timeouts and without responses faster than 150 ms. Empty with fewer than 4 such responses.",
                de: "Median der Reaktionszeit in den Trainingsblöcken, wenn das T im häufigen Viertel lag (dem Viertel, in dem das T im Training öfter erschien), in ganzen Millisekunden. Nur richtige Antworten, ohne Zeitüberschreitungen und ohne Antworten schneller als 150 ms. Leer bei weniger als 4 solchen Antworten.",
                unit: "ms"
            },
            rtSparseTrain: {
                en: "Reaction time in the training blocks when the T was in one of the three other quarters, whole milliseconds, over the same responses as rtRichTrain. When the frequent quarter held 12 or more of every 24 training targets (the setting; 12 when the run carries no settings): the median of these trials pooled, empty with fewer than 4. With 6 or 9 of 24: the mean of the three medians of the single quarters, empty when one quarter has fewer than 4 such responses.",
                de: "Reaktionszeit in den Trainingsblöcken, wenn das T in einem der drei anderen Viertel lag, in ganzen Millisekunden, über dieselben Antworten wie rtRichTrain. Wenn das häufige Viertel 12 oder mehr von 24 Zielen im Training hatte (die Einstellung; 12, wenn der Durchlauf keine Einstellungen mitführt): der Median dieser Durchgänge zusammen, leer bei weniger als 4. Bei 6 oder 9 von 24: der Mittelwert der drei Mediane der einzelnen Viertel, leer, wenn ein Viertel weniger als 4 solche Antworten hat.",
                unit: "ms"
            },
            nRichTrain: lplCount(
                "Number of training trials in the frequent quarter that enter rtRichTrain: correct, in time and not faster than 150 ms.",
                "Anzahl der Trainingsdurchgänge im häufigen Viertel, die in rtRichTrain eingehen: richtig, in der Zeit und nicht schneller als 150 ms."
            ),
            nSparseTrain: lplCount(
                "The same number for the three other quarters together (rtSparseTrain).",
                "Dieselbe Anzahl für die drei anderen Viertel zusammen (rtSparseTrain)."
            ),
            effectTest: {
                en: "Advantage of the frequent quarter in the test blocks, where every quarter was equally likely: rtSparseTest minus rtRichTest. Positive: still faster in the quarter that was frequent during training. Empty when one of the two is missing, and empty when accuracy is below 80 or missing.",
                de: "Vorteil des häufigen Viertels in den Testblöcken, in denen jedes Viertel gleich wahrscheinlich war: rtSparseTest minus rtRichTest. Positiv: weiterhin schneller in dem Viertel, das im Training häufig war. Leer, wenn einer der beiden Werte fehlt, und leer, wenn accuracy unter 80 liegt oder fehlt.",
                unit: "ms"
            },
            rtRichTest: {
                en: "Median reaction time in the test blocks when the T was in the quarter that was frequent during training, whole milliseconds. Correct responses only, without timeouts and without responses faster than 150 ms. Empty with fewer than 4 such responses, or when the run has no test blocks.",
                de: "Median der Reaktionszeit in den Testblöcken, wenn das T in dem Viertel lag, das im Training häufig war, in ganzen Millisekunden. Nur richtige Antworten, ohne Zeitüberschreitungen und ohne Antworten schneller als 150 ms. Leer bei weniger als 4 solchen Antworten oder ohne Testblöcke.",
                unit: "ms"
            },
            rtSparseTest: {
                en: "Reaction time in the test blocks when the T was in one of the three other quarters: the mean of the three medians of the single quarters, over the same responses as rtRichTest, whole milliseconds. Empty when one of the three quarters has fewer than 4 such responses.",
                de: "Reaktionszeit in den Testblöcken, wenn das T in einem der drei anderen Viertel lag: der Mittelwert der drei Mediane der einzelnen Viertel, über dieselben Antworten wie rtRichTest, in ganzen Millisekunden. Leer, wenn eines der drei Viertel weniger als 4 solche Antworten hat.",
                unit: "ms"
            },
            nRichTest: lplCount(
                "Number of test trials in the frequent quarter that enter rtRichTest: correct, in time and not faster than 150 ms.",
                "Anzahl der Testdurchgänge im häufigen Viertel, die in rtRichTest eingehen: richtig, in der Zeit und nicht schneller als 150 ms."
            ),
            nSparseTest: lplCount(
                "The same number for the three other quarters together (rtSparseTest).",
                "Dieselbe Anzahl für die drei anderen Viertel zusammen (rtSparseTest)."
            ),
            effectTestNoRep: {
                en: "effectTest without the repeat trials: both reaction times are computed as for effectTest, but without the trials in which the T was in the same quarter as on the trial just before (for the first test trial, the last training trial). Positive: faster in the frequent quarter. Empty when one of the two reaction times is missing (fewer than 4 responses in a cell), and empty when accuracy is below 80 or missing.",
                de: "effectTest ohne die Wiederholungsdurchgänge: Beide Reaktionszeiten werden wie bei effectTest berechnet, aber ohne die Durchgänge, in denen das T im selben Viertel wie im unmittelbar vorigen Durchgang lag (beim ersten Testdurchgang der letzte Trainingsdurchgang). Positiv: schneller im häufigen Viertel. Leer, wenn eine der beiden Reaktionszeiten fehlt (weniger als 4 Antworten in einer Zelle), und leer, wenn accuracy unter 80 liegt oder fehlt.",
                unit: "ms"
            },
            effectTrainNoRep: {
                en: "effectTrain without the repeat trials: both reaction times are computed as for effectTrain, but without the training trials in which the T was in the same quarter as on the trial just before (for the first training trial, the last practice trial). Positive: faster in the frequent quarter. Empty when one of the two reaction times is missing, and empty when accuracy is below 80 or missing.",
                de: "effectTrain ohne die Wiederholungsdurchgänge: Beide Reaktionszeiten werden wie bei effectTrain berechnet, aber ohne die Trainingsdurchgänge, in denen das T im selben Viertel wie im unmittelbar vorigen Durchgang lag (beim ersten Trainingsdurchgang der letzte Übungsdurchgang). Positiv: schneller im häufigen Viertel. Leer, wenn eine der beiden Reaktionszeiten fehlt, und leer, wenn accuracy unter 80 liegt oder fehlt.",
                unit: "ms"
            },
            nRichTrainNoRep: lplCount(
                "Number of training trials in the frequent quarter that enter effectTrainNoRep: correct, in time, not faster than 150 ms and not a repeat of the quarter of the trial before.",
                "Anzahl der Trainingsdurchgänge im häufigen Viertel, die in effectTrainNoRep eingehen: richtig, in der Zeit, nicht schneller als 150 ms und keine Wiederholung des Viertels des vorigen Durchgangs."
            ),
            nSparseTrainNoRep: lplCount(
                "The same number for the three other quarters together.",
                "Dieselbe Anzahl für die drei anderen Viertel zusammen."
            ),
            effectTrainNoRep2: {
                en: "As effectTrainNoRep, but without the training trials in which the T was in the same quarter as on either of the two trials before. Positive: faster in the frequent quarter. Empty when one of the two reaction times is missing, and empty when accuracy is below 80 or missing.",
                de: "Wie effectTrainNoRep, aber ohne die Trainingsdurchgänge, in denen das T im selben Viertel wie in einem der beiden vorigen Durchgänge lag. Positiv: schneller im häufigen Viertel. Leer, wenn eine der beiden Reaktionszeiten fehlt, und leer, wenn accuracy unter 80 liegt oder fehlt.",
                unit: "ms"
            },
            nRichTrainNoRep2: lplCount(
                "Number of training trials in the frequent quarter that enter effectTrainNoRep2.",
                "Anzahl der Trainingsdurchgänge im häufigen Viertel, die in effectTrainNoRep2 eingehen."
            ),
            nSparseTrainNoRep2: lplCount(
                "The same number for the three other quarters together.",
                "Dieselbe Anzahl für die drei anderen Viertel zusammen."
            ),
            repeatBenefitTest: {
                en: "Gain from a repeated quarter in the test blocks: the mean reaction time of the test trials whose quarter differs from the trial before minus the mean of the test trials in the same quarter as the trial before, rounded to whole milliseconds. Means, not medians. Correct responses only, without timeouts and without responses faster than 150 ms. Positive: faster when the quarter repeated. Empty when one of the two groups has fewer than 4 such responses, and empty when accuracy is below 80 or missing.",
                de: "Gewinn durch ein wiederholtes Viertel in den Testblöcken: die mittlere Reaktionszeit der Testdurchgänge, deren Viertel sich vom vorigen Durchgang unterscheidet, minus der Mittelwert der Testdurchgänge im selben Viertel wie im vorigen Durchgang, auf ganze Millisekunden gerundet. Mittelwerte, keine Mediane. Nur richtige Antworten, ohne Zeitüberschreitungen und ohne Antworten schneller als 150 ms. Positiv: schneller, wenn sich das Viertel wiederholte. Leer, wenn eine der beiden Gruppen weniger als 4 solche Antworten hat, und leer, wenn accuracy unter 80 liegt oder fehlt.",
                unit: "ms"
            },
            nRepeatTest: lplCount(
                "Number of test trials in the same quarter as the trial before that enter repeatBenefitTest: correct, in time and not faster than 150 ms.",
                "Anzahl der Testdurchgänge im selben Viertel wie im vorigen Durchgang, die in repeatBenefitTest eingehen: richtig, in der Zeit und nicht schneller als 150 ms."
            ),
            effectTrainMean: {
                en: "effectTrain with means instead of medians: the mean reaction time of the training trials in the three other quarters (pooled, whatever the setting) minus the mean in the frequent quarter, rounded to whole milliseconds, over the same responses. Positive: faster in the frequent quarter. Empty when one of the two groups has fewer than 4 responses, and empty when accuracy is below 80 or missing.",
                de: "effectTrain mit Mittelwerten statt Medianen: die mittlere Reaktionszeit der Trainingsdurchgänge in den drei anderen Vierteln (zusammen, gleich bei welcher Einstellung) minus der Mittelwert im häufigen Viertel, auf ganze Millisekunden gerundet, über dieselben Antworten. Positiv: schneller im häufigen Viertel. Leer, wenn eine der beiden Gruppen weniger als 4 Antworten hat, und leer, wenn accuracy unter 80 liegt oder fehlt.",
                unit: "ms"
            },
            effectTrainNoRepMean: {
                en: "effectTrainMean without the training trials in the same quarter as the trial before.",
                de: "effectTrainMean ohne die Trainingsdurchgänge im selben Viertel wie im vorigen Durchgang.",
                unit: "ms"
            },
            effectTestMean: {
                en: "The same contrast of means in the test blocks: the mean reaction time in the three other quarters (pooled) minus the mean in the frequent quarter, rounded to whole milliseconds. Positive: faster in the frequent quarter. Empty when one of the two groups has fewer than 4 responses, and empty when accuracy is below 80 or missing.",
                de: "Derselbe Vergleich der Mittelwerte in den Testblöcken: die mittlere Reaktionszeit in den drei anderen Vierteln (zusammen) minus der Mittelwert im häufigen Viertel, auf ganze Millisekunden gerundet. Positiv: schneller im häufigen Viertel. Leer, wenn eine der beiden Gruppen weniger als 4 Antworten hat, und leer, wenn accuracy unter 80 liegt oder fehlt.",
                unit: "ms"
            },
            rtRichE1: lplEpoch("rich", 1),
            rtSparseE1: lplEpoch("sparse", 1),
            rtRichE2: lplEpoch("rich", 2),
            rtSparseE2: lplEpoch("sparse", 2),
            rtRichE3: lplEpoch("rich", 3),
            rtSparseE3: lplEpoch("sparse", 3),
            rtRichE4: lplEpoch("rich", 4),
            rtSparseE4: lplEpoch("sparse", 4),
            rtRichE5: lplEpoch("rich", 5),
            rtSparseE5: lplEpoch("sparse", 5),
            rtRichE6: lplEpoch("rich", 6),
            rtSparseE6: lplEpoch("sparse", 6),
            accuracy: {
                en: "Share of the main trials (training and test) answered correctly, in percent with one decimal; a trial without a response in time counts as an error, a correct response faster than 150 ms counts as correct. Empty without main trials. Below 80 the effect columns stay empty and qualityExclude is true.",
                de: "Anteil der richtig beantworteten Hauptdurchgänge (Training und Test), in Prozent mit einer Nachkommastelle; ein Durchgang ohne Antwort in der Zeit zählt als Fehler, eine richtige Antwort schneller als 150 ms als richtig. Leer ohne Hauptdurchgänge. Unter 80 bleiben die Effektspalten leer und qualityExclude ist true.",
                unit: "percent"
            },
            practiceAccuracy: {
                en: "The same share over the practice trials, in percent with one decimal. Empty when the run had no practice trials.",
                de: "Derselbe Anteil über die Übungsdurchgänge, in Prozent mit einer Nachkommastelle. Leer, wenn der Durchlauf keine Übungsdurchgänge hatte.",
                unit: "percent"
            },
            errRichTrain: {
                en: "Error rate in the training blocks when the T was in the frequent quarter: the share of these trials not answered correctly (a wrong response or none in time), in percent with one decimal. Empty when there is no such trial.",
                de: "Fehlerrate in den Trainingsblöcken, wenn das T im häufigen Viertel lag: Anteil dieser Durchgänge, die nicht richtig beantwortet wurden (falsche Antwort oder keine in der Zeit), in Prozent mit einer Nachkommastelle. Leer, wenn es keinen solchen Durchgang gibt.",
                unit: "percent"
            },
            errSparseTrain: {
                en: "The same error rate in the training blocks for the three other quarters together.",
                de: "Dieselbe Fehlerrate in den Trainingsblöcken für die drei anderen Viertel zusammen.",
                unit: "percent"
            },
            errRichTest: {
                en: "The same error rate in the test blocks for the quarter that was frequent during training.",
                de: "Dieselbe Fehlerrate in den Testblöcken für das Viertel, das im Training häufig war.",
                unit: "percent"
            },
            errSparseTest: {
                en: "The same error rate in the test blocks for the three other quarters together.",
                de: "Dieselbe Fehlerrate in den Testblöcken für die drei anderen Viertel zusammen.",
                unit: "percent"
            },
            medianRt: {
                en: "Median reaction time over all main trials (training and test), whole milliseconds. Correct responses only, without timeouts and without responses faster than 150 ms. Empty when there is no such response.",
                de: "Median der Reaktionszeit über alle Hauptdurchgänge (Training und Test), in ganzen Millisekunden. Nur richtige Antworten, ohne Zeitüberschreitungen und ohne Antworten schneller als 150 ms. Leer, wenn es keine solche Antwort gibt.",
                unit: "ms"
            },
            outerMinusInner: {
                en: "Eccentricity check: the median reaction time when the T was in the outer column of its quarter minus the median when it was in the inner column (next to the centre), each rounded to whole milliseconds first; training and test trials together, same responses as medianRt. Positive: slower far from the centre. Empty when one of the two columns has fewer than 4 such responses. Not tied to the accuracy rule.",
                de: "Prüfung der Exzentrizität: der Median der Reaktionszeit, wenn das T in der äußeren Spalte seines Viertels lag, minus der Median, wenn es in der inneren Spalte (nahe der Mitte) lag, beide zuerst auf ganze Millisekunden gerundet; Trainings- und Testdurchgänge zusammen, dieselben Antworten wie bei medianRt. Positiv: langsamer weit weg von der Mitte. Leer, wenn eine der beiden Spalten weniger als 4 solche Antworten hat. Hängt nicht an der Regel für accuracy.",
                unit: "ms"
            },
            richQuadrant: {
                en: "The frequent quarter of this run: \"TL\" top left, \"TR\" top right, \"BL\" bottom left, \"BR\" bottom right. It is drawn at random at the start; a restart in the same browser tab and session keeps it. Empty when the run recorded none.",
                de: "Das häufige Viertel dieses Durchlaufs: \"TL\" oben links, \"TR\" oben rechts, \"BL\" unten links, \"BR\" unten rechts. Es wird zu Beginn zufällig gezogen; ein Neustart im selben Browser-Tab und derselben Sitzung behält es. Leer, wenn der Durchlauf keines aufgezeichnet hat."
            },
            awarenessChoice: {
                en: "The answer to the closing question \"In which quarter did the T appear most often?\", with the same codes as richQuadrant. Empty when no quarter was chosen within the 30 seconds the question waits.",
                de: "Die Antwort auf die Abschlussfrage, in welchem Viertel das T am häufigsten erschien, mit denselben Kürzeln wie richQuadrant. Leer, wenn innerhalb der 30 Sekunden, die die Frage wartet, kein Viertel gewählt wurde."
            },
            awarenessCorrect: {
                en: "100 when awarenessChoice is the frequent quarter, 0 when it is another quarter (chance is one in four). Empty when either of the two is missing.",
                de: "100, wenn awarenessChoice das häufige Viertel ist, 0 bei einem anderen Viertel (Zufall: eins von vier). Leer, wenn einer der beiden Werte fehlt."
            },
            awarenessConfidence: {
                en: "The answer to \"How sure are you?\" after the closing question: 1 \"I guessed\", 2 \"I had a feeling\", 3 \"I am fairly sure\". Empty when the question is switched off in the settings, when no quarter was chosen, or when there was no answer within 30 seconds.",
                de: "Die Antwort auf die Frage, wie sicher man ist, nach der Abschlussfrage: 1 geraten, 2 eine Ahnung, 3 ziemlich sicher. Leer, wenn die Frage in den Einstellungen ausgeschaltet ist, wenn kein Viertel gewählt wurde oder wenn innerhalb von 30 Sekunden keine Antwort kam."
            },
            suspectCount: suspectCount(150, LPL_MAIN),
            suspectWarning: suspectWarning(150, LPL_MAIN),
            timeoutRate: {
                en: "Share of the main trials (training and test) without a response before the time limit (the setting, 4000 ms by default), in percent (whole number); 0 without main trials.",
                de: "Anteil der Hauptdurchgänge (Training und Test) ohne Antwort vor dem Zeitlimit (die Einstellung, standardmäßig 4000 ms), in Prozent (ganze Zahl); 0 ohne Hauptdurchgänge.",
                unit: "percent"
            },
            timeoutWarning: timeoutWarning(LPL_MAIN),
            qualityExclude: {
                en: "true when accuracy is below 80 or missing (no main trials), else false. All effect columns are then empty; an effect column can also be empty for other reasons, such as too few responses in a cell (see each column).",
                de: "true, wenn accuracy unter 80 liegt oder fehlt (keine Hauptdurchgänge), sonst false. Dann sind alle Effektspalten leer; eine Effektspalte kann auch aus anderen Gründen leer sein, etwa bei zu wenigen Antworten in einer Zelle (siehe die jeweilige Spalte)."
            },
            boxWidthPx: {
                en: "Median width of the search display on the screen at the onset of the main trials, in CSS pixels, whole number. Empty when no width was recorded.",
                de: "Median der Breite der Suchanzeige auf dem Bildschirm zu Beginn der Hauptdurchgänge, in CSS-Pixeln, ganze Zahl. Leer, wenn keine Breite aufgezeichnet wurde."
            },
            inputMode: {
                en: "How the main trials were answered: \"keys\" all with the F and J keys, \"touch\" all with the response rails on the screen, \"mixed\" both. Trials without a response in time do not count. Empty when no main trial was answered.",
                de: "Wie die Hauptdurchgänge beantwortet wurden: \"keys\" alle mit den Tasten F und J, \"touch\" alle mit den Antwortleisten auf dem Bildschirm, \"mixed\" beides. Durchgänge ohne Antwort in der Zeit zählen nicht. Leer, wenn kein Hauptdurchgang beantwortet wurde."
            },
            frameMs: {
                en: "Median interval between two screen frames, measured during the 2 seconds of the get-ready screen before the first trial, in milliseconds with one decimal (about 16.7 on a 60 Hz screen). Empty when it was not measured.",
                de: "Median des Abstands zwischen zwei Bildschirmbildern, gemessen während der 2 Sekunden des Bereit-Bildschirms vor dem ersten Durchgang, in Millisekunden mit einer Nachkommastelle (etwa 16.7 bei einem 60-Hz-Bildschirm). Leer, wenn er nicht gemessen wurde.",
                unit: "ms"
            },
            priorTrainingTrials: {
                en: "Training trials completed before this run in earlier starts of the task in the same browser tab, session and settings (a start broken off by a reload or a turned phone, or an earlier complete run), counted when the last of them was saved less than 3 hours before. 0: no earlier training. Empty when the run recorded no value.",
                de: "Trainingsdurchgänge, die vor diesem Durchlauf in früheren Starts der Aufgabe im selben Browser-Tab, derselben Sitzung und mit denselben Einstellungen abgeschlossen wurden (ein durch Neuladen oder Drehen des Telefons abgebrochener Start oder ein früherer vollständiger Durchlauf), gezählt, wenn der letzte davon vor weniger als 3 Stunden gespeichert wurde. 0: kein früheres Training. Leer, wenn der Durchlauf keinen Wert aufgezeichnet hat.",
                unit: "count"
            },
            priorRuns: {
                en: "Runs finished through the closing question before this one in the same browser tab, session and settings, under the same 3 hour rule. 0: the first complete run. Empty when the run recorded no value.",
                de: "Durchläufe, die vor diesem bis zum Ende mit der Abschlussfrage liefen, im selben Browser-Tab, derselben Sitzung und mit denselben Einstellungen, nach derselben 3-Stunden-Regel. 0: der erste vollständige Durchlauf. Leer, wenn der Durchlauf keinen Wert aufgezeichnet hat.",
                unit: "count"
            },
            questionResumed: {
                en: "true when the page was reloaded or rebuilt after the last trial and the closing question was shown again without repeating the trials (possible for 10 minutes after the last trial, in the same session run), else false.",
                de: "true, wenn die Seite nach dem letzten Durchgang neu geladen oder neu aufgebaut wurde und die Abschlussfrage erneut kam, ohne die Durchgänge zu wiederholen (möglich bis 10 Minuten nach dem letzten Durchgang, im selben Sitzungsdurchlauf), sonst false."
            },
            design: {
                en: "The settings of the run in one text, fields separated by spaces, for example \"v1.0 train=96 test=48 rich=12 items=3 offset=3 timeout=4000 practice=8 feedback=1 confidence=1\": task version, training trials, test trials (24 per block each), targets in the frequent quarter per 24 training trials, letters per quarter, how far the bar of each L distractor sits from its end (0 a plain L), time limit in ms, practice trials, error feedback in the main trials (1 on, 0 off), confidence question (1 on, 0 off). Empty when the run carries no settings.",
                de: "Die Einstellungen des Durchlaufs in einem Text, Felder durch Leerzeichen getrennt, zum Beispiel \"v1.0 train=96 test=48 rich=12 items=3 offset=3 timeout=4000 practice=8 feedback=1 confidence=1\": Aufgabenversion, Trainingsdurchgänge, Testdurchgänge (je 24 pro Block), Ziele im häufigen Viertel pro 24 Trainingsdurchgänge, Buchstaben pro Viertel, Abstand des Querstrichs jedes L-Ablenkers von seinem Ende (0 ein einfaches L), Zeitlimit in ms, Übungsdurchgänge, Fehlerrückmeldung in den Hauptdurchgängen (1 an, 0 aus), Sicherheitsfrage (1 an, 0 aus). Leer, wenn der Durchlauf keine Einstellungen mitführt."
            }
        }
    },
    cancellation_task: {
        version: "1.0",
        source: { file: "cancellationTaskLogic.ts", functions: ["computeCancellationSummary", "fieldPart", "share", "scoreField", "classifyPresses", "endCodeOf", "layoutCodeOf", "pressCodeOf", "encodePressLogs", "sideOf", "cellsOfLayout", "stimulusSetOfCells", "generatorVersionOf", "geometryVersionOf"], fingerprint: "585ce4cd" },
        columns: {
            f1End: {
                en: "How the first main field ended: \"d\" the student pressed \"Done\", \"t\" the 60 seconds of the field ran out (both regular ends); interrupted for technical reasons: \"h\" the page was in the background (also when the time ran out while it was), \"g\" the window width, the orientation or the field itself changed, \"z\" the zoom or the pinch zoom changed. Empty when the field was not reached.",
                de: "Wie das erste Hauptfeld endete: \"d\" mit „Fertig“, \"t\" die 60 Sekunden des Feldes liefen ab (beides reguläre Enden); aus technischen Gründen unterbrochen: \"h\" die Seite war im Hintergrund (auch wenn die Zeit währenddessen ablief), \"g\" die Fensterbreite, die Ausrichtung oder das Feld selbst änderte sich, \"z\" der Zoom oder der Pinch-Zoom änderte sich. Leer, wenn das Feld nicht erreicht wurde."
            },
            f1Hits: {
                en: "Hits in the first main field: the number of different targets marked (of 20); a target pressed again counts once. Empty when the field was interrupted for technical reasons or not reached.",
                de: "Treffer im ersten Hauptfeld: die Zahl der verschiedenen markierten Ziele (von 20); ein erneut gedrücktes Ziel zählt einmal. Leer, wenn das Feld aus technischen Gründen unterbrochen oder nicht erreicht wurde.",
                unit: "count"
            },
            f1False: {
                en: "False marks in the first main field: the number of different circles marked that are not targets (each counts once, at most 40). Empty when the field was interrupted for technical reasons or not reached.",
                de: "Falsche Markierungen im ersten Hauptfeld: die Zahl der verschiedenen markierten Kreise, die keine Ziele sind (jeder zählt einmal, höchstens 40). Leer, wenn das Feld aus technischen Gründen unterbrochen oder nicht erreicht wurde.",
                unit: "count"
            },
            f1RevImm: {
                en: "Immediate revisits in the first main field: presses on a circle already marked that was also the circle of the press just before (presses beside the circles do not break the order). Empty when the field was interrupted for technical reasons or not reached.",
                de: "Unmittelbare Wiederholungen im ersten Hauptfeld: Drücke auf einen schon markierten Kreis, der auch der Kreis des Drucks direkt davor war (Drücke neben die Kreise unterbrechen die Reihenfolge nicht). Leer, wenn das Feld aus technischen Gründen unterbrochen oder nicht erreicht wurde.",
                unit: "count"
            },
            f1RevDel: {
                en: "Delayed revisits in the first main field: presses on a circle already marked after another circle was pressed in between. Empty when the field was interrupted for technical reasons or not reached.",
                de: "Verzögerte Wiederholungen im ersten Hauptfeld: Drücke auf einen schon markierten Kreis, nachdem dazwischen ein anderer Kreis gedrückt wurde. Leer, wenn das Feld aus technischen Gründen unterbrochen oder nicht erreicht wurde.",
                unit: "count"
            },
            f1Outside: {
                en: "Presses on the first main field beside the circles: in the gaps between the 44 × 44 pixel press areas of the circles or in the margins of the field. Empty when the field was interrupted for technical reasons or not reached.",
                de: "Drücke auf das erste Hauptfeld neben die Kreise: in die Lücken zwischen den 44 × 44 Pixel großen Druckflächen der Kreise oder in die Ränder des Feldes. Leer, wenn das Feld aus technischen Gründen unterbrochen oder nicht erreicht wurde.",
                unit: "count"
            },
            f1Ms: {
                en: "Time from the moment the circles of the first main field appeared to the press on \"Done\", whole milliseconds. Empty when the time ran out, when the field was interrupted, or when it was not reached.",
                de: "Zeit vom Erscheinen der Kreise des ersten Hauptfeldes bis zum Druck auf „Fertig“, in ganzen Millisekunden. Leer, wenn die Zeit ablief, das Feld unterbrochen oder nicht erreicht wurde.",
                unit: "ms"
            },
            f1OmitL: {
                en: "Targets left out in the left half of the first main field (columns 1 to 3 of the upright field, 1 to 5 of the wide field; 10 targets per half). Empty when the field was interrupted for technical reasons or not reached.",
                de: "Ausgelassene Ziele in der linken Hälfte des ersten Hauptfeldes (Spalten 1 bis 3 des hohen Feldes, 1 bis 5 des breiten Feldes; 10 Ziele je Hälfte). Leer, wenn das Feld aus technischen Gründen unterbrochen oder nicht erreicht wurde.",
                unit: "count"
            },
            f1OmitR: {
                en: "Targets left out in the right half of the first main field (columns 4 to 6 of the upright field, 6 to 10 of the wide field). Empty when the field was interrupted for technical reasons or not reached.",
                de: "Ausgelassene Ziele in der rechten Hälfte des ersten Hauptfeldes (Spalten 4 bis 6 des hohen Feldes, 6 bis 10 des breiten Feldes). Leer, wenn das Feld aus technischen Gründen unterbrochen oder nicht erreicht wurde.",
                unit: "count"
            },
            f1First: {
                en: "The half of the first target marked in the first main field: \"L\" left, \"R\" right, \"n\" no target was marked. Empty when the field was interrupted for technical reasons or not reached.",
                de: "Die Hälfte des ersten markierten Zieles im ersten Hauptfeld: \"L\" links, \"R\" rechts, \"n\" kein Ziel markiert. Leer, wenn das Feld aus technischen Gründen unterbrochen oder nicht erreicht wurde."
            },
            f1Layout: {
                en: "The first main field as it ended, 60 characters, one per circle, row by row from the top left (6 per row in the upright field, 10 in the wide field): \"t\" target, \"u\" open at the bottom, \"c\" closed (default set), \"l\" open on the left, \"r\" open on the right (closed set, where \"t\" is the closed target); upper case where the circle was marked. Also written for an interrupted field. Empty when the field was not reached.",
                de: "Das erste Hauptfeld, wie es endete, 60 Zeichen, eines je Kreis, Zeile für Zeile von oben links (6 je Zeile im hohen Feld, 10 im breiten Feld): \"t\" Ziel, \"u\" unten offen, \"c\" geschlossen (Standardsatz), \"l\" links offen, \"r\" rechts offen (Satz mit geschlossenen Zielen, in dem \"t\" das geschlossene Ziel ist); Großbuchstaben, wo der Kreis markiert wurde. Auch bei einem unterbrochenen Feld geschrieben. Leer, wenn das Feld nicht erreicht wurde."
            },
            f1Log: {
                en: "Every press on the first main field in order, at most 400 characters (the rest continues in f1Log2). Each press is six characters (0 to 9, a to z, A to Z): the circle (0 to 59, row by row), the offset from its centre in x and in y (\"o\" = 0, one step per pixel, 24 pixels at most each way) and the time since the circles appeared in hundredths of a second (three characters, base 62); a press beside the circles has \"~\" in front and names the nearest circle. Also written for an interrupted field. Empty when the field had no press or was not reached.",
                de: "Jeder Druck auf das erste Hauptfeld der Reihe nach, höchstens 400 Zeichen (der Rest folgt in f1Log2). Jeder Druck hat sechs Zeichen (0 bis 9, a bis z, A bis Z): der Kreis (0 bis 59, Zeile für Zeile), der Abstand von seiner Mitte in x und in y (\"o\" = 0, ein Schritt je Pixel, höchstens 24 Pixel in jede Richtung) und die Zeit seit dem Erscheinen der Kreise in Hundertstelsekunden (drei Zeichen, Basis 62); ein Druck neben die Kreise hat \"~\" davor und nennt den nächsten Kreis. Auch bei einem unterbrochenen Feld geschrieben. Leer, wenn es im Feld keinen Druck gab oder das Feld nicht erreicht wurde."
            },
            f1Log2: {
                en: "The continuation of f1Log, at most 400 more characters; an empty text when f1Log held every press. Presses beyond the two texts are counted in logTruncated.",
                de: "Die Fortsetzung von f1Log, höchstens 400 weitere Zeichen; ein leerer Text, wenn f1Log alle Drücke enthielt. Drücke über beide Texte hinaus zählt logTruncated."
            },
            f2End: ctSecond("f1End", "f1End"),
            f2Hits: ctSecond("f1Hits", "f1Hits", "count"),
            f2False: ctSecond("f1False", "f1False", "count"),
            f2RevImm: ctSecond("f1RevImm", "f1RevImm", "count"),
            f2RevDel: ctSecond("f1RevDel", "f1RevDel", "count"),
            f2Outside: ctSecond("f1Outside", "f1Outside", "count"),
            f2Ms: ctSecond("f1Ms", "f1Ms", "ms"),
            f2OmitL: ctSecond("f1OmitL", "f1OmitL", "count"),
            f2OmitR: ctSecond("f1OmitR", "f1OmitR", "count"),
            f2First: ctSecond("f1First", "f1First"),
            f2Layout: ctSecond("f1Layout", "f1Layout"),
            f2Log: ctSecond("f1Log (continued in f2Log2)", "f1Log (fortgesetzt in f2Log2)"),
            f2Log2: ctSecond("f1Log2", "f1Log2"),
            validFields: {
                en: "Number of main fields (0 to 2) that began and ended regularly, with \"Done\" or the time limit; an interrupted field does not count and is not replaced.",
                de: "Anzahl der Hauptfelder (0 bis 2), die begonnen und regulär beendet wurden, mit „Fertig“ oder durch das Zeitlimit; ein unterbrochenes Feld zählt nicht und wird nicht ersetzt.",
                unit: "count"
            },
            hitShare: {
                en: "With two regularly ended main fields: the mean of the two hit shares, each the hits as a percentage of the 20 targets of the field, not rounded (for example 92.5). Empty unless validFields is 2.",
                de: "Bei zwei regulär beendeten Hauptfeldern: der Mittelwert der beiden Trefferanteile, jeder die Treffer in Prozent der 20 Ziele des Feldes, nicht gerundet (zum Beispiel 92.5). Leer, wenn validFields nicht 2 ist.",
                unit: "percent"
            },
            hitShareOne: {
                en: "With exactly one regularly ended main field: its hits as a percentage of its 20 targets, not rounded. Empty unless validFields is 1.",
                de: "Bei genau einem regulär beendeten Hauptfeld: seine Treffer in Prozent seiner 20 Ziele, nicht gerundet. Leer, wenn validFields nicht 1 ist.",
                unit: "percent"
            },
            sideIndex: {
                en: "With two regularly ended main fields: the mean over both of the targets left out on the left minus those left out on the right, not rounded (a multiple of 0.5). Positive: more targets left out on the left; 0 also without any omission. Empty unless validFields is 2.",
                de: "Bei zwei regulär beendeten Hauptfeldern: der Mittelwert über beide aus den links ausgelassenen minus den rechts ausgelassenen Zielen, nicht gerundet (ein Vielfaches von 0.5). Positiv: links mehr Ziele ausgelassen; 0 auch ohne jede Auslassung. Leer, wenn validFields nicht 2 ist."
            },
            practice: {
                en: "The practice field (3 × 4 circles, 4 targets) as \"hits:false marks:revisits:end\", for example \"4:0:1:d\": revisits are immediate and delayed together, the end uses the codes of f1End (the practice field has 30 seconds). Counted also when the practice was interrupted. Empty when the practice field was not reached.",
                de: "Das Übungsfeld (3 × 4 Kreise, 4 Ziele) als \"Treffer:falsche Markierungen:Wiederholungen:Ende\", zum Beispiel \"4:0:1:d\": Wiederholungen unmittelbar und verzögert zusammen, das Ende mit den Kürzeln von f1End (das Übungsfeld hat 30 Sekunden). Auch bei einer unterbrochenen Übung gezählt. Leer, wenn das Übungsfeld nicht erreicht wurde."
            },
            seed: {
                en: "The random number from which the practice field and both main fields were generated; with generatorVersion it reproduces them. Empty when the run recorded none.",
                de: "Die Zufallszahl, aus der das Übungsfeld und beide Hauptfelder erzeugt wurden; mit generatorVersion lassen sie sich wiederherstellen. Leer, wenn der Durchlauf keine aufgezeichnet hat."
            },
            generatorVersion: {
                en: "The rule that generated the fields: \"ct-gen-1\" upright field with the targets open at the top, \"ct-gen-1c\" upright field with closed targets, \"ct-gen-1w\" wide field with targets open at the top, \"ct-gen-1wc\" wide field with closed targets.",
                de: "Die Regel, nach der die Felder erzeugt wurden: \"ct-gen-1\" hohes Feld mit oben offenen Zielen, \"ct-gen-1c\" hohes Feld mit geschlossenen Zielen, \"ct-gen-1w\" breites Feld mit oben offenen Zielen, \"ct-gen-1wc\" breites Feld mit geschlossenen Zielen."
            },
            geometryVersion: {
                en: "The geometry of the field that the circle numbers and offsets of the logs refer to: \"ct-geom-1\" upright, 6 columns by 10 rows; \"ct-geom-1w\" wide, 10 columns by 6 rows. Circles 48 pixels apart.",
                de: "Die Geometrie des Feldes, auf die sich die Kreisnummern und Abstände der Protokolle beziehen: \"ct-geom-1\" hoch, 6 Spalten mal 10 Zeilen; \"ct-geom-1w\" breit, 10 Spalten mal 6 Zeilen. Kreise im Abstand von 48 Pixeln."
            },
            uiLanguage: {
                en: "The language of the app during the run, as a code such as \"en\" or \"de\". Empty when the run recorded none.",
                de: "Die Sprache der App während des Durchlaufs, als Kürzel wie \"en\" oder \"de\". Leer, wenn der Durchlauf keine aufgezeichnet hat."
            },
            viewport: {
                en: "The size of the browser window when the first main field began, as \"width x height\" in CSS pixels, for example \"1366x768\". Empty when the first main field was not reached.",
                de: "Die Größe des Browserfensters zu Beginn des ersten Hauptfeldes, als \"Breite x Höhe\" in CSS-Pixeln, zum Beispiel \"1366x768\". Leer, wenn das erste Hauptfeld nicht erreicht wurde."
            },
            devicePixelRatio: {
                en: "The device pixel ratio of the screen at the end of the first main field that recorded one (else of the practice field), three decimals. Empty when none was recorded.",
                de: "Das Verhältnis von Geräte- zu CSS-Pixeln am Ende des ersten Hauptfeldes, das eines aufgezeichnet hat (sonst des Übungsfeldes), drei Nachkommastellen. Leer, wenn keines aufgezeichnet wurde."
            },
            stageLayout: {
                en: "How the main fields were laid out: \"p\" with the status line and \"Done\" below the field, \"l\" with both beside it (a short window), \"pl\" one field each way. Empty without a main field.",
                de: "Wie die Hauptfelder angeordnet waren: \"p\" mit Statuszeile und „Fertig“ unter dem Feld, \"l\" mit beidem daneben (ein niedriges Fenster), \"pl\" je ein Feld auf jede Art. Leer ohne Hauptfeld."
            },
            inputs: {
                en: "The presses on the main fields by input, as \"m\" mouse, \"t\" touch and \"p\" pen, each followed by its count, for example \"m12t0p0\". Every press counts, also beside the circles and in interrupted fields.",
                de: "Die Drücke auf die Hauptfelder nach Eingabeart, als \"m\" Maus, \"t\" Berührung und \"p\" Stift, jeweils gefolgt von ihrer Anzahl, zum Beispiel \"m12t0p0\". Jeder Druck zählt, auch neben die Kreise und in unterbrochenen Feldern."
            },
            outsideRunner: {
                en: "Presses on the task area outside the field (except \"Done\") while a main field was on screen, over both main fields.",
                de: "Drücke auf den Aufgabenbereich außerhalb des Feldes (außer „Fertig“), während ein Hauptfeld zu sehen war, über beide Hauptfelder.",
                unit: "count"
            },
            logTruncated: {
                en: "Presses of the two main fields that are missing from the logs because both texts of their field were full; the scores still use every press. 0 normally.",
                de: "Drücke der beiden Hauptfelder, die in den Protokollen fehlen, weil beide Texte ihres Feldes voll waren; die Werte nutzen trotzdem jeden Druck. Normalerweise 0.",
                unit: "count"
            },
            blurCount: {
                en: "Times another window took the focus while a main field was on screen, over both main fields. Only recorded; it ends nothing.",
                de: "Wie oft ein anderes Fenster den Fokus bekam, während ein Hauptfeld zu sehen war, über beide Hauptfelder. Nur aufgezeichnet; es beendet nichts.",
                unit: "count"
            },
            skipped: {
                en: "true when \"Skip task\" was chosen before the first main field began (the practice may have been done), else false.",
                de: "true, wenn die Aufgabe übersprungen wurde, bevor das erste Hauptfeld begann (die Übung kann stattgefunden haben), sonst false."
            },
            endedEarly: {
                en: "true when \"Skip task\" was chosen after the first main field and before the second, else false.",
                de: "true, wenn die Aufgabe nach dem ersten und vor dem zweiten Hauptfeld übersprungen wurde, sonst false."
            },
            repeat: {
                en: "true when this device had already begun the first main field of this task earlier in the same session run (for example before a reload); never on the try-out page. Such a run is kept apart from the class results.",
                de: "true, wenn dieses Gerät das erste Hauptfeld dieser Aufgabe schon früher im selben Sitzungsdurchlauf begonnen hatte (etwa vor einem Neuladen); auf der Ausprobierseite nie. Ein solcher Durchlauf wird von den Klassenergebnissen getrennt gehalten."
            },
            qualityExclude: {
                en: "The same as repeat: true for a repeated run, else false. No other rule excludes a run.",
                de: "Dasselbe wie repeat: true bei einem wiederholten Durchlauf, sonst false. Keine andere Regel schließt einen Durchlauf aus."
            },
            durationSec: {
                en: "Seconds from the button that starts the practice to the end of the run, one decimal. Empty when the task was skipped on the first screen.",
                de: "Sekunden vom Knopf, der die Übung startet, bis zum Ende des Durchlaufs, eine Nachkommastelle. Leer, wenn die Aufgabe auf dem ersten Bildschirm übersprungen wurde."
            },
            fieldFormat: {
                en: "The field format of the settings: \"upright\" 6 columns by 10 rows (the default), \"wide\" 10 columns by 6 rows.",
                de: "Das Feldformat der Einstellungen: \"upright\" 6 Spalten mal 10 Zeilen (Voreinstellung), \"wide\" 10 Spalten mal 6 Zeilen."
            },
            stimulusSet: {
                en: "The circles of the settings: \"gapTop\" targets open at the top among circles open at the bottom and closed circles (the default), \"closed\" closed targets among circles open on the left and open on the right.",
                de: "Die Kreise der Einstellungen: \"gapTop\" oben offene Ziele zwischen unten offenen und geschlossenen Kreisen (Voreinstellung), \"closed\" geschlossene Ziele zwischen links und rechts offenen Kreisen."
            },
            falseLeftGap: {
                en: "Closed set only: the circles open on the left that were marked (false marks), summed over the regularly ended main fields. Empty with targets open at the top, and without a regularly ended main field.",
                de: "Nur beim Satz mit geschlossenen Zielen: die markierten links offenen Kreise (falsche Markierungen), summiert über die regulär beendeten Hauptfelder. Leer bei oben offenen Zielen und ohne regulär beendetes Hauptfeld.",
                unit: "count"
            },
            falseRightGap: {
                en: "The same for the circles open on the right.",
                de: "Dasselbe für die rechts offenen Kreise.",
                unit: "count"
            },
            suspectCount: {
                en: "Always 0: this task does not check for too fast responses.",
                de: "Immer 0: Diese Aufgabe prüft nicht auf zu schnelle Antworten."
            },
            timeoutRate: {
                en: "Always 0: a field whose time ran out is a regular end in this task.",
                de: "Immer 0: Ein Feld, dessen Zeit ablief, ist in dieser Aufgabe ein reguläres Ende."
            }
        }
    },
    transitive_inference: {
        version: "1.0",
        source: { file: "transitiveInferenceLogic.ts", functions: ["computeTransitiveInferenceSummary", "round", "percentOf", "byPlace", "scoreLearningBlock", "blockMeetsCriterion", "criterionAfter", "firstPositionsOf", "formatRankOrder", "responseCode", "accuracyCode", "rtCode", "encodeLearningTrial", "encodeTestTrial"], fingerprint: "e315f7d5" },
        columns: {
            materialVersion: {
                en: "The version of the material: \"transitive-six-de-v1\" with the German interface, \"transitive-six-en-v1\" with any other language (the same six names).",
                de: "Die Version des Materials: \"transitive-six-de-v1\" mit der deutschen Oberfläche, \"transitive-six-en-v1\" mit jeder anderen Sprache (dieselben sechs Namen)."
            },
            uiLanguage: {
                en: "The language of the app during the run, as a code such as \"en\" or \"de\". Empty when the run recorded none.",
                de: "Die Sprache der App während des Durchlaufs, als Kürzel wie \"en\" oder \"de\". Leer, wenn der Durchlauf keine aufgezeichnet hat."
            },
            rankOrder: {
                en: "The hidden ranking of this run, drawn at random on the device: the six names from the highest rank (A) to the lowest (F), separated by \">\", for example \"Pali>Naro>Sefi>Tumo>Loda>Veku\". The rank letters of the other columns refer to it. Empty when the run recorded none.",
                de: "Die verborgene Rangfolge dieses Durchlaufs, auf dem Gerät zufällig gezogen: die sechs Namen vom höchsten Rang (A) bis zum niedrigsten (F), getrennt durch \">\", zum Beispiel \"Pali>Naro>Sefi>Tumo>Loda>Veku\". Die Rangbuchstaben der anderen Spalten beziehen sich darauf. Leer, wenn der Durchlauf keine aufgezeichnet hat."
            },
            practiced: {
                en: "true when all four practice comparisons (with two other names) were answered or ran out of time, else false.",
                de: "true, wenn alle vier Übungsvergleiche (mit zwei anderen Namen) beantwortet wurden oder ihre Zeit ablief, sonst false."
            },
            practiceCorrect: {
                en: "Correct answers among the practice comparisons (of 4); not scored. Empty without a practice comparison.",
                de: "Richtige Antworten unter den Übungsvergleichen (von 4); nicht gewertet. Leer ohne Übungsvergleich.",
                unit: "count"
            },
            blocksCompleted: {
                en: "Number of learning blocks of 20 comparisons that were completed (0 to 4); voided comparisons count towards the 20.",
                de: "Anzahl der vollständig durchlaufenen Lernblöcke mit 20 Vergleichen (0 bis 4); ungültige Vergleiche zählen zu den 20.",
                unit: "count"
            },
            blockCorrect: {
                en: "Correct answers of 20 per completed learning block, in block order, separated by \"|\", for example \"15|18\". Empty without a completed block.",
                de: "Richtige Antworten von 20 je vollständigem Lernblock, in der Reihenfolge der Blöcke, getrennt durch \"|\", zum Beispiel \"15|18\". Leer ohne vollständigen Block."
            },
            blockPairCorrect: {
                en: "Correct answers of 4 per trained pair in each completed learning block: per block the pairs AB, BC, CD, DE, EF separated by \",\", the blocks separated by \"|\", for example \"3,3,2,4,3|4,4,3,3,4\". Empty without a completed block.",
                de: "Richtige Antworten von 4 je geübtem Paar in jedem vollständigen Lernblock: je Block die Paare AB, BC, CD, DE, EF getrennt durch \",\", die Blöcke getrennt durch \"|\", zum Beispiel \"3,3,2,4,3|4,4,3,3,4\". Leer ohne vollständigen Block."
            },
            learnAccPct: {
                en: "Share of correct answers over the completed learning blocks, in percent with one decimal; no answer in time and voided comparisons count as wrong. Empty without a completed block.",
                de: "Anteil richtiger Antworten über die vollständigen Lernblöcke, in Prozent mit einer Nachkommastelle; keine Antwort in der Zeit und ungültige Vergleiche zählen als falsch. Leer ohne vollständigen Block.",
                unit: "percent"
            },
            learnTimeouts: {
                en: "Learning comparisons without an answer within 4 seconds, an unfinished block included.",
                de: "Lernvergleiche ohne Antwort innerhalb von 4 Sekunden, einen nicht beendeten Block eingeschlossen.",
                unit: "count"
            },
            learnVoided: {
                en: "Learning comparisons voided by an interruption (hidden page, window without focus, or the end dialog opened on them); they are never shown again.",
                de: "Lernvergleiche, die durch eine Unterbrechung ungültig wurden (Seite im Hintergrund, Fenster ohne Fokus oder der Beenden-Dialog über ihnen geöffnet); sie werden nicht wiederholt.",
                unit: "count"
            },
            criterionReached: {
                en: "The learning criterion, from the learning data only: true when, from block 2 on, two consecutive completed blocks each had at least 17 of 20 correct and at least 3 of 4 for every pair; false when four blocks were completed without that. Empty when learning did not end (the task was ended before).",
                de: "Das Lernkriterium, nur aus den Lerndaten: true, wenn ab Block 2 zwei aufeinanderfolgende vollständige Blöcke je mindestens 17 von 20 richtig und für jedes Paar mindestens 3 von 4 hatten; false, wenn vier Blöcke ohne das abgeschlossen wurden. Leer, wenn die Lernphase nicht endete (die Aufgabe wurde vorher beendet)."
            },
            criterionBlock: {
                en: "The block (2 to 4) after which the criterion was reached and learning ended. Empty when it was not reached.",
                de: "Der Block (2 bis 4), nach dem das Kriterium erreicht war und die Lernphase endete. Leer, wenn es nicht erreicht wurde."
            },
            learningComplete: {
                en: "true when the learning phase ended regularly, by the criterion or after block 4, else false.",
                de: "true, wenn die Lernphase regulär endete, durch das Kriterium oder nach Block 4, sonst false."
            },
            testComplete: {
                en: "true when all 48 test comparisons were shown (answered, without an answer in time, or voided) and the task was not ended with \"End task\", else false. The test values exist only then.",
                de: "true, wenn alle 48 Testvergleiche gezeigt wurden (beantwortet, ohne Antwort in der Zeit oder ungültig) und die Aufgabe nicht mit „Aufgabe beenden“ beendet wurde, sonst false. Nur dann gibt es die Testwerte."
            },
            testValid: {
                en: "true when testComplete is true and at most 9 test comparisons had no answer within 4 seconds (voided ones do not count here), else false. With more, the test values are shown to the student only.",
                de: "true, wenn testComplete true ist und höchstens 9 Testvergleiche ohne Antwort innerhalb von 4 Sekunden blieben (ungültige zählen hier nicht), sonst false. Bei mehr werden die Testwerte nur der Person selbst gezeigt."
            },
            testTimeouts: {
                en: "Test comparisons without an answer within 4 seconds.",
                de: "Testvergleiche ohne Antwort innerhalb von 4 Sekunden.",
                unit: "count"
            },
            testVoided: {
                en: "Test comparisons voided by an interruption (hidden page, window without focus, or the end dialog opened on them).",
                de: "Testvergleiche, die durch eine Unterbrechung ungültig wurden (Seite im Hintergrund, Fenster ohne Fokus oder der Beenden-Dialog über ihnen geöffnet).",
                unit: "count"
            },
            innerPct: {
                en: "Transfer to the untrained inner pairs: the mean of innerBDPct, innerBEPct and innerCEPct, in percent with one decimal (chance is 50). Empty unless testComplete is true.",
                de: "Transfer auf die ungeübten inneren Paare: der Mittelwert von innerBDPct, innerBEPct und innerCEPct, in Prozent mit einer Nachkommastelle (Zufall: 50). Leer, wenn testComplete nicht true ist.",
                unit: "percent"
            },
            innerBDPct: tiInnerPair("BD", "B", "D", 2),
            innerBEPct: tiInnerPair("BE", "B", "E", 3),
            innerCEPct: tiInnerPair("CE", "C", "E", 2),
            neighbourPct: {
                en: "Accuracy in the test for the trained neighbouring pairs (AB, BC, CD, DE, EF, twice each): correct answers of 10, in percent with one decimal; no answer in time and voided comparisons count as wrong. Empty unless testComplete is true.",
                de: "Genauigkeit im Test bei den geübten Nachbarpaaren (AB, BC, CD, DE, EF, je zweimal): richtige Antworten von 10, in Prozent mit einer Nachkommastelle; keine Antwort in der Zeit und ungültige Vergleiche zählen als falsch. Leer, wenn testComplete nicht true ist.",
                unit: "percent"
            },
            endpointPct: {
                en: "Accuracy in the test for the untrained pairs with an endpoint (AC, AD, AE, AF, BF, CF, DF, twice each): correct answers of 14, in percent with one decimal, counted as neighbourPct. Empty unless testComplete is true.",
                de: "Genauigkeit im Test bei den ungeübten Paaren mit Endpunkt (AC, AD, AE, AF, BF, CF, DF, je zweimal): richtige Antworten von 14, in Prozent mit einer Nachkommastelle, gezählt wie neighbourPct. Leer, wenn testComplete nicht true ist.",
                unit: "percent"
            },
            firstEncounterCorrect: {
                en: "Number of inner pairs (BD, BE, CE) whose first test comparison was answered correctly (0 to 3). Empty unless testComplete is true.",
                de: "Anzahl der inneren Paare (BD, BE, CE), deren erster Testvergleich richtig beantwortet wurde (0 bis 3). Leer, wenn testComplete nicht true ist.",
                unit: "count"
            },
            firstPositions: {
                en: "The place (1 to 48) of the first test comparison of each inner pair, as \"BD:5|BE:2|CE:9\"; \"-\" for a pair that was not shown. Also written for an incomplete test. Empty without a test comparison.",
                de: "Die Stelle (1 bis 48) des ersten Testvergleichs jedes inneren Paares, als \"BD:5|BE:2|CE:9\"; \"-\" für ein Paar, das nicht gezeigt wurde. Auch bei einem unvollständigen Test geschrieben. Leer ohne Testvergleich."
            },
            distanceAccDelta: {
                en: "Distance effect in accuracy: innerBEPct (rank distance 3) minus the mean of innerBDPct and innerCEPct (distance 2), in percentage points with one decimal. Positive: the farther pair was answered more accurately. Empty unless testComplete is true.",
                de: "Distanzeffekt in der Genauigkeit: innerBEPct (Rangabstand 3) minus der Mittelwert von innerBDPct und innerCEPct (Abstand 2), in Prozentpunkten mit einer Nachkommastelle. Positiv: das weiter entfernte Paar wurde genauer beantwortet. Leer, wenn testComplete nicht true ist.",
                unit: "points"
            },
            rtBDMedian: tiRtMedian("BD"),
            rtBEMedian: tiRtMedian("BE"),
            rtCEMedian: tiRtMedian("CE"),
            rtDist2: {
                en: "Time at rank distance 2: the mean of rtBDMedian and rtCEMedian, one decimal. Empty unless rtEligible is true.",
                de: "Zeit bei Rangabstand 2: der Mittelwert von rtBDMedian und rtCEMedian, eine Nachkommastelle. Leer, wenn rtEligible nicht true ist.",
                unit: "ms"
            },
            rtDist3: {
                en: "Time at rank distance 3: rtBEMedian. Empty unless rtEligible is true.",
                de: "Zeit bei Rangabstand 3: rtBEMedian. Leer, wenn rtEligible nicht true ist.",
                unit: "ms"
            },
            rtDistanceAdvantage: {
                en: "rtDist2 minus rtDist3, one decimal. Positive: the farther pair (distance 3) was answered faster. Empty when one of the two is missing.",
                de: "rtDist2 minus rtDist3, eine Nachkommastelle. Positiv: das weiter entfernte Paar (Abstand 3) wurde schneller beantwortet. Leer, wenn einer der beiden Werte fehlt.",
                unit: "ms"
            },
            rtEligible: {
                en: "true when testComplete is true and each of the three inner pairs has at least 4 correct test answers with a time, else false. rtDist2, rtDist3 and rtDistanceAdvantage exist only then.",
                de: "true, wenn testComplete true ist und jedes der drei inneren Paare mindestens 4 richtige Testantworten mit einer Zeit hat, sonst false. Nur dann gibt es rtDist2, rtDist3 und rtDistanceAdvantage."
            },
            aborted: {
                en: "true when the run was ended with \"End task\", else false.",
                de: "true, wenn der Durchlauf mit „Aufgabe beenden“ beendet wurde, sonst false."
            },
            abortPhase: {
                en: "Where the run was ended with \"End task\": \"start\" on the first screen, \"practice\" during the practice or on the screen after it, \"learning\" during the learning phase or a note between its blocks, \"test\" on the screen before the test or during it. Empty when the run was not ended that way.",
                de: "Wo der Durchlauf mit „Aufgabe beenden“ beendet wurde: \"start\" auf dem ersten Bildschirm, \"practice\" während der Übung oder auf dem Bildschirm danach, \"learning\" während der Lernphase oder eines Hinweises zwischen ihren Blöcken, \"test\" auf dem Bildschirm vor dem Test oder während des Tests. Leer, wenn der Durchlauf nicht so beendet wurde."
            },
            interrupted: {
                en: "true when the learning or test phase was interrupted: the page went into the background or the window lost the focus during a comparison or a note between blocks, or the end dialog was opened on a comparison that was then voided; else false. An interrupted practice comparison is only repeated; the run never counts as interrupted because of it.",
                de: "true, wenn die Lern- oder Testphase unterbrochen wurde: Die Seite ging in den Hintergrund oder das Fenster verlor den Fokus während eines Vergleichs oder eines Hinweises zwischen den Blöcken, oder der Beenden-Dialog wurde über einem Vergleich geöffnet, der dadurch ungültig wurde; sonst false. Ein unterbrochener Übungsvergleich wird nur wiederholt; der Durchlauf gilt dadurch nie als unterbrochen."
            },
            interruptReason: {
                en: "The reason of the first interruption: \"hidden\" the page went into the background, \"blur\" the window lost the focus, \"abort\" the end dialog was opened on a comparison. Empty when interrupted is false.",
                de: "Der Grund der ersten Unterbrechung: \"hidden\" die Seite ging in den Hintergrund, \"blur\" das Fenster verlor den Fokus, \"abort\" der Beenden-Dialog wurde über einem Vergleich geöffnet. Leer, wenn interrupted false ist."
            },
            interruptPhase: {
                en: "The phase of the first interruption: \"learning\" or \"test\". Empty when interrupted is false.",
                de: "Die Phase der ersten Unterbrechung: \"learning\" oder \"test\". Leer, wenn interrupted false ist."
            },
            interruptions: {
                en: "Number of interruptions of the learning and test phase, counted as for interrupted; 0 without any.",
                de: "Anzahl der Unterbrechungen der Lern- und Testphase, gezählt wie bei interrupted; 0 ohne Unterbrechung.",
                unit: "count"
            },
            repeat: {
                en: "true in a class session when this device had already begun the learning phase of this task in the same session run, or when this start follows a reload of an unfinished run whose learning phase had begun in this browser tab; never on the try-out page. Else false.",
                de: "true in einer Sitzung, wenn dieses Gerät die Lernphase dieser Aufgabe im selben Sitzungsdurchlauf schon begonnen hatte oder wenn dieser Start auf ein Neuladen eines nicht beendeten Durchlaufs folgt, dessen Lernphase in diesem Browser-Tab begonnen hatte; auf der Ausprobierseite nie. Sonst false."
            },
            reloadRestart: {
                en: "true when this start follows a reload of an unfinished run whose learning phase had begun in this browser tab (the ranking is kept), also on the try-out page, else false.",
                de: "true, wenn dieser Start auf ein Neuladen eines nicht beendeten Durchlaufs folgt, dessen Lernphase in diesem Browser-Tab begonnen hatte (die Rangfolge bleibt), auch auf der Ausprobierseite, sonst false."
            },
            earlyPresses: {
                en: "Presses during the learning and test comparisons that were ignored: in the first 200 ms after the pair appeared, or a key pressed while the other answer key was still held. The practice is not counted.",
                de: "Ignorierte Drücke während der Lern- und Testvergleiche: in den ersten 200 ms nach dem Erscheinen des Paares oder eine Taste, während die andere Antworttaste noch gehalten wurde. Die Übung zählt nicht.",
                unit: "count"
            },
            durationSec: {
                en: "Seconds from the button that starts the learning phase to the end of the run, whole number. Empty when the learning phase did not begin.",
                de: "Sekunden vom Knopf, der die Lernphase startet, bis zum Ende des Durchlaufs, ganze Zahl. Leer, wenn die Lernphase nicht begann."
            },
            qualityExclude: {
                en: "true when the run was ended with \"End task\", was interrupted, is a repeat, or has no complete test (testComplete false), else false.",
                de: "true, wenn der Durchlauf mit „Aufgabe beenden“ beendet wurde, unterbrochen wurde, eine Wiederholung ist oder keinen vollständigen Test hat (testComplete false), sonst false."
            },
            suspectCount: {
                en: "Always 0: this task does not check for too fast responses (presses in the first 200 ms are ignored, see earlyPresses).",
                de: "Immer 0: Diese Aufgabe prüft nicht auf zu schnelle Antworten (Drücke in den ersten 200 ms werden ignoriert, siehe earlyPresses)."
            },
            timeoutRate: {
                en: "Always 0: missing answers are counted in learnTimeouts and testTimeouts.",
                de: "Immer 0: Fehlende Antworten zählen learnTimeouts und testTimeouts."
            },
            trialsPractice: {
                en: `The four practice comparisons in their order, separated by "|", each as "ZM:L:R:1:812" with fields separated by ":": the practice pair "ZM", then ${TI_ANSWER_FIELDS.en}. Empty without a practice comparison.`,
                de: `Die vier Übungsvergleiche in ihrer Reihenfolge, getrennt durch "|", jeder als "ZM:L:R:1:812" mit Feldern getrennt durch ":": das Übungspaar "ZM", dann ${TI_ANSWER_FIELDS.de}. Leer ohne Übungsvergleich.`
            },
            trialsLearn1: tiLearnBlock(1),
            trialsLearn2: tiLearnBlock(2),
            trialsLearn3: tiLearnBlock(3),
            trialsLearn4: tiLearnBlock(4),
            trialsTestH1: {
                en: `The comparisons of the first test half (24 when it was completed) in their order, separated by "|", each as "BD:i:L:L:1:1034" with fields separated by ":": the pair as rank letters, its kind ("n" trained neighbour, "i" untrained inner pair, "e" pair with an endpoint), then ${TI_ANSWER_FIELDS.en}. Empty when the test was not reached.`,
                de: `Die Vergleiche der ersten Testhälfte (24, wenn sie abgeschlossen wurde) in ihrer Reihenfolge, getrennt durch "|", jeder als "BD:i:L:L:1:1034" mit Feldern getrennt durch ":": das Paar als Rangbuchstaben, seine Art ("n" geübter Nachbar, "i" ungeübtes inneres Paar, "e" Paar mit Endpunkt), dann ${TI_ANSWER_FIELDS.de}. Leer, wenn der Test nicht erreicht wurde.`
            },
            trialsTestH2: {
                en: "The same for the second test half (every side reversed against the first half for the pairs shown once per half). Empty when the second half was not reached.",
                de: "Dasselbe für die zweite Testhälfte (bei den einmal je Hälfte gezeigten Paaren jede Seite gegenüber der ersten Hälfte vertauscht). Leer, wenn die zweite Hälfte nicht erreicht wurde."
            }
        }
    },
    wason_selection: {
        version: "1.0",
        source: { file: "wasonSelectionLogic.ts", functions: ["computeWasonSummary", "problemPart", "wholeOrNull", "isFamiliarity", "wasonCanonical", "wasonPatternOf"], fingerprint: "b8ba855c" },
        columns: {
            language: {
                en: "The language of the cards and rules: \"de\" German, \"en\" English. It follows the session's material language, else the interface language at the start (German for German, English for every other language). Empty when the run recorded none.",
                de: "Die Sprache der Karten und Regeln: \"de\" Deutsch, \"en\" Englisch. Sie folgt der Materialsprache der Sitzung, sonst der Oberflächensprache zu Beginn (Deutsch für Deutsch, Englisch für jede andere Sprache). Leer, wenn der Durchlauf keine aufgezeichnet hat."
            },
            materialVersion: {
                en: "The version of the material: \"wason-de-1\" or \"wason-en-1\". Empty when the run recorded none.",
                de: "Die Version des Materials: \"wason-de-1\" oder \"wason-en-1\". Leer, wenn der Durchlauf keine aufgezeichnet hat."
            },
            uiLanguage: {
                en: "The language of the app at the start of the run, as a code such as \"en\" or \"de\". Empty when the run recorded none.",
                de: "Die Sprache der App zu Beginn des Durchlaufs, als Kürzel wie \"en\" oder \"de\". Leer, wenn der Durchlauf keine aufgezeichnet hat."
            },
            seed: {
                en: "The random number from which the card positions of both problems were drawn (the same number gives the same positions). Empty when the run recorded none.",
                de: "Die Zufallszahl, aus der die Kartenpositionen beider Aufgaben gezogen wurden (dieselbe Zahl ergibt dieselben Positionen). Leer, wenn der Durchlauf keine aufgezeichnet hat."
            },
            letterOrder: {
                en: `The letter rule's four cards in screen order (reading order), separated by ",", for example "Q,P,NQ,NP", by their logical role: ${WASON_ROLE_CODES.en}. Empty when the problem was not reached.`,
                de: `Die vier Karten der Buchstabenregel in der Reihenfolge auf dem Bildschirm (Leserichtung), getrennt durch ",", zum Beispiel "Q,P,NQ,NP", nach ihrer logischen Rolle: ${WASON_ROLE_CODES.de}. Leer, wenn die Aufgabe nicht erreicht wurde.`
            },
            drinkOrder: wasonDrinkCard("letterOrder"),
            letterCards: {
                en: "The cards of the saved selection for the letter rule, by role in the order P, NP, Q, NQ, joined by \"+\", for example \"P+NQ\". Also written when the answer is not counted (pageLeft). Empty when the problem was skipped or not reached.",
                de: "Die Karten der gespeicherten Auswahl bei der Buchstabenregel, nach Rolle in der Reihenfolge P, NP, Q, NQ, verbunden mit \"+\", zum Beispiel \"P+NQ\". Auch geschrieben, wenn die Antwort nicht zählt (pageLeft). Leer, wenn die Aufgabe übersprungen oder nicht erreicht wurde."
            },
            drinkCards: wasonDrinkCard("letterCards"),
            letterPattern: {
                en: "The selection for the letter rule as a pattern: \"pNotQ\" exactly P and NQ (the logically correct selection), \"pQ\" P and Q, \"pOnly\" only P, \"pQNotQ\" P, Q and NQ, \"all\" all four cards, \"other\" any other selection. Empty when the problem was skipped or not reached.",
                de: "Die Auswahl bei der Buchstabenregel als Muster: \"pNotQ\" genau P und NQ (die logisch richtige Auswahl), \"pQ\" P und Q, \"pOnly\" nur P, \"pQNotQ\" P, Q und NQ, \"all\" alle vier Karten, \"other\" jede andere Auswahl. Leer, wenn die Aufgabe übersprungen oder nicht erreicht wurde."
            },
            drinkPattern: wasonDrinkCard("letterPattern"),
            letterCorrect: {
                en: "Letter rule: 100 when exactly the cards P and NQ were selected, 0 for any other selection. Empty when the problem was skipped or not reached.",
                de: "Buchstabenregel: 100, wenn genau die Karten P und NQ gewählt wurden, 0 bei jeder anderen Auswahl. Leer, wenn die Aufgabe übersprungen oder nicht erreicht wurde."
            },
            drinkCorrect: wasonDrinkCard("letterCorrect"),
            letterP: wasonCard("P", "E", "E"),
            letterNotP: wasonCard("NP", "K", "K"),
            letterQ: wasonCard("Q", "4", "4"),
            letterNotQ: wasonCard("NQ", "7", "7"),
            drinkP: {
                en: "Drinks rule: 100 when the card P (drinking beer) was in the saved selection, else 0. Empty when the problem was skipped or not reached.",
                de: "Getränkeregel: 100, wenn die Karte P (trinkt Bier) in der gespeicherten Auswahl war, sonst 0. Leer, wenn die Aufgabe übersprungen oder nicht erreicht wurde."
            },
            drinkNotP: {
                en: "The same for the card NP (drinking cola).",
                de: "Dasselbe für die Karte NP (trinkt Cola)."
            },
            drinkQ: {
                en: "The same for the card Q (25 years old).",
                de: "Dasselbe für die Karte Q (25 Jahre alt)."
            },
            drinkNotQ: {
                en: "The same for the card NQ (15 years old).",
                de: "Dasselbe für die Karte NQ (15 Jahre alt)."
            },
            letterStatus: {
                en: "How the letter rule ended: \"answered\" a selection of at least one card was saved and the page was hidden for less than 5 seconds in total; \"pageLeft\" a selection was saved but the page was hidden (in the background or the screen locked) for 5 seconds or more in total while it was shown; \"skipped\" the problem was skipped. Empty when the problem was not reached.",
                de: "Wie die Buchstabenregel endete: \"answered\" eine Auswahl mit mindestens einer Karte wurde gespeichert und die Seite war insgesamt weniger als 5 Sekunden verborgen; \"pageLeft\" eine Auswahl wurde gespeichert, aber die Seite war, während sie gezeigt wurde, insgesamt 5 Sekunden oder länger verborgen (im Hintergrund oder bei gesperrtem Bildschirm); \"skipped\" die Aufgabe wurde übersprungen. Leer, wenn die Aufgabe nicht erreicht wurde."
            },
            drinkStatus: wasonDrinkCard("letterStatus"),
            letterValid: {
                en: "true when letterStatus is \"answered\", else false. Only such an answer counts for the class.",
                de: "true, wenn letterStatus \"answered\" ist, sonst false. Nur eine solche Antwort zählt für die Klasse."
            },
            drinkValid: {
                en: "true when drinkStatus is \"answered\" and the page of the letter rule (problem 1) was hidden for less than 5 seconds in total, else false: a longer absence during problem 1 voids the drinks answer too, while drinkStatus stays as it is.",
                de: "true, wenn drinkStatus \"answered\" ist und die Seite der Buchstabenregel (Aufgabe 1) insgesamt weniger als 5 Sekunden verborgen war, sonst false: Eine längere Abwesenheit während Aufgabe 1 macht auch die Antwort zur Getränkeregel ungültig, drinkStatus bleibt dabei unverändert."
            },
            letterMs: {
                en: "Time on the letter rule, from the first painted frame of the cards to \"Save selection\" or \"Skip this question\", whole milliseconds. Empty when the problem was not reached.",
                de: "Zeit für die Buchstabenregel, vom ersten gezeichneten Bild der Karten bis zum Speichern der Auswahl oder zum Überspringen, in ganzen Millisekunden. Leer, wenn die Aufgabe nicht erreicht wurde.",
                unit: "ms"
            },
            drinkMs: wasonDrinkCard("letterMs"),
            letterChanges: {
                en: "Number of taps or clicks that selected or deselected a card on the letter rule. Empty when the problem was not reached.",
                de: "Anzahl der Änderungen der Auswahl bei der Buchstabenregel: wie oft eine Karte durch Antippen oder Klicken ausgewählt oder abgewählt wurde. Leer, wenn die Aufgabe nicht erreicht wurde.",
                unit: "count"
            },
            drinkChanges: { en: "The same as letterChanges for the drinks rule.", de: "Dasselbe wie letterChanges für die Getränkeregel.", unit: "count" },
            letterHiddenMs: {
                en: "Total time the page of the letter rule was hidden (in the background or the screen locked) while it was shown, whole milliseconds; 0 when it never was. 5000 or more makes the answer \"pageLeft\" and voids the drinks answer. Empty when the problem was not reached.",
                de: "Gesamtzeit, in der die Seite der Buchstabenregel verborgen war (im Hintergrund oder bei gesperrtem Bildschirm), während sie gezeigt wurde, in ganzen Millisekunden; 0, wenn das nie geschah. Ab 5000 wird die Antwort \"pageLeft\" und die Antwort zur Getränkeregel ungültig. Leer, wenn die Aufgabe nicht erreicht wurde.",
                unit: "ms"
            },
            drinkHiddenMs: {
                en: "The same for the page of the drinks rule; 5000 or more makes the drinks answer \"pageLeft\".",
                de: "Dasselbe für die Seite der Getränkeregel; ab 5000 wird die Antwort zur Getränkeregel \"pageLeft\".",
                unit: "ms"
            },
            letterBlurs: {
                en: "Times the window lost the focus while the letter rule was shown, before the answer was saved or skipped; only recorded. Empty when the problem was not reached.",
                de: "Wie oft das Fenster den Fokus verlor, während die Buchstabenregel gezeigt wurde, bevor die Antwort gespeichert oder übersprungen wurde; nur aufgezeichnet. Leer, wenn die Aufgabe nicht erreicht wurde.",
                unit: "count"
            },
            drinkBlurs: { en: "The same as letterBlurs for the drinks rule.", de: "Dasselbe wie letterBlurs für die Getränkeregel.", unit: "count" },
            bothValid: {
                en: "true when letterValid and drinkValid are both true, else false.",
                de: "true, wenn letterValid und drinkValid beide true sind, sonst false."
            },
            contentDifference: {
                en: "drinkCorrect minus letterCorrect: 100 only the drinks rule solved, 0 both or neither, minus 100 only the letter rule solved. Empty unless bothValid is true.",
                de: "drinkCorrect minus letterCorrect: 100 nur die Getränkeregel gelöst, 0 beide oder keine, minus 100 nur die Buchstabenregel gelöst. Leer, wenn bothValid nicht true ist."
            },
            familiarity: {
                en: "The answer to the closing question whether a task with four cards and an if-then rule was known before: \"yes\", \"no\", \"unsure\" (not sure), \"skipped\". Empty when the question was not reached.",
                de: "Die Antwort auf die Schlussfrage, ob eine Aufgabe mit vier Karten und einer Wenn-dann-Regel schon bekannt war: \"yes\" ja, \"no\" nein, \"unsure\" nicht sicher, \"skipped\" übersprungen. Leer, wenn die Frage nicht erreicht wurde."
            },
            deviceSeenBefore: {
                en: "true when this browser had already shown the cards of this task before, in any session or on the try-out page, within the last year; descriptive only. Else false.",
                de: "true, wenn dieser Browser die Karten dieser Aufgabe schon früher gezeigt hatte, in irgendeiner Sitzung oder auf der Ausprobierseite, innerhalb des letzten Jahres; nur beschreibend. Sonst false."
            },
            wakeLockApi: {
                en: "true when the browser offered the screen wake lock (keeping the screen on) at the start, else false.",
                de: "true, wenn der Browser zu Beginn die Bildschirmsperre verhindern konnte (Wake Lock), sonst false."
            },
            complete: {
                en: "true when both problems were saved with a selection (\"answered\" or \"pageLeft\"), else false.",
                de: "true, wenn bei beiden Aufgaben eine Auswahl gespeichert wurde (\"answered\" oder \"pageLeft\"), sonst false."
            },
            skipped: {
                en: "true when nothing was answered: neither problem saved with a selection and the closing question skipped or not reached, else false.",
                de: "true, wenn nichts beantwortet wurde: bei keiner Aufgabe eine Auswahl gespeichert und die Schlussfrage übersprungen oder nicht erreicht, sonst false."
            },
            repeat: {
                en: "true when this device had already shown the letter rule earlier in the same session run (for example before a reload); never on the try-out page. Such a run is kept apart from the class results.",
                de: "true, wenn dieses Gerät die Buchstabenregel schon früher im selben Sitzungsdurchlauf gezeigt hatte (etwa vor einem Neuladen); auf der Ausprobierseite nie. Ein solcher Durchlauf wird von den Klassenergebnissen getrennt gehalten."
            },
            qualityExclude: {
                en: "The same as repeat: true for a repeated run, else false.",
                de: "Dasselbe wie repeat: true bei einem wiederholten Durchlauf, sonst false."
            },
            suspectCount: {
                en: "Always 0: the problems have no time limit and no check for too fast responses.",
                de: "Immer 0: Die Aufgaben haben kein Zeitlimit und keine Prüfung auf zu schnelle Antworten."
            },
            timeoutRate: {
                en: "Always 0: the problems have no time limit.",
                de: "Immer 0: Die Aufgaben haben kein Zeitlimit."
            },
            timeoutWarning: {
                en: "Always false: the problems have no time limit.",
                de: "Immer false: Die Aufgaben haben kein Zeitlimit."
            },
            suspectWarning: {
                en: "Always false: this task does not check for too fast responses.",
                de: "Immer false: Diese Aufgabe prüft nicht auf zu schnelle Antworten."
            }
        }
    },
    card_sorting: {
        version: "2.1",
        source: { file: "cardSortingLogic.ts", functions: ["computeCardSortingSummary", "markPerseverativeErrors", "failureToMaintainSetThreshold", "scoreSort", "classifyResponse", "isLegacyTrialList", "buildMainTrial"], fingerprint: "490e45ee" },
        columns: {
            categoriesCompleted: {
                en: "Number of categories completed (0 to 6): a category is completed by the setting's number of correct sorts in a row (6 by default), after which the rule changes without warning, in the order colour, shape, number, colour, shape, number. The run ends after 6 categories or after the maximum number of cards.",
                de: "Anzahl der abgeschlossenen Kategorien (0 bis 6): Eine Kategorie schließt die eingestellte Zahl richtiger Zuordnungen in Folge ab (standardmäßig 6), danach wechselt die Regel ohne Ankündigung, in der Reihenfolge Farbe, Form, Anzahl, Farbe, Form, Anzahl. Der Durchlauf endet nach 6 Kategorien oder nach der Höchstzahl an Karten.",
                unit: "count"
            },
            totalErrors: {
                en: "Wrong sorts: main cards put on a pile other than the one the current rule asks for. A timeout is not an error (see timeouts), but it breaks a run of correct sorts. Main cards only; the practice cards do not count. Empty when no main card was sorted at all (only timeouts).",
                de: "Falsche Zuordnungen: Hauptkarten, die auf einen anderen Stapel gelegt wurden als den, den die aktuelle Regel verlangt. Eine Zeitüberschreitung ist kein Fehler (siehe timeouts), unterbricht aber eine Folge richtiger Zuordnungen. Nur Hauptkarten; die Übungskarten zählen nicht. Leer, wenn keine einzige Hauptkarte sortiert wurde (nur Zeitüberschreitungen).",
                unit: "count"
            },
            perseverativeErrors: {
                en: "Wrong sorts that follow the dimension the student keeps to (the perseverated-to principle). In category 1 the first wrong sort that matches a dimension sets the principle and is not counted itself; after a completed category the principle is that category's rule; three wrong sorts in a row to one other dimension make that dimension the principle, and the second and the third of them are counted (version 2.0 counted none of the three). After such a change wrong sorts to the old principle are no longer counted. A correct sort, a timeout or a sort to the key card that shares nothing with the card breaks a run of three. Main cards only. Empty when no main card was sorted at all (only timeouts).",
                de: "Falsche Zuordnungen, die der Dimension folgen, an der die Person festhält (das Perseverationsprinzip). In Kategorie 1 setzt die erste falsche Zuordnung, die zu einer Dimension passt, das Prinzip und zählt selbst nicht; nach einer abgeschlossenen Kategorie ist deren Regel das Prinzip; drei falsche Zuordnungen in Folge zu derselben anderen Dimension machen diese zum Prinzip, und die zweite und die dritte davon zählen (Version 2.0 zählte keine der drei). Nach einem solchen Wechsel zählen falsche Zuordnungen zum alten Prinzip nicht mehr. Eine richtige Zuordnung, eine Zeitüberschreitung oder eine Zuordnung zur Schlüsselkarte, die mit der Karte nichts gemeinsam hat, unterbricht eine Folge von drei. Nur Hauptkarten. Leer, wenn keine einzige Hauptkarte sortiert wurde (nur Zeitüberschreitungen).",
                unit: "count"
            },
            nonPerseverativeErrors: {
                en: "totalErrors minus perseverativeErrors. Empty when no main card was sorted at all (only timeouts).",
                de: "totalErrors minus perseverativeErrors. Leer, wenn keine einzige Hauptkarte sortiert wurde (nur Zeitüberschreitungen).",
                unit: "count"
            },
            trialsAdministered: {
                en: "Main cards dealt, timeouts included; the practice cards do not count.",
                de: "Ausgeteilte Hauptkarten, Zeitüberschreitungen eingeschlossen; die Übungskarten zählen nicht.",
                unit: "count"
            },
            trialsToFirstCategory: {
                en: "The number of the main card (counted from 1, timeouts included) that completed category 1. Empty when category 1 was not completed.",
                de: "Die Nummer der Hauptkarte (ab 1 gezählt, Zeitüberschreitungen eingeschlossen), die Kategorie 1 abschloss. Leer, wenn Kategorie 1 nicht abgeschlossen wurde.",
                unit: "count"
            },
            failuresToMaintainSet: {
                en: "Wrong sorts that came right after a run of correct sorts of at least half the setting's number in a row (rounded up, at least 3; 3 at the default of 6) within a category not yet completed. A timeout before it ends the run and is not counted. Main cards only. Empty when no main card was sorted at all (only timeouts).",
                de: "Falsche Zuordnungen direkt nach einer Folge richtiger Zuordnungen von mindestens der Hälfte der eingestellten Zahl in Folge (aufgerundet, mindestens 3; 3 bei der Voreinstellung 6) in einer noch nicht abgeschlossenen Kategorie. Eine Zeitüberschreitung davor beendet die Folge und wird nicht gezählt. Nur Hauptkarten. Leer, wenn keine einzige Hauptkarte sortiert wurde (nur Zeitüberschreitungen).",
                unit: "count"
            },
            errorsCategory1: csCategoryErrors(1, CS_COLOUR),
            errorsCategory2: csCategoryErrors(2, CS_SHAPE),
            errorsCategory3: csCategoryErrors(3, CS_NUMBER),
            errorsCategory4: csCategoryErrors(4, CS_COLOUR),
            errorsCategory5: csCategoryErrors(5, CS_SHAPE),
            errorsCategory6: csCategoryErrors(6, CS_NUMBER),
            timeouts: {
                en: "Main cards without an answer before the time limit (the setting, 15 seconds by default; the clock pauses while the page is in the background).",
                de: "Hauptkarten ohne Antwort vor dem Zeitlimit (die Einstellung, standardmäßig 15 Sekunden; die Uhr pausiert, solange die Seite im Hintergrund ist).",
                unit: "count"
            },
            timeoutRate: {
                en: "timeouts as a share of trialsAdministered, in percent (whole number); 0 without main cards.",
                de: "timeouts als Anteil an trialsAdministered, in Prozent (ganze Zahl); 0 ohne Hauptkarten.",
                unit: "percent"
            },
            medianRt: {
                en: "Median time to a correct sort of a main card, whole milliseconds: the time the card was visible until the answer (time in the background left out). Responses faster than 150 ms are not left out. Empty without a correct sort.",
                de: "Median der Zeit bis zu einer richtigen Zuordnung einer Hauptkarte, in ganzen Millisekunden: die Zeit, in der die Karte bis zur Antwort sichtbar war (Zeit im Hintergrund nicht mitgezählt). Antworten schneller als 150 ms werden nicht ausgeschlossen. Leer ohne richtige Zuordnung.",
                unit: "ms"
            },
            suspectCount: suspectCount(150, CS_MAIN),
            timeoutWarning: {
                en: "true when more than 10% of the main cards ended without an answer before the time limit, else false.",
                de: "true, wenn mehr als 10 % der Hauptkarten ohne Antwort vor dem Zeitlimit endeten, sonst false."
            },
            suspectWarning: {
                en: "true when more than 10% of the main cards (timeouts included in the count of cards) were sorted faster than 150 ms, else false.",
                de: "true, wenn mehr als 10 % der Hauptkarten (Zeitüberschreitungen in der Zahl der Karten eingeschlossen) schneller als 150 ms sortiert wurden, sonst false."
            }
        }
    },
    approach_avoidance_zoom: {
        version: "2.0",
        source: { file: "approachAvoidanceZoomLogic.ts", functions: ["computeAazSummary", "countAazCell", "classifyAazTrial", "isAazCorrectFirst", "isAazPracticeCorrect", "aazPracticeCorrectCount", "aazCellOf", "aazCorrectMove", "aazInputClass", "finiteMedian", "aazTrialCode", "aazTechnicalCode", "buildAazTrialRecord", "isAazTimingInvalid"], fingerprint: "e6685f2d" },
        columns: {
            delta: {
                en: "The personal contrast iRt minus cRt, two decimals. Positive: faster under the matching rule (positive words closer, negative words away); 0 and negative values are valid. Empty unless validContrast is true.",
                de: "Der persönliche Kontrast iRt minus cRt, zwei Nachkommastellen. Positiv: schneller unter der passenden Regel (positive Wörter heran, negative weg); 0 und negative Werte sind gültig. Leer, wenn validContrast nicht true ist.",
                unit: "ms"
            },
            cRt: {
                en: "Reaction time under the matching rule: the mean of paRt and nvRt, two decimals. Empty when one of the two is missing.",
                de: "Reaktionszeit unter der passenden Regel: der Mittelwert von paRt und nvRt, zwei Nachkommastellen. Leer, wenn einer der beiden Werte fehlt.",
                unit: "ms"
            },
            iRt: {
                en: "Reaction time under the opposite rule: the mean of pvRt and naRt, two decimals. Empty when one of the two is missing.",
                de: "Reaktionszeit unter der umgekehrten Regel: der Mittelwert von pvRt und naRt, zwei Nachkommastellen. Leer, wenn einer der beiden Werte fehlt.",
                unit: "ms"
            },
            paRt: aazMedian("PA"),
            pvRt: aazMedian("PV"),
            naRt: aazMedian("NA"),
            nvRt: aazMedian("NV"),
            paAcc: aazAccuracy("PA"),
            pvAcc: aazAccuracy("PV"),
            naAcc: aazAccuracy("NA"),
            nvAcc: aazAccuracy("NV"),
            validContrast: {
                en: "true when contrastReason is empty, that is all 128 main trials were done and every condition has at least 16 usable times, else false.",
                de: "true, wenn contrastReason leer ist, also alle 128 Hauptdurchgänge stattfanden und jede Bedingung mindestens 16 auswertbare Zeiten hat, sonst false."
            },
            contrastReason: {
                en: "Why there is no valid contrast, the first that applies: \"practiceFailedA\" or \"practiceFailedB\" the run ended because the second practice attempt before the section with rule A or B had fewer than 6 of 8 correct; \"incomplete\" fewer than 128 main trials; \"tooFewInCell\" fewer than 16 usable times in at least one condition. Empty when the contrast is valid.",
                de: "Warum es keinen gültigen Kontrast gibt, der erste zutreffende Grund: \"practiceFailedA\" oder \"practiceFailedB\" der Durchlauf endete, weil der zweite Übungsversuch vor dem Abschnitt mit Regel A oder B weniger als 6 von 8 richtig hatte; \"incomplete\" weniger als 128 Hauptdurchgänge; \"tooFewInCell\" weniger als 16 auswertbare Zeiten in mindestens einer Bedingung. Leer, wenn der Kontrast gültig ist."
            },
            complete: {
                en: "true when all 128 main trials (two sections of 64) were recorded, else false.",
                de: "true, wenn alle 128 Hauptdurchgänge (zwei Abschnitte zu 64) aufgezeichnet wurden, sonst false."
            },
            mainTrials: {
                en: "Number of main trials recorded, technically invalid ones included (128 when complete).",
                de: "Anzahl der aufgezeichneten Hauptdurchgänge, technisch ungültige eingeschlossen (128, wenn vollständig).",
                unit: "count"
            },
            usableByCell: aazByCell(
                "The number of usable times (technically valid, correct first movement, 200 to 2000 ms), not the times themselves",
                "Die Anzahl der auswertbaren Zeiten (technisch gültig, richtige erste Bewegung, 200 bis 2000 ms), nicht die Zeiten selbst",
                { en: "Files written up to Classperiment 0.33.0 name this column rtByCell.", de: "Dateien bis Classperiment 0.33.0 nennen diese Spalte rtByCell." }
            ),
            correctByCell: aazByCell(
                "The number of correct first movements on technically valid trials, under 200 ms and later than 2000 ms included",
                "Die Anzahl der richtigen ersten Bewegungen in technisch gültigen Durchgängen, unter 200 ms und später als 2000 ms eingeschlossen"
            ),
            wrongByCell: aazByCell(
                "The number of technically valid trials with the wrong movement from 200 to 2000 ms",
                "Die Anzahl der technisch gültigen Durchgänge mit der falschen Bewegung von 200 bis 2000 ms"
            ),
            timeoutByCell: aazByCell(
                "The number of technically valid trials answered later than 2000 ms, correct or wrong",
                "Die Anzahl der technisch gültigen Durchgänge mit einer Antwort später als 2000 ms, richtig oder falsch",
                { en: "The word stays until the answer, so no trial ends without one. Up to task version 1.0 this column counted the trials without an answer within 1500 ms.", de: "Das Wort bleibt bis zur Antwort stehen, kein Durchgang endet also ohne Antwort. Bis Aufgabenversion 1.0 zählte diese Spalte die Durchgänge ohne Antwort innerhalb von 1500 ms." }
            ),
            fastByCell: aazByCell(
                "The number of technically valid trials answered under 200 ms, correct or wrong",
                "Die Anzahl der technisch gültigen Durchgänge mit einer Antwort unter 200 ms, richtig oder falsch"
            ),
            technicalByCell: aazByCell(
                "The number of technically invalid trials (see technicalCodes)",
                "Die Anzahl der technisch ungültigen Durchgänge (siehe technicalCodes)"
            ),
            technicalCount: {
                en: "Technically invalid main trials in all: the sum of invalidHidden, invalidGeometry, invalidTiming and invalidInputSwitch. Each trial has one reason only: an interruption first, then a change of input, then a timing deviation.",
                de: "Technisch ungültige Hauptdurchgänge insgesamt: die Summe von invalidHidden, invalidGeometry, invalidTiming und invalidInputSwitch. Jeder Durchgang hat nur einen Grund: zuerst eine Unterbrechung, dann ein Wechsel der Eingabe, dann eine zeitliche Abweichung.",
                unit: "count"
            },
            invalidHidden: {
                en: "Main trials made invalid because the page was hidden or the window lost the focus between the fixation and the end of the movement.",
                de: "Hauptdurchgänge, die ungültig wurden, weil die Seite verborgen war oder das Fenster den Fokus verlor, zwischen dem Fixationskreuz und dem Ende der Bewegung.",
                unit: "count"
            },
            invalidGeometry: {
                en: "Main trials made invalid because the window width, the zoom, the pinch zoom, the orientation or the area of the frame and the fields changed between the fixation and the end of the movement.",
                de: "Hauptdurchgänge, die ungültig wurden, weil sich Fensterbreite, Zoom, Pinch-Zoom, Ausrichtung oder der Bereich von Rahmen und Feldern zwischen dem Fixationskreuz und dem Ende der Bewegung änderte.",
                unit: "count"
            },
            invalidTiming: {
                en: "Main trials made invalid because a measured fixation (planned 400 ms) or zoom (400 ms) was more than 50 ms off its plan.",
                de: "Hauptdurchgänge, die ungültig wurden, weil ein gemessenes Fixationskreuz (geplant 400 ms) oder ein Zoom (400 ms) mehr als 50 ms vom Plan abwich.",
                unit: "count"
            },
            invalidInputSwitch: {
                en: "Main trials made invalid because the answer used another input (keys, touch, mouse or pen) than the previous accepted answer of the run, practice included.",
                de: "Hauptdurchgänge, die ungültig wurden, weil die Antwort eine andere Eingabe (Tasten, Berührung, Maus oder Stift) nutzte als die vorige angenommene Antwort des Durchlaufs, Übung eingeschlossen.",
                unit: "count"
            },
            earlyPresses: {
                en: "New presses of an answer key (O, M, E or C) and touches of a field during the fixation of the main trials; ignored and only counted.",
                de: "Neue Drücke auf eine Antworttaste (O, M, E oder C) und Berührungen eines Feldes während des Fixationskreuzes der Hauptdurchgänge; ignoriert und nur gezählt.",
                unit: "count"
            },
            practiceA: {
                en: "Correct first movements within 2000 ms in each practice attempt (of 8) before the section with rule A, separated by \"|\", for example \"5|7\"; 6 or more passes, after a second failure the run ends. An interrupted practice trial counts as not correct. An empty text when this practice was not reached.",
                de: "Richtige erste Bewegungen innerhalb von 2000 ms in jedem Übungsversuch (von 8) vor dem Abschnitt mit Regel A, getrennt durch \"|\", zum Beispiel \"5|7\"; ab 6 bestanden, nach einem zweiten Misserfolg endet der Durchlauf. Ein unterbrochener Übungsdurchgang zählt als nicht richtig. Ein leerer Text, wenn diese Übung nicht erreicht wurde."
            },
            practiceB: {
                en: "The same before the section with rule B.",
                de: "Dasselbe vor dem Abschnitt mit Regel B."
            },
            ruleOrder: {
                en: "\"AB\": rule A (positive words closer, negative words away) in section 1 and rule B (the reverse) in section 2; \"BA\": the other way round. Assigned by the server in a session, drawn at random on the try-out page. Empty when the run recorded none.",
                de: "\"AB\": Regel A (positive Wörter heran, negative weg) in Abschnitt 1 und Regel B (umgekehrt) in Abschnitt 2; \"BA\": andersherum. In einer Sitzung vom Server zugewiesen, auf der Ausprobierseite zufällig gezogen. Leer, wenn der Durchlauf keine aufgezeichnet hat."
            },
            framePx: {
                en: "The side of the square frame in which the words appear, in CSS pixels: 220 in a short window, larger in steps of 20 up to 480 where the window had room. The word's font size grows with the frame (24 px at 260), so the zoom is the same on every screen: \"bring closer\" enlarges the word until it fills 96% of the frame's width, \"move away\" shrinks it to a quarter. The value of the run's last block. Empty when the run recorded none.",
                de: "Die Seitenlänge des quadratischen Rahmens, in dem die Wörter erscheinen, in CSS-Pixeln: 220 in einem niedrigen Fenster, in Schritten von 20 größer bis 480, wo das Fenster Platz hatte. Die Schriftgröße des Wortes wächst mit dem Rahmen (24 px bei 260), der Zoom ist also auf jedem Bildschirm derselbe: \"heranholen\" vergrößert das Wort, bis es 96 % der Rahmenbreite füllt, \"wegbewegen\" verkleinert es auf ein Viertel. Der Wert des letzten Blocks des Durchlaufs. Leer, wenn der Durchlauf keinen aufgezeichnet hat."
            },
            inputMode: {
                en: "The input of the accepted main answers: \"key\" keys (or assistive technology), \"touch\", \"mouse\", \"pen\", or \"mixed\" when more than one was used. Empty without an accepted main answer.",
                de: "Die Eingabe der angenommenen Antworten in den Hauptdurchgängen: \"key\" Tasten (oder assistive Technik), \"touch\" Berührung, \"mouse\" Maus, \"pen\" Stift oder \"mixed\", wenn mehr als eine genutzt wurde. Leer ohne angenommene Antwort in den Hauptdurchgängen."
            },
            fixationMsMedian: {
                en: "Median measured duration of the fixation cross over the main trials (planned 400 ms), from frame timestamps, one decimal. Empty without a measurement.",
                de: "Median der gemessenen Dauer des Fixationskreuzes über die Hauptdurchgänge (geplant 400 ms), aus Zeitstempeln der Bildschirmbilder, eine Nachkommastelle. Leer ohne Messung.",
                unit: "ms"
            },
            zoomMsMedian: {
                en: "Median measured duration of the zoom over the answered main trials (planned 400 ms), one decimal. Empty without a measurement.",
                de: "Median der gemessenen Dauer des Zooms über die beantworteten Hauptdurchgänge (geplant 400 ms), eine Nachkommastelle. Leer ohne Messung.",
                unit: "ms"
            },
            frameMs: {
                en: "Median of the measured intervals between screen frames, measured before each practice and section and after each pause, two decimals (about 16.67 on a 60 Hz screen). Empty without a measurement.",
                de: "Median der gemessenen Abstände zwischen Bildschirmbildern, gemessen vor jeder Übung und jedem Abschnitt und nach jeder Pause, zwei Nachkommastellen (etwa 16.67 bei einem 60-Hz-Bildschirm). Leer ohne Messung.",
                unit: "ms"
            },
            pauses: {
                en: "Number of pause screens the run showed, practice included: after a hidden page or lost focus (also during the empty frame or a frame measurement), a changed window or frame area, or a change of input.",
                de: "Anzahl der Pausenbildschirme, die der Durchlauf zeigte, Übung eingeschlossen: nach einer verborgenen Seite oder verlorenem Fokus (auch während des leeren Rahmens oder einer Bildmessung), einem veränderten Fenster oder Rahmenbereich oder einem Wechsel der Eingabe.",
                unit: "count"
            },
            language: {
                en: "The language of the word material: \"de\" German, \"en\" English. It follows the session's material language, else the device language at the start (German for German, English for every other language). Empty when the run recorded none.",
                de: "Die Sprache des Wortmaterials: \"de\" Deutsch, \"en\" Englisch. Sie folgt der Materialsprache der Sitzung, sonst der Gerätesprache zu Beginn (Deutsch für Deutsch, Englisch für jede andere Sprache). Leer, wenn der Durchlauf keine aufgezeichnet hat."
            },
            materialVersion: {
                en: "The version of the word material: \"aaz-de-own-v1\" or \"aaz-en-own-v1\" (\"aaz-de-own-v1\" also when the run recorded none).",
                de: "Die Version des Wortmaterials: \"aaz-de-own-v1\" oder \"aaz-en-own-v1\" (\"aaz-de-own-v1\" auch, wenn der Durchlauf keine aufgezeichnet hat)."
            },
            generatorVersion: {
                en: "The rule that generated the trial orders from the seed: \"aaz-gen-1\".",
                de: "Die Regel, nach der die Reihenfolgen der Durchgänge aus der Zufallszahl erzeugt wurden: \"aaz-gen-1\"."
            },
            seed: {
                en: "The random number from which the orders of the practice and main trials were generated. Empty when the run recorded none.",
                de: "Die Zufallszahl, aus der die Reihenfolgen der Übungs- und Hauptdurchgänge erzeugt wurden. Leer, wenn der Durchlauf keine aufgezeichnet hat."
            },
            trialsBlock1: {
                en: `The main trials of section 1 in their order, ${AAZ_BLOCK_FORMAT.en}. An empty text when section 1 was not reached.`,
                de: `Die Hauptdurchgänge von Abschnitt 1 in ihrer Reihenfolge, ${AAZ_BLOCK_FORMAT.de}. Ein leerer Text, wenn Abschnitt 1 nicht erreicht wurde.`
            },
            trialsBlock2: {
                en: "The same for section 2.",
                de: "Dasselbe für Abschnitt 2."
            },
            technicalCodes: {
                en: "One character per main trial, section 1 then section 2: \".\" technically valid, \"h\" page hidden, \"b\" window lost the focus, \"g\" window width, frame area or orientation changed, \"z\" zoom or pinch zoom changed, \"t\" a fixation or zoom more than 50 ms off its plan, \"i\" another input than the answer before.",
                de: "Ein Zeichen je Hauptdurchgang, erst Abschnitt 1, dann Abschnitt 2: \".\" technisch gültig, \"h\" Seite verborgen, \"b\" Fenster verlor den Fokus, \"g\" Fensterbreite, Rahmenbereich oder Ausrichtung änderte sich, \"z\" Zoom oder Pinch-Zoom änderte sich, \"t\" Fixationskreuz oder Zoom mehr als 50 ms vom Plan entfernt, \"i\" eine andere Eingabe als bei der Antwort davor."
            },
            repeat: {
                en: "true when the first practice trial of this task had already been started on this device earlier in the same session run (for example before a reload); never on the try-out page. Such a run is kept apart from the class results.",
                de: "true, wenn der erste Übungsdurchgang dieser Aufgabe auf diesem Gerät schon früher im selben Sitzungsdurchlauf gestartet worden war (etwa vor einem Neuladen); auf der Ausprobierseite nie. Ein solcher Durchlauf wird von den Klassenergebnissen getrennt gehalten."
            },
            qualityExclude: {
                en: "The same as repeat: true for a repeated run, else false.",
                de: "Dasselbe wie repeat: true bei einem wiederholten Durchlauf, sonst false."
            },
            suspectCount: {
                en: "Always 0: answers under 200 ms are counted in fastByCell instead.",
                de: "Immer 0: Antworten unter 200 ms zählt stattdessen fastByCell."
            },
            timeoutRate: {
                en: "Always 0: answers later than 2000 ms are counted in timeoutByCell instead.",
                de: "Immer 0: Antworten später als 2000 ms zählt stattdessen timeoutByCell."
            }
        }
    }
}
