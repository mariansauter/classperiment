// Column descriptions of the codebook, group 9 of round v0.26. Same rules as
// columnDescriptions.ts: every description is written from the code that
// computes the value, `source` names that code, and tests/codebook.test.ts
// keeps version and fingerprint in step.

import { MAIN, type ColumnDescription, type TaskColumnDescriptions } from "../descriptionHelpers"

// --- psychological_refractory_period ------------------------------------------------

const PRP_VALID = {
    en: "Valid: both answers correct (circle D, square F; arrow to the left J, to the right K), the shape answered first, the shape answer 150 to 2500 ms after the shape and the arrow answer 150 to 3000 ms after the arrow, at least 100 ms between the two answers, not both answers by mouse or pen, and no technical interruption.",
    de: "Gültig: beide Antworten richtig (Kreis D, Quadrat F; Pfeil nach links J, nach rechts K), zuerst die Form beantwortet, die Antwort auf die Form 150 bis 2500 ms nach der Form und die Antwort auf den Pfeil 150 bis 3000 ms nach dem Pfeil, mindestens 100 ms zwischen den beiden Antworten, nicht beide Antworten mit Maus oder Stift und keine technische Störung."
}

function prpMedianText(target: "shape" | "arrow", soa: number): ColumnDescription {
    const en = target === "shape"
        ? `Median reaction time to the shape (from the shape's onset to the shape answer) at the planned interval of ${soa} ms between shape and arrow, over the valid main trials of that interval, whole milliseconds.`
        : `Median reaction time to the arrow (from the arrow's onset to the arrow answer) at the planned interval of ${soa} ms between shape and arrow, over the valid main trials of that interval, whole milliseconds.`
    const de = target === "shape"
        ? `Median der Antwortzeit auf die Form (vom Erscheinen der Form bis zur Antwort auf die Form) beim geplanten Abstand von ${soa} ms zwischen Form und Pfeil, über die gültigen Hauptdurchgänge dieses Abstands, in ganzen Millisekunden.`
        : `Median der Antwortzeit auf den Pfeil (vom Erscheinen des Pfeils bis zur Antwort auf den Pfeil) beim geplanten Abstand von ${soa} ms zwischen Form und Pfeil, über die gültigen Hauptdurchgänge dieses Abstands, in ganzen Millisekunden.`
    return {
        en: `${en} ${PRP_VALID.en} Empty with fewer than 8 valid trials at this interval. ${MAIN.en}`,
        de: `${de} ${PRP_VALID.de} Leer bei weniger als 8 gültigen Durchgängen bei diesem Abstand. ${MAIN.de}`,
        unit: "ms"
    }
}

const PRP_COMPLETE = {
    en: "Only for a complete run: not skipped, not ended early and at least 8 valid trials at each of the four intervals; empty otherwise.",
    de: "Nur für einen vollständigen Durchlauf: nicht übersprungen, nicht vorzeitig beendet und bei jedem der vier Abstände mindestens 8 gültige Durchgänge; sonst leer."
}

function prpTrialString(first: number, last: number): ColumnDescription {
    return {
        en: `The main trials ${first} to ${last} in the order shown, coded as in trials1. Empty when the run has no such trials.`,
        de: `Die Hauptdurchgänge ${first} bis ${last} in der gezeigten Reihenfolge, codiert wie in trials1. Leer, wenn der Durchlauf keine solchen Durchgänge hat.`
    }
}

