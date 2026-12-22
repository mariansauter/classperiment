// Column descriptions of the codebook, group 4 of round v0.26. Same rules as
// columnDescriptions.ts: every description is written from the code that
// computes the value, `source` names that code, and tests/codebook.test.ts
// keeps version and fingerprint in step.

import type { ColumnDescription, TaskColumnDescriptions } from "../descriptionHelpers"

// --- risky_lotteries ----------------------------------------------------------------

const RL_ZERO_NO_LIMIT: ColumnDescription = {
    en: "Always 0: the decisions have no time limit and the task does not count too fast responses here (see fastDecisions).",
    de: "Immer 0: Die Entscheidungen haben kein Zeitlimit, und die Aufgabe zählt hier keine zu schnellen Antworten (siehe fastDecisions)."
}
const RL_FALSE_NO_LIMIT: ColumnDescription = {
    en: "Always false: the decisions have no time limit and the task does not check for too fast responses here (see fastDecisions).",
    de: "Immer false: Die Entscheidungen haben kein Zeitlimit, und die Aufgabe prüft hier nicht auf zu schnelle Antworten (siehe fastDecisions)."
}

// self-paced tasks whose summary writes these fixed values
const RL_ZERO_NO_LIMIT_PLAIN: ColumnDescription = {
    en: "Always 0: the decisions have no time limit and the task does not count too fast responses.",
    de: "Immer 0: Die Entscheidungen haben kein Zeitlimit, und die Aufgabe zählt keine zu schnellen Antworten."
}
const RL_FALSE_NO_LIMIT_PLAIN: ColumnDescription = {
    en: "Always false: the decisions have no time limit and the task does not check for too fast responses.",
    de: "Immer false: Die Entscheidungen haben kein Zeitlimit, und die Aufgabe prüft nicht auf zu schnelle Antworten."
}

function rlProbabilityShare(domainEn: string, domainDe: string, items: string, cases: number): ColumnDescription {
    return {
        en: `Share of lottery choices among the saved choices of an offer in the two ${domainEn} decisions whose lottery pays in ${cases} of 100 cases (${items}), in percent: 0, 50 or 100. Empty when neither of the two has a saved choice of an offer.`,
        de: `Anteil der Lotterie-Wahlen unter den gespeicherten Wahlen eines Angebots in den zwei Entscheidungen bei ${domainDe}, deren Lotterie in ${cases} von 100 Fällen auszahlt (${items}), in Prozent: 0, 50 oder 100. Leer, wenn keine der beiden eine gespeicherte Wahl eines Angebots hat.`,
        unit: "percent"
    }
}

