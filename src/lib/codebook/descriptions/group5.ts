// Column descriptions of the codebook, group 5 of round v0.26. Same rules as
// columnDescriptions.ts: every description is written from the code that
// computes the value, `source` names that code, and tests/codebook.test.ts
// keeps version and fingerprint in step.

import type { ColumnDescription, TaskColumnDescriptions } from "../descriptionHelpers"

// --- classical_expectancy -----------------------------------------------------------

const CE_MAIN_CODES = {
    en: "Each trial: P for the CS+ shape or M for the CS− shape, 1 when a star followed or 0 when none did, then the answer: the estimate (0 to 100) and its time from the scale's onset in ms, joined by a colon (\"P170:812\"); \"-\" no estimate within the 3 s; \"x\" technically invalid (the trial on screen at an interruption); \".\" not shown because the run had ended. A trailing \"!\" marks a timing fault. Trials separated by \"|\", always 16 entries.",
    de: "Je Durchgang: P für die CS+-Form oder M für die CS−-Form, 1, wenn ein Stern folgte, oder 0, wenn keiner folgte, dann die Antwort: die Schätzung (0 bis 100) und ihre Zeit ab Erscheinen der Skala in ms, durch einen Doppelpunkt verbunden (\"P170:812\"); \"-\" keine Schätzung innerhalb der 3 s; \"x\" technisch ungültig (der Durchgang auf dem Bildschirm bei einer Unterbrechung); \".\" nicht gezeigt, weil der Durchlauf schon beendet war. Ein \"!\" am Ende markiert einen Zeitfehler. Durchgänge durch \"|\" getrennt, immer 16 Einträge."
}

function ceSection(role: "plus" | "minus", section: number): ColumnDescription {
    const first = (section - 1) * 8 + 1
    const last = section * 8
    if (role === "plus" && section === 1) {
        return {
            en: "Mean estimate (0 to 100) for the CS+ shape in section 1, main trials 1 to 8, one decimal. Each section of 8 trials shows each shape 4 times; in sections 1 to 4, 3 of the 4 CS+ trials and 1 of the 4 CS− trials end with a star, in sections 5 and 6 none does. Only estimates given within the 3 s count, technically invalid trials do not. Empty when fewer than 3 of the 4 CS+ trials of the section have an estimate.",
            de: "Mittlere Schätzung (0 bis 100) für die CS+-Form in Abschnitt 1, Hauptdurchgänge 1 bis 8, eine Nachkommastelle. Jeder Abschnitt von 8 Durchgängen zeigt jede Form 4-mal; in den Abschnitten 1 bis 4 enden 3 der 4 CS+-Durchgänge und 1 der 4 CS−-Durchgänge mit einem Stern, in den Abschnitten 5 und 6 keiner. Nur Schätzungen innerhalb der 3 s zählen, technisch ungültige Durchgänge nicht. Leer, wenn weniger als 3 der 4 CS+-Durchgänge des Abschnitts eine Schätzung haben."
        }
    }
    if (role === "plus") {
        return { en: `The same for the CS+ shape in section ${section} (main trials ${first} to ${last}).`, de: `Dasselbe für die CS+-Form in Abschnitt ${section} (Hauptdurchgänge ${first} bis ${last}).` }
    }
    return { en: `The same as plusS1 for the CS− shape in section ${section} (main trials ${first} to ${last}).`, de: `Dasselbe wie plusS1 für die CS−-Form in Abschnitt ${section} (Hauptdurchgänge ${first} bis ${last}).` }
}

const classicalExpectancy: TaskColumnDescriptions = {
    version: "1.0",
    source: {
        file: "classicalExpectancyLogic.ts",
        functions: ["computeClassicalExpectancySummary", "round", "ceMeanWithMinimum", "latestByIndex", "ceTimingFault", "answerCode", "encodeCeMainTrial", "encodeCePracticeTrial", "encodeCeBaselineTrial", "encodeCeDialogGaps"],
        fingerprint: "820ef972"
    },
    columns: {
        materialVersion: {
            en: "Version of the task material: \"classical-expectancy-de-v1\" on a German page, \"classical-expectancy-en-v1\" on a page in any other language. The shapes are the same in both; only the outcome texts differ.",
            de: "Version des Aufgabenmaterials: \"classical-expectancy-de-v1\" auf einer deutschen Seite, \"classical-expectancy-en-v1\" auf einer Seite in jeder anderen Sprache. Die Formen sind in beiden gleich; nur die Texte zum Ausgang unterscheiden sich."
        },
        uiLanguage: {
            en: "Language code of the page the student worked on, for example \"en\", \"de\", \"fr\", \"es\", \"it\" or \"pt-BR\".",
            de: "Sprachcode der Seite, auf der gearbeitet wurde, zum Beispiel \"en\", \"de\", \"fr\", \"es\", \"it\" oder \"pt-BR\"."
        },
        csPlusShape: {
            en: "The shape that announced the star more often (CS+): \"circle\" or \"triangle\"; the other shape is the CS−. Assigned by the session; a run without an assignment (the try-out page) draws it at random.",
            de: "Die Form, die den Stern häufiger ankündigte (CS+): \"circle\" (Kreis) oder \"triangle\" (Dreieck); die andere Form ist das CS−. Von der Sitzung zugewiesen; ein Durchlauf ohne Zuweisung (die Probierseite) lost sie aus."
        },
        seed: {
            en: "Seed (a whole number from 1 to 2147483647) from which the order of the 48 main trials and of the two initial estimates was drawn before the start; the same seed gives the same sequence.",
            de: "Startwert (eine ganze Zahl von 1 bis 2147483647), aus dem die Reihenfolge der 48 Hauptdurchgänge und der beiden Anfangsschätzungen vor dem Start gezogen wurde; derselbe Startwert ergibt dieselbe Abfolge."
        },
        complete: {
            en: "true when all 48 main trials were shown and the run was neither ended with \"End task\" nor interrupted, else false.",
            de: "true, wenn alle 48 Hauptdurchgänge gezeigt wurden und der Durchlauf weder mit \"Aufgabe beenden\" beendet noch unterbrochen wurde, sonst false."
        },
        basePlus: {
            en: "Initial estimate for the CS+ shape, asked once before the main trials without any outcome: how likely a star is, 0 to 100 in steps of 10. Empty when no value was chosen within the 6 s.",
            de: "Anfangsschätzung für die CS+-Form, einmal vor den Hauptdurchgängen ohne Ausgang erfragt: wie wahrscheinlich ein Stern ist, 0 bis 100 in Zehnerschritten. Leer, wenn innerhalb der 6 s kein Wert gewählt wurde."
        },
        baseMinus: { en: "The same for the CS− shape.", de: "Dasselbe für die CS−-Form." },
        plusS1: ceSection("plus", 1),
        plusS2: ceSection("plus", 2),
        plusS3: ceSection("plus", 3),
        plusS4: ceSection("plus", 4),
        plusS5: ceSection("plus", 5),
        plusS6: ceSection("plus", 6),
        minusS1: ceSection("minus", 1),
        minusS2: ceSection("minus", 2),
        minusS3: ceSection("minus", 3),
        minusS4: ceSection("minus", 4),
        minusS5: ceSection("minus", 5),
        minusS6: ceSection("minus", 6),
        latePlus: {
            en: "Mean estimate for the CS+ shape in the late acquisition, main trials 17 to 32 (sections 3 and 4), one decimal; only estimates given within the 3 s, technically invalid trials left out. Empty when fewer than 6 of the 8 CS+ trials there have an estimate.",
            de: "Mittlere Schätzung für die CS+-Form im späten Erwerb, Hauptdurchgänge 17 bis 32 (Abschnitte 3 und 4), eine Nachkommastelle; nur Schätzungen innerhalb der 3 s, technisch ungültige Durchgänge zählen nicht. Leer, wenn weniger als 6 der 8 CS+-Durchgänge dort eine Schätzung haben."
        },
        lateMinus: { en: "The same for the CS− shape.", de: "Dasselbe für die CS−-Form." },
        lateDiff: {
            en: "latePlus minus lateMinus (the two rounded values), one decimal, in percentage points (the estimates are percentages from 0 to 100). Positive: the star was expected more after the CS+ shape. Empty when one of the two is missing.",
            de: "latePlus minus lateMinus (die beiden gerundeten Werte), eine Nachkommastelle, in Prozentpunkten (die Schätzungen sind Prozentwerte von 0 bis 100). Positiv: Nach der CS+-Form wurde der Stern eher erwartet. Leer, wenn einer der beiden Werte fehlt.",
            unit: "points"
        },
        lateEvaluable: {
            en: "true when the run is complete (see complete) and lateDiff has a value, else false.",
            de: "true, wenn der Durchlauf vollständig ist (siehe complete) und lateDiff einen Wert hat, sonst false."
        },
        curveEvaluable: {
            en: "true when the run is complete and all twelve section values (plusS1 to plusS6, minusS1 to minusS6) exist, else false.",
            de: "true, wenn der Durchlauf vollständig ist und alle zwölf Abschnittswerte (plusS1 bis plusS6, minusS1 bis minusS6) vorliegen, sonst false."
        },
        decreasePlus: {
            en: "latePlus minus plusS6, one decimal: positive when the estimate for the CS+ shape fell from the late acquisition to the last section without stars. Empty when one of the two is missing.",
            de: "latePlus minus plusS6, eine Nachkommastelle: positiv, wenn die Schätzung für die CS+-Form vom späten Erwerb bis zum letzten Abschnitt ohne Sterne sank. Leer, wenn einer der beiden Werte fehlt.",
            unit: "points"
        },
        decreaseMinus: {
            en: "lateMinus minus minusS6, the same for the CS− shape.",
            de: "lateMinus minus minusS6, dasselbe für die CS−-Form.",
            unit: "points"
        },
        missingPlus: {
            en: "Number of CS+ main trials shown without an estimate within the 3 s; technically invalid trials are not counted.",
            de: "Anzahl der gezeigten CS+-Hauptdurchgänge ohne Schätzung innerhalb der 3 s; technisch ungültige Durchgänge zählen nicht.",
            unit: "count"
        },
        missingMinus: {
            en: "The same for the CS− shape.",
            de: "Dasselbe für die CS−-Form.",
            unit: "count"
        },
        medianRatingMs: {
            en: "Median time from the scale's onset to the first choice, over the main trials with an estimate (technically invalid trials left out), whole milliseconds. Empty without such a trial.",
            de: "Median der Zeit vom Erscheinen der Skala bis zur ersten Wahl, über die Hauptdurchgänge mit Schätzung (ohne technisch ungültige), in ganzen Millisekunden. Leer ohne solchen Durchgang.",
            unit: "ms"
        },
        earlyPresses: {
            en: "Number of presses in the main trials before the scale accepted a choice: during the fixation cross, while the shape was shown alone, and in the first 150 ms of the scale. They never count as an estimate.",
            de: "Anzahl der Eingaben in den Hauptdurchgängen, bevor die Skala eine Wahl annahm: während des Fixationskreuzes, solange die Form allein zu sehen war, und in den ersten 150 ms der Skala. Sie zählen nie als Schätzung.",
            unit: "count"
        },
        laterPresses: {
            en: "Number of further choices on the scale after the first one in the main trials (the same value again included); only the first choice counts.",
            de: "Anzahl weiterer Wahlen auf der Skala nach der ersten in den Hauptdurchgängen (auch derselbe Wert noch einmal); nur die erste Wahl zählt.",
            unit: "count"
        },
        timingFaults: {
            en: "Number of main trials shown (technically invalid ones not counted) whose measured time from the shape's onset to the outcome missed the planned 3500 ms by more than 50 ms or could not be measured, or whose whole length missed the planned 4800 ms by more than 50 ms. Counted only, never an exclusion.",
            de: "Anzahl der gezeigten Hauptdurchgänge (ohne technisch ungültige), deren gemessene Zeit vom Erscheinen der Form bis zum Ausgang die geplanten 3500 ms um mehr als 50 ms verfehlte oder nicht gemessen werden konnte oder deren Gesamtlänge die geplanten 4800 ms um mehr als 50 ms verfehlte. Nur gezählt, nie ein Ausschluss.",
            unit: "count"
        },
        dialogGaps: {
            en: "Pauses in the main trials when \"End task\" was opened and the student went on: per pause the main trial after which it came and its length in ms, as \"after:ms\" (for example \"12:4300\"), several separated by \"|\". Cut at about 400 characters, then \"|+\" at the end. Empty when there was no such pause.",
            de: "Pausen in den Hauptdurchgängen, wenn \"Aufgabe beenden\" geöffnet und dann weitergemacht wurde: je Pause der Hauptdurchgang, nach dem sie kam, und ihre Länge in ms, als \"Durchgang:ms\" (zum Beispiel \"12:4300\"), mehrere durch \"|\" getrennt. Bei etwa 400 Zeichen abgeschnitten, dann \"|+\" am Ende. Leer, wenn es keine solche Pause gab."
        },
        aborted: {
            en: "true when the run was ended with \"End task\", else false.",
            de: "true, wenn der Durchlauf mit \"Aufgabe beenden\" beendet wurde, sonst false."
        },
        abortPhase: {
            en: "Where the run was ended with \"End task\": \"start\" (before the practice), \"practice\", \"practiceDone\" (after the practice), \"baseline\" (the initial estimates), \"mainReady\" (the screen before the 48 trials) or \"main\" (the main trials). Empty unless aborted.",
            de: "Wo der Durchlauf mit \"Aufgabe beenden\" beendet wurde: \"start\" (vor der Übung), \"practice\" (Übung), \"practiceDone\" (nach der Übung), \"baseline\" (die Anfangsschätzungen), \"mainReady\" (die Seite vor den 48 Durchgängen) oder \"main\" (die Hauptdurchgänge). Leer, wenn nicht abgebrochen."
        },
        interrupted: {
            en: "true when the run ended because, during the main trials, the page was hidden, another window came to the front, or the window width, the browser zoom or the pinch zoom changed, else false. The trial on screen then is technically invalid.",
            de: "true, wenn der Durchlauf endete, weil während der Hauptdurchgänge die Seite verborgen wurde, ein anderes Fenster in den Vordergrund kam oder sich die Fensterbreite, der Browser-Zoom oder der Pinch-Zoom änderte, sonst false. Der Durchgang auf dem Bildschirm ist dann technisch ungültig."
        },
        studyInterrupted: { en: "The same value as interrupted.", de: "Derselbe Wert wie interrupted." },
        interruptReason: {
            en: "What interrupted the run: \"hidden\" (the page was hidden, also when another window came to the front and the page was hidden within 1000 ms), \"blur\" (another window came to the front), \"width\" (the window width changed), \"zoom\" (the browser zoom changed) or \"pinch\" (pinch zoom). Empty unless interrupted.",
            de: "Was den Durchlauf unterbrach: \"hidden\" (die Seite wurde verborgen, auch wenn zuerst ein anderes Fenster in den Vordergrund kam und die Seite innerhalb von 1000 ms verborgen wurde), \"blur\" (ein anderes Fenster kam in den Vordergrund), \"width\" (die Fensterbreite änderte sich), \"zoom\" (der Browser-Zoom änderte sich) oder \"pinch\" (Pinch-Zoom). Leer, wenn nicht unterbrochen."
        },
        interruptTrial: {
            en: "The main trial (1 to 48) on screen at the interruption. Empty unless interrupted.",
            de: "Der Hauptdurchgang (1 bis 48), der bei der Unterbrechung zu sehen war. Leer, wenn nicht unterbrochen."
        },
        repeat: {
            en: "true in a class session when this device had already reached the first main trial in the same session run before (a reload starts the task again), else false.",
            de: "true in einer Klassensitzung, wenn dieses Gerät schon zuvor den ersten Hauptdurchgang im selben Sitzungsdurchlauf erreicht hatte (ein Neuladen startet die Aufgabe neu), sonst false."
        },
        durationSec: {
            en: "Seconds from the start of the main trials to the end of the run, whole number; for an interrupted run up to leaving the page that reports the interruption. Empty when the main trials were never started.",
            de: "Sekunden vom Start der Hauptdurchgänge bis zum Ende des Durchlaufs, ganze Zahl; bei einem unterbrochenen Durchlauf bis zum Verlassen der Seite, die die Unterbrechung meldet. Leer, wenn die Hauptdurchgänge nie gestartet wurden."
        },
        qualityExclude: {
            en: "true when the run was aborted, interrupted, a repeat or not complete, else false; such a run stays out of the class figures. Flat, low or reversed estimates never set it.",
            de: "true, wenn der Durchlauf abgebrochen, unterbrochen, eine Wiederholung oder nicht vollständig war, sonst false; ein solcher Durchlauf bleibt aus den Klassenergebnissen heraus. Gleichbleibende, niedrige oder umgekehrte Schätzungen setzen es nie."
        },
        suspectCount: {
            en: "Always 0: this task does not check for too fast responses.",
            de: "Immer 0: Diese Aufgabe prüft nicht auf zu schnelle Antworten."
        },
        timeoutRate: {
            en: "Always 0: missing estimates are counted in missingPlus and missingMinus instead.",
            de: "Immer 0: Fehlende Schätzungen stehen stattdessen in missingPlus und missingMinus."
        },
        trialsPre: {
            en: "The two practice trials and the two initial estimates in their order, separated by \"|\". A practice trial (the grey square): p, 1 for a star or 0 for none, then the answer as in trialsA (\"p150:1200\"). An initial estimate: b, the shape (c circle, t triangle), its role (P for CS+, M for CS−), then the answer (\"bcP40:2100\"); \"-\" when no value was chosen in time. A step asked again after a pause keeps only its last record. Empty when the run ended before the first practice trial was over.",
            de: "Die beiden Übungsdurchgänge und die beiden Anfangsschätzungen in ihrer Reihenfolge, durch \"|\" getrennt. Ein Übungsdurchgang (das graue Quadrat): p, 1 für einen Stern oder 0 für keinen, dann die Antwort wie in trialsA (\"p150:1200\"). Eine Anfangsschätzung: b, die Form (c Kreis, t Dreieck), ihre Rolle (P für CS+, M für CS−), dann die Antwort (\"bcP40:2100\"); \"-\", wenn rechtzeitig kein Wert gewählt wurde. Ein nach einer Pause erneut gefragter Schritt behält nur seinen letzten Eintrag. Leer, wenn der Durchlauf vor dem Ende des ersten Übungsdurchgangs endete."
        },
        trialsA: {
            en: `Main trials 1 to 16 in their order. ${CE_MAIN_CODES.en}`,
            de: `Hauptdurchgänge 1 bis 16 in ihrer Reihenfolge. ${CE_MAIN_CODES.de}`
        },
        trialsB: { en: "Main trials 17 to 32, coded as in trialsA.", de: "Hauptdurchgänge 17 bis 32, kodiert wie in trialsA." },
        trialsC: { en: "Main trials 33 to 48, coded as in trialsA.", de: "Hauptdurchgänge 33 bis 48, kodiert wie in trialsA." }
    }
}