const PSYCHOLOGICAL_REFRACTORY_PERIOD: TaskColumnDescriptions = {
    version: "1.0",
    source: {
        file: "psychologicalRefractoryPeriodLogic.ts",
        functions: ["computePrpSummary", "classifyPrpTrial", "prpOnPress", "buildPrpTrialRecord", "prpFrameFault", "prpToken", "prpMedian", "percent", "countsForShapeAccuracy", "countsForArrowAccuracy", "prpPracticeRoundTrials", "capped", "round1", "whole"],
        fingerprint: "aa21048d"
    },
    columns: {
        prpEffect: {
            en: `The PRP effect: rt2Soa50 minus rt2Soa950, whole milliseconds. Positive: the answer to the arrow was slower at the shortest interval (50 ms) than at the longest (950 ms). ${PRP_COMPLETE.en}`,
            de: `Der PRP-Effekt: rt2Soa50 minus rt2Soa950, in ganzen Millisekunden. Positiv: Die Antwort auf den Pfeil war beim kürzesten Abstand (50 ms) langsamer als beim längsten (950 ms). ${PRP_COMPLETE.de}`,
            unit: "ms"
        },
        rt1Effect: {
            en: `The same difference for the answer to the shape: rt1Soa50 minus rt1Soa950, whole milliseconds. Positive: the shape was answered more slowly at 50 ms than at 950 ms. ${PRP_COMPLETE.en}`,
            de: `Dieselbe Differenz für die Antwort auf die Form: rt1Soa50 minus rt1Soa950, in ganzen Millisekunden. Positiv: Die Form wurde bei 50 ms langsamer beantwortet als bei 950 ms. ${PRP_COMPLETE.de}`,
            unit: "ms"
        },
        rt2Drop: {
            en: `rt2Soa50 minus rt2Soa350, whole milliseconds: how much faster the answer to the arrow was at 350 ms than at 50 ms (positive: faster at 350 ms). ${PRP_COMPLETE.en}`,
            de: `rt2Soa50 minus rt2Soa350, in ganzen Millisekunden: um wie viel die Antwort auf den Pfeil bei 350 ms schneller war als bei 50 ms (positiv: bei 350 ms schneller). ${PRP_COMPLETE.de}`,
            unit: "ms"
        },
        rt1Soa50: prpMedianText("shape", 50),
        rt1Soa350: prpMedianText("shape", 350),
        rt1Soa650: prpMedianText("shape", 650),
        rt1Soa950: prpMedianText("shape", 950),
        rt2Soa50: prpMedianText("arrow", 50),
        rt2Soa350: prpMedianText("arrow", 350),
        rt2Soa650: prpMedianText("arrow", 650),
        rt2Soa950: prpMedianText("arrow", 950),
        validBySoa: {
            en: "Number of valid main trials per interval (valid as in rt1Soa50), four numbers joined by \"|\" in the order 50|350|650|950 ms, for example \"18|20|19|17\".",
            de: "Anzahl der gültigen Hauptdurchgänge je Abstand (gültig wie bei rt1Soa50), vier Zahlen mit \"|\" verbunden in der Reihenfolge 50|350|650|950 ms, zum Beispiel \"18|20|19|17\"."
        },
        accT1Pct: {
            en: "Accuracy of the shape answer: the share of correct shape keys (circle D, square F), in percent (whole number), over the main trials with a shape answer, leaving out trials with a technical interruption, trials too early (status a) and trials with the arrow key first (status o). Trials with a wrong, late or missing arrow answer count. Empty without such trials.",
            de: "Trefferquote der Antwort auf die Form: Anteil der richtigen Formtasten (Kreis D, Quadrat F), in Prozent (ganze Zahl), über die Hauptdurchgänge mit einer Antwort auf die Form, ohne Durchgänge mit technischer Störung, zu frühe Durchgänge (Status a) und Durchgänge mit der Pfeiltaste zuerst (Status o). Durchgänge mit falscher, später oder fehlender Antwort auf den Pfeil zählen mit. Leer ohne solche Durchgänge.",
            unit: "percent"
        },
        accT2Pct: {
            en: "Accuracy of the arrow answer: the share of correct arrow keys (left J, right K), in percent (whole number), over the main trials with a shape answer and then an arrow key, leaving out the same trials as accT1Pct. A wrong shape key does not matter here. Empty without such trials.",
            de: "Trefferquote der Antwort auf den Pfeil: Anteil der richtigen Pfeiltasten (links J, rechts K), in Prozent (ganze Zahl), über die Hauptdurchgänge mit einer Antwort auf die Form und danach einer Pfeiltaste, ohne dieselben Durchgänge wie bei accT1Pct. Eine falsche Formtaste spielt hier keine Rolle. Leer ohne solche Durchgänge.",
            unit: "percent"
        },
        accBySoa: {
            en: "Both accuracies per interval as \"shape/arrow\" (computed as accT1Pct and accT2Pct, whole percent), the four intervals joined by \"|\" in the order 50|350|650|950 ms, \"x\" where there is no such trial; for example \"100/95|95/100|100/100|90/95\".",
            de: "Beide Trefferquoten je Abstand als \"Form/Pfeil\" (berechnet wie accT1Pct und accT2Pct, ganze Prozent), die vier Abstände mit \"|\" verbunden in der Reihenfolge 50|350|650|950 ms, \"x\", wo es keinen solchen Durchgang gibt; zum Beispiel \"100/95|95/100|100/100|90/95\"."
        },
        groupedPct: {
            en: "Share of grouped trials: the main trials with status g (everything as in a valid trial except that the two answers came less than 100 ms apart) divided by the grouped plus the valid main trials, in percent (whole number). Empty when there is neither.",
            de: "Anteil gruppierter Durchgänge: die Hauptdurchgänge mit Status g (alles wie bei einem gültigen Durchgang, nur kamen die beiden Antworten weniger als 100 ms nacheinander) geteilt durch die gruppierten plus die gültigen Hauptdurchgänge, in Prozent (ganze Zahl). Leer, wenn es keine von beiden gibt.",
            unit: "percent"
        },
        groupedBySoa: {
            en: "The same share per interval, joined by \"|\" in the order 50|350|650|950 ms, \"x\" where there is neither a grouped nor a valid trial.",
            de: "Derselbe Anteil je Abstand, mit \"|\" verbunden in der Reihenfolge 50|350|650|950 ms, \"x\", wo es weder einen gruppierten noch einen gültigen Durchgang gibt."
        },
        orderErrorCount: {
            en: "Number of main trials with status o: an arrow key pressed before the shape was answered (the trial ends there).",
            de: "Anzahl der Hauptdurchgänge mit Status o: eine Pfeiltaste vor der Antwort auf die Form gedrückt (der Durchgang endet damit).",
            unit: "count"
        },
        iriSoa50: {
            en: "Median time between the two answers (the arrow answer minus the shape answer, whole milliseconds) over the valid main trials at the interval of 50 ms. Empty with fewer than 8 valid trials there.",
            de: "Median der Zeit zwischen den beiden Antworten (Antwort auf den Pfeil minus Antwort auf die Form, in ganzen Millisekunden) über die gültigen Hauptdurchgänge beim Abstand von 50 ms. Leer bei weniger als 8 gültigen Durchgängen dort.",
            unit: "ms"
        },
        statusBySoa: {
            en: "The outcome of the main trials per interval: per interval ten counts joined by \"|\" in the order v|1|2|b|o|g|s|a|e|t, the four intervals joined by \";\" in the order 50;350;650;950 ms. v valid; 1 wrong shape key; 2 wrong arrow key; b both keys wrong; o the arrow key before the shape answer; g grouped (answers less than 100 ms apart); s too slow (not both answers before the deadline, which ends the trial 3000 ms after the arrow, or the shape answer over 2500 ms or the arrow answer over 3000 ms); a too early (an answer under 150 ms, or an arrow key after the shape answer but before the arrow appeared); e both answers by mouse or pen; t technical (h, w, z and u together, see technicalByCause). A trial gets the first status that applies in the order technical, a, o, s, b, 1 or 2, e, g, v.",
            de: "Das Ergebnis der Hauptdurchgänge je Abstand: je Abstand zehn Anzahlen mit \"|\" verbunden in der Reihenfolge v|1|2|b|o|g|s|a|e|t, die vier Abstände mit \";\" verbunden in der Reihenfolge 50;350;650;950 ms. v gültig; 1 falsche Formtaste; 2 falsche Pfeiltaste; b beide Tasten falsch; o die Pfeiltaste vor der Antwort auf die Form; g gruppiert (Antworten weniger als 100 ms nacheinander); s zu langsam (nicht beide Antworten vor dem Ende des Durchgangs 3000 ms nach dem Pfeil, oder die Antwort auf die Form über 2500 ms oder die auf den Pfeil über 3000 ms); a zu früh (eine Antwort unter 150 ms oder eine Pfeiltaste nach der Antwort auf die Form, aber vor dem Erscheinen des Pfeils); e beide Antworten mit Maus oder Stift; t technisch (h, w, z und u zusammen, siehe technicalByCause). Ein Durchgang erhält den ersten zutreffenden Status in der Reihenfolge technisch, a, o, s, b, 1 oder 2, e, g, v."
        },
        mainTrials: {
            en: "Number of main trials recorded, whatever their outcome; trials with a technical interruption count and are not repeated. 80 for a run to the end, fewer when it was ended early.",
            de: "Anzahl der aufgezeichneten Hauptdurchgänge, gleich mit welchem Ergebnis; Durchgänge mit technischer Störung zählen mit und werden nicht wiederholt. 80 bei einem Durchlauf bis zum Ende, weniger bei vorzeitigem Ende.",
            unit: "count"
        },
        earlyPresses: {
            en: "Number of presses in the main trials from the fixation cross on but before the shape appeared; they are ignored.",
            de: "Anzahl der Tastendrücke in den Hauptdurchgängen ab dem Fixationskreuz, aber vor dem Erscheinen der Form; sie werden nicht gewertet.",
            unit: "count"
        },
        extraPresses: {
            en: "Number of further shape keys in the main trials after the shape had been answered; they are ignored.",
            de: "Anzahl weiterer Formtasten in den Hauptdurchgängen, nachdem die Form schon beantwortet war; sie werden nicht gewertet.",
            unit: "count"
        },
        windowBlurs: {
            en: "Number of times the browser window lost the focus outside a trial (during the preparation, between trials, on the screen after the practice, in the pause between the blocks or while the question to end the task waited), over the whole run with the practice; only counted. A loss of focus during a trial voids that trial instead (status w).",
            de: "Wie oft das Browserfenster außerhalb eines Durchgangs den Fokus verlor (in der Vorbereitung, zwischen Durchgängen, auf dem Bildschirm nach der Übung, in der Pause zwischen den Blöcken oder während die Frage zum Beenden wartete), über den ganzen Durchlauf mit der Übung; nur gezählt. Ein Fokusverlust während eines Durchgangs macht stattdessen diesen Durchgang ungültig (Status w).",
            unit: "count"
        },
        practiceCorrect: {
            en: "Number of valid trials in the practice round and in the repeat round, as \"first|second\" (each round has 8 trials), \"x\" for a round that did not run, for example \"6|x\". A practice trial voided by h, w or z was shown again and the last attempt at each place counts; a trial with irregular frames (u) was not shown again and counts as not valid.",
            de: "Anzahl der gültigen Durchgänge in der Übungsrunde und in der Wiederholungsrunde, als \"erste|zweite\" (jede Runde hat 8 Durchgänge), \"x\" für eine Runde, die nicht stattfand, zum Beispiel \"6|x\". Ein Übungsdurchgang mit h, w oder z wurde erneut gezeigt, und es zählt der letzte Versuch an jeder Stelle; ein Durchgang mit unregelmäßigen Bildern (u) wurde nicht wiederholt und zählt als nicht gültig."
        },
        frameMs: {
            en: "The measured duration of one screen frame (median, milliseconds, two decimals) per part, as \"practice|block1|block2\", for example \"16.67|16.67|16.67\". The frames are measured before each part and again after every pause; the last measurement of the part is given. \"x\" when the part was not measured or the measurement gave no value (the part then ran with 60 Hz frames).",
            de: "Die gemessene Dauer eines Bildschirmbilds (Median, Millisekunden, zwei Nachkommastellen) je Teil, als \"Übung|Block 1|Block 2\", zum Beispiel \"16.67|16.67|16.67\". Gemessen wird vor jedem Teil und nach jeder Pause erneut; angegeben ist die letzte Messung des Teils. \"x\", wenn der Teil nicht gemessen wurde oder die Messung keinen Wert ergab (der Teil lief dann mit Bildern von 60 Hz)."
        },
        soaFrames: {
            en: "The planned length of the four intervals in whole screen frames per part, from the same measurement: per part four numbers joined by \",\" (50, 350, 650 and 950 ms), the parts joined by \"|\" (practice|block1|block2), for example \"3,21,39,57|3,21,39,57|3,21,39,57\" at 60 Hz; \"x\" for a part without a measurement.",
            de: "Die geplante Länge der vier Abstände in ganzen Bildschirmbildern je Teil, aus derselben Messung: je Teil vier Zahlen mit \",\" verbunden (50, 350, 650 und 950 ms), die Teile mit \"|\" verbunden (Übung|Block 1|Block 2), zum Beispiel \"3,21,39,57|3,21,39,57|3,21,39,57\" bei 60 Hz; \"x\" für einen Teil ohne Messung."
        },
        soaMeasuredMedians: {
            en: "Per planned interval the median measured interval from the shape's frame to the arrow's frame, over the main trials in which the arrow appeared (whatever their outcome), milliseconds with one decimal, joined by \"|\" in the order 50|350|650|950 ms; \"x\" without such a trial.",
            de: "Je geplantem Abstand der Median des gemessenen Abstands vom Bild der Form bis zum Bild des Pfeils, über die Hauptdurchgänge, in denen der Pfeil erschien (gleich mit welchem Ergebnis), Millisekunden mit einer Nachkommastelle, mit \"|\" verbunden in der Reihenfolge 50|350|650|950 ms; \"x\" ohne solchen Durchgang."
        },
        technicalByCause: {
            en: "Number of main trials voided by a technical cause, as \"h|w|z|u\": h the page was hidden, w the window lost the focus, z the window size, zoom or orientation changed (each from the fixation cross to the end of the trial), u irregular frames while the shape was shown (a frame interval over 1.5 median frames, or the measured interval more than one frame off its plan). Such a trial is not repeated.",
            de: "Anzahl der Hauptdurchgänge mit technischer Störung, als \"h|w|z|u\": h Seite verborgen, w Fenster hat den Fokus verloren, z Fenstergröße, Zoom oder Ausrichtung geändert (jeweils vom Fixationskreuz bis zum Ende des Durchgangs), u unregelmäßige Bilder, während die Form gezeigt wurde (ein Bildabstand über 1,5 mittleren Bildern oder der gemessene Abstand mehr als ein Bild von seinem Plan entfernt). Ein solcher Durchgang wird nicht wiederholt."
        },
        inputMethods: {
            en: "Number of answers in the main trials per input method, as \"key|touch|mouse|pen|assistive\". Both keys of a trial count: the shape answer and the arrow key, also an arrow key that ended the trial as o or a. Since November 2026 an activation by assistive technology is recorded as a key press; the fifth number is then 0.",
            de: "Anzahl der Antworten in den Hauptdurchgängen je Eingabeart, als \"key|touch|mouse|pen|assistive\" (Taste, Touch, Maus, Stift, assistive Eingabe). Beide Tasten eines Durchgangs zählen: die Antwort auf die Form und die Pfeiltaste, auch eine Pfeiltaste, die den Durchgang als o oder a beendete. Seit November 2026 wird eine Auslösung durch Hilfstechnik als Tastendruck aufgezeichnet; die fünfte Zahl ist dann 0."
        },
        trials1: {
            en: "The main trials 1 to 16 in the order shown, one token per trial, separated by \";\". A token is <interval><shape><arrow><shape key><arrow key><status><input 1><input 2>.<RT1>.<RT2>.<interval measured>: the interval 0 to 3 (50, 350, 650, 950 ms); shape c circle or s square; arrow l left or r right; the shape key d or f and the arrow key j or k (\"-\" for none); the status letter as in statusBySoa, with the technical causes h, w, z, u as in technicalByCause; the input of each key (k key, t touch, m mouse, p pen, x assistive, \"-\" none); then the reaction time to the shape, the reaction time to the arrow and the measured interval, whole milliseconds, \"x\" when missing, at most 9999. Example: \"0cldjvkk.512.890.50\". Empty when the run has no main trials. Since November 2026 the input x no longer occurs: an activation by assistive technology is recorded as k.",
            de: "Die Hauptdurchgänge 1 bis 16 in der gezeigten Reihenfolge, ein Kürzel je Durchgang, getrennt durch \";\". Ein Kürzel ist <Abstand><Form><Pfeil><Formtaste><Pfeiltaste><Status><Eingabe 1><Eingabe 2>.<RT1>.<RT2>.<gemessener Abstand>: der Abstand 0 bis 3 (50, 350, 650, 950 ms); Form c Kreis oder s Quadrat; Pfeil l links oder r rechts; die Formtaste d oder f und die Pfeiltaste j oder k (\"-\" für keine); der Statusbuchstabe wie bei statusBySoa, mit den technischen Ursachen h, w, z, u wie bei technicalByCause; die Eingabe jeder Taste (k Taste, t Touch, m Maus, p Stift, x assistiv, \"-\" keine); dann die Antwortzeit auf die Form, die Antwortzeit auf den Pfeil und der gemessene Abstand, in ganzen Millisekunden, \"x\", wenn der Wert fehlt, höchstens 9999. Beispiel: \"0cldjvkk.512.890.50\". Leer, wenn der Durchlauf keine Hauptdurchgänge hat. Seit November 2026 kommt die Eingabe x nicht mehr vor: Eine Auslösung durch Hilfstechnik wird als k aufgezeichnet."
        },
        trials2: prpTrialString(17, 32),
        trials3: prpTrialString(33, 48),
        trials4: prpTrialString(49, 64),
        trials5: prpTrialString(65, 80),
        trialsPractice: {
            en: "The trials of the last practice round that ran (the repeat round if there was one, else the first), coded as in trials1; of a trial shown again after h, w or z only the last attempt (a trial with status u was not shown again).",
            de: "Die Durchgänge der letzten Übungsrunde, die stattfand (die Wiederholungsrunde, falls es sie gab, sonst die erste), codiert wie in trials1; von einem nach h, w oder z erneut gezeigten Durchgang nur der letzte Versuch (ein Durchgang mit Status u wurde nicht wiederholt)."
        },
        seed: {
            en: "The number the run's trial plan was drawn from (the practice rounds, the combinations per interval and the order of both blocks); with generatorVersion the plan can be drawn again. Empty only when the run left no end record.",
            de: "Die Zahl, aus der der Plan der Durchgänge gezogen wurde (die Übungsrunden, die Kombinationen je Abstand und die Reihenfolge beider Blöcke); mit generatorVersion lässt sich der Plan erneut ziehen. Leer nur, wenn der Durchlauf keinen Abschlussdatensatz hinterließ."
        },
        generatorVersion: {
            en: "The version of the rule that draws the trial plan from the seed: \"prp-gen-1\".",
            de: "Die Version der Regel, die den Plan der Durchgänge aus dem seed zieht: \"prp-gen-1\"."
        },
        materialVersion: {
            en: "The version of the material: \"prp-visual-1\", the shapes and arrows drawn by the app, without text.",
            de: "Die Version des Materials: \"prp-visual-1\", die von der App gezeichneten Formen und Pfeile, ohne Text."
        },
        uiLanguage: {
            en: "\"de\" when the task ran with the German interface, \"en\" for every other interface language; fixed at the start of the run.",
            de: "\"de\", wenn die Aufgabe mit der deutschen Oberfläche lief, \"en\" für jede andere Oberflächensprache; zu Beginn des Durchlaufs festgelegt."
        },
        devicePixelRatio: {
            en: "The browser's device pixel ratio at the end of the run, up to three decimals.",
            de: "Das Verhältnis von Geräte- zu CSS-Pixeln (devicePixelRatio) des Browsers am Ende des Durchlaufs, bis zu drei Nachkommastellen."
        },
        durationSec: {
            en: "Time from the task's start screen to the end of the run, whole seconds.",
            de: "Zeit vom Startbildschirm der Aufgabe bis zum Ende des Durchlaufs, in ganzen Sekunden."
        },
        skipped: {
            en: "true when the task was skipped on the start screen and no main trial was recorded, else false.",
            de: "true, wenn die Aufgabe auf dem Startbildschirm übersprungen wurde und kein Hauptdurchgang aufgezeichnet ist, sonst false."
        },
        endedEarly: {
            en: "true when the run was ended early with \"End task\" and the confirmation, else false.",
            de: "true, wenn der Durchlauf mit \"Aufgabe beenden\" und der Bestätigung vorzeitig beendet wurde, sonst false."
        },
        abortPhase: {
            en: "Where the run was ended early: \"practice\", \"block1\", \"pause\" (the pause between the blocks) or \"block2\". Empty when the run was not ended early.",
            de: "Wo der Durchlauf vorzeitig beendet wurde: \"practice\" (Übung), \"block1\", \"pause\" (die Pause zwischen den Blöcken) oder \"block2\". Leer, wenn der Durchlauf nicht vorzeitig beendet wurde."
        },
        repeat: {
            en: "true when the main part of this task had already been started on this device in the same session run (a second run), else false. A repeat keeps its values but stays out of the class result.",
            de: "true, wenn auf diesem Gerät im selben Sitzungsdurchlauf der Hauptteil dieser Aufgabe schon einmal begonnen wurde (ein zweiter Durchlauf), sonst false. Eine Wiederholung behält ihre Werte, bleibt aber aus dem Klassenergebnis."
        },
        qualityExclude: {
            en: "true when the run is a repeat, was skipped or ended early, or more than 50% of its answers in the main trials (counted as in inputMethods) were given by mouse or pen; else false. Such a run stays in the file but out of the class result.",
            de: "true, wenn der Durchlauf eine Wiederholung ist, übersprungen oder vorzeitig beendet wurde oder mehr als 50 % seiner Antworten in den Hauptdurchgängen (gezählt wie bei inputMethods) mit Maus oder Stift gegeben wurden; sonst false. Ein solcher Durchlauf bleibt in der Datei, aber aus dem Klassenergebnis."
        },
        suspectCount: {
            en: "Always 0: this task does not fill the platform's count of too fast responses; status a in the trial columns marks answers under 150 ms.",
            de: "Immer 0: Diese Aufgabe füllt die Zählung zu schneller Antworten der Plattform nicht; Status a in den Spalten der Durchgänge kennzeichnet Antworten unter 150 ms."
        },
        timeoutRate: {
            en: "Always 0: this task does not fill the platform's timeout rate; status s in the trial columns marks trials without both answers in time.",
            de: "Immer 0: Diese Aufgabe füllt die Rate der Zeitüberschreitungen der Plattform nicht; Status s in den Spalten der Durchgänge kennzeichnet Durchgänge ohne beide Antworten in der Zeit."
        }
    }
}

// --- response_priming --------------------------------------------------------------

const RPR_VALID = {
    en: "Valid: the answer gave the direction of the large arrow (F left, J right), 150 to 1500 ms after the large arrow's first frame, and the trial had no technical interruption.",
    de: "Gültig: Die Antwort gab die Richtung des großen Pfeils an (F links, J rechts), 150 bis 1500 ms nach dem ersten Bild des großen Pfeils, und der Durchgang hatte keine technische Störung."
}

const RPR_CONDITION = {
    v: { en: "without a mask (an empty field for 100 ms between the small and the large arrow)", de: "ohne Maske (100 ms leeres Feld zwischen kleinem und großem Pfeil)" },
    k: { en: "mask with target (the large arrow appears together with the line mask)", de: "Maske mit Ziel (der große Pfeil erscheint zusammen mit dem Strichmuster)" },
    l: { en: "mask before target (the line mask for 100 ms, then the large arrow)", de: "Maske vor Ziel (100 ms Strichmuster, dann der große Pfeil)" }
}

