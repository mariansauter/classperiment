import { section, type TaskRuntimeCopyEntry } from "../types"

// valence_contingency (v0.18.4): the specification's German sentences
// (the title, the introduction, the answer areas "Angenehm" /
// "Unangenehm", the feedback "Falsche Kategorie" / "Keine Antwort", the
// buttons "12 Übungsdurchgänge starten", "Hauptaufgabe starten",
// "Weiter", "Fortsetzen", "Aufgabe überspringen", "k von 12 richtig und
// rechtzeitig", the question with "angenehm" / "unangenehm" / "weiß ich
// nicht", the main value's wording, the empty text and "Fehlende oder
// falsche Antworten belegen keine Unbewusstheit."), lower-case du; the
// other screen texts are drafted for review. The letter strings and the
// words are material: no entry ever names them.
export default {
    instructions: section({
        "Assigning words quickly": "Wörter schnell zuordnen",
        // the specification's introduction, verbatim
        "Decide as quickly and accurately as possible whether the lower word names something pleasant or unpleasant. Before it, a meaningless string of letters appears each time. Respond to the lower word. The keys for this are shown at the bottom of the screen.": "Entscheide möglichst schnell und richtig, ob das untere Wort etwas Angenehmes oder Unangenehmes bezeichnet. Vorher erscheint jeweils eine bedeutungsarme Buchstabenfolge. Reagiere auf das untere Wort. Die zugehörigen Tasten stehen unten auf dem Bildschirm.",
        "You can also tap the two areas at the bottom. Keep this page in front while the words are shown. You can skip the task at any time.": "Du kannst auch auf die beiden Flächen unten tippen. Lass diese Seite im Vordergrund, solange die Wörter gezeigt werden. Du kannst die Aufgabe jederzeit überspringen.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Die Erklärung und die Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        "12 practice trials, then 3 blocks of 48 trials and 4 short questions": "12 Übungsdurchgänge, danach 3 Blöcke mit je 48 Durchgängen und 4 kurze Fragen"
    }),
    runner: section({
        // the answer areas, the word table and the example
        "Pleasant": "Angenehm",
        "Unpleasant": "Unangenehm",
        "pleasant": "angenehm",
        "unpleasant": "unangenehm",
        "left": "links",
        "right": "rechts",
        "F or the left area: pleasant. J or the right area: unpleasant.": "F oder die linke Fläche: angenehm. J oder die rechte Fläche: unangenehm.",
        "F or the left area: unpleasant. J or the right area: pleasant.": "F oder die linke Fläche: unangenehm. J oder die rechte Fläche: angenehm.",
        "Left area: pleasant. Right area: unpleasant.": "Linke Fläche: angenehm. Rechte Fläche: unangenehm.",
        "Left area: unpleasant. Right area: pleasant.": "Linke Fläche: unangenehm. Rechte Fläche: angenehm.",
        // the start screen
        "These six words appear. Sort each one into its category:": "Diese sechs Wörter kommen vor. Ordne jedes seiner Kategorie zu:",
        "First 12 practice trials with the sign XXXX, then 3 blocks of 48 trials and 4 short questions.": "Zuerst 12 Übungsdurchgänge mit dem Zeichen XXXX, danach 3 Blöcke mit je 48 Durchgängen und 4 kurze Fragen.",
        "Start 12 practice trials": "12 Übungsdurchgänge starten",
        // the progress line ("Block 2 von 3 · Durchgang 17 von 48")
        "Practice": "Übung",
        "Trial ": "Durchgang ",
        " of 12": " von 12",
        "Block ": "Block ",
        " of 3": " von 3",
        " of 48": " von 48",
        // the specification's feedback
        "Wrong category": "Falsche Kategorie",
        "No answer": "Keine Antwort",
        // the practice screen ("k von 12 richtig und rechtzeitig")
        "The practice is over.": "Die Übung ist vorbei.",
        " of 12 correct and in time": " von 12 richtig und rechtzeitig",
        "For these words the answer did not fit or came too late:": "Bei diesen Wörtern passte die Antwort nicht oder kam zu spät:",
        "Some answers came in under 200\u00a0ms, too fast to count. Answer once you have read the lower word.": "Einige Antworten kamen in weniger als 200\u00a0ms, zu schnell, um zu zählen. Antworte erst, wenn du das untere Wort gelesen hast.",
        "Some trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing); they do not count here.": "Einige Durchgänge waren technisch gestört (Seite im Hintergrund, ein anderes Fenster im Vordergrund, ein verändertes Fenster oder eine unregelmäßige Anzeigedauer); sie zählen hier nicht.",
        "If the words or the task are difficult for you, you can skip the task with “Skip task”. That is fine.": "Wenn dir die Wörter oder die Aufgabe schwerfallen, kannst du die Aufgabe mit „Aufgabe überspringen“ auslassen. Das ist in Ordnung.",
        "The words and their categories:": "Die Wörter und ihre Kategorien:",
        "In the main part a letter string appears above instead of XXXX. Keep responding to the lower word. 3 blocks of 48 trials with a pause between the blocks.": "Im Hauptteil erscheint oben statt XXXX eine Buchstabenfolge. Reagiere weiter auf das untere Wort. 3 Blöcke mit je 48 Durchgängen und einer Pause zwischen den Blöcken.",
        "Start main task": "Hauptaufgabe starten",
        // the pause between blocks
        "Pause. When you are ready, continue with “Continue”.": "Pause. Wenn du bereit bist, geht es mit „Weiter“ weiter.",
        "Next: block ": "Als Nächstes: Block ",
        " of 3.": " von 3.",
        "Continue": "Weiter",
        // the four questions
        "Finally, four short questions about the letter strings follow, each for at most 6 seconds.": "Zum Schluss folgen vier kurze Fragen zu den Buchstabenfolgen, je höchstens 6 Sekunden.",
        "Question ": "Frage ",
        " of 4": " von 4",
        "Which kind of word followed more often?": "Welche Art von Wort folgte häufiger?",
        "don't know": "weiß ich nicht",
        "Keys 1 to 3, or the arrow keys and Enter.": "Tasten 1 bis 3 oder die Pfeiltasten und Enter.",
        // the pause after a disturbance
        "The task paused: the page was in the background, another window was in front, or the window size or zoom changed during a trial. This trial is not counted. With “Resume”, the next trial follows.": "Die Aufgabe ist pausiert: Die Seite war im Hintergrund, ein anderes Fenster war im Vordergrund, oder Fenstergröße oder Zoom haben sich während eines Durchgangs geändert. Dieser Durchgang wird nicht gewertet. Mit „Fortsetzen“ folgt der nächste Durchgang.",
        "The task paused because the page was in the background or another window was in front. Your last answer was saved. With “Resume”, the next trial follows.": "Die Aufgabe ist pausiert, weil die Seite im Hintergrund oder ein anderes Fenster im Vordergrund war. Deine letzte Antwort ist gespeichert. Mit „Fortsetzen“ folgt der nächste Durchgang.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next trial follows.": "Die Aufgabe ist pausiert, weil die Seite im Hintergrund oder ein anderes Fenster im Vordergrund war. Mit „Fortsetzen“ folgt der nächste Durchgang.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next question follows.": "Die Aufgabe ist pausiert, weil die Seite im Hintergrund oder ein anderes Fenster im Vordergrund war. Mit „Fortsetzen“ folgt die nächste Frage.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the question is shown again.": "Die Aufgabe ist pausiert, weil die Seite im Hintergrund oder ein anderes Fenster im Vordergrund war. Mit „Fortsetzen“ erscheint die Frage noch einmal.",
        "Resume": "Fortsetzen",
        "Done. Thank you.": "Fertig. Danke.",
        // "Skip task" and its question
        "Skip task": "Aufgabe überspringen",
        "Skip the task? Your run is then not part of the class results.": "Aufgabe überspringen? Deine Teilnahme zählt dann nicht zu den Klassenergebnissen.",
        "Back to the task": "Zurück zur Aufgabe",
        "The question follows after this trial.": "Die Rückfrage folgt nach diesem Durchgang.",
        "You can confirm skipping after this question.": "Das Überspringen kannst du nach dieser Frage bestätigen."
    }),
    summary: section({
        "Valence contingency learning: predictable word categories": "Valenz-Kontingenzlernen: Vorhersagbare Wortkategorien",
        "You skipped the task. This run gives no values and is not part of the class results.": "Du hast die Aufgabe übersprungen. Diese Teilnahme liefert keine Werte und zählt nicht zu den Klassenergebnissen.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Diese Teilnahme folgt auf einen früheren Start auf diesem Gerät. Sie wird getrennt gezählt und gehört nicht zu den Klassenergebnissen.",
        "More than 7 trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing). This run is therefore not part of the class comparison.": "Mehr als 7 Durchgänge waren technisch gestört (Seite im Hintergrund, ein anderes Fenster im Vordergrund, ein verändertes Fenster oder eine unregelmäßige Anzeigedauer). Diese Teilnahme gehört deshalb nicht zum Klassenvergleich.",
        // the specification's main value
        "Additional time for rare combinations: ": "Zusätzliche Zeit bei seltenen Kombinationen: ",
        "Per letter string, the median of your correct answers in rare combinations minus that in frequent combinations (blocks 2 and 3), then the mean of the four differences. A minus sign means faster in rare combinations.": "Je Buchstabenfolge der Median deiner richtigen Antworten in seltenen minus der in häufigen Kombinationen (Blöcke 2 und 3), dann der Mittelwert der vier Differenzen. Ein Minuszeichen bedeutet: schneller bei seltenen Kombinationen.",
        // the specification's empty text
        "For a complete RT comparison, there are not enough correct answers for all four letter strings.": "Für einen vollständigen RT-Vergleich fehlen genügend richtige Antworten bei allen vier Buchstabenfolgen.",
        "Frequent combination": "Häufige Kombination",
        "Rare combination": "Seltene Kombination",
        "mean of four medians": "Mittel aus vier Medianen",
        "Errors, frequent": "Fehler, häufig",
        "Errors, rare": "Fehler, selten",
        "blocks 2 and 3": "Blöcke 2 und 3",
        "No answer in time": "Keine Antwort rechtzeitig",
        "blocks 2 and 3, of 96": "Blöcke 2 und 3, von 96",
        "Under 200\u00a0ms": "Unter 200\u00a0ms",
        "logged, not scored": "erfasst, nicht gewertet",
        "Rare − frequent, category named": "Selten − häufig, Kategorie benannt",
        "Rare − frequent, category not named": "Selten − häufig, Kategorie nicht benannt",
        " of 4 letter strings": " von 4 Buchstabenfolgen",
        "Block 1 (lead-in, not in the main value): ": "Block 1 (Lernanlauf, nicht im Hauptwert): ",
        "Block 2: ": "Block 2: ",
        "Block 3: ": "Block 3: ",
        "frequent ": "häufig ",
        " · rare ": " · selten ",
        "Your four letter strings": "Deine vier Buchstabenfolgen",
        "Letter string": "Buchstabenfolge",
        "Mostly followed by": "Meist gefolgt von",
        "Your answer": "Deine Antwort",
        "Fits?": "Passt?",
        "pleasant words": "angenehmen Wörtern",
        "unpleasant words": "unangenehmen Wörtern",
        "pleasant": "angenehm",
        "unpleasant": "unangenehm",
        "don't know": "weiß ich nicht",
        "no answer": "keine Antwort",
        "fits": "passt",
        "does not fit": "passt nicht",
        // the specification's sentence
        "Missing or wrong answers do not show that you learned without awareness.": "Fehlende oder falsche Antworten belegen keine Unbewusstheit.",
        "These values describe this one run. They are not a diagnosis and say nothing about whether you like a letter string more or less.": "Diese Werte beschreiben diese eine Teilnahme. Sie sind keine Diagnose und sagen nichts darüber, ob du eine Buchstabenfolge mehr oder weniger magst."
    })
} satisfies TaskRuntimeCopyEntry
