import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form; the words,
// categories, stems and practice words are stimuli and never keys here,
// and the task has no substring entry (tests/retrievalInducedForgetting.test.ts
// checks both pools against every section).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Categories and examples": "Kategorien und Beispiele",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "In dieser Aufgabe siehst du Paare aus einer Kategorie und einem Beispiel, etwa WETTER – Hagel. Merke dir die Paare gut. Danach fragt dich die Aufgabe nach einigen Beispielen: Du siehst die Kategorie und den Anfang des Wortes und tippst das ganze Wort ein. Nach einer kurzen Aufgabe mit Ziffern folgen noch einmal Fragen zu den Paaren. Bitte schreib nichts mit und lass die Seite im Vordergrund.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Die Erklärung und Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt."
    }),
    runner: section({
        // the example on the instructions page and the field's button
        "Next": "Weiter",
        // the start screen: the title, the intro and the specification's buttons
        "Categories and examples": "Kategorien und Beispiele",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "In dieser Aufgabe siehst du Paare aus einer Kategorie und einem Beispiel, etwa WETTER – Hagel. Merke dir die Paare gut. Danach fragt dich die Aufgabe nach einigen Beispielen: Du siehst die Kategorie und den Anfang des Wortes und tippst das ganze Wort ein. Nach einer kurzen Aufgabe mit Ziffern folgen noch einmal Fragen zu den Paaren. Bitte schreib nichts mit und lass die Seite im Vordergrund.",
        "Try the procedure": "Ablauf ausprobieren",
        "Skip task": "Aufgabe überspringen",
        // the screens between the phases: the specification's sentences, verbatim
        "The practice was paused. Continue when you are ready.": "Die Übung wurde angehalten. Weiter, sobald du bereit bist.",
        "Continue": "Weiter",
        "Now two sample questions. Type the whole word and press Enter or “Next”.": "Jetzt zwei Probefragen. Tippe das ganze Wort ein und drücke Enter oder „Weiter“.",
        "Start the sample questions": "Probefragen starten",
        "You will now see 24 pairs of a category and an example, each for 3 seconds. Remember as many pairs as you can. Please do not take notes.": "Gleich siehst du 24 Paare aus Kategorie und Beispiel, jedes 3 Sekunden lang. Merke dir möglichst viele Paare. Bitte schreib nichts mit.",
        "Start the pairs": "Lernphase starten",
        "The page was in the background, so the pairs were interrupted. This run does not count for the class comparison; you can still finish the task.": "Die Seite war im Hintergrund. Dadurch wurde die Lernphase unterbrochen. Dieser Durchgang zählt nicht für den Klassenvergleich; du kannst die Aufgabe trotzdem zu Ende machen.",
        "Now some questions about the pairs. You see the category and the first two letters of a word from the pairs. Type the whole word and press Enter or “Next”. If nothing comes to mind, just press “Next”. You have up to 7 seconds each.": "Jetzt kommt eine Zwischenabfrage zu einigen Paaren. Du siehst die Kategorie und die ersten zwei Buchstaben eines Wortes aus der Lernphase. Tippe das ganze Wort ein und drücke Enter oder „Weiter“. Fällt dir nichts ein, drück einfach „Weiter“. Du hast jeweils bis zu 7 Sekunden.",
        "Start the questions": "Zwischenabfrage starten",
        "The page was in the background, so the questions were interrupted. This run does not count for the class comparison; you can still finish the task.": "Die Seite war im Hintergrund. Dadurch wurde die Zwischenabfrage unterbrochen. Dieser Durchgang zählt nicht für den Klassenvergleich; du kannst die Aufgabe trotzdem zu Ende machen.",
        "A short task with digits: decide for each digit whether it is even or odd. Key F or “even”, key J or “odd”. Each digit stays for 3 seconds.": "Kurze Aufgabe mit Ziffern: Entscheide bei jeder Ziffer, ob sie gerade oder ungerade ist. Taste F oder „gerade“, Taste J oder „ungerade“. Jede Ziffer bleibt 3 Sekunden.",
        "Start the digits": "Ziffern starten",
        "Finally: you see a category and the first letter of a word from the pairs. Type the whole word. There is no feedback. You have up to 8 seconds each.": "Zum Schluss: Du siehst eine Kategorie und den ersten Buchstaben eines Wortes aus der Lernphase. Tippe das ganze Wort ein. Es gibt keine Rückmeldung. Du hast jeweils bis zu 8 Sekunden.",
        "Start the final questions": "Schlussabfrage starten",
        "The page was in the background. This question does not count. The next question follows.": "Die Seite war im Hintergrund. Diese Frage zählt nicht. Weiter geht es mit der nächsten Frage.",
        "Done. Your answers are saved.": "Geschafft. Deine Antworten sind gespeichert.",
        // the progress lines: exact entries only (no key of this task occurs in a stimulus)
        "Practice · Pair ": "Übung · Paar ",
        " of 2": " von 2",
        "Pair ": "Paar ",
        " of 24": " von 24",
        "Practice · Question ": "Übung · Frage ",
        "Question ": "Frage ",
        " of 18": " von 18",
        "Digit ": "Ziffer ",
        " of 10": " von 10",
        // the sample questions' feedback, the field's name and status lines, the practice hint
        "Correct.": "Richtig.",
        "The word was: ": "Gesucht war: ",
        "word begins with": "Wort beginnt mit",
        "Please type one word only.": "Bitte nur ein Wort.",
        "At most 40 characters.": "Höchstens 40 Zeichen.",
        "Nothing comes to mind? Just press “Next”.": "Fällt dir nichts ein? Drück einfach „Weiter“.",
        // the digits
        "Even or odd?": "Gerade oder ungerade?",
        "even": "gerade",
        "odd": "ungerade",
        // "End task" (the platform's EndTaskControl): the specification's wording
        "End task": "Aufgabe beenden",
        "End the task now? Your answers so far will then not be analysed.": "Aufgabe jetzt beenden? Deine bisherigen Antworten werden dann nicht ausgewertet.",
        "Continue task": "Aufgabe fortsetzen",
        "The task stops after the current pair, question or digit.": "Die Aufgabe hält nach dem aktuellen Paar, der aktuellen Frage oder Ziffer an."
    }),
    summary: section({
        "You skipped the task.": "Du hast die Aufgabe übersprungen.",
        "You ended the task early. No result was computed.": "Du hast die Aufgabe vorzeitig beendet. Es wurde kein Ergebnis berechnet.",
        // the specification's four tiles and two sentences
        "Practised words (Rp+)": "Geübte Wörter (Rp+)",
        "Comparison words for Rp+ (Nrp+)": "Vergleichswörter zu Rp+ (Nrp+)",
        "Unpractised words from practised categories (Rp−)": "Nicht geübte Wörter aus geübten Kategorien (Rp−)",
        "Comparison words for Rp− (Nrp−)": "Vergleichswörter zu Rp− (Nrp−)",
        " of ": " von ",
        "Your difference Nrp− minus Rp−: ": "Dein Unterschied Nrp− minus Rp−: ",
        "Your practice benefit Rp+ minus Nrp+: ": "Dein Übungsgewinn Rp+ minus Nrp+: ",
        "cannot be determined": "nicht bestimmbar",
        " points": " Punkte",
        "In the first questions you practised words from: ": "In der Zwischenabfrage geübt hast du Wörter aus: ",
        "With six words each, a single word shifts your value by about 17 points. Your own value is therefore very uncertain; only the class mean says something.": "Mit je sechs Wörtern verschiebt ein einziges Wort deinen Wert um rund 17 Punkte. Dein eigener Wert ist deshalb sehr unsicher; aussagekräftig ist erst der Mittelwert der Klasse.",
        // why the run is not in the comparison (the specification's example for the study)
        "Your run is not in the class comparison because it repeats an earlier start on this device.": "Dein Durchgang ist nicht im Klassenvergleich, weil er einen früheren Start auf diesem Gerät wiederholt.",
        "Your run is not in the class comparison because the first questions were interrupted.": "Dein Durchgang ist nicht im Klassenvergleich, weil die Zwischenabfrage unterbrochen wurde.",
        "Your run is not in the class comparison because the pairs were interrupted.": "Dein Durchgang ist nicht im Klassenvergleich, weil die Lernphase unterbrochen wurde.",
        "Your run is not in the class comparison because the first questions have no answer.": "Dein Durchgang ist nicht im Klassenvergleich, weil die Zwischenabfrage keine Antwort enthält.",
        "Your run is not in the class comparison because the final questions have no answer.": "Dein Durchgang ist nicht im Klassenvergleich, weil die Schlussabfrage keine Antwort enthält.",
        "Your run is not in the class comparison because too few questions were valid.": "Dein Durchgang ist nicht im Klassenvergleich, weil zu wenige Fragen gültig waren.",
        "Your run is not in the class comparison because it used an earlier word list.": "Dein Durchgang ist nicht im Klassenvergleich, weil er eine frühere Wortliste nutzte.",
        // the specification's debriefing: in a session, and on /try
        "Which categories you practised was assigned at random. The server handed out four versions in turn, so across the class every category and every word was practised about equally often. The question was how practising some words affects the other words of the same category.": "Welche Kategorien du üben solltest, wurde zufällig zugeteilt. Der Server hat vier Fassungen abwechselnd verteilt, sodass über die Klasse hinweg jede Kategorie und jedes Wort etwa gleich oft geübt wurde. Untersucht wurde, wie das Üben einiger Wörter die anderen Wörter derselben Kategorie beeinflusst.",
        "Which categories you practised was assigned at random. Across many people, every category and every word is practised equally often. The question was how practising some words affects the other words of the same category.": "Welche Kategorien du üben solltest, wurde zufällig zugeteilt. Über viele Personen hinweg wird jede Kategorie und jedes Wort gleich oft geübt. Untersucht wurde, wie das Üben einiger Wörter die anderen Wörter derselben Kategorie beeinflusst.",
        // the projector's panel (rendered with this section)
        "German word material": "Deutsches Wortmaterial",
        "English word material": "Englisches Wortmaterial",
        "Half": "Hälfte",
        "Category": "Kategorie",
        "Set 1": "Satz 1",
        "Set 2": "Satz 2",
        "The server assigned per person which half and which set were practised (versions A1, A2, B1, B2).": "Welche Hälfte und welcher Satz geübt wurden, hat der Server je Person zugeteilt (Fassungen A1, A2, B1, B2)."
    })
} satisfies TaskRuntimeCopyEntry