function rprCellMedian(condition: "v" | "k" | "l", compatible: boolean, minimum: number, total: number): ColumnDescription {
    const compat = compatible
        ? { en: "compatible trials (the small arrow points the same way as the large one)", de: "kompatible Durchgänge (der kleine Pfeil zeigt in dieselbe Richtung wie der große)" }
        : { en: "incompatible trials (the small arrow points the other way)", de: "inkompatible Durchgänge (der kleine Pfeil zeigt in die andere Richtung)" }
    return {
        en: `Median reaction time (from the large arrow's first frame to the answer), ${RPR_CONDITION[condition].en}, ${compat.en}, over the valid main trials of this cell, whole milliseconds. ${RPR_VALID.en} Empty with fewer than ${minimum} valid trials (of ${total}). ${MAIN.en}`,
        de: `Median der Antwortzeit (vom ersten Bild des großen Pfeils bis zur Antwort), ${RPR_CONDITION[condition].de}, ${compat.de}, über die gültigen Hauptdurchgänge dieser Zelle, in ganzen Millisekunden. ${RPR_VALID.de} Leer bei weniger als ${minimum} gültigen Durchgängen (von ${total}). ${MAIN.de}`,
        unit: "ms"
    }
}

const RPR_MASKED_COMPLETE = {
    en: "Only for a complete main part (not skipped, not ended before the end of block 2, both blocks with all 84 trials) with all four medians of the masked cells (rtShortC, rtShortI, rtLongC, rtLongI); empty otherwise, and effectReason says why.",
    de: "Nur für einen vollständigen Hauptteil (nicht übersprungen, nicht vor dem Ende von Block 2 beendet, beide Blöcke mit allen 84 Durchgängen) mit allen vier Medianen der Zellen mit Maske (rtShortC, rtShortI, rtLongC, rtLongI); sonst leer, und effectReason nennt den Grund."
}

const RPR_ID_COMPLETE = {
    en: "Only for a complete main part and a complete identification part (all 24 trials, not ended there); empty otherwise.",
    de: "Nur für einen vollständigen Hauptteil und einen vollständigen Erkennungsteil (alle 24 Durchgänge, dort nicht beendet); sonst leer."
}

function rprTrialString(block: 1 | 2, first: number, last: number): ColumnDescription {
    return {
        en: `Block ${block}, trials ${first} to ${last} in the order shown, coded as in trials1. Empty when the block has no such trials.`,
        de: `Block ${block}, Durchgänge ${first} bis ${last} in der gezeigten Reihenfolge, codiert wie in trials1. Leer, wenn der Block keine solchen Durchgänge hat.`
    }
}

