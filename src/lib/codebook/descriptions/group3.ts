// Column descriptions of the codebook, group 3 of round v0.26. Same rules as
// columnDescriptions.ts: every description is written from the code that
// computes the value, `source` names that code, and tests/codebook.test.ts
// keeps version and fingerprint in step.

import { SUSPECT_NOT_CHECKED, type ColumnDescription, type TaskColumnDescriptions } from "../descriptionHelpers"

// the quality fields of a self-paced task whose summary sets them to fixed values
const ALWAYS_ZERO_SUSPECTS: ColumnDescription = {
    en: "Always 0: this task does not check for too fast responses.",
    de: "Immer 0: Diese Aufgabe prüft nicht auf zu schnelle Antworten.",
    unit: "count"
}
const ALWAYS_ZERO_TIMEOUTS: ColumnDescription = {
    en: "Always 0: this task has no time limit, so no answer can come too late.",
    de: "Immer 0: Diese Aufgabe hat kein Zeitlimit, keine Antwort kann zu spät kommen.",
    unit: "percent"
}
const ALWAYS_FALSE_TIMEOUTS: ColumnDescription = {
    en: "Always false: this task has no time limit.",
    de: "Immer false: Diese Aufgabe hat kein Zeitlimit."
}

export const GROUP_3_DESCRIPTIONS: Readonly<Record<string, TaskColumnDescriptions>> = {
    allais_choices: {
        version: "1.0",
        source: { file: "allaisChoicesLogic.ts", functions: ["computeAllaisSummary", "choiceOf", "cellCode", "allaisOfferAtCard", "allaisPairOf", "allaisMarksDevice"], fingerprint: "ede645f2" },
        columns: {
            order: {
                en: "The order of the two decisions: \"P1P2\" (the decision between A and B first, then C or D) or \"P2P1\" (C or D first). Assigned by the server; drawn on the device only when the run had no valid assignment. Empty only when the run's closing record is missing.",
                de: "Reihenfolge der beiden Entscheidungen: \"P1P2\" (zuerst die Entscheidung zwischen A und B, dann C oder D) oder \"P2P1\" (zuerst C oder D). Vom Server zugewiesen; nur ohne gültige Zuweisung auf dem Gerät gezogen. Leer nur, wenn der abschließende Datensatz des Durchlaufs fehlt."
            },
            pair1Side: {
                en: "The order of the two offer cards in the decision between A and B: \"AB\" (A on the first card) or \"BA\" (B on the first card). The first card stands on the left on a wide screen and on top on a phone. Assigned like order; empty only when the closing record is missing.",
                de: "Reihenfolge der beiden Angebotskarten in der Entscheidung zwischen A und B: \"AB\" (A auf der ersten Karte) oder \"BA\" (B auf der ersten Karte). Die erste Karte steht auf breitem Bildschirm links, auf dem Handy oben. Zugewiesen wie order; leer nur, wenn der abschließende Datensatz fehlt."
            },
            pair2Side: {
                en: "The same for the decision between C and D: \"CD\" (C on the first card) or \"DC\" (D on the first card).",
                de: "Dasselbe für die Entscheidung zwischen C und D: \"CD\" (C auf der ersten Karte) oder \"DC\" (D auf der ersten Karte)."
            },
            comprehension: {
                en: "Outcome of the comprehension question before the decisions (the chance of winning for an offer that pays in 20 of 100 cases; the correct answer is 20%): \"passed\" (answered correctly at the first attempt or at the one retry after the correction), \"failed\" (wrong at both attempts) or \"skipped\" (skipped at either attempt). After \"failed\" or \"skipped\" the run ends without decisions. Empty without a recorded question.",
                de: "Ergebnis der Verständnisfrage vor den Entscheidungen (die Gewinnchance eines Angebots, das in 20 von 100 Fällen zahlt; richtig ist 20 %): \"passed\" (beim ersten Versuch oder beim einzigen weiteren Versuch nach der Korrektur richtig beantwortet), \"failed\" (bei beiden Versuchen falsch) oder \"skipped\" (bei einem der Versuche ausgelassen). Nach \"failed\" oder \"skipped\" endet der Durchlauf ohne Entscheidungen. Leer ohne aufgezeichnete Frage."
            },
            comprehensionAttempts: {
                en: "Number of answers given to the comprehension question: 1, or 2 when the first answer was wrong and the question was asked once more. A skip counts as an answer. Empty without a recorded question.",
                de: "Anzahl der Antworten auf die Verständnisfrage: 1, oder 2, wenn die erste Antwort falsch war und die Frage noch einmal gestellt wurde. Ein Auslassen zählt als Antwort. Leer ohne aufgezeichnete Frage.",
                unit: "count"
            },
            comprehensionFirst: {
                en: "The first answer to the comprehension question: \"20\", \"50\" or \"80\" (the percentage chosen; \"20\" is correct) or \"skipped\". Empty without a recorded question.",
                de: "Die erste Antwort auf die Verständnisfrage: \"20\", \"50\" oder \"80\" (der gewählte Prozentwert; \"20\" ist richtig) oder \"skipped\" (ausgelassen). Leer ohne aufgezeichnete Frage."
            },
            comprehensionSecond: {
                en: "The answer at the retry, with the same values. Empty when there was no retry (the first answer was correct or skipped) or without a recorded question.",
                de: "Die Antwort beim zweiten Versuch, mit denselben Werten. Leer, wenn es keinen zweiten Versuch gab (die erste Antwort war richtig oder ausgelassen) oder ohne aufgezeichnete Frage."
            },
            comprehensionMs: {
                en: "Time from the first appearance of the comprehension question to the last answer given, whole milliseconds. Empty without a recorded question.",
                de: "Zeit vom ersten Erscheinen der Verständnisfrage bis zur letzten Antwort, in ganzen Millisekunden. Leer ohne aufgezeichnete Frage.",
                unit: "ms"
            },
            pair1Choice: {
                en: "The answer in the decision between A and B, by content, wherever the card stood: \"A\" (1 million euros for sure), \"B\" (1 million euros in 89 of 100 cases, 5 million in 10, nothing in 1), \"equal\" (\"Both equally attractive\") or \"skipped\" (\"Skip this decision\"). The first saved answer counts. Empty when the comprehension question was not passed (no decisions) or the decision is missing.",
                de: "Die Antwort in der Entscheidung zwischen A und B, nach Inhalt, gleich wo die Karte stand: \"A\" (sicher 1 Million Euro), \"B\" (1 Million Euro in 89 von 100 Fällen, 5 Millionen in 10, nichts in 1), \"equal\" (\"Beide gleich attraktiv\") oder \"skipped\" (\"Diese Entscheidung auslassen\"). Es zählt die erste gespeicherte Antwort. Leer, wenn die Verständnisfrage nicht bestanden wurde (keine Entscheidungen) oder die Entscheidung fehlt."
            },
            pair2Choice: {
                en: "The same for the decision between C and D: \"C\" (1 million euros in 11 of 100 cases, else nothing), \"D\" (5 million euros in 10 of 100 cases, else nothing), \"equal\" or \"skipped\".",
                de: "Dasselbe für die Entscheidung zwischen C und D: \"C\" (1 Million Euro in 11 von 100 Fällen, sonst nichts), \"D\" (5 Millionen Euro in 10 von 100 Fällen, sonst nichts), \"equal\" oder \"skipped\"."
            },
            pair1Card: {
                en: "Where the offer chosen in the decision between A and B stood: \"first\" (the first card: left on a wide screen, on top on a phone) or \"second\". Empty when \"Both equally attractive\" or a skip was chosen, or without the decision.",
                de: "Wo das in der Entscheidung zwischen A und B gewählte Angebot stand: \"first\" (die erste Karte: auf breitem Bildschirm links, auf dem Handy oben) oder \"second\" (die zweite). Leer, wenn \"Beide gleich attraktiv\" oder Auslassen gewählt wurde, oder ohne die Entscheidung."
            },
            pair2Card: {
                en: "The same for the decision between C and D.",
                de: "Dasselbe für die Entscheidung zwischen C und D."
            },
            pair1Ms: {
                en: "Time on the page of the decision between A and B, from its appearance to \"Save decision\", whole milliseconds; also for the answers \"equal\" and \"skipped\". Empty without the decision (the comprehension question not passed).",
                de: "Zeit auf der Seite der Entscheidung zwischen A und B, von ihrem Erscheinen bis \"Entscheidung speichern\", in ganzen Millisekunden; auch bei den Antworten \"equal\" und \"skipped\". Leer ohne die Entscheidung (Verständnisfrage nicht bestanden).",
                unit: "ms"
            },
            pair2Ms: {
                en: "The same for the decision between C and D.",
                de: "Dasselbe für die Entscheidung zwischen C und D.",
                unit: "ms"
            },
            complete: {
                en: "true when both decisions were answered with an offer or with \"Both equally attractive\"; false when one was skipped or the decisions were not reached.",
                de: "true, wenn beide Entscheidungen mit einem Angebot oder mit \"Beide gleich attraktiv\" beantwortet wurden; false, wenn eine ausgelassen wurde oder die Entscheidungen nicht erreicht wurden."
            },
            strict: {
                en: "true when both decisions were answered with an offer (A or B, and C or D), else false.",
                de: "true, wenn beide Entscheidungen mit einem Angebot beantwortet wurden (A oder B und C oder D), sonst false."
            },
            anyIndifference: {
                en: "true when at least one decision was answered with \"Both equally attractive\", also when the other one was skipped; else false.",
                de: "true, wenn mindestens eine Entscheidung mit \"Beide gleich attraktiv\" beantwortet wurde, auch wenn die andere ausgelassen wurde; sonst false."
            },
            skippedDecisions: {
                en: "Number of decisions answered with \"Skip this decision\": 0, 1 or 2; 0 also when the decisions were not reached.",
                de: "Anzahl der mit \"Diese Entscheidung auslassen\" beantworteten Entscheidungen: 0, 1 oder 2; 0 auch, wenn die Entscheidungen nicht erreicht wurden.",
                unit: "count"
            },
            cell: {
                en: "The combination of both answers when complete is true: the answer between A and B followed by the answer between C and D, without a separator, with \"E\" for \"Both equally attractive\" (for example \"AD\", \"AE\", \"EC\", \"EE\"). Empty when complete is false.",
                de: "Die Kombination beider Antworten, wenn complete true ist: die Antwort zwischen A und B, gefolgt von der Antwort zwischen C und D, ohne Trennzeichen, mit \"E\" für \"Beide gleich attraktiv\" (zum Beispiel \"AD\", \"AE\", \"EC\", \"EE\"). Leer, wenn complete false ist."
            },
            pattern: {
                en: "The pattern of two strict choices: \"AC\", \"AD\" (the classic Allais pattern), \"BC\" (the reverse switch) or \"BD\". Empty when strict is false.",
                de: "Das Muster zweier eindeutiger Wahlen: \"AC\", \"AD\" (das klassische Allais-Muster), \"BC\" (der umgekehrte Wechsel) oder \"BD\". Leer, wenn strict false ist."
            },
            patternACPct: {
                en: "100 when pattern is \"AC\", 0 when it is another of the four patterns; empty when strict is false. The mean of the column over the rows with a value is the share of this pattern.",
                de: "100, wenn pattern \"AC\" ist, 0 bei einem der anderen drei Muster; leer, wenn strict false ist. Der Mittelwert der Spalte über die Zeilen mit Wert ist der Anteil dieses Musters.",
                unit: "percent"
            },
            patternADPct: {
                en: "The same for the pattern \"AD\".",
                de: "Dasselbe für das Muster \"AD\".",
                unit: "percent"
            },
            patternBCPct: {
                en: "The same for the pattern \"BC\".",
                de: "Dasselbe für das Muster \"BC\".",
                unit: "percent"
            },
            patternBDPct: {
                en: "The same for the pattern \"BD\".",
                de: "Dasselbe für das Muster \"BD\".",
                unit: "percent"
            },
            language: {
                en: "The language of the material shown: \"de\" (German) or \"en\" (English); a session in any other material language gets the English material and \"en\". Empty only when the closing record is missing.",
                de: "Sprache des gezeigten Materials: \"de\" (Deutsch) oder \"en\" (Englisch); eine Sitzung in einer anderen Materialsprache bekommt das englische Material und \"en\". Leer nur, wenn der abschließende Datensatz fehlt."
            },
            materialVersion: {
                en: "The version of the material: \"allais-de-1\" or \"allais-en-1\". The amounts and chances are the same in both. Empty only when the closing record is missing.",
                de: "Version des Materials: \"allais-de-1\" oder \"allais-en-1\". Beträge und Wahrscheinlichkeiten sind in beiden gleich. Leer nur, wenn der abschließende Datensatz fehlt."
            },
            repeat: {
                en: "true when the device had already reached the first decision page, or the end after the comprehension question, in the same session run (a reload, the back button, a second attempt); such a run is exported as an extra row and stays out of the class results. Else false.",
                de: "true, wenn das Gerät im selben Sitzungsdurchlauf schon die erste Entscheidungsseite oder das Ende nach der Verständnisfrage erreicht hatte (Neuladen, Zurück-Taste, zweiter Versuch); ein solcher Durchlauf wird als zusätzliche Zeile exportiert und zählt nicht in den Klassenergebnissen. Sonst false."
            },
            qualityExclude: {
                en: "The same as repeat: true for a repeated run, else false.",
                de: "Dasselbe wie repeat: true bei einem wiederholten Durchlauf, sonst false."
            },
            suspectCount: ALWAYS_ZERO_SUSPECTS,
            timeoutRate: ALWAYS_ZERO_TIMEOUTS,
            timeoutWarning: ALWAYS_FALSE_TIMEOUTS,
            suspectWarning: SUSPECT_NOT_CHECKED
        }
    },
    anchoring: {
        version: "1.1",
        source: { file: "anchoringLogic.ts", functions: ["computeAnchoringSummary", "recordOf"], fingerprint: "8e71e6bf" },
        columns: {
            anchorGroup: {
                en: "The anchor condition of the run: \"low\" or \"high\" (the given number in all four comparison questions). Assigned by the server; drawn on the device only when the run had no valid assignment. Empty without a recorded item.",
                de: "Ankerbedingung des Durchlaufs: \"low\" (niedrig) oder \"high\" (hoch), die vorgegebene Zahl in allen vier Vergleichsfragen. Vom Server zugewiesen; nur ohne gültige Zuweisung auf dem Gerät gezogen. Leer ohne aufgezeichnete Frage."
            },
            itemOrder: {
                en: "The order in which the four questions were shown, as their letters: \"ABDC\", \"BCAD\", \"CDBA\" or \"DACB\" (A: distance Earth to Moon, B: rotation of Venus, C: main span of the Golden Gate Bridge, D: steps of the Eiffel Tower). Empty unless all four questions were recorded.",
                de: "Reihenfolge, in der die vier Fragen gezeigt wurden, als ihre Buchstaben: \"ABDC\", \"BCAD\", \"CDBA\" oder \"DACB\" (A: Entfernung Erde und Mond, B: Drehung der Venus, C: Hauptspannweite der Golden Gate Bridge, D: Stufen des Eiffelturms). Leer, wenn nicht alle vier Fragen aufgezeichnet sind."
            },
            estimateA: {
                en: "The confirmed estimate for question A (mean distance between the centres of the Earth and the Moon), in kilometres: a whole number from 1 to 999999999 as typed. Empty when the estimate was skipped or the question is missing.",
                de: "Die bestätigte Schätzung zu Frage A (mittlere Entfernung zwischen den Mittelpunkten von Erde und Mond), in Kilometern: eine ganze Zahl von 1 bis 999999999, wie eingegeben. Leer, wenn die Schätzung ausgelassen wurde oder die Frage fehlt."
            },
            estimateB: {
                en: "The same for question B (rotation of Venus about its own axis relative to the stars), in Earth days.",
                de: "Dasselbe zu Frage B (Drehung der Venus um ihre eigene Achse relativ zu den Sternen), in Erdtagen."
            },
            estimateC: {
                en: "The same for question C (main span of the Golden Gate Bridge between the two main towers), in metres.",
                de: "Dasselbe zu Frage C (Hauptspannweite der Golden Gate Bridge zwischen den beiden Haupttürmen), in Metern."
            },
            estimateD: {
                en: "The same for question D (steps from the forecourt to the top of the Eiffel Tower), in steps.",
                de: "Dasselbe zu Frage D (Treppenstufen vom Vorplatz bis zur Spitze des Eiffelturms), in Stufen."
            },
            comparisonA: {
                en: "The answer to the comparison with the anchor in question A: \"less\" (smaller, fewer or shorter than the given number), \"more\" (larger, more or longer) or \"skipped\" (the comparison skipped; the estimate could still be given). Rows of version 1.0 can also hold \"equal\". Empty when the question is missing.",
                de: "Die Antwort im Vergleich mit dem Anker bei Frage A: \"less\" (kleiner, weniger oder kürzer als die vorgegebene Zahl), \"more\" (größer, mehr oder länger) oder \"skipped\" (Vergleich ausgelassen; die Schätzung war trotzdem möglich). Zeilen der Version 1.0 können auch \"equal\" enthalten. Leer, wenn die Frage fehlt."
            },
            comparisonB: { en: "The same for question B.", de: "Dasselbe für Frage B." },
            comparisonC: { en: "The same for question C.", de: "Dasselbe für Frage C." },
            comparisonD: { en: "The same for question D.", de: "Dasselbe für Frage D." },
            anchorA: {
                en: "The anchor shown in the comparison of question A, in kilometres: 200000 in the low group, 600000 in the high group. Empty when the question is missing.",
                de: "Der im Vergleich zu Frage A gezeigte Anker, in Kilometern: 200000 in der niedrigen Gruppe, 600000 in der hohen. Leer, wenn die Frage fehlt."
            },
            anchorB: {
                en: "The same for question B, in Earth days: 100 (low) or 400 (high).",
                de: "Dasselbe für Frage B, in Erdtagen: 100 (niedrig) oder 400 (hoch)."
            },
            anchorC: {
                en: "The same for question C, in metres: 600 (low) or 2000 (high).",
                de: "Dasselbe für Frage C, in Metern: 600 (niedrig) oder 2000 (hoch)."
            },
            anchorD: {
                en: "The same for question D, in steps: 800 (low) or 2500 (high).",
                de: "Dasselbe für Frage D, in Stufen: 800 (niedrig) oder 2500 (hoch)."
            },
            validCount: {
                en: "Number of questions with a confirmed estimate, 0 to 4.",
                de: "Anzahl der Fragen mit einer bestätigten Schätzung, 0 bis 4.",
                unit: "count"
            },
            skippedComparisons: {
                en: "Number of questions whose comparison was skipped, 0 to 4.",
                de: "Anzahl der Fragen, deren Vergleich ausgelassen wurde, 0 bis 4.",
                unit: "count"
            },
            openedCount: {
                en: "Number of questions recorded, 0 to 4. A question is recorded when its estimate page ends (estimate confirmed or skipped), and the answers are sent only after the fourth question, so a submitted run has 4.",
                de: "Anzahl der aufgezeichneten Fragen, 0 bis 4. Eine Frage wird aufgezeichnet, wenn ihre Schätzseite endet (Schätzung bestätigt oder ausgelassen), und die Antworten werden erst nach der vierten Frage gesendet; ein abgeschickter Durchlauf hat daher 4.",
                unit: "count"
            },
            totalMs: {
                en: "Time over all recorded questions: per question, from the comparison page appearing to its answer or skip, plus from the estimate page appearing to the confirmed estimate or skip; summed and rounded to whole milliseconds. Empty without a recorded question.",
                de: "Zeit über alle aufgezeichneten Fragen: je Frage vom Erscheinen der Vergleichsseite bis zu ihrer Antwort oder dem Auslassen, dazu vom Erscheinen der Schätzseite bis zur bestätigten Schätzung oder dem Auslassen; aufsummiert und auf ganze Millisekunden gerundet. Leer ohne aufgezeichnete Frage.",
                unit: "ms"
            },
            language: {
                en: "The language of the material shown: \"de\" (German) or \"en\" (English); a session in any other material language gets the English material and \"en\". Empty without a recorded question.",
                de: "Sprache des gezeigten Materials: \"de\" (Deutsch) oder \"en\" (Englisch); eine Sitzung in einer anderen Materialsprache bekommt das englische Material und \"en\". Leer ohne aufgezeichnete Frage."
            },
            materialVersion: {
                en: "The version of the material: \"1\" in both languages (the anchors and the questions' numbers are the same). Empty without a recorded question.",
                de: "Version des Materials: \"1\" in beiden Sprachen (die Anker und Zahlen der Fragen sind gleich). Leer ohne aufgezeichnete Frage."
            },
            suspectCount: ALWAYS_ZERO_SUSPECTS,
            timeoutRate: ALWAYS_ZERO_TIMEOUTS,
            timeoutWarning: ALWAYS_FALSE_TIMEOUTS,
            suspectWarning: SUSPECT_NOT_CHECKED
        }
    },
    delay_discounting: {
        version: "1.0",
        source: { file: "delayDiscountingLogic.ts", functions: ["computeDelayDiscountingSummary", "resolveResultStage", "getResultBounds", "getResultEd50Days", "kFromEd50", "roundDays", "roundRate", "DD_START_STAGE", "HOUR_DAYS", "DD_DELAY_STAGES"], fingerprint: "cb6c73da" },
        columns: {
            decisions: {
                en: "Number of decisions between 500 euros now and 1000 euros later that count, at most 5. The answers are sent after the fifth decision, so a submitted run has 5.",
                de: "Anzahl der gewerteten Entscheidungen zwischen 500 Euro sofort und 1000 Euro später, höchstens 5. Die Antworten werden nach der fünften Entscheidung gesendet; ein abgeschickter Durchlauf hat daher 5.",
                unit: "count"
            },
            ed50Stage: {
                en: "The outcome of the five adjusting decisions, a whole number from 1 to 32 on the fixed list of 31 delays from 1 hour to 25 years: outcome r lies between the delays r minus 1 and r of the list; 1 is below the shortest delay (1 hour), 32 above the longest (25 years). Higher: the later amount kept its worth over longer delays. It follows from the delay of the fifth decision and its choice. Empty with fewer than 5 decisions.",
                de: "Ergebnis der fünf sich anpassenden Entscheidungen, eine ganze Zahl von 1 bis 32 auf der festen Liste von 31 Wartezeiten von 1 Stunde bis 25 Jahre: Ergebnis r liegt zwischen den Wartezeiten r minus 1 und r der Liste; 1 liegt unter der kürzesten Wartezeit (1 Stunde), 32 über der längsten (25 Jahre). Höher: Der spätere Betrag behielt seinen Wert über längere Wartezeiten. Es folgt aus der Wartezeit der fünften Entscheidung und der dortigen Wahl. Leer bei weniger als 5 Entscheidungen."
            },
            ed50Days: {
                en: "The equivalence delay (ED50) in days: the geometric mean of the two delays that bracket the outcome; at outcome 1 the shortest delay itself (1 hour, 0.0416667), at outcome 32 the longest (25 years, 9131.25). Months count 365.25/12 days, years 365.25 days. Six significant digits. Empty with fewer than 5 decisions.",
                de: "Äquivalenz-Wartezeit (ED50) in Tagen: geometrisches Mittel der beiden Wartezeiten, die das Ergebnis einschließen; bei Ergebnis 1 die kürzeste Wartezeit selbst (1 Stunde, 0.0416667), bei Ergebnis 32 die längste (25 Jahre, 9131.25). Ein Monat zählt 365,25/12 Tage, ein Jahr 365,25 Tage. Sechs signifikante Stellen. Leer bei weniger als 5 Entscheidungen."
            },
            kPerDay: {
                en: "Hyperbolic discount rate per day, 1 divided by the unrounded ED50 in days, four significant digits. Higher: stronger discounting of the later amount. Empty with fewer than 5 decisions.",
                de: "Hyperbolische Diskontrate pro Tag, 1 geteilt durch die ungerundete ED50 in Tagen, vier signifikante Stellen. Höher: stärkere Abwertung des späteren Betrags. Leer bei weniger als 5 Entscheidungen."
            },
            lowerDelayDays: {
                en: "The shorter of the two delays that bracket the outcome, in days, six significant digits. Empty at outcome 1 (below the shortest delay) and with fewer than 5 decisions.",
                de: "Die kürzere der beiden Wartezeiten, die das Ergebnis einschließen, in Tagen, sechs signifikante Stellen. Leer bei Ergebnis 1 (unter der kürzesten Wartezeit) und bei weniger als 5 Entscheidungen."
            },
            upperDelayDays: {
                en: "The longer of the two delays, in days, six significant digits. Empty at outcome 32 (above the longest delay) and with fewer than 5 decisions.",
                de: "Die längere der beiden Wartezeiten, in Tagen, sechs signifikante Stellen. Leer bei Ergebnis 32 (über der längsten Wartezeit) und bei weniger als 5 Entscheidungen."
            },
            boundary: {
                en: "\"lower\" at outcome 1 (the equivalence delay lies below 1 hour, the limit of the scale), \"upper\" at outcome 32 (above 25 years); empty for every other outcome and with fewer than 5 decisions.",
                de: "\"lower\" bei Ergebnis 1 (die Äquivalenz-Wartezeit liegt unter 1 Stunde, der Grenze der Skala), \"upper\" bei Ergebnis 32 (über 25 Jahren); leer bei jedem anderen Ergebnis und bei weniger als 5 Entscheidungen."
            },
            laterChoices: {
                en: "Number of decisions in which the 1000 euros later were chosen, 0 to 5.",
                de: "Anzahl der Entscheidungen, in denen die 1000 Euro später gewählt wurden, 0 bis 5.",
                unit: "count"
            },
            firstChoiceLaterPct: {
                en: "100 when the later amount was chosen in the first decision (a delay of 3 weeks, the same for everyone), 0 when the 500 euros now were chosen; empty without any decision. The mean over the rows is the share of the class choosing later at 3 weeks.",
                de: "100, wenn in der ersten Entscheidung (Wartezeit 3 Wochen, für alle gleich) der spätere Betrag gewählt wurde, 0 bei den 500 Euro sofort; leer ohne Entscheidung. Der Mittelwert über die Zeilen ist der Anteil der Klasse, der bei 3 Wochen später wählte.",
                unit: "percent"
            },
            atBoundaryPct: {
                en: "100 when the outcome lies at a limit of the scale (boundary \"lower\" or \"upper\"), else 0; empty with fewer than 5 decisions.",
                de: "100, wenn das Ergebnis an einer Grenze der Skala liegt (boundary \"lower\" oder \"upper\"), sonst 0; leer bei weniger als 5 Entscheidungen.",
                unit: "percent"
            },
            immediateSide: {
                en: "Where the card with the 500 euros now stood, the same in all five decisions: \"left\" or \"right\" (on a narrow phone screen the cards are stacked, and \"left\" is the upper one). Assigned by the server; drawn on the device only without a valid assignment. Empty without any decision.",
                de: "Wo die Karte mit den 500 Euro sofort stand, in allen fünf Entscheidungen gleich: \"left\" (links) oder \"right\" (rechts); auf einem schmalen Handybildschirm stehen die Karten untereinander, und \"left\" ist die obere. Vom Server zugewiesen; nur ohne gültige Zuweisung auf dem Gerät gezogen. Leer ohne Entscheidung."
            },
            medianDecisionMs: {
                en: "Median time per decision, from the two cards appearing to \"Confirm choice\", over the five decisions, whole milliseconds. There is no time limit. Empty with fewer than 5 decisions.",
                de: "Median der Zeit je Entscheidung, vom Erscheinen der beiden Karten bis \"Auswahl bestätigen\", über die fünf Entscheidungen, in ganzen Millisekunden. Es gibt kein Zeitlimit. Leer bei weniger als 5 Entscheidungen.",
                unit: "ms"
            }
        }
    },
    endowment_hypothetical: {
        version: "1.0",
        source: { file: "endowmentHypotheticalLogic.ts", functions: ["computeEndowmentSummary", "lastOf", "finiteMs", "endowmentPriceCents", "isResponseTypeOfRole"], fingerprint: "5c72b50f" },
        columns: {
            role: {
                en: "The imagined role: \"sell\" (the notebook belongs to the person; asked for the lowest price to give it up, WTA) or \"buy\" (it belongs to someone else; asked for the highest price to pay, WTP). Assigned by the server; drawn on the device only without a valid assignment. Empty without the role page's record.",
                de: "Die vorgestellte Rolle: \"sell\" (Verkaufsrolle: das Notizbuch gehört der Person; gefragt ist der kleinste Preis, zu dem sie es abgibt, WTA) oder \"buy\" (Kaufrolle: es gehört jemand anderem; gefragt ist der höchste Preis, den sie zahlen würde, WTP). Vom Server zugewiesen; nur ohne gültige Zuweisung auf dem Gerät gezogen. Leer ohne Datensatz der Rollenseite."
            },
            comprehensionPassed: {
                en: "true when the role question (lowest selling price or highest buying price?) was answered to match the role at the first or the second attempt; false when both answers missed it, and the run then ends without a price. Empty without a recorded role question.",
                de: "true, wenn die Rollenfrage (kleinster Verkaufspreis oder höchster Kaufpreis?) beim ersten oder zweiten Versuch passend zur Rolle beantwortet wurde; false, wenn beide Antworten nicht passten, dann endet der Durchlauf ohne Preis. Leer ohne aufgezeichnete Rollenfrage."
            },
            comprehensionAttempts: {
                en: "Number of answers to the role question: 1, or 2 when the first answer did not match the role and the question was asked once more. Empty without a recorded role question.",
                de: "Anzahl der Antworten auf die Rollenfrage: 1, oder 2, wenn die erste Antwort nicht zur Rolle passte und die Frage noch einmal gestellt wurde. Leer ohne aufgezeichnete Rollenfrage.",
                unit: "count"
            },
            comprehensionFirstAnswer: {
                en: "The first answer to the role question: \"sell\" (the lowest selling price) or \"buy\" (the highest buying price); it is correct when it equals role. Empty without a recorded role question.",
                de: "Die erste Antwort auf die Rollenfrage: \"sell\" (kleinster Verkaufspreis) oder \"buy\" (höchster Kaufpreis); richtig, wenn sie gleich role ist. Leer ohne aufgezeichnete Rollenfrage."
            },
            comprehensionSecondAnswer: {
                en: "The answer at the second attempt, with the same values. Empty when the first answer matched the role.",
                de: "Die Antwort beim zweiten Versuch, mit denselben Werten. Leer, wenn die erste Antwort zur Rolle passte."
            },
            responseType: {
                en: "The kind of price answer: \"amount\" (an amount from 0 to 1000 euros typed), \"above1000\" (\"My amount is above 1000 €\"), \"neverSell\" (\"I would not give it up for any amount of money\", selling role only), \"wouldNotBuy\" (\"I would not buy it\", buying role only) or \"declined\" (\"I do not want to give an amount\"). Empty when the role question was not passed (no price page) or the answer does not fit the role.",
                de: "Art der Preisantwort: \"amount\" (ein Betrag von 0 bis 1000 Euro eingegeben), \"above1000\" (\"Mein Betrag liegt über 1000 €\"), \"neverSell\" (\"Ich würde es für keinen Geldbetrag abgeben\", nur in der Verkaufsrolle), \"wouldNotBuy\" (\"Ich würde es nicht kaufen\", nur in der Kaufrolle) oder \"declined\" (\"Ich möchte keinen Betrag angeben\"). Leer, wenn die Rollenfrage nicht bestanden wurde (keine Preisseite) oder die Antwort nicht zur Rolle passt."
            },
            priceEur: {
                en: "The price in euros, as typed with up to two decimals (0 to 1000); 0 for \"wouldNotBuy\". Empty for \"above1000\", \"neverSell\" and \"declined\" and without a price answer; never replaced by 0 or 1000.",
                de: "Der Preis in Euro, wie eingegeben mit bis zu zwei Nachkommastellen (0 bis 1000); 0 bei \"wouldNotBuy\". Leer bei \"above1000\", \"neverSell\" und \"declined\" und ohne Preisantwort; nie durch 0 oder 1000 ersetzt."
            },
            priceCents: {
                en: "The same price in whole cents (0 to 100000); empty in the same cases.",
                de: "Derselbe Preis in ganzen Cent (0 bis 100000); leer in denselben Fällen."
            },
            pricedPct: {
                en: "100 when priceEur has a value (an amount or \"wouldNotBuy\"), else 0.",
                de: "100, wenn priceEur einen Wert hat (ein Betrag oder \"wouldNotBuy\"), sonst 0.",
                unit: "percent"
            },
            invalidEntries: {
                en: "invalidOutOfRange plus invalidFormat: entries in the price field rejected before the answer.",
                de: "invalidOutOfRange plus invalidFormat: vor der Antwort abgewiesene Eingaben im Preisfeld.",
                unit: "count"
            },
            invalidOutOfRange: {
                en: "Number of entries in the price field rejected as out of range (a negative number or more than 1000 euros) before the answer. A rejected entry sent again unchanged is not counted twice. 0 without a price answer.",
                de: "Anzahl der Eingaben im Preisfeld, die vor der Antwort als außerhalb des Bereichs abgewiesen wurden (eine negative Zahl oder mehr als 1000 Euro). Eine abgewiesene Eingabe, die unverändert noch einmal abgeschickt wird, zählt nicht doppelt. 0 ohne Preisantwort.",
                unit: "count"
            },
            invalidFormat: {
                en: "Number of entries rejected because they could not be read as an amount (for example a thousands separator, more than two decimals or letters), counted the same way. 0 without a price answer.",
                de: "Anzahl der Eingaben, die abgewiesen wurden, weil sie sich nicht als Betrag lesen ließen (zum Beispiel ein Tausendertrennzeichen, mehr als zwei Nachkommastellen oder Buchstaben), auf dieselbe Weise gezählt. 0 ohne Preisantwort.",
                unit: "count"
            },
            hypotheticalAware: {
                en: "The answer to the last question, whether it was clear that the situation was only imagined: \"yes\", \"no\" or \"noAnswer\" (the option \"No answer\"). Empty when it was not asked (no price answer).",
                de: "Die Antwort auf die letzte Frage, ob klar war, dass die Situation nur vorgestellt ist: \"yes\" (Ja), \"no\" (Nein) oder \"noAnswer\" (die Option \"Keine Angabe\"). Leer, wenn sie nicht gestellt wurde (keine Preisantwort)."
            },
            rolePageMs: {
                en: "Time on the page with the object and the role, from its appearance to \"Continue\", whole milliseconds. Empty without the page's record.",
                de: "Zeit auf der Seite mit dem Gegenstand und der Rolle, von ihrem Erscheinen bis \"Weiter\", in ganzen Millisekunden. Leer ohne Datensatz der Seite.",
                unit: "ms"
            },
            comprehensionMs: {
                en: "Time from the first appearance of the role question to the last answer, whole milliseconds. Empty without a recorded role question.",
                de: "Zeit vom ersten Erscheinen der Rollenfrage bis zur letzten Antwort, in ganzen Millisekunden. Leer ohne aufgezeichnete Rollenfrage.",
                unit: "ms"
            },
            priceMs: {
                en: "Time on the price page, from its appearance to the accepted answer (rejected entries included), whole milliseconds. Empty without a price answer.",
                de: "Zeit auf der Preisseite, von ihrem Erscheinen bis zur angenommenen Antwort (abgewiesene Eingaben eingeschlossen), in ganzen Millisekunden. Leer ohne Preisantwort.",
                unit: "ms"
            },
            awareMs: {
                en: "Time on the page of the last question, from its appearance to \"Continue\", whole milliseconds. Empty when it was not asked.",
                de: "Zeit auf der Seite der letzten Frage, von ihrem Erscheinen bis \"Weiter\", in ganzen Millisekunden. Leer, wenn sie nicht gestellt wurde.",
                unit: "ms"
            },
            totalMs: {
                en: "rolePageMs plus comprehensionMs plus priceMs plus awareMs, a missing time counted as 0. Empty when all four are missing.",
                de: "rolePageMs plus comprehensionMs plus priceMs plus awareMs, eine fehlende Zeit zählt als 0. Leer, wenn alle vier fehlen.",
                unit: "ms"
            },
            language: {
                en: "The language of the material shown: \"de\" (German) or \"en\" (English); a session in any other material language gets the English material and \"en\". Empty without the role page's record.",
                de: "Sprache des gezeigten Materials: \"de\" (Deutsch) oder \"en\" (Englisch); eine Sitzung in einer anderen Materialsprache bekommt das englische Material und \"en\". Leer ohne Datensatz der Rollenseite."
            },
            materialVersion: {
                en: "The version of the material: \"endowment-notebook-de-1\" or \"endowment-notebook-en-1\" (the same object, roles and euro rules). Empty without the role page's record.",
                de: "Version des Materials: \"endowment-notebook-de-1\" oder \"endowment-notebook-en-1\" (derselbe Gegenstand, dieselben Rollen und Euro-Regeln). Leer ohne Datensatz der Rollenseite."
            },
            repeat: {
                en: "true when the device had already confirmed a price, or ended at a failed role question, in the same session run (a reload, the back button, a second attempt); such a run is exported as an extra row and stays out of the class results. Else false.",
                de: "true, wenn das Gerät im selben Sitzungsdurchlauf schon einen Preis bestätigt hatte oder an einer nicht bestandenen Rollenfrage geendet hatte (Neuladen, Zurück-Taste, zweiter Versuch); ein solcher Durchlauf wird als zusätzliche Zeile exportiert und zählt nicht in den Klassenergebnissen. Sonst false."
            },
            qualityExclude: {
                en: "The same as repeat: true for a repeated run, else false.",
                de: "Dasselbe wie repeat: true bei einem wiederholten Durchlauf, sonst false."
            },
            suspectCount: ALWAYS_ZERO_SUSPECTS,
            timeoutRate: ALWAYS_ZERO_TIMEOUTS,
            timeoutWarning: ALWAYS_FALSE_TIMEOUTS,
            suspectWarning: SUSPECT_NOT_CHECKED
        }
    },
    framing: {
        version: "1.0",
        source: { file: "framingLogic.ts", functions: ["computeFramingSummary", "contentAt"], fingerprint: "cf9d2198" },
        columns: {
            frame: {
                en: "The wording of the one decision (600 people threatened by a disease): \"gain\" (the programmes are described by the people saved) or \"loss\" (by the people who die). Assigned by the server; drawn on the device only without a valid assignment. Empty without a recorded decision.",
                de: "Formulierung der einen Entscheidung (600 Menschen, von einer Krankheit bedroht): \"gain\" (Gewinne: die Programme werden über die geretteten Menschen beschrieben) oder \"loss\" (Verluste: über die sterbenden Menschen). Vom Server zugewiesen; nur ohne gültige Zuweisung auf dem Gerät gezogen. Leer ohne aufgezeichnete Entscheidung."
            },
            optionOrder: {
                en: "The order of the two programmes: \"SR\" (the safe programme is Programme A, shown first) or \"RS\" (the risky programme is Programme A). Programme A stands on the left on a wide screen and on top on a phone. Assigned like frame; empty without a recorded decision.",
                de: "Reihenfolge der beiden Programme: \"SR\" (das sichere Programm ist Programm A und steht zuerst) oder \"RS\" (das riskante Programm ist Programm A). Programm A steht auf breitem Bildschirm links, auf dem Handy oben. Zugewiesen wie frame; leer ohne aufgezeichnete Entscheidung."
            },
            choice: {
                en: "The programme chosen, by content, wherever it stood: \"safe\" (200 of 600 saved for sure, in the loss wording 400 die for sure), \"risky\" (all 600 saved with probability 1/3, no one with probability 2/3, worded as deaths in the loss wording) or \"skipped\" (\"Skip the decision\"). Empty without a recorded decision.",
                de: "Das gewählte Programm, nach Inhalt, gleich wo es stand: \"safe\" (sicher 200 von 600 gerettet, in der Verlustformulierung sterben sicher 400), \"risky\" (mit Wahrscheinlichkeit 1/3 alle 600 gerettet, mit 2/3 niemand, in der Verlustformulierung als Todesfälle beschrieben) oder \"skipped\" (\"Entscheidung überspringen\"). Leer ohne aufgezeichnete Entscheidung."
            },
            riskyPct: {
                en: "100 when choice is \"risky\", 0 when it is \"safe\"; empty when the decision was skipped or is missing. The mean over the rows with a value is the share choosing the risky programme.",
                de: "100, wenn choice \"risky\" ist, 0 bei \"safe\"; leer, wenn die Entscheidung übersprungen wurde oder fehlt. Der Mittelwert über die Zeilen mit Wert ist der Anteil, der das riskante Programm wählte.",
                unit: "percent"
            },
            safePct: {
                en: "100 when choice is \"safe\", 0 when it is \"risky\"; empty when the decision was skipped or is missing.",
                de: "100, wenn choice \"safe\" ist, 0 bei \"risky\"; leer, wenn die Entscheidung übersprungen wurde oder fehlt.",
                unit: "percent"
            },
            skippedPct: {
                en: "100 when the decision was skipped, else 0 (also 0 without a recorded decision).",
                de: "100, wenn die Entscheidung übersprungen wurde, sonst 0 (auch 0 ohne aufgezeichnete Entscheidung).",
                unit: "percent"
            },
            decisionMs: {
                en: "Time from the page appearing to \"Confirm choice\" or \"Skip the decision\", whole milliseconds; also filled for a skip. There is no time limit. Empty without a recorded decision.",
                de: "Zeit vom Erscheinen der Seite bis \"Wahl bestätigen\" oder \"Entscheidung überspringen\", in ganzen Millisekunden; auch bei einem Überspringen gefüllt. Es gibt kein Zeitlimit. Leer ohne aufgezeichnete Entscheidung.",
                unit: "ms"
            },
            language: {
                en: "The language of the material shown: \"de\" (German) or \"en\" (English); a session in any other material language gets the English material and \"en\". Empty without a recorded decision.",
                de: "Sprache des gezeigten Materials: \"de\" (Deutsch) oder \"en\" (Englisch); eine Sitzung in einer anderen Materialsprache bekommt das englische Material und \"en\". Leer ohne aufgezeichnete Entscheidung."
            },
            materialVersion: {
                en: "The version of the material: \"1\" in both languages. Empty without a recorded decision.",
                de: "Version des Materials: \"1\" in beiden Sprachen. Leer ohne aufgezeichnete Entscheidung."
            },
            suspectCount: ALWAYS_ZERO_SUSPECTS,
            timeoutRate: ALWAYS_ZERO_TIMEOUTS,
            timeoutWarning: ALWAYS_FALSE_TIMEOUTS,
            suspectWarning: SUSPECT_NOT_CHECKED
        }
    },
    representativeness: {
        version: "1.0",
        source: { file: "representativenessLogic.ts", functions: ["computeRepresentativenessSummary", "conjunctionOf", "baseRateOf"], fingerprint: "3eb3b2fd" },
        columns: {
            baseRateGroup: {
                en: "The base-rate condition of the two probability cases: \"low\" (30 of the 100 people in the file have the target profession) or \"high\" (70 of 100). Assigned by the server; drawn on the device only without a valid assignment. Empty without a recorded probability case.",
                de: "Basisratenbedingung der beiden Wahrscheinlichkeitsfälle: \"low\" (30 der 100 Personen in der Datei haben den Zielberuf) oder \"high\" (70 von 100). Vom Server zugewiesen; nur ohne gültige Zuweisung auf dem Gerät gezogen. Leer ohne aufgezeichneten Wahrscheinlichkeitsfall."
            },
            itemOrder: {
                en: "The order of the four cases, as their codes joined without a separator: \"K1K2B1B2\", \"K1K2B2B1\", \"K2K1B1B2\" or \"K2K1B2B1\" (K1: Lea, K2: Milan, the two statement comparisons, always first; B1: engineers, B2: musicians, the two probability cases). Empty unless all four cases were recorded.",
                de: "Reihenfolge der vier Fälle, als ihre Kürzel ohne Trennzeichen: \"K1K2B1B2\", \"K1K2B2B1\", \"K2K1B1B2\" oder \"K2K1B2B1\" (K1: Lea, K2: Milan, die beiden Aussagenvergleiche, immer zuerst; B1: Ingenieurinnen und Ingenieure, B2: Musikerinnen und Musiker, die beiden Wahrscheinlichkeitsfälle). Leer, wenn nicht alle vier Fälle aufgezeichnet sind."
            },
            k1Order: {
                en: "The order of the two statements in case K1 (Lea): \"EK\" (the single statement first, then the conjunction) or \"KE\" (the conjunction first); \"Both statements are equally probable\" always comes third. Assigned like baseRateGroup. Empty when the case is missing.",
                de: "Reihenfolge der beiden Aussagen in Fall K1 (Lea): \"EK\" (zuerst die Einzelaussage, dann die Konjunktion) oder \"KE\" (zuerst die Konjunktion); \"beide gleich wahrscheinlich\" steht immer an dritter Stelle. Zugewiesen wie baseRateGroup. Leer, wenn der Fall fehlt."
            },
            k2Order: {
                en: "The same for case K2 (Milan).",
                de: "Dasselbe für Fall K2 (Milan)."
            },
            k1Answer: {
                en: "The answer in case K1 (Lea): \"E\" (the single statement: she works as a bank employee), \"K\" (the conjunction: bank employee and volunteers for equal opportunities), \"equal\" (both equally probable) or \"skipped\". Empty when the case is missing.",
                de: "Die Antwort in Fall K1 (Lea): \"E\" (die Einzelaussage: sie arbeitet als Bankangestellte), \"K\" (die Konjunktion: Bankangestellte und engagiert sich ehrenamtlich für gleiche Chancen), \"equal\" (beide gleich wahrscheinlich) oder \"skipped\" (übersprungen). Leer, wenn der Fall fehlt."
            },
            k2Answer: {
                en: "The same for case K2 (Milan): \"E\" (works as a primary school teacher), \"K\" (primary school teacher and plays the guitar in a band), \"equal\" or \"skipped\".",
                de: "Dasselbe für Fall K2 (Milan): \"E\" (arbeitet als Grundschullehrer), \"K\" (Grundschullehrer und spielt Gitarre in einer Band), \"equal\" oder \"skipped\"."
            },
            k1ViolationPct: {
                en: "100 when the conjunction was chosen in case K1 (k1Answer \"K\", a conjunction error), 0 for \"E\" or \"equal\"; empty when the case was skipped or is missing.",
                de: "100, wenn in Fall K1 die Konjunktion gewählt wurde (k1Answer \"K\", ein Konjunktionsfehler), 0 bei \"E\" oder \"equal\"; leer, wenn der Fall übersprungen wurde oder fehlt.",
                unit: "percent"
            },
            k2ViolationPct: {
                en: "The same for case K2.",
                de: "Dasselbe für Fall K2.",
                unit: "percent"
            },
            k1EqualPct: {
                en: "100 when \"equally probable\" was chosen in case K1, 0 for \"E\" or \"K\"; empty when the case was skipped or is missing.",
                de: "100, wenn in Fall K1 \"gleich wahrscheinlich\" gewählt wurde, 0 bei \"E\" oder \"K\"; leer, wenn der Fall übersprungen wurde oder fehlt.",
                unit: "percent"
            },
            k2EqualPct: {
                en: "The same for case K2.",
                de: "Dasselbe für Fall K2.",
                unit: "percent"
            },
            b1Percent: {
                en: "The probability given in case B1 that the person drawn from the file works as an engineer: a whole number from 0 to 100 as typed, in percent. Empty when the case was skipped or is missing.",
                de: "Die in Fall B1 angegebene Wahrscheinlichkeit, dass die aus der Datei gezogene Person als Ingenieurin oder Ingenieur arbeitet: eine ganze Zahl von 0 bis 100, wie eingegeben, in Prozent. Leer, wenn der Fall übersprungen wurde oder fehlt.",
                unit: "percent"
            },
            b2Percent: {
                en: "The same for case B2: the probability that the person works as a musician.",
                de: "Dasselbe für Fall B2: die Wahrscheinlichkeit, dass die Person als Musikerin oder Musiker arbeitet.",
                unit: "percent"
            },
            b1BaseRate: {
                en: "The share of engineers in the file given in case B1: 30 (low group) or 70 (high group) of 100. Empty when the case is missing.",
                de: "Der in Fall B1 genannte Anteil der Ingenieurinnen und Ingenieure in der Datei: 30 (niedrige Gruppe) oder 70 (hohe Gruppe) von 100. Leer, wenn der Fall fehlt.",
                unit: "percent"
            },
            b2BaseRate: {
                en: "The share of musicians in the file given in case B2: 30 or 70 of 100. Empty when the case is missing.",
                de: "Der in Fall B2 genannte Anteil der Musikerinnen und Musiker in der Datei: 30 oder 70 von 100. Leer, wenn der Fall fehlt.",
                unit: "percent"
            },
            b1DeviationPts: {
                en: "The absolute difference between b1Percent and b1BaseRate, in percentage points (0 when the answer equals the given share). Empty when b1Percent is empty.",
                de: "Der Betrag der Differenz zwischen b1Percent und b1BaseRate, in Prozentpunkten (0, wenn die Antwort dem genannten Anteil entspricht). Leer, wenn b1Percent leer ist.",
                unit: "points"
            },
            b2DeviationPts: {
                en: "The same for case B2.",
                de: "Dasselbe für Fall B2.",
                unit: "points"
            },
            validCount: {
                en: "Number of cases with an answer (a statement or \"equally probable\" in K1 and K2, a probability in B1 and B2), 0 to 4.",
                de: "Anzahl der Fälle mit einer Antwort (eine Aussage oder \"gleich wahrscheinlich\" in K1 und K2, eine Wahrscheinlichkeit in B1 und B2), 0 bis 4.",
                unit: "count"
            },
            openedCount: {
                en: "Number of cases recorded, 0 to 4. A case is recorded when it is answered or skipped, and the answers are sent only after the fourth case, so a submitted run has 4.",
                de: "Anzahl der aufgezeichneten Fälle, 0 bis 4. Ein Fall wird aufgezeichnet, wenn er beantwortet oder übersprungen wird, und die Antworten werden erst nach dem vierten Fall gesendet; ein abgeschickter Durchlauf hat daher 4.",
                unit: "count"
            },
            totalMs: {
                en: "Time over all recorded cases: per case from its page appearing to the confirmed answer or the skip, summed and rounded to whole milliseconds; the page between the two parts does not count. Empty without a recorded case.",
                de: "Zeit über alle aufgezeichneten Fälle: je Fall vom Erscheinen seiner Seite bis zur bestätigten Antwort oder dem Überspringen, aufsummiert und auf ganze Millisekunden gerundet; die Seite zwischen den beiden Teilen zählt nicht. Leer ohne aufgezeichneten Fall.",
                unit: "ms"
            },
            language: {
                en: "The language of the material shown: \"de\" (German) or \"en\" (English); a session in any other material language gets the English material and \"en\". Empty without a recorded case.",
                de: "Sprache des gezeigten Materials: \"de\" (Deutsch) oder \"en\" (Englisch); eine Sitzung in einer anderen Materialsprache bekommt das englische Material und \"en\". Leer ohne aufgezeichneten Fall."
            },
            materialVersion: {
                en: "The version of the material: \"1\" in both languages. Empty without a recorded case.",
                de: "Version des Materials: \"1\" in beiden Sprachen. Leer ohne aufgezeichneten Fall."
            },
            suspectCount: ALWAYS_ZERO_SUSPECTS,
            timeoutRate: ALWAYS_ZERO_TIMEOUTS,
            timeoutWarning: ALWAYS_FALSE_TIMEOUTS,
            suspectWarning: SUSPECT_NOT_CHECKED
        }
    },
    ease_of_retrieval: {
        version: "1.0",
        source: { file: "easeOfRetrievalLogic.ts", functions: ["computeEaseOfRetrievalSummary", "isRating", "isContinueReason", "pct", "retrievalDurationMs", "classifyContinue", "isFilledNote", "recallElapsedMs"], fingerprint: "582c018e" },
        columns: {
            retrievalGroup: {
                en: "The condition: \"three\" or \"eight\", the number of everyday situations in which the person clearly stood up for what they wanted that had to be recalled. Assigned by the server; drawn on the device only without a valid assignment. Empty without a recorded recall phase.",
                de: "Die Bedingung: \"three\" (drei) oder \"eight\" (acht), die Zahl der zu erinnernden Alltagssituationen, in denen die Person ihren eigenen Wunsch deutlich vertreten hat. Vom Server zugewiesen; nur ohne gültige Zuweisung auf dem Gerät gezogen. Leer ohne aufgezeichnete Erinnerungsphase."
            },
            requestedCount: {
                en: "The number of keyword fields asked for: 3 or 8, following retrievalGroup. Empty without a recorded recall phase.",
                de: "Die Zahl der verlangten Stichwortfelder: 3 oder 8, nach retrievalGroup. Leer ohne aufgezeichnete Erinnerungsphase.",
                unit: "count"
            },
            filledCount: {
                en: "Number of keyword fields filled when the recall phase was left: a field counts with 3 to 120 characters after trimming spaces; its content is never judged. 0 to requestedCount. The keywords themselves are never stored. Empty without a recorded recall phase.",
                de: "Anzahl der ausgefüllten Stichwortfelder beim Verlassen der Erinnerungsphase: Ein Feld zählt mit 3 bis 120 Zeichen nach Entfernen der Leerzeichen am Rand; sein Inhalt wird nie bewertet. 0 bis requestedCount. Die Stichwörter selbst werden nie gespeichert. Leer ohne aufgezeichnete Erinnerungsphase.",
                unit: "count"
            },
            quotaReached: {
                en: "true when filledCount reached requestedCount, false when not. Empty without a recorded recall phase.",
                de: "true, wenn filledCount requestedCount erreicht hat, sonst false. Leer ohne aufgezeichnete Erinnerungsphase."
            },
            quotaReachedPct: {
                en: "100 when quotaReached is true, 0 when it is false; empty without a recorded recall phase.",
                de: "100, wenn quotaReached true ist, 0 bei false; leer ohne aufgezeichnete Erinnerungsphase.",
                unit: "percent"
            },
            retrievalMs: {
                en: "Recall time from \"Start the recall phase\" to leaving the phase, at most 120000 (the two-minute deadline), whole milliseconds. The clock keeps running while the page is hidden or the device sleeps. Empty without a recorded recall phase.",
                de: "Erinnerungszeit von \"Erinnerungsphase starten\" bis zum Verlassen der Phase, höchstens 120000 (die Frist von zwei Minuten), in ganzen Millisekunden. Die Uhr läuft weiter, während die Seite verborgen ist oder das Gerät schläft. Leer ohne aufgezeichnete Erinnerungsphase.",
                unit: "ms"
            },
            continueReason: {
                en: "Why the recall phase was left: \"allFilled\" (every requested field filled before the deadline, whichever button), \"nothingMore\" (the button \"I can't think of anything else right now\" before the deadline with a field not yet filled) or \"timeUp\" (left at or after the 120 s deadline, whichever button and however many fields were filled). Empty without a recorded recall phase.",
                de: "Warum die Erinnerungsphase verlassen wurde: \"allFilled\" (alle verlangten Felder vor der Frist ausgefüllt, gleich mit welcher Taste), \"nothingMore\" (die Taste \"Mir fällt gerade nichts Weiteres ein\" vor der Frist, mit noch nicht ausgefülltem Feld) oder \"timeUp\" (bei oder nach der Frist von 120 s verlassen, gleich mit welcher Taste und wie viele Felder ausgefüllt waren). Leer ohne aufgezeichnete Erinnerungsphase."
            },
            allFilledPct: {
                en: "100 when continueReason is \"allFilled\", else 0; empty without a recorded recall phase.",
                de: "100, wenn continueReason \"allFilled\" ist, sonst 0; leer ohne aufgezeichnete Erinnerungsphase.",
                unit: "percent"
            },
            continuedEarlyPct: {
                en: "100 when continueReason is \"nothingMore\", else 0; empty without a recorded recall phase.",
                de: "100, wenn continueReason \"nothingMore\" ist, sonst 0; leer ohne aufgezeichnete Erinnerungsphase.",
                unit: "percent"
            },
            timeUpPct: {
                en: "100 when continueReason is \"timeUp\", else 0; empty without a recorded recall phase.",
                de: "100, wenn continueReason \"timeUp\" ist, sonst 0; leer ohne aufgezeichnete Erinnerungsphase.",
                unit: "percent"
            },
            retrievalInterrupted: {
                en: "true when the page was hidden or the window lost the focus at least once during the recall phase before the deadline, else false. Marked only; nobody is excluded for it. Empty without a recorded recall phase.",
                de: "true, wenn die Seite während der Erinnerungsphase vor der Frist mindestens einmal verborgen war oder das Fenster den Fokus verlor, sonst false. Nur markiert; niemand wird deshalb ausgeschlossen. Leer ohne aufgezeichnete Erinnerungsphase."
            },
            interruptedPct: {
                en: "100 when retrievalInterrupted is true, 0 when it is false; empty without a recorded recall phase.",
                de: "100, wenn retrievalInterrupted true ist, 0 bei false; leer ohne aufgezeichnete Erinnerungsphase.",
                unit: "percent"
            },
            interruptionCount: {
                en: "How often the page was hidden or the window lost the focus during the recall phase before the deadline, one count per absence. Empty without a recorded recall phase.",
                de: "Wie oft die Seite während der Erinnerungsphase vor der Frist verborgen war oder das Fenster den Fokus verlor, eine Zählung je Abwesenheit. Leer ohne aufgezeichnete Erinnerungsphase.",
                unit: "count"
            },
            selfRating: {
                en: "The self-rating on the statement \"I clearly stand up for what I want\": a whole number from 1 (does not apply at all) over 4 (partly) to 7 (applies completely). Empty when the question was skipped or not reached; never 0.",
                de: "Die Selbsteinschätzung zur Aussage \"Ich vertrete meine eigenen Wünsche deutlich\": eine ganze Zahl von 1 (trifft überhaupt nicht zu) über 4 (teils/teils) bis 7 (trifft völlig zu). Leer, wenn die Frage ausgelassen oder nicht erreicht wurde; nie 0."
            },
            selfSkipped: {
                en: "true when the self-rating was skipped with \"Skip question\", else false (also false when it was not reached).",
                de: "true, wenn die Selbsteinschätzung mit \"Frage auslassen\" übersprungen wurde, sonst false (auch false, wenn sie nicht erreicht wurde)."
            },
            easeRating: {
                en: "The ease of recall, asked on its own page after the self-rating: how easy or difficult it was to recall the requested number of situations, a whole number from 1 (very difficult) to 7 (very easy). Empty when skipped or not reached.",
                de: "Die Leichtigkeit des Erinnerns, auf eigener Seite nach der Selbsteinschätzung gefragt: wie leicht oder schwer es war, die geforderte Anzahl an Situationen zu erinnern, eine ganze Zahl von 1 (sehr schwer) bis 7 (sehr leicht). Leer, wenn ausgelassen oder nicht erreicht."
            },
            easeSkipped: {
                en: "true when the ease question was skipped with \"Skip question\", else false.",
                de: "true, wenn die Frage zur Leichtigkeit mit \"Frage auslassen\" übersprungen wurde, sonst false."
            },
            language: {
                en: "The language of the material shown: \"de\" (German) or \"en\" (English); a session in any other material language gets the English material and \"en\". Empty without a recorded recall phase.",
                de: "Sprache des gezeigten Materials: \"de\" (Deutsch) oder \"en\" (Englisch); eine Sitzung in einer anderen Materialsprache bekommt das englische Material und \"en\". Leer ohne aufgezeichnete Erinnerungsphase."
            },
            materialVersion: {
                en: "The version of the material: \"eor-de-1\" or \"eor-en-1\". Empty without a recorded recall phase.",
                de: "Version des Materials: \"eor-de-1\" oder \"eor-en-1\". Leer ohne aufgezeichnete Erinnerungsphase."
            },
            repeat: {
                en: "true when the device had already pressed \"Start the recall phase\" in the same session run (a reload, the back button, a second attempt); such a run is exported as an extra row and stays out of the class results. Else false.",
                de: "true, wenn auf dem Gerät im selben Sitzungsdurchlauf schon \"Erinnerungsphase starten\" gedrückt worden war (Neuladen, Zurück-Taste, zweiter Versuch); ein solcher Durchlauf wird als zusätzliche Zeile exportiert und zählt nicht in den Klassenergebnissen. Sonst false."
            },
            qualityExclude: {
                en: "The same as repeat: true for a repeated run, else false. Few keywords, the time running out or an interruption never set it.",
                de: "Dasselbe wie repeat: true bei einem wiederholten Durchlauf, sonst false. Wenige Stichwörter, das Ablaufen der Zeit oder eine Unterbrechung setzen es nie."
            },
            suspectCount: ALWAYS_ZERO_SUSPECTS,
            timeoutRate: {
                en: "Always 0: the ratings have no time limit; the end of the recall time is in continueReason and timeUpPct.",
                de: "Immer 0: Die Einschätzungen haben kein Zeitlimit; das Ende der Erinnerungszeit steht in continueReason und timeUpPct.",
                unit: "percent"
            },
            timeoutWarning: {
                en: "Always false; the end of the recall time is in continueReason and timeUpPct.",
                de: "Immer false; das Ende der Erinnerungszeit steht in continueReason und timeUpPct."
            },
            suspectWarning: SUSPECT_NOT_CHECKED
        }
    },
    false_consensus: {
        version: "1.0",
        source: { file: "falseConsensusLogic.ts", functions: ["computeFalseConsensusSummary", "isEstimate", "itemRecordOf", "endRecordOf", "isValidPair"], fingerprint: "5f292754" },
        columns: {
            itemOrder: {
                en: "The order of the four questions, as their codes joined without a separator: \"P1P2P3P4\", \"P2P3P4P1\", \"P3P4P1P2\" or \"P4P1P2P3\" (P1: holiday by the sea or in the mountains, P2: read a book or watch a film, P3: start a task in the morning or in the evening, P4: do something on your own or with others; option A is always the first named). Assigned by the server; drawn on the device only without a valid assignment. Empty only when neither the closing record nor all four questions are there.",
                de: "Reihenfolge der vier Fragen, als ihre Kürzel ohne Trennzeichen: \"P1P2P3P4\", \"P2P3P4P1\", \"P3P4P1P2\" oder \"P4P1P2P3\" (P1: Urlaub am Meer oder in den Bergen, P2: ein Buch lesen oder einen Film ansehen, P3: eine Aufgabe am Vormittag oder am Abend beginnen, P4: etwas allein oder mit anderen unternehmen; Option A ist immer die zuerst genannte). Vom Server zugewiesen; nur ohne gültige Zuweisung auf dem Gerät gezogen. Leer nur, wenn weder der abschließende Datensatz noch alle vier Fragen vorliegen."
            },
            sideP1: {
                en: "Which option of question P1 (sea or mountains) stood first: \"AB\" (option A first) or \"BA\" (option B first); first is on the left on a wide screen and on top on a phone. Assigned by the server; drawn on the device only without a valid assignment. Empty only when both the closing record and the question are missing.",
                de: "Welche Option der Frage P1 (Meer oder Berge) zuerst stand: \"AB\" (Option A zuerst) oder \"BA\" (Option B zuerst); zuerst heißt auf breitem Bildschirm links, auf dem Handy oben. Vom Server zugewiesen; nur ohne gültige Zuweisung auf dem Gerät gezogen. Leer nur, wenn sowohl der abschließende Datensatz als auch die Frage fehlen."
            },
            choiceP1: {
                en: "The own choice in question P1, by its fixed letter wherever it stood: \"A\" (holiday by the sea) or \"B\" (in the mountains), or \"skipped\" when the question was skipped on the choice page. Empty when the question was not reached.",
                de: "Die eigene Wahl in Frage P1, nach ihrem festen Buchstaben, gleich wo sie stand: \"A\" (Urlaub am Meer) oder \"B\" (in den Bergen), oder \"skipped\", wenn die Frage auf der Wahlseite ausgelassen wurde. Leer, wenn die Frage nicht erreicht wurde."
            },
            estimateP1: {
                en: "The estimate in question P1: the percentage of the people doing the task in the course today, oneself included, who will choose option A; a whole number from 0 to 100 as typed (0 and 100 are kept). Empty when the choice or the estimate was skipped or the question was not reached; never a 0 in place of a missing value.",
                de: "Die Schätzung in Frage P1: wie viel Prozent der Personen, die die Aufgabe heute im Kurs bearbeiten, die eigene Person mitgezählt, Option A wählen werden; eine ganze Zahl von 0 bis 100, wie eingegeben (0 und 100 bleiben erhalten). Leer, wenn die Wahl oder die Schätzung ausgelassen oder die Frage nicht erreicht wurde; nie eine 0 anstelle eines fehlenden Werts.",
                unit: "percent"
            },
            validP1: {
                en: "true when question P1 has a complete pair, a choice (A or B) and an estimate, else false. Only complete pairs enter the class comparison.",
                de: "true, wenn Frage P1 ein vollständiges Paar hat, eine Wahl (A oder B) und eine Schätzung, sonst false. Nur vollständige Paare gehen in den Klassenvergleich ein."
            },
            positionP1: {
                en: "The place of question P1 in the order, 1 to 4. Empty when the question was not reached.",
                de: "Platz der Frage P1 in der Reihenfolge, 1 bis 4. Leer, wenn die Frage nicht erreicht wurde."
            },
            choiceMsP1: {
                en: "Time on the choice page of question P1, from its appearance to \"Continue to the estimate\" or \"Skip question\", whole milliseconds; after a reload the page's clock starts again. Descriptive only. Empty when the question was not reached.",
                de: "Zeit auf der Wahlseite der Frage P1, von ihrem Erscheinen bis \"Weiter zur Schätzung\" oder \"Frage auslassen\", in ganzen Millisekunden; nach einem Neuladen beginnt die Uhr der Seite neu. Nur beschreibend. Leer, wenn die Frage nicht erreicht wurde.",
                unit: "ms"
            },
            estimateMsP1: {
                en: "Time on the estimate page of question P1, from its appearance to \"Save estimate\" or \"Skip question\", whole milliseconds. Empty when the choice was skipped (no estimate page) or the question was not reached.",
                de: "Zeit auf der Schätzseite der Frage P1, von ihrem Erscheinen bis \"Schätzung speichern\" oder \"Frage auslassen\", in ganzen Millisekunden. Leer, wenn die Wahl ausgelassen wurde (keine Schätzseite) oder die Frage nicht erreicht wurde.",
                unit: "ms"
            },
            sideP2: { en: "The same as sideP1 for question P2 (book or film).", de: "Dasselbe wie sideP1 für Frage P2 (Buch oder Film)." },
            choiceP2: { en: "The same as choiceP1 for question P2: \"A\" (read a book), \"B\" (watch a film) or \"skipped\".", de: "Dasselbe wie choiceP1 für Frage P2: \"A\" (ein Buch lesen), \"B\" (einen Film ansehen) oder \"skipped\"." },
            estimateP2: { en: "The same as estimateP1 for question P2.", de: "Dasselbe wie estimateP1 für Frage P2.", unit: "percent" },
            validP2: { en: "The same as validP1 for question P2.", de: "Dasselbe wie validP1 für Frage P2." },
            positionP2: { en: "The same as positionP1 for question P2.", de: "Dasselbe wie positionP1 für Frage P2." },
            choiceMsP2: { en: "The same as choiceMsP1 for question P2.", de: "Dasselbe wie choiceMsP1 für Frage P2.", unit: "ms" },
            estimateMsP2: { en: "The same as estimateMsP1 for question P2.", de: "Dasselbe wie estimateMsP1 für Frage P2.", unit: "ms" },
            sideP3: { en: "The same as sideP1 for question P3 (morning or evening).", de: "Dasselbe wie sideP1 für Frage P3 (Vormittag oder Abend)." },
            choiceP3: { en: "The same as choiceP1 for question P3: \"A\" (in the morning), \"B\" (in the evening) or \"skipped\".", de: "Dasselbe wie choiceP1 für Frage P3: \"A\" (am Vormittag), \"B\" (am Abend) oder \"skipped\"." },
            estimateP3: { en: "The same as estimateP1 for question P3.", de: "Dasselbe wie estimateP1 für Frage P3.", unit: "percent" },
            validP3: { en: "The same as validP1 for question P3.", de: "Dasselbe wie validP1 für Frage P3." },
            positionP3: { en: "The same as positionP1 for question P3.", de: "Dasselbe wie positionP1 für Frage P3." },
            choiceMsP3: { en: "The same as choiceMsP1 for question P3.", de: "Dasselbe wie choiceMsP1 für Frage P3.", unit: "ms" },
            estimateMsP3: { en: "The same as estimateMsP1 for question P3.", de: "Dasselbe wie estimateMsP1 für Frage P3.", unit: "ms" },
            sideP4: { en: "The same as sideP1 for question P4 (on your own or with others).", de: "Dasselbe wie sideP1 für Frage P4 (allein oder mit anderen)." },
            choiceP4: { en: "The same as choiceP1 for question P4: \"A\" (do something on your own), \"B\" (with others) or \"skipped\".", de: "Dasselbe wie choiceP1 für Frage P4: \"A\" (etwas allein unternehmen), \"B\" (etwas mit anderen unternehmen) oder \"skipped\"." },
            estimateP4: { en: "The same as estimateP1 for question P4.", de: "Dasselbe wie estimateP1 für Frage P4.", unit: "percent" },
            validP4: { en: "The same as validP1 for question P4.", de: "Dasselbe wie validP1 für Frage P4." },
            positionP4: { en: "The same as positionP1 for question P4.", de: "Dasselbe wie positionP1 für Frage P4." },
            choiceMsP4: { en: "The same as choiceMsP1 for question P4.", de: "Dasselbe wie choiceMsP1 für Frage P4.", unit: "ms" },
            estimateMsP4: { en: "The same as estimateMsP1 for question P4.", de: "Dasselbe wie estimateMsP1 für Frage P4.", unit: "ms" },
            openedCount: {
                en: "Number of questions recorded (answered or skipped), 0 to 4. The answers are sent only after the fourth question, so a submitted run has 4.",
                de: "Anzahl der aufgezeichneten Fragen (beantwortet oder ausgelassen), 0 bis 4. Die Antworten werden erst nach der vierten Frage gesendet; ein abgeschickter Durchlauf hat daher 4.",
                unit: "count"
            },
            validCount: {
                en: "Number of questions with a complete pair (validP1 to validP4 true), 0 to 4.",
                de: "Anzahl der Fragen mit vollständigem Paar (validP1 bis validP4 true), 0 bis 4.",
                unit: "count"
            },
            missingCount: {
                en: "openedCount minus validCount: recorded questions without a complete pair.",
                de: "openedCount minus validCount: aufgezeichnete Fragen ohne vollständiges Paar.",
                unit: "count"
            },
            hiddenEvents: {
                en: "How often the page was hidden (another tab or app, a locked screen) while a question page was open, summed over the four questions. Descriptive only; nobody is excluded for it.",
                de: "Wie oft die Seite verborgen war (anderer Tab oder andere App, gesperrter Bildschirm), während eine Frageseite offen war, über die vier Fragen summiert. Nur beschreibend; niemand wird deshalb ausgeschlossen.",
                unit: "count"
            },
            resumed: {
                en: "true when resumeCount is above 0, else false.",
                de: "true, wenn resumeCount größer als 0 ist, sonst false."
            },
            resumeCount: {
                en: "How often the run continued from the answers kept in the browser tab after a reload or a return to the page; the committed answers stay and the run goes on at the next open question. 0 without such a continuation.",
                de: "Wie oft der Durchlauf nach einem Neuladen oder einer Rückkehr zur Seite mit den im Browser-Tab gespeicherten Antworten fortgesetzt wurde; die bestätigten Antworten bleiben, und es geht mit der nächsten offenen Frage weiter. 0 ohne solche Fortsetzung.",
                unit: "count"
            },
            repeat: {
                en: "true when the run started afresh on a device that had already committed an answer in the same session run (for example after a finished run or in another tab); a continuation in the same tab is not a repeat. Such a run is exported as an extra row and stays out of the class results. Else false.",
                de: "true, wenn der Durchlauf auf einem Gerät neu begann, das im selben Sitzungsdurchlauf schon eine Antwort bestätigt hatte (zum Beispiel nach einem beendeten Durchlauf oder in einem anderen Tab); eine Fortsetzung im selben Tab ist keine Wiederholung. Ein solcher Durchlauf wird als zusätzliche Zeile exportiert und zählt nicht in den Klassenergebnissen. Sonst false."
            },
            qualityExclude: {
                en: "The same as repeat: true for a repeated run, else false.",
                de: "Dasselbe wie repeat: true bei einem wiederholten Durchlauf, sonst false."
            },
            language: {
                en: "The language of the material shown: \"de\" (German) or \"en\" (English); a session in any other material language gets the English material and \"en\". Empty only without any record.",
                de: "Sprache des gezeigten Materials: \"de\" (Deutsch) oder \"en\" (Englisch); eine Sitzung in einer anderen Materialsprache bekommt das englische Material und \"en\". Leer nur ohne jeden Datensatz."
            },
            materialVersion: {
                en: "The version of the material: \"false-consensus-de-1\" or \"false-consensus-en-1\". Empty only without any record.",
                de: "Version des Materials: \"false-consensus-de-1\" oder \"false-consensus-en-1\". Leer nur ohne jeden Datensatz."
            },
            totalMs: {
                en: "The times on all choice and estimate pages added up (every choiceMs and estimateMs that has a value, before rounding), rounded to whole milliseconds. Empty when there is no such time.",
                de: "Die Zeiten auf allen Wahl- und Schätzseiten zusammengezählt (jedes choiceMs und estimateMs mit Wert, vor dem Runden), auf ganze Millisekunden gerundet. Leer, wenn es keine solche Zeit gibt.",
                unit: "ms"
            },
            suspectCount: ALWAYS_ZERO_SUSPECTS,
            timeoutRate: ALWAYS_ZERO_TIMEOUTS
        }
    }
}
