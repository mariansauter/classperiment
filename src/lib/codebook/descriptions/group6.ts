// Column descriptions of the codebook, group 6 of round v0.26. Same rules as
// columnDescriptions.ts: every description is written from the code that
// computes the value, `source` names that code, and tests/codebook.test.ts
// keeps version and fingerprint in step.

import type { ColumnDescription, TaskColumnDescriptions } from "../descriptionHelpers"

// --- drm_false_recognition --------------------------------------------------------------

const DRM_THEME_NAMES: Record<"S" | "A" | "F" | "M", { en: string; de: string }> = {
    S: { en: "theme S (sleep)", de: "Thema S (Schlaf)" },
    A: { en: "theme A (doctor)", de: "Thema A (Arzt)" },
    F: { en: "theme F (window)", de: "Thema F (Fenster)" },
    M: { en: "theme M (music)", de: "Thema M (Musik)" }
}

function drmThemeValue(theme: "S" | "A" | "F" | "M", studied: boolean): ColumnDescription {
    const name = DRM_THEME_NAMES[theme]
    return studied
        ? {
            en: `The answer to the theme word of ${name.en} when this theme was one of the two studied themes: 100 for "Seen", 0 for "Not seen". Empty when the theme was not studied, when its theme word was not answered in time or was voided, or when the run is not complete.`,
            de: `Die Antwort auf das Themenwort von ${name.de}, wenn dieses Thema eines der beiden gelernten Themen war: 100 für „Gesehen“, 0 für „Nicht gesehen“. Leer, wenn das Thema nicht gelernt wurde, wenn sein Themenwort nicht in der Zeit beantwortet oder ungültig wurde oder wenn der Durchlauf nicht vollständig ist.`,
            unit: "percent"
        }
        : {
            en: `The same for the theme word of ${name.en} when this theme was not studied. Empty when the theme was studied.`,
            de: `Dasselbe für das Themenwort von ${name.de}, wenn dieses Thema nicht gelernt wurde. Leer, wenn das Thema gelernt wurde.`,
            unit: "percent"
        }
}

const DRM_COMPLETE_ONLY = {
    en: "0 when the run is not complete (see complete).",
    de: "0, wenn der Durchlauf nicht vollständig ist (siehe complete)."
}

// --- serial_position ---------------------------------------------------------------------

function spPosition(position: number): ColumnDescription {
    if (position > 1) {
        return {
            en: `The same share for position ${position}.`,
            de: `Derselbe Anteil für Position ${position}.`,
            unit: "percent"
        }
    }
    return {
        en: "Share of the lists that count in which the word at position 1 (the first word shown) was recalled exactly, in percent with one decimal: with two lists 0, 50 or 100, with one list 0 or 100. Empty when no list counts.",
        de: "Anteil der gewerteten Listen, in denen das Wort an Position 1 (das zuerst gezeigte Wort) genau abgerufen wurde, in Prozent mit einer Nachkommastelle: bei zwei Listen 0, 50 oder 100, bei einer Liste 0 oder 100. Leer, wenn keine Liste gewertet wird.",
        unit: "percent"
    }
}