const RESPONSE_PRIMING: TaskColumnDescriptions = {
    version: "1.0",
    source: {
        file: "responsePrimingLogic.ts",
        functions: ["computeResponsePrimingSummary", "scoreRprCells", "rprEffectsOf", "scoreRprIdentification", "rprSegmentFrames", "rprPracticeRound", "classifyRprMainTrial", "classifyRprIdTrial", "buildRprTrialRecord", "checkRprPresentation", "rprMainToken", "rprIdToken", "rprFramePlan", "rprFramePlanCode", "rprNominalRate", "rprRefreshTooSlow", "rprIrregularDisplay", "rprMedian", "rprCountLongIntervals", "rounded", "wholeMs", "timeText"],
        fingerprint: "58a02df7"
    },
    columns: {
        effectMaskedShort: {
            en: `rtShortI minus rtShortC, whole milliseconds: the priming effect in the condition ${RPR_CONDITION.k.en}. Positive: answers were slower when the small arrow pointed the other way. ${RPR_MASKED_COMPLETE.en}`,
            de: `rtShortI minus rtShortC, in ganzen Millisekunden: der Priming-Effekt in der Bedingung ${RPR_CONDITION.k.de}. Positiv: Die Antworten waren langsamer, wenn der kleine Pfeil in die andere Richtung zeigte. ${RPR_MASKED_COMPLETE.de}`,
            unit: "ms"
        },
        effectMaskedLong: {
            en: `rtLongI minus rtLongC, whole milliseconds: the same effect in the condition ${RPR_CONDITION.l.en}. Positive: slower when the small arrow pointed the other way; negative: faster. ${RPR_MASKED_COMPLETE.en}`,
            de: `rtLongI minus rtLongC, in ganzen Millisekunden: derselbe Effekt in der Bedingung ${RPR_CONDITION.l.de}. Positiv: langsamer, wenn der kleine Pfeil in die andere Richtung zeigte; negativ: schneller. ${RPR_MASKED_COMPLETE.de}`,
            unit: "ms"
        },
        effectVisible: {
            en: `rtVisI minus rtVisC, whole milliseconds: the same effect ${RPR_CONDITION.v.en}. Positive: slower when the small arrow pointed the other way. Only when both masked effects have a value and both medians without a mask exist; empty otherwise.`,
            de: `rtVisI minus rtVisC, in ganzen Millisekunden: derselbe Effekt ${RPR_CONDITION.v.de}. Positiv: langsamer, wenn der kleine Pfeil in die andere Richtung zeigte. Nur, wenn beide Effekte mit Maske einen Wert haben und beide Mediane ohne Maske vorliegen; sonst leer.`,
            unit: "ms"
        },
        rtVisC: rprCellMedian("v", true, 6, 12),
        rtVisI: rprCellMedian("v", false, 6, 12),
        rtShortC: rprCellMedian("k", true, 22, 36),
        rtShortI: rprCellMedian("k", false, 22, 36),
        rtLongC: rprCellMedian("l", true, 22, 36),
        rtLongI: rprCellMedian("l", false, 22, 36),
        validByCell: {
            en: "Number of valid main trials per cell (valid as in rtVisC), six numbers joined by \"|\" in the order vC|vI|kC|kI|lC|lI (v without a mask, k mask with target, l mask before target; C compatible, I incompatible), for example \"12|11|34|35|33|36\".",
            de: "Anzahl der gültigen Hauptdurchgänge je Zelle (gültig wie bei rtVisC), sechs Zahlen mit \"|\" verbunden in der Reihenfolge vC|vI|kC|kI|lC|lI (v ohne Maske, k Maske mit Ziel, l Maske vor Ziel; C kompatibel, I inkompatibel), zum Beispiel \"12|11|34|35|33|36\"."
        },
        statusByCell: {
            en: "The outcome of the main trials per cell: per cell five counts joined by \"|\" in the order v|f|a|s|t, the six cells joined by \";\" in the order vC;vI;kC;kI;lC;lI. v valid; f the other direction; a too early (an answer before the large arrow or under 150 ms after it); s too slow (no answer within 1500 ms after the large arrow, or one after 1500 ms before the window closed at the next frame); t technical (h, w, z and u together, see technicalByCause). A trial gets the first status that applies in the order technical, a, s, f, v.",
            de: "Das Ergebnis der Hauptdurchgänge je Zelle: je Zelle fünf Anzahlen mit \"|\" verbunden in der Reihenfolge v|f|a|s|t, die sechs Zellen mit \";\" verbunden in der Reihenfolge vC;vI;kC;kI;lC;lI. v gültig; f die andere Richtung; a zu früh (eine Antwort vor dem großen Pfeil oder unter 150 ms danach); s zu langsam (keine Antwort innerhalb von 1500 ms nach dem großen Pfeil, oder eine nach 1500 ms, bevor das Fenster mit dem nächsten Bild schloss); t technisch (h, w, z und u zusammen, siehe technicalByCause). Ein Durchgang erhält den ersten zutreffenden Status in der Reihenfolge technisch, a, s, f, v."
        },
        idByCell: {
            en: `The identification part after the main part (24 trials: which way did the small arrow point?): per cell \"correct/answered\" joined by \"|\" in the order vC|vI|kC|kI|lC|lI, for example \"4/4|3/4|2/4|3/4|2/4|1/4\". Answered: an answer within 4000 ms after the question and no technical interruption; correct: the answer gave the small arrow's direction. ${RPR_ID_COMPLETE.en}`,
            de: `Der Erkennungsteil nach dem Hauptteil (24 Durchgänge: In welche Richtung zeigte der kleine Pfeil?): je Zelle \"richtig/beantwortet\" mit \"|\" verbunden in der Reihenfolge vC|vI|kC|kI|lC|lI, zum Beispiel \"4/4|3/4|2/4|3/4|2/4|1/4\". Beantwortet: eine Antwort innerhalb von 4000 ms nach der Frage und keine technische Störung; richtig: Die Antwort gab die Richtung des kleinen Pfeils an. ${RPR_ID_COMPLETE.de}`
        },
        idPctByCondition: {
            en: `Share of correct answers in the identification part per condition (answered as in idByCell), whole percent, joined by \"|\" in the order v|k|l; \"x\" for a condition with fewer than 6 answered trials (of 8). ${RPR_ID_COMPLETE.en}`,
            de: `Anteil richtiger Antworten im Erkennungsteil je Bedingung (beantwortet wie bei idByCell), ganze Prozent, mit \"|\" verbunden in der Reihenfolge v|k|l; \"x\" für eine Bedingung mit weniger als 6 beantworteten Durchgängen (von 8). ${RPR_ID_COMPLETE.de}`
        },
        idMaskedPct: {
            en: `Share of correct answers in the identification part over both masked conditions (k and l together), in percent (whole number). Empty with fewer than 12 answered trials (of 16). ${RPR_ID_COMPLETE.en}`,
            de: `Anteil richtiger Antworten im Erkennungsteil über beide Bedingungen mit Maske (k und l zusammen), in Prozent (ganze Zahl). Leer bei weniger als 12 beantworteten Durchgängen (von 16). ${RPR_ID_COMPLETE.de}`,
            unit: "percent"
        },
        earlyPresses: {
            en: "Number of presses during the fixation cross of the main trials and before the question of the identification trials; they are ignored. The practice does not count.",
            de: "Anzahl der Tastendrücke während des Fixationskreuzes der Hauptdurchgänge und vor der Frage der Erkennungsdurchgänge; sie werden nicht gewertet. Die Übung zählt nicht.",
            unit: "count"
        },
        inputMethods: {
            en: "Number of main trials with an answer per input method, as \"key|touch|mouse|pen|assistive\"; every main trial with an answer counts once, whatever its status. Since November 2026 an activation by assistive technology is recorded as a key press; the fifth number is then 0.",
            de: "Anzahl der Hauptdurchgänge mit Antwort je Eingabeart, als \"key|touch|mouse|pen|assistive\" (Taste, Touch, Maus, Stift, assistive Eingabe); jeder Hauptdurchgang mit Antwort zählt einmal, gleich mit welchem Status. Seit November 2026 wird eine Auslösung durch Hilfstechnik als Tastendruck aufgezeichnet; die fünfte Zahl ist dann 0."
        },
        practiceCorrect: {
            en: "Number of valid trials in the practice round and in the repeat round, as \"first|second\" (12 trials each), \"x\" for a round that did not run, for example \"10|x\". A practice trial voided by h, w or z was shown again; the last attempt at each place counts.",
            de: "Anzahl der gültigen Durchgänge in der Übungsrunde und in der Wiederholungsrunde, als \"erste|zweite\" (je 12 Durchgänge), \"x\" für eine Runde, die nicht stattfand, zum Beispiel \"10|x\". Ein Übungsdurchgang mit h, w oder z wurde erneut gezeigt; es zählt der letzte Versuch an jeder Stelle."
        },
        technicalByCause: {
            en: "Number of main trials voided by a technical cause, as \"h|w|z|u\": h the page was hidden, w another window took the focus, z the window size, zoom, orientation or the stage changed (each from the fixation cross to the end of the trial), u irregular frames (a frame interval over 1.5 median frames while the small arrow or the step after it was shown, or one of the two more than one frame longer or shorter than planned). Such a trial is not repeated.",
            de: "Anzahl der Hauptdurchgänge mit technischer Störung, als \"h|w|z|u\": h Seite verborgen, w ein anderes Fenster hat den Fokus übernommen, z Fenstergröße, Zoom, Ausrichtung oder Bühne geändert (jeweils vom Fixationskreuz bis zum Ende des Durchgangs), u unregelmäßige Bilder (ein Bildabstand über 1,5 mittleren Bildern, während der kleine Pfeil oder der Schritt danach gezeigt wurde, oder einer der beiden mehr als ein Bild länger oder kürzer als geplant). Ein solcher Durchgang wird nicht wiederholt."
        },
        frameMs: {
            en: "The measured duration of one screen frame per part (median, milliseconds, three decimals), as \"practice|block1|block2|id\". The frames are measured before each part and again after every pause; given is the last measurement, or \"old>new\" when the frame plan changed within the part (with several changes the first and the last). A measurement refused for fewer than 50 frames per second stands only where the part has no other one. \"x\" for a part without a measurement or a measurement without a value.",
            de: "Die gemessene Dauer eines Bildschirmbilds je Teil (Median, Millisekunden, drei Nachkommastellen), als \"Übung|Block 1|Block 2|Erkennung\". Gemessen wird vor jedem Teil und nach jeder Pause erneut; angegeben ist die letzte Messung, oder \"alt>neu\", wenn sich der Bildplan im Teil änderte (bei mehreren Änderungen der erste und der letzte). Eine wegen weniger als 50 Bildern pro Sekunde abgelehnte Messung steht nur, wo der Teil keine andere hat. \"x\" für einen Teil ohne Messung oder eine Messung ohne Wert."
        },
        framePlan: {
            en: "The frame plan per part, in the same order and with the same \"old>new\" rule, as \"R:P,M\": R the standard refresh rate the measurement was matched to (50, 60, 75, 90, 100, 120, 144, 165 or 240 Hz, within 2%; \"x\" without one), P the frames of the small arrow (1/30 s), M the frames of the mask, of the empty field and of the large arrow (1/10 s each), for example \"60:2,6\". \"x\" for a part without a measurement.",
            de: "Der Bildplan je Teil, in derselben Reihenfolge und mit derselben Regel \"alt>neu\", als \"R:P,M\": R die Standard-Bildrate, der die Messung zugeordnet wurde (50, 60, 75, 90, 100, 120, 144, 165 oder 240 Hz, innerhalb von 2 %; \"x\" ohne), P die Bilder des kleinen Pfeils (1/30 s), M die Bilder der Maske, des leeren Felds und des großen Pfeils (je 1/10 s), zum Beispiel \"60:2,6\". \"x\" für einen Teil ohne Messung."
        },
        primeMsMedian: {
            en: "Median measured duration of the small arrow (from its frame to the next step's frame) over the main trials without a technical cause, milliseconds with one decimal. Empty without such a measurement.",
            de: "Median der gemessenen Dauer des kleinen Pfeils (von seinem Bild bis zum Bild des nächsten Schritts) über die Hauptdurchgänge ohne technische Störung, Millisekunden mit einer Nachkommastelle. Leer ohne solche Messung.",
            unit: "ms"
        },
        maskMsMedian: {
            en: "The same median for the step after the small arrow: the empty field (without a mask), the mask together with the large arrow (mask with target) or the mask alone (mask before target).",
            de: "Derselbe Median für den Schritt nach dem kleinen Pfeil: das leere Feld (ohne Maske), die Maske zusammen mit dem großen Pfeil (Maske mit Ziel) oder die Maske allein (Maske vor Ziel).",
            unit: "ms"
        },
        soaMeasuredMedians: {
            en: "Per condition the median measured interval from the small arrow's frame to the large arrow's frame, over the main trials without a technical cause, milliseconds with one decimal, joined by \"|\" in the order v|k|l; \"x\" without such a trial.",
            de: "Je Bedingung der Median des gemessenen Abstands vom Bild des kleinen Pfeils bis zum Bild des großen Pfeils, über die Hauptdurchgänge ohne technische Störung, Millisekunden mit einer Nachkommastelle, mit \"|\" verbunden in der Reihenfolge v|k|l; \"x\" ohne solchen Durchgang."
        },
        irregularNotices: {
            en: "Number of times the notice of an irregular display was shown after a frame measurement: the measurement had at least 3 frame intervals over 1.5 median frames, or (before a new part) at least 25% of the trials of the part before were voided by a technical cause.",
            de: "Wie oft nach einer Bildmessung der Hinweis auf eine unregelmäßige Anzeige erschien: Die Messung hatte mindestens 3 Bildabstände über 1,5 mittleren Bildern, oder (vor einem neuen Teil) mindestens 25 % der Durchgänge des Teils davor hatten eine technische Störung.",
            unit: "count"
        },
        slowDisplayCount: {
            en: "Number of frame measurements refused because the display showed fewer than 50 frames per second (below 49.5) or gave no value. After a refusal the part did not start at once: the student could measure again with \"Try again\" (every refused measurement counts here) or leave the part out with \"Skip today\", so a value above 0 does not mean that a part was left out.",
            de: "Anzahl der Bildmessungen, die abgelehnt wurden, weil die Anzeige weniger als 50 Bilder pro Sekunde zeigte (unter 49,5) oder keinen Wert ergab. Nach einer Ablehnung startete der Teil nicht sofort: Die Person konnte mit \"Erneut versuchen\" noch einmal messen (jede abgelehnte Messung zählt hier) oder den Teil mit \"Heute überspringen\" auslassen; ein Wert über 0 heißt also nicht, dass ein Teil ausfiel.",
            unit: "count"
        },
        mainTrials: {
            en: "Number of main trials recorded in both blocks, whatever their outcome (voided trials count and are not repeated); 168 for a complete main part. The identification trials do not count.",
            de: "Anzahl der aufgezeichneten Hauptdurchgänge in beiden Blöcken, gleich mit welchem Ergebnis (gestörte Durchgänge zählen mit und werden nicht wiederholt); 168 bei vollständigem Hauptteil. Die Erkennungsdurchgänge zählen nicht.",
            unit: "count"
        },
        trials1: {
            en: "Block 1, trials 1 to 28 in the order shown, one token per trial, separated by \";\". A token is <condition><compatibility><direction><place><answer><status><input><time>: condition v without a mask, k mask with target, l mask before target; compatibility c compatible or i incompatible; the large arrow's direction l left or r right; its place a above or b below the middle; the answer l or r (\"-\" for none); the status as in statusByCell, with the technical causes h, w, z, u as in technicalByCause; the input k key, t touch, m mouse, p pen, x assistive (\"-\" none); the reaction time from the large arrow's first frame in whole milliseconds (at most 9999), \"x\" without an answer or for one before the large arrow. Example: \"kclalvk512\". Empty when the block has no such trials. Since November 2026 the input x no longer occurs: an activation by assistive technology is recorded as k.",
            de: "Block 1, Durchgänge 1 bis 28 in der gezeigten Reihenfolge, ein Kürzel je Durchgang, getrennt durch \";\". Ein Kürzel ist <Bedingung><Kompatibilität><Richtung><Ort><Antwort><Status><Eingabe><Zeit>: Bedingung v ohne Maske, k Maske mit Ziel, l Maske vor Ziel; Kompatibilität c kompatibel oder i inkompatibel; die Richtung des großen Pfeils l links oder r rechts; sein Ort a über oder b unter der Mitte; die Antwort l oder r (\"-\" für keine); der Status wie bei statusByCell, mit den technischen Ursachen h, w, z, u wie bei technicalByCause; die Eingabe k Taste, t Touch, m Maus, p Stift, x assistiv (\"-\" keine); die Antwortzeit ab dem ersten Bild des großen Pfeils in ganzen Millisekunden (höchstens 9999), \"x\" ohne Antwort oder für eine Antwort vor dem großen Pfeil. Beispiel: \"kclalvk512\". Leer, wenn der Block keine solchen Durchgänge hat. Seit November 2026 kommt die Eingabe x nicht mehr vor: Eine Auslösung durch Hilfstechnik wird als k aufgezeichnet."
        },
        trials2: rprTrialString(1, 29, 56),
        trials3: rprTrialString(1, 57, 84),
        trials4: rprTrialString(2, 1, 28),
        trials5: rprTrialString(2, 29, 56),
        trials6: rprTrialString(2, 57, 84),
        trialsPractice: {
            en: "The trials of the last practice round that ran (the repeat round if there was one, else the first), coded as in trials1; of a trial shown again only the last attempt. Empty without practice trials.",
            de: "Die Durchgänge der letzten Übungsrunde, die stattfand (die Wiederholungsrunde, falls es sie gab, sonst die erste), codiert wie in trials1; von einem erneut gezeigten Durchgang nur der letzte Versuch. Leer ohne Übungsdurchgänge."
        },
        trialsId: {
            en: "The identification trials in the order shown, one token per trial, separated by \";\", coded as in trials1 except: the third letter is the small arrow's direction (l or r), the status is v (answered within 4000 ms), s (no answer in time) or a technical cause h, w, z, u, and the time runs from the question. Empty without identification trials.",
            de: "Die Erkennungsdurchgänge in der gezeigten Reihenfolge, ein Kürzel je Durchgang, getrennt durch \";\", codiert wie in trials1 mit diesen Unterschieden: Der dritte Buchstabe ist die Richtung des kleinen Pfeils (l oder r), der Status ist v (innerhalb von 4000 ms beantwortet), s (keine Antwort in der Zeit) oder eine technische Ursache h, w, z, u, und die Zeit läuft ab der Frage. Leer ohne Erkennungsdurchgänge."
        },
        seed: {
            en: "The number the run's trial plan was drawn from (practice rounds, both blocks, the identification part and the masks of the trials); with generatorVersion the plan can be drawn again. Empty only when the run left no end record.",
            de: "Die Zahl, aus der der Plan der Durchgänge gezogen wurde (Übungsrunden, beide Blöcke, der Erkennungsteil und die Masken der Durchgänge); mit generatorVersion lässt sich der Plan erneut ziehen. Leer nur, wenn der Durchlauf keinen Abschlussdatensatz hinterließ."
        },
        generatorVersion: {
            en: "The version of the rule that draws the trial plan from the seed: \"rpr-gen-1\".",
            de: "Die Version der Regel, die den Plan der Durchgänge aus dem seed zieht: \"rpr-gen-1\"."
        },
        materialVersion: {
            en: "The version of the material: \"rpr-lines-1\", the double arrows and the 24 line masks drawn by the app, without text.",
            de: "Die Version des Materials: \"rpr-lines-1\", die von der App gezeichneten Doppelpfeile und 24 Strichmuster, ohne Text."
        },
        uiLanguage: {
            en: "\"de\" when the task ran with the German interface, \"en\" for every other interface language; fixed at the start of the run.",
            de: "\"de\", wenn die Aufgabe mit der deutschen Oberfläche lief, \"en\" für jede andere Oberflächensprache; zu Beginn des Durchlaufs festgelegt."
        },
        devicePixelRatio: {
            en: "The browser's device pixel ratio at the end of the run, up to three decimals.",
            de: "Das Verhältnis von Geräte- zu CSS-Pixeln (devicePixelRatio) des Browsers am Ende des Durchlaufs, bis zu drei Nachkommastellen."
        },
        durationSec: {
            en: "Time from the task's start screen to the end of the run, whole seconds.",
            de: "Zeit vom Startbildschirm der Aufgabe bis zum Ende des Durchlaufs, in ganzen Sekunden."
        },
        skipped: {
            en: "true when the task was skipped on the start screen, or with \"Skip today\" after a frame measurement before the practice or a block was refused (fewer than 50 frames per second); else false. A skip before block 2 keeps the trials of block 1 in the trial columns.",
            de: "true, wenn die Aufgabe auf dem Startbildschirm übersprungen wurde oder mit \"Heute überspringen\", nachdem eine Bildmessung vor der Übung oder einem Block abgelehnt wurde (weniger als 50 Bilder pro Sekunde); sonst false. Ein Überspringen vor Block 2 lässt die Durchgänge von Block 1 in den Spalten der Durchgänge."
        },
        endedEarly: {
            en: "true when the run was ended early with \"End task\" and the confirmation, or with \"Skip today\" after a refused frame measurement before the identification part; else false.",
            de: "true, wenn der Durchlauf mit \"Aufgabe beenden\" und der Bestätigung vorzeitig beendet wurde oder mit \"Heute überspringen\" nach einer abgelehnten Bildmessung vor dem Erkennungsteil; sonst false."
        },
        abortPhase: {
            en: "Where the run was ended early or skipped for today: \"practice\" (the practice or the screen after it), \"block1\", \"pause\" (between the blocks), \"block2\" or \"id\" (the identification part or the screen before it). Empty when the run went to the end or was skipped on the start screen.",
            de: "Wo der Durchlauf vorzeitig beendet oder für heute übersprungen wurde: \"practice\" (die Übung oder der Bildschirm danach), \"block1\", \"pause\" (zwischen den Blöcken), \"block2\" oder \"id\" (der Erkennungsteil oder der Bildschirm davor). Leer, wenn der Durchlauf bis zum Ende lief oder auf dem Startbildschirm übersprungen wurde."
        },
        repeat: {
            en: "true when block 1 of this task had already been started on this device in the same session run (a second run), else false.",
            de: "true, wenn auf diesem Gerät im selben Sitzungsdurchlauf Block 1 dieser Aufgabe schon einmal begonnen wurde (ein zweiter Durchlauf), sonst false."
        },
        effectReason: {
            en: "Why the masked effects are empty: \"skipped\" (skipped on the start screen), \"displayTooSlow\" (skipped for today because the display was too slow), \"endedEarly\" (ended before the end of block 2), \"tooFew\" (the main part is incomplete, or a masked cell has fewer than 22 valid trials). Empty when both masked effects have a value (effectVisible can still be empty); an end in the identification part keeps the effects.",
            de: "Warum die Effekte mit Maske leer sind: \"skipped\" (auf dem Startbildschirm übersprungen), \"displayTooSlow\" (für heute übersprungen, weil die Anzeige zu langsam war), \"endedEarly\" (vor dem Ende von Block 2 beendet), \"tooFew\" (der Hauptteil ist unvollständig, oder eine Zelle mit Maske hat weniger als 22 gültige Durchgänge). Leer, wenn beide Effekte mit Maske einen Wert haben (effectVisible kann trotzdem leer sein); ein Ende im Erkennungsteil behält die Effekte."
        },
        qualityExclude: {
            en: "true when the run is a repeat, was skipped (also for today) or was ended before the end of block 2; else false. An end in the identification part keeps the run in the class result. Such a run stays in the file but out of the class result.",
            de: "true, wenn der Durchlauf eine Wiederholung ist, übersprungen wurde (auch für heute) oder vor dem Ende von Block 2 beendet wurde; sonst false. Ein Ende im Erkennungsteil hält den Durchlauf im Klassenergebnis. Ein solcher Durchlauf bleibt in der Datei, aber aus dem Klassenergebnis."
        },
        suspectCount: {
            en: "Always 0: this task does not fill the platform's count of too fast responses; status a in the trial columns marks answers under 150 ms.",
            de: "Immer 0: Diese Aufgabe füllt die Zählung zu schneller Antworten der Plattform nicht; Status a in den Spalten der Durchgänge kennzeichnet Antworten unter 150 ms."
        },
        timeoutRate: {
            en: "Always 0: this task does not fill the platform's timeout rate; status s in the trial columns marks trials without an answer in time.",
            de: "Immer 0: Diese Aufgabe füllt die Rate der Zeitüberschreitungen der Plattform nicht; Status s in den Spalten der Durchgänge kennzeichnet Durchgänge ohne Antwort in der Zeit."
        }
    }
}

// --- semantic_priming --------------------------------------------------------------

const SPM_TEST = {
    en: "Test trials only; the practice does not count.",
    de: "Nur Testdurchgänge; die Übung zählt nicht."
}

const SPM_USABLE = {
    en: "Usable: a correct \"word\" answer to a word target, 200 to 1500 ms after the target appeared, on a test trial that was not voided by a hidden page, and the trial before it in the same block (voided trials skipped) was not an error (a wrong answer, no answer in time or an answer under 200 ms).",
    de: "Verwertbar: eine richtige Antwort \"Wort\" auf ein Wort als Ziel, 200 bis 1500 ms nach dem Erscheinen des Ziels, in einem Testdurchgang, der nicht durch eine verborgene Seite ungültig wurde, und der Durchgang davor im selben Block (ungültige übersprungen) war kein Fehler (falsche Antwort, keine Antwort in der Zeit oder Antwort unter 200 ms)."
}

