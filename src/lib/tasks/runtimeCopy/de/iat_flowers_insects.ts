import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word or a category label of the material
// (iatMaterials.ts): they render through these tables too
// (tests/iat.test.ts). The German sentences are the specification's, in
// its du-form.
export default {
    instructions: section({
        "Sorting words": "Wörter zuordnen",
        "Sort words using the two response sides. The category labels at the top tell you which side to use. Respond as quickly and accurately as possible. If a cross appears, correct your response to continue. Check the instructions when categories change. There are seven sections. In a classroom session, the explanation and results appear after the instructor releases them.": "Du ordnest Wörter mit zwei Antwortseiten zu. Oben steht, welche Kategorien gerade zu links und rechts gehören. Antworte möglichst schnell und genau. Benutze F für links und J für rechts oder die entsprechenden Antwortfelder. Bei einem Fehler erscheint ein Kreuz. Wähle dann die richtige Seite, damit es weitergeht. Die Kategorien wechseln zwischen manchen Abschnitten; lies jede neue Zuordnung sorgfältig. Es folgen sieben Abschnitte. Die Erklärung und Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        // shown on English pages only (the German introduction names the keys)
        "Use F for the left side and J for the right side, or the two side buttons on a touch screen.": "Benutze F für links und J für rechts oder die entsprechenden Antwortfelder.",
        "Total trials: 190 in 7 sections": "Zuordnungen gesamt: 190 in 7 Abschnitten"
    }),
    runner: section({
        "For this task, every word belongs to exactly one of these categories. Always sort the words according to this assignment.": "Für diese Aufgabe gehört jedes Wort fest zu genau einer dieser Kategorien. Die Wörter werden immer nach dieser Zuordnung beantwortet.",
        "Start the first section": "Ersten Abschnitt starten",
        "Back to the section": "Zurück zum Abschnitt",
        "End run": "Durchgang beenden",
        "End the run now? Your answers so far are saved, but without all seven sections there is no D score.": "Durchgang jetzt beenden? Deine bisherigen Antworten werden gespeichert, ohne alle sieben Abschnitte gibt es aber keinen D-Wert.",
        "Continue the task": "Weiter bearbeiten",
        "Yes, end the run": "Ja, Durchgang beenden",
        "The sides for Blumen and Insekten are now swapped. Angenehm and Unangenehm keep their sides.": "Die Seiten für Blumen und Insekten sind jetzt vertauscht. Die Bewertungen behalten ihre Seiten.",
        "When you are ready, start section 1 of 7.": "Wenn du bereit bist, starte Abschnitt 1 von 7.",
        "When you are ready, start section 2 of 7.": "Wenn du bereit bist, starte Abschnitt 2 von 7.",
        "When you are ready, start section 3 of 7.": "Wenn du bereit bist, starte Abschnitt 3 von 7.",
        "When you are ready, start section 4 of 7.": "Wenn du bereit bist, starte Abschnitt 4 von 7.",
        "When you are ready, start section 5 of 7.": "Wenn du bereit bist, starte Abschnitt 5 von 7.",
        "When you are ready, start section 6 of 7.": "Wenn du bereit bist, starte Abschnitt 6 von 7.",
        "When you are ready, start section 7 of 7.": "Wenn du bereit bist, starte Abschnitt 7 von 7.",
        "Start section 1": "Abschnitt 1 starten",
        "Start section 2": "Abschnitt 2 starten",
        "Start section 3": "Abschnitt 3 starten",
        "Start section 4": "Abschnitt 4 starten",
        "Start section 5": "Abschnitt 5 starten",
        "Start section 6": "Abschnitt 6 starten",
        "Start section 7": "Abschnitt 7 starten",
        "Show the category overview": "Kategorienübersicht anzeigen",
        "Section ": "Abschnitt ",
        " of 7": " von 7",
        " of ": " von ",
        "Please sort the word to one of the two sides.": "Bitte ordne das Wort einer der beiden Seiten zu.",
        "Wrong side": "Falsche Seite",
        // a phone turned upright mid-run (the rotate overlay covered the task)
        "The task paused because the phone was turned upright. This word is not counted. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil das Handy hochkant gedreht wurde. Dieses Wort wird nicht gewertet. Weiter, sobald du bereit bist.",
        "The task paused because the phone was turned upright. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil das Handy hochkant gedreht wurde. Weiter, sobald du bereit bist.",
        "The task paused because the page was in the background or not in focus. This word is not counted. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund oder nicht im Fokus war. Dieses Wort wird nicht gewertet. Weiter, sobald du bereit bist.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund oder nicht im Fokus war. Weiter, sobald du bereit bist.",
        "Continue": "Weiter",
        "Done. Thank you.": "Geschafft. Danke!"
    }),
    summary: section({
        "IAT: flowers and insects": "IAT: Blumen und Insekten",
        "Your observed D score is ": "Dein beobachteter D-Wert beträgt ",
        ". In this task, positive values mean faster answers for flowers + pleasant; negative values mean faster answers for insects + pleasant. The result can vary between runs.": ". Positive Werte bedeuten in dieser Aufgabe schnellere Antworten bei Blumen + angenehm; negative Werte bedeuten schnellere Antworten bei Insekten + angenehm. Das Ergebnis kann zwischen Durchgängen schwanken.",
        "No D score could be computed for your run:": "Für deinen Durchgang konnte kein D-Wert berechnet werden:",
        "The run was ended early.": "Der Durchgang wurde vorzeitig beendet.",
        "Too few usable answers after an interruption.": "Zu wenige verwertbare Antworten nach einer Unterbrechung.",
        "Too few usable answers because some answers took longer than 10 seconds.": "Zu wenige verwertbare Antworten, weil einige Antworten länger als 10 Sekunden dauerten.",
        "Too many answers were faster than 300 ms.": "Sehr viele Antworten waren schneller als 300 ms.",
        "Too few usable answers in at least one combined section.": "Zu wenige verwertbare Antworten in mindestens einem kombinierten Abschnitt.",
        "The answer times showed no measurable spread.": "Die Antwortzeiten zeigten keine messbare Streuung.",
        "Your participation is counted.": "Deine Teilnahme wird gezählt.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Dieser Durchgang wiederholt einen früheren Start auf diesem Gerät. Er wird getrennt gezählt und geht nicht in die Klassenergebnisse ein.",
        "D score": "D-Wert",
        "positive: faster for flowers + pleasant": "positiv: schneller bei Blumen + angenehm",
        "Time A: flowers + pleasant": "Zeit A: Blumen + angenehm",
        "Time B: insects + pleasant": "Zeit B: Insekten + angenehm",
        "mean, incl. error correction": "Mittel, inkl. Fehlerkorrektur",
        "First answer wrong, A": "Erste Antwort falsch, A",
        "First answer wrong, B": "Erste Antwort falsch, B",
        "of the valid trials": "der gültigen Zuordnungen",
        "Usable answers": "Verwertbare Antworten",
        "of 120 in sections 3, 4, 6 and 7": "von 120 in den Abschnitten 3, 4, 6 und 7",
        "Your start: insects + pleasant together in sections 3 and 4.": "Dein Start: Insekten + angenehm gemeinsam in den Abschnitten 3 und 4.",
        "Your start: flowers + pleasant together in sections 3 and 4.": "Dein Start: Blumen + angenehm gemeinsam in den Abschnitten 3 und 4.",
        "Times run from the appearance of a word to the correct answer, including the correction after a cross. Answers over 10 s and technically invalid trials are not used.": "Die Zeiten reichen vom Erscheinen eines Wortes bis zur richtigen Antwort, einschließlich der Korrektur nach einem Kreuz. Antworten über 10 s und technisch ungültige Zuordnungen werden nicht verwendet."
    })
} satisfies TaskRuntimeCopyEntry