// --- discrimination_generalization ----------------------------------------------------

// the diameters at each canonical distance, for csPlusSize "small" and "large"
const DG_SIZES_AT: readonly (readonly [number, number])[] = [[40, 130], [55, 115], [70, 100], [85, 85], [100, 70], [115, 55], [130, 40]]

function dgDistance(distance: number): ColumnDescription {
    if (distance === 0) {
        return {
            en: "Test: mean rating (0 to 100) at distance 0, the circle the star always followed in the learning phase (40 px with csPlusSize \"small\", 130 px with \"large\"). The distances order the seven diameters 40, 55, 70, 85, 100, 115 and 130 px from that circle (0) to the other trained circle (6); 85 px is always distance 3. Each size is asked 4 times; the mean of its ratings given within the 4 s, two decimals. Empty with fewer than 3 such ratings or when the test is not complete (see testComplete).",
            de: "Test: mittlere Einschätzung (0 bis 100) bei Abstand 0, dem Kreis, dem in der Lernphase immer der Stern folgte (40 px bei csPlusSize \"small\", 130 px bei \"large\"). Die Abstände ordnen die sieben Durchmesser 40, 55, 70, 85, 100, 115 und 130 px von diesem Kreis (0) bis zum anderen gelernten Kreis (6); 85 px ist immer Abstand 3. Jede Größe wird 4-mal abgefragt; Mittelwert ihrer Einschätzungen innerhalb der 4 s, zwei Nachkommastellen. Leer bei weniger als 3 solchen Einschätzungen oder wenn der Test nicht vollständig ist (siehe testComplete)."
        }
    }
    const [small, large] = DG_SIZES_AT[distance]
    const sizes = small === large ? { en: "85 px with either assignment", de: "85 px bei beiden Zuweisungen" } : { en: `${small} px with \"small\", ${large} px with \"large\"`, de: `${small} px bei \"small\", ${large} px bei \"large\"` }
    const other = distance === 6 ? { en: ", the other trained circle", de: ", der andere gelernte Kreis" } : { en: "", de: "" }
    return { en: `The same at distance ${distance} (${sizes.en}${other.en}).`, de: `Dasselbe bei Abstand ${distance} (${sizes.de}${other.de}).` }
}