export const GROUP_4_DESCRIPTIONS: Readonly<Record<string, TaskColumnDescriptions>> = {
    risky_lotteries: {
        version: "1.0",
        source: { file: "riskyLotteriesLogic.ts", functions: ["computeRiskyLotteriesSummary", "rlTendencyOf", "probabilityShare", "codeOf", "median", "MAX_DECISION_MS", "rlParseOrder", "rlOrderFromSeed", "isNonNegative"], shared: [{ file: "taskMetadata.ts", functions: ["RL_STRUCTURE", "rlShareFromCounts", "rlGainShareFromCounts", "rlLossShareFromCounts", "rlDiffFromCounts", "rlQualifies"] }], fingerprint: "2e75c51b" },
        columns: {
            language: {
                en: "The language of the material of the run: \"de\" (German) or \"en\" (English, also the material for the app's other languages). Empty when the run sent no end record.",
                de: "Die Sprache des Materials des Durchlaufs: \"de\" (Deutsch) oder \"en\" (Englisch, auch das Material für die übrigen Sprachen der App). Leer, wenn der Durchlauf keinen Abschlussdatensatz gesendet hat."
            },
            materialVersion: {
                en: "The version of the material: \"risky-lotteries-de-1\" or \"risky-lotteries-en-1\". Amounts and cases are the same in both. Empty without an end record.",
                de: "Die Version des Materials: \"risky-lotteries-de-1\" oder \"risky-lotteries-en-1\". Beträge und Fälle sind in beiden gleich. Leer ohne Abschlussdatensatz."
            },
            seed: {
                en: "The random seed (a whole number from 1 to 2147483647) that fixed the order of the 14 decisions of this run; the same seed gives the same order. Empty without an end record.",
                de: "Der Zufallsstartwert (eine ganze Zahl von 1 bis 2147483647), der die Reihenfolge der 14 Entscheidungen dieses Durchlaufs festlegte; derselbe Wert ergibt dieselbe Reihenfolge. Leer ohne Abschlussdatensatz."
            },
            sureSide: {
                en: "The card that showed the sure amount on all 14 pages: \"left\" (the first card) or \"right\" (the second card), assigned by the server in random blocks of two. Empty without an end record.",
                de: "Die Karte, die auf allen 14 Seiten den sicheren Betrag zeigte: \"left\" (die erste Karte) oder \"right\" (die zweite Karte), vom Server in Zufallsblöcken zu zweit zugewiesen. Leer ohne Abschlussdatensatz."
            },
            order: {
                en: "The order in which the 14 decisions were shown, as their codes separated by commas without spaces, for example \"g3,l1,…\": g1 to g6 the six gain decisions, l1 to l6 the same six as losses, kg and kl the control decisions for gains and for losses. Empty without an end record.",
                de: "Die Reihenfolge, in der die 14 Entscheidungen gezeigt wurden, als ihre Kürzel, durch Kommas ohne Leerzeichen getrennt, zum Beispiel \"g3,l1,…\": g1 bis g6 die sechs Entscheidungen bei Gewinnen, l1 bis l6 dieselben sechs als Verluste, kg und kl die Kontrollentscheidungen bei Gewinnen und bei Verlusten. Leer ohne Abschlussdatensatz."
            },
            gainChoices: {
                en: "The six gain decisions g1 to g6, always in this order (not the order shown), one character each: \"R\" the lottery, \"S\" the sure amount, \"-\" skipped, \".\" not reached. The lotteries of g1 and g2 pay in 50, of g3 and g4 in 75, of g5 and g6 in 90 of 100 cases. Only the first saved answer of a decision counts. \"......\" when the probability question before the decisions was not passed.",
                de: "Die sechs Entscheidungen bei Gewinnen g1 bis g6, immer in dieser Reihenfolge (nicht der gezeigten), je ein Zeichen: \"R\" die Lotterie, \"S\" der sichere Betrag, \"-\" ausgelassen, \".\" nicht erreicht. Die Lotterien von g1 und g2 zahlen in 50, von g3 und g4 in 75, von g5 und g6 in 90 von 100 Fällen aus. Nur die erste gespeicherte Antwort einer Entscheidung zählt. \"......\", wenn die Frage zu Wahrscheinlichkeiten vor den Entscheidungen nicht gelöst wurde."
            },
            lossChoices: {
                en: "The same for the six loss decisions l1 to l6 (li mirrors the gain decision gi).",
                de: "Dasselbe für die sechs Entscheidungen bei Verlusten l1 bis l6 (li spiegelt die Gewinnentscheidung gi)."
            },
            checkGain: {
                en: "The answer in the gain control decision (the lottery, 120 € or 60 €, is never worse than 60 € for sure), with the same codes: \"R\" the lottery (the better offer), \"S\" the sure amount, \"-\" skipped, \".\" not reached.",
                de: "Die Antwort in der Kontrollentscheidung bei Gewinnen (die Lotterie, 120 € oder 60 €, ist nie schlechter als sicher 60 €), mit denselben Zeichen: \"R\" die Lotterie (das bessere Angebot), \"S\" der sichere Betrag, \"-\" ausgelassen, \".\" nicht erreicht."
            },
            checkLoss: {
                en: "The answer in the loss control decision (the sure loss of 60 € is never larger than the lottery's loss of 120 € or 60 €): \"S\" the sure amount (the better offer), \"R\" the lottery, \"-\" skipped, \".\" not reached.",
                de: "Die Antwort in der Kontrollentscheidung bei Verlusten (der sichere Verlust von 60 € ist nie größer als der Verlust der Lotterie, 120 € oder 60 €): \"S\" der sichere Betrag (das bessere Angebot), \"R\" die Lotterie, \"-\" ausgelassen, \".\" nicht erreicht."
            },
            decisionMs: {
                en: "The time of every decision page in the order shown (the order column), from the first painted frame of the offers to \"Save decision\", in whole milliseconds, separated by commas; skipped decisions have a time too, the entry of a page not reached stays empty, and a time is capped at 9999999. The cell is empty when the probability question was not passed.",
                de: "Die Zeit jeder Entscheidungsseite in der gezeigten Reihenfolge (Spalte order), vom ersten gezeichneten Bild der Angebote bis \"Entscheidung speichern\", in ganzen Millisekunden, durch Kommas getrennt; auch ausgelassene Entscheidungen haben eine Zeit, der Eintrag einer nicht erreichten Seite bleibt leer, und eine Zeit wird bei 9999999 gekappt. Die Zelle ist leer, wenn die Frage zu Wahrscheinlichkeiten nicht gelöst wurde."
            },
            gainValid: {
                en: "Number of the six gain decisions (control not counted) with a saved choice of an offer, the lottery or the sure amount; skipped and unreached decisions do not count.",
                de: "Anzahl der sechs Entscheidungen bei Gewinnen (ohne Kontrollentscheidung) mit einer gespeicherten Wahl eines Angebots, Lotterie oder sicherer Betrag; ausgelassene und nicht erreichte Entscheidungen zählen nicht.",
                unit: "count"
            },
            lossValid: { en: "The same for the six loss decisions.", de: "Dasselbe für die sechs Entscheidungen bei Verlusten.", unit: "count" },
            gainRisky: {
                en: "Number of the six gain decisions (control not counted) on which the lottery was chosen.",
                de: "Anzahl der sechs Entscheidungen bei Gewinnen (ohne Kontrollentscheidung), in denen die Lotterie gewählt wurde.",
                unit: "count"
            },
            lossRisky: { en: "The same for the six loss decisions.", de: "Dasselbe für die sechs Entscheidungen bei Verlusten.", unit: "count" },
            gainRiskyPct: {
                en: "gainRisky divided by gainValid, in percent with one decimal. Empty when gainValid is below 4.",
                de: "gainRisky geteilt durch gainValid, in Prozent mit einer Nachkommastelle. Leer, wenn gainValid unter 4 liegt.",
                unit: "percent"
            },
            lossRiskyPct: {
                en: "lossRisky divided by lossValid, in percent with one decimal. Empty when lossValid is below 4.",
                de: "lossRisky geteilt durch lossValid, in Prozent mit einer Nachkommastelle. Leer, wenn lossValid unter 4 liegt.",
                unit: "percent"
            },
            reflectionDiff: {
                en: "The share of lottery choices for losses minus that for gains, in percentage points with one decimal, computed from the unrounded shares (the counts) and rounded at the end. Positive: the lottery more often for losses than for gains. Empty when gainValid or lossValid is below 4.",
                de: "Anteil der Lotterie-Wahlen bei Verlusten minus Anteil bei Gewinnen, in Prozentpunkten mit einer Nachkommastelle, aus den ungerundeten Anteilen (den Anzahlen) berechnet und erst am Ende gerundet. Positiv: bei Verlusten öfter die Lotterie als bei Gewinnen. Leer, wenn gainValid oder lossValid unter 4 liegt.",
                unit: "points"
            },
            gainTendency: {
                en: "The tendency for gains: \"sure\" when the lottery was chosen on fewer than half of the gainValid decisions, \"even\" on exactly half, \"lottery\" on more than half. Empty when gainValid is below 4.",
                de: "Die Tendenz bei Gewinnen: \"sure\", wenn die Lotterie in weniger als der Hälfte der gainValid Entscheidungen gewählt wurde, \"even\" bei genau der Hälfte, \"lottery\" bei mehr als der Hälfte. Leer, wenn gainValid unter 4 liegt."
            },
            lossTendency: {
                en: "The same tendency for losses, from lossRisky and lossValid. Empty when lossValid is below 4.",
                de: "Dieselbe Tendenz bei Verlusten, aus lossRisky und lossValid. Leer, wenn lossValid unter 4 liegt."
            },
            fullReflection: {
                en: "100 when gainTendency is \"sure\" and lossTendency is \"lottery\" (the full reflection pattern), else 0. Empty when one of the two tendencies is empty.",
                de: "100, wenn gainTendency \"sure\" und lossTendency \"lottery\" ist (das vollständige Spiegelungsmuster), sonst 0. Leer, wenn eine der beiden Tendenzen leer ist.",
                unit: "percent"
            },
            gain50Pct: rlProbabilityShare("gain", "Gewinnen", "g1, g2", 50),
            gain75Pct: rlProbabilityShare("gain", "Gewinnen", "g3, g4", 75),
            gain90Pct: rlProbabilityShare("gain", "Gewinnen", "g5, g6", 90),
            loss50Pct: rlProbabilityShare("loss", "Verlusten", "l1, l2", 50),
            loss75Pct: rlProbabilityShare("loss", "Verlusten", "l3, l4", 75),
            loss90Pct: rlProbabilityShare("loss", "Verlusten", "l5, l6", 90),
            checksPassed: {
                en: "Number of control decisions answered with the better offer (checkGain \"R\", checkLoss \"S\"), 0 to 2. A skipped or unreached control counts neither here nor in checksFailed.",
                de: "Anzahl der Kontrollentscheidungen mit dem besseren Angebot (checkGain \"R\", checkLoss \"S\"), 0 bis 2. Eine ausgelassene oder nicht erreichte Kontrollentscheidung zählt weder hier noch in checksFailed.",
                unit: "count"
            },
            checksFailed: {
                en: "Number of control decisions answered with the other offer (checkGain \"S\", checkLoss \"R\"), 0 to 2.",
                de: "Anzahl der Kontrollentscheidungen mit dem anderen Angebot (checkGain \"S\", checkLoss \"R\"), 0 bis 2.",
                unit: "count"
            },
            comprehension: {
                en: "The outcome of the probability question before the decisions (one more attempt after a wrong answer): \"passed\" (answered correctly at the first or the second attempt), \"failed\" (wrong twice), \"skipped\" (skipped at the first or the second attempt). Only after \"passed\" do the decisions follow. Empty when the run holds no answer to the question.",
                de: "Das Ergebnis der Frage zu Wahrscheinlichkeiten vor den Entscheidungen (nach einer falschen Antwort ein zweiter Versuch): \"passed\" (im ersten oder zweiten Versuch richtig beantwortet), \"failed\" (zweimal falsch), \"skipped\" (im ersten oder zweiten Versuch ausgelassen). Nur nach \"passed\" folgen die Entscheidungen. Leer, wenn der Durchlauf keine Antwort auf die Frage enthält."
            },
            comprehensionAttempts: {
                en: "1 when the question was settled by the first answer (correct or skipped), 2 when a wrong first answer led to the second attempt. Empty without an answer to the question.",
                de: "1, wenn die Frage mit der ersten Antwort erledigt war (richtig oder ausgelassen), 2, wenn eine falsche erste Antwort zum zweiten Versuch führte. Leer ohne Antwort auf die Frage.",
                unit: "count"
            },
            skippedDecisions: {
                en: "Number of the 14 decisions, controls included, answered with \"Skip this decision\".",
                de: "Anzahl der 14 Entscheidungen, Kontrollentscheidungen eingeschlossen, die mit \"Diese Entscheidung auslassen\" beantwortet wurden.",
                unit: "count"
            },
            fastDecisions: {
                en: "Number of saved decisions (controls and skipped decisions included) with a time under 1500 ms; descriptive only, no decision is left out because of it.",
                de: "Anzahl der gespeicherten Entscheidungen (Kontrollentscheidungen und ausgelassene eingeschlossen) mit einer Zeit unter 1500 ms; nur beschreibend, deshalb wird keine Entscheidung weggelassen.",
                unit: "count"
            },
            complete: {
                en: "true when all 14 decisions were saved (a skip counts as saved) and the run was not ended with \"End task\", else false.",
                de: "true, wenn alle 14 Entscheidungen gespeichert wurden (ein Auslassen zählt als gespeichert) und der Durchlauf nicht mit \"Aufgabe beenden\" abgebrochen wurde, sonst false."
            },
            skipped: {
                en: "true when no decision was saved, for example after a probability question that was not passed, else false.",
                de: "true, wenn keine Entscheidung gespeichert wurde, etwa nach einer nicht gelösten Frage zu Wahrscheinlichkeiten, sonst false."
            },
            endedEarly: {
                en: "true when the run was ended with \"End task\" after at least one saved decision, else false.",
                de: "true, wenn der Durchlauf nach mindestens einer gespeicherten Entscheidung mit \"Aufgabe beenden\" abgebrochen wurde, sonst false."
            },
            aborted: {
                en: "true when \"End task\" was confirmed (possible only on the decision pages), else false.",
                de: "true, wenn \"Aufgabe beenden\" bestätigt wurde (nur auf den Entscheidungsseiten möglich), sonst false."
            },
            abortPhase: {
                en: "\"decisions\" when the run was ended with \"End task\"; empty otherwise.",
                de: "\"decisions\", wenn der Durchlauf mit \"Aufgabe beenden\" abgebrochen wurde; sonst leer."
            },
            evaluable: {
                en: "true when the probability question was passed, the run is not a repeat, it was not ended with \"End task\", at most one control decision went to the other offer, and gainValid and lossValid are both at least 4; else false.",
                de: "true, wenn die Frage zu Wahrscheinlichkeiten gelöst wurde, der Durchlauf keine Wiederholung ist, nicht mit \"Aufgabe beenden\" abgebrochen wurde, höchstens eine Kontrollentscheidung auf das andere Angebot fiel und gainValid und lossValid beide mindestens 4 sind; sonst false."
            },
            repeat: {
                en: "true when this device had already started the task in the same session run (it had reached the first decision page, or ended after a probability question that was not passed), else false. Always false on the try page (/try).",
                de: "true, wenn dieses Gerät die Aufgabe im selben Sitzungsdurchlauf schon begonnen hatte (die erste Entscheidungsseite erreicht oder nach einer nicht gelösten Frage zu Wahrscheinlichkeiten geendet), sonst false. Beim Ausprobieren (/try) immer false."
            },
            qualityExclude: {
                en: "true when the run is a repeat or both control decisions went to the other offer (checksFailed 2), else false.",
                de: "true, wenn der Durchlauf eine Wiederholung ist oder beide Kontrollentscheidungen auf das andere Angebot fielen (checksFailed 2), sonst false."
            },
            medianDecisionMs: {
                en: "Median of the times of all saved decisions (controls and skipped decisions included), in whole milliseconds. Empty without a saved decision.",
                de: "Median der Zeiten aller gespeicherten Entscheidungen (Kontrollentscheidungen und ausgelassene eingeschlossen), in ganzen Millisekunden. Leer ohne gespeicherte Entscheidung.",
                unit: "ms"
            },
            durationSec: {
                en: "Time from the first painted frame of the first decision page to the last saved decision (or to the confirmed \"End task\"), in whole seconds; the final question is not included. Empty when no decision page was shown.",
                de: "Zeit vom ersten gezeichneten Bild der ersten Entscheidungsseite bis zur letzten gespeicherten Entscheidung (oder bis zum bestätigten \"Aufgabe beenden\"), in ganzen Sekunden; die abschließende Frage zählt nicht mit. Leer, wenn keine Entscheidungsseite gezeigt wurde."
            },
            priorKnowledge: {
                en: "The answer to the final question after all 14 decisions, whether the person already knew before the task how people typically decide in choices of this kind: \"yes\", \"no\", \"unsure\" or \"skipped\". Empty when the question was not reached.",
                de: "Die Antwort auf die abschließende Frage nach allen 14 Entscheidungen, ob die Person schon vor der Aufgabe wusste, wie Menschen bei Wahlen dieser Art typischerweise entscheiden: \"yes\", \"no\", \"unsure\" oder \"skipped\". Leer, wenn die Frage nicht erreicht wurde."
            },
            suspectCount: RL_ZERO_NO_LIMIT,
            timeoutRate: RL_ZERO_NO_LIMIT,
            timeoutWarning: RL_FALSE_NO_LIMIT,
            suspectWarning: RL_FALSE_NO_LIMIT
        }
    },
    repeated_pair_choices: {
        version: "1.0",
        source: { file: "repeatedPairChoicesLogic.ts", functions: ["computeRepeatedPairChoicesSummary", "responseCode", "bySection", "rpcCountPairs", "formatRpcPairCounts", "rpcDirection", "rpcTriadResult", "isTrialRecord", "MAX_MS", "RPC_PAIRS", "rpcPairLotteries"], fingerprint: "51a22dd0" },
        columns: {
            language: {
                en: "The language of the material of the run: \"de\" (German) or \"en\" (English, also the material for the app's other languages). Empty when the run sent no end record.",
                de: "Die Sprache des Materials des Durchlaufs: \"de\" (Deutsch) oder \"en\" (Englisch, auch das Material für die übrigen Sprachen der App). Leer, wenn der Durchlauf keinen Abschlussdatensatz gesendet hat."
            },
            materialVersion: {
                en: "The version of the material: \"pair-lotteries-de-1\" or \"pair-lotteries-en-1\". Amounts and chances are the same in both. Empty without an end record.",
                de: "Die Version des Materials: \"pair-lotteries-de-1\" oder \"pair-lotteries-en-1\". Beträge und Chancen sind in beiden gleich. Leer ohne Abschlussdatensatz."
            },
            seed: {
                en: "The random seed (a whole number from 1 to 2147483647) that fixed the run's schedule: the order of the 40 decisions and which lottery stood on which side. Empty without an end record.",
                de: "Der Zufallsstartwert (eine ganze Zahl von 1 bis 2147483647), der den Ablauf des Durchlaufs festlegte: die Reihenfolge der 40 Entscheidungen und welche Lotterie auf welcher Seite stand. Leer ohne Abschlussdatensatz."
            },
            comprehension: {
                en: "The outcome of the question on chances before the decisions (one more attempt after a wrong answer): \"passed\" (answered correctly at the first or the second attempt), \"failed\" (wrong twice), \"skipped\" (skipped at the first or the second attempt). Only after \"passed\" do the decisions follow. Empty when the run holds no answer to the question.",
                de: "Das Ergebnis der Frage zu Gewinnchancen vor den Entscheidungen (nach einer falschen Antwort ein zweiter Versuch): \"passed\" (im ersten oder zweiten Versuch richtig beantwortet), \"failed\" (zweimal falsch), \"skipped\" (im ersten oder zweiten Versuch ausgelassen). Nur nach \"passed\" folgen die Entscheidungen. Leer, wenn der Durchlauf keine Antwort auf die Frage enthält."
            },
            comprehensionAttempts: {
                en: "1 when the question was settled by the first answer (correct or skipped), 2 when a wrong first answer led to the second attempt. Empty without an answer to the question.",
                de: "1, wenn die Frage mit der ersten Antwort erledigt war (richtig oder ausgelassen), 2, wenn eine falsche erste Antwort zum zweiten Versuch führte. Leer ohne Antwort auf die Frage.",
                unit: "count"
            },
            comprehensionFirst: {
                en: "The first answer to the question (the chance of winning when an offer pays in 20 of 100 cases): \"20\" (correct), \"50\", \"80\" or \"skipped\". Empty without an answer.",
                de: "Die erste Antwort auf die Frage (die Gewinnchance, wenn ein Angebot in 20 von 100 Fällen zahlt): \"20\" (richtig), \"50\", \"80\" oder \"skipped\". Leer ohne Antwort."
            },
            comprehensionSecond: {
                en: "The answer at the second attempt, with the same values. Empty when there was no second attempt.",
                de: "Die Antwort im zweiten Versuch, mit denselben Werten. Leer, wenn es keinen zweiten Versuch gab."
            },
            comprehensionMs: {
                en: "Time from the question's first appearance to the last answer to it, in whole milliseconds. Empty without an answer.",
                de: "Zeit vom ersten Erscheinen der Frage bis zur letzten Antwort darauf, in ganzen Millisekunden. Leer ohne Antwort.",
                unit: "ms"
            },
            trialsAnswered: {
                en: "Number of saved decisions of the 40 (a lottery, \"Both equally attractive\" or \"Skip this decision\"); only the first saved answer of a decision counts. 0 when the question on chances was not passed.",
                de: "Anzahl der gespeicherten Entscheidungen von 40 (eine Lotterie, \"Beide gleich attraktiv\" oder \"Diese Entscheidung auslassen\"); nur die erste gespeicherte Antwort einer Entscheidung zählt. 0, wenn die Frage zu Gewinnchancen nicht gelöst wurde.",
                unit: "count"
            },
            complete: {
                en: "true when the question on chances was passed and all 40 decisions were saved, else false.",
                de: "true, wenn die Frage zu Gewinnchancen gelöst wurde und alle 40 Entscheidungen gespeichert wurden, sonst false."
            },
            strictCount: {
                en: "Number of saved decisions on which one of the two lotteries was chosen.",
                de: "Anzahl der gespeicherten Entscheidungen, in denen eine der beiden Lotterien gewählt wurde.",
                unit: "count"
            },
            equalCount: {
                en: "Number of saved decisions answered with \"Both equally attractive\".",
                de: "Anzahl der gespeicherten Entscheidungen mit \"Beide gleich attraktiv\".",
                unit: "count"
            },
            skipCount: {
                en: "Number of saved decisions answered with \"Skip this decision\" (trialsAnswered minus strictCount minus equalCount).",
                de: "Anzahl der gespeicherten Entscheidungen mit \"Diese Entscheidung auslassen\" (trialsAnswered minus strictCount minus equalCount).",
                unit: "count"
            },
            higherAmountCount: {
                en: "Number of saved decisions on which the lottery with the lower number of the pair was chosen: the higher amount with the lower chance (L1 pays 5.00 € in 7 of 24 cases, L2 4.75 € in 8, L3 4.50 € in 9, L4 4.25 € in 10, L5 4.00 € in 11, otherwise 0 €).",
                de: "Anzahl der gespeicherten Entscheidungen, in denen die Lotterie mit der niedrigeren Nummer des Paares gewählt wurde: der höhere Betrag mit der geringeren Chance (L1 zahlt 5,00 € in 7 von 24 Fällen, L2 4,75 € in 8, L3 4,50 € in 9, L4 4,25 € in 10, L5 4,00 € in 11, sonst 0 €).",
                unit: "count"
            },
            trialOrder: {
                en: "The saved decisions in the order shown, as the numbers of the left and the right lottery (\"21\": L2 left, L1 right), separated by \".\" within a section and by \"|\" between the four sections of ten. Empty without a saved decision.",
                de: "Die gespeicherten Entscheidungen in der gezeigten Reihenfolge, als Nummern der linken und der rechten Lotterie (\"21\": L2 links, L1 rechts), innerhalb eines Abschnitts durch \".\" und zwischen den vier Abschnitten zu zehn durch \"|\" getrennt. Leer ohne gespeicherte Entscheidung."
            },
            trialResponses: {
                en: "The answers in the same order, one character per decision: the number of the lottery chosen (1 to 5), \"e\" both equally attractive, \"s\" skipped; no separator within a section, \"|\" between sections. Empty without a saved decision.",
                de: "Die Antworten in derselben Reihenfolge, ein Zeichen je Entscheidung: die Nummer der gewählten Lotterie (1 bis 5), \"e\" beide gleich attraktiv, \"s\" ausgelassen; innerhalb eines Abschnitts ohne Trennzeichen, zwischen den Abschnitten \"|\". Leer ohne gespeicherte Entscheidung."
            },
            trialMs: {
                en: "The decision times in the same order, from the page appearing to \"Save decision\", in whole milliseconds (capped at 999999), separated by \",\" within a section and by \"|\" between sections. Empty without a saved decision.",
                de: "Die Entscheidungszeiten in derselben Reihenfolge, vom Erscheinen der Seite bis \"Entscheidung speichern\", in ganzen Millisekunden (bei 999999 gekappt), innerhalb eines Abschnitts durch \",\" und zwischen den Abschnitten durch \"|\" getrennt. Leer ohne gespeicherte Entscheidung."
            },
            pairCounts: {
                en: "Per pair of lotteries, in the order 12, 23, 34, 45, 13, 24, 35, 14, 25, 15, four counts joined by \".\": answers for the lower-numbered lottery, for the higher-numbered one, \"Both equally attractive\", skipped; the pairs are separated by \"|\" (for example \"3.1.0.0|…\"). Empty without a saved decision.",
                de: "Je Lotteriepaar, in der Reihenfolge 12, 23, 34, 45, 13, 24, 35, 14, 25, 15, vier Anzahlen, durch \".\" verbunden: Antworten für die Lotterie mit der niedrigeren Nummer, für die mit der höheren, \"Beide gleich attraktiv\", ausgelassen; die Paare sind durch \"|\" getrennt (zum Beispiel \"3.1.0.0|…\"). Leer ohne gespeicherte Entscheidung."
            },
            pairDirections: {
                en: "Complete runs only: per pair, in the same order as pairCounts, one character: the number of the lottery chosen on at least 3 of the pair's 4 decisions, else \"u\" (undetermined; equal and skipped answers do not count for a lottery). Empty when the run is not complete.",
                de: "Nur vollständige Durchläufe: je Paar, in derselben Reihenfolge wie pairCounts, ein Zeichen: die Nummer der Lotterie, die in mindestens 3 der 4 Entscheidungen des Paares gewählt wurde, sonst \"u\" (unbestimmt; gleich attraktive und ausgelassene Antworten zählen für keine Lotterie). Leer, wenn der Durchlauf nicht vollständig ist."
            },
            directionsDetermined: {
                en: "Number of pairs with a determined direction (not \"u\" in pairDirections), 0 to 10. Empty when the run is not complete.",
                de: "Anzahl der Paare mit bestimmter Richtung (nicht \"u\" in pairDirections), 0 bis 10. Leer, wenn der Durchlauf nicht vollständig ist.",
                unit: "count"
            },
            triadResults: {
                en: "Complete runs only: per triad of lotteries, in the order 123, 124, 125, 134, 135, 145, 234, 235, 245, 345, one character: \"c\" a directed cycle (all three pair directions determined and each of the three lotteries preferred exactly once, as in A over B, B over C, C over A), \"t\" all three directions determined without a cycle, \"u\" not decidable (at least one direction undetermined). Empty when the run is not complete.",
                de: "Nur vollständige Durchläufe: je Dreiergruppe von Lotterien, in der Reihenfolge 123, 124, 125, 134, 135, 145, 234, 235, 245, 345, ein Zeichen: \"c\" ein gerichteter Zyklus (alle drei Paarrichtungen bestimmt und jede der drei Lotterien genau einmal bevorzugt, wie A vor B, B vor C, C vor A), \"t\" alle drei Richtungen bestimmt ohne Zyklus, \"u\" nicht entscheidbar (mindestens eine Richtung unbestimmt). Leer, wenn der Durchlauf nicht vollständig ist."
            },
            checkedTriads: {
                en: "Number of decidable triads (\"c\" or \"t\" in triadResults), 0 to 10. Empty when the run is not complete.",
                de: "Anzahl der entscheidbaren Dreiergruppen (\"c\" oder \"t\" in triadResults), 0 bis 10. Leer, wenn der Durchlauf nicht vollständig ist.",
                unit: "count"
            },
            cycleCount: {
                en: "Number of triads with a directed cycle (\"c\" in triadResults). Empty when the run is not complete.",
                de: "Anzahl der Dreiergruppen mit gerichtetem Zyklus (\"c\" in triadResults). Leer, wenn der Durchlauf nicht vollständig ist.",
                unit: "count"
            },
            hasDecidable: {
                en: "true when checkedTriads is at least 1, false when it is 0. Empty when the run is not complete.",
                de: "true, wenn checkedTriads mindestens 1 ist, false bei 0. Leer, wenn der Durchlauf nicht vollständig ist."
            },
            hasCycle: {
                en: "true when cycleCount is at least 1, false when it is 0. Empty when the run is not complete.",
                de: "true, wenn cycleCount mindestens 1 ist, false bei 0. Leer, wenn der Durchlauf nicht vollständig ist."
            },
            cyclePct: {
                en: "100 when the complete run has at least one decidable triad and at least one directed cycle, 0 when it has a decidable triad but no cycle. Empty when the run is not complete or has no decidable triad.",
                de: "100, wenn der vollständige Durchlauf mindestens eine entscheidbare Dreiergruppe und mindestens einen gerichteten Zyklus hat, 0 bei einer entscheidbaren Dreiergruppe ohne Zyklus. Leer, wenn der Durchlauf nicht vollständig ist oder keine entscheidbare Dreiergruppe hat.",
                unit: "percent"
            },
            medianDecisionMs: {
                en: "Median of the decision times of all saved decisions (equal and skipped answers included), in whole milliseconds. Empty without a saved decision.",
                de: "Median der Entscheidungszeiten aller gespeicherten Entscheidungen (gleich attraktive und ausgelassene eingeschlossen), in ganzen Millisekunden. Leer ohne gespeicherte Entscheidung.",
                unit: "ms"
            },
            durationSec: {
                en: "Time from the appearance of the first decision page to the last saved decision, in whole seconds; the pause screens between the sections are included (see pauseSec). Empty when no decision was saved.",
                de: "Zeit vom Erscheinen der ersten Entscheidungsseite bis zur letzten gespeicherten Entscheidung, in ganzen Sekunden; die Pausenbildschirme zwischen den Abschnitten zählen mit (siehe pauseSec). Leer, wenn keine Entscheidung gespeichert wurde."
            },
            pauseSec: {
                en: "Total time on the voluntary pause screens between the sections, in whole seconds; 0 when the decisions did not start. Empty without an end record.",
                de: "Gesamte Zeit auf den freiwilligen Pausenbildschirmen zwischen den Abschnitten, in ganzen Sekunden; 0, wenn die Entscheidungen nicht begannen. Leer ohne Abschlussdatensatz."
            },
            repeat: {
                en: "true when this device had already started the task in the same session run (it had reached the first decision page, or ended after a question on chances that was not passed), else false. Always false on the try page (/try).",
                de: "true, wenn dieses Gerät die Aufgabe im selben Sitzungsdurchlauf schon begonnen hatte (die erste Entscheidungsseite erreicht oder nach einer nicht gelösten Frage zu Gewinnchancen geendet), sonst false. Beim Ausprobieren (/try) immer false."
            },
            qualityExclude: {
                en: "true when the run is a repeat (the same as repeat), else false.",
                de: "true, wenn der Durchlauf eine Wiederholung ist (gleich repeat), sonst false."
            },
            resultReason: {
                en: "Why the run does or does not count for the headline, the first reason that applies: \"repeat\" (a repeat), \"comprehension\" (the question on chances not passed), \"incomplete\" (fewer than 40 saved decisions), \"valid\" (complete with at least one decidable triad), \"noDecidable\" (complete without a decidable triad).",
                de: "Warum der Durchlauf für den Hauptwert zählt oder nicht, der erste zutreffende Grund: \"repeat\" (eine Wiederholung), \"comprehension\" (Frage zu Gewinnchancen nicht gelöst), \"incomplete\" (weniger als 40 gespeicherte Entscheidungen), \"valid\" (vollständig mit mindestens einer entscheidbaren Dreiergruppe), \"noDecidable\" (vollständig ohne entscheidbare Dreiergruppe)."
            },
            suspectCount: RL_ZERO_NO_LIMIT_PLAIN,
            timeoutRate: RL_ZERO_NO_LIMIT_PLAIN,
            timeoutWarning: RL_FALSE_NO_LIMIT_PLAIN,
            suspectWarning: RL_FALSE_NO_LIMIT_PLAIN
        }
    },
    mouselab_search: {
        version: "1.0",
        source: { file: "mouselabSearchLogic.ts", functions: ["computeMouselabSearchSummary", "mlsBoardMeasures", "mlsStepOf", "mlsSearchIndex", "mlsEncodeToken", "mlsDurationStep", "mlsRoomOrderText", "median", "round1", "SIZE_BOARDS", "mlsPlan", "MLS_SLOT_BOARDS"], fingerprint: "c96c8f0e" },
        columns: {
            language: {
                en: "The language of the material of the run: \"de\" (German) or \"en\" (English, also the material for the app's other languages). Empty when the run sent no end record.",
                de: "Die Sprache des Materials des Durchlaufs: \"de\" (Deutsch) oder \"en\" (Englisch, auch das Material für die übrigen Sprachen der App). Leer, wenn der Durchlauf keinen Abschlussdatensatz gesendet hat."
            },
            materialVersion: {
                en: "The version of the material: \"mouselab-de-1\" or \"mouselab-en-1\". The rooms and their numbers are the same in both. Empty without an end record.",
                de: "Die Version des Materials: \"mouselab-de-1\" oder \"mouselab-en-1\". Die Zimmer und ihre Zahlen sind in beiden gleich. Leer ohne Abschlussdatensatz."
            },
            seed: {
                en: "The random seed (a whole number from 1 to 2147483647) that fixed the order of the details and of the rooms on the boards (attributeOrder, roomOrder). Empty without an end record.",
                de: "Der Zufallsstartwert (eine ganze Zahl von 1 bis 2147483647), der die Reihenfolge der Angaben und der Zimmer auf den Brettern festlegte (attributeOrder, roomOrder). Leer ohne Abschlussdatensatz."
            },
            layout: {
                en: "How the boards were drawn, assigned by the server: \"rows\" (the rooms as rows, the details as columns) or \"cols\" (the rooms as columns). Empty without an end record.",
                de: "Wie die Bretter gezeichnet wurden, vom Server zugewiesen: \"rows\" (die Zimmer als Zeilen, die Angaben als Spalten) oder \"cols\" (die Zimmer als Spalten). Leer ohne Abschlussdatensatz."
            },
            order: {
                en: "The order of the boards in the four decisions, assigned by the server: \"SLLS\" (S1, L1, L2, S2) or \"LSSL\" (L1, S1, S2, L2); S1 and S2 have 2 rooms, L1 and L2 have 5. Empty without an end record.",
                de: "Die Reihenfolge der Bretter in den vier Entscheidungen, vom Server zugewiesen: \"SLLS\" (S1, L1, L2, S2) oder \"LSSL\" (L1, S1, S2, L2); S1 und S2 haben 2 Zimmer, L1 und L2 haben 5. Leer ohne Abschlussdatensatz."
            },
            attributeOrder: {
                en: "The four details in screen order, the same on all four boards, as four letters: R rent, T travel time, S size, L light (for example \"TRLS\"); with \"rows\" the columns from left to right, with \"cols\" the rows from top to bottom. Empty without an end record.",
                de: "Die vier Angaben in der Reihenfolge auf dem Bildschirm, auf allen vier Brettern gleich, als vier Buchstaben: R Miete, T Weg zur Uni, S Größe, L Licht (zum Beispiel \"TRLS\"); bei \"rows\" die Spalten von links nach rechts, bei \"cols\" die Zeilen von oben nach unten. Leer ohne Abschlussdatensatz."
            },
            roomOrder: {
                en: "Per board the numbers of its rooms in the order of the places A, B, … on the screen, as \"S1:21|S2:12|L1:31524|L2:45213\" (boards always in this order, separated by \"|\"). A room's number is fixed by the material; the letters belong to the places. Empty without a seed.",
                de: "Je Brett die Nummern seiner Zimmer in der Reihenfolge der Plätze A, B, … auf dem Bildschirm, als \"S1:21|S2:12|L1:31524|L2:45213\" (die Bretter immer in dieser Reihenfolge, durch \"|\" getrennt). Die Nummer eines Zimmers legt das Material fest; die Buchstaben gehören zu den Plätzen. Leer ohne Zufallsstartwert."
            },
            seqS1: {
                en: "The openings on board S1 in their order, three characters per opening: the room's number (1 to 5), the detail (R, T, S or L) and how long the field stayed open in steps of 100 ms, as one base-36 character (0 to 9, then a to z; \"z\" means 3.5 s or more). At most 120 openings are kept, then \"+\". Empty when the decision was not saved or no field was opened.",
                de: "Die Öffnungen auf Brett S1 in ihrer Reihenfolge, drei Zeichen je Öffnung: die Nummer des Zimmers (1 bis 5), die Angabe (R, T, S oder L) und wie lange das Feld offen war, in Schritten von 100 ms, als ein Zeichen zur Basis 36 (0 bis 9, dann a bis z; \"z\" heißt 3,5 s oder mehr). Höchstens 120 Öffnungen werden behalten, danach \"+\". Leer, wenn die Entscheidung nicht gespeichert oder kein Feld geöffnet wurde."
            },
            seqS2: { en: "The same for board S2.", de: "Dasselbe für Brett S2." },
            seqL1: { en: "The same for board L1.", de: "Dasselbe für Brett L1." },
            seqL2: { en: "The same for board L2.", de: "Dasselbe für Brett L2." },
            choices: {
                en: "The room chosen on each board, as its number, in the form \"S1:2|S2:1|L1:3|L2:5\" (boards always in this order); \"-\" for a board whose decision was not saved.",
                de: "Das gewählte Zimmer auf jedem Brett, als seine Nummer, in der Form \"S1:2|S2:1|L1:3|L2:5\" (die Bretter immer in dieser Reihenfolge); \"-\" für ein Brett, dessen Entscheidung nicht gespeichert wurde."
            },
            boardMs: {
                en: "The time of each decision from the board's first painted frame to \"Save choice\", in whole milliseconds, in the same form as choices (\"S1:8423|…\"); \"-\" for a decision not saved. Time while the page was hidden is included.",
                de: "Die Zeit jeder Entscheidung vom ersten gezeichneten Bild des Bretts bis \"Wahl speichern\", in ganzen Millisekunden, in derselben Form wie choices (\"S1:8423|…\"); \"-\" für eine nicht gespeicherte Entscheidung. Zeit, in der die Seite verborgen war, zählt mit."
            },
            searchTypes: {
                en: "The extent of the search on each board, in the same form as choices: \"e\" every field opened, \"r\" at least one field of every room but not every field, \"m\" at least one room without an opened field, \"n\" no field opened; \"-\" for a decision not saved.",
                de: "Der Umfang der Suche auf jedem Brett, in derselben Form wie choices: \"e\" jedes Feld geöffnet, \"r\" von jedem Zimmer mindestens ein Feld, aber nicht jedes Feld, \"m\" mindestens ein Zimmer ohne geöffnetes Feld, \"n\" kein Feld geöffnet; \"-\" für eine nicht gespeicherte Entscheidung."
            },
            depthSmall: {
                en: "Share of the 16 fields of the two boards with 2 rooms (S1 and S2) that were opened at least once, in percent with two decimals (exact: the shares are multiples of 6.25). Empty unless both decisions were saved.",
                de: "Anteil der 16 Felder der beiden Bretter mit 2 Zimmern (S1 und S2), die mindestens einmal geöffnet wurden, in Prozent mit zwei Nachkommastellen (exakt: die Anteile sind Vielfache von 6,25). Leer, wenn nicht beide Entscheidungen gespeichert wurden.",
                unit: "percent"
            },
            depthLarge: {
                en: "The same share for the 40 fields of the two boards with 5 rooms (L1 and L2), in percent with two decimals (multiples of 2.5). Empty unless both decisions were saved.",
                de: "Derselbe Anteil für die 40 Felder der beiden Bretter mit 5 Zimmern (L1 und L2), in Prozent mit zwei Nachkommastellen (Vielfache von 2,5). Leer, wenn nicht beide Entscheidungen gespeichert wurden.",
                unit: "percent"
            },
            depthDiff: {
                en: "depthLarge minus depthSmall, in percentage points with two decimals. Negative: a smaller share of the fields opened with 5 rooms than with 2. Empty unless the run is complete.",
                de: "depthLarge minus depthSmall, in Prozentpunkten mit zwei Nachkommastellen. Negativ: bei 5 Zimmern ein kleinerer Anteil der Felder geöffnet als bei 2. Leer, wenn der Durchlauf nicht vollständig ist.",
                unit: "points"
            },
            opensSmall: {
                en: "Mean number of openings per board with 2 rooms (every opening counts, also of a field opened before), one decimal. Empty unless both decisions were saved.",
                de: "Mittlere Anzahl der Öffnungen je Brett mit 2 Zimmern (jede Öffnung zählt, auch die eines schon geöffneten Feldes), eine Nachkommastelle. Leer, wenn nicht beide Entscheidungen gespeichert wurden."
            },
            opensLarge: {
                en: "The same for the boards with 5 rooms.",
                de: "Dasselbe für die Bretter mit 5 Zimmern."
            },
            reopenShare: {
                en: "Share of all openings of the saved decisions that opened a field already opened before on the same board, in percent with one decimal. Empty without any opening.",
                de: "Anteil aller Öffnungen der gespeicherten Entscheidungen, die ein auf demselben Brett schon geöffnetes Feld erneut öffneten, in Prozent mit einer Nachkommastelle. Leer ohne jede Öffnung.",
                unit: "percent"
            },
            fullRoomsSmall: {
                en: "Share of the 4 rooms of the two boards with 2 rooms whose four details were all opened, in percent with one decimal. Empty unless both decisions were saved.",
                de: "Anteil der 4 Zimmer der beiden Bretter mit 2 Zimmern, deren vier Angaben alle geöffnet wurden, in Prozent mit einer Nachkommastelle. Leer, wenn nicht beide Entscheidungen gespeichert wurden.",
                unit: "percent"
            },
            fullRoomsLarge: {
                en: "The same share for the 10 rooms of the two boards with 5 rooms.",
                de: "Derselbe Anteil für die 10 Zimmer der beiden Bretter mit 5 Zimmern.",
                unit: "percent"
            },
            sdRoomsSmall: {
                en: "How unevenly the search spread over the rooms: per board with 2 rooms the standard deviation (population formula) of the rooms' shares of opened fields (each 0, 25, 50, 75 or 100), then the mean of the two boards, in percentage points with one decimal. 0: every room equally searched. Empty unless both decisions were saved.",
                de: "Wie ungleich sich die Suche auf die Zimmer verteilte: je Brett mit 2 Zimmern die Standardabweichung (Formel der Grundgesamtheit) der Anteile geöffneter Felder der Zimmer (je 0, 25, 50, 75 oder 100), dann der Mittelwert der beiden Bretter, in Prozentpunkten mit einer Nachkommastelle. 0: jedes Zimmer gleich stark durchsucht. Leer, wenn nicht beide Entscheidungen gespeichert wurden.",
                unit: "points"
            },
            sdRoomsLarge: {
                en: "The same for the boards with 5 rooms.",
                de: "Dasselbe für die Bretter mit 5 Zimmern.",
                unit: "points"
            },
            siSmall: {
                en: "Search index of the boards with 2 rooms: over consecutive openings of each board, a room step is the same room with another detail, a detail step the same detail in another room (steps that change both, or open the same field again, do not count); the steps of both boards are pooled, and the index is (room steps minus detail steps) divided by their sum, two decimals. 1: purely room by room, minus 1: purely detail by detail. Empty with fewer than 3 such steps or unless both decisions were saved.",
                de: "Suchindex der Bretter mit 2 Zimmern: über aufeinanderfolgende Öffnungen eines Bretts ist ein Zimmerschritt dasselbe Zimmer mit einer anderen Angabe, ein Angabenschritt dieselbe Angabe in einem anderen Zimmer (Schritte, die beides wechseln oder dasselbe Feld erneut öffnen, zählen nicht); die Schritte beider Bretter werden zusammengefasst, und der Index ist (Zimmerschritte minus Angabenschritte) geteilt durch ihre Summe, zwei Nachkommastellen. 1: rein zimmerweise, minus 1: rein angabenweise. Leer bei weniger als 3 solchen Schritten oder wenn nicht beide Entscheidungen gespeichert wurden."
            },
            siLarge: {
                en: "The same search index for the boards with 5 rooms.",
                de: "Derselbe Suchindex für die Bretter mit 5 Zimmern."
            },
            chanceSiSmall: {
                en: "The index siSmall would have on average if the same openings came in a random order: from the expected room and detail steps of a random order of each board's openings (summed over both boards), (expected room steps minus expected detail steps) divided by their sum, two decimals. Compare with siSmall. Empty when siSmall is empty or no step is expected.",
                de: "Der Index, den siSmall im Mittel hätte, wenn dieselben Öffnungen in zufälliger Reihenfolge kämen: aus den erwarteten Zimmer- und Angabenschritten einer zufälligen Reihenfolge der Öffnungen jedes Bretts (über beide Bretter summiert), (erwartete Zimmerschritte minus erwartete Angabenschritte) geteilt durch ihre Summe, zwei Nachkommastellen. Zum Vergleich mit siSmall. Leer, wenn siSmall leer ist oder kein Schritt erwartet wird."
            },
            chanceSiLarge: {
                en: "The same for siLarge.",
                de: "Dasselbe für siLarge."
            },
            msSmall: {
                en: "Mean decision time of the two boards with 2 rooms, from each board's first painted frame to \"Save choice\" (hidden time included), in whole milliseconds. Empty unless both decisions were saved.",
                de: "Mittlere Entscheidungszeit der beiden Bretter mit 2 Zimmern, vom ersten gezeichneten Bild des Bretts bis \"Wahl speichern\" (verborgene Zeit eingeschlossen), in ganzen Millisekunden. Leer, wenn nicht beide Entscheidungen gespeichert wurden.",
                unit: "ms"
            },
            msLarge: {
                en: "The same for the boards with 5 rooms.",
                de: "Dasselbe für die Bretter mit 5 Zimmern.",
                unit: "ms"
            },
            openMsMedian: {
                en: "Median time a field stayed open (from the press that opened it to the moment it closed: another field opened, the same field pressed again, \"Save choice\", the \"End task\" dialog or the page hidden), over all openings of the saved decisions, in whole milliseconds. Empty without an opening.",
                de: "Median der Zeit, die ein Feld offen blieb (vom Druck, der es öffnete, bis es sich schloss: ein anderes Feld geöffnet, dasselbe Feld erneut gedrückt, \"Wahl speichern\", der Dialog \"Aufgabe beenden\" oder die Seite verborgen), über alle Öffnungen der gespeicherten Entscheidungen, in ganzen Millisekunden. Leer ohne Öffnung.",
                unit: "ms"
            },
            boardsDone: {
                en: "Number of saved decisions, 0 to 4; the practice decision does not count.",
                de: "Anzahl der gespeicherten Entscheidungen, 0 bis 4; die Übungsentscheidung zählt nicht.",
                unit: "count"
            },
            complete: {
                en: "true when all four decisions were saved and the task was neither skipped nor ended with \"End task\", else false.",
                de: "true, wenn alle vier Entscheidungen gespeichert wurden und die Aufgabe weder übersprungen noch mit \"Aufgabe beenden\" abgebrochen wurde, sonst false."
            },
            skipped: {
                en: "true when \"Skip task\" was chosen on the start screen, else false.",
                de: "true, wenn auf dem Startbildschirm \"Aufgabe überspringen\" gewählt wurde, sonst false."
            },
            aborted: {
                en: "true when \"End task\" was confirmed (possible from the practice on), else false.",
                de: "true, wenn \"Aufgabe beenden\" bestätigt wurde (ab der Übung möglich), sonst false."
            },
            abortPhase: {
                en: "Where the run was ended with \"End task\": \"practice\", \"transition\" (the screen after the practice), or \"decision1\" to \"decision4\". Empty when the run was not ended that way.",
                de: "Wo der Durchlauf mit \"Aufgabe beenden\" abgebrochen wurde: \"practice\" (Übung), \"transition\" (der Bildschirm nach der Übung) oder \"decision1\" bis \"decision4\". Leer, wenn der Durchlauf nicht so endete."
            },
            noSearchBoards: {
                en: "Number of saved decisions in which no field was opened.",
                de: "Anzahl der gespeicherten Entscheidungen, in denen kein Feld geöffnet wurde.",
                unit: "count"
            },
            headlineValid: {
                en: "true when the run is complete, not a repeat, and a field was opened in every decision (noSearchBoards 0), else false.",
                de: "true, wenn der Durchlauf vollständig ist, keine Wiederholung ist und in jeder Entscheidung ein Feld geöffnet wurde (noSearchBoards 0), sonst false."
            },
            repeat: {
                en: "true when this device had already shown the first decision in the same session run, else false. Always false on the try page (/try).",
                de: "true, wenn dieses Gerät die erste Entscheidung im selben Sitzungsdurchlauf schon gezeigt hatte, sonst false. Beim Ausprobieren (/try) immer false."
            },
            deviceSeenBefore: {
                en: "true when this device had shown the rooms of this material before (the first decision on screen), in any session or on the try page, within the last year; descriptive only, else false.",
                de: "true, wenn dieses Gerät die Zimmer dieses Materials schon einmal gezeigt hatte (die erste Entscheidung auf dem Bildschirm), in irgendeiner Sitzung oder beim Ausprobieren, innerhalb des letzten Jahres; nur beschreibend, sonst false."
            },
            inputMethod: {
                en: "How the fields were opened: \"mouse\", \"touch\", \"pen\" or \"key\" (keyboard or assistive technology) when that method made at least 80% of the openings of the saved decisions, else \"mixed\". Empty without an opening.",
                de: "Wie die Felder geöffnet wurden: \"mouse\", \"touch\", \"pen\" oder \"key\" (Tastatur oder Hilfstechnik), wenn diese Methode mindestens 80 % der Öffnungen der gespeicherten Entscheidungen ausmachte, sonst \"mixed\". Leer ohne Öffnung."
            },
            hiddenMs: {
                en: "Total time the page was hidden (another tab or app) during the saved decisions, in whole milliseconds; the practice is not counted. Empty without a saved decision.",
                de: "Gesamte Zeit, in der die Seite während der gespeicherten Entscheidungen verborgen war (anderer Tab oder andere App), in ganzen Millisekunden; die Übung zählt nicht. Leer ohne gespeicherte Entscheidung.",
                unit: "ms"
            },
            practiceOpenings: {
                en: "Number of openings on the practice board (two cafés, two details); every opening counts. Empty when the practice decision was not saved.",
                de: "Anzahl der Öffnungen auf dem Übungsbrett (zwei Cafés, zwei Angaben); jede Öffnung zählt. Leer, wenn die Übungsentscheidung nicht gespeichert wurde.",
                unit: "count"
            },
            qualityExclude: {
                en: "true when the run is a repeat, was skipped, was ended with \"End task\" or is not complete; false only for a complete run that is not a repeat.",
                de: "true, wenn der Durchlauf eine Wiederholung ist, übersprungen, mit \"Aufgabe beenden\" abgebrochen wurde oder nicht vollständig ist; false nur für einen vollständigen Durchlauf, der keine Wiederholung ist."
            },
            suspectCount: {
                en: "Always 0: the decisions have no time limit and the task does not count too fast responses.",
                de: "Immer 0: Die Entscheidungen haben kein Zeitlimit, und die Aufgabe zählt keine zu schnellen Antworten."
            },
            timeoutRate: {
                en: "Always 0: the decisions have no time limit.",
                de: "Immer 0: Die Entscheidungen haben kein Zeitlimit."
            }
        }
    },
    four_deck_learning: {
        version: "1.0",
        source: { file: "fourDeckLearningLogic.ts", functions: ["computeFourDeckLearningSummary", "scoreFdlRun", "fdlReplay", "fdlBlockString", "drawsFromDecisions", "nonNegativeInt", "buildFdlSchedule", "fdlTypeAt", "isFdlChoices", "isFdlDeckOrder"], fingerprint: "efecdad1" },
        columns: {
            materialVersion: {
                en: "The version of the decks: always \"four-decks-own-v1\" (the same decks and numbers in every language).",
                de: "Die Version der Stapel: immer \"four-decks-own-v1\" (dieselben Stapel und Zahlen in jeder Sprache)."
            },
            scheduleVersion: {
                en: "The version of the generator of the loss positions: always \"four-decks-sched-1\".",
                de: "Die Version des Generators der Verlustpositionen: immer \"four-decks-sched-1\"."
            },
            uiLanguage: {
                en: "The interface language, as the app's language code (for example \"de\" or \"en\"), kept from the first main decision on. Empty when the run sent no end record.",
                de: "Die Oberflächensprache, als Sprachkürzel der App (zum Beispiel \"de\" oder \"en\"), ab der ersten Hauptentscheidung festgehalten. Leer, wenn der Durchlauf keinen Abschlussdatensatz gesendet hat."
            },
            deckOrder: {
                en: "The hidden types behind the four decks from left to right, assigned by the server (one of the 24 orders of \"ABCD\"; \"CADB\": deck 1 is type C, deck 2 type A, and so on). A and B pay +100 per draw, C and D +50; per cycle of ten own draws the extra losses are A 5 × 250, B 1 × 1250, C 5 × 50, D 1 × 250 points. Empty without an end record.",
                de: "Die verdeckten Typen hinter den vier Stapeln von links nach rechts, vom Server zugewiesen (eine der 24 Reihenfolgen von \"ABCD\"; \"CADB\": Stapel 1 ist Typ C, Stapel 2 Typ A und so weiter). A und B zahlen +100 je Zug, C und D +50; je Zyklus von zehn eigenen Zügen sind die zusätzlichen Verluste A 5 × 250, B 1 × 1250, C 5 × 50, D 1 × 250 Punkte. Leer ohne Abschlussdatensatz."
            },
            seed: {
                en: "The random seed (a whole number from 1 to 2147483647) from which the loss positions of every type were drawn; with deckOrder and choices it rebuilds every draw. Empty without an end record.",
                de: "Der Zufallsstartwert (eine ganze Zahl von 1 bis 2147483647), aus dem die Verlustpositionen jedes Typs gezogen wurden; mit deckOrder und choices lässt sich jeder Zug nachbilden. Leer ohne Abschlussdatensatz."
            },
            practiceDone: {
                en: "true when the two practice draws were made, else false.",
                de: "true, wenn die zwei Übungszüge gemacht wurden, sonst false."
            },
            decisions: {
                en: "Number of main decisions made, 0 to 100; the practice draws do not count.",
                de: "Anzahl der getroffenen Hauptentscheidungen, 0 bis 100; die Übungszüge zählen nicht.",
                unit: "count"
            },
            complete: {
                en: "true when all 100 decisions were made and the run was not ended with \"End task\", else false.",
                de: "true, wenn alle 100 Entscheidungen getroffen wurden und der Durchlauf nicht mit \"Aufgabe beenden\" abgebrochen wurde, sonst false."
            },
            aborted: {
                en: "true when the run was ended with \"End task\", else false. Also true when the run sent no end record.",
                de: "true, wenn der Durchlauf mit \"Aufgabe beenden\" abgebrochen wurde, sonst false. Auch true, wenn der Durchlauf keinen Abschlussdatensatz gesendet hat."
            },
            abortPhase: {
                en: "Where the run was ended with \"End task\": \"start\" (the start screen), \"practice\", \"transition\" (the screen after the practice) or \"main\" (the 100 decisions). Empty when the run was not ended that way, or sent no end record.",
                de: "Wo der Durchlauf mit \"Aufgabe beenden\" abgebrochen wurde: \"start\" (Startbildschirm), \"practice\" (Übung), \"transition\" (der Bildschirm nach der Übung) oder \"main\" (die 100 Entscheidungen). Leer, wenn der Durchlauf nicht so endete oder keinen Abschlussdatensatz gesendet hat."
            },
            repeat: {
                en: "true when this device had already made a main decision of this task in the same session run when the run started, else false; a run resumed after a reload keeps the value it started with. Always false on the try page (/try).",
                de: "true, wenn dieses Gerät beim Start des Durchlaufs im selben Sitzungsdurchlauf schon eine Hauptentscheidung dieser Aufgabe getroffen hatte, sonst false; ein nach einem Neuladen fortgesetzter Durchlauf behält seinen Startwert. Beim Ausprobieren (/try) immer false."
            },
            resumeCount: {
                en: "How often the run was continued after a reload of the page or a return to it in the same tab, once the first main decision had been made (the decisions so far are kept).",
                de: "Wie oft der Durchlauf nach einem Neuladen der Seite oder einer Rückkehr zu ihr im selben Tab fortgesetzt wurde, nachdem die erste Hauptentscheidung getroffen war (die bisherigen Entscheidungen bleiben erhalten).",
                unit: "count"
            },
            choices: {
                en: "The deck chosen at each main decision, as its screen position 1 to 4 (left to right), one character per decision; every block of 20 decisions is closed by \"|\", so a complete run has 105 characters, and an ended run stops after its last decision with \"|\". Empty without a main decision.",
                de: "Der gewählte Stapel in jeder Hauptentscheidung, als seine Position 1 bis 4 auf dem Bildschirm (von links nach rechts), ein Zeichen je Entscheidung; jeder Block von 20 Entscheidungen endet mit \"|\", ein vollständiger Durchlauf hat also 105 Zeichen, und ein abgebrochener endet nach seiner letzten Entscheidung mit \"|\". Leer ohne Hauptentscheidung."
            },
            types: {
                en: "The type behind each chosen deck (A, B, C or D), in the same form as choices.",
                de: "Der Typ hinter jedem gewählten Stapel (A, B, C oder D), in derselben Form wie choices."
            },
            lossSeq: {
                en: "Per decision whether the draw brought an extra loss: \"1\" yes, \"0\" no, in the same form as choices.",
                de: "Je Entscheidung, ob der Zug einen zusätzlichen Verlust brachte: \"1\" ja, \"0\" nein, in derselben Form wie choices."
            },
            nA: {
                en: "Number of decisions for type A (of a complete run's 100, so also its percentage).",
                de: "Anzahl der Entscheidungen für Typ A (von den 100 eines vollständigen Durchlaufs, also auch sein Prozentwert).",
                unit: "count"
            },
            nB: { en: "The same for type B.", de: "Dasselbe für Typ B.", unit: "count" },
            nC: { en: "The same for type C.", de: "Dasselbe für Typ C.", unit: "count" },
            nD: { en: "The same for type D.", de: "Dasselbe für Typ D.", unit: "count" },
            cdB1: {
                en: "Number of choices of the favourable types C and D in decisions 1 to 20. Empty when the block has no decision.",
                de: "Anzahl der Wahlen der günstigen Typen C und D in den Entscheidungen 1 bis 20. Leer, wenn der Block keine Entscheidung enthält.",
                unit: "count"
            },
            cdB2: { en: "The same for decisions 21 to 40.", de: "Dasselbe für die Entscheidungen 21 bis 40.", unit: "count" },
            cdB3: { en: "The same for decisions 41 to 60.", de: "Dasselbe für die Entscheidungen 41 bis 60.", unit: "count" },
            cdB4: { en: "The same for decisions 61 to 80.", de: "Dasselbe für die Entscheidungen 61 bis 80.", unit: "count" },
            cdB5: { en: "The same for decisions 81 to 100.", de: "Dasselbe für die Entscheidungen 81 bis 100.", unit: "count" },
            pctB1: {
                en: "cdB1 as a share of the block's 20 decisions, in percent (cdB1 × 5, a whole number). Empty unless all 20 decisions of the block were made.",
                de: "cdB1 als Anteil an den 20 Entscheidungen des Blocks, in Prozent (cdB1 × 5, eine ganze Zahl). Leer, wenn nicht alle 20 Entscheidungen des Blocks getroffen wurden.",
                unit: "percent"
            },
            pctB2: { en: "The same for decisions 21 to 40.", de: "Dasselbe für die Entscheidungen 21 bis 40.", unit: "percent" },
            pctB3: { en: "The same for decisions 41 to 60.", de: "Dasselbe für die Entscheidungen 41 bis 60.", unit: "percent" },
            pctB4: { en: "The same for decisions 61 to 80.", de: "Dasselbe für die Entscheidungen 61 bis 80.", unit: "percent" },
            pctB5: { en: "The same for decisions 81 to 100.", de: "Dasselbe für die Entscheidungen 81 bis 100.", unit: "percent" },
            learnDelta: {
                en: "pctB5 minus pctB1, in percentage points. Positive: more choices of C and D at the end than at the start. Empty unless the run is complete.",
                de: "pctB5 minus pctB1, in Prozentpunkten. Positiv: am Ende mehr Wahlen von C und D als am Anfang. Leer, wenn der Durchlauf nicht vollständig ist.",
                unit: "points"
            },
            netScore: {
                en: "Choices of C and D minus choices of A and B over the 100 decisions (from minus 100 to 100). Empty unless the run is complete.",
                de: "Wahlen von C und D minus Wahlen von A und B über die 100 Entscheidungen (von minus 100 bis 100). Leer, wenn der Durchlauf nicht vollständig ist.",
                unit: "count"
            },
            finalPoints: {
                en: "The score after the last main decision: 2000 plus all gains minus all extra losses; it can be negative. 2000 without a decision.",
                de: "Der Punktestand nach der letzten Hauptentscheidung: 2000 plus alle Gewinne minus alle zusätzlichen Verluste; er kann negativ sein. 2000 ohne Entscheidung."
            },
            totalGain: {
                en: "Sum of the gains of all main decisions, in points.",
                de: "Summe der Gewinne aller Hauptentscheidungen, in Punkten."
            },
            totalLoss: {
                en: "Sum of the extra losses of all main decisions, in points (a positive number).",
                de: "Summe der zusätzlichen Verluste aller Hauptentscheidungen, in Punkten (eine positive Zahl)."
            },
            lossCount: {
                en: "Number of main decisions whose draw brought an extra loss (the \"1\" in lossSeq).",
                de: "Anzahl der Hauptentscheidungen, deren Zug einen zusätzlichen Verlust brachte (die \"1\" in lossSeq).",
                unit: "count"
            },
            switches: {
                en: "Number of main decisions whose deck differs from the deck of the decision before.",
                de: "Anzahl der Hauptentscheidungen, deren Stapel sich vom Stapel der vorigen Entscheidung unterscheidet.",
                unit: "count"
            },
            medianChoiceMs: {
                en: "Median time from the decks' first frame of an open choice to the choice, over the main decisions with a time, in whole milliseconds; descriptive only. Empty without such a time.",
                de: "Median der Zeit vom ersten Bild der Stapel bei offener Wahl bis zur Wahl, über die Hauptentscheidungen mit einer Zeit, in ganzen Millisekunden; nur beschreibend. Leer ohne solche Zeit.",
                unit: "ms"
            },
            durationSec: {
                en: "Time from \"Start 100 decisions\" to the hand-over of the run's data (after the closing line), in whole seconds, also across a reload. Empty when no main decision was made.",
                de: "Zeit von \"100 Entscheidungen starten\" bis zur Übergabe der Daten des Durchlaufs (nach der Schlusszeile), in ganzen Sekunden, auch über ein Neuladen hinweg. Leer, wenn keine Hauptentscheidung getroffen wurde."
            },
            pausePrompts: {
                en: "How often the line \"Do you need a break? You can continue here.\" appeared after 30 s without a choice in the main part (at most once per decision).",
                de: "Wie oft im Hauptteil nach 30 s ohne Wahl die Zeile \"Brauchst du eine Pause? Du kannst hier fortfahren.\" erschien (höchstens einmal je Entscheidung).",
                unit: "count"
            },
            feedbackPauses: {
                en: "How often the page was hidden or another window came to the front during the feedback of a main decision; the feedback then paused and ran again in full.",
                de: "Wie oft die Seite während der Rückmeldung einer Hauptentscheidung verborgen war oder ein anderes Fenster in den Vordergrund kam; die Rückmeldung pausierte dann und lief noch einmal vollständig.",
                unit: "count"
            },
            choiceInterruptions: {
                en: "How often the page was hidden or another window came to the front while a main decision was open (only counted).",
                de: "Wie oft die Seite verborgen war oder ein anderes Fenster in den Vordergrund kam, während eine Hauptentscheidung offen war (nur gezählt).",
                unit: "count"
            },
            qualityExclude: {
                en: "true when the run was ended with \"End task\", is a repeat or is not complete; false only for a complete run that is not a repeat. A low score never excludes a run.",
                de: "true, wenn der Durchlauf mit \"Aufgabe beenden\" abgebrochen wurde, eine Wiederholung ist oder nicht vollständig ist; false nur für einen vollständigen Durchlauf, der keine Wiederholung ist. Ein niedriger Punktestand schließt nie aus."
            },
            suspectCount: {
                en: "Always 0: the choices have no time limit and the task does not count too fast responses.",
                de: "Immer 0: Die Wahlen haben kein Zeitlimit, und die Aufgabe zählt keine zu schnellen Antworten."
            },
            timeoutRate: {
                en: "Always 0: the choices have no time limit.",
                de: "Immer 0: Die Wahlen haben kein Zeitlimit."
            }
        }
    },
    weather_prediction: {
        version: "1.0",
        source: { file: "weatherPredictionLogic.ts", functions: ["computeWeatherPredictionSummary", "scoreWpBlock", "tieString", "percentOf", "round", "answerCode", "encodeMainTrial", "encodePracticeTrial", "wpIsRepeat", "wpLoadRun", "wpCauseAfterHidden", "WP_BLUR_TO_HIDDEN_MS", "byPlace", "wpRunStorageKey"], fingerprint: "bca0e6e8" },
        columns: {
            materialVersion: {
                en: "The version of the material, from the interface language: \"weather-own-de-v1\" for German, \"weather-own-en-v1\" for every other language (and when the run sent no end record). Symbols and table are the same in both.",
                de: "Die Version des Materials, nach der Oberflächensprache: \"weather-own-de-v1\" für Deutsch, \"weather-own-en-v1\" für jede andere Sprache (und wenn der Durchlauf keinen Abschlussdatensatz gesendet hat). Symbole und Tabelle sind in beiden gleich."
            },
            uiLanguage: {
                en: "The interface language at the end of the run, as the app's language code (for example \"de\" or \"en\"). Empty without an end record.",
                de: "Die Oberflächensprache am Ende des Durchlaufs, als Sprachkürzel der App (zum Beispiel \"de\" oder \"en\"). Leer ohne Abschlussdatensatz."
            },
            cueMapping: {
                en: "Which symbol stood for which internal cue, assigned by the server: the symbols of cues 1, 2, 3 and 4 joined by \"-\" (one of the 24 orders, for example \"circle-triangle-square-plus\"). The cues carry the construction weights minus 2, minus 1, plus 1 and plus 2; a combination has P(sun) = (4 + the sum of its weights) / 8. The symbols keep their fixed screen places (circle, triangle, square, plus from left to right). Empty without an end record.",
                de: "Welches Symbol für welchen internen Hinweis stand, vom Server zugewiesen: die Symbole der Hinweise 1, 2, 3 und 4, mit \"-\" verbunden (eine der 24 Reihenfolgen, zum Beispiel \"circle-triangle-square-plus\"). Die Hinweise tragen die Konstruktionsgewichte minus 2, minus 1, plus 1 und plus 2; eine Kombination hat P(Sonne) = (4 + Summe ihrer Gewichte) / 8. Die Symbole behalten ihre festen Plätze auf dem Bildschirm (Kreis, Dreieck, Quadrat, Plus von links nach rechts). Leer ohne Abschlussdatensatz."
            },
            sunSide: {
                en: "The side of the answer \"Sun\", assigned by the server: \"left\" (key F) or \"right\" (key J); \"Rain\" on the other side. Empty without an end record.",
                de: "Die Seite der Antwort \"Sonne\", vom Server zugewiesen: \"left\" (Taste F) oder \"right\" (Taste J); \"Regen\" auf der anderen Seite. Leer ohne Abschlussdatensatz."
            },
            seed: {
                en: "The random seed (a whole number from 1 to 2147483647) of the prepared sequence of combinations and weather, kept in the tab for the session run (in the same tab, a reload or a new start in the same session run gets the same sequence). Empty without an end record.",
                de: "Der Zufallsstartwert (eine ganze Zahl von 1 bis 2147483647) der vorbereiteten Folge von Kombinationen und Wetter, im Tab für den Sitzungsdurchlauf aufbewahrt (im selben Tab erhält ein Neuladen oder ein neuer Start im selben Sitzungsdurchlauf dieselbe Folge). Leer ohne Abschlussdatensatz."
            },
            practiced: {
                en: "true when all four practice trials were done (answered or not), else false.",
                de: "true, wenn alle vier Übungsdurchgänge durchlaufen wurden (beantwortet oder nicht), sonst false."
            },
            mainShown: {
                en: "Number of main trials shown, of 112: answered, without an answer within 2.5 s, or technically invalid.",
                de: "Anzahl der gezeigten Hauptdurchgänge von 112: beantwortet, ohne Antwort innerhalb von 2,5 s oder technisch ungültig.",
                unit: "count"
            },
            complete: {
                en: "true when all 112 main trials were shown, none technically invalid, and the run was neither ended with \"End task\" nor interrupted, else false.",
                de: "true, wenn alle 112 Hauptdurchgänge gezeigt wurden, keiner technisch ungültig, und der Durchlauf weder mit \"Aufgabe beenden\" abgebrochen noch unterbrochen wurde, sonst false."
            },
            majB1: {
                en: "Choice of the more frequent category in block 1 (trials 1 to 28): among the answered trials of the twelve combinations with a more frequent weather (the two 50/50 combinations left out), the share whose answer named that weather, whatever the weather of the trial, in percent with one decimal. Empty unless all 28 trials of the block were shown without a technically invalid one and at least 18 such trials were answered.",
                de: "Wahl der häufigeren Kategorie in Block 1 (Durchgänge 1 bis 28): unter den beantworteten Durchgängen der zwölf Kombinationen mit einem häufigeren Wetter (die beiden 50/50-Kombinationen zählen nicht) der Anteil, dessen Antwort dieses Wetter nannte, gleich welches Wetter im Durchgang kam, in Prozent mit einer Nachkommastelle. Leer, wenn nicht alle 28 Durchgänge des Blocks ohne technisch ungültigen gezeigt oder weniger als 18 solche Durchgänge beantwortet wurden.",
                unit: "percent"
            },
            majB2: { en: "The same for block 2 (trials 29 to 56).", de: "Dasselbe für Block 2 (Durchgänge 29 bis 56).", unit: "percent" },
            majB3: { en: "The same for block 3 (trials 57 to 84).", de: "Dasselbe für Block 3 (Durchgänge 57 bis 84).", unit: "percent" },
            majB4: { en: "The same for block 4 (trials 85 to 112).", de: "Dasselbe für Block 4 (Durchgänge 85 bis 112).", unit: "percent" },
            majDelta: {
                en: "majB4 minus majB1, in percentage points with one decimal. Positive: the more frequent category chosen more often at the end. Empty unless curveEvaluable is true.",
                de: "majB4 minus majB1, in Prozentpunkten mit einer Nachkommastelle. Positiv: am Ende öfter die häufigere Kategorie gewählt. Leer, wenn curveEvaluable nicht true ist.",
                unit: "points"
            },
            curveEvaluable: {
                en: "true when the run is complete and all four values majB1 to majB4 exist, else false.",
                de: "true, wenn der Durchlauf vollständig ist und alle vier Werte majB1 bis majB4 vorliegen, sonst false."
            },
            nonTieValidByBlock: {
                en: "Per block the number of answered trials of the twelve combinations with a more frequent weather (the base of majB1 to majB4), four numbers joined by \"|\" (for example \"23|24|22|24\"); 0 for a block not reached.",
                de: "Je Block die Anzahl der beantworteten Durchgänge der zwölf Kombinationen mit einem häufigeren Wetter (die Basis von majB1 bis majB4), vier Zahlen, mit \"|\" verbunden (zum Beispiel \"23|24|22|24\"); 0 für einen nicht erreichten Block."
            },
            majCorrectByBlock: {
                en: "Per block how many of those answers named the more frequent weather, in the same form.",
                de: "Je Block, wie viele dieser Antworten das häufigere Wetter nannten, in derselben Form."
            },
            weatherB1: {
                en: "Weather hits in block 1: the share of the answered trials (the 50/50 combinations included) whose answer matched the weather prepared for the trial, in percent with one decimal. Empty unless all 28 trials of the block were shown without a technically invalid one, or when none was answered.",
                de: "Wettertreffer in Block 1: Anteil der beantworteten Durchgänge (die 50/50-Kombinationen eingeschlossen), deren Antwort dem für den Durchgang vorbereiteten Wetter entsprach, in Prozent mit einer Nachkommastelle. Leer, wenn nicht alle 28 Durchgänge des Blocks ohne technisch ungültigen gezeigt wurden oder keiner beantwortet wurde.",
                unit: "percent"
            },
            weatherB2: { en: "The same for block 2.", de: "Dasselbe für Block 2.", unit: "percent" },
            weatherB3: { en: "The same for block 3.", de: "Dasselbe für Block 3.", unit: "percent" },
            weatherB4: { en: "The same for block 4.", de: "Dasselbe für Block 4.", unit: "percent" },
            weatherPct: {
                en: "weatherHits divided by weatherValid, in percent with one decimal, over all main trials shown (also of blocks not fully shown). Empty when weatherValid is 0.",
                de: "weatherHits geteilt durch weatherValid, in Prozent mit einer Nachkommastelle, über alle gezeigten Hauptdurchgänge (auch aus nicht vollständig gezeigten Blöcken). Leer, wenn weatherValid 0 ist.",
                unit: "percent"
            },
            weatherHits: {
                en: "Number of answered main trials whose answer matched the prepared weather.",
                de: "Anzahl der beantworteten Hauptdurchgänge, deren Antwort dem vorbereiteten Wetter entsprach.",
                unit: "count"
            },
            weatherValid: {
                en: "Number of main trials answered within 2.5 s (technically invalid trials not counted).",
                de: "Anzahl der innerhalb von 2,5 s beantworteten Hauptdurchgänge (technisch ungültige zählen nicht).",
                unit: "count"
            },
            weatherEvaluable: {
                en: "true when the run is complete and weatherValid is at least 84, else false.",
                de: "true, wenn der Durchlauf vollständig ist und weatherValid mindestens 84 beträgt, sonst false."
            },
            omissionsByBlock: {
                en: "Per block the number of main trials without an answer within 2.5 s, four numbers joined by \"|\" (for example \"0|1|0|2\").",
                de: "Je Block die Anzahl der Hauptdurchgänge ohne Antwort innerhalb von 2,5 s, vier Zahlen, mit \"|\" verbunden (zum Beispiel \"0|1|0|2\")."
            },
            omissions: {
                en: "Number of main trials without an answer within 2.5 s.",
                de: "Anzahl der Hauptdurchgänge ohne Antwort innerhalb von 2,5 s.",
                unit: "count"
            },
            technicalCount: {
                en: "Number of technically invalid main trials: the trial on screen when the run was interrupted (0 or 1).",
                de: "Anzahl der technisch ungültigen Hauptdurchgänge: der Durchgang, der beim Unterbrechen des Durchlaufs auf dem Bildschirm war (0 oder 1).",
                unit: "count"
            },
            tie0110: {
                en: "The answers on the 50/50 combination 0110 (internal cues 2 and 3, 8 trials): sun, rain and no answer within 2.5 s, as three counts joined by \"|\" (for example \"5|3|0\"); technically invalid trials not counted.",
                de: "Die Antworten auf die 50/50-Kombination 0110 (interne Hinweise 2 und 3, 8 Durchgänge): Sonne, Regen und keine Antwort innerhalb von 2,5 s, als drei Anzahlen, mit \"|\" verbunden (zum Beispiel \"5|3|0\"); technisch ungültige Durchgänge zählen nicht."
            },
            tie1001: {
                en: "The same for the 50/50 combination 1001 (internal cues 1 and 4).",
                de: "Dasselbe für die 50/50-Kombination 1001 (interne Hinweise 1 und 4)."
            },
            medianRtMs: {
                en: "Median time from the cards' first frame to the answer, over the answered main trials, in whole milliseconds. Answers count only from 150 ms on and up to 2500 ms. Empty without an answer.",
                de: "Median der Zeit vom ersten Bild der Karten bis zur Antwort, über die beantworteten Hauptdurchgänge, in ganzen Millisekunden. Antworten zählen erst ab 150 ms und nur bis 2500 ms. Leer ohne Antwort.",
                unit: "ms"
            },
            earlyPresses: {
                en: "Number of presses in the main trials that were discarded because they came within 150 ms of the cards' onset or while the other answer key was held.",
                de: "Anzahl der Tastendrücke in den Hauptdurchgängen, die verworfen wurden, weil sie innerhalb von 150 ms nach dem Erscheinen der Karten oder bei gehaltener anderer Antworttaste kamen.",
                unit: "count"
            },
            aborted: {
                en: "true when the run was ended with \"End task\", else false.",
                de: "true, wenn der Durchlauf mit \"Aufgabe beenden\" abgebrochen wurde, sonst false."
            },
            abortPhase: {
                en: "Where the run was ended with \"End task\": \"start\" (the start screen), \"practice\" (the practice or the screen after it), \"main\" (during a main trial; the dialog follows after that trial) or \"pause\" (a pause between blocks). Empty when the run was not ended that way.",
                de: "Wo der Durchlauf mit \"Aufgabe beenden\" abgebrochen wurde: \"start\" (Startbildschirm), \"practice\" (die Übung oder der Bildschirm danach), \"main\" (während eines Hauptdurchgangs; der Dialog folgt nach diesem Durchgang) oder \"pause\" (eine Pause zwischen den Blöcken). Leer, wenn der Durchlauf nicht so endete."
            },
            interrupted: {
                en: "true when the run ended because of an interruption during a main trial (from the fixation dot to the blank): the page hidden, another window in front, or a change of the window width, the browser zoom or the pinch zoom; else false. The pauses between blocks and the practice do not end the run.",
                de: "true, wenn der Durchlauf wegen einer Unterbrechung während eines Hauptdurchgangs endete (vom Fixationspunkt bis zur Leerphase): Seite verborgen, ein anderes Fenster im Vordergrund oder eine Änderung der Fensterbreite, des Browser-Zooms oder des Pinch-Zooms; sonst false. Die Pausen zwischen den Blöcken und die Übung beenden den Durchlauf nicht."
            },
            studyInterrupted: {
                en: "The same value as interrupted (the result page reads it).",
                de: "Derselbe Wert wie interrupted (die Ergebnisseite liest ihn)."
            },
            interruptReason: {
                en: "What interrupted the run: \"hidden\" (the page was hidden, also when a window switch was followed within 1 s by the page being hidden), \"blur\" (another window in front of a page that stayed visible), \"width\" (the window width changed, for example by rotating a phone), \"zoom\" (browser zoom) or \"pinch\" (pinch zoom). Empty when the run was not interrupted.",
                de: "Was den Durchlauf unterbrach: \"hidden\" (die Seite wurde verborgen, auch wenn auf einen Fensterwechsel binnen 1 s das Verbergen der Seite folgte), \"blur\" (ein anderes Fenster vor einer sichtbar gebliebenen Seite), \"width\" (die Fensterbreite änderte sich, etwa durch Drehen eines Telefons), \"zoom\" (Browser-Zoom) oder \"pinch\" (Pinch-Zoom). Leer, wenn der Durchlauf nicht unterbrochen wurde."
            },
            interruptTrial: {
                en: "The main trial on screen at the interruption, 1 to 112 (counted over the four blocks). Empty when the run was not interrupted.",
                de: "Der Hauptdurchgang, der bei der Unterbrechung auf dem Bildschirm war, 1 bis 112 (über die vier Blöcke gezählt). Leer, wenn der Durchlauf nicht unterbrochen wurde."
            },
            repeat: {
                en: "true in a session when this device had already pressed \"Start 112 predictions\" in the same session run, or when this start followed a reload of a run in this tab whose main part had begun (reloadRestart), else false. Always false on the try page (/try).",
                de: "true in einer Sitzung, wenn dieses Gerät im selben Sitzungsdurchlauf schon \"112 Vorhersagen starten\" gedrückt hatte oder dieser Start auf ein Neuladen eines Durchlaufs in diesem Tab folgte, dessen Hauptteil begonnen hatte (reloadRestart), sonst false. Beim Ausprobieren (/try) immer false."
            },
            reloadRestart: {
                en: "true when this start found a run of the same session run (on the try page: of the same page) in this tab whose main part had begun, for example after a reload, else false. It can be true on the try page, where repeat stays false.",
                de: "true, wenn dieser Start in diesem Tab einen Durchlauf desselben Sitzungsdurchlaufs (beim Ausprobieren: derselben Seite) vorfand, dessen Hauptteil begonnen hatte, etwa nach einem Neuladen, sonst false. Kann beim Ausprobieren true sein, wo repeat false bleibt."
            },
            durationSec: {
                en: "Time from \"Start 112 predictions\" to the end of the run (the last trial, the confirmed \"End task\", or the button on the interruption page), pauses included, in whole seconds. Empty when the main part did not start.",
                de: "Zeit von \"112 Vorhersagen starten\" bis zum Ende des Durchlaufs (dem letzten Durchgang, dem bestätigten \"Aufgabe beenden\" oder dem Knopf auf der Unterbrechungsseite), Pausen eingeschlossen, in ganzen Sekunden. Leer, wenn der Hauptteil nicht begann."
            },
            qualityExclude: {
                en: "true when the run was ended with \"End task\", was interrupted, is a repeat or is not complete; false only for a complete run that is not a repeat. Low accuracy never excludes a run.",
                de: "true, wenn der Durchlauf mit \"Aufgabe beenden\" abgebrochen wurde, unterbrochen wurde, eine Wiederholung ist oder nicht vollständig ist; false nur für einen vollständigen Durchlauf, der keine Wiederholung ist. Eine niedrige Trefferquote schließt nie aus."
            },
            suspectCount: {
                en: "Always 0: too early presses are discarded and counted in earlyPresses instead.",
                de: "Immer 0: Zu frühe Tastendrücke werden verworfen und stattdessen in earlyPresses gezählt."
            },
            timeoutRate: {
                en: "Always 0: trials without an answer within 2.5 s are counted in omissions instead.",
                de: "Immer 0: Durchgänge ohne Antwort innerhalb von 2,5 s werden stattdessen in omissions gezählt."
            },
            trialsPractice: {
                en: "The four practice trials in their order, joined by \"|\": \"p\", the star's place (1 to 4, left to right), the weather shown (S sun, R rain), then the answer: S or R followed by the time from the cards' onset in ms (\"p2RS903\"), \"-\" no answer within 2.5 s. Empty without a practice trial.",
                de: "Die vier Übungsdurchgänge in ihrer Reihenfolge, mit \"|\" verbunden: \"p\", der Platz des Sterns (1 bis 4, von links nach rechts), das gezeigte Wetter (S Sonne, R Regen), dann die Antwort: S oder R, gefolgt von der Zeit ab dem Erscheinen der Karten in ms (\"p2RS903\"), \"-\" keine Antwort innerhalb von 2,5 s. Leer ohne Übungsdurchgang."
            },
            trialsB1: {
                en: "All 28 prepared trials of block 1 in their order, shown or not, joined by \"|\": the combination as one hexadecimal digit 1 to e (8 × cue 1 + 4 × cue 2 + 2 × cue 3 + cue 4, each 1 when present; see cueMapping), the prepared weather (S or R), then the answer: S or R followed by the time from the cards' onset in ms (\"3SR812\"), \"-\" no answer within 2.5 s, \"x\" technically invalid, \".\" not shown because the run ended before. Empty only without an end record and without a shown trial of the block.",
                de: "Alle 28 vorbereiteten Durchgänge von Block 1 in ihrer Reihenfolge, gezeigt oder nicht, mit \"|\" verbunden: die Kombination als eine Hexadezimalziffer 1 bis e (8 × Hinweis 1 + 4 × Hinweis 2 + 2 × Hinweis 3 + Hinweis 4, je 1, wenn vorhanden; siehe cueMapping), das vorbereitete Wetter (S oder R), dann die Antwort: S oder R, gefolgt von der Zeit ab dem Erscheinen der Karten in ms (\"3SR812\"), \"-\" keine Antwort innerhalb von 2,5 s, \"x\" technisch ungültig, \".\" nicht gezeigt, weil der Durchlauf vorher endete. Leer nur ohne Abschlussdatensatz und ohne gezeigten Durchgang des Blocks."
            },
            trialsB2: { en: "The same for block 2.", de: "Dasselbe für Block 2." },
            trialsB3: { en: "The same for block 3.", de: "Dasselbe für Block 3." },
            trialsB4: { en: "The same for block 4.", de: "Dasselbe für Block 4." }
        }
    }
}