const SPM_ERROR = {
    en: "An error is a wrong answer, no answer within 1500 ms or an answer under 200 ms; test trials voided by a hidden page are left out.",
    de: "Ein Fehler ist eine falsche Antwort, keine Antwort innerhalb von 1500 ms oder eine Antwort unter 200 ms; Testdurchgänge, die durch eine verborgene Seite ungültig wurden, zählen nicht."
}

function spmAccuracy(condition: { en: string; de: string }): ColumnDescription {
    return {
        en: `Accuracy, ${condition.en}: the share of the test trials answered without an error, in percent with one decimal. ${SPM_ERROR.en} Empty without such trials.`,
        de: `Trefferquote, ${condition.de}: Anteil der Testdurchgänge ohne Fehler, in Prozent mit einer Nachkommastelle. ${SPM_ERROR.de} Leer ohne solche Durchgänge.`,
        unit: "percent"
    }
}

const SEMANTIC_PRIMING: TaskColumnDescriptions = {
    version: "1.0",
    source: { file: "semanticPrimingLogic.ts", functions: ["computeSemanticPrimingSummary", "percentOrNull", "isError"], fingerprint: "2a524532" },
    columns: {
        relatedRt: {
            en: `Mean reaction time (not the median) for word targets after a related first word, over the usable answers, whole milliseconds. ${SPM_USABLE.en} Empty without such an answer.`,
            de: `Mittelwert (nicht der Median) der Antwortzeit für Wörter als Ziel nach einem verwandten ersten Wort, über die verwertbaren Antworten, in ganzen Millisekunden. ${SPM_USABLE.de} Leer ohne solche Antwort.`,
            unit: "ms"
        },
        unrelatedRt: {
            en: "The same mean for word targets after an unrelated first word.",
            de: "Derselbe Mittelwert für Wörter als Ziel nach einem unverwandten ersten Wort.",
            unit: "ms"
        },
        primingEffect: {
            en: "unrelatedRt minus relatedRt, whole milliseconds: the priming effect. Positive: words were recognised faster after a related first word. Empty whenever effectReason has a value.",
            de: "unrelatedRt minus relatedRt, in ganzen Millisekunden: der Priming-Effekt. Positiv: Wörter wurden nach einem verwandten ersten Wort schneller erkannt. Leer, sobald effectReason einen Wert hat.",
            unit: "ms"
        },
        effectReason: {
            en: "Why primingEffect is empty, the first that applies: \"practiceFailed\" (two practice rounds, each with fewer than 10 of 12 correct, so the run ended without the test), \"skipped\" (\"Skip today\" at the start or after a first practice round with fewer than 10 correct, or no test trial), \"tooFewTrials\" (fewer than 12 usable answers after related or after unrelated first words, see validRelatedRts), \"lowAccuracy\" (accuracy under 80% or empty). Empty when the effect has a value.",
            de: "Warum primingEffect leer ist, der erste zutreffende Grund: \"practiceFailed\" (zwei Übungsrunden mit je weniger als 10 von 12 richtig, der Durchlauf endete ohne Test), \"skipped\" (\"Heute auslassen\" zu Beginn oder nach einer ersten Übungsrunde mit weniger als 10 richtig, oder kein Testdurchgang), \"tooFewTrials\" (weniger als 12 verwertbare Antworten nach verwandten oder nach unverwandten ersten Wörtern, siehe validRelatedRts), \"lowAccuracy\" (accuracy unter 80 % oder leer). Leer, wenn der Effekt einen Wert hat."
        },
        accuracy: spmAccuracy({ en: "all test trials", de: "alle Testdurchgänge" }),
        accRelated: spmAccuracy({ en: "word targets after a related first word", de: "Wörter als Ziel nach einem verwandten ersten Wort" }),
        accUnrelated: spmAccuracy({ en: "word targets after an unrelated first word", de: "Wörter als Ziel nach einem unverwandten ersten Wort" }),
        accNonword: spmAccuracy({ en: "nonword targets", de: "Nichtwörter als Ziel" }),
        validRelatedRts: {
            en: `Number of usable answers after a related first word (the answers relatedRt is taken over). ${SPM_USABLE.en}`,
            de: `Anzahl der verwertbaren Antworten nach einem verwandten ersten Wort (die Antworten, über die relatedRt gebildet wird). ${SPM_USABLE.de}`,
            unit: "count"
        },
        validUnrelatedRts: {
            en: "The same number after an unrelated first word.",
            de: "Dieselbe Anzahl nach einem unverwandten ersten Wort.",
            unit: "count"
        },
        testTrials: {
            en: "Number of test trials recorded, voided ones included (a voided test target is not shown again); 96 for a full run.",
            de: "Anzahl der aufgezeichneten Testdurchgänge, ungültige eingeschlossen (ein ungültiges Testziel wird nicht erneut gezeigt); 96 bei einem vollständigen Durchlauf.",
            unit: "count"
        },
        wrongCount: {
            en: `Number of test trials answered with the wrong key in time and not under 200 ms; trials voided by a hidden page are left out. ${SPM_TEST.en}`,
            de: `Anzahl der Testdurchgänge, die in der Zeit und nicht unter 200 ms mit der falschen Taste beantwortet wurden; durch eine verborgene Seite ungültige Durchgänge zählen nicht. ${SPM_TEST.de}`,
            unit: "count"
        },
        timeoutCount: {
            en: `Number of test trials without an answer within 1500 ms after the target appeared (a later answer counts as none); trials voided by a hidden page are left out. Empty when no test trial was run.`,
            de: `Anzahl der Testdurchgänge ohne Antwort innerhalb von 1500 ms nach dem Erscheinen des Ziels (eine spätere Antwort zählt als keine); durch eine verborgene Seite ungültige Durchgänge zählen nicht. Leer, wenn kein Testdurchgang lief.`,
            unit: "count"
        },
        prematureCount: {
            en: `Number of test trials answered under 200 ms after the target appeared, right or wrong (they count as errors); trials voided by a hidden page are left out. ${SPM_TEST.en}`,
            de: `Anzahl der Testdurchgänge, die unter 200 ms nach dem Erscheinen des Ziels beantwortet wurden, richtig oder falsch (sie zählen als Fehler); durch eine verborgene Seite ungültige Durchgänge zählen nicht. ${SPM_TEST.de}`,
            unit: "count"
        },
        invalidCount: {
            en: "Number of test trials voided because the page was hidden between the fixation cross and the answer; they are left out of every other count.",
            de: "Anzahl der Testdurchgänge, die ungültig wurden, weil die Seite zwischen Fixationskreuz und Antwort verborgen war; sie zählen in keiner anderen Anzahl.",
            unit: "count"
        },
        primeMsMedian: {
            en: "Median measured time from the first word's appearance to the target's (planned: 200 ms), whole milliseconds, over the test trials in which the target appeared. Empty without such a trial.",
            de: "Median der gemessenen Zeit vom Erscheinen des ersten Worts bis zum Erscheinen des Ziels (geplant: 200 ms), in ganzen Millisekunden, über die Testdurchgänge, in denen das Ziel erschien. Leer ohne solchen Durchgang.",
            unit: "ms"
        },
        version: {
            en: "The material list: 1 (half A of the related pairs shown as related, half B with unrelated first words) or 2 (the other way round). Assigned by the server, balanced across the class; without an assignment drawn at random for the browser tab. Empty without the run's end record.",
            de: "Die Materialliste: 1 (Hälfte A der verwandten Paare als verwandt gezeigt, Hälfte B mit unverwandten ersten Wörtern) oder 2 (umgekehrt). Vom Server zugeteilt, über die Klasse ausgeglichen; ohne Zuteilung für den Browser-Tab zufällig gezogen. Leer ohne Abschlussdatensatz des Durchlaufs."
        },
        practiceRounds: {
            en: "Number of practice rounds started (0 to 2; 12 trials each).",
            de: "Anzahl der begonnenen Übungsrunden (0 bis 2; je 12 Durchgänge).",
            unit: "count"
        },
        practicePassed: {
            en: "true when a practice round had at least 10 correct answers and the run was not skipped, else false.",
            de: "true, wenn eine Übungsrunde mindestens 10 richtige Antworten hatte und der Durchlauf nicht übersprungen wurde, sonst false."
        },
        suspectCount: {
            en: "Number of test trials answered under 200 ms (the same as prematureCount); trials voided by a hidden page are left out.",
            de: "Anzahl der Testdurchgänge mit einer Antwort unter 200 ms (dasselbe wie prematureCount); durch eine verborgene Seite ungültige Durchgänge zählen nicht.",
            unit: "count"
        },
        timeoutRate: {
            en: "Share of the test trials without an answer within 1500 ms, in percent (whole number), over the test trials not voided by a hidden page; 0 without such trials.",
            de: "Anteil der Testdurchgänge ohne Antwort innerhalb von 1500 ms, in Prozent (ganze Zahl), über die nicht durch eine verborgene Seite ungültigen Testdurchgänge; 0 ohne solche Durchgänge.",
            unit: "percent"
        }
    }
}

// --- redundant_target --------------------------------------------------------------

const RTE_SCORED = {
    en: "Scored trials only; the practice trials do not count.",
    de: "Nur gewertete Durchgänge; die Übungsdurchgänge zählen nicht."
}

const RTE_VALID = {
    en: "Valid: a response within the session's response window (1500 ms by default, from the dot's onset) and not sooner than 100 ms after the onset; a press before the dot does not make the later response invalid.",
    de: "Gültig: eine Antwort innerhalb des Antwortfensters der Sitzung (Standard 1500 ms ab dem Erscheinen des Punkts) und nicht früher als 100 ms danach; ein Tastendruck vor dem Punkt macht die spätere Antwort nicht ungültig."
}

function rteSideMedian(side: { en: string; de: string }): ColumnDescription {
    return {
        en: `Median reaction time on trials with ${side.en}, over the valid responses, whole milliseconds. ${RTE_VALID.en} ${RTE_SCORED.en} Empty without a valid response.`,
        de: `Median der Reaktionszeit in Durchgängen mit ${side.de}, über die gültigen Antworten, in ganzen Millisekunden. ${RTE_VALID.de} ${RTE_SCORED.de} Leer ohne gültige Antwort.`,
        unit: "ms"
    }
}

const REDUNDANT_TARGET: TaskColumnDescriptions = {
    version: "1.1",
    source: { file: "redundantTargetLogic.ts", functions: ["computeRedundantTargetSummary", "percentOrNull"], fingerprint: "7bba628a" },
    columns: {
        redundancyGain: {
            en: "rtSingle minus rtRedundant, whole milliseconds: the redundancy gain. Positive: faster with two dots than with one. Empty when one of the two is missing.",
            de: "rtSingle minus rtRedundant, in ganzen Millisekunden: der Redundanzgewinn. Positiv: mit zwei Punkten schneller als mit einem. Leer, wenn einer der beiden Werte fehlt.",
            unit: "ms"
        },
        rtSingle: {
            en: "The one-dot value: the mean of rtLeft and rtRight (each already rounded), rounded to whole milliseconds. Empty when one of the two is missing.",
            de: "Der Wert für einen Punkt: Mittelwert von rtLeft und rtRight (beide schon gerundet), auf ganze Millisekunden gerundet. Leer, wenn einer der beiden Werte fehlt.",
            unit: "ms"
        },
        rtRedundant: rteSideMedian({ en: "two dots (one on each side)", de: "zwei Punkten (je einer auf jeder Seite)" }),
        rtLeft: rteSideMedian({ en: "one dot on the left", de: "einem Punkt links" }),
        rtRight: rteSideMedian({ en: "one dot on the right", de: "einem Punkt rechts" }),
        gainVsFaster: {
            en: "The faster of rtLeft and rtRight minus rtRedundant, whole milliseconds: the gain against the faster side alone. Positive: two dots were faster than the faster side. Empty when one of the three is missing.",
            de: "Der schnellere Wert von rtLeft und rtRight minus rtRedundant, in ganzen Millisekunden: der Gewinn gegenüber der schnelleren Seite allein. Positiv: Zwei Punkte waren schneller als die schnellere Seite. Leer, wenn einer der drei Werte fehlt.",
            unit: "ms"
        },
        validSingle: {
            en: `Number of valid responses on trials with one dot, left and right together (the responses rtLeft and rtRight are taken over). ${RTE_SCORED.en}`,
            de: `Anzahl der gültigen Antworten in Durchgängen mit einem Punkt, links und rechts zusammen (die Antworten, über die rtLeft und rtRight gebildet werden). ${RTE_SCORED.de}`,
            unit: "count"
        },
        validRedundant: {
            en: `Number of valid responses on trials with two dots. ${RTE_SCORED.en}`,
            de: `Anzahl der gültigen Antworten in Durchgängen mit zwei Punkten. ${RTE_SCORED.de}`,
            unit: "count"
        },
        timeoutRate: {
            en: `Share of the trials with a dot without a response within the response window (misses), in percent (whole number); 0 without such trials. ${RTE_SCORED.en}`,
            de: `Anteil der Durchgänge mit Punkt ohne Antwort innerhalb des Antwortfensters (verpasst), in Prozent (ganze Zahl); 0 ohne solche Durchgänge. ${RTE_SCORED.de}`,
            unit: "percent"
        },
        falseAlarmRate: {
            en: `Share of the catch trials (no dot) with a response within the response window, in percent (whole number). Empty when the session has no catch trials. ${RTE_SCORED.en}`,
            de: `Anteil der Durchgänge ohne Punkt, in denen innerhalb des Antwortfensters gedrückt wurde, in Prozent (ganze Zahl). Leer, wenn die Sitzung keine Durchgänge ohne Punkt hat. ${RTE_SCORED.de}`,
            unit: "percent"
        },
        anticipations: {
            en: `Number of presses before the dot appeared (during the wait with the fixation cross; presses in the first 250 ms of a wait are ignored), summed over all scored trials, catch trials included. Each of the first two such presses of a trial restarts its wait with a new delay; later ones are only counted. A trial with such a press is not left out: the reaction time to its dot counts like any other.`,
            de: `Anzahl der Tastendrücke vor dem Erscheinen des Punkts (während der Wartezeit mit Fixationskreuz; Drücke in den ersten 250 ms einer Wartezeit werden nicht beachtet), summiert über alle gewerteten Durchgänge, auch die ohne Punkt. Die ersten zwei solchen Drücke eines Durchgangs starten seine Wartezeit jeweils mit neuer Dauer neu; weitere werden nur gezählt. Ein Durchgang mit einem solchen Druck fällt nicht heraus: Die Reaktionszeit auf seinen Punkt zählt wie jede andere.`,
            unit: "count"
        },
        suspectCount: {
            en: `Number of trials with a dot answered sooner than 100 ms after the dot's onset. ${RTE_SCORED.en}`,
            de: `Anzahl der Durchgänge mit Punkt, die früher als 100 ms nach dem Erscheinen des Punkts beantwortet wurden. ${RTE_SCORED.de}`,
            unit: "count"
        },
        timeoutWarning: {
            en: `true when more than 10% of the trials with a dot were missed (no response within the response window), else false. ${RTE_SCORED.en}`,
            de: `true, wenn mehr als 10 % der Durchgänge mit Punkt verpasst wurden (keine Antwort im Antwortfenster), sonst false. ${RTE_SCORED.de}`
        },
        suspectWarning: {
            en: `true when more than 10% of the scored trials (catch trials included) had an early response: a press before the dot, or a response sooner than 100 ms after it; else false.`,
            de: `true, wenn mehr als 10 % der gewerteten Durchgänge (auch die ohne Punkt) eine zu frühe Antwort hatten: einen Tastendruck vor dem Punkt oder eine Antwort früher als 100 ms danach; sonst false.`
        },
        qualityExclude: {
            en: "true when the run has trials with a dot and one of these holds, else false: for one kind of dot trial (left, right, two dots) fewer than half of its trials gave a valid response; with at least 4 catch trials, a response on at least half of them; an early response (as in suspectWarning) on more than half of the scored trials. Such a run stays in the file but out of the class result.",
            de: "true, wenn der Durchlauf Durchgänge mit Punkt hat und eines davon zutrifft, sonst false: Bei einer Art von Punktdurchgang (links, rechts, zwei Punkte) gab weniger als die Hälfte der Durchgänge eine gültige Antwort; bei mindestens 4 Durchgängen ohne Punkt wurde in mindestens der Hälfte davon gedrückt; eine zu frühe Antwort (wie bei suspectWarning) in mehr als der Hälfte der gewerteten Durchgänge. Ein solcher Durchlauf bleibt in der Datei, aber aus dem Klassenergebnis."
        }
    }
}