const discriminationGeneralization: TaskColumnDescriptions = {
    version: "1.0",
    source: {
        file: "discriminationGeneralizationLogic.ts",
        functions: ["computeDiscriminationGeneralizationSummary", "round", "dgCriterion", "dgTransferContrast", "dgDistanceOf", "dgTrialDeviationMs", "dgRatingChar", "ratingPart", "encodeDgTrainingTrial", "encodeDgTestTrial", "encodeDgPracticeTrial", "dgLoadRun", "dgIsRepeat", "dgViewportLabel"],
        fingerprint: "c8629391"
    },
    columns: {
        materialVersion: {
            en: "Version of the task material: \"generalization-circle-de-v1\" when the page was German at the start of the run, \"generalization-circle-en-v1\" for any other language. The circles are the same in both.",
            de: "Version des Aufgabenmaterials: \"generalization-circle-de-v1\", wenn die Seite zu Beginn des Durchlaufs deutsch war, \"generalization-circle-en-v1\" bei jeder anderen Sprache. Die Kreise sind in beiden gleich."
        },
        uiLanguage: {
            en: "Language code of the page at the start of the run, for example \"en\", \"de\", \"fr\", \"es\", \"it\" or \"pt-BR\".",
            de: "Sprachcode der Seite zu Beginn des Durchlaufs, zum Beispiel \"en\", \"de\", \"fr\", \"es\", \"it\" oder \"pt-BR\"."
        },
        csPlusSize: {
            en: "Which trained circle the star always followed in the learning phase: \"small\" (40 px) or \"large\" (130 px); the star never followed the other one. Assigned by the session; a run without an assignment draws it from its seed.",
            de: "Welchem gelernten Kreis in der Lernphase immer der Stern folgte: \"small\" (40 px) oder \"large\" (130 px); dem anderen folgte er nie. Von der Sitzung zugewiesen; ein Durchlauf ohne Zuweisung zieht ihn aus seinem Startwert."
        },
        seed: {
            en: "Seed (a whole number from 1 to 2147483647) from which the order of the learning trials and the test questions was drawn before the start. It is kept in the browser tab, so a reload repeats the same sequence.",
            de: "Startwert (eine ganze Zahl von 1 bis 2147483647), aus dem die Reihenfolge der Lerndurchgänge und der Testfragen vor dem Start gezogen wurde. Er bleibt im Browser-Tab gespeichert, sodass ein Neuladen dieselbe Abfolge wiederholt."
        },
        skipped: {
            en: "true when the run was ended with \"Skip task\" before the first learning trial began, else false.",
            de: "true, wenn der Durchlauf mit \"Aufgabe überspringen\" beendet wurde, bevor der erste Lerndurchgang begann, sonst false."
        },
        aborted: {
            en: "true when the run was ended with \"Skip task\" during or after the learning phase, else false.",
            de: "true, wenn der Durchlauf während oder nach der Lernphase mit \"Aufgabe überspringen\" beendet wurde, sonst false."
        },
        abortPhase: {
            en: "Where \"Skip task\" was chosen: \"start\" (the first screen), \"practice\", \"learnIntro\" (the screen before the learning phase), \"training\" (the learning phase), \"transition\" (the text between the learning phase and the test) or \"test\". Empty unless skipped or aborted.",
            de: "Wo \"Aufgabe überspringen\" gewählt wurde: \"start\" (die erste Seite), \"practice\" (Übung), \"learnIntro\" (die Seite vor der Lernphase), \"training\" (die Lernphase), \"transition\" (der Text zwischen Lernphase und Test) oder \"test\". Leer, wenn weder übersprungen noch abgebrochen."
        },
        interrupted: {
            en: "true when the run ended because, during a learning trial or a test question, the page was hidden, another window came to the front, or the window width, the browser zoom, the pinch zoom, the orientation or the stimulus box changed; also when such a change happened while the \"Skip task\" dialog was open and the student went on, and when the zoom or pinch zoom at the start of the test differed from the learning phase. Else false.",
            de: "true, wenn der Durchlauf endete, weil während eines Lerndurchgangs oder einer Testfrage die Seite verborgen wurde, ein anderes Fenster in den Vordergrund kam oder sich die Fensterbreite, der Browser-Zoom, der Pinch-Zoom, die Ausrichtung oder das Reizfeld änderte; ebenso, wenn sich das bei offenem Dialog von \"Aufgabe überspringen\" änderte und dann weitergemacht wurde, und wenn der Zoom oder Pinch-Zoom beim Start des Tests von der Lernphase abwich. Sonst false."
        },
        studyInterrupted: { en: "The same value as interrupted.", de: "Derselbe Wert wie interrupted." },
        interruptPhase: {
            en: "Where the run was interrupted: \"training\" (the learning phase) or \"test\". Empty unless interrupted.",
            de: "Wo der Durchlauf unterbrochen wurde: \"training\" (die Lernphase) oder \"test\". Leer, wenn nicht unterbrochen."
        },
        interruptReason: {
            en: "What interrupted the run: \"hidden\" (the page was hidden, also when another window came to the front and the page was hidden within 1000 ms), \"blur\" (another window came to the front), \"width\", \"zoom\", \"pinch\" (pinch zoom), \"orientation\" or \"stage\" (the stimulus box moved or changed its size). Empty unless interrupted.",
            de: "Was den Durchlauf unterbrach: \"hidden\" (die Seite wurde verborgen, auch wenn zuerst ein anderes Fenster in den Vordergrund kam und die Seite innerhalb von 1000 ms verborgen wurde), \"blur\" (ein anderes Fenster kam in den Vordergrund), \"width\" (Fensterbreite), \"zoom\" (Browser-Zoom), \"pinch\" (Pinch-Zoom), \"orientation\" (Ausrichtung) oder \"stage\" (das Reizfeld verschob sich oder änderte seine Größe). Leer, wenn nicht unterbrochen."
        },
        interruptTrial: {
            en: "The trial within its phase (1 to 32 in the learning phase, 1 to 28 in the test) on screen at the interruption; after the \"Skip task\" dialog the trial that would have come next; 0 when the run ended at the start of the test because the zoom had changed. Empty unless interrupted.",
            de: "Der Durchgang innerhalb seiner Phase (1 bis 32 in der Lernphase, 1 bis 28 im Test), der bei der Unterbrechung zu sehen war; nach dem Dialog von \"Aufgabe überspringen\" der Durchgang, der als Nächstes gekommen wäre; 0, wenn der Durchlauf beim Start des Tests endete, weil sich der Zoom geändert hatte. Leer, wenn nicht unterbrochen."
        },
        repeat: {
            en: "true in a class session when this device had already reached the first learning trial in the same session run before, or when the task was started again in the same browser tab after its learning phase had begun there in the same session run (reloadRestart), else false.",
            de: "true in einer Klassensitzung, wenn dieses Gerät schon zuvor den ersten Lerndurchgang im selben Sitzungsdurchlauf erreicht hatte oder wenn die Aufgabe im selben Browser-Tab neu gestartet wurde, nachdem ihre Lernphase dort im selben Sitzungsdurchlauf begonnen hatte (reloadRestart), sonst false."
        },
        reloadRestart: {
            en: "true when the task was started again in the same browser tab (for example after a reload) after the learning phase had begun there in the same session run (on the try page: on the same page); the stored seed gives the same sequence again. Else false.",
            de: "true, wenn die Aufgabe im selben Browser-Tab erneut gestartet wurde (zum Beispiel nach einem Neuladen), nachdem die Lernphase dort im selben Sitzungsdurchlauf begonnen hatte (auf der Probierseite: auf derselben Seite); der gespeicherte Startwert ergibt wieder dieselbe Abfolge. Sonst false."
        },
        trainingComplete: {
            en: "true when the run was not skipped and all 32 learning trials were shown, none of them technically invalid, else false.",
            de: "true, wenn der Durchlauf nicht übersprungen wurde und alle 32 Lerndurchgänge gezeigt wurden, keiner davon technisch ungültig, sonst false."
        },
        testComplete: {
            en: "true when trainingComplete is true, the run was neither aborted nor interrupted, and all 28 test questions were shown, none technically invalid, else false.",
            de: "true, wenn trainingComplete true ist, der Durchlauf weder abgebrochen noch unterbrochen wurde und alle 28 Testfragen gezeigt wurden, keine technisch ungültig, sonst false."
        },
        complete: { en: "The same value as testComplete.", de: "Derselbe Wert wie testComplete." },
        lateCsPlusMean: {
            en: "Learning criterion: the mean rating (0 to 100) after the circle the star followed, in the last 8 learning trials (trials 25 to 32, 4 of each circle), over the ratings given within the 3 s, two decimals. Empty with fewer than 3 such ratings or when the learning phase is not complete.",
            de: "Lernkriterium: mittlere Einschätzung (0 bis 100) nach dem Kreis, dem der Stern folgte, in den letzten 8 Lerndurchgängen (Durchgänge 25 bis 32, 4 je Kreis), über die Einschätzungen innerhalb der 3 s, zwei Nachkommastellen. Leer bei weniger als 3 solchen Einschätzungen oder wenn die Lernphase nicht vollständig ist."
        },
        lateCsMinusMean: {
            en: "The same mean after the other trained circle (never followed by the star).",
            de: "Derselbe Mittelwert nach dem anderen gelernten Kreis (dem nie der Stern folgte)."
        },
        lateValid: {
            en: "The number of ratings given within the 3 s in the last 8 learning trials, after the circle with the star and after the other one, as \"plus|minus\" (for example \"4|3\"). Empty when the learning phase is not complete.",
            de: "Anzahl der Einschätzungen innerhalb der 3 s in den letzten 8 Lerndurchgängen, nach dem Kreis mit Stern und nach dem anderen, als \"plus|minus\" (zum Beispiel \"4|3\"). Leer, wenn die Lernphase nicht vollständig ist."
        },
        criterionStatus: {
            en: "\"reached\" when lateCsPlusMean is at least 70 and lateCsMinusMean at most 30; \"notReached\" when both exist but either rule fails; \"undeterminable\" when one of the two is missing. Empty when the learning phase is not complete.",
            de: "\"reached\", wenn lateCsPlusMean mindestens 70 und lateCsMinusMean höchstens 30 beträgt; \"notReached\", wenn beide vorliegen, aber eine der Regeln verfehlt ist; \"undeterminable\", wenn einer der beiden fehlt. Leer, wenn die Lernphase nicht vollständig ist."
        },
        d0: dgDistance(0),
        d1: dgDistance(1),
        d2: dgDistance(2),
        d3: dgDistance(3),
        d4: dgDistance(4),
        d5: dgDistance(5),
        d6: dgDistance(6),
        validByDistance: {
            en: "The number of test ratings given within the 4 s at each distance 0 to 6 (of 4 each), joined by \"|\" in that order (for example \"4|4|3|4|4|4|4\"); counted over the test questions shown, also when the test is not complete. Empty when no test question was recorded.",
            de: "Anzahl der Einschätzungen innerhalb der 4 s im Test je Abstand 0 bis 6 (von je 4), in dieser Reihenfolge durch \"|\" verbunden (zum Beispiel \"4|4|3|4|4|4|4\"); gezählt über die gezeigten Testfragen, auch wenn der Test nicht vollständig ist. Leer, wenn keine Testfrage aufgezeichnet wurde."
        },
        curveComplete: {
            en: "true when testComplete is true and all seven values d0 to d6 exist, else false.",
            de: "true, wenn testComplete true ist und alle sieben Werte d0 bis d6 vorliegen, sonst false."
        },
        nearMean: {
            en: "The mean of d1 and d2 (the new sizes nearest the circle with the star), from the unrounded values, two decimals. Empty when one of the two is missing.",
            de: "Mittelwert von d1 und d2 (die neuen Größen, die dem Kreis mit Stern am nächsten sind), aus den ungerundeten Werten, zwei Nachkommastellen. Leer, wenn einer der beiden fehlt."
        },
        farMean: {
            en: "The mean of d4 and d5 (the new sizes nearest the other trained circle), computed the same way.",
            de: "Mittelwert von d4 und d5 (die neuen Größen, die dem anderen gelernten Kreis am nächsten sind), ebenso berechnet."
        },
        transferContrast: {
            en: "nearMean minus farMean, from the unrounded values, two decimals, in percentage points (the ratings are percentages from 0 to 100): positive when the new sizes near the circle with the star were rated as more likely to bring the star than those near the other circle. Empty unless curveComplete is true.",
            de: "nearMean minus farMean, aus den ungerundeten Werten, zwei Nachkommastellen, in Prozentpunkten (die Einschätzungen sind Prozentwerte von 0 bis 100): positiv, wenn die neuen Größen nahe dem Kreis mit Stern als eher von einem Stern gefolgt eingeschätzt wurden als die nahe dem anderen Kreis. Leer, wenn curveComplete nicht true ist.",
            unit: "points"
        },
        missingTraining: {
            en: "Number of learning trials without a choice within the 3 s (technically invalid trials not counted).",
            de: "Anzahl der Lerndurchgänge ohne Wahl innerhalb der 3 s (technisch ungültige zählen nicht).",
            unit: "count"
        },
        missingTest: {
            en: "Number of test questions without a choice within the 4 s (technically invalid ones not counted).",
            de: "Anzahl der Testfragen ohne Wahl innerhalb der 4 s (technisch ungültige zählen nicht).",
            unit: "count"
        },
        laterPresses: {
            en: "Number of further choices on the scale after the first one in the learning trials; they are ignored. The practice does not count.",
            de: "Anzahl weiterer Wahlen auf der Skala nach der ersten in den Lerndurchgängen; sie werden nicht gewertet. Die Übung zählt nicht.",
            unit: "count"
        },
        earlyPresses: {
            en: "Number of presses in the learning trials and test questions before the scale accepted a choice: during the fixation cross, while the circle was shown alone, and in the first 150 ms of the scale. They are ignored; the practice does not count.",
            de: "Anzahl der Eingaben in den Lerndurchgängen und Testfragen, bevor die Skala eine Wahl annahm: während des Fixationskreuzes, solange der Kreis allein zu sehen war, und in den ersten 150 ms der Skala. Sie werden nicht gewertet; die Übung zählt nicht.",
            unit: "count"
        },
        medianTestRtMs: {
            en: "Median time from the scale's onset to the choice over the test questions answered within the 4 s, whole milliseconds. Empty without such a question.",
            de: "Median der Zeit vom Erscheinen der Skala bis zur Wahl über die innerhalb der 4 s beantworteten Testfragen, in ganzen Millisekunden. Leer ohne solche Frage.",
            unit: "ms"
        },
        durationSec: {
            en: "Seconds from the first learning trial to the end of the run, whole number; for an interrupted run up to leaving the page that reports the interruption. Empty when the learning phase never began.",
            de: "Sekunden vom ersten Lerndurchgang bis zum Ende des Durchlaufs, ganze Zahl; bei einem unterbrochenen Durchlauf bis zum Verlassen der Seite, die die Unterbrechung meldet. Leer, wenn die Lernphase nie begann."
        },
        viewport: {
            en: "The browser window at the first learning trial, as width x height in CSS px and the device pixel ratio with up to two decimals (\"1280x720@1.25\"); when the learning phase never began, the window at the end of the run.",
            de: "Das Browserfenster beim ersten Lerndurchgang, als Breite x Höhe in CSS-Pixeln und das Pixelverhältnis des Geräts mit bis zu zwei Nachkommastellen (\"1280x720@1.25\"); wenn die Lernphase nie begann, das Fenster am Ende des Durchlaufs."
        },
        maxTimingDevMs: {
            en: "The largest deviation of a measured trial phase from its plan over the learning trials and test questions, whole milliseconds: fixation 300 ms, circle alone 500 ms, blank 300 ms, and in the learning phase the scale 3000 ms and the outcome 700 ms; in the test the time the scale stayed beyond its 4000 ms limit. Recorded only, never an exclusion. Empty without measurements.",
            de: "Die größte Abweichung einer gemessenen Durchgangsphase von ihrem Plan über die Lerndurchgänge und Testfragen, in ganzen Millisekunden: Fixation 300 ms, Kreis allein 500 ms, Leerbild 300 ms, in der Lernphase außerdem die Skala 3000 ms und der Ausgang 700 ms; im Test die Zeit, die die Skala über ihre Grenze von 4000 ms hinaus stand. Nur aufgezeichnet, nie ein Ausschluss. Leer ohne Messungen.",
            unit: "ms"
        },
        timingFaults: {
            en: "Number of learning trials and test questions with at least one timed phase more than 50 ms off its plan (in the test also a scale that stayed more than 50 ms beyond its 4000 ms limit). Recorded only, never an exclusion.",
            de: "Anzahl der Lerndurchgänge und Testfragen mit mindestens einer zeitlich geplanten Phase, die um mehr als 50 ms von ihrem Plan abwich (im Test auch eine Skala, die mehr als 50 ms über ihre Grenze von 4000 ms hinaus stand). Nur aufgezeichnet, nie ein Ausschluss.",
            unit: "count"
        },
        qualityExclude: {
            en: "true when the run was skipped, is a repeat, or did not complete the learning phase (see trainingComplete), else false; such a run stays out of the class figures. A run that completed the learning phase and was aborted or interrupted later keeps false.",
            de: "true, wenn der Durchlauf übersprungen wurde, eine Wiederholung ist oder die Lernphase nicht abschloss (siehe trainingComplete), sonst false; ein solcher Durchlauf bleibt aus den Klassenergebnissen heraus. Ein Durchlauf, der die Lernphase abschloss und danach abgebrochen oder unterbrochen wurde, behält false."
        },
        suspectCount: {
            en: "Always 0: this task does not check for too fast responses.",
            de: "Immer 0: Diese Aufgabe prüft nicht auf zu schnelle Antworten."
        },
        timeoutRate: {
            en: "Always 0: missing ratings are counted in missingTraining and missingTest instead.",
            de: "Immer 0: Fehlende Einschätzungen stehen stattdessen in missingTraining und missingTest."
        },
        trialsPractice: {
            en: "The two practice trials with the square, separated by \"|\": q, s (star) or n (no star), then the rating as in trialsTraining (\"qs81234\"). A practice trial shown again after a pause keeps only its last record. Empty when no practice trial was completed.",
            de: "Die beiden Übungsdurchgänge mit dem Quadrat, durch \"|\" getrennt: q, s (Stern) oder n (kein Stern), dann die Einschätzung wie in trialsTraining (\"qs81234\"). Ein nach einer Pause erneut gezeigter Übungsdurchgang behält nur seinen letzten Eintrag. Leer, wenn kein Übungsdurchgang abgeschlossen wurde."
        },
        trialsTraining: {
            en: "The 32 learning trials in their order (8 per section), separated by \"|\". Each: the size (0 = 40 px up to 6 = 130 px), its distance (0 = the circle with the star, 6 = the other one), s (star) or n (none), then the rating: one character for 0 to 100 (0 to 9 for 0 to 90, A for 100), the time from the scale's onset in ms (at most 9999) and, after \"+\", the number of ignored further choices (at most 9) when there were any (\"06n81234+2\"); \"-\" no choice within the 3 s; \"x\" technically invalid (the trial on screen at an interruption); \".\" not shown because the run had ended.",
            de: "Die 32 Lerndurchgänge in ihrer Reihenfolge (8 je Abschnitt), durch \"|\" getrennt. Je Durchgang: die Größe (0 = 40 px bis 6 = 130 px), ihr Abstand (0 = der Kreis mit Stern, 6 = der andere), s (Stern) oder n (keiner), dann die Einschätzung: ein Zeichen für 0 bis 100 (0 bis 9 für 0 bis 90, A für 100), die Zeit ab Erscheinen der Skala in ms (höchstens 9999) und, nach \"+\", die Zahl der nicht gewerteten weiteren Wahlen (höchstens 9), wenn es welche gab (\"06n81234+2\"); \"-\" keine Wahl innerhalb der 3 s; \"x\" technisch ungültig (der Durchgang auf dem Bildschirm bei einer Unterbrechung); \".\" nicht gezeigt, weil der Durchlauf schon beendet war."
        },
        trialsTest: {
            en: "The 28 test questions in their order (7 per section, each a new order of the seven sizes), coded as in trialsTraining but without the outcome and without further choices (\"42A1520\", \"22-\"); \"-\" no choice within the 4 s.",
            de: "Die 28 Testfragen in ihrer Reihenfolge (7 je Abschnitt, jeweils eine neue Reihenfolge der sieben Größen), kodiert wie in trialsTraining, aber ohne Ausgang und ohne weitere Wahlen (\"42A1520\", \"22-\"); \"-\" keine Wahl innerhalb der 4 s."
        }
    }
}