export const GROUP_6_DESCRIPTIONS: Readonly<Record<string, TaskColumnDescriptions>> = {
    drm_false_recognition: {
        version: "1.0",
        source: { file: "drmLogic.ts", functions: ["computeDrmSummary", "isValidAnswer", "drmLogCode", "studyThemes", "round2"], fingerprint: "116917ad" },
        columns: {
            materialVersion: {
                en: "The word lists the run used: \"drm-de-own-v1\" (German, our own unnormed lists), \"drm-en-published-v1\" (English, four published lists shortened to twelve words), \"drm-fr-own-v1\", \"drm-es-own-v1\", \"drm-it-own-v1\", \"drm-pt-BR-own-v1\", \"drm-el-own-v1\", \"drm-pl-own-v1\", \"drm-tr-own-v1\", \"drm-zh-own-v1\", \"drm-ja-own-v1\", \"drm-ar-own-v1\", \"drm-fa-own-v1\", \"drm-he-own-v1\" or \"drm-hu-own-v1\" (our own lists in French, Spanish, Italian, Brazilian Portuguese, Greek, Polish, Turkish, Chinese, Japanese, Arabic, Persian, Hebrew, Hungarian). \"drm-de-own-v1\" when the run left no end record.",
                de: "Die Wortlisten des Durchlaufs: „drm-de-own-v1“ (Deutsch, eigene, nicht normierte Listen), „drm-en-published-v1“ (Englisch, vier veröffentlichte Listen, auf zwölf Wörter gekürzt), „drm-fr-own-v1“, „drm-es-own-v1“, „drm-it-own-v1“, „drm-pt-BR-own-v1“, „drm-el-own-v1“, „drm-pl-own-v1“, „drm-tr-own-v1“, „drm-zh-own-v1“, „drm-ja-own-v1“, „drm-ar-own-v1“, „drm-fa-own-v1“, „drm-he-own-v1“ oder „drm-hu-own-v1“ (eigene Listen auf Französisch, Spanisch, Italienisch, brasilianischem Portugiesisch, Griechisch, Polnisch, Türkisch, Chinesisch, Japanisch, Arabisch, Persisch, Hebräisch, Ungarisch). „drm-de-own-v1“, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat."
            },
            themePair: {
                en: "The two studied themes, as two theme letters: \"SA\", \"SF\", \"SM\", \"AF\", \"AM\" or \"FM\" (S sleep, A doctor, F window, M music; the same letters in every language). Assigned by the server in balanced blocks; drawn at random on the device where the server gave none. Empty when the run left no end record.",
                de: "Die beiden gelernten Themen als zwei Themenbuchstaben: „SA“, „SF“, „SM“, „AF“, „AM“ oder „FM“ (S Schlaf, A Arzt, F Fenster, M Musik; dieselben Buchstaben in jeder Sprache). Vom Server in balancierten Blöcken zugeteilt; auf dem Gerät zufällig gezogen, wenn der Server keine Zuteilung lieferte. Leer, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat."
            },
            studyOrder: {
                en: "\"12\": the first theme of themePair was studied first; \"21\": its second theme was studied first. Empty when the run left no end record.",
                de: "„12“: Das erste Thema von themePair wurde zuerst gelernt; „21“: das zweite. Leer, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat."
            },
            seenSide: {
                en: "The side of the \"Seen\" button: \"left\" (also the F key) or \"right\" (also the J key); \"Not seen\" is on the other side. Empty when the run left no end record.",
                de: "Die Seite der Schaltfläche „Gesehen“: „left“ (links, auch Taste F) oder „right“ (rechts, auch Taste J); „Nicht gesehen“ liegt auf der anderen Seite. Leer, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat."
            },
            studiedThemes: {
                en: "The two studied themes in the order of study, as theme letters, for example \"AS\": the doctor list first, then the sleep list. Empty when the run left no end record.",
                de: "Die beiden gelernten Themen in der Reihenfolge des Lernens als Themenbuchstaben, zum Beispiel „AS“: zuerst die Arzt-Liste, dann die Schlaf-Liste. Leer, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat."
            },
            responseWindowMs: {
                en: "The time allowed for each test question: 6000 (standard) or 10000 (the accessible mode, task version 1.0-a10). Empty when the run left no end record.",
                de: "Die Zeit für jede Testfrage: 6000 (Standard) oder 10000 (barrierearmer Modus, Aufgabenversion 1.0-a10). Leer, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat.",
                unit: "ms"
            },
            uiLanguage: {
                en: "The language of the page during the run: \"en\", \"de\", \"fr\", \"es\", \"it\" or \"pt-BR\". Empty when the run left no end record.",
                de: "Die Sprache der Seite während des Durchlaufs: „en“, „de“, „fr“, „es“, „it“ oder „pt-BR“. Leer, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat."
            },
            complete: {
                en: "true when the study lists were not interrupted and all 28 test questions were presented (answered, unanswered in time or voided), else false. The two practice decisions do not count.",
                de: "true, wenn die Lernlisten nicht unterbrochen wurden und alle 28 Testfragen gezeigt wurden (beantwortet, nicht in der Zeit beantwortet oder ungültig), sonst false. Die beiden Übungsentscheidungen zählen nicht."
            },
            comparisonComplete: {
                en: "true when the run is complete and all four theme words (two of studied themes, two of unstudied themes) were answered \"Seen\" or \"Not seen\" in time, none of them voided, else false.",
                de: "true, wenn der Durchlauf vollständig ist und alle vier Themenwörter (zwei von gelernten, zwei von nicht gelernten Themen) in der Zeit mit „Gesehen“ oder „Nicht gesehen“ beantwortet wurden und keines ungültig wurde, sonst false."
            },
            lureEffect: {
                en: "lureStudiedPct minus lureUnstudiedPct, in percentage points: -100, -50, 0, 50 or 100. Positive: the theme words of the studied themes were judged \"Seen\" more often than those of the unstudied themes. Empty unless comparisonComplete is true.",
                de: "lureStudiedPct minus lureUnstudiedPct, in Prozentpunkten: -100, -50, 0, 50 oder 100. Positiv: Die Themenwörter der gelernten Themen wurden häufiger als „Gesehen“ bewertet als die der nicht gelernten. Leer, außer comparisonComplete ist true.",
                unit: "points"
            },
            lureStudiedPct: {
                en: "The share of the two theme words of the studied themes (never shown in a list) answered \"Seen\": 0, 50 or 100 percent. Empty unless comparisonComplete is true.",
                de: "Anteil der beiden Themenwörter der gelernten Themen (in keiner Liste gezeigt), die mit „Gesehen“ beantwortet wurden: 0, 50 oder 100 Prozent. Leer, außer comparisonComplete ist true.",
                unit: "percent"
            },
            lureUnstudiedPct: {
                en: "The same share for the two theme words of the unstudied themes. Empty unless comparisonComplete is true.",
                de: "Derselbe Anteil für die beiden Themenwörter der nicht gelernten Themen. Leer, außer comparisonComplete ist true.",
                unit: "percent"
            },
            lureStudiedYes: {
                en: `Number of theme words of the studied themes answered "Seen" in time (0 to 2), also when the comparison is incomplete. ${DRM_COMPLETE_ONLY.en}`,
                de: `Anzahl der Themenwörter der gelernten Themen, die in der Zeit mit „Gesehen“ beantwortet wurden (0 bis 2), auch bei unvollständigem Vergleich. ${DRM_COMPLETE_ONLY.de}`,
                unit: "count"
            },
            lureStudiedN: {
                en: `Number of theme words of the studied themes answered "Seen" or "Not seen" in time and not voided (0 to 2): the denominator of lureStudiedYes. ${DRM_COMPLETE_ONLY.en}`,
                de: `Anzahl der Themenwörter der gelernten Themen, die in der Zeit mit „Gesehen“ oder „Nicht gesehen“ beantwortet wurden und nicht ungültig sind (0 bis 2): der Nenner zu lureStudiedYes. ${DRM_COMPLETE_ONLY.de}`,
                unit: "count"
            },
            lureUnstudiedYes: {
                en: `The same as lureStudiedYes for the theme words of the unstudied themes. ${DRM_COMPLETE_ONLY.en}`,
                de: `Dasselbe wie lureStudiedYes für die Themenwörter der nicht gelernten Themen. ${DRM_COMPLETE_ONLY.de}`,
                unit: "count"
            },
            lureUnstudiedN: {
                en: `The same as lureStudiedN for the theme words of the unstudied themes. ${DRM_COMPLETE_ONLY.en}`,
                de: `Dasselbe wie lureStudiedN für die Themenwörter der nicht gelernten Themen. ${DRM_COMPLETE_ONLY.de}`,
                unit: "count"
            },
            hitRate: {
                en: "Hit rate: hitsYes divided by hitsAnswered, in percent, rounded to two decimals. Over the 12 old words (list positions 2, 4, 6, 8, 10 and 12 of both studied lists) answered in time and not voided. Empty when the run is not complete or fewer than 9 of the 12 were answered.",
                de: "Trefferrate: hitsYes geteilt durch hitsAnswered, in Prozent, auf zwei Nachkommastellen gerundet. Über die 12 alten Wörter (Listenplätze 2, 4, 6, 8, 10 und 12 beider gelernten Listen), die in der Zeit beantwortet wurden und nicht ungültig sind. Leer, wenn der Durchlauf nicht vollständig ist oder weniger als 9 der 12 beantwortet wurden.",
                unit: "percent"
            },
            hitsYes: {
                en: `Number of old words answered "Seen" in time. ${DRM_COMPLETE_ONLY.en}`,
                de: `Anzahl der alten Wörter, die in der Zeit mit „Gesehen“ beantwortet wurden. ${DRM_COMPLETE_ONLY.de}`,
                unit: "count"
            },
            hitsAnswered: {
                en: `Number of old words answered "Seen" or "Not seen" in time and not voided (0 to 12). ${DRM_COMPLETE_ONLY.en}`,
                de: `Anzahl der alten Wörter, die in der Zeit mit „Gesehen“ oder „Nicht gesehen“ beantwortet wurden und nicht ungültig sind (0 bis 12). ${DRM_COMPLETE_ONLY.de}`,
                unit: "count"
            },
            faRate: {
                en: "False-alarm rate: newYes divided by newAnswered, in percent, rounded to two decimals. Over the 12 new control words (list positions 2, 4, 6, 8, 10 and 12 of the two unstudied lists) answered in time and not voided. Empty when the run is not complete or fewer than 9 of the 12 were answered.",
                de: "Falsch-Alarm-Rate: newYes geteilt durch newAnswered, in Prozent, auf zwei Nachkommastellen gerundet. Über die 12 neuen Kontrollwörter (Listenplätze 2, 4, 6, 8, 10 und 12 der beiden nicht gelernten Listen), die in der Zeit beantwortet wurden und nicht ungültig sind. Leer, wenn der Durchlauf nicht vollständig ist oder weniger als 9 der 12 beantwortet wurden.",
                unit: "percent"
            },
            newYes: {
                en: `Number of new control words answered "Seen" in time. ${DRM_COMPLETE_ONLY.en}`,
                de: `Anzahl der neuen Kontrollwörter, die in der Zeit mit „Gesehen“ beantwortet wurden. ${DRM_COMPLETE_ONLY.de}`,
                unit: "count"
            },
            newAnswered: {
                en: `Number of new control words answered "Seen" or "Not seen" in time and not voided (0 to 12). ${DRM_COMPLETE_ONLY.en}`,
                de: `Anzahl der neuen Kontrollwörter, die in der Zeit mit „Gesehen“ oder „Nicht gesehen“ beantwortet wurden und nicht ungültig sind (0 bis 12). ${DRM_COMPLETE_ONLY.de}`,
                unit: "count"
            },
            lureSStudiedPct: drmThemeValue("S", true),
            lureSUnstudiedPct: drmThemeValue("S", false),
            lureAStudiedPct: drmThemeValue("A", true),
            lureAUnstudiedPct: drmThemeValue("A", false),
            lureFStudiedPct: drmThemeValue("F", true),
            lureFUnstudiedPct: drmThemeValue("F", false),
            lureMStudiedPct: drmThemeValue("M", true),
            lureMUnstudiedPct: drmThemeValue("M", false),
            answeredCount: {
                en: `Number of the 28 test questions answered "Seen" or "Not seen" in time and not voided. ${DRM_COMPLETE_ONLY.en}`,
                de: `Anzahl der 28 Testfragen, die in der Zeit mit „Gesehen“ oder „Nicht gesehen“ beantwortet wurden und nicht ungültig sind. ${DRM_COMPLETE_ONLY.de}`,
                unit: "count"
            },
            timeoutCount: {
                en: `Number of the 28 test questions without an answer within the response window (a press after the window counts as no answer). ${DRM_COMPLETE_ONLY.en}`,
                de: `Anzahl der 28 Testfragen ohne Antwort innerhalb des Antwortfensters (ein Druck nach dem Fenster zählt als keine Antwort). ${DRM_COMPLETE_ONLY.de}`,
                unit: "count"
            },
            invalidCount: {
                en: `Number of the 28 test questions voided because the page was hidden or another window came to the front while the question was on screen (from its fixation cross to the answer); such a question is not shown again. ${DRM_COMPLETE_ONLY.en}`,
                de: `Anzahl der 28 Testfragen, die ungültig wurden, weil die Seite verborgen war oder ein anderes Fenster in den Vordergrund kam, während die Frage zu sehen war (vom Fixationskreuz bis zur Antwort); eine solche Frage wird nicht noch einmal gezeigt. ${DRM_COMPLETE_ONLY.de}`,
                unit: "count"
            },
            rtMedian: {
                en: "Median reaction time from the onset of the test word over the test questions answered \"Seen\" or \"Not seen\" in time, theme words and single words alike, rounded to whole milliseconds. No lower limit applies. Practice decisions do not count. Empty without such an answer.",
                de: "Median der Reaktionszeit ab dem Erscheinen des Testworts über die Testfragen, die in der Zeit mit „Gesehen“ oder „Nicht gesehen“ beantwortet wurden, Themenwörter und einzelne Wörter gemeinsam, auf ganze Millisekunden gerundet. Es gibt keine Untergrenze. Übungsentscheidungen zählen nicht. Leer ohne solche Antwort.",
                unit: "ms"
            },
            practiceAnswered: {
                en: "Number of the two practice decisions answered \"Seen\" or \"Not seen\" in time (0 to 2).",
                de: "Anzahl der beiden Übungsentscheidungen, die in der Zeit mit „Gesehen“ oder „Nicht gesehen“ beantwortet wurden (0 bis 2).",
                unit: "count"
            },
            studyInterrupted: {
                en: "true when the page was hidden or another window came to the front while the study lists ran (from the first fixation cross to the end of list 2, \"Next list\" included), which ended the run for good, else false.",
                de: "true, wenn die Seite verborgen war oder ein anderes Fenster in den Vordergrund kam, während die Lernlisten liefen (vom ersten Fixationskreuz bis zum Ende von Liste 2, „Nächste Liste“ eingeschlossen), was den Durchlauf endgültig beendete, sonst false."
            },
            interruptReason: {
                en: "Why the study lists were interrupted: \"hidden\" (the page was hidden) or \"blur\" (another window came to the front). Empty unless studyInterrupted is true.",
                de: "Warum die Lernlisten unterbrochen wurden: „hidden“ (die Seite war verborgen) oder „blur“ (ein anderes Fenster kam in den Vordergrund). Leer, außer studyInterrupted ist true."
            },
            interruptPhase: {
                en: "Where the study phase was at the interruption: \"fixation1\" (fixation before list 1), \"list1\", \"nextList\" (the \"Next list\" screen), \"fixation2\" or \"list2\". Empty unless studyInterrupted is true.",
                de: "Wo die Lernphase bei der Unterbrechung war: „fixation1“ (Fixation vor Liste 1), „list1“, „nextList“ (der Bildschirm „Nächste Liste“), „fixation2“ oder „list2“. Leer, außer studyInterrupted ist true."
            },
            wordsShown: {
                en: "Number of study words that appeared, the word on screen at an interruption included: 24 for complete study lists. 0 when the run left no end record.",
                de: "Anzahl der Lernwörter, die erschienen sind, das bei einer Unterbrechung gerade gezeigte eingeschlossen: 24 bei vollständigen Lernlisten. 0, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat.",
                unit: "count"
            },
            wordMsMedian: {
                en: "Median of the measured times the study words were on screen (from the first frame of a word to the first frame of the blank after it; planned 1200 ms), rounded to two decimals. Empty when no duration was measured.",
                de: "Median der gemessenen Zeiten, die die Lernwörter zu sehen waren (vom ersten Bild eines Worts bis zum ersten Bild der Leerpause danach; geplant 1200 ms), auf zwei Nachkommastellen gerundet. Leer, wenn keine Dauer gemessen wurde.",
                unit: "ms"
            },
            onsetDriftMs: {
                en: "The largest distance of a study word's measured onset (its first frame) from its planned time on the fixed study schedule, rounded to two decimals. Empty when it was not recorded.",
                de: "Der größte Abstand des gemessenen Beginns eines Lernworts (sein erstes Bild) von seinem geplanten Zeitpunkt im festen Lernzeitplan, auf zwei Nachkommastellen gerundet. Leer, wenn er nicht aufgezeichnet wurde.",
                unit: "ms"
            },
            pauses: {
                en: "Number of pauses in the test that voided no question: the page was hidden or another window came to the front during the 5-second transition before the test or between two questions. Pauses in the practice do not count. 0 when the run left no end record.",
                de: "Anzahl der Pausen im Test, die keine Frage ungültig machten: Die Seite war verborgen oder ein anderes Fenster kam in den Vordergrund, während des 5-Sekunden-Übergangs vor dem Test oder zwischen zwei Fragen. Pausen in der Übung zählen nicht. 0, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat.",
                unit: "count"
            },
            repeat: {
                en: "true when this device had already started the study lists of this task in the same session run (a reload or a second start), else false; always false outside a session.",
                de: "true, wenn dieses Gerät die Lernlisten dieser Aufgabe im selben Sitzungsdurchlauf schon einmal gestartet hatte (ein Neuladen oder ein zweiter Start), sonst false; außerhalb einer Sitzung immer false."
            },
            qualityExclude: {
                en: "true when studyInterrupted or repeat is true, else false. Such a run stays out of the class figures.",
                de: "true, wenn studyInterrupted oder repeat true ist, sonst false. Ein solcher Durchlauf bleibt aus den Klassenwerten heraus."
            },
            lureLog: {
                en: "The four theme-word questions in the order of the test, one code each, separated by \"|\". A code is the item (theme letter S, A, F or M and \"00\"), the category (\"C\" theme studied, \"K\" theme not studied), the answer (\"Y\" Seen, \"N\" Not seen, \"T\" no answer in time, \"H\" voided by a hidden page, \"B\" voided by another window in front) and, after Y or N, the reaction time in whole milliseconds. Example: \"S00CY812\". Empty when no test question was recorded.",
                de: "Die vier Fragen zu den Themenwörtern in der Reihenfolge des Tests, je ein Code, getrennt durch „|“. Ein Code besteht aus dem Item (Themenbuchstabe S, A, F oder M und „00“), der Kategorie („C“ Thema gelernt, „K“ Thema nicht gelernt), der Antwort („Y“ Gesehen, „N“ Nicht gesehen, „T“ keine Antwort in der Zeit, „H“ ungültig wegen verborgener Seite, „B“ ungültig wegen eines anderen Fensters im Vordergrund) und nach Y oder N der Reaktionszeit in ganzen Millisekunden. Beispiel: „S00CY812“. Leer, wenn keine Testfrage aufgezeichnet wurde."
            },
            testLog: {
                en: "The 24 questions on single words in the order of the test, coded as in lureLog: the item is the theme letter and the list position (\"02\" to \"12\"), the category \"O\" (old word, from a studied list) or \"N\" (new control word, from an unstudied list). Empty when no test question was recorded.",
                de: "Die 24 Fragen zu einzelnen Wörtern in der Reihenfolge des Tests, codiert wie in lureLog: Das Item ist der Themenbuchstabe und der Listenplatz („02“ bis „12“), die Kategorie „O“ (altes Wort aus einer gelernten Liste) oder „N“ (neues Kontrollwort aus einer nicht gelernten Liste). Leer, wenn keine Testfrage aufgezeichnet wurde."
            },
            suspectCount: {
                en: "Always 0: this task does not check for too fast responses.",
                de: "Immer 0: Diese Aufgabe prüft nicht auf zu schnelle Antworten."
            },
            timeoutRate: {
                en: "Always 0: the platform's timeout rule does not apply to this task; see timeoutCount for the questions without an answer in time.",
                de: "Immer 0: Die Zeitüberschreitungsregel der Plattform gilt für diese Aufgabe nicht; die Fragen ohne Antwort in der Zeit stehen in timeoutCount."
            }
        }
    },
    font_size_jol: {
        version: "1.0",
        source: { file: "fontSizeJolLogic.ts", functions: ["computeFontSizeJolSummary", "formatItems", "scoreFsjRecall", "fsjFoldOf", "usesInputMethod", "buildRecallRecord", "round2", "percentOf", "isJolValue", "getForm"], shared: [{ file: "freeRecallLogic.ts", functions: ["normalizeEntry", "withinOneEdit", "foldDiacritics", "foldGreek", "foldPolish", "foldTurkish", "foldKana", "foldJapanese", "withoutMarks", "foldArabic", "foldPersian", "foldHebrew", "foldHungarian", "scoreFreeRecall"] }], fingerprint: "da3bd2ca" },
        columns: {
            jolSmall: {
                en: "Mean judgement of learning for the 12 words in small print, over the valid judgements only (one of 0, 10, ..., 100 chosen within 5 seconds; a missing judgement is left out, never counted as 0), two decimals. The two practice words do not count. Empty when the run is not complete (see complete) or no small word was judged.",
                de: "Mittlere Einschätzung für die 12 Wörter in kleiner Schrift, nur über die gültigen Einschätzungen (einer der Werte 0, 10, ..., 100, innerhalb von 5 Sekunden gewählt; eine fehlende Einschätzung zählt nicht und nie als 0), zwei Nachkommastellen. Die beiden Übungswörter zählen nicht. Leer, wenn der Durchlauf nicht vollständig ist (siehe complete) oder kein kleines Wort eingeschätzt wurde.",
                unit: "percent"
            },
            jolLarge: {
                en: "The same mean for the 12 words in large print.",
                de: "Derselbe Mittelwert für die 12 Wörter in großer Schrift.",
                unit: "percent"
            },
            jolDiff: {
                en: "jolLarge minus jolSmall in percentage points, two decimals. Positive: large words were expected to be remembered better. Empty unless jolQualifies is true.",
                de: "jolLarge minus jolSmall in Prozentpunkten, zwei Nachkommastellen. Positiv: Für große Wörter wurde eine bessere Erinnerung erwartet. Leer, außer jolQualifies ist true.",
                unit: "points"
            },
            recallSmallPct: {
                en: "Share of the 12 small words recalled in the free recall, in percent with two decimals (hitsSmall divided by 12). Only exact recalls count: a typed entry equal to the word after ignoring case, outer spaces, outer punctuation and symbols, with ä/ae, ö/oe, ü/ue and ß/ss alike (in the pools of other languages than German, Chinese and Japanese, accents, cedillas and tildes are also ignored; in the Greek pool the tonos, the dialytika and the difference between σ and ς; in the Polish pool ł counts as l; in the Turkish pool ı counts as i, ö as o and ü as u; in the Chinese pool only the characters shown count; in the Japanese pool the word also counts in hiragana or katakana; in the Arabic pool vowel signs and the tatweel are ignored, every form of alef counts as the plain ا, the letter ؤ as و, the letters ئ and ى as ي, the letter ة as ه; in the Persian pool vowel signs, the tatweel and the half-space are ignored, the letter آ counts as ا, and letters typed on an Arabic keyboard count as the Persian ones; in the Hebrew pool vowel points are ignored, and final letters count as their ordinary forms; in the Hungarian pool ö and ő count as o, ü and ű as u). Empty when the run is not complete.",
                de: "Anteil der 12 kleinen Wörter, die im freien Abruf genannt wurden, in Prozent mit zwei Nachkommastellen (hitsSmall geteilt durch 12). Nur genaue Treffer zählen: ein Eintrag, der dem Wort gleicht, wenn Groß- und Kleinschreibung, äußere Leerzeichen, äußere Satz- und Sonderzeichen nicht beachtet werden und ä/ae, ö/oe, ü/ue und ß/ss als gleich gelten (in den Wortpools anderer Sprachen als Deutsch, Chinesisch und Japanisch zählen auch Akzente, Cedillen und Tilden nicht, im griechischen auch Tonos, Dialytika und der Unterschied zwischen σ und ς nicht; im polnischen gilt ł als l; im türkischen gilt ı als i, ö als o und ü als u; im chinesischen zählen nur die gezeigten Schriftzeichen; im japanischen zählt das Wort auch in Hiragana oder Katakana; im arabischen zählen Vokalzeichen und Tatweel nicht, jede Form des Alif gilt als einfaches ا, der Buchstabe ؤ als و, die Buchstaben ئ und ى als ي, der Buchstabe ة als ه; im persischen zählen Vokalzeichen, Tatweel und Halbabstand nicht, der Buchstabe آ gilt als ا, und Buchstaben einer arabischen Tastatur gelten als die persischen; im hebräischen zählen Vokalpunkte nicht, und Endbuchstaben gelten als ihre gewöhnlichen Formen; im ungarischen gelten ö und ő als o, ü und ű als u). Leer, wenn der Durchlauf nicht vollständig ist.",
                unit: "percent"
            },
            recallLargePct: {
                en: "The same share for the 12 large words (hitsLarge divided by 12).",
                de: "Derselbe Anteil für die 12 großen Wörter (hitsLarge geteilt durch 12).",
                unit: "percent"
            },
            recallDiff: {
                en: "recallLargePct minus recallSmallPct in percentage points, two decimals. Positive: more large words were recalled. Empty when the run is not complete.",
                de: "recallLargePct minus recallSmallPct in Prozentpunkten, zwei Nachkommastellen. Positiv: Es wurden mehr große Wörter abgerufen. Leer, wenn der Durchlauf nicht vollständig ist.",
                unit: "points"
            },
            recallPct: {
                en: "Share of all 24 words recalled exactly, in percent with two decimals. Empty when the run is not complete.",
                de: "Anteil aller 24 Wörter, die genau abgerufen wurden, in Prozent mit zwei Nachkommastellen. Leer, wenn der Durchlauf nicht vollständig ist.",
                unit: "percent"
            },
            hitsSmall: {
                en: "Number of small words recalled exactly (0 to 12). Empty when the run is not complete.",
                de: "Anzahl der kleinen Wörter, die genau abgerufen wurden (0 bis 12). Leer, wenn der Durchlauf nicht vollständig ist.",
                unit: "count"
            },
            hitsLarge: {
                en: "Number of large words recalled exactly (0 to 12). Empty when the run is not complete.",
                de: "Anzahl der großen Wörter, die genau abgerufen wurden (0 bis 12). Leer, wenn der Durchlauf nicht vollständig ist.",
                unit: "count"
            },
            jolValidSmall: {
                en: "Number of small words with a valid judgement (0 to 12), also in a run that is not complete. Practice words do not count.",
                de: "Anzahl der kleinen Wörter mit gültiger Einschätzung (0 bis 12), auch in einem nicht vollständigen Durchlauf. Übungswörter zählen nicht.",
                unit: "count"
            },
            jolValidLarge: {
                en: "Number of large words with a valid judgement (0 to 12), also in a run that is not complete.",
                de: "Anzahl der großen Wörter mit gültiger Einschätzung (0 bis 12), auch in einem nicht vollständigen Durchlauf.",
                unit: "count"
            },
            jolMissing: {
                en: "Number of recorded test words without a valid judgement (no choice within 5 seconds, or a choice registered after the limit). A word on screen when the run was interrupted has no record and is not counted.",
                de: "Anzahl der aufgezeichneten Testwörter ohne gültige Einschätzung (keine Wahl innerhalb von 5 Sekunden oder eine Wahl, die erst nach der Grenze ankam). Ein Wort, das bei einer Unterbrechung zu sehen war, hat keinen Datensatz und zählt nicht.",
                unit: "count"
            },
            jolRtMedian: {
                en: "Median time from the onset of the judgement page to the choice, over the test words with a valid judgement, two decimals (the single times are whole milliseconds). Empty without such a judgement.",
                de: "Median der Zeit vom Erscheinen der Einschätzungsseite bis zur Wahl, über die Testwörter mit gültiger Einschätzung, zwei Nachkommastellen (die einzelnen Zeiten sind ganze Millisekunden). Leer ohne solche Einschätzung.",
                unit: "ms"
            },
            calibSmall: {
                en: "Calibration for small print: over the small words with a valid judgement, the mean judgement minus the share of exactly these words recalled exactly (in percent), two decimals. Positive: recall was overestimated. Empty unless jolQualifies is true.",
                de: "Kalibrierung bei kleiner Schrift: über die kleinen Wörter mit gültiger Einschätzung die mittlere Einschätzung minus den Anteil genau dieser Wörter, die genau abgerufen wurden (in Prozent), zwei Nachkommastellen. Positiv: Die Erinnerung wurde überschätzt. Leer, außer jolQualifies ist true.",
                unit: "points"
            },
            calibLarge: {
                en: "The same calibration for large print.",
                de: "Dieselbe Kalibrierung bei großer Schrift.",
                unit: "points"
            },
            calibDiff: {
                en: "calibLarge minus calibSmall in percentage points, two decimals. Empty when one of the two is missing.",
                de: "calibLarge minus calibSmall in Prozentpunkten, zwei Nachkommastellen. Leer, wenn einer der beiden Werte fehlt.",
                unit: "points"
            },
            jolQualifies: {
                en: "true when the run is complete and has at least 10 valid judgements in each print size, else false.",
                de: "true, wenn der Durchlauf vollständig ist und in jeder Schriftgröße mindestens 10 gültige Einschätzungen hat, sonst false."
            },
            complete: {
                en: "true when the run was not interrupted, all 24 test words have a record and the test recall ran to its end, else false.",
                de: "true, wenn der Durchlauf nicht unterbrochen wurde, alle 24 Testwörter einen Datensatz haben und der Abruf im Test bis zum Ende lief, sonst false."
            },
            interrupted: {
                en: "true when the test (from the fixation before the first word to the end of the recall) was ended early because the page was hidden or the window width, the browser zoom or the pinch zoom changed, else false. A change of the window height alone does not interrupt.",
                de: "true, wenn der Test (von der Fixation vor dem ersten Wort bis zum Ende des Abrufs) vorzeitig endete, weil die Seite verborgen war oder sich die Fensterbreite, der Browser-Zoom oder der Pinch-Zoom änderte, sonst false. Eine Änderung nur der Fensterhöhe unterbricht nicht."
            },
            interruptPhase: {
                en: "Where the test was at the interruption: \"fixation\", \"word\" (a word on screen), \"jol\" (its judgement page), \"blank\" (the pause after a judgement) or \"recall\". Empty unless interrupted is true.",
                de: "Wo der Test bei der Unterbrechung war: „fixation“ (Fixation), „word“ (ein Wort zu sehen), „jol“ (seine Einschätzungsseite), „blank“ (die Pause nach einer Einschätzung) oder „recall“ (Abruf). Leer, außer interrupted ist true."
            },
            interruptReason: {
                en: "Why the test was interrupted: \"hidden\" (the page was hidden), \"width\" (the window width changed), \"zoom\" (the device pixel ratio changed, as with browser zoom) or \"pinch\" (the pinch zoom changed). Empty unless interrupted is true.",
                de: "Warum der Test unterbrochen wurde: „hidden“ (die Seite war verborgen), „width“ (die Fensterbreite änderte sich), „zoom“ (das Pixelverhältnis des Geräts änderte sich, etwa durch Browser-Zoom) oder „pinch“ (der Pinch-Zoom änderte sich). Leer, außer interrupted ist true."
            },
            repeat: {
                en: "true when this device had already started the test of this task in the same session run (a reload or a second start), else false; always false outside a session.",
                de: "true, wenn dieses Gerät den Test dieser Aufgabe im selben Sitzungsdurchlauf schon einmal gestartet hatte (ein Neuladen oder ein zweiter Start), sonst false; außerhalb einer Sitzung immer false."
            },
            qualityExclude: {
                en: "true when the run is not complete or repeat is true, else false. Such a run stays out of the class figures.",
                de: "true, wenn der Durchlauf nicht vollständig ist oder repeat true ist, sonst false. Ein solcher Durchlauf bleibt aus den Klassenwerten heraus."
            },
            wordsPresented: {
                en: "Number of test words that appeared on the screen (0 to 24), the word on screen at an interruption included even though its trial has no record.",
                de: "Anzahl der Testwörter, die auf dem Bildschirm erschienen (0 bis 24), das bei einer Unterbrechung gerade gezeigte eingeschlossen, obwohl sein Durchgang keinen Datensatz hat.",
                unit: "count"
            },
            entries: {
                en: "Number of words entered in the test recall (entries removed again by the student not counted; at most 40). 0 without a test recall.",
                de: "Anzahl der im Abruf des Tests eingegebenen Wörter (wieder entfernte Einträge zählen nicht; höchstens 40). 0 ohne Abruf im Test.",
                unit: "count"
            },
            intrusions: {
                en: "Number of entries in the test recall that matched one of the two practice words exactly. 0 without a test recall.",
                de: "Anzahl der Einträge im Abruf des Tests, die genau einem der beiden Übungswörter entsprachen. 0 ohne Abruf im Test.",
                unit: "count"
            },
            unknownEntries: {
                en: "Number of entries in the test recall that matched neither a list word (exactly or by the typo-tolerant pass) nor a practice word. 0 without a test recall.",
                de: "Anzahl der Einträge im Abruf des Tests, die weder einem Listenwort (genau oder über die tippfehlertolerante Prüfung) noch einem Übungswort entsprachen. 0 ohne Abruf im Test.",
                unit: "count"
            },
            fuzzyExtra: {
                en: "Number of list words recalled only with a typo: an entry within one edit (one letter added, removed, replaced, or two neighbours swapped) of exactly one of the 24 words, which has at least 5 characters and was not already recalled. These do not count in the recall columns; a check of how much a typo-tolerant scoring would add. Empty without a test recall.",
                de: "Anzahl der Listenwörter, die nur mit einem Tippfehler abgerufen wurden: ein Eintrag mit genau einer Abweichung (ein Buchstabe mehr, weniger, ersetzt oder zwei Nachbarn vertauscht) von genau einem der 24 Wörter, das mindestens 5 Zeichen hat und noch nicht abgerufen war. Sie zählen in den Abrufspalten nicht; eine Prüfung, wie viel eine tippfehlertolerante Auswertung hinzufügen würde. Leer ohne Abruf im Test.",
                unit: "count"
            },
            invalidRemainder: {
                en: "1 when the text still in the input field at the end of the recall time held several words and was therefore not taken over, else 0. 0 without a test recall.",
                de: "1, wenn der Text, der bei Ablauf der Abrufzeit noch im Eingabefeld stand, mehrere Wörter enthielt und deshalb nicht übernommen wurde, sonst 0. 0 ohne Abruf im Test.",
                unit: "count"
            },
            form: {
                en: "The form of the run, 0 to 47, assigned by the server in shuffled blocks of all 48 forms (drawn on the device where the server gave none): (sizeSequence minus 1) × 24 + shift. Empty when the run left no end record.",
                de: "Die Form des Durchlaufs, 0 bis 47, vom Server in gemischten Blöcken aller 48 Formen zugeteilt (auf dem Gerät gezogen, wenn der Server keine lieferte): (sizeSequence minus 1) × 24 + shift. Leer, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat."
            },
            sizeSequence: {
                en: "The order of the print sizes: 1 (large, small, small, large, repeated six times) or 2 (small, large, large, small, repeated six times). Empty when the run left no end record.",
                de: "Die Abfolge der Schriftgrößen: 1 (groß, klein, klein, groß, sechsmal wiederholt) oder 2 (klein, groß, groß, klein, sechsmal wiederholt). Leer, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat."
            },
            shift: {
                en: "The rotation of the base word order, 0 to 23: the list starts with the word at place shift + 1 of the base order. Empty when the run left no end record.",
                de: "Die Verschiebung der Grundreihenfolge der Wörter, 0 bis 23: Die Liste beginnt mit dem Wort an Platz shift + 1 der Grundreihenfolge. Leer, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat."
            },
            poolVersion: {
                en: "The word pool of the run: \"font-de-own-v1\", \"font-en-own-v1\", \"font-fr-own-v1\", \"font-es-own-v1\", \"font-it-own-v1\", \"font-pt-BR-own-v1\", \"font-el-own-v1\", \"font-pl-own-v1\", \"font-tr-own-v1\", \"font-zh-own-v1\", \"font-ja-own-v1\", \"font-ar-own-v1\", \"font-fa-own-v1\", \"font-he-own-v1\" or \"font-hu-own-v1\". \"font-de-own-v1\" when the run left no end record.",
                de: "Der Wortpool des Durchlaufs: „font-de-own-v1“, „font-en-own-v1“, „font-fr-own-v1“, „font-es-own-v1“, „font-it-own-v1“, „font-pt-BR-own-v1“, „font-el-own-v1“, „font-pl-own-v1“, „font-tr-own-v1“, „font-zh-own-v1“, „font-ja-own-v1“, „font-ar-own-v1“, „font-fa-own-v1“, „font-he-own-v1“ oder „font-hu-own-v1“. „font-de-own-v1“, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat."
            },
            smallPx: {
                en: "The small print size in CSS pixels: 24.",
                de: "Die kleine Schriftgröße in CSS-Pixeln: 24."
            },
            largePx: {
                en: "The large print size in CSS pixels: 64.",
                de: "Die große Schriftgröße in CSS-Pixeln: 64."
            },
            recallSeconds: {
                en: "The time of the free recall in seconds: 60 (standard) or 45 (a marked variant, task version 1.0-45s). Empty when the run left no end record.",
                de: "Die Zeit des freien Abrufs in Sekunden: 60 (Standard) oder 45 (eine markierte Variante, Aufgabenversion 1.0-45s). Leer, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat."
            },
            uiLanguage: {
                en: "The language of the page during the run: \"en\", \"de\", \"fr\", \"es\", \"it\" or \"pt-BR\". Empty when the run left no end record.",
                de: "Die Sprache der Seite während des Durchlaufs: „en“, „de“, „fr“, „es“, „it“ oder „pt-BR“. Leer, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat."
            },
            dprStart: {
                en: "The device pixel ratio of the browser when the test started (not rounded). Empty when it was not recorded.",
                de: "Das Pixelverhältnis des Geräts im Browser beim Start des Tests (nicht gerundet). Leer, wenn es nicht aufgezeichnet wurde."
            },
            zoomStart: {
                en: "The pinch zoom of the page when the test started (1 = none). Empty when it was not recorded.",
                de: "Der Pinch-Zoom der Seite beim Start des Tests (1 = keiner). Leer, wenn er nicht aufgezeichnet wurde."
            },
            viewportStart: {
                en: "The inner size of the browser window when the test started, width x height in CSS pixels, for example \"1366x768\". Empty when it was not recorded.",
                de: "Die Innengröße des Browserfensters beim Start des Tests, Breite x Höhe in CSS-Pixeln, zum Beispiel „1366x768“. Leer, wenn sie nicht aufgezeichnet wurde."
            },
            wordMsMedian: {
                en: "Median of the measured times the test words were on screen (from the onset of the word to the onset of its judgement page, whole milliseconds each; planned 1500 ms), two decimals. Empty when none was measured.",
                de: "Median der gemessenen Zeiten, die die Testwörter zu sehen waren (vom Erscheinen des Worts bis zum Erscheinen seiner Einschätzungsseite, jeweils ganze Millisekunden; geplant 1500 ms), zwei Nachkommastellen. Leer, wenn keine gemessen wurde.",
                unit: "ms"
            },
            items: {
                en: "The recorded test words in the order of presentation, separated by \"|\". Each is word number:judgement:time:recall, for example \"12L:80:1840:1\": the word's place in the base order with \"S\" small or \"L\" large, the judgement (\"-\" for none), the judgement time in whole milliseconds (\"-\" for none), and \"1\" recalled exactly, \"f\" recalled only with a typo, \"0\" not recalled or \"-\" no test recall (an interrupted run). Empty when no test word was recorded.",
                de: "Die aufgezeichneten Testwörter in der Reihenfolge der Darbietung, getrennt durch „|“. Jedes als Wortnummer:Einschätzung:Zeit:Abruf, zum Beispiel „12L:80:1840:1“: der Platz des Worts in der Grundreihenfolge mit „S“ klein oder „L“ groß, die Einschätzung („-“ für keine), die Einschätzungszeit in ganzen Millisekunden („-“ für keine) und „1“ genau abgerufen, „f“ nur mit Tippfehler abgerufen, „0“ nicht abgerufen oder „-“ kein Abruf im Test (ein unterbrochener Durchlauf). Leer, wenn kein Testwort aufgezeichnet wurde."
            },
            entryLog: {
                en: "The entries of the test recall in the order of input, separated by \"|\", for example \"h3@4.2\": the kind (\"h\" exact recall, \"f\" recall with a typo, \"i\" a practice word, \"u\" nothing known), for \"h\" and \"f\" the word's place in the base order, then \"@\" and the seconds since the recall began, one decimal. The typed text is not kept. Empty without a test recall.",
                de: "Die Einträge des Abrufs im Test in der Reihenfolge der Eingabe, getrennt durch „|“, zum Beispiel „h3@4.2“: die Art („h“ genauer Treffer, „f“ Treffer mit Tippfehler, „i“ ein Übungswort, „u“ nichts Bekanntes), bei „h“ und „f“ der Platz des Worts in der Grundreihenfolge, dann „@“ und die Sekunden seit Beginn des Abrufs mit einer Nachkommastelle. Der getippte Text wird nicht gespeichert. Leer ohne Abruf im Test."
            },
            suspectCount: {
                en: "Always 0: this task does not check for too fast responses.",
                de: "Immer 0: Diese Aufgabe prüft nicht auf zu schnelle Antworten."
            },
            timeoutRate: {
                en: "Always 0: the platform's timeout rule does not apply to this task; missing judgements are in jolMissing.",
                de: "Immer 0: Die Zeitüberschreitungsregel der Plattform gilt für diese Aufgabe nicht; fehlende Einschätzungen stehen in jolMissing."
            }
        }
    },
    paired_associate_interference: {
        version: "1.0",
        source: { file: "pairedAssociateInterferenceLogic.ts", functions: ["computePaiSummary", "tallyCells", "paiCellPercent", "paiCellDifference", "mainQuestions", "formatPaiTestEntry", "formatPaiStudyCodes", "paiCellOfSet"], shared: [{ file: "cuedRecallLogic.ts", functions: ["letterCount", "candidateWords", "scoreReading", "scoreCuedAnswer"] }, { file: "freeRecallLogic.ts", functions: ["normalizeEntry", "withinOneEdit"] }], fingerprint: "45a3f2a6" },
        columns: {
            taskVersion: {
                en: "The task version that computed the row: always \"1.0\".",
                de: "Die Aufgabenversion, die die Zeile berechnet hat: immer „1.0“."
            },
            language: {
                en: "The language of the word pool: \"de\" or \"en\" (the session's material language, else the device's language at the start). \"de\" when the run left no end record.",
                de: "Die Sprache des Wortpools: „de“ oder „en“ (die Materialsprache der Sitzung, sonst die Sprache des Geräts beim Start). „de“, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat."
            },
            materialVersion: {
                en: "The word pool of the run: \"pai-de-1\" or \"pai-en-1\".",
                de: "Der Wortpool des Durchlaufs: „pai-de-1“ oder „pai-en-1“."
            },
            pairRotation: {
                en: "Which of the four sets of five word units took which role (first list control, first list overlap, second list control, second list overlap): \"0\", \"1\", \"2\" or \"3\", assigned by the server in balanced blocks of four (drawn on the device where the server gave none). \"0\" also when the run left no end record.",
                de: "Welche der vier Sätze von fünf Worteinheiten welche Rolle hatte (Kontrolle erste Liste, Überschneidung erste Liste, Kontrolle zweite Liste, Überschneidung zweite Liste): „0“, „1“, „2“ oder „3“, vom Server in balancierten Viererblöcken zugeteilt (auf dem Gerät gezogen, wenn der Server keine lieferte). „0“ auch, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat."
            },
            seed: {
                en: "The random seed of the run's plan (the order of both lists and both test blocks), a whole number from 1 to 2147483647; the same seed and rotation give the same plan. Empty when the run left no end record.",
                de: "Der Zufallsstartwert des Plans des Durchlaufs (Reihenfolge beider Listen und beider Testblöcke), eine ganze Zahl von 1 bis 2147483647; derselbe Startwert und dieselbe Rotation ergeben denselben Plan. Leer, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat."
            },
            complete: {
                en: "true when the run was neither skipped nor ended early, both study lists ran to their end and both test blocks ran to their end with all 20 questions recorded, else false. The final question is optional.",
                de: "true, wenn der Durchlauf weder übersprungen noch vorzeitig beendet wurde, beide Lernlisten bis zum Ende liefen und beide Testblöcke mit allen 20 aufgezeichneten Fragen bis zum Ende liefen, sonst false. Die Schlussfrage ist freiwillig."
            },
            skipped: {
                en: "true when the student chose \"Skip task\" on the start screen, else false.",
                de: "true, wenn die Person auf dem Startbildschirm „Aufgabe überspringen“ gewählt hat, sonst false."
            },
            aborted: {
                en: "true when the student ended the run early with \"End task\" and confirmed it, else false (always false for a skipped run).",
                de: "true, wenn die Person den Durchlauf mit „Aufgabe beenden“ vorzeitig beendet und das bestätigt hat, sonst false (bei einem übersprungenen Durchlauf immer false)."
            },
            abortPhase: {
                en: "Where the run was ended early: \"practice\", \"list1\", \"break\" (between the lists), \"list2\", \"test1\" (questions on the first list, with their intro) or \"test2\". Empty unless aborted is true.",
                de: "Wo der Durchlauf vorzeitig beendet wurde: „practice“ (Übung), „list1“, „break“ (Pause zwischen den Listen), „list2“, „test1“ (Fragen zur ersten Liste mit ihrer Einleitung) oder „test2“. Leer, außer aborted ist true."
            },
            studyInterrupted: {
                en: "true when the page was hidden during a study list after its first pair had appeared (the list paused and went on with the next pair after \"Continue\"), else false; always false for a skipped or ended run.",
                de: "true, wenn die Seite während einer Lernliste verborgen war, nachdem ihr erstes Paar erschienen war (die Liste pausierte und lief nach „Weiter“ mit dem nächsten Paar weiter), sonst false; bei einem übersprungenen oder beendeten Durchlauf immer false."
            },
            interruptPhase: {
                en: "The list of the first such interruption: \"list1\" or \"list2\". Empty unless studyInterrupted is true.",
                de: "Die Liste der ersten solchen Unterbrechung: „list1“ oder „list2“. Leer, außer studyInterrupted ist true."
            },
            repeat: {
                en: "true when this device had already shown the first pair of list 1 of this task in the same session run (a reload or a second start), else false; always false outside a session.",
                de: "true, wenn dieses Gerät das erste Paar von Liste 1 dieser Aufgabe im selben Sitzungsdurchlauf schon einmal gezeigt hatte (ein Neuladen oder ein zweiter Start), sonst false; außerhalb einer Sitzung immer false."
            },
            qualityExclude: {
                en: "true when the run is a repeat, was skipped, ended early or interrupted during a list, is not complete, or noEntries is true; else false. Such a run stays out of the class figures.",
                de: "true, wenn der Durchlauf eine Wiederholung ist, übersprungen, vorzeitig beendet oder während einer Liste unterbrochen wurde, nicht vollständig ist oder noEntries true ist; sonst false. Ein solcher Durchlauf bleibt aus den Klassenwerten heraus."
            },
            noEntries: {
                en: "true when both test blocks ran to their end and not one of the 20 questions got a word (confirmed, or left alone in the field at the time limit), else false.",
                de: "true, wenn beide Testblöcke bis zum Ende liefen und keine der 20 Fragen ein Wort bekam (bestätigt oder bei Zeitablauf allein im Feld stehend), sonst false."
            },
            l1ControlPct: {
                en: "First list, control cues (the first word of the pair appeared in the first list only): the share of the valid questions answered correctly, in percent with two decimals. Correct: the target word exactly or with one typo; valid: not interrupted by a hidden page. Empty with fewer than 4 valid questions, or unless both test blocks ran to their end in a run that was neither skipped nor ended early.",
                de: "Erste Liste, Kontroll-Hinweiswörter (das erste Wort des Paares stand nur in der ersten Liste): Anteil der gültigen Fragen, die richtig beantwortet wurden, in Prozent mit zwei Nachkommastellen. Richtig: das Zielwort genau oder mit einem Tippfehler; gültig: nicht durch eine verborgene Seite unterbrochen. Leer bei weniger als 4 gültigen Fragen oder außer beide Testblöcke liefen bis zum Ende in einem Durchlauf, der weder übersprungen noch vorzeitig beendet wurde.",
                unit: "percent"
            },
            l1OverlapPct: {
                en: "The same share for the first list, overlap cues (the first word appeared in both lists, with a different second word in each).",
                de: "Derselbe Anteil für die erste Liste, Überschneidungs-Hinweiswörter (das erste Wort stand in beiden Listen, jeweils mit einem anderen zweiten Wort).",
                unit: "percent"
            },
            l2ControlPct: {
                en: "The same share for the second list, control cues (the first word appeared in the second list only).",
                de: "Derselbe Anteil für die zweite Liste, Kontroll-Hinweiswörter (das erste Wort stand nur in der zweiten Liste).",
                unit: "percent"
            },
            l2OverlapPct: {
                en: "The same share for the second list, overlap cues.",
                de: "Derselbe Anteil für die zweite Liste, Überschneidungs-Hinweiswörter.",
                unit: "percent"
            },
            riDiff: {
                en: "Retroactive interference: the share correct for first list control cues minus that for first list overlap cues, in percentage points with two decimals, computed from the counts (not from the rounded shares). Positive: fewer correct answers for overlap cues. Empty when one of the two cells has fewer than 4 valid questions, or under the same conditions as l1ControlPct.",
                de: "Retroaktive Interferenz: Anteil richtig bei Kontroll-Hinweiswörtern der ersten Liste minus Anteil bei Überschneidungs-Hinweiswörtern der ersten Liste, in Prozentpunkten mit zwei Nachkommastellen, aus den Anzahlen berechnet (nicht aus den gerundeten Anteilen). Positiv: weniger richtige Antworten bei Überschneidungs-Hinweiswörtern. Leer, wenn eine der beiden Zellen weniger als 4 gültige Fragen hat, oder unter denselben Bedingungen wie l1ControlPct.",
                unit: "points"
            },
            piDiff: {
                en: "Proactive interference: the same difference for the second list (control minus overlap).",
                de: "Proaktive Interferenz: derselbe Unterschied für die zweite Liste (Kontrolle minus Überschneidung).",
                unit: "points"
            },
            riDiffExact: {
                en: "riDiff with exact answers only (an answer with a typo counts as not correct).",
                de: "riDiff nur mit genauen Antworten (eine Antwort mit Tippfehler zählt als nicht richtig).",
                unit: "points"
            },
            piDiffExact: {
                en: "piDiff with exact answers only.",
                de: "piDiff nur mit genauen Antworten.",
                unit: "points"
            },
            validCounts: {
                en: "The number of valid questions per cell, four whole numbers separated by \"|\" in the order first list control | first list overlap | second list control | second list overlap (5 each when none was interrupted). Empty under the same conditions as l1ControlPct (without the 4-question rule).",
                de: "Die Zahl der gültigen Fragen je Zelle, vier ganze Zahlen, getrennt durch „|“, in der Reihenfolge Kontrolle erste Liste | Überschneidung erste Liste | Kontrolle zweite Liste | Überschneidung zweite Liste (je 5, wenn keine unterbrochen wurde). Leer unter denselben Bedingungen wie l1ControlPct (ohne die Regel der 4 Fragen)."
            },
            correctCounts: {
                en: "The number of correct answers (exact or with one typo) per cell, in the same order and form as validCounts.",
                de: "Die Zahl der richtigen Antworten (genau oder mit einem Tippfehler) je Zelle, in derselben Reihenfolge und Form wie validCounts."
            },
            otherListL1: {
                en: "Number of first list overlap questions answered with the word that went with the same first word in the second list (exactly or with one typo). Empty under the same conditions as validCounts.",
                de: "Anzahl der Überschneidungsfragen zur ersten Liste, die mit dem Wort beantwortet wurden, das in der zweiten Liste zum selben ersten Wort gehörte (genau oder mit einem Tippfehler). Leer unter denselben Bedingungen wie validCounts.",
                unit: "count"
            },
            otherListL2: {
                en: "Number of second list overlap questions answered with the first list's word of the same first word. Empty under the same conditions as validCounts.",
                de: "Anzahl der Überschneidungsfragen zur zweiten Liste, die mit dem Wort der ersten Liste zum selben ersten Wort beantwortet wurden. Leer unter denselben Bedingungen wie validCounts.",
                unit: "count"
            },
            shownWordEntries: {
                en: "Number of the 20 questions answered with another word shown in this run (a first or second word of either list or of the practice, exactly or with one typo). Empty under the same conditions as validCounts.",
                de: "Anzahl der 20 Fragen, die mit einem anderen in diesem Durchlauf gezeigten Wort beantwortet wurden (ein erstes oder zweites Wort einer der Listen oder der Übung, genau oder mit einem Tippfehler). Leer unter denselben Bedingungen wie validCounts.",
                unit: "count"
            },
            omissions: {
                en: "Number of the 20 questions without an answer: \"Don't know\", or at the 12-second limit an empty field or a text that is not one word of at most 40 characters. Empty under the same conditions as validCounts.",
                de: "Anzahl der 20 Fragen ohne Antwort: „Weiß ich nicht“ oder bei der Grenze von 12 Sekunden ein leeres Feld oder ein Text, der nicht ein Wort mit höchstens 40 Zeichen ist. Leer unter denselben Bedingungen wie validCounts.",
                unit: "count"
            },
            timeouts: {
                en: "Number of the 20 questions that ended at the 12-second limit, with or without a word in the field (a single word left in the field is scored like a confirmed one); interrupted questions not counted. Empty under the same conditions as validCounts.",
                de: "Anzahl der 20 Fragen, die mit der Grenze von 12 Sekunden endeten, mit oder ohne Wort im Feld (ein einzelnes Wort, das im Feld stand, wird wie ein bestätigtes gewertet); unterbrochene Fragen zählen nicht. Leer unter denselben Bedingungen wie validCounts.",
                unit: "count"
            },
            unknownEntries: {
                en: "Number of the 20 questions answered with a single word that is none of the words shown in this run, a typo that fits more than one of them, or a typo of a word with fewer than 5 letters. Empty under the same conditions as validCounts.",
                de: "Anzahl der 20 Fragen, die mit einem einzelnen Wort beantwortet wurden, das keines der in diesem Durchlauf gezeigten Wörter ist, mit einem Tippfehler, der zu mehr als einem davon passt, oder mit einem Tippfehler eines Worts mit weniger als 5 Buchstaben. Leer unter denselben Bedingungen wie validCounts.",
                unit: "count"
            },
            fuzzyHits: {
                en: "Number of the 20 questions answered with the target word with one typo (one letter added, removed, replaced, or two neighbours swapped; only for words of at least 5 letters, and only when no other shown word is that near). These count as correct in the shares. Empty under the same conditions as validCounts.",
                de: "Anzahl der 20 Fragen, die mit dem Zielwort mit einem Tippfehler beantwortet wurden (ein Buchstabe mehr, weniger, ersetzt oder zwei Nachbarn vertauscht; nur bei Wörtern mit mindestens 5 Buchstaben und nur, wenn kein anderes gezeigtes Wort so nah ist). Sie zählen in den Anteilen als richtig. Leer unter denselben Bedingungen wie validCounts.",
                unit: "count"
            },
            remainders: {
                en: "Number of the 20 questions with a text in the field at the 12-second limit that is not one word of at most 40 characters, such as several words (scored as no answer). Empty under the same conditions as validCounts.",
                de: "Anzahl der 20 Fragen, bei denen bei der Grenze von 12 Sekunden ein Text im Feld stand, der nicht ein Wort mit höchstens 40 Zeichen ist, etwa mehrere Wörter (als keine Antwort gewertet). Leer unter denselben Bedingungen wie validCounts.",
                unit: "count"
            },
            practiceCorrect: {
                en: "Number of the two practice questions answered correctly (exactly or with one typo), 0 to 2; a practice question interrupted by a hidden page is asked again. Empty without a recorded practice question.",
                de: "Anzahl der beiden Übungsfragen, die richtig beantwortet wurden (genau oder mit einem Tippfehler), 0 bis 2; eine durch eine verborgene Seite unterbrochene Übungsfrage wird erneut gestellt. Leer ohne aufgezeichnete Übungsfrage.",
                unit: "count"
            },
            noticedRepeat: {
                en: "The answer to the final question whether the second list contained words that had already been in the first list: \"yes\", \"no\" or \"unsure\" (\"Not sure\"). Empty when it was left unanswered, or under the same conditions as validCounts.",
                de: "Die Antwort auf die Schlussfrage, ob in der zweiten Liste Wörter vorkamen, die schon in der ersten standen: „yes“ (Ja), „no“ (Nein) oder „unsure“ (Weiß nicht). Leer, wenn sie nicht beantwortet wurde, oder unter denselben Bedingungen wie validCounts."
            },
            testCodes: {
                en: "The 20 questions in test order (block 1, then block 2), separated by \"|\", each as cell, unit, code and time joined by \".\", for example \"B07.o.64\". Cell: \"A\" first list control, \"B\" first list overlap, \"C\" second list control, \"D\" second list overlap; unit: the word unit 01 to 20; code: \"c\" target exact, \"f\" target with one typo, \"o\" the other list's word, \"w\" another shown word, \"u\" another word or an ambiguous typo, \"n\" \"Don't know\", \"t\" time limit without a scorable single word, \"h\" interrupted by a hidden page; time: whole tenths of a second from the onset of the first word (rounded down), \"x\" at the time limit, \"-\" for an interrupted question. Empty under the same conditions as validCounts.",
                de: "Die 20 Fragen in der Reihenfolge des Tests (Block 1, dann Block 2), getrennt durch „|“, jeweils Zelle, Einheit, Code und Zeit, verbunden durch „.“, zum Beispiel „B07.o.64“. Zelle: „A“ Kontrolle erste Liste, „B“ Überschneidung erste Liste, „C“ Kontrolle zweite Liste, „D“ Überschneidung zweite Liste; Einheit: die Worteinheit 01 bis 20; Code: „c“ Zielwort genau, „f“ Zielwort mit einem Tippfehler, „o“ das Wort der anderen Liste, „w“ ein anderes gezeigtes Wort, „u“ ein anderes Wort oder ein mehrdeutiger Tippfehler, „n“ „Weiß ich nicht“, „t“ Zeitgrenze ohne wertbares einzelnes Wort, „h“ durch eine verborgene Seite unterbrochen; Zeit: ganze Zehntelsekunden ab dem Erscheinen des ersten Worts (abgerundet), „x“ bei der Zeitgrenze, „-“ bei einer unterbrochenen Frage. Leer unter denselben Bedingungen wie validCounts."
            },
            studyCodes: {
                en: "The word units of both study lists in the order shown, as \"1:\" list 1 \";2:\" list 2, the units (two digits) separated by \",\", for example \"1:07,03!,...;2:...\". A unit can carry one mark: \"!\" the page was hidden while the pair or its blank was on screen, \"~\" a timing deviation (the pair appeared more than 500 ms late or stayed more than 500 ms longer than 4000 ms; counted, never excluded). Empty for a skipped run or one without an end record.",
                de: "Die Worteinheiten beider Lernlisten in der gezeigten Reihenfolge, als „1:“ Liste 1 „;2:“ Liste 2, die Einheiten (zweistellig) getrennt durch „,“, zum Beispiel „1:07,03!,...;2:...“. Eine Einheit kann eine Markierung tragen: „!“ die Seite war verborgen, während das Paar oder seine Leerpause zu sehen war, „~“ eine Zeitabweichung (das Paar erschien mehr als 500 ms zu spät oder blieb mehr als 500 ms länger als 4000 ms; gezählt, nie ausgeschlossen). Leer bei einem übersprungenen Durchlauf oder einem ohne Abschlussdatensatz."
            },
            technicalQuestions: {
                en: "Number of the 20 questions interrupted by a hidden page; they count in no share. Empty under the same conditions as validCounts.",
                de: "Anzahl der 20 Fragen, die durch eine verborgene Seite unterbrochen wurden; sie zählen in keinem Anteil. Leer unter denselben Bedingungen wie validCounts.",
                unit: "count"
            },
            blurCount: {
                en: "How often the window lost the focus during list 1, list 2 or the two test blocks (counted only, nothing is voided). 0 when the run left no end record.",
                de: "Wie oft das Fenster während Liste 1, Liste 2 oder der beiden Testblöcke den Fokus verlor (nur gezählt, nichts wird ungültig). 0, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat.",
                unit: "count"
            },
            endPauses: {
                en: "How often \"End task\" was opened during a study list or a test block and the student chose \"Keep going\". 0 when the run left no end record.",
                de: "Wie oft während einer Lernliste oder eines Testblocks „Aufgabe beenden“ geöffnet und dann „Weitermachen“ gewählt wurde. 0, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat.",
                unit: "count"
            },
            breakMs: {
                en: "The length of the self-paced break between the two lists, whole milliseconds. Empty when list 2 was not started.",
                de: "Die Länge der selbst bestimmten Pause zwischen den beiden Listen, in ganzen Millisekunden. Leer, wenn Liste 2 nicht begonnen wurde.",
                unit: "ms"
            },
            medianAnswerMs: {
                en: "Median time from the onset of the first word to a word confirmed with Enter or \"Next\", over the valid test questions answered so (whatever the word), whole milliseconds. Answers at the time limit and \"Don't know\" do not count. Empty without such an answer, or under the same conditions as validCounts.",
                de: "Median der Zeit vom Erscheinen des ersten Worts bis zu einem mit Enter oder „Weiter“ bestätigten Wort, über die so beantworteten gültigen Testfragen (gleich welches Wort), in ganzen Millisekunden. Antworten bei der Zeitgrenze und „Weiß ich nicht“ zählen nicht. Leer ohne solche Antwort oder unter denselben Bedingungen wie validCounts.",
                unit: "ms"
            },
            pairMsMedian: {
                en: "Median of the measured times the study pairs of both lists were on screen (from the first frame of the pair to the first frame of the blank after it; planned 4000 ms), one decimal. The practice pairs do not count. Empty when none was measured.",
                de: "Median der gemessenen Zeiten, die die Lernpaare beider Listen zu sehen waren (vom ersten Bild des Paares bis zum ersten Bild der Leerpause danach; geplant 4000 ms), eine Nachkommastelle. Die Übungspaare zählen nicht. Leer, wenn keine gemessen wurde.",
                unit: "ms"
            },
            onsetDriftMs: {
                en: "The largest distance of a study pair's measured onset (its first frame) from its due time, one decimal; the schedule is re-based on an onset more than 100 ms late. The practice pairs do not count. Empty when no pair of the lists appeared.",
                de: "Der größte Abstand des gemessenen Beginns eines Lernpaares (sein erstes Bild) von seinem geplanten Zeitpunkt, eine Nachkommastelle; der Zeitplan wird nach einem Beginn, der mehr als 100 ms zu spät kam, neu ausgerichtet. Die Übungspaare zählen nicht. Leer, wenn kein Paar der Listen erschien.",
                unit: "ms"
            },
            durationSec: {
                en: "The time from the task's first screen to the end of the run, whole seconds. Empty when the run left no end record.",
                de: "Die Zeit vom ersten Bildschirm der Aufgabe bis zum Ende des Durchlaufs, in ganzen Sekunden. Leer, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat."
            },
            suspectCount: {
                en: "Always 0: this task does not check for too fast responses.",
                de: "Immer 0: Diese Aufgabe prüft nicht auf zu schnelle Antworten."
            },
            timeoutRate: {
                en: "Always 0: the platform's timeout rule does not apply to this task; see timeouts.",
                de: "Immer 0: Die Zeitüberschreitungsregel der Plattform gilt für diese Aufgabe nicht; siehe timeouts."
            }
        }
    },
    retrieval_induced_forgetting: {
        version: "1.1",
        source: { file: "retrievalInducedForgettingLogic.ts", functions: ["computeRifSummary", "rifExclusionReason", "isRifOldMaterialRun", "rifRoleOf", "rifHalfOf", "rifShare", "rifDifference", "parityOfDigit", "encodeRifTrial", "rifTenths", "rifAnswerMs", "formatRifStudyOrder", "parseRifStudyOrder"], shared: [{ file: "cuedRecallLogic.ts", functions: ["letterCount", "candidateWords", "scoreReading", "scoreCuedAnswer"] }, { file: "freeRecallLogic.ts", functions: ["normalizeEntry", "withinOneEdit"] }], fingerprint: "7c63b825" },
        columns: {
            taskVersion: {
                en: "The task version that computed the row: always \"1.1\".",
                de: "Die Aufgabenversion, die die Zeile berechnet hat: immer „1.1“."
            },
            materialVersion: {
                en: "The word pool of the run: \"rif-de-2\" or \"rif-en-2\"; \"rif-de-1\" or \"rif-en-1\" for a run of the older lists from a page opened before the update (such a run stays out of the comparison, see qualityExclude).",
                de: "Der Wortpool des Durchlaufs: „rif-de-2“ oder „rif-en-2“; „rif-de-1“ oder „rif-en-1“ bei einem Durchlauf mit den älteren Listen von einer Seite, die vor dem Update geöffnet wurde (ein solcher Durchlauf bleibt aus dem Vergleich, siehe qualityExclude)."
            },
            language: {
                en: "The language of the word pool: \"de\" or \"en\". \"de\" when the run left no end record.",
                de: "Die Sprache des Wortpools: „de“ oder „en“. „de“, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat."
            },
            listVersion: {
                en: "The list version, assigned by the server in balanced blocks of four (drawn on the device where the server gave none): \"A1\", \"A2\", \"B1\" or \"B2\". The letter names the practised categories (A: categories 1, 3, 5; B: 2, 4, 6), the digit the practised words of each of them (1: words a and b; 2: words c and d). \"A1\" when the run left no end record.",
                de: "Die Listenversion, vom Server in balancierten Viererblöcken zugeteilt (auf dem Gerät gezogen, wenn der Server keine lieferte): „A1“, „A2“, „B1“ oder „B2“. Der Buchstabe nennt die geübten Kategorien (A: Kategorien 1, 3, 5; B: 2, 4, 6), die Ziffer die geübten Wörter jeder dieser Kategorien (1: Wörter a und b; 2: Wörter c und d). „A1“, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat."
            },
            seed: {
                en: "The random seed of the run's plan (the order of the pairs and of both quizzes), a whole number from 1 to 2147483647. Empty when the run left no end record.",
                de: "Der Zufallsstartwert des Plans des Durchlaufs (Reihenfolge der Paare und beider Abfragen), eine ganze Zahl von 1 bis 2147483647. Leer, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat."
            },
            complete: {
                en: "true when the run was neither skipped nor ended early and all 24 questions of the final quiz were recorded, else false.",
                de: "true, wenn der Durchlauf weder übersprungen noch vorzeitig beendet wurde und alle 24 Fragen der Schlussabfrage aufgezeichnet sind, sonst false."
            },
            skipped: {
                en: "true when the student chose \"Skip task\" on the start screen, else false.",
                de: "true, wenn die Person auf dem Startbildschirm „Aufgabe überspringen“ gewählt hat, sonst false."
            },
            aborted: {
                en: "true when the student ended the run early with \"End task\" and confirmed it, else false (always false for a skipped run).",
                de: "true, wenn die Person den Durchlauf mit „Aufgabe beenden“ vorzeitig beendet und das bestätigt hat, sonst false (bei einem übersprungenen Durchlauf immer false)."
            },
            abortPhase: {
                en: "Where the run was ended early: \"practice\", \"study\", \"interim\" (the interim quiz), \"distractor\" (the digits) or \"test\" (the final quiz). Empty unless aborted is true.",
                de: "Wo der Durchlauf vorzeitig beendet wurde: „practice“ (Übung), „study“ (Lernphase), „interim“ (Zwischenabfrage), „distractor“ (Ziffern) oder „test“ (Schlussabfrage). Leer, außer aborted ist true."
            },
            repeat: {
                en: "true when this device had already started the study pairs of this task in the same session run (a reload or a second start), else false; always false outside a session.",
                de: "true, wenn dieses Gerät die Lernpaare dieser Aufgabe im selben Sitzungsdurchlauf schon einmal gestartet hatte (ein Neuladen oder ein zweiter Start), sonst false; außerhalb einer Sitzung immer false."
            },
            studyInterrupted: {
                en: "true when the page was hidden during the study pairs, a study pair was passed by the schedule without being shown, or the page was hidden during a question of the interim quiz (or the pause before it), else false. The run went on; always false for a skipped or ended run.",
                de: "true, wenn die Seite während der Lernpaare verborgen war, ein Lernpaar vom Zeitplan übersprungen wurde, ohne gezeigt zu werden, oder die Seite während einer Frage der Zwischenabfrage (oder der Pause davor) verborgen war, sonst false. Der Durchlauf ging weiter; bei einem übersprungenen oder beendeten Durchlauf immer false."
            },
            interruptPhase: {
                en: "Where the first such interruption happened: \"study\" or \"interim\". Empty unless studyInterrupted is true.",
                de: "Wo die erste solche Unterbrechung geschah: „study“ (Lernphase) oder „interim“ (Zwischenabfrage). Leer, außer studyInterrupted ist true."
            },
            qualityExclude: {
                en: "true when the run stays out of the class comparison, for the first of these reasons: a repeat; skipped; ended early or not complete; studyInterrupted; no question of the interim quiz answered with a word; no question of the final quiz answered with a word; fewer than 5 valid questions in validRpMinus or validNrpMinus; the older word lists (materialVersion \"rif-de-1\" or \"rif-en-1\"). Else false.",
                de: "true, wenn der Durchlauf aus dem Klassenvergleich bleibt, aus dem ersten dieser Gründe: eine Wiederholung; übersprungen; vorzeitig beendet oder nicht vollständig; studyInterrupted; keine Frage der Zwischenabfrage mit einem Wort beantwortet; keine Frage der Schlussabfrage mit einem Wort beantwortet; weniger als 5 gültige Fragen in validRpMinus oder validNrpMinus; die älteren Wortlisten (materialVersion „rif-de-1“ oder „rif-en-1“). Sonst false."
            },
            rpPlusPct: {
                en: "Final quiz, practised words (Rp+: the words retrieved in the interim quiz): the share recalled over the valid questions, in percent with one decimal. Recalled: the word exactly or with one typo; valid: not interrupted by a hidden page (no answer and a time-out count as not recalled). Empty for a skipped or ended run or without a valid question.",
                de: "Schlussabfrage, geübte Wörter (Rp+: die in der Zwischenabfrage abgerufenen Wörter): Anteil erinnert über die gültigen Fragen, in Prozent mit einer Nachkommastelle. Erinnert: das Wort genau oder mit einem Tippfehler; gültig: nicht durch eine verborgene Seite unterbrochen (keine Antwort und Zeitablauf zählen als nicht erinnert). Leer bei einem übersprungenen oder beendeten Durchlauf oder ohne gültige Frage.",
                unit: "percent"
            },
            nrpPlusPct: {
                en: "The same share for the comparison words of Rp+ (Nrp+: the words with the same letters a/b or c/d in the unpractised categories).",
                de: "Derselbe Anteil für die Vergleichswörter zu Rp+ (Nrp+: die Wörter mit denselben Buchstaben a/b oder c/d in den nicht geübten Kategorien).",
                unit: "percent"
            },
            rpMinusPct: {
                en: "The same share for the unpractised words of the practised categories (Rp−).",
                de: "Derselbe Anteil für die nicht geübten Wörter der geübten Kategorien (Rp−).",
                unit: "percent"
            },
            nrpMinusPct: {
                en: "The same share for the comparison words of Rp− (Nrp−: the other words of the unpractised categories).",
                de: "Derselbe Anteil für die Vergleichswörter zu Rp− (Nrp−: die übrigen Wörter der nicht geübten Kategorien).",
                unit: "percent"
            },
            rifPoints: {
                en: "Retrieval-induced forgetting: the share of Nrp− minus the share of Rp−, in percentage points with one decimal, from the unrounded shares. Positive: the unpractised words of practised categories were recalled less often than their comparison words. Empty for a skipped or ended run or when one side has no valid question.",
                de: "Abrufinduziertes Vergessen: Anteil bei Nrp− minus Anteil bei Rp−, in Prozentpunkten mit einer Nachkommastelle, aus den ungerundeten Anteilen. Positiv: Die nicht geübten Wörter geübter Kategorien wurden seltener erinnert als ihre Vergleichswörter. Leer bei einem übersprungenen oder beendeten Durchlauf oder wenn eine Seite keine gültige Frage hat.",
                unit: "points"
            },
            facilitationPoints: {
                en: "The practice benefit: the share of Rp+ minus the share of Nrp+, in percentage points with one decimal, from the unrounded shares. Positive: the practised words were recalled more often. Empty as for rifPoints.",
                de: "Der Übungsgewinn: Anteil bei Rp+ minus Anteil bei Nrp+, in Prozentpunkten mit einer Nachkommastelle, aus den ungerundeten Anteilen. Positiv: Die geübten Wörter wurden häufiger erinnert. Leer wie bei rifPoints.",
                unit: "points"
            },
            validRpPlus: {
                en: "Number of valid final quiz questions on Rp+ words (0 to 6; not interrupted by a hidden page).",
                de: "Anzahl der gültigen Fragen der Schlussabfrage zu Rp+-Wörtern (0 bis 6; nicht durch eine verborgene Seite unterbrochen).",
                unit: "count"
            },
            validNrpPlus: {
                en: "The same for Nrp+ words.",
                de: "Dasselbe für Nrp+-Wörter.",
                unit: "count"
            },
            validRpMinus: {
                en: "The same for Rp− words.",
                de: "Dasselbe für Rp−-Wörter.",
                unit: "count"
            },
            validNrpMinus: {
                en: "The same for Nrp− words.",
                de: "Dasselbe für Nrp−-Wörter.",
                unit: "count"
            },
            interimCorrectPct: {
                en: "Interim quiz (18 questions: the six practised words three times, with the category and the first two letters): the share recalled over its valid questions, in percent with one decimal. Empty without a valid question.",
                de: "Zwischenabfrage (18 Fragen: die sechs geübten Wörter dreimal, mit der Kategorie und den ersten zwei Buchstaben): Anteil erinnert über ihre gültigen Fragen, in Prozent mit einer Nachkommastelle. Leer ohne gültige Frage.",
                unit: "percent"
            },
            interimRound1Pct: {
                en: "The same share for the first round of the interim quiz.",
                de: "Derselbe Anteil für die erste Runde der Zwischenabfrage.",
                unit: "percent"
            },
            interimRound2Pct: {
                en: "The same share for the second round.",
                de: "Derselbe Anteil für die zweite Runde.",
                unit: "percent"
            },
            interimRound3Pct: {
                en: "The same share for the third round.",
                de: "Derselbe Anteil für die dritte Runde.",
                unit: "percent"
            },
            interimAnswered: {
                en: "Number of interim quiz questions answered with a single word (right, a typo of it, another shown word or any other word), of 18.",
                de: "Anzahl der Fragen der Zwischenabfrage, die mit einem einzelnen Wort beantwortet wurden (richtig, mit Tippfehler, ein anderes gezeigtes Wort oder irgendein anderes Wort), von 18.",
                unit: "count"
            },
            testAnswered: {
                en: "The same for the final quiz, of 24.",
                de: "Dasselbe für die Schlussabfrage, von 24.",
                unit: "count"
            },
            testTimeouts: {
                en: "Number of final quiz questions whose 8 seconds ran out without a scorable single word in the field (empty, or not one word of at most 40 characters). A single word left in the field at the limit is scored and not counted here.",
                de: "Anzahl der Fragen der Schlussabfrage, deren 8 Sekunden abliefen, ohne dass ein wertbares einzelnes Wort im Feld stand (leer oder nicht ein Wort mit höchstens 40 Zeichen). Ein einzelnes Wort, das bei Zeitablauf im Feld stand, wird gewertet und zählt hier nicht.",
                unit: "count"
            },
            fuzzyHits: {
                en: "Number of questions in both quizzes answered with the target word with one typo (one letter added, removed, replaced, or two neighbours swapped; only for words of at least 5 letters, and only when no other shown word is that near). These count as recalled.",
                de: "Anzahl der Fragen beider Abfragen, die mit dem Zielwort mit einem Tippfehler beantwortet wurden (ein Buchstabe mehr, weniger, ersetzt oder zwei Nachbarn vertauscht; nur bei Wörtern mit mindestens 5 Buchstaben und nur, wenn kein anderes gezeigtes Wort so nah ist). Sie zählen als erinnert.",
                unit: "count"
            },
            otherStudiedWords: {
                en: "Number of questions in both quizzes answered with another word shown in this run (one of the 24 pool words or the two practice words, or an accepted variant of one, exactly or with one typo).",
                de: "Anzahl der Fragen beider Abfragen, die mit einem anderen in diesem Durchlauf gezeigten Wort beantwortet wurden (eines der 24 Wörter des Pools oder der beiden Übungswörter oder eine zugelassene Variante davon, genau oder mit einem Tippfehler).",
                unit: "count"
            },
            medianTestRtMs: {
                en: "Median time from the cue's onset to a word confirmed with Enter or \"Next\" in the final quiz (whatever the word), whole milliseconds. Empty submits and answers at the time limit do not count. Empty without such an answer.",
                de: "Median der Zeit vom Erscheinen der Frage bis zu einem mit Enter oder „Weiter“ bestätigten Wort in der Schlussabfrage (gleich welches Wort), in ganzen Millisekunden. Leere Eingaben und Antworten bei der Zeitgrenze zählen nicht. Leer ohne solche Antwort.",
                unit: "ms"
            },
            remainders: {
                en: "Number of questions in both quizzes with a text in the field at the time limit that was not one word of at most 40 characters, such as several words (scored as a time-out).",
                de: "Anzahl der Fragen beider Abfragen, bei denen bei Zeitablauf ein Text im Feld stand, der nicht ein Wort mit höchstens 40 Zeichen war, etwa mehrere Wörter (als Zeitablauf gewertet).",
                unit: "count"
            },
            discardedKeys: {
                en: "Number of inputs typed in the 400 ms pauses before the questions of both quizzes, which were discarded.",
                de: "Anzahl der Eingaben in den Pausen von 400 ms vor den Fragen beider Abfragen, die verworfen wurden.",
                unit: "count"
            },
            hiddenCount: {
                en: "How often the page was hidden during the run, in any phase (only some phases void anything, see studyInterrupted). 0 when the run left no end record.",
                de: "Wie oft die Seite während des Durchlaufs verborgen war, in jeder Phase (nur manche Phasen machen etwas ungültig, siehe studyInterrupted). 0, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat.",
                unit: "count"
            },
            blurCount: {
                en: "How often the window lost the focus during the run (counted only). 0 when the run left no end record.",
                de: "Wie oft das Fenster während des Durchlaufs den Fokus verlor (nur gezählt). 0, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat.",
                unit: "count"
            },
            endPauses: {
                en: "How often \"End task\" was opened and the student chose \"Continue task\" (the run stays valid). 0 when the run left no end record.",
                de: "Wie oft „Aufgabe beenden“ geöffnet und dann „Aufgabe fortsetzen“ gewählt wurde (der Durchlauf bleibt gültig). 0, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat.",
                unit: "count"
            },
            distractorAnswered: {
                en: "Number of the ten digits of the even/odd task that got an answer within their 3 seconds. 0 when the digits did not start.",
                de: "Anzahl der zehn Ziffern der Gerade/Ungerade-Aufgabe, die innerhalb ihrer 3 Sekunden eine Antwort bekamen. 0, wenn die Ziffern nicht begonnen haben.",
                unit: "count"
            },
            distractorCorrect: {
                en: "Number of those digits judged correctly as even or odd.",
                de: "Anzahl dieser Ziffern, die richtig als gerade oder ungerade beurteilt wurden.",
                unit: "count"
            },
            studyPairMsMedian: {
                en: "Median of the measured times the study pairs were on screen (from the first frame of the pair to the first frame of the blank after it, each to one decimal; planned 3000 ms), one decimal. Empty when none was measured.",
                de: "Median der gemessenen Zeiten, die die Lernpaare zu sehen waren (vom ersten Bild des Paares bis zum ersten Bild der Leerpause danach, jeweils mit einer Nachkommastelle; geplant 3000 ms), eine Nachkommastelle. Leer, wenn keine gemessen wurde.",
                unit: "ms"
            },
            studyOnsetDriftMs: {
                en: "The largest distance of a study pair's measured onset from its planned time on the fixed schedule, one decimal. Empty when the study did not start.",
                de: "Der größte Abstand des gemessenen Beginns eines Lernpaares von seinem geplanten Zeitpunkt im festen Zeitplan, eine Nachkommastelle. Leer, wenn die Lernphase nicht begonnen hat.",
                unit: "ms"
            },
            durationSec: {
                en: "The time from \"Try the procedure\" to the end of the run, in seconds with one decimal. Empty when \"Try the procedure\" was not pressed (a skipped run).",
                de: "Die Zeit von „Ablauf ausprobieren“ bis zum Ende des Durchlaufs, in Sekunden mit einer Nachkommastelle. Leer, wenn „Ablauf ausprobieren“ nicht gedrückt wurde (ein übersprungener Durchlauf)."
            },
            practiceCorrect: {
                en: "Number of the two sample questions answered with the word exactly or with one typo (0 to 2; never scored).",
                de: "Anzahl der beiden Beispielfragen, die mit dem Wort genau oder mit einem Tippfehler beantwortet wurden (0 bis 2; nie gewertet).",
                unit: "count"
            },
            studyOrder: {
                en: "The 24 study pairs in the order shown, as their item ids written one after the other without a separator (48 characters): the category number 1 to 6 and the word letter a to d, for example \"3b1a6c...\". Empty when the study did not start.",
                de: "Die 24 Lernpaare in der gezeigten Reihenfolge als ihre Item-Kennungen ohne Trennzeichen hintereinander (48 Zeichen): die Kategorienummer 1 bis 6 und der Wortbuchstabe a bis d, zum Beispiel „3b1a6c...“. Leer, wenn die Lernphase nicht begonnen hat."
            },
            trialsInterim: {
                en: "The recorded interim questions in order, five characters each without a separator: the item id (as in studyOrder), the code (\"c\" recalled exactly, \"f\" recalled with one typo, \"w\" another shown word, \"u\" any other word or an ambiguous typo, \"n\" empty submit, \"t\" time ran out without a scorable word, \"h\" interrupted by a hidden page) and the time from the cue's onset in whole tenths of a second, two digits, rounded down and at most 70 (\"--\" for \"h\"). Example: \"2ac34\". Empty without an interim question.",
                de: "Die aufgezeichneten Fragen der Zwischenabfrage in ihrer Reihenfolge, je fünf Zeichen ohne Trennzeichen: die Item-Kennung (wie in studyOrder), der Code („c“ genau erinnert, „f“ mit einem Tippfehler erinnert, „w“ ein anderes gezeigtes Wort, „u“ ein anderes Wort oder ein mehrdeutiger Tippfehler, „n“ leere Eingabe, „t“ Zeitablauf ohne wertbares Wort, „h“ durch eine verborgene Seite unterbrochen) und die Zeit ab dem Erscheinen der Frage in ganzen Zehntelsekunden, zweistellig, abgerundet und höchstens 70 („--“ bei „h“). Beispiel: „2ac34“. Leer ohne Frage der Zwischenabfrage."
            },
            trialsTest: {
                en: "The recorded final quiz questions in the same form, the time at most 80. Questions 1 to 12 are the Rp− and Nrp− words, 13 to 24 the Rp+ and Nrp+ words. Empty without a final quiz question.",
                de: "Die aufgezeichneten Fragen der Schlussabfrage in derselben Form, die Zeit höchstens 80. Die Fragen 1 bis 12 sind die Rp−- und Nrp−-Wörter, 13 bis 24 die Rp+- und Nrp+-Wörter. Leer ohne Frage der Schlussabfrage."
            },
            suspectCount: {
                en: "Always 0: this task does not check for too fast responses.",
                de: "Immer 0: Diese Aufgabe prüft nicht auf zu schnelle Antworten."
            },
            timeoutRate: {
                en: "Always 0: the platform's timeout rule does not apply to this task; see testTimeouts.",
                de: "Immer 0: Die Zeitüberschreitungsregel der Plattform gilt für diese Aufgabe nicht; siehe testTimeouts."
            }
        }
    },
    schema_scene_memory: {
        version: "1.0",
        source: { file: "schemaSceneLogic.ts", functions: ["computeSchemaSceneSummary", "cellOf", "isValidAnswer", "scmLogCode", "parityOfDigit", "round2"], fingerprint: "ec908839" },
        columns: {
            materialVersion: {
                en: "The object names the run used: \"scm-de-own-v1\", \"scm-en-own-v1\", \"scm-fr-own-v1\", \"scm-es-own-v1\", \"scm-it-own-v1\", \"scm-pt-BR-own-v1\", \"scm-el-own-v1\", \"scm-pl-own-v1\", \"scm-tr-own-v1\", \"scm-zh-own-v1\", \"scm-ja-own-v1\", \"scm-ar-own-v1\", \"scm-fa-own-v1\", \"scm-he-own-v1\" or \"scm-hu-own-v1\" (the same pictures and objects in every language). \"scm-de-own-v1\" when the run left no end record.",
                de: "Die Gegenstandsnamen des Durchlaufs: „scm-de-own-v1“, „scm-en-own-v1“, „scm-fr-own-v1“, „scm-es-own-v1“, „scm-it-own-v1“, „scm-pt-BR-own-v1“, „scm-el-own-v1“, „scm-pl-own-v1“, „scm-tr-own-v1“, „scm-zh-own-v1“, „scm-ja-own-v1“, „scm-ar-own-v1“, „scm-fa-own-v1“, „scm-he-own-v1“ oder „scm-hu-own-v1“ (dieselben Bilder und Gegenstände in jeder Sprache). „scm-de-own-v1“, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat."
            },
            sceneForm: {
                en: "The picture the person saw: \"A\" (office-typical objects T1 to T4 and unusual objects U1 to U4 present) or \"B\" (T5 to T8 and U5 to U8 present). Assigned by the server in random blocks of two (drawn on the device where the server gave none). Empty when the run left no end record.",
                de: "Das Bild, das die Person sah: „A“ (bürotypische Gegenstände T1 bis T4 und ungewöhnliche Gegenstände U1 bis U4 vorhanden) oder „B“ (T5 bis T8 und U5 bis U8 vorhanden). Vom Server in Zufallsblöcken zu zweit zugeteilt (auf dem Gerät gezogen, wenn der Server keine lieferte). Leer, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat."
            },
            seenSide: {
                en: "The side of the \"Seen\" button: \"left\" (also the F key) or \"right\" (also the J key); \"Not seen\" is on the other side. Empty when the run left no end record.",
                de: "Die Seite der Schaltfläche „Gesehen“: „left“ (links, auch Taste F) oder „right“ (rechts, auch Taste J); „Nicht gesehen“ liegt auf der anderen Seite. Leer, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat."
            },
            uiLanguage: {
                en: "The language of the page during the run: \"en\", \"de\", \"fr\", \"es\", \"it\" or \"pt-BR\". Empty when the run left no end record.",
                de: "Die Sprache der Seite während des Durchlaufs: „en“, „de“, „fr“, „es“, „it“ oder „pt-BR“. Leer, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat."
            },
            sceneWidthPx: {
                en: "The width of the picture in CSS pixels, chosen before the start as the largest of 800, 640, 480, 400 and 320 that fitted the space on the page (the height is five eighths of it) and kept for the run. Empty when it was not recorded.",
                de: "Die Breite des Bildes in CSS-Pixeln, vor dem Start als die größte von 800, 640, 480, 400 und 320 gewählt, die in den Platz auf der Seite passte (die Höhe ist fünf Achtel davon), und für den Durchlauf beibehalten. Leer, wenn sie nicht aufgezeichnet wurde."
            },
            viewport: {
                en: "The inner size of the browser window when the picture appeared, width x height in CSS pixels, for example \"1366x768\" (at most 20 characters). Empty when the picture never appeared.",
                de: "Die Innengröße des Browserfensters beim Erscheinen des Bildes, Breite x Höhe in CSS-Pixeln, zum Beispiel „1366x768“ (höchstens 20 Zeichen). Leer, wenn das Bild nie erschien."
            },
            sizeCheckDeclines: {
                en: "How often the student answered \"Not clearly\" in the size check before the start (two example objects at the picture's scale). 0 when the run left no end record.",
                de: "Wie oft die Person in der Größenprüfung vor dem Start „Nicht eindeutig“ antwortete (zwei Beispielgegenstände im Maßstab des Bildes). 0, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat.",
                unit: "count"
            },
            complete: {
                en: "true when the picture phase was not interrupted and all 16 objects were presented (answered, unanswered in time or voided), else false.",
                de: "true, wenn die Bildphase nicht unterbrochen wurde und alle 16 Gegenstände gezeigt wurden (beantwortet, nicht in der Zeit beantwortet oder ungültig), sonst false."
            },
            mainComparison: {
                en: "true when the run is complete and at least 3 of the 4 missing typical and at least 3 of the 4 missing unusual objects were answered \"Seen\" or \"Not seen\" in time, else false. Only then faDiff has a value.",
                de: "true, wenn der Durchlauf vollständig ist und mindestens 3 der 4 fehlenden typischen und mindestens 3 der 4 fehlenden ungewöhnlichen Gegenstände in der Zeit mit „Gesehen“ oder „Nicht gesehen“ beantwortet wurden, sonst false. Nur dann hat faDiff einen Wert."
            },
            fourCells: {
                en: "true when mainComparison is true and at least 3 of the 4 present typical and at least 3 of the 4 present unusual objects were answered in time as well, else false.",
                de: "true, wenn mainComparison true ist und auch mindestens 3 der 4 vorhandenen typischen und mindestens 3 der 4 vorhandenen ungewöhnlichen Gegenstände in der Zeit beantwortet wurden, sonst false."
            },
            hitTypicalYes: {
                en: "Number of present office-typical objects (in the picture) answered \"Seen\" in time. 0 when the run is not complete (see complete).",
                de: "Anzahl der vorhandenen bürotypischen Gegenstände (im Bild), die in der Zeit mit „Gesehen“ beantwortet wurden. 0, wenn der Durchlauf nicht vollständig ist (siehe complete).",
                unit: "count"
            },
            hitTypicalN: {
                en: "Number of present office-typical objects answered \"Seen\" or \"Not seen\" in time and not voided (0 to 4): the denominator of hitTypicalPct. 0 when the run is not complete.",
                de: "Anzahl der vorhandenen bürotypischen Gegenstände, die in der Zeit mit „Gesehen“ oder „Nicht gesehen“ beantwortet wurden und nicht ungültig sind (0 bis 4): der Nenner von hitTypicalPct. 0, wenn der Durchlauf nicht vollständig ist.",
                unit: "count"
            },
            hitUnusualYes: {
                en: "The same as hitTypicalYes for the present unusual objects.",
                de: "Dasselbe wie hitTypicalYes für die vorhandenen ungewöhnlichen Gegenstände.",
                unit: "count"
            },
            hitUnusualN: {
                en: "The same as hitTypicalN for the present unusual objects.",
                de: "Dasselbe wie hitTypicalN für die vorhandenen ungewöhnlichen Gegenstände.",
                unit: "count"
            },
            faTypicalYes: {
                en: "The same as hitTypicalYes for the missing office-typical objects (not in the picture): false alarms.",
                de: "Dasselbe wie hitTypicalYes für die fehlenden bürotypischen Gegenstände (nicht im Bild): falsche Alarme.",
                unit: "count"
            },
            faTypicalN: {
                en: "The same as hitTypicalN for the missing office-typical objects.",
                de: "Dasselbe wie hitTypicalN für die fehlenden bürotypischen Gegenstände.",
                unit: "count"
            },
            faUnusualYes: {
                en: "The same as hitTypicalYes for the missing unusual objects: false alarms.",
                de: "Dasselbe wie hitTypicalYes für die fehlenden ungewöhnlichen Gegenstände: falsche Alarme.",
                unit: "count"
            },
            faUnusualN: {
                en: "The same as hitTypicalN for the missing unusual objects.",
                de: "Dasselbe wie hitTypicalN für die fehlenden ungewöhnlichen Gegenstände.",
                unit: "count"
            },
            hitTypicalPct: {
                en: "Hit rate for present office-typical objects: hitTypicalYes divided by hitTypicalN, in percent, rounded to two decimals. Empty when the run is not complete or fewer than 3 of the 4 were answered.",
                de: "Trefferrate bei vorhandenen bürotypischen Gegenständen: hitTypicalYes geteilt durch hitTypicalN, in Prozent, auf zwei Nachkommastellen gerundet. Leer, wenn der Durchlauf nicht vollständig ist oder weniger als 3 der 4 beantwortet wurden.",
                unit: "percent"
            },
            hitUnusualPct: {
                en: "The same hit rate for present unusual objects (hitUnusualYes divided by hitUnusualN).",
                de: "Dieselbe Trefferrate bei vorhandenen ungewöhnlichen Gegenständen (hitUnusualYes geteilt durch hitUnusualN).",
                unit: "percent"
            },
            faTypicalPct: {
                en: "False-alarm rate for missing office-typical objects (faTypicalYes divided by faTypicalN), computed as hitTypicalPct.",
                de: "Falsch-Alarm-Rate bei fehlenden bürotypischen Gegenständen (faTypicalYes geteilt durch faTypicalN), berechnet wie hitTypicalPct.",
                unit: "percent"
            },
            faUnusualPct: {
                en: "False-alarm rate for missing unusual objects (faUnusualYes divided by faUnusualN), computed as hitTypicalPct.",
                de: "Falsch-Alarm-Rate bei fehlenden ungewöhnlichen Gegenständen (faUnusualYes geteilt durch faUnusualN), berechnet wie hitTypicalPct.",
                unit: "percent"
            },
            faDiff: {
                en: "faTypicalPct minus faUnusualPct in percentage points, two decimals, computed from the counts (not from the rounded rates). Positive: missing office-typical objects were judged \"Seen\" more often than missing unusual ones. A negative value is kept. Empty unless mainComparison is true.",
                de: "faTypicalPct minus faUnusualPct in Prozentpunkten, zwei Nachkommastellen, aus den Anzahlen berechnet (nicht aus den gerundeten Raten). Positiv: Fehlende bürotypische Gegenstände wurden häufiger als „Gesehen“ bewertet als fehlende ungewöhnliche. Ein negativer Wert bleibt erhalten. Leer, außer mainComparison ist true.",
                unit: "points"
            },
            answeredCount: {
                en: "Number of the 16 objects answered \"Seen\" or \"Not seen\" in time and not voided. 0 when the run is not complete.",
                de: "Anzahl der 16 Gegenstände, die in der Zeit mit „Gesehen“ oder „Nicht gesehen“ beantwortet wurden und nicht ungültig sind. 0, wenn der Durchlauf nicht vollständig ist.",
                unit: "count"
            },
            timeoutCount: {
                en: "Number of the 16 objects without an answer within 6 seconds of the name's onset (a press after the limit counts as no answer). 0 when the run is not complete.",
                de: "Anzahl der 16 Gegenstände ohne Antwort innerhalb von 6 Sekunden ab dem Erscheinen des Namens (ein Druck nach der Grenze zählt als keine Antwort). 0, wenn der Durchlauf nicht vollständig ist.",
                unit: "count"
            },
            invalidCount: {
                en: "Number of the 16 objects voided because the page was hidden or the window lost the focus while the object was on screen (from its fixation to the answer) or when it began; such an object is not shown again. 0 when the run is not complete.",
                de: "Anzahl der 16 Gegenstände, die ungültig wurden, weil die Seite verborgen war oder das Fenster den Fokus verlor, während der Gegenstand zu sehen war (von seiner Fixation bis zur Antwort) oder als er begann; ein solcher Gegenstand wird nicht noch einmal gezeigt. 0, wenn der Durchlauf nicht vollständig ist.",
                unit: "count"
            },
            rtMedian: {
                en: "Median reaction time from the onset of the object name over the objects answered \"Seen\" or \"Not seen\" in time, rounded to whole milliseconds. No lower limit applies. Empty when the run is not complete or without such an answer.",
                de: "Median der Reaktionszeit ab dem Erscheinen des Gegenstandsnamens über die Gegenstände, die in der Zeit mit „Gesehen“ oder „Nicht gesehen“ beantwortet wurden, auf ganze Millisekunden gerundet. Es gibt keine Untergrenze. Leer, wenn der Durchlauf nicht vollständig ist oder es keine solche Antwort gibt.",
                unit: "ms"
            },
            parityAnswered: {
                en: "Number of the ten digits after the picture (each 3 seconds, to judge as even with the left button or F, odd with the right button or J) that got an answer; only the first answer per digit counts. 0 when the digits were not reached.",
                de: "Anzahl der zehn Ziffern nach dem Bild (je 3 Sekunden, als gerade mit der linken Schaltfläche oder F, als ungerade mit der rechten oder J zu beurteilen), die eine Antwort bekamen; nur die erste Antwort je Ziffer zählt. 0, wenn die Ziffern nicht erreicht wurden.",
                unit: "count"
            },
            parityCorrect: {
                en: "Number of those digits judged correctly as even or odd (not scored).",
                de: "Anzahl dieser Ziffern, die richtig als gerade oder ungerade beurteilt wurden (nicht gewertet).",
                unit: "count"
            },
            distractorHidden: {
                en: "true when the page was hidden during the digits (recorded only, nothing is voided), else false.",
                de: "true, wenn die Seite während der Ziffern verborgen war (nur aufgezeichnet, nichts wird ungültig), sonst false."
            },
            studyInterrupted: {
                en: "true when the 30-second picture phase was ended early, which ended the run (see interruptReason), else false.",
                de: "true, wenn die Bildphase von 30 Sekunden vorzeitig endete, was den Durchlauf beendete (siehe interruptReason), sonst false."
            },
            interruptReason: {
                en: "Why the picture phase ended early: \"hidden\" (page hidden), \"blur\" (another window in front), \"width\" (window width changed), \"zoom\" (the device pixel ratio changed, as with browser zoom), \"pinch\" (pinch zoom changed), \"orientation\" (device turned), \"stage\" (the picture's box moved or changed size) or \"offscreen\" (the picture left the visible area for more than 400 ms). Empty unless studyInterrupted is true.",
                de: "Warum die Bildphase vorzeitig endete: „hidden“ (Seite verborgen), „blur“ (anderes Fenster im Vordergrund), „width“ (Fensterbreite geändert), „zoom“ (Pixelverhältnis des Geräts geändert, etwa durch Browser-Zoom), „pinch“ (Pinch-Zoom geändert), „orientation“ (Gerät gedreht), „stage“ (der Rahmen des Bildes hat sich verschoben oder seine Größe geändert) oder „offscreen“ (das Bild verließ den sichtbaren Bereich länger als 400 ms). Leer, außer studyInterrupted ist true."
            },
            studyMs: {
                en: "The measured time the picture was on screen, from its first frame to the frame that hid it (planned 30000 ms), one decimal; at an interruption the time up to it (0 when the picture had not appeared). Empty when it was not recorded.",
                de: "Die gemessene Zeit, die das Bild zu sehen war, vom ersten Bild bis zu dem Bild, das es ausblendete (geplant 30000 ms), eine Nachkommastelle; bei einer Unterbrechung die Zeit bis dahin (0, wenn das Bild noch nicht erschienen war). Leer, wenn sie nicht aufgezeichnet wurde.",
                unit: "ms"
            },
            pauses: {
                en: "Number of times the page was hidden on the screen before the first object or on the \"Continue\" page after a voided object, which voided nothing. 0 when the run left no end record.",
                de: "Wie oft die Seite auf dem Bildschirm vor dem ersten Gegenstand oder auf der Seite mit „Fortsetzen“ nach einem ungültigen Gegenstand verborgen war, was nichts ungültig machte. 0, wenn der Durchlauf keinen Abschlussdatensatz hinterlassen hat.",
                unit: "count"
            },
            repeat: {
                en: "true when this device had already shown the picture of this task in the same session run (a reload or a second start), else false; always false outside a session.",
                de: "true, wenn dieses Gerät das Bild dieser Aufgabe im selben Sitzungsdurchlauf schon einmal gezeigt hatte (ein Neuladen oder ein zweiter Start), sonst false; außerhalb einer Sitzung immer false."
            },
            qualityExclude: {
                en: "true when studyInterrupted or repeat is true, else false. Such a run stays out of the class figures.",
                de: "true, wenn studyInterrupted oder repeat true ist, sonst false. Ein solcher Durchlauf bleibt aus den Klassenwerten heraus."
            },
            testLog: {
                en: "The 16 objects in the order of the test, one code each, separated by \"|\": the object (\"T1\" to \"T8\" office-typical, \"U1\" to \"U8\" unusual), \"P\" present in the person's picture or \"A\" missing, the answer (\"Y\" Seen, \"N\" Not seen, \"T\" no answer within 6 seconds, \"H\" voided by a hidden page, \"B\" voided by another window in front) and, after Y or N, the reaction time in whole milliseconds. Example: \"T3AY812\". Empty when the run is not complete.",
                de: "Die 16 Gegenstände in der Reihenfolge des Tests, je ein Code, getrennt durch „|“: der Gegenstand („T1“ bis „T8“ bürotypisch, „U1“ bis „U8“ ungewöhnlich), „P“ im Bild der Person vorhanden oder „A“ fehlend, die Antwort („Y“ Gesehen, „N“ Nicht gesehen, „T“ keine Antwort innerhalb von 6 Sekunden, „H“ ungültig wegen verborgener Seite, „B“ ungültig wegen eines anderen Fensters im Vordergrund) und nach Y oder N die Reaktionszeit in ganzen Millisekunden. Beispiel: „T3AY812“. Leer, wenn der Durchlauf nicht vollständig ist."
            },
            suspectCount: {
                en: "Always 0: this task does not check for too fast responses.",
                de: "Immer 0: Diese Aufgabe prüft nicht auf zu schnelle Antworten."
            },
            timeoutRate: {
                en: "Always 0: the platform's timeout rule does not apply to this task; see timeoutCount.",
                de: "Immer 0: Die Zeitüberschreitungsregel der Plattform gilt für diese Aufgabe nicht; siehe timeoutCount."
            }
        }
    },
    serial_position: {
        version: "1.0",
        source: { file: "serialPositionLogic.ts", functions: ["computeSerialPositionSummary", "percent", "scoreList", "getForm", "getListWords", "rotateLeft", "scoreFiller", "formatEntries"], shared: [{ file: "freeRecallLogic.ts", functions: ["normalizeEntry", "checkEntry", "withinOneEdit", "scoreFreeRecall"] }], fingerprint: "74510d51" },
        columns: {
            recallTotal: {
                en: "Number of words recalled exactly, summed over the lists that count (lists presented without an interruption, see incomplete). Exact: a typed entry equal to the word after ignoring case, outer spaces, outer punctuation and symbols, with ä/ae, ö/oe, ü/ue and ß/ss alike; each word counts once. Empty when no list counts.",
                de: "Anzahl der genau abgerufenen Wörter, summiert über die gewerteten Listen (ohne Unterbrechung gezeigte Listen, siehe incomplete). Genau: ein Eintrag, der dem Wort gleicht, wenn Groß- und Kleinschreibung, äußere Leerzeichen, äußere Satz- und Sonderzeichen nicht beachtet werden und ä/ae, ö/oe, ü/ue und ß/ss als gleich gelten; jedes Wort zählt einmal. Leer, wenn keine Liste gewertet wird.",
                unit: "count"
            },
            recallPct: {
                en: "recallTotal as a share of 15 words per list that counts, in percent with one decimal. Empty when no list counts.",
                de: "recallTotal als Anteil an 15 Wörtern je gewerteter Liste, in Prozent mit einer Nachkommastelle. Leer, wenn keine Liste gewertet wird.",
                unit: "percent"
            },
            recallList1: {
                en: "Number of words of the first list shown (list A or B, see firstList) recalled exactly (0 to 15). Empty when that list was interrupted or not presented.",
                de: "Anzahl der genau abgerufenen Wörter der zuerst gezeigten Liste (Liste A oder B, siehe firstList) (0 bis 15). Leer, wenn diese Liste unterbrochen oder nicht gezeigt wurde.",
                unit: "count"
            },
            recallList2: {
                en: "The same for the second list shown. Empty also in a session with one list.",
                de: "Dasselbe für die als zweite gezeigte Liste. Leer auch in einer Sitzung mit einer Liste.",
                unit: "count"
            },
            pos1Pct: spPosition(1),
            pos2Pct: spPosition(2),
            pos3Pct: spPosition(3),
            pos4Pct: spPosition(4),
            pos5Pct: spPosition(5),
            pos6Pct: spPosition(6),
            pos7Pct: spPosition(7),
            pos8Pct: spPosition(8),
            pos9Pct: spPosition(9),
            pos10Pct: spPosition(10),
            pos11Pct: spPosition(11),
            pos12Pct: spPosition(12),
            pos13Pct: spPosition(13),
            pos14Pct: spPosition(14),
            pos15Pct: spPosition(15),
            primacyEffect: {
                en: "The mean of pos1Pct to pos3Pct minus the mean of pos7Pct to pos9Pct, in percentage points with one decimal. Positive: the first words of a list were recalled more often than the middle ones. Empty when no list counts.",
                de: "Mittelwert von pos1Pct bis pos3Pct minus Mittelwert von pos7Pct bis pos9Pct, in Prozentpunkten mit einer Nachkommastelle. Positiv: Die ersten Wörter einer Liste wurden häufiger abgerufen als die mittleren. Leer, wenn keine Liste gewertet wird.",
                unit: "points"
            },
            recencyEffect: {
                en: "The mean of pos13Pct to pos15Pct minus the mean of pos7Pct to pos9Pct, in percentage points with one decimal. Positive: the last words of a list were recalled more often than the middle ones. Empty when no list counts.",
                de: "Mittelwert von pos13Pct bis pos15Pct minus Mittelwert von pos7Pct bis pos9Pct, in Prozentpunkten mit einer Nachkommastelle. Positiv: Die letzten Wörter einer Liste wurden häufiger abgerufen als die mittleren. Leer, wenn keine Liste gewertet wird.",
                unit: "points"
            },
            fuzzyExtra: {
                en: "Number of words of the lists that count recalled only with a typo: an entry of at least 5 letters within one edit (one letter added, removed, replaced, or two neighbours swapped) of exactly one word of the two lists, which belongs to this list and was not already recalled. These do not count in the other recall columns; a check of how much a typo-tolerant scoring would add. Empty when no list counts.",
                de: "Anzahl der Wörter der gewerteten Listen, die nur mit einem Tippfehler abgerufen wurden: ein Eintrag mit mindestens 5 Buchstaben und genau einer Abweichung (ein Buchstabe mehr, weniger, ersetzt oder zwei Nachbarn vertauscht) von genau einem Wort der beiden Listen, das zu dieser Liste gehört und noch nicht abgerufen war. Sie zählen in den übrigen Abrufspalten nicht; eine Prüfung, wie viel eine tippfehlertolerante Auswertung hinzufügen würde. Leer, wenn keine Liste gewertet wird.",
                unit: "count"
            },
            fillerTask: {
                en: "The filler task setting of the session: 0 none (the standard), 1 every student counts backwards in threes for 30 seconds before each recall, 2 half of the class does (assigned by the server).",
                de: "Die Einstellung der Ablenkaufgabe der Sitzung: 0 keine (Standard), 1 alle zählen vor jedem Abruf 30 Sekunden lang in Dreierschritten rückwärts, 2 die Hälfte der Klasse (vom Server zugeteilt)."
            },
            fillerGroup: {
                en: "With the setting \"half of the class\" (fillerTask 2): the person's group, \"filler\" or \"noFiller\". Empty with the other settings or without a valid assignment.",
                de: "Bei der Einstellung „Hälfte der Klasse“ (fillerTask 2): die Gruppe der Person, „filler“ (mit Ablenkaufgabe) oder „noFiller“ (ohne). Leer bei den anderen Einstellungen oder ohne gültige Zuteilung."
            },
            hadFiller: {
                en: "true when the person counted backwards before the recall of at least one test list, else false.",
                de: "true, wenn die Person vor dem Abruf mindestens einer Testliste rückwärts gezählt hat, sonst false."
            },
            fillerEntries: {
                en: "Mean number of numbers entered in the 30-second filler task per list that counts, one decimal. Empty without a filler task on such a list.",
                de: "Mittlere Zahl der in der Ablenkaufgabe von 30 Sekunden eingegebenen Zahlen je gewerteter Liste, eine Nachkommastelle. Leer ohne Ablenkaufgabe bei einer solchen Liste.",
                unit: "count"
            },
            fillerCorrect: {
                en: "Mean number of correct counting steps per list that counts, one decimal. A step is correct when it is 3 less than the number before it (the start number for the first entry, else the previous entry). Empty without a filler task on such a list.",
                de: "Mittlere Zahl richtiger Zählschritte je gewerteter Liste, eine Nachkommastelle. Ein Schritt ist richtig, wenn er 3 weniger ist als die Zahl davor (die Startzahl beim ersten Eintrag, sonst der vorige Eintrag). Leer ohne Ablenkaufgabe bei einer solchen Liste.",
                unit: "count"
            },
            intrusions: {
                en: "Number of entries in the recalls of all presented lists (interrupted ones included) that matched a word of the other list exactly.",
                de: "Anzahl der Einträge in den Abrufen aller gezeigten Listen (unterbrochene eingeschlossen), die genau einem Wort der anderen Liste entsprachen.",
                unit: "count"
            },
            unknownEntries: {
                en: "Number of entries in the recalls of all presented lists (interrupted ones included) that counted neither as a recalled word nor as an exact word of the other list. This covers entries that match no word of either list, entries of fewer than 5 letters without an exact match, typos that fit more than one word of the two lists, and typos of a word of the other list or of a word of this list that was already recalled.",
                de: "Anzahl der Einträge in den Abrufen aller gezeigten Listen (unterbrochene eingeschlossen), die weder als abgerufenes Wort noch als genaues Wort der anderen Liste zählten. Dazu gehören Einträge, die keinem Wort der beiden Listen entsprechen, Einträge mit weniger als 5 Buchstaben ohne genaue Übereinstimmung, Tippfehler, die zu mehr als einem Wort der beiden Listen passen, und Tippfehler eines Worts der anderen Liste oder eines schon abgerufenen Worts dieser Liste.",
                unit: "count"
            },
            invalidRemainders: {
                en: "Number of recalls of the presented lists in which the text still in the input field when the time ran out held several words and was therefore not taken over.",
                de: "Anzahl der Abrufe der gezeigten Listen, in denen der Text, der bei Zeitablauf noch im Eingabefeld stand, mehrere Wörter enthielt und deshalb nicht übernommen wurde.",
                unit: "count"
            },
            listsPresented: {
                en: "Number of test lists that were presented and recalled (0 to 2; the practice list does not count).",
                de: "Anzahl der Testlisten, die gezeigt und abgerufen wurden (0 bis 2; die Übungsliste zählt nicht).",
                unit: "count"
            },
            listsScored: {
                en: "Number of those lists that count: not interrupted (the page stayed visible from the list's fixation to its last word and, with the filler task, during the filler).",
                de: "Anzahl der gewerteten dieser Listen: nicht unterbrochen (die Seite blieb von der Fixation der Liste bis zu ihrem letzten Wort und, mit Ablenkaufgabe, während der Ablenkaufgabe sichtbar).",
                unit: "count"
            },
            incomplete: {
                en: "true when fewer lists were presented than the session's setting (1 or 2) asks for, or a presented list was interrupted, else false.",
                de: "true, wenn weniger Listen gezeigt wurden, als die Einstellung der Sitzung (1 oder 2) vorsieht, oder eine gezeigte Liste unterbrochen wurde, sonst false."
            },
            qualityExclude: {
                en: "The same as incomplete: true keeps the run out of the class curve.",
                de: "Dasselbe wie incomplete: true hält den Durchlauf aus der Klassenkurve heraus."
            },
            form: {
                en: "The form of the run, 0 to 29: forms 0 to 14 show list A first, 15 to 29 list B first; the form modulo 15 is the shift (list A starts at its word number shift + 1, list B at (shift + 7) modulo 15 + 1). Assigned by the server (drawn on the device where the server gave none). Empty when no list was presented.",
                de: "Die Form des Durchlaufs, 0 bis 29: Die Formen 0 bis 14 zeigen Liste A zuerst, 15 bis 29 Liste B zuerst; die Form modulo 15 ist die Verschiebung (Liste A beginnt bei ihrem Wort Nummer Verschiebung + 1, Liste B bei (Verschiebung + 7) modulo 15 + 1). Vom Server zugeteilt (auf dem Gerät gezogen, wenn der Server keine lieferte). Leer, wenn keine Liste gezeigt wurde."
            },
            firstList: {
                en: "The list shown first: \"A\" or \"B\". Empty when no list was presented.",
                de: "Die zuerst gezeigte Liste: „A“ oder „B“. Leer, wenn keine Liste gezeigt wurde."
            },
            list1Words: {
                en: "The 15 words of the first list in the order shown, separated by \"|\" (German words when the session's material language, else the page's language, is German; English words for every other language). Empty when no list was presented.",
                de: "Die 15 Wörter der ersten Liste in der gezeigten Reihenfolge, getrennt durch „|“ (deutsche Wörter, wenn die Materialsprache der Sitzung, sonst die Sprache der Seite, Deutsch ist; englische Wörter bei jeder anderen Sprache). Leer, wenn keine Liste gezeigt wurde."
            },
            list1Hits: {
                en: "For each position of the first list, \"1\" recalled exactly or \"0\" not, separated by \"|\" (also for an interrupted list). Empty when no list was presented.",
                de: "Für jede Position der ersten Liste „1“ genau abgerufen oder „0“ nicht, getrennt durch „|“ (auch bei einer unterbrochenen Liste). Leer, wenn keine Liste gezeigt wurde."
            },
            list1Entries: {
                en: "The entries of the first list's recall in the order of input, separated by \"|\", for example \"h3@4.2\": the kind (\"h\" exact recall, \"f\" recall with a typo, \"i\" a word of the other list, \"u\" any other entry, counted in unknownEntries), for \"h\" and \"f\" the word's position in the list, then \"@\" and the seconds since the recall began, one decimal. The typed text is not kept. Empty when no list was presented or nothing was entered.",
                de: "Die Einträge des Abrufs der ersten Liste in der Reihenfolge der Eingabe, getrennt durch „|“, zum Beispiel „h3@4.2“: die Art („h“ genauer Treffer, „f“ Treffer mit Tippfehler, „i“ ein Wort der anderen Liste, „u“ jeder andere Eintrag, gezählt in unknownEntries), bei „h“ und „f“ die Position des Worts in der Liste, dann „@“ und die Sekunden seit Beginn des Abrufs mit einer Nachkommastelle. Der getippte Text wird nicht gespeichert. Leer, wenn keine Liste gezeigt wurde oder nichts eingegeben wurde."
            },
            list2Words: {
                en: "The same as list1Words for the second list shown. Empty without a second list.",
                de: "Dasselbe wie list1Words für die zweite gezeigte Liste. Leer ohne zweite Liste."
            },
            list2Hits: {
                en: "The same as list1Hits for the second list. Empty without a second list.",
                de: "Dasselbe wie list1Hits für die zweite Liste. Leer ohne zweite Liste."
            },
            list2Entries: {
                en: "The same as list1Entries for the second list. Empty without a second list.",
                de: "Dasselbe wie list1Entries für die zweite Liste. Leer ohne zweite Liste."
            },
            suspectCount: {
                en: "Always 0: this task does not check for too fast responses.",
                de: "Immer 0: Diese Aufgabe prüft nicht auf zu schnelle Antworten."
            },
            timeoutRate: {
                en: "Always 0: the platform's timeout rule does not apply to this task.",
                de: "Immer 0: Die Zeitüberschreitungsregel der Plattform gilt für diese Aufgabe nicht."
            }
        }
    }
}