// --- snarc -------------------------------------------------------------------------

const SNARC_VALID = {
    en: "Valid: the correct side for the digit's parity under the part's assignment, a reaction time (from the digit's frame, rounded to whole milliseconds) of 200 to 1500 ms, and no technical fault.",
    de: "Gültig: die richtige Seite für die Parität der Ziffer unter der Zuordnung des Teils, eine Reaktionszeit (ab dem Bild der Ziffer, auf ganze Millisekunden gerundet) von 200 bis 1500 ms und keine technische Störung."
}

const SNARC_ALL_CELLS = {
    en: "Empty unless all 16 cells (8 digits x 2 sides) have at least 5 valid answers.",
    de: "Leer, außer alle 16 Zellen (8 Ziffern x 2 Seiten) haben mindestens 5 gültige Antworten."
}

function snarcDrt(digit: number): ColumnDescription {
    return {
        en: `dRT for the digit ${digit}: the cell median answered on the right minus the one answered on the left (see rtRight and rtLeft), one decimal. Positive: the digit was answered more slowly on the right. ${SNARC_ALL_CELLS.en}`,
        de: `dRT für die Ziffer ${digit}: der Median der Zelle mit Antwort rechts minus der mit Antwort links (siehe rtRight und rtLeft), eine Nachkommastelle. Positiv: Die Ziffer wurde rechts langsamer beantwortet. ${SNARC_ALL_CELLS.de}`,
        unit: "ms"
    }
}

function snarcTrialString(part: 1 | 2, first: number, last: number): ColumnDescription {
    return {
        en: `Part ${part}, main trials ${first} to ${last} in the order shown, coded as in trials1. Empty when the part has no such trials.`,
        de: `Teil ${part}, Hauptdurchgänge ${first} bis ${last} in der gezeigten Reihenfolge, codiert wie in trials1. Leer, wenn der Teil keine solchen Durchgänge hat.`
    }
}