// --- habituation_sensitisation ----------------------------------------------------------

// a column a skipped run leaves empty (it carries only the first 19 columns)
function hsValue(en: string, de: string, unit?: ColumnDescription["unit"]): ColumnDescription {
    const text = { en: `${en} Empty for a skipped run.`, de: `${de} Leer bei einem übersprungenen Durchlauf.` }
    return unit ? { ...text, unit } : text
}

function hsCost(section: number): ColumnDescription {
    return hsValue(
        `The same slowing in section ${section} of part 1 (cells A${section} minus O${section}).`,
        `Dieselbe Verlangsamung in Abschnitt ${section} von Teil 1 (Zellen A${section} minus O${section}).`,
        "ms"
    )
}

const HS_TRIAL_TAIL = {
    en: "then the direction of the arrow (L or R), the fixation code 4 to 7 (400 to 700 ms of fixation cross), the status (c correct, r correct but removed by the 2.5 SD rule, e wrong side, t no answer within 1.5 s, p too early, x technically disturbed) and the time: the reaction time in units of 10 ms as two base-36 digits (\"1k\" = 56 units = 560 ms), \"--\" for t and x. Fixed width without separators; only the trials shown are listed.",
    de: "dann die Richtung des Pfeils (L oder R), der Fixationscode 4 bis 7 (400 bis 700 ms Fixationskreuz), der Status (c richtig, r richtig, aber durch die 2,5-SD-Regel entfernt, e falsche Seite, t keine Antwort innerhalb von 1,5 s, p zu früh, x technisch gestört) und die Zeit: die Reaktionszeit in Einheiten von 10 ms als zwei Ziffern zur Basis 36 (\"1k\" = 56 Einheiten = 560 ms), \"--\" bei t und x. Feste Breite ohne Trennzeichen; nur die gezeigten Durchgänge stehen darin."
}

const habituationSensitisation: TaskColumnDescriptions = {
    version: "1.0",
    source: {
        file: "habituationSensitisationLogic.ts",
        functions: ["computeHabituationSummary", "displayOf", "round1", "buildHabituationTrialRecord", "classifyHabituationAnswer", "checkHabituationPresentation", "hsCellOf", "isHsValidForCells", "hsOutliers", "hsCellScores", "diff", "hsValuesOf", "hsTimeCode", "fixationCode", "hsTrialCode", "completeSectionsOf", "cellPipe", "validCountsOf"],
        fingerprint: "748e5f13"
    },
    columns: {
        taskVersion: { en: "The task version, \"1.0\".", de: "Die Aufgabenversion, \"1.0\"." },
        generatorVersion: {
            en: "Version of the rules that drew the trial plan, \"hs-gen-1\".",
            de: "Version der Regeln, nach denen der Durchgangsplan gezogen wurde, \"hs-gen-1\"."
        },
        materialVersion: {
            en: "Version of the drawn shapes and squares, \"hs-shapes-1\" (the same in every language).",
            de: "Version der gezeichneten Formen und Quadrate, \"hs-shapes-1\" (in jeder Sprache gleich)."
        },
        uiLanguage: {
            en: "\"de\" when the page was German at the start of the run, else \"en\".",
            de: "\"de\", wenn die Seite zu Beginn des Durchlaufs deutsch war, sonst \"en\"."
        },
        seed: {
            en: "Seed (a whole number from 1 to 2147483647) from which the practice and all three parts were planned at the start of the run.",
            de: "Startwert (eine ganze Zahl von 1 bis 2147483647), aus dem die Übung und alle drei Teile zu Beginn des Durchlaufs geplant wurden."
        },
        standardShape: {
            en: "The repeated shape A: \"disc\" (a disc at the four corners) or \"cross\" (a plus at the four sides); the new shape B of part 2 is the other one. Assigned by the session; drawn at random on the try-out page.",
            de: "Die wiederholte Form A: \"disc\" (eine Scheibe an den vier Ecken) oder \"cross\" (ein Plus an den vier Seiten); die neue Form B in Teil 2 ist die andere. Von der Sitzung zugewiesen; auf der Probierseite zufällig gezogen."
        },
        eventOrder: {
            en: "Order of the eight squares in the middle in part 3: \"smallFirst\" (small, large, large, small, small, large, large, small) or \"largeFirst\" (large, small, small, large, large, small, small, large). Assigned by the session; drawn at random on the try-out page.",
            de: "Reihenfolge der acht Quadrate in der Mitte in Teil 3: \"smallFirst\" (klein, groß, groß, klein, klein, groß, groß, klein) oder \"largeFirst\" (groß, klein, klein, groß, groß, klein, klein, groß). Von der Sitzung zugewiesen; auf der Probierseite zufällig gezogen."
        },
        display: {
            en: "The display as \"rates;window;ratio\", for example \"60|60|60|60;390x844;3\": the refresh rate in Hz (whole number) measured before the practice, part 1, part 2 and part 3, separated by \"|\" (the last measurement of each, \"x\" when not measured); the window width x height in CSS px at the start of part 1 (\"x\" when part 1 was not reached); the device pixel ratio at the end of the run with up to three decimals. Empty for a skipped run.",
            de: "Die Anzeige als \"Raten;Fenster;Verhältnis\", zum Beispiel \"60|60|60|60;390x844;3\": die Bildwiederholrate in Hz (ganze Zahl), gemessen vor der Übung, Teil 1, Teil 2 und Teil 3, durch \"|\" getrennt (jeweils die letzte Messung, \"x\", wenn nicht gemessen); Breite x Höhe des Fensters in CSS-Pixeln zu Beginn von Teil 1 (\"x\", wenn Teil 1 nicht erreicht wurde); das Pixelverhältnis des Geräts am Ende des Durchlaufs mit bis zu drei Nachkommastellen. Leer bei einem übersprungenen Durchlauf."
        },
        durationSec: {
            en: "Seconds from the start of the practice to the end of the run, one decimal. Empty for a skipped run.",
            de: "Sekunden vom Start der Übung bis zum Ende des Durchlaufs, eine Nachkommastelle. Leer bei einem übersprungenen Durchlauf."
        },
        suspectCount: {
            en: "Always 0: too early answers are counted in prematureCount instead.",
            de: "Immer 0: Zu frühe Antworten stehen stattdessen in prematureCount."
        },
        timeoutRate: {
            en: "Always 0: answers missing in time are counted in timeoutCount instead.",
            de: "Immer 0: Fehlende Antworten in der Zeit stehen stattdessen in timeoutCount."
        },
        skipped: {
            en: "true when the run was ended with \"Skip task\" on the start screen, before any main trial, else false. A skipped run fills only the columns up to seenOnDevice.",
            de: "true, wenn der Durchlauf auf der Startseite mit \"Aufgabe überspringen\" beendet wurde, vor jedem Hauptdurchgang, sonst false. Ein übersprungener Durchlauf füllt nur die Spalten bis seenOnDevice."
        },
        aborted: {
            en: "true when the run was ended later with \"End task\" (from the practice on), else false. An aborted run keeps the values of the trials shown.",
            de: "true, wenn der Durchlauf später mit \"Aufgabe beenden\" beendet wurde (ab der Übung), sonst false. Ein abgebrochener Durchlauf behält die Werte der gezeigten Durchgänge."
        },
        abortPhase: {
            en: "Where \"End task\" ended the run: \"practice\" (the practice and the screen after it), \"part1\", \"pause1\" (the screen after part 1), \"part2\", \"pause2\" (the screen after part 2), \"part3\" or \"question\" (the final question). When ended on the interruption page after the last trial of a part, the screen that follows that part. Empty unless aborted.",
            de: "Wo \"Aufgabe beenden\" den Durchlauf beendete: \"practice\" (die Übung und die Seite danach), \"part1\" (Teil 1), \"pause1\" (die Seite nach Teil 1), \"part2\" (Teil 2), \"pause2\" (die Seite nach Teil 2), \"part3\" (Teil 3) oder \"question\" (die Schlussfrage). Bei einem Ende auf der Unterbrechungsseite nach dem letzten Durchgang eines Teils die Seite, die auf diesen Teil folgt. Leer, wenn nicht abgebrochen."
        },
        repeat: {
            en: "true in a class session when this device had already reached the first main trial in the same session run before (a reload starts the task again), else false.",
            de: "true in einer Klassensitzung, wenn dieses Gerät schon zuvor den ersten Hauptdurchgang im selben Sitzungsdurchlauf erreicht hatte (ein Neuladen startet die Aufgabe neu), sonst false."
        },
        qualityExclude: {
            en: "true when qualityReason has a value, else false: the run is a repeat, or at least 48 main trials were not technically disturbed and fewer than 75% of them were answered correctly (see accuracyPct). Aborting the run does not set it.",
            de: "true, wenn qualityReason einen Wert hat, sonst false: Der Durchlauf ist eine Wiederholung, oder mindestens 48 Hauptdurchgänge waren technisch nicht gestört und weniger als 75 % davon wurden richtig beantwortet (siehe accuracyPct). Ein Abbruch setzt es nicht."
        },
        qualityReason: {
            en: "Why the run is excluded: \"repeat\" (see repeat; it wins over the other), \"accuracy\" (the accuracy rule of qualityExclude) or empty when it is not excluded. A skipped run can only carry \"repeat\".",
            de: "Warum der Durchlauf ausgeschlossen ist: \"repeat\" (siehe repeat; geht dem anderen Grund vor), \"accuracy\" (die Regel zur Trefferquote bei qualityExclude) oder leer, wenn er nicht ausgeschlossen ist. Ein übersprungener Durchlauf kann nur \"repeat\" tragen."
        },
        seenBefore: {
            en: "The answer to the final question whether the student had done this task before: \"yes\", \"no\" or \"unsure\". Empty when the question was skipped or not reached, and for a skipped run.",
            de: "Die Antwort auf die Schlussfrage, ob die Aufgabe schon einmal gemacht wurde: \"yes\" (ja), \"no\" (nein) oder \"unsure\" (nicht sicher). Leer, wenn die Frage übersprungen oder nicht erreicht wurde, und bei einem übersprungenen Durchlauf."
        },
        seenOnDevice: {
            en: "true when this device had shown the main trials of this task before (in an earlier session or on the try-out page, within the last year) or the run is a repeat, else false.",
            de: "true, wenn dieses Gerät die Hauptdurchgänge dieser Aufgabe schon früher gezeigt hatte (in einer früheren Sitzung oder auf der Probierseite, innerhalb des letzten Jahres) oder der Durchlauf eine Wiederholung ist, sonst false."
        },
        mainTrials: hsValue("Number of main trials shown (at most 180: 96 in part 1, 36 in part 2, 48 in part 3).", "Anzahl der gezeigten Hauptdurchgänge (höchstens 180: 96 in Teil 1, 36 in Teil 2, 48 in Teil 3).", "count"),
        correctCount: hsValue("Number of main trials answered on the correct side between 150 and 1500 ms after the arrow's onset, technically intact (including those the 2.5 SD rule later removes).", "Anzahl der Hauptdurchgänge, die 150 bis 1500 ms nach Erscheinen des Pfeils auf der richtigen Seite beantwortet wurden, technisch intakt (auch die, die die 2,5-SD-Regel später entfernt).", "count"),
        errorCount: hsValue("Number of main trials answered on the wrong side between 150 and 1500 ms.", "Anzahl der Hauptdurchgänge, die zwischen 150 und 1500 ms auf der falschen Seite beantwortet wurden.", "count"),
        timeoutCount: hsValue("Number of technically intact main trials without an answer within 1500 ms of the arrow's onset.", "Anzahl der technisch intakten Hauptdurchgänge ohne Antwort innerhalb von 1500 ms nach Erscheinen des Pfeils.", "count"),
        prematureCount: hsValue("Number of technically intact main trials answered less than 150 ms after the arrow's onset, on either side.", "Anzahl der technisch intakten Hauptdurchgänge, die weniger als 150 ms nach Erscheinen des Pfeils beantwortet wurden, auf welcher Seite auch immer.", "count"),
        technicalCount: hsValue("Number of technically disturbed main trials (see faultsByReason: h, g and f); they are never replaced and never scored.", "Anzahl der technisch gestörten Hauptdurchgänge (siehe faultsByReason: h, g und f); sie werden nie ersetzt und nie gewertet.", "count"),
        faultsByReason: hsValue(
            "Four counts as \"h|g|f|w\": technically disturbed main trials because the page was hidden (h), because the window width, the zoom, the pinch zoom, the orientation or the stage changed (g), or because of a frame fault (f: a frame interval from the first frame before the arrow to the arrow's last frame longer than 1.5 median frames, or the 100 ms before the arrow or the arrow's 200 ms off their planned frames by more than one median frame); w: trials of part 3 that were not disturbed themselves but stood in a window of 6 trials taken out of the comparison of the squares (after an interruption or pause inside the window or a frame fault of its square).",
            "Vier Anzahlen als \"h|g|f|w\": technisch gestörte Hauptdurchgänge, weil die Seite verborgen wurde (h), weil sich Fensterbreite, Zoom, Pinch-Zoom, Ausrichtung oder Reizfeld änderten (g) oder wegen eines Bildfehlers (f: ein Bildintervall vom ersten Bild vor dem Pfeil bis zum letzten Bild des Pfeils länger als 1,5 mittlere Bilddauern, oder die 100 ms vor dem Pfeil oder die 200 ms des Pfeils um mehr als eine mittlere Bilddauer neben ihren geplanten Bildern); w: Durchgänge von Teil 3, die selbst nicht gestört waren, aber in einem Fenster von 6 Durchgängen standen, das aus dem Vergleich der Quadrate genommen wurde (nach einer Unterbrechung oder Pause im Fenster oder einem Bildfehler seines Quadrats)."
        ),
        earlyPresses: hsValue("Number of presses in the main trials before the arrow, which are ignored: during the empty stage and the square before a window of part 3, the fixation cross and the 100 ms before the arrow.", "Anzahl der Eingaben in den Hauptdurchgängen vor dem Pfeil, die nicht gewertet werden: während des leeren Felds und des Quadrats vor einem Fenster in Teil 3, des Fixationskreuzes und der 100 ms vor dem Pfeil.", "count"),
        windowBlurs: hsValue("Number of times the browser window lost the focus during a main trial; counted only, the trial stays valid.", "Wie oft das Browserfenster während eines Hauptdurchgangs den Fokus verlor; nur gezählt, der Durchgang bleibt gültig.", "count"),
        inputMethods: hsValue(
            "Answers in time (within 1500 ms) in the main trials that were not technically disturbed, by input, as \"key|mouse|touch|pen|assistive\" (assistive: a click from assistive technology). Since November 2026 an activation by assistive technology is recorded as a key press; the fifth number is then 0.",
            "Antworten in der Zeit (innerhalb von 1500 ms) in technisch nicht gestörten Hauptdurchgängen, nach Eingabeart, als \"key|mouse|touch|pen|assistive\" (Taste, Maus, Berührung, Stift, assistive Technik). Seit November 2026 wird eine Auslösung durch Hilfstechnik als Tastendruck aufgezeichnet; die fünfte Zahl ist dann 0."
        ),
        accuracyPct: hsValue(
            "correctCount as a share of the main trials that were not technically disturbed (correct, wrong side, no answer in time and too early together), in percent with one decimal. Empty without such a trial.",
            "correctCount als Anteil der technisch nicht gestörten Hauptdurchgänge (richtig, falsche Seite, keine Antwort in der Zeit und zu früh zusammen), in Prozent mit einer Nachkommastelle. Leer ohne solchen Durchgang.",
            "percent"
        ),
        costS1: hsValue(
            "Slowing by the repeated shape in section 1 of part 1 (trials 1 to 24): the mean reaction time of the trials with shape A minus that of the trials without a shape (cells A1 and O1 of rtPart1, rounded first), one decimal. Positive: slower with the shape. A cell uses the correct, technically intact answers of 150 to 1500 ms, after the 2.5 SD rule: per part, reaction times more than 2.5 sample standard deviations from the mean of all such answers of the part (with and without a shape) are removed in one pass, only with at least 10 such answers. A cell is missing below its minimum of remaining answers (5 with a shape, 10 without in a section of part 1; part 2: 8 with A, 4 with B, 12 without; part 3: 5 with A, 10 without, per kind of square), and a section of part 1 counts only when all its 24 trials were shown. Empty when a cell is missing.",
            "Verlangsamung durch die wiederholte Form in Abschnitt 1 von Teil 1 (Durchgänge 1 bis 24): mittlere Reaktionszeit der Durchgänge mit Form A minus die der Durchgänge ohne Form (Zellen A1 und O1 von rtPart1, vorher gerundet), eine Nachkommastelle. Positiv: mit der Form langsamer. Eine Zelle nutzt die richtigen, technisch intakten Antworten von 150 bis 1500 ms nach der 2,5-SD-Regel: Je Teil werden Reaktionszeiten, die mehr als 2,5 Stichproben-Standardabweichungen vom Mittelwert aller solchen Antworten des Teils (mit und ohne Form) abweichen, in einem Durchgang entfernt, nur bei mindestens 10 solchen Antworten. Eine Zelle fehlt unter ihrer Mindestzahl verbleibender Antworten (in einem Abschnitt von Teil 1 5 mit Form, 10 ohne; Teil 2: 8 mit A, 4 mit B, 12 ohne; Teil 3: 5 mit A, 10 ohne, je Art des Quadrats), und ein Abschnitt von Teil 1 zählt nur, wenn alle seine 24 Durchgänge gezeigt wurden. Leer, wenn eine Zelle fehlt.",
            "ms"
        ),
        costS2: hsCost(2),
        costS3: hsCost(3),
        costS4: hsCost(4),
        habituationDecrement: hsValue(
            "costS1 minus costS4, one decimal: positive when the slowing by the repeated shape decreased from the first to the last section of part 1. Empty when one of the two is missing (for example in a run ended inside section 4).",
            "costS1 minus costS4, eine Nachkommastelle: positiv, wenn die Verlangsamung durch die wiederholte Form vom ersten zum letzten Abschnitt von Teil 1 abnahm. Leer, wenn einer der beiden Werte fehlt (zum Beispiel bei einem Durchlauf, der in Abschnitt 4 endete).",
            "ms"
        ),
        costT2Same: hsValue("Part 2: slowing by the repeated shape A, cell A minus cell O (trials without a shape) of rtPart2, one decimal. Empty when a cell is missing.", "Teil 2: Verlangsamung durch die wiederholte Form A, Zelle A minus Zelle O (Durchgänge ohne Form) von rtPart2, eine Nachkommastelle. Leer, wenn eine Zelle fehlt.", "ms"),
        costT2New: hsValue("Part 2: slowing by the new shape B at new places, cell B minus cell O, one decimal. Empty when a cell is missing.", "Teil 2: Verlangsamung durch die neue Form B an neuen Orten, Zelle B minus Zelle O, eine Nachkommastelle. Leer, wenn eine Zelle fehlt.", "ms"),
        changeEffect: hsValue("costT2New minus costT2Same, one decimal: positive when the new shape slowed more than the repeated one. Empty when one of the two is missing.", "costT2New minus costT2Same, eine Nachkommastelle: positiv, wenn die neue Form stärker verlangsamte als die wiederholte. Leer, wenn einer der beiden Werte fehlt.", "ms"),
        costT3Small: hsValue("Part 3: slowing by shape A in the windows after the small pale square, cell kA minus cell kO of rtPart3, one decimal. Trials of windows taken out of the comparison (see faultsByReason, w) do not count. Empty when a cell is missing.", "Teil 3: Verlangsamung durch Form A in den Fenstern nach dem kleinen blassen Quadrat, Zelle kA minus Zelle kO von rtPart3, eine Nachkommastelle. Durchgänge aus Fenstern, die aus dem Vergleich genommen wurden (siehe faultsByReason, w), zählen nicht. Leer, wenn eine Zelle fehlt.", "ms"),
        costT3Large: hsValue("The same after the large dark square, cell gA minus cell gO.", "Dasselbe nach dem großen dunklen Quadrat, Zelle gA minus Zelle gO.", "ms"),
        eventEffect: hsValue("costT3Large minus costT3Small, one decimal: positive when the slowing was larger after the large square. Empty when one of the two is missing.", "costT3Large minus costT3Small, eine Nachkommastelle: positiv, wenn die Verlangsamung nach dem großen Quadrat größer war. Leer, wenn einer der beiden Werte fehlt.", "ms"),
        medianRtNone: hsValue(
            "Median reaction time of all main trials without a shape (all three parts) answered correctly between 150 and 1500 ms, one decimal; the 2.5 SD rule does not apply here, and trials of windows taken out of the comparison count. Empty without such a trial.",
            "Median der Reaktionszeit aller Hauptdurchgänge ohne Form (alle drei Teile), die zwischen 150 und 1500 ms richtig beantwortet wurden, eine Nachkommastelle; die 2,5-SD-Regel gilt hier nicht, und Durchgänge aus Fenstern, die aus dem Vergleich genommen wurden, zählen mit. Leer ohne solchen Durchgang.",
            "ms"
        ),
        rtPart1: hsValue(
            "The cell means of part 1 in ms (one decimal, computed as in costS1) as \"A1|O1|A2|O2|A3|O3|A4|O4\": per section 1 to 4 the trials with shape A, then those without a shape; \"-\" for a missing cell.",
            "Die Zellmittelwerte von Teil 1 in ms (eine Nachkommastelle, berechnet wie bei costS1) als \"A1|O1|A2|O2|A3|O3|A4|O4\": je Abschnitt 1 bis 4 die Durchgänge mit Form A, dann die ohne Form; \"-\" für eine fehlende Zelle."
        ),
        rtPart2: hsValue(
            "The cell means of part 2 as \"A|B|O\": trials with the repeated shape A, with the new shape B, without a shape; \"-\" for a missing cell.",
            "Die Zellmittelwerte von Teil 2 als \"A|B|O\": Durchgänge mit der wiederholten Form A, mit der neuen Form B, ohne Form; \"-\" für eine fehlende Zelle."
        ),
        rtPart3: hsValue(
            "The cell means of part 3 as \"kA|kO|gA|gO\": after the small square (k) with shape A and without a shape, then after the large square (g); \"-\" for a missing cell.",
            "Die Zellmittelwerte von Teil 3 als \"kA|kO|gA|gO\": nach dem kleinen Quadrat (k) mit Form A und ohne Form, dann nach dem großen Quadrat (g); \"-\" für eine fehlende Zelle."
        ),
        validCounts: hsValue(
            "Per cell \"used/removed\": the answers in the cell mean and those the 2.5 SD rule removed, for the 15 cells in the order A1, O1, A2, O2, A3, O3, A4, O4 (part 1), A, B, O (part 2), kA, kO, gA, gO (part 3), separated by \"|\". The used count is given also when the cell is missing.",
            "Je Zelle \"verwendet/entfernt\": die Antworten im Zellmittelwert und die von der 2,5-SD-Regel entfernten, für die 15 Zellen in der Reihenfolge A1, O1, A2, O2, A3, O3, A4, O4 (Teil 1), A, B, O (Teil 2), kA, kO, gA, gO (Teil 3), durch \"|\" getrennt. Die verwendete Zahl steht auch da, wenn die Zelle fehlt."
        ),
        trialsP1a: hsValue(
            `Part 1, sections 1 and 2 (trials 1 to 48), 6 characters per trial: the place (0 without a shape, 1 to 4 for one of shape A's four places), ${HS_TRIAL_TAIL.en}`,
            `Teil 1, Abschnitte 1 und 2 (Durchgänge 1 bis 48), 6 Zeichen je Durchgang: der Ort (0 ohne Form, 1 bis 4 für einen der vier Orte von Form A), ${HS_TRIAL_TAIL.de}`
        ),
        trialsP1b: hsValue("Part 1, sections 3 and 4 (trials 49 to 96), coded as in trialsP1a.", "Teil 1, Abschnitte 3 und 4 (Durchgänge 49 bis 96), kodiert wie in trialsP1a."),
        trialsP2: hsValue(
            "Part 2 (36 trials), 7 characters per trial: O (no shape), A or B, then the place (0 without a shape, else 1 to 4 among the shape's own four places) and the rest as in trialsP1a.",
            "Teil 2 (36 Durchgänge), 7 Zeichen je Durchgang: O (keine Form), A oder B, dann der Ort (0 ohne Form, sonst 1 bis 4 unter den vier eigenen Orten der Form) und der Rest wie in trialsP1a."
        ),
        trialsP3: hsValue(
            "Part 3 (48 trials in 8 windows of 6), 7 characters per trial: k (window after the small square) or g (after the large square), in capitals K or G when the trial is taken out of the comparison of the squares (an interruption or pause earlier in its window, or a frame fault of the window's square), then the place (0 without a shape, 1 to 4 for shape A) and the rest as in trialsP1a.",
            "Teil 3 (48 Durchgänge in 8 Fenstern zu 6), 7 Zeichen je Durchgang: k (Fenster nach dem kleinen Quadrat) oder g (nach dem großen Quadrat), groß als K oder G, wenn der Durchgang aus dem Vergleich der Quadrate genommen ist (eine Unterbrechung oder Pause früher in seinem Fenster oder ein Bildfehler des Quadrats des Fensters), dann der Ort (0 ohne Form, 1 bis 4 für Form A) und der Rest wie in trialsP1a."
        )
    }
}

// --- operant_fixed_schedules -------------------------------------------------------------

function opTimes(round: number, part: "a" | "b" | "c"): ColumnDescription {
    if (round === 1 && part === "a") {
        return {
            en: "The accepted press times of round 1, first part. Each press is one token: its time since the round's active start in centiseconds (hundredths of a second, rounded), as the difference to the press before (the first to 0), written in base 62 (0 to 9, A to Z, a to z for 0 to 61): one character below 62, \"_\" and two characters up to 3843, \"~\" and three characters beyond. The tokens fill tB1a, then tB1b, then tB1c, each at most 400 characters, without splitting a token; presses that do not fit are not stored (blockStatus then carries \"*\"), the counts and rates still use them. Empty for a round not run or without presses.",
            de: "Die angenommenen Druckzeiten von Runde 1, erster Teil. Jeder Druck ist ein Zeichenblock: seine Zeit seit dem Beginn der aktiven Zeit der Runde in Zentisekunden (Hundertstelsekunden, gerundet), als Abstand zum vorigen Druck (der erste zu 0), zur Basis 62 geschrieben (0 bis 9, A bis Z, a bis z für 0 bis 61): ein Zeichen unter 62, \"_\" und zwei Zeichen bis 3843, \"~\" und drei Zeichen darüber. Die Zeichenblöcke füllen tB1a, dann tB1b, dann tB1c, je höchstens 400 Zeichen, ohne einen Block zu teilen; Drucke, die nicht hineinpassen, werden nicht gespeichert (blockStatus trägt dann \"*\"), die Anzahlen und Raten nutzen sie trotzdem. Leer bei einer nicht gespielten Runde oder ohne Drucke."
        }
    }
    const which = { a: { en: "first", de: "erster" }, b: { en: "second", de: "zweiter" }, c: { en: "third", de: "dritter" } }[part]
    const tail = part === "a" ? { en: "", de: "" } : { en: " Empty when the earlier parts held every press.", de: " Leer, wenn die vorigen Teile alle Drucke enthielten." }
    return {
        en: `The accepted press times of round ${round}, ${which.en} part, coded as in tB1a.${tail.en}`,
        de: `Die angenommenen Druckzeiten von Runde ${round}, ${which.de} Teil, kodiert wie in tB1a.${tail.de}`
    }
}