const SNARC: TaskColumnDescriptions = {
    version: "1.0",
    source: {
        file: "snarcLogic.ts",
        functions: ["computeSnarcSummary", "snarcCells", "snarcCellValue", "snarcMainValues", "snarcSlopeOf", "snarcContrastOf", "snarcMarcOf", "snarcPracticeRound", "classifySnarcTrial", "buildSnarcTrialRecord", "snarcFrameFault", "snarcToken", "snarcMedian", "percentOf", "fixed", "whole"],
        fingerprint: "aa5ce143"
    },
    columns: {
        snarcSlope: {
            en: `The SNARC slope: the least-squares slope of the eight dRT values (drt1 to drt9) over the digit value, in milliseconds per number step, two decimals. Negative: the larger the digit, the faster the right side compared with the left (the SNARC direction). ${SNARC_ALL_CELLS.en}`,
            de: `Die SNARC-Steigung: Steigung der Regressionsgeraden (kleinste Quadrate) der acht dRT-Werte (drt1 bis drt9) über dem Ziffernwert, in Millisekunden je Zahlenschritt, zwei Nachkommastellen. Negativ: Je größer die Ziffer, desto schneller die rechte Seite gegenüber der linken (die SNARC-Richtung). ${SNARC_ALL_CELLS.de}`
        },
        snarcContrast: {
            en: `The mean dRT of the large digits 6 to 9 minus the mean dRT of the small digits 1 to 4, two decimals. Negative: the SNARC direction, as for the slope. ${SNARC_ALL_CELLS.en}`,
            de: `Mittleres dRT der großen Ziffern 6 bis 9 minus mittleres dRT der kleinen Ziffern 1 bis 4, zwei Nachkommastellen. Negativ: die SNARC-Richtung, wie bei der Steigung. ${SNARC_ALL_CELLS.de}`,
            unit: "ms"
        },
        marcContrast: {
            en: `The parity contrast (MARC): the mean dRT of the even digits 2, 4, 6, 8 minus the mean dRT of the odd digits 1, 3, 7, 9, two decimals. Negative: even digits relatively faster on the right, odd digits on the left. ${SNARC_ALL_CELLS.en}`,
            de: `Der Paritätskontrast (MARC): mittleres dRT der geraden Ziffern 2, 4, 6, 8 minus mittleres dRT der ungeraden Ziffern 1, 3, 7, 9, zwei Nachkommastellen. Negativ: gerade Ziffern rechts, ungerade links vergleichsweise schneller. ${SNARC_ALL_CELLS.de}`,
            unit: "ms"
        },
        drt1: snarcDrt(1),
        drt2: snarcDrt(2),
        drt3: snarcDrt(3),
        drt4: snarcDrt(4),
        drt6: snarcDrt(6),
        drt7: snarcDrt(7),
        drt8: snarcDrt(8),
        drt9: snarcDrt(9),
        rtLeft: {
            en: `The cell medians of the answers on the left (F or the left field): per digit the median reaction time of its valid main-trial answers on the left, in the digit order 1|2|3|4|6|7|8|9, one decimal, \"x\" for a cell with fewer than 5 valid answers (of 10); for example \"512.0|498.5|x|...\". ${SNARC_VALID.en}`,
            de: `Die Zellmediane der Antworten links (F oder das linke Feld): je Ziffer der Median der Reaktionszeit ihrer gültigen Antworten links in den Hauptdurchgängen, in der Ziffernreihenfolge 1|2|3|4|6|7|8|9, eine Nachkommastelle, \"x\" für eine Zelle mit weniger als 5 gültigen Antworten (von 10); zum Beispiel \"512.0|498.5|x|...\". ${SNARC_VALID.de}`
        },
        rtRight: {
            en: "The same for the answers on the right (J or the right field).",
            de: "Dasselbe für die Antworten rechts (J oder das rechte Feld)."
        },
        validByCell: {
            en: "Number of valid main-trial answers per cell, as eight counts for the left side in the digit order 1|2|3|4|6|7|8|9, then \"/\", then the eight counts for the right side, for example \"10|9|10|8|10|10|9|10/10|10|9|10|8|10|10|9\". Valid as in rtLeft; each cell has 10 trials.",
            de: "Anzahl der gültigen Antworten in den Hauptdurchgängen je Zelle, als acht Anzahlen für die linke Seite in der Ziffernreihenfolge 1|2|3|4|6|7|8|9, dann \"/\", dann die acht Anzahlen für die rechte Seite, zum Beispiel \"10|9|10|8|10|10|9|10/10|10|9|10|8|10|10|9\". Gültig wie bei rtLeft; jede Zelle hat 10 Durchgänge."
        },
        accuracyPct: {
            en: "Share of valid trials among the main trials with status v, e, a or s (technical faults left out), in percent with one decimal. Empty without such trials.",
            de: "Anteil gültiger Durchgänge an den Hauptdurchgängen mit Status v, e, a oder s (technische Störungen zählen nicht), in Prozent mit einer Nachkommastelle. Leer ohne solche Durchgänge.",
            unit: "percent"
        },
        accByBlock: {
            en: "The same share per part, whole percent, as \"part1|part2\", \"x\" for a part without such trials.",
            de: "Derselbe Anteil je Teil, ganze Prozent, als \"Teil1|Teil2\", \"x\" für einen Teil ohne solche Durchgänge."
        },
        medianRt: {
            en: `Median reaction time of all valid main-trial answers, whole milliseconds. ${SNARC_VALID.en} Empty without such an answer.`,
            de: `Median der Reaktionszeit aller gültigen Antworten der Hauptdurchgänge, in ganzen Millisekunden. ${SNARC_VALID.de} Leer ohne solche Antwort.`,
            unit: "ms"
        },
        rtByBlock: {
            en: "The same median per part, as \"part1|part2\", \"x\" for a part without a valid answer.",
            de: "Derselbe Median je Teil, als \"Teil1|Teil2\", \"x\" für einen Teil ohne gültige Antwort."
        },
        statusByBlock: {
            en: "The outcome of the main trials per part: eight counts joined by \"|\" in the order v|e|a|s|h|w|z|u, the two parts joined by \";\". v valid; e the wrong side; a too early (under 200 ms); s no answer within 1500 ms; h the page was hidden; w the window lost the focus; z the window size, zoom or orientation changed (h, w and z from the fixation cross to the end of the trial); u an irregular frame: the digit's first frame interval longer than 1.5 median frames (or, when the trial ended before that frame, an answer or time limit later than that). A trial gets the first status that applies in the order h, w or z, u, s, a, e, v.",
            de: "Das Ergebnis der Hauptdurchgänge je Teil: acht Anzahlen mit \"|\" verbunden in der Reihenfolge v|e|a|s|h|w|z|u, die beiden Teile mit \";\" verbunden. v gültig; e die falsche Seite; a zu früh (unter 200 ms); s keine Antwort innerhalb von 1500 ms; h Seite verborgen; w Fenster hat den Fokus verloren; z Fenstergröße, Zoom oder Ausrichtung geändert (h, w und z vom Fixationskreuz bis zum Ende des Durchgangs); u ein unregelmäßiges Bild: der erste Bildabstand der Ziffer länger als 1,5 mittlere Bilder (oder, wenn der Durchgang vor diesem Bild endete, eine Antwort oder das Zeitlimit später als das). Ein Durchgang erhält den ersten zutreffenden Status in der Reihenfolge h, w oder z, u, s, a, e, v."
        },
        inputMethods: {
            en: "Number of main-trial answers per input method, as \"key|touch|mouse|pen|assistive\"; a trial without an answer within 1500 ms does not count. Since November 2026 an activation by assistive technology is recorded as a key press; the fifth number is then 0.",
            de: "Anzahl der Antworten in den Hauptdurchgängen je Eingabeart, als \"key|touch|mouse|pen|assistive\" (Taste, Touch, Maus, Stift, assistive Eingabe); ein Durchgang ohne Antwort innerhalb von 1500 ms zählt nicht. Seit November 2026 wird eine Auslösung durch Hilfstechnik als Tastendruck aufgezeichnet; die fünfte Zahl ist dann 0."
        },
        pointerSharePct: {
            en: "Share of the main-trial answers given by mouse or pen (touch is not counted as a pointer), in percent (whole number). Empty without answers.",
            de: "Anteil der Antworten in den Hauptdurchgängen, die mit Maus oder Stift gegeben wurden (Touch zählt nicht als Zeigegerät), in Prozent (ganze Zahl). Leer ohne Antworten.",
            unit: "percent"
        },
        earlyPresses: {
            en: "Number of presses in the main trials from the fixation cross on but before the digit appeared; they are ignored.",
            de: "Anzahl der Tastendrücke in den Hauptdurchgängen ab dem Fixationskreuz, aber vor dem Erscheinen der Ziffer; sie werden nicht gewertet.",
            unit: "count"
        },
        windowBlurs: {
            en: "Number of times the browser window lost the focus outside a trial (during the preparation, between trials, on the screen after a practice, on the screen between the parts or while the question to end the task waited), over the whole run with the practice; only counted. A loss of focus during a trial voids that trial instead (status w).",
            de: "Wie oft das Browserfenster außerhalb eines Durchgangs den Fokus verlor (in der Vorbereitung, zwischen Durchgängen, auf dem Bildschirm nach einer Übung, auf dem Bildschirm zwischen den Teilen oder während die Frage zum Beenden wartete), über den ganzen Durchlauf mit der Übung; nur gezählt. Ein Fokusverlust während eines Durchgangs macht stattdessen diesen Durchgang ungültig (Status w).",
            unit: "count"
        },
        practiceCorrect: {
            en: "Number of valid trials in the last practice round begun, per part, as \"part1|part2\" (8 trials per round), \"x\" for a part without a practice round. Per place the last attempt not interrupted by h, w or z counts.",
            de: "Anzahl der gültigen Durchgänge in der zuletzt begonnenen Übungsrunde je Teil, als \"Teil1|Teil2\" (8 Durchgänge je Runde), \"x\" für einen Teil ohne Übungsrunde. Je Stelle zählt der letzte nicht durch h, w oder z unterbrochene Versuch."
        },
        practiceRounds: {
            en: "Number of practice rounds begun per part, as \"part1|part2\", each 0 to 2 (the practice can be repeated once per part).",
            de: "Anzahl der begonnenen Übungsrunden je Teil, als \"Teil1|Teil2\", je 0 bis 2 (die Übung kann je Teil einmal wiederholt werden)."
        },
        practiceInterruptions: {
            en: "Number of practice attempts interrupted by h, w or z (hidden page, loss of focus, change of size, zoom or orientation); such a practice trial was shown again.",
            de: "Anzahl der Übungsversuche, die durch h, w oder z unterbrochen wurden (verborgene Seite, Fokusverlust, Änderung von Größe, Zoom oder Ausrichtung); ein solcher Übungsdurchgang wurde erneut gezeigt.",
            unit: "count"
        },
        frameMs: {
            en: "The measured duration of one screen frame (median, milliseconds, two decimals) from the measurement that started each part's main block, as \"part1|part2\", for example \"16.67|16.67\". \"x\" when the measurement gave no value (the part then ran with 60 Hz frames) or the part was not reached.",
            de: "Die gemessene Dauer eines Bildschirmbilds (Median, Millisekunden, zwei Nachkommastellen) aus der Messung, mit der der Hauptblock jedes Teils begann, als \"Teil1|Teil2\", zum Beispiel \"16.67|16.67\". \"x\", wenn die Messung keinen Wert ergab (der Teil lief dann mit Bildern von 60 Hz) oder der Teil nicht erreicht wurde."
        },
        trials1: {
            en: "Part 1, main trials 1 to 40 in the order shown, one token per trial, separated by \";\". A token is <digit><side><status><input><RT>: the digit (1 to 9 without 5); the side answered L or R (\"-\" without an answer within 1500 ms); the status as in statusByBlock; the input k key, t touch, m mouse, p pen, x assistive (\"-\" none); the reaction time from the digit's frame in whole milliseconds (0 to 1500), \"x\" without an answer. Example: \"7Rvk532\". Empty when the part has no such trials. Since November 2026 the input x no longer occurs: an activation by assistive technology is recorded as k.",
            de: "Teil 1, Hauptdurchgänge 1 bis 40 in der gezeigten Reihenfolge, ein Kürzel je Durchgang, getrennt durch \";\". Ein Kürzel ist <Ziffer><Seite><Status><Eingabe><RT>: die Ziffer (1 bis 9 ohne 5); die geantwortete Seite L oder R (\"-\" ohne Antwort innerhalb von 1500 ms); der Status wie bei statusByBlock; die Eingabe k Taste, t Touch, m Maus, p Stift, x assistiv (\"-\" keine); die Reaktionszeit ab dem Bild der Ziffer in ganzen Millisekunden (0 bis 1500), \"x\" ohne Antwort. Beispiel: \"7Rvk532\". Leer, wenn der Teil keine solchen Durchgänge hat. Seit November 2026 kommt die Eingabe x nicht mehr vor: Eine Auslösung durch Hilfstechnik wird als k aufgezeichnet."
        },
        trials2: snarcTrialString(1, 41, 80),
        trials3: snarcTrialString(2, 1, 40),
        trials4: snarcTrialString(2, 41, 80),
        trialsPractice: {
            en: "Every practice round begun, in the order part 1 round 1, part 1 round 2, part 2 round 1, part 2 round 2 (rounds not begun left out), coded as in trials1; the trials of a round joined by \";\", the rounds by \"/\". Per place the last attempt not interrupted by h, w or z.",
            de: "Jede begonnene Übungsrunde in der Reihenfolge Teil 1 Runde 1, Teil 1 Runde 2, Teil 2 Runde 1, Teil 2 Runde 2 (nicht begonnene fehlen), codiert wie in trials1; die Durchgänge einer Runde mit \";\" verbunden, die Runden mit \"/\". Je Stelle der letzte nicht durch h, w oder z unterbrochene Versuch."
        },
        firstMapping: {
            en: "The assignment of part 1: \"evenLeft\" (even digits on the left, F or the left field; odd ones on the right, J or the right field) or \"evenRight\" (the reverse); part 2 always uses the other one. Assigned by the server, balanced across the class; drawn at random where there is no assignment.",
            de: "Die Zuordnung von Teil 1: \"evenLeft\" (gerade Ziffern links, F oder das linke Feld; ungerade rechts, J oder das rechte Feld) oder \"evenRight\" (umgekehrt); Teil 2 nutzt immer die andere. Vom Server zugeteilt, über die Klasse ausgeglichen; ohne Zuteilung zufällig gezogen."
        },
        seed: {
            en: "The number the run's trial plan was drawn from (the practice rounds and the digit order of both parts); with generatorVersion the plan can be drawn again. Empty only when the run left no end record.",
            de: "Die Zahl, aus der der Plan der Durchgänge gezogen wurde (die Übungsrunden und die Ziffernfolge beider Teile); mit generatorVersion lässt sich der Plan erneut ziehen. Leer nur, wenn der Durchlauf keinen Abschlussdatensatz hinterließ."
        },
        generatorVersion: {
            en: "The version of the rule that draws the trial plan from the seed: \"snarc-gen-1\".",
            de: "Die Version der Regel, die den Plan der Durchgänge aus dem seed zieht: \"snarc-gen-1\"."
        },
        materialVersion: {
            en: "The version of the material: \"snarc-digits-1\", the eight digits in the app's font, without language.",
            de: "Die Version des Materials: \"snarc-digits-1\", die acht Ziffern in der Schrift der App, ohne Sprache."
        },
        uiLanguage: {
            en: "\"de\" when the task ran with the German interface, \"en\" for every other interface language; fixed at the start of the run.",
            de: "\"de\", wenn die Aufgabe mit der deutschen Oberfläche lief, \"en\" für jede andere Oberflächensprache; zu Beginn des Durchlaufs festgelegt."
        },
        devicePixelRatio: {
            en: "The browser's device pixel ratio at the end of the run, up to three decimals.",
            de: "Das Verhältnis von Geräte- zu CSS-Pixeln (devicePixelRatio) des Browsers am Ende des Durchlaufs, bis zu drei Nachkommastellen."
        },
        durationSec: {
            en: "Time from the task's start screen to the end of the run, whole seconds.",
            de: "Zeit vom Startbildschirm der Aufgabe bis zum Ende des Durchlaufs, in ganzen Sekunden."
        },
        mainTrials: {
            en: "Number of main trials recorded in both parts, whatever their outcome; trials with a technical fault count and are not repeated. 160 for a run to the end.",
            de: "Anzahl der aufgezeichneten Hauptdurchgänge in beiden Teilen, gleich mit welchem Ergebnis; Durchgänge mit technischer Störung zählen mit und werden nicht wiederholt. 160 bei einem Durchlauf bis zum Ende.",
            unit: "count"
        },
        skipped: {
            en: "true when the task was skipped on the start screen and no main trial was recorded, else false.",
            de: "true, wenn die Aufgabe auf dem Startbildschirm übersprungen wurde und kein Hauptdurchgang aufgezeichnet ist, sonst false."
        },
        endedEarly: {
            en: "true when the run was ended early with \"End task\" and the confirmation, else false.",
            de: "true, wenn der Durchlauf mit \"Aufgabe beenden\" und der Bestätigung vorzeitig beendet wurde, sonst false."
        },
        abortPhase: {
            en: "Where the run was ended early: \"practice1\", \"block1\", \"switch\" (the screen between the parts), \"practice2\" or \"block2\". Empty when the run was not ended early.",
            de: "Wo der Durchlauf vorzeitig beendet wurde: \"practice1\", \"block1\", \"switch\" (der Bildschirm zwischen den Teilen), \"practice2\" oder \"block2\". Leer, wenn der Durchlauf nicht vorzeitig beendet wurde."
        },
        repeat: {
            en: "true when the main block of part 1 had already been started on this device in the same session run (a second run), else false. A repeat keeps its values but stays out of the class result.",
            de: "true, wenn auf diesem Gerät im selben Sitzungsdurchlauf der Hauptblock von Teil 1 schon einmal begonnen wurde (ein zweiter Durchlauf), sonst false. Eine Wiederholung behält ihre Werte, bleibt aber aus dem Klassenergebnis."
        },
        qualityExclude: {
            en: "true when the run is a repeat, was skipped or ended early, or pointerSharePct is over 50; else false. Such a run stays in the file but out of the class result.",
            de: "true, wenn der Durchlauf eine Wiederholung ist, übersprungen oder vorzeitig beendet wurde oder pointerSharePct über 50 liegt; sonst false. Ein solcher Durchlauf bleibt in der Datei, aber aus dem Klassenergebnis."
        },
        suspectCount: {
            en: "Always 0: this task does not fill the platform's count of too fast responses; status a in the trial columns marks answers under 200 ms.",
            de: "Immer 0: Diese Aufgabe füllt die Zählung zu schneller Antworten der Plattform nicht; Status a in den Spalten der Durchgänge kennzeichnet Antworten unter 200 ms."
        },
        timeoutRate: {
            en: "Always 0: this task does not fill the platform's timeout rate; status s in the trial columns marks trials without an answer in time.",
            de: "Immer 0: Diese Aufgabe füllt die Rate der Zeitüberschreitungen der Plattform nicht; Status s in den Spalten der Durchgänge kennzeichnet Durchgänge ohne Antwort in der Zeit."
        }
    }
}

// --- contingency_learning ----------------------------------------------------------

const CL_PAIRING = {
    frequent: { en: "frequent pairings (the word in its dominant colour, 9 of its 12 trials per block)", de: "häufige Paarungen (das Wort in seiner dominanten Farbe, 9 seiner 12 Durchgänge je Block)" },
    rare: { en: "rare pairings (the word in one of the other three colours)", de: "seltene Paarungen (das Wort in einer der drei anderen Farben)" }
}

const CL_USABLE = {
    en: "Usable: a correct colour key (S blue, D green, J orange, K violet) 250 to 2000 ms after the colour appeared (the string is first shown in white for the session's preview time, 250 ms by default), on a test trial not voided by a hidden page, and the trial before it in the same block (voided trials skipped) was not an error (a wrong key, no answer in time or an answer under 250 ms).",
    de: "Verwertbar: eine richtige Farbtaste (S blau, D grün, J orange, K violett) 250 bis 2000 ms nach dem Erscheinen der Farbe (die Zeichenfolge erscheint zuerst weiß für die Vorschauzeit der Sitzung, Standard 250 ms), in einem Testdurchgang, der nicht durch eine verborgene Seite ungültig wurde, und der Durchgang davor im selben Block (ungültige übersprungen) war kein Fehler (falsche Taste, keine Antwort in der Zeit oder Antwort unter 250 ms)."
}

const CL_ERROR = {
    en: "An error is a wrong key, no answer within 2000 ms or an answer under 250 ms; test trials voided by a hidden page are left out.",
    de: "Ein Fehler ist eine falsche Taste, keine Antwort innerhalb von 2000 ms oder eine Antwort unter 250 ms; Testdurchgänge, die durch eine verborgene Seite ungültig wurden, zählen nicht."
}

const CL_VOIDED_OUT = {
    en: "test trials voided by a hidden page are left out.",
    de: "durch eine verborgene Seite ungültige Testdurchgänge zählen nicht."
}

function clBlock(block: number, kind: "frequent" | "rare"): ColumnDescription {
    const minimum = kind === "frequent" ? 18 : 6
    return {
        en: `Mean reaction time (not the median) of the usable answers on ${CL_PAIRING[kind].en} in test block ${block}, whole milliseconds (usable as in frequentRt). Empty with fewer than ${minimum} usable answers in the block.`,
        de: `Mittelwert (nicht der Median) der Antwortzeit der verwertbaren Antworten auf ${CL_PAIRING[kind].de} in Testblock ${block}, in ganzen Millisekunden (verwertbar wie bei frequentRt). Leer bei weniger als ${minimum} verwertbaren Antworten im Block.`,
        unit: "ms"
    }
}

function clBlockEffect(block: number): ColumnDescription {
    return {
        en: `block${block}Rare minus block${block}Frequent, whole milliseconds. Positive: faster on frequent pairings in this block. Empty when one of the two is missing; unlike contingencyEffect it does not depend on effectReason.`,
        de: `block${block}Rare minus block${block}Frequent, in ganzen Millisekunden. Positiv: in diesem Block schneller bei häufigen Paarungen. Leer, wenn einer der beiden Werte fehlt; anders als contingencyEffect hängt er nicht von effectReason ab.`,
        unit: "ms"
    }
}

const CL_GROUP_EMPTY = {
    en: "Empty when effectReason has a value, when not all four colour questions were answered, or when the group has no word.",
    de: "Leer, wenn effectReason einen Wert hat, wenn nicht alle vier Farbfragen beantwortet wurden oder wenn die Gruppe kein Wort hat."
}

function clGroupMean(named: boolean, kind: "frequent" | "rare"): ColumnDescription {
    const minimum = kind === "frequent" ? 18 : 6
    const group = named
        ? { en: "the words whose dominant colour was named correctly in the questions after the test", de: "die Wörter, deren dominante Farbe in den Fragen nach dem Test richtig genannt wurde" }
        : { en: "the words whose dominant colour was not named correctly in the questions after the test", de: "die Wörter, deren dominante Farbe in den Fragen nach dem Test nicht richtig genannt wurde" }
    return {
        en: `Mean reaction time (not the median) of the usable answers on ${CL_PAIRING[kind].en}, over ${group.en}, whole milliseconds (usable as in frequentRt, all three blocks). Empty with fewer than ${minimum} such answers. ${CL_GROUP_EMPTY.en}`,
        de: `Mittelwert (nicht der Median) der Antwortzeit der verwertbaren Antworten auf ${CL_PAIRING[kind].de}, über ${group.de}, in ganzen Millisekunden (verwertbar wie bei frequentRt, alle drei Blöcke). Leer bei weniger als ${minimum} solchen Antworten. ${CL_GROUP_EMPTY.de}`,
        unit: "ms"
    }
}

function clGroupEffect(prefix: "named" | "notNamed"): ColumnDescription {
    return {
        en: `${prefix}RareRt minus ${prefix}FrequentRt, whole milliseconds. Positive: faster on frequent pairings for these words. Empty when one of the two is missing.`,
        de: `${prefix}RareRt minus ${prefix}FrequentRt, in ganzen Millisekunden. Positiv: bei diesen Wörtern schneller bei häufigen Paarungen. Leer, wenn einer der beiden Werte fehlt.`,
        unit: "ms"
    }
}

function clNoticedShare(value: "yes" | "no" | "unsure"): ColumnDescription {
    return {
        en: `100 when noticed is "${value}", else 0 (one student's share, so that the class mean is the share of the class). Empty when the question was not answered.`,
        de: `100, wenn noticed "${value}" ist, sonst 0 (der Anteil einer Person, damit der Klassenmittelwert der Anteil der Klasse ist). Leer, wenn die Frage nicht beantwortet wurde.`,
        unit: "percent"
    }
}

const CONTINGENCY_LEARNING: TaskColumnDescriptions = {
    version: "1.1",
    source: { file: "contingencyLearningLogic.ts", functions: ["computeContingencyLearningSummary", "percentOrNull", "isError", "formatAssignment"], fingerprint: "5e738dd0" },
    columns: {
        frequentRt: {
            en: `Mean reaction time (not the median) of the usable answers on ${CL_PAIRING.frequent.en}, over all three test blocks, whole milliseconds. ${CL_USABLE.en} Empty without such an answer.`,
            de: `Mittelwert (nicht der Median) der Antwortzeit der verwertbaren Antworten auf ${CL_PAIRING.frequent.de}, über alle drei Testblöcke, in ganzen Millisekunden. ${CL_USABLE.de} Leer ohne solche Antwort.`,
            unit: "ms"
        },
        rareRt: {
            en: `The same mean for ${CL_PAIRING.rare.en}.`,
            de: `Derselbe Mittelwert für ${CL_PAIRING.rare.de}.`,
            unit: "ms"
        },
        contingencyEffect: {
            en: "rareRt minus frequentRt, whole milliseconds: the contingency effect. Positive: faster on frequent pairings. Empty whenever effectReason has a value.",
            de: "rareRt minus frequentRt, in ganzen Millisekunden: der Kontingenzeffekt. Positiv: schneller bei häufigen Paarungen. Leer, sobald effectReason einen Wert hat.",
            unit: "ms"
        },
        effectReason: {
            en: "Why contingencyEffect is empty, the first that applies: \"practiceFailed\" (two practice rounds, each with fewer than 12 of 16 correct, so the run ended without the test), \"skipped\" (\"Skip today\" at the colour check at the start or after a first practice round with fewer than 12 correct, or no test trial), \"tooFewTrials\" (fewer than 54 usable answers on frequent or fewer than 18 on rare pairings, see validFrequentRts), \"lowAccuracy\" (accuracy under 75% or empty). Empty when the effect has a value.",
            de: "Warum contingencyEffect leer ist, der erste zutreffende Grund: \"practiceFailed\" (zwei Übungsrunden mit je weniger als 12 von 16 richtig, der Durchlauf endete ohne Test), \"skipped\" (\"Heute auslassen\" bei der Farbprüfung zu Beginn oder nach einer ersten Übungsrunde mit weniger als 12 richtig, oder kein Testdurchgang), \"tooFewTrials\" (weniger als 54 verwertbare Antworten bei häufigen oder weniger als 18 bei seltenen Paarungen, siehe validFrequentRts), \"lowAccuracy\" (accuracy unter 75 % oder leer). Leer, wenn der Effekt einen Wert hat."
        },
        errFrequent: {
            en: `Error rate on ${CL_PAIRING.frequent.en}: the share of such test trials with an error, in percent with one decimal. ${CL_ERROR.en} Empty without such trials.`,
            de: `Fehlerrate bei ${CL_PAIRING.frequent.de}: Anteil solcher Testdurchgänge mit Fehler, in Prozent mit einer Nachkommastelle. ${CL_ERROR.de} Leer ohne solche Durchgänge.`,
            unit: "percent"
        },
        errRare: {
            en: `The same error rate on ${CL_PAIRING.rare.en}.`,
            de: `Dieselbe Fehlerrate bei ${CL_PAIRING.rare.de}.`,
            unit: "percent"
        },
        accuracy: {
            en: `Share of all test trials answered without an error, in percent with one decimal. ${CL_ERROR.en} Empty without such trials.`,
            de: `Anteil aller Testdurchgänge ohne Fehler, in Prozent mit einer Nachkommastelle. ${CL_ERROR.de} Leer ohne solche Durchgänge.`,
            unit: "percent"
        },
        validFrequentRts: {
            en: `Number of usable answers on frequent pairings (the answers frequentRt is taken over). ${CL_USABLE.en}`,
            de: `Anzahl der verwertbaren Antworten bei häufigen Paarungen (die Antworten, über die frequentRt gebildet wird). ${CL_USABLE.de}`,
            unit: "count"
        },
        validRareRts: {
            en: "The same number on rare pairings.",
            de: "Dieselbe Anzahl bei seltenen Paarungen.",
            unit: "count"
        },
        block1Frequent: clBlock(1, "frequent"),
        block1Rare: clBlock(1, "rare"),
        block1Effect: clBlockEffect(1),
        block2Frequent: clBlock(2, "frequent"),
        block2Rare: clBlock(2, "rare"),
        block2Effect: clBlockEffect(2),
        block3Frequent: clBlock(3, "frequent"),
        block3Rare: clBlock(3, "rare"),
        block3Effect: clBlockEffect(3),
        noticed: {
            en: "The answer to the question after the test whether certain words appeared more often in a certain colour: \"yes\", \"no\" or \"unsure\". Empty when the question was not answered (a skipped run).",
            de: "Die Antwort auf die Frage nach dem Test, ob bestimmte Wörter häufiger in einer bestimmten Farbe erschienen: \"yes\" (ja), \"no\" (nein) oder \"unsure\" (unsicher). Leer, wenn die Frage nicht beantwortet wurde (ein übersprungener Durchlauf)."
        },
        noticedYesPct: clNoticedShare("yes"),
        noticedNoPct: clNoticedShare("no"),
        noticedUnsurePct: clNoticedShare("unsure"),
        awarenessCorrect: {
            en: "Number of the four words (asked one by one after the test, in random order) for which the student chose the word's dominant colour, 0 to 4. Empty unless all four were answered.",
            de: "Anzahl der vier Wörter (nach dem Test einzeln in zufälliger Reihenfolge abgefragt), bei denen die dominante Farbe des Worts gewählt wurde, 0 bis 4. Leer, außer alle vier wurden beantwortet.",
            unit: "count"
        },
        awarenessConfidence: {
            en: "Mean confidence over the four colour answers, two decimals, on the scale 0 guessed, 1 rather unsure, 2 rather sure, 3 very sure. Empty unless all four were answered.",
            de: "Mittlere Sicherheit über die vier Farbantworten, zwei Nachkommastellen, auf der Skala 0 geraten, 1 eher unsicher, 2 eher sicher, 3 sehr sicher. Leer, außer alle vier wurden beantwortet."
        },
        namedFrequentRt: clGroupMean(true, "frequent"),
        namedRareRt: clGroupMean(true, "rare"),
        namedEffect: clGroupEffect("named"),
        notNamedFrequentRt: clGroupMean(false, "frequent"),
        notNamedRareRt: clGroupMean(false, "rare"),
        notNamedEffect: clGroupEffect("notNamed"),
        assignment: {
            en: "The student's pairings: each word with its dominant colour as \"WORD=colour\", joined by \";\" in the order of the word set, with the colours \"blue\", \"green\", \"orange\" and \"violet\"; for example \"MOVE=orange;FALL=blue;GRIP=violet;SENT=green\". The words follow the material language: German (HEFT, PLAN, KORB, SITZ) or English (MOVE, FALL, GRIP, SENT); when the session fixes the material language every device gets it, otherwise a German interface gets the German words and every other interface language the English words. Assigned by the server, balanced across the class; without an assignment drawn at random for the browser tab. Empty without the run's end record.",
            de: "Die Paarungen der Person: jedes Wort mit seiner dominanten Farbe als \"WORT=Farbe\", mit \";\" verbunden in der Reihenfolge des Wortsatzes, mit den Farben \"blue\", \"green\", \"orange\" und \"violet\"; zum Beispiel \"HEFT=orange;PLAN=blue;KORB=violet;SITZ=green\". Die Wörter folgen der Materialsprache: deutsch (HEFT, PLAN, KORB, SITZ) oder englisch (MOVE, FALL, GRIP, SENT); legt die Sitzung die Materialsprache fest, erhält jedes Gerät diese, sonst erhält eine deutsche Oberfläche die deutschen und jede andere Oberflächensprache die englischen Wörter. Vom Server zugeteilt, über die Klasse ausgeglichen; ohne Zuteilung für den Browser-Tab zufällig gezogen. Leer ohne Abschlussdatensatz des Durchlaufs."
        },
        practiceRounds: {
            en: "Number of practice rounds started (0 to 2; 16 trials each with \"####\" in the four colours).",
            de: "Anzahl der begonnenen Übungsrunden (0 bis 2; je 16 Durchgänge mit \"####\" in den vier Farben).",
            unit: "count"
        },
        practicePassed: {
            en: "true when a practice round had at least 12 correct answers and the run was not skipped, else false.",
            de: "true, wenn eine Übungsrunde mindestens 12 richtige Antworten hatte und der Durchlauf nicht übersprungen wurde, sonst false."
        },
        testTrials: {
            en: "Number of test trials recorded, voided ones included. A test trial voided by a hidden page is shown again, so a full run has 144 plus invalidCount.",
            de: "Anzahl der aufgezeichneten Testdurchgänge, ungültige eingeschlossen. Ein durch eine verborgene Seite ungültiger Testdurchgang wird erneut gezeigt, ein vollständiger Durchlauf hat also 144 plus invalidCount.",
            unit: "count"
        },
        wrongCount: {
            en: `Number of test trials answered with a wrong colour key in time and not under 250 ms; ${CL_VOIDED_OUT.en}`,
            de: `Anzahl der Testdurchgänge, die in der Zeit und nicht unter 250 ms mit einer falschen Farbtaste beantwortet wurden; ${CL_VOIDED_OUT.de}`,
            unit: "count"
        },
        timeoutCount: {
            en: `Number of test trials without an answer within 2000 ms after the colour appeared (a later answer counts as none); ${CL_VOIDED_OUT.en}`,
            de: `Anzahl der Testdurchgänge ohne Antwort innerhalb von 2000 ms nach dem Erscheinen der Farbe (eine spätere Antwort zählt als keine); ${CL_VOIDED_OUT.de}`,
            unit: "count"
        },
        prematureCount: {
            en: `Number of test trials answered under 250 ms after the colour appeared, right or wrong (they count as errors); ${CL_VOIDED_OUT.en}`,
            de: `Anzahl der Testdurchgänge, die unter 250 ms nach dem Erscheinen der Farbe beantwortet wurden, richtig oder falsch (sie zählen als Fehler); ${CL_VOIDED_OUT.de}`,
            unit: "count"
        },
        invalidCount: {
            en: "Number of test trials voided because the page was hidden between the fixation cross and the answer; each was shown again, and they are left out of every other count.",
            de: "Anzahl der Testdurchgänge, die ungültig wurden, weil die Seite zwischen Fixationskreuz und Antwort verborgen war; jeder wurde erneut gezeigt, und sie zählen in keiner anderen Anzahl.",
            unit: "count"
        },
        suspectCount: {
            en: `Number of test trials answered under 250 ms (the same as prematureCount); ${CL_VOIDED_OUT.en}`,
            de: `Anzahl der Testdurchgänge mit einer Antwort unter 250 ms (dasselbe wie prematureCount); ${CL_VOIDED_OUT.de}`,
            unit: "count"
        },
        timeoutRate: {
            en: "Share of the test trials without an answer within 2000 ms, in percent (whole number), over the test trials not voided by a hidden page; 0 without such trials.",
            de: "Anteil der Testdurchgänge ohne Antwort innerhalb von 2000 ms, in Prozent (ganze Zahl), über die nicht durch eine verborgene Seite ungültigen Testdurchgänge; 0 ohne solche Durchgänge.",
            unit: "percent"
        }
    }
}

export const GROUP_9_DESCRIPTIONS: Readonly<Record<string, TaskColumnDescriptions>> = {
    psychological_refractory_period: PSYCHOLOGICAL_REFRACTORY_PERIOD,
    response_priming: RESPONSE_PRIMING,
    semantic_priming: SEMANTIC_PRIMING,
    redundant_target: REDUNDANT_TARGET,
    snarc: SNARC,
    contingency_learning: CONTINGENCY_LEARNING
}