const OP_RULE_ROUNDS = {
    en: "Only when both rounds of the rule are complete (status c); else empty.",
    de: "Nur wenn beide Runden der Regel vollständig sind (Status c); sonst leer."
}

const operantFixedSchedules: TaskColumnDescriptions = {
    version: "1.0",
    source: {
        file: "operantFixedSchedulesLogic.ts",
        functions: ["computeOperantFixedSchedulesSummary", "round", "notRunRecord", "scoreOpRound", "scoreOpPresses", "applyOpPress", "createOpScheduleState", "opSegmentsOf", "opPostPointPauses", "opRoundPlan", "encodeOpTimeTokens", "encodeOpRoundTimes", "base62", "toCentiseconds", "opEndOutcome", "opIsRepeat"],
        fingerprint: "80f09bd8"
    },
    columns: {
        materialVersion: {
            en: "Version of the task material, \"operant-own-v1\" (the same in every language).",
            de: "Version des Aufgabenmaterials, \"operant-own-v1\" (in jeder Sprache gleich)."
        },
        uiLanguage: {
            en: "Language code of the page the student worked on, for example \"en\", \"de\", \"fr\", \"es\", \"it\" or \"pt-BR\".",
            de: "Sprachcode der Seite, auf der gearbeitet wurde, zum Beispiel \"en\", \"de\", \"fr\", \"es\", \"it\" oder \"pt-BR\"."
        },
        scheduleOrder: {
            en: "The rules of rounds 1 to 4: \"FR-FI-FI-FR\" or \"FI-FR-FR-FI\". FR: a point for every 8th accepted press (the count starts at 0 in every round); FI: a point for the first press at least 6000 ms after the start of the round or after the last point. Assigned by the session; drawn at random on the try-out page.",
            de: "Die Regeln der Runden 1 bis 4: \"FR-FI-FI-FR\" oder \"FI-FR-FR-FI\". FR: ein Punkt für jeden 8. angenommenen Druck (die Zählung beginnt in jeder Runde bei 0); FI: ein Punkt für den ersten Druck mindestens 6000 ms nach dem Beginn der Runde oder nach dem letzten Punkt. Von der Sitzung zugewiesen; auf der Probierseite zufällig gezogen."
        },
        circleSchedule: {
            en: "The rule of the machine marked by the circle: \"FR\" or \"FI\"; the square machine has the other rule. Assigned by the session; drawn at random on the try-out page.",
            de: "Die Regel der mit dem Kreis markierten Maschine: \"FR\" oder \"FI\"; die Maschine mit dem Quadrat hat die andere Regel. Von der Sitzung zugewiesen; auf der Probierseite zufällig gezogen."
        },
        inputMode: {
            en: "The input chosen at the start: \"keyboard\" (the space bar) or \"pointer\" (the on-screen button, by mouse or touch). Empty when the run ended before a choice.",
            de: "Die zu Beginn gewählte Eingabe: \"keyboard\" (die Leertaste) oder \"pointer\" (die Schaltfläche auf dem Bildschirm, mit Maus oder Berührung). Leer, wenn der Durchlauf vor einer Wahl endete."
        },
        inputChanges: {
            en: "How often the input was changed to the other one before the main rounds (by going back to the choice).",
            de: "Wie oft vor den Hauptrunden zur anderen Eingabe gewechselt wurde (über die Rückkehr zur Auswahl).",
            unit: "count"
        },
        practicePresses: {
            en: "Presses in the last practice of 20 s that ran to its end (a separate machine with a point for every press; not scored). Empty without such a practice.",
            de: "Drucke in der letzten Übung von 20 s, die bis zu ihrem Ende lief (eine eigene Maschine mit einem Punkt für jeden Druck; nicht gewertet). Leer ohne solche Übung.",
            unit: "count"
        },
        complete: {
            en: "true when all four rounds ran their 75 active seconds to the end (status c) and the run was not ended early, else false. An end chosen after the active time of round 4 keeps it true.",
            de: "true, wenn alle vier Runden ihre 75 aktiven Sekunden bis zum Ende liefen (Status c) und der Durchlauf nicht vorzeitig beendet wurde, sonst false. Ein Beenden nach der aktiven Zeit von Runde 4 lässt es true."
        },
        blockStatus: {
            en: "The status of rounds 1 to 4, separated by \"|\" (for example \"c|c|b*|c\"): \"c\" complete, \"h\" the page was hidden or left, \"b\" another window came to the front, \"s\" the device or browser paused (no timer tick for 1.5 s while visible, or a frozen page), \"v\" the view changed (window width, zoom, pinch zoom or orientation), \"a\" the round was ended early by the student, \"n\" not run. A round with h, b, s or v ended at once and keeps its presses up to then. A trailing \"*\" means that not every press fitted into the stored times (tB columns).",
            de: "Der Status der Runden 1 bis 4, durch \"|\" getrennt (zum Beispiel \"c|c|b*|c\"): \"c\" vollständig, \"h\" die Seite wurde verborgen oder verlassen, \"b\" ein anderes Fenster kam in den Vordergrund, \"s\" das Gerät oder der Browser pausierte (1,5 s kein Zeitgeber-Takt bei sichtbarer Seite oder eine eingefrorene Seite), \"v\" die Ansicht änderte sich (Fensterbreite, Zoom, Pinch-Zoom oder Ausrichtung), \"a\" die Runde wurde vorzeitig beendet, \"n\" nicht gespielt. Eine Runde mit h, b, s oder v endete sofort und behält ihre Drucke bis dahin. Ein \"*\" am Ende bedeutet, dass nicht alle Drucke in die gespeicherten Zeiten (tB-Spalten) passten."
        },
        pressesByBlock: {
            en: "Accepted presses per round 1 to 4, separated by \"|\"; an empty place for a round not run. Accepted: a fresh press within the round's 75 active seconds (see discards for the presses that did not count).",
            de: "Angenommene Drucke je Runde 1 bis 4, durch \"|\" getrennt; eine leere Stelle bei einer nicht gespielten Runde. Angenommen: ein neuer Druck innerhalb der 75 aktiven Sekunden der Runde (siehe discards für die nicht gezählten Drucke)."
        },
        pointsByBlock: {
            en: "Points per round 1 to 4, separated by \"|\", from replaying the accepted presses through the round's rule; an empty place for a round not run.",
            de: "Punkte je Runde 1 bis 4, durch \"|\" getrennt, aus dem erneuten Durchspielen der angenommenen Drucke nach der Regel der Runde; eine leere Stelle bei einer nicht gespielten Runde."
        },
        segments: {
            en: "Accepted presses per 15 s of each round (0 to 15, 15 to 30, 30 to 45, 45 to 60, 60 to 75 s), five numbers joined by \",\" per round and the rounds 1 to 4 separated by \"|\" (\"12,15,10,8,9|…\"); an empty place for a round not run.",
            de: "Angenommene Drucke je 15 s jeder Runde (0 bis 15, 15 bis 30, 30 bis 45, 45 bis 60, 60 bis 75 s), fünf Zahlen mit \",\" verbunden je Runde und die Runden 1 bis 4 durch \"|\" getrennt (\"12,15,10,8,9|…\"); eine leere Stelle bei einer nicht gespielten Runde."
        },
        blockTimes: {
            en: "Start and end of each round's active time in ms after the start of the main rounds, as \"start-end\", rounds 1 to 4 separated by \"|\" (\"3012-78012|…\"); for a round that ended early or was interrupted the end is where it stopped. An empty place for a round not run.",
            de: "Beginn und Ende der aktiven Zeit jeder Runde in ms nach dem Start der Hauptrunden, als \"Beginn-Ende\", die Runden 1 bis 4 durch \"|\" getrennt (\"3012-78012|…\"); bei einer vorzeitig beendeten oder unterbrochenen Runde ist das Ende der Abbruchzeitpunkt. Eine leere Stelle bei einer nicht gespielten Runde."
        },
        rateFR: {
            en: `Press rate under FR: the accepted presses of the two FR rounds divided by their 150 s, per minute, one decimal. ${OP_RULE_ROUNDS.en}`,
            de: `Druckrate unter FR: die angenommenen Drucke der beiden FR-Runden geteilt durch ihre 150 s, pro Minute, eine Nachkommastelle. ${OP_RULE_ROUNDS.de}`
        },
        rateFI: {
            en: `The same press rate under FI. ${OP_RULE_ROUNDS.en}`,
            de: `Dieselbe Druckrate unter FI. ${OP_RULE_ROUNDS.de}`
        },
        rateDiff: {
            en: "rateFR minus rateFI, presses per minute, one decimal: positive when the student pressed faster under FR. Only when the run is complete (see complete); else empty.",
            de: "rateFR minus rateFI, Drucke pro Minute, eine Nachkommastelle: positiv, wenn unter FR schneller gedrückt wurde. Nur wenn der Durchlauf vollständig ist (siehe complete); sonst leer."
        },
        pointsPerMinFR: {
            en: `Points of the two FR rounds per minute (over their 150 s), one decimal. ${OP_RULE_ROUNDS.en}`,
            de: `Punkte der beiden FR-Runden pro Minute (über ihre 150 s), eine Nachkommastelle. ${OP_RULE_ROUNDS.de}`
        },
        pointsPerMinFI: {
            en: `The same for the two FI rounds. ${OP_RULE_ROUNDS.en}`,
            de: `Dasselbe für die beiden FI-Runden. ${OP_RULE_ROUNDS.de}`
        },
        pointsPerPressFR: {
            en: `Points per accepted press over the two FR rounds, three decimals. ${OP_RULE_ROUNDS.en} Also empty with 0 presses.`,
            de: `Punkte je angenommenem Druck über die beiden FR-Runden, drei Nachkommastellen. ${OP_RULE_ROUNDS.de} Leer auch bei 0 Drucken.`
        },
        pointsPerPressFI: {
            en: `The same for the two FI rounds. ${OP_RULE_ROUNDS.en} Also empty with 0 presses.`,
            de: `Dasselbe für die beiden FI-Runden. ${OP_RULE_ROUNDS.de} Leer auch bei 0 Drucken.`
        },
        prpMedianFR: {
            en: `Median time from a point to the next accepted press over the two FR rounds, whole milliseconds. A point with no press after it in its round is left out (counted as censored in prpCounts), never filled with the remaining time. ${OP_RULE_ROUNDS.en} Also empty with fewer than 3 such intervals.`,
            de: `Median der Zeit von einem Punkt bis zum nächsten angenommenen Druck über die beiden FR-Runden, in ganzen Millisekunden. Ein Punkt ohne folgenden Druck in seiner Runde zählt nicht (in prpCounts als zensiert gezählt) und wird nie mit der Restzeit gefüllt. ${OP_RULE_ROUNDS.de} Leer auch bei weniger als 3 solchen Abständen.`,
            unit: "ms"
        },
        prpMedianFI: {
            en: `The same median for the two FI rounds. ${OP_RULE_ROUNDS.en} Also empty with fewer than 3 such intervals.`,
            de: `Derselbe Median für die beiden FI-Runden. ${OP_RULE_ROUNDS.de} Leer auch bei weniger als 3 solchen Abständen.`,
            unit: "ms"
        },
        prpCounts: {
            en: "Four counts as \"FR complete|FR censored|FI complete|FI censored\": per rule the points followed by a press in the same round (complete intervals) and the points without one before the round ended (censored). 0 for a rule whose two rounds are not both complete.",
            de: "Vier Anzahlen als \"FR vollständig|FR zensiert|FI vollständig|FI zensiert\": je Regel die Punkte, auf die in derselben Runde ein Druck folgte (vollständige Abstände), und die Punkte ohne solchen vor dem Ende der Runde (zensiert). 0 bei einer Regel, deren beide Runden nicht vollständig sind."
        },
        discards: {
            en: "Presses that did not count, summed over the main rounds, as \"keyRepeat|extraPointer|outside|otherMode\": a held space bar (auto repeats and presses while the key was still down), a second finger or pointer while another was down, presses during the countdown or after the end of the active time, and the other input (the space bar in pointer mode, a pointer on the key picture in keyboard mode).",
            de: "Nicht gezählte Drucke, über die Hauptrunden summiert, als \"keyRepeat|extraPointer|outside|otherMode\": eine gehaltene Leertaste (automatische Wiederholungen und Drucke, solange die Taste noch unten war), ein zweiter Finger oder Zeiger, während ein anderer unten war, Drucke während des Countdowns oder nach dem Ende der aktiven Zeit, und die andere Eingabe (die Leertaste im Zeigermodus, ein Zeiger auf dem Tastenbild im Tastaturmodus)."
        },
        fiPts: {
            en: "Per round 1 to 4, separated by \"|\": for an FI round the numbers of the accepted presses (counted from 1) that earned a point, joined by \",\"; an empty place for an FR round and for a round not run.",
            de: "Je Runde 1 bis 4, durch \"|\" getrennt: bei einer FI-Runde die Nummern der angenommenen Drucke (ab 1 gezählt), die einen Punkt brachten, mit \",\" verbunden; eine leere Stelle bei einer FR-Runde und bei einer nicht gespielten Runde."
        },
        aborted: {
            en: "true when the student ended the run early with \"End early\" before the active time of round 4 was over, else false.",
            de: "true, wenn der Durchlauf mit „Vorzeitig beenden“ beendet wurde, bevor die aktive Zeit von Runde 4 vorbei war, sonst false."
        },
        abortPhase: {
            en: "Where the run was ended early: \"choose\" (the choice of input), \"practice\" (the practice and its screen), \"mainIntro\" (the screen before the main rounds), \"countdown\" (the countdown of a main round), \"round\" (the active time of a main round) or \"pause\" (any other point between the main rounds, also the moment just after a round's active time). Empty unless aborted.",
            de: "Wo der Durchlauf vorzeitig beendet wurde: \"choose\" (die Wahl der Eingabe), \"practice\" (die Übung und ihre Seite), \"mainIntro\" (die Seite vor den Hauptrunden), \"countdown\" (der Countdown einer Hauptrunde), \"round\" (die aktive Zeit einer Hauptrunde) oder \"pause\" (jede andere Stelle zwischen den Hauptrunden, auch der Moment direkt nach der aktiven Zeit einer Runde). Leer, wenn nicht abgebrochen."
        },
        studyInterrupted: {
            en: "true when at least one round was technically interrupted (status h, b, s or v in blockStatus), else false.",
            de: "true, wenn mindestens eine Runde technisch unterbrochen wurde (Status h, b, s oder v in blockStatus), sonst false."
        },
        repeat: {
            en: "true in a class session when this device had already begun round 1 in the same session run before, or when the task was started again in the same browser tab after round 1 had begun there in the same session run (reloadRestart), else false.",
            de: "true in einer Klassensitzung, wenn dieses Gerät schon zuvor Runde 1 im selben Sitzungsdurchlauf begonnen hatte oder wenn die Aufgabe im selben Browser-Tab neu gestartet wurde, nachdem Runde 1 dort im selben Sitzungsdurchlauf begonnen hatte (reloadRestart), sonst false."
        },
        reloadRestart: {
            en: "true in a class session when the task was started again in the same browser tab (for example after a reload) after round 1 had begun there in the same session run, else false.",
            de: "true in einer Klassensitzung, wenn die Aufgabe im selben Browser-Tab erneut gestartet wurde (zum Beispiel nach einem Neuladen), nachdem Runde 1 dort im selben Sitzungsdurchlauf begonnen hatte, sonst false."
        },
        durationSec: {
            en: "Seconds from the start of the main rounds to the end of the run, whole number. Empty when the main rounds were never started.",
            de: "Sekunden vom Start der Hauptrunden bis zum Ende des Durchlaufs, ganze Zahl. Leer, wenn die Hauptrunden nie gestartet wurden."
        },
        qualityExclude: {
            en: "true when the run is not complete (see complete) or is a repeat, else false. A low rate, few points or an unexpected difference never set it.",
            de: "true, wenn der Durchlauf nicht vollständig ist (siehe complete) oder eine Wiederholung ist, sonst false. Eine niedrige Rate, wenige Punkte oder ein unerwarteter Unterschied setzen es nie."
        },
        suspectCount: {
            en: "Always 0: this task does not check for too fast responses.",
            de: "Immer 0: Diese Aufgabe prüft nicht auf zu schnelle Antworten."
        },
        timeoutRate: {
            en: "Always 0: this task has no response deadline.",
            de: "Immer 0: Diese Aufgabe hat keine Antwortfrist."
        },
        tB1a: opTimes(1, "a"),
        tB1b: opTimes(1, "b"),
        tB1c: opTimes(1, "c"),
        tB2a: opTimes(2, "a"),
        tB2b: opTimes(2, "b"),
        tB2c: opTimes(2, "c"),
        tB3a: opTimes(3, "a"),
        tB3b: opTimes(3, "b"),
        tB3c: opTimes(3, "c"),
        tB4a: opTimes(4, "a"),
        tB4b: opTimes(4, "b"),
        tB4c: opTimes(4, "c")
    }
}

// --- valence_contingency -------------------------------------------------------------

// the measurement phase and the valid times, as the summary uses them
const VCL_VALID = {
    en: "Blocks 2 and 3 only (block 1 is the learning lead-in). A valid correct time: the right category, answered 200 to 1800 ms after the word's onset, the trial technically valid.",
    de: "Nur Blöcke 2 und 3 (Block 1 ist der Lernanlauf). Eine gültige richtige Zeit: die richtige Kategorie, 200 bis 1800 ms nach Erscheinen des Worts beantwortet, der Durchgang technisch gültig."
}

const VCL_QUESTIONS_ASKED = {
    en: "Empty unless all four questions were asked.",
    de: "Leer, wenn nicht alle vier Fragen gestellt wurden."
}

const VCL_CODE = {
    en: "7 characters per trial without separators: the letter string (a TAFEKU, b BONIVA or in the English pool BOGINU, c LUMASE, d RIPODA; x for XXXX in the practice), the word (1 to 3 the pleasant words, 4 to 6 the unpleasant ones, in list order), the state, in capitals for a rare pairing (c correct in 200 to 1800 ms, w wrong category in 200 to 1800 ms, t no answer within 1800 ms, e or f an answer under 200 ms with the right or the wrong category, technically invalid: h hidden page, b another window in front, g window size or zoom changed, m the letter string alone more than 50 ms off its 250 ms; n not shown because the run had ended), then the time from the word's onset in ms as four digits when there was an answer (also for m), else \"----\" (\"b5W0712\").",
    de: "7 Zeichen je Durchgang ohne Trennzeichen: die Buchstabenfolge (a TAFEKU, b BONIVA oder im englischen Pool BOGINU, c LUMASE, d RIPODA; x für XXXX in der Übung), das Wort (1 bis 3 die angenehmen Wörter, 4 bis 6 die unangenehmen, in Listenreihenfolge), der Zustand, groß geschrieben bei einer seltenen Kombination (c richtig in 200 bis 1800 ms, w falsche Kategorie in 200 bis 1800 ms, t keine Antwort innerhalb von 1800 ms, e oder f eine Antwort unter 200 ms mit der richtigen oder der falschen Kategorie, technisch ungültig: h verborgene Seite, b anderes Fenster im Vordergrund, g Fenstergröße oder Zoom geändert, m die Buchstabenfolge allein mehr als 50 ms neben ihren 250 ms; n nicht gezeigt, weil der Durchlauf schon beendet war), dann die Zeit ab Erscheinen des Worts in ms als vier Ziffern, wenn geantwortet wurde (auch bei m), sonst \"----\" (\"b5W0712\")."
}

function vclBlock(block: number): ColumnDescription {
    if (block === 1) {
        return {
            en: `Block 1, its 48 prepared trials in their order (336 characters, also for trials never shown). ${VCL_CODE.en}`,
            de: `Block 1, seine 48 vorbereiteten Durchgänge in ihrer Reihenfolge (336 Zeichen, auch für nie gezeigte Durchgänge). ${VCL_CODE.de}`
        }
    }
    return { en: `Block ${block}, coded as in trialsB1.`, de: `Block ${block}, kodiert wie in trialsB1.` }
}

const valenceContingency: TaskColumnDescriptions = {
    version: "1.0",
    source: {
        file: "valenceContingencyLogic.ts",
        functions: ["computeValenceContingencySummary", "round", "meanOf", "cell", "scoreVclNonword", "vclRtMinimaMet", "vclErrorMinimaMet", "vclBlockMedians", "vclTrialState", "vclIsCorrect", "vclIsTechnicalState", "vclTrainedValence", "encodeVclTrial", "answerCode", "time4"],
        fingerprint: "06ed679b"
    },
    columns: {
        materialVersion: {
            en: "Version of the word material: \"valence-own-de-v1\" (the German words) or \"valence-own-en-v1\" (the English pool), as in language.",
            de: "Version des Wortmaterials: \"valence-own-de-v1\" (die deutschen Wörter) oder \"valence-own-en-v1\" (der englische Pool), wie bei language."
        },
        language: {
            en: "Language of the words: \"de\" or \"en\". The session's material language when it fixes one, else the language of the device's page at the start of the run: German gets \"de\", every other language \"en\".",
            de: "Sprache der Wörter: \"de\" oder \"en\". Die Materialsprache der Sitzung, wenn sie eine festlegt, sonst die Sprache der Seite des Geräts zu Beginn des Durchlaufs: Deutsch ergibt \"de\", jede andere Sprache \"en\"."
        },
        predictorSplit: {
            en: "Which two letter strings announce mostly pleasant words (in 9 of their 12 trials per block), by their initials: T TAFEKU, B BONIVA (English pool BOGINU), L LUMASE, R RIPODA; one of \"TB\", \"TL\", \"TR\", \"BL\", \"BR\", \"LR\". The other two announce mostly unpleasant words. Assigned by the session; a run without an assignment draws it from its seed.",
            de: "Welche zwei Buchstabenfolgen überwiegend angenehme Wörter ankündigen (in 9 ihrer 12 Durchgänge je Block), nach ihren Anfangsbuchstaben: T TAFEKU, B BONIVA (englischer Pool BOGINU), L LUMASE, R RIPODA; eines von \"TB\", \"TL\", \"TR\", \"BL\", \"BR\", \"LR\". Die anderen beiden kündigen überwiegend unangenehme Wörter an. Von der Sitzung zugewiesen; ein Durchlauf ohne Zuweisung zieht es aus seinem Startwert."
        },
        keyMapping: {
            en: "The side of \"Pleasant\": \"positiveLeft\" (F or the left answer area) or \"positiveRight\" (J or the right area). Assigned by the session; a run without an assignment draws it from its seed.",
            de: "Die Seite von \"Angenehm\": \"positiveLeft\" (F oder das linke Antwortfeld) oder \"positiveRight\" (J oder das rechte Feld). Von der Sitzung zugewiesen; ein Durchlauf ohne Zuweisung zieht es aus seinem Startwert."
        },
        seed: {
            en: "Seed (a whole number from 1 to 2147483647) from which the practice order, the order of the three blocks and the order of the four questions were drawn at the start.",
            de: "Startwert (eine ganze Zahl von 1 bis 2147483647), aus dem die Reihenfolge der Übung, der drei Blöcke und der vier Fragen zu Beginn gezogen wurde."
        },
        practiceCorrect: {
            en: "Practice trials (of 12) answered with the right category 200 to 1800 ms after the word's onset, technically valid. Empty without a practice trial.",
            de: "Übungsdurchgänge (von 12), die 200 bis 1800 ms nach Erscheinen des Worts mit der richtigen Kategorie beantwortet wurden, technisch gültig. Leer ohne Übungsdurchgang.",
            unit: "count"
        },
        mainShown: {
            en: "Number of main trials shown (answered, without an answer in time or technically invalid), at most 144.",
            de: "Anzahl der gezeigten Hauptdurchgänge (beantwortet, ohne Antwort in der Zeit oder technisch ungültig), höchstens 144.",
            unit: "count"
        },
        complete: {
            en: "true when all 144 main trials were shown and the task was not skipped, else false.",
            de: "true, wenn alle 144 Hauptdurchgänge gezeigt wurden und die Aufgabe nicht übersprungen wurde, sonst false."
        },
        technicalCount: {
            en: "Number of technically invalid main trials (see technicalCauses); they are never replaced.",
            de: "Anzahl der technisch ungültigen Hauptdurchgänge (siehe technicalCauses); sie werden nie ersetzt.",
            unit: "count"
        },
        technicalCauses: {
            en: "technicalCount by cause as \"hidden|blur|window|timing\": the page was hidden, another window came to the front, the window width, zoom or pinch zoom changed (each from the fixation to the answer), or the letter string alone was measured more than 50 ms off its 250 ms (the answer is kept, but the trial is invalid).",
            de: "technicalCount nach Ursache als \"hidden|blur|window|timing\": die Seite wurde verborgen, ein anderes Fenster kam in den Vordergrund, Fensterbreite, Zoom oder Pinch-Zoom änderten sich (jeweils von der Fixation bis zur Antwort), oder die Buchstabenfolge allein wurde mehr als 50 ms neben ihren 250 ms gemessen (die Antwort bleibt erhalten, der Durchgang ist aber ungültig)."
        },
        rtEvaluable: {
            en: `true when the task was not skipped and every one of the four letter strings has at least 12 valid correct times in frequent and 4 in rare pairings, else false. ${VCL_VALID.en}`,
            de: `true, wenn die Aufgabe nicht übersprungen wurde und jede der vier Buchstabenfolgen mindestens 12 gültige richtige Zeiten in häufigen und 4 in seltenen Kombinationen hat, sonst false. ${VCL_VALID.de}`
        },
        rtReason: {
            en: "\"ok\" when every letter string reaches the minimum of rtEvaluable, \"tooFew\" when one does not, \"skipped\" when the task was skipped.",
            de: "\"ok\", wenn jede Buchstabenfolge die Mindestzahl von rtEvaluable erreicht, \"tooFew\", wenn eine sie verfehlt, \"skipped\", wenn die Aufgabe übersprungen wurde."
        },
        frequentRt: {
            en: `Per letter string the median of its valid correct times in frequent pairings (a word of the category the string announces), then the mean of the four medians; not rounded (a multiple of 0.125 ms). ${VCL_VALID.en} Empty unless rtEvaluable is true.`,
            de: `Je Buchstabenfolge der Median ihrer gültigen richtigen Zeiten in häufigen Kombinationen (ein Wort der Kategorie, die sie ankündigt), dann der Mittelwert der vier Mediane; nicht gerundet (ein Vielfaches von 0,125 ms). ${VCL_VALID.de} Leer, wenn rtEvaluable nicht true ist.`,
            unit: "ms"
        },
        rareRt: {
            en: "The same for rare pairings (a word of the other category). Empty unless rtEvaluable is true.",
            de: "Dasselbe für seltene Kombinationen (ein Wort der anderen Kategorie). Leer, wenn rtEvaluable nicht true ist.",
            unit: "ms"
        },
        rtContrast: {
            en: "rareRt minus frequentRt, which equals the unweighted mean of the four per string differences (rare median minus frequent median); not rounded. Positive: slower in rare pairings. Empty unless rtEvaluable is true.",
            de: "rareRt minus frequentRt, gleich dem ungewichteten Mittelwert der vier Differenzen je Buchstabenfolge (Median selten minus Median häufig); nicht gerundet. Positiv: in seltenen Kombinationen langsamer. Leer, wenn rtEvaluable nicht true ist.",
            unit: "ms"
        },
        rtByNonword: {
            en: "Per letter string a to d (TAFEKU, BONIVA or BOGINU, LUMASE, RIPODA) \"frequent median|rare median\" of the valid correct times in blocks 2 and 3, one decimal, \"-\" without such a time; the four strings separated by \";\". Given also when the minima are not reached.",
            de: "Je Buchstabenfolge a bis d (TAFEKU, BONIVA oder BOGINU, LUMASE, RIPODA) \"Median häufig|Median selten\" der gültigen richtigen Zeiten in den Blöcken 2 und 3, eine Nachkommastelle, \"-\" ohne solche Zeit; die vier Buchstabenfolgen durch \";\" getrennt. Steht auch da, wenn die Mindestzahlen nicht erreicht sind."
        },
        rtCountsByNonword: {
            en: "Per letter string a to d the number of valid correct times behind rtByNonword, \"frequent|rare\", the strings separated by \";\".",
            de: "Je Buchstabenfolge a bis d die Zahl der gültigen richtigen Zeiten hinter rtByNonword, \"häufig|selten\", die Buchstabenfolgen durch \";\" getrennt."
        },
        errEvaluable: {
            en: "true when the task was not skipped and every letter string has at least 15 timely answers in frequent and 5 in rare pairings, else false. A timely answer: either category, 200 to 1800 ms after the word's onset, the trial technically valid; blocks 2 and 3 only.",
            de: "true, wenn die Aufgabe nicht übersprungen wurde und jede Buchstabenfolge mindestens 15 rechtzeitige Antworten in häufigen und 5 in seltenen Kombinationen hat, sonst false. Eine rechtzeitige Antwort: jede Kategorie, 200 bis 1800 ms nach Erscheinen des Worts, der Durchgang technisch gültig; nur Blöcke 2 und 3."
        },
        errFrequent: {
            en: "Per letter string the share of its timely answers in frequent pairings with the wrong category, in percent, then the mean of the four, two decimals. Empty unless errEvaluable is true.",
            de: "Je Buchstabenfolge der Anteil ihrer rechtzeitigen Antworten in häufigen Kombinationen mit der falschen Kategorie, in Prozent, dann der Mittelwert der vier, zwei Nachkommastellen. Leer, wenn errEvaluable nicht true ist.",
            unit: "percent"
        },
        errRare: {
            en: "The same for rare pairings. Empty unless errEvaluable is true.",
            de: "Dasselbe für seltene Kombinationen. Leer, wenn errEvaluable nicht true ist.",
            unit: "percent"
        },
        errDelta: {
            en: "errRare minus errFrequent (the two rounded values), two decimals, in percentage points. Positive: more errors in rare pairings. Empty unless errEvaluable is true.",
            de: "errRare minus errFrequent (die beiden gerundeten Werte), zwei Nachkommastellen, in Prozentpunkten. Positiv: mehr Fehler in seltenen Kombinationen. Leer, wenn errEvaluable nicht true ist.",
            unit: "points"
        },
        errByNonword: {
            en: "Per letter string a to d \"frequent|rare\" error rate of its timely answers in blocks 2 and 3, in percent with one decimal, \"-\" without timely answers; the strings separated by \";\". Given also when the minima are not reached.",
            de: "Je Buchstabenfolge a bis d die Fehlerrate \"häufig|selten\" ihrer rechtzeitigen Antworten in den Blöcken 2 und 3, in Prozent mit einer Nachkommastelle, \"-\" ohne rechtzeitige Antworten; die Buchstabenfolgen durch \";\" getrennt. Steht auch da, wenn die Mindestzahlen nicht erreicht sind."
        },
        errCountsByNonword: {
            en: "Per letter string a to d the number of timely answers behind errByNonword, \"frequent|rare\", the strings separated by \";\".",
            de: "Je Buchstabenfolge a bis d die Zahl der rechtzeitigen Antworten hinter errByNonword, \"häufig|selten\", die Buchstabenfolgen durch \";\" getrennt."
        },
        timeoutsFR: {
            en: "Trials of blocks 2 and 3 without an answer within 1800 ms (technically invalid trials not counted), as \"frequent|rare\".",
            de: "Durchgänge der Blöcke 2 und 3 ohne Antwort innerhalb von 1800 ms (ohne technisch ungültige), als \"häufig|selten\"."
        },
        earlyFR: {
            en: "Trials of blocks 2 and 3 answered less than 200 ms after the word's onset, with either category (technically invalid trials not counted), as \"frequent|rare\". They count in neither the time nor the error measure.",
            de: "Durchgänge der Blöcke 2 und 3, die weniger als 200 ms nach Erscheinen des Worts beantwortet wurden, mit welcher Kategorie auch immer (ohne technisch ungültige), als \"häufig|selten\". Sie zählen weder für das Zeit- noch für das Fehlermaß."
        },
        validFR: {
            en: "Technically valid trials shown in blocks 2 and 3, as \"frequent|rare\" (of 72 and 24 in a complete run).",
            de: "Technisch gültige gezeigte Durchgänge in den Blöcken 2 und 3, als \"häufig|selten\" (von 72 und 24 in einem vollständigen Durchlauf)."
        },
        preTargetPresses: {
            en: "Number of presses in the main trials before the word's onset; they are discarded.",
            de: "Anzahl der Eingaben in den Hauptdurchgängen vor dem Erscheinen des Worts; sie werden verworfen.",
            unit: "count"
        },
        blockRts: {
            en: "The block curve: per block 1 to 3 the median of the valid correct times of all four letter strings together in frequent and in rare pairings, one decimal, as \"b1 frequent|b1 rare|b2 frequent|b2 rare|b3 frequent|b3 rare\"; \"-\" with fewer than 18 frequent or 6 rare such times in the block.",
            de: "Die Blockkurve: je Block 1 bis 3 der Median der gültigen richtigen Zeiten aller vier Buchstabenfolgen zusammen in häufigen und in seltenen Kombinationen, eine Nachkommastelle, als \"B1 häufig|B1 selten|B2 häufig|B2 selten|B3 häufig|B3 selten\"; \"-\" bei weniger als 18 häufigen oder 6 seltenen solchen Zeiten im Block."
        },
        awarenessCorrect: {
            en: `Of the four questions after the blocks (which category a letter string announced), the number answered with the category that string actually announced for this person. ${VCL_QUESTIONS_ASKED.en}`,
            de: `Von den vier Fragen nach den Blöcken (welche Kategorie eine Buchstabenfolge ankündigte) die Zahl der Antworten mit der Kategorie, die diese Buchstabenfolge für diese Person tatsächlich ankündigte. ${VCL_QUESTIONS_ASKED.de}`,
            unit: "count"
        },
        awarenessDontKnow: {
            en: `Number of the four questions answered \"don't know\". ${VCL_QUESTIONS_ASKED.en}`,
            de: `Anzahl der vier Fragen, die mit \"weiß nicht\" beantwortet wurden. ${VCL_QUESTIONS_ASKED.de}`,
            unit: "count"
        },
        awarenessNoAnswer: {
            en: `Number of the four questions without an answer within their 6 s. ${VCL_QUESTIONS_ASKED.en}`,
            de: `Anzahl der vier Fragen ohne Antwort innerhalb ihrer 6 s. ${VCL_QUESTIONS_ASKED.de}`,
            unit: "count"
        },
        awarenessAnswers: {
            en: "The questions in their order, separated by \"|\", each as: the letter string (a to d), the category it announced (P pleasant, U unpleasant), the answer (p pleasant, u unpleasant, d don't know, \"-\" none within 6 s) and the time from the question's onset in ms as four digits, or \"----\" (\"aPp1234\"). A question shown again after a hidden page or another window keeps only its final answer. Empty when no question was completed.",
            de: "Die Fragen in ihrer Reihenfolge, durch \"|\" getrennt, je als: die Buchstabenfolge (a bis d), die Kategorie, die sie ankündigte (P angenehm, U unangenehm), die Antwort (p angenehm, u unangenehm, d weiß nicht, \"-\" keine innerhalb von 6 s) und die Zeit ab Erscheinen der Frage in ms als vier Ziffern oder \"----\" (\"aPp1234\"). Eine nach einer verborgenen Seite oder einem anderen Fenster erneut gezeigte Frage behält nur ihre letzte Antwort. Leer, wenn keine Frage abgeschlossen wurde."
        },
        rtContrastNamed: {
            en: "The mean of the per string differences of rtContrast (rare median minus frequent median) over the letter strings whose announced category the person named in the questions, two decimals. Empty when no string was named, when rtEvaluable is not true, or unless all four questions were asked.",
            de: "Mittelwert der Differenzen je Buchstabenfolge aus rtContrast (Median selten minus Median häufig) über die Buchstabenfolgen, deren angekündigte Kategorie die Person in den Fragen nannte, zwei Nachkommastellen. Leer, wenn keine Buchstabenfolge genannt wurde, wenn rtEvaluable nicht true ist oder wenn nicht alle vier Fragen gestellt wurden.",
            unit: "ms"
        },
        rtContrastNotNamed: {
            en: "The same over the letter strings answered with the other category or \"don't know\"; a question without an answer counts for neither group.",
            de: "Dasselbe über die Buchstabenfolgen, die mit der anderen Kategorie oder \"weiß nicht\" beantwortet wurden; eine Frage ohne Antwort zählt für keine der beiden Gruppen.",
            unit: "ms"
        },
        namedStrings: {
            en: `Number of letter strings (0 to 4) behind rtContrastNamed, given also when that value is empty. ${VCL_QUESTIONS_ASKED.en}`,
            de: `Anzahl der Buchstabenfolgen (0 bis 4) hinter rtContrastNamed, auch wenn dieser Wert leer ist. ${VCL_QUESTIONS_ASKED.de}`,
            unit: "count"
        },
        notNamedStrings: {
            en: `Number of letter strings (0 to 4) behind rtContrastNotNamed. ${VCL_QUESTIONS_ASKED.en}`,
            de: `Anzahl der Buchstabenfolgen (0 bis 4) hinter rtContrastNotNamed. ${VCL_QUESTIONS_ASKED.de}`,
            unit: "count"
        },
        skipped: {
            en: "true when the task was ended with \"Skip task\" at any point, else false.",
            de: "true, wenn die Aufgabe an irgendeiner Stelle mit \"Aufgabe überspringen\" beendet wurde, sonst false."
        },
        skipPhase: {
            en: "Where the task was skipped: \"start\", \"practice\", \"practiceEnd\" (the screen after the practice), \"block1\", \"block2\", \"block3\", \"pause\" (the pause between blocks) or \"questions\". Empty unless skipped.",
            de: "Wo die Aufgabe übersprungen wurde: \"start\", \"practice\" (Übung), \"practiceEnd\" (die Seite nach der Übung), \"block1\", \"block2\", \"block3\", \"pause\" (die Pause zwischen den Blöcken) oder \"questions\" (die Fragen). Leer, wenn nicht übersprungen."
        },
        repeat: {
            en: "true in a class session when this device had already started the main task in the same session run before (a reload starts the task again), else false.",
            de: "true in einer Klassensitzung, wenn dieses Gerät die Hauptaufgabe im selben Sitzungsdurchlauf schon zuvor gestartet hatte (ein Neuladen startet die Aufgabe neu), sonst false."
        },
        durationSec: {
            en: "Seconds from the start of the main task to the end of the run, whole number. Empty when the main task was never started.",
            de: "Sekunden vom Start der Hauptaufgabe bis zum Ende des Durchlaufs, ganze Zahl. Leer, wenn die Hauptaufgabe nie gestartet wurde."
        },
        blockStarts: {
            en: "The start of blocks 1 to 3 in whole seconds after the start of the main task, separated by \"|\" (\"0|96|191\"); \"-\" for a block that was not started.",
            de: "Der Beginn der Blöcke 1 bis 3 in ganzen Sekunden nach dem Start der Hauptaufgabe, durch \"|\" getrennt (\"0|96|191\"); \"-\" für einen nicht begonnenen Block."
        },
        nonwordMsMedian: {
            en: "Median measured duration of the letter string alone (planned 250 ms) over the main trials, one decimal. Empty without a measurement.",
            de: "Median der gemessenen Dauer der Buchstabenfolge allein (geplant 250 ms) über die Hauptdurchgänge, eine Nachkommastelle. Leer ohne Messung.",
            unit: "ms"
        },
        qualityExclude: {
            en: "true when the task was skipped, the run is a repeat, not complete, or has more than 7 technically invalid main trials, else false.",
            de: "true, wenn die Aufgabe übersprungen wurde, der Durchlauf eine Wiederholung oder nicht vollständig ist oder mehr als 7 technisch ungültige Hauptdurchgänge hat, sonst false."
        },
        suspectCount: {
            en: "Always 0: answers under 200 ms are counted in earlyFR instead.",
            de: "Immer 0: Antworten unter 200 ms stehen stattdessen in earlyFR."
        },
        timeoutRate: {
            en: "Always 0: answers missing in time are counted in timeoutsFR instead.",
            de: "Immer 0: Fehlende Antworten in der Zeit stehen stattdessen in timeoutsFR."
        },
        trialsPractice: {
            en: "The 12 practice trials (XXXX before each word twice) in their order, coded as in trialsB1. Empty without a practice trial.",
            de: "Die 12 Übungsdurchgänge (XXXX vor jedem Wort zweimal) in ihrer Reihenfolge, kodiert wie in trialsB1. Leer ohne Übungsdurchgang."
        },
        trialsB1: vclBlock(1),
        trialsB2: vclBlock(2),
        trialsB3: vclBlock(3)
    }
}

export const GROUP_5_DESCRIPTIONS: Readonly<Record<string, TaskColumnDescriptions>> = {
    classical_expectancy: classicalExpectancy,
    discrimination_generalization: discriminationGeneralization,
    habituation_sensitisation: habituationSensitisation,
    operant_fixed_schedules: operantFixedSchedules,
    valence_contingency: valenceContingency
}
