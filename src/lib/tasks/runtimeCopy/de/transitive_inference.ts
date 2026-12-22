import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// buttons "Übung starten", "Lernphase starten", "Test starten", the
// counters, the feedback, the end dialog, the criterion sentences, the
// time-comparison sentence) in its du-form. The names on the cards are
// never translated (the same material in both languages).
export default {
    instructions: section({
        "Discover a ranking": "Eine Rangfolge entdecken",
        // the specification's introduction, verbatim
        "Six invented names form one fixed ranking. For each pair, choose the name that ranks higher. You may guess at first. During learning, feedback shows which name ranks higher. Later, familiar and new pairs will be tested without feedback. The ranking stays the same. Please do not take notes.": "Sechs Fantasienamen gehören zu einer festen Rangfolge. Wähle bei jedem Paar den Namen, der in dieser Rangfolge höher steht. Am Anfang kannst du raten. In der Lernphase erfährst du nach jeder Antwort, welcher Name höher steht. Merke dir diese Beziehungen. Später werden bekannte und neue Paare ohne Rückmeldung geprüft. Die Rangfolge bleibt immer gleich. Bitte verwende keine Notizen.",
        "Answer with the left or the right card, or with the keys F (left) and J (right). Each pair stays on screen for at most 4 seconds. There is no “Don’t know” and no skipping of individual pairs; you can end the task at any time with “End task”.": "Antworte mit der linken oder der rechten Karte oder mit den Tasten F (links) und J (rechts). Jedes Paar bleibt höchstens 4 Sekunden sichtbar. Es gibt kein „Weiß nicht“ und kein Überspringen einzelner Paare; mit „Aufgabe beenden“ kannst du die Aufgabe jederzeit beenden.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Die Erklärung und die Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        "4 practice comparisons, 2 to 4 learning blocks of 20 comparisons, then 48 test comparisons": "4 Übungsvergleiche, 2 bis 4 Lernblöcke mit je 20 Vergleichen, danach 48 Testvergleiche"
    }),
    runner: section({
        // the start screen
        "First, four practice comparisons with two other names. They are not scored.": "Zuerst vier Übungsvergleiche mit zwei anderen Namen; diese werden nicht ausgewertet.",
        "Choose the name that ranks higher: the left card or F, the right card or J.": "Wähle den Namen, der höher steht: linke Karte oder F, rechte Karte oder J.",
        "Choose the name that ranks higher: tap its card.": "Wähle den Namen, der höher steht: Tippe auf seine Karte.",
        // the specification's buttons
        "Start practice": "Übung starten",
        "Start learning": "Lernphase starten",
        "Start test": "Test starten",
        // the specification's counters
        "Practice comparison ": "Übungsvergleich ",
        " of 4": " von 4",
        "Learning block ": "Lernblock ",
        " of at most 4": " von höchstens 4",
        "Comparison ": "Vergleich ",
        // the same word after the dot of the learning line ("Learning block 2
        // of at most 4 · Comparison 5 of 20"): its own text, so a language that
        // writes lower case after the dot can do so
        " · Comparison ": " · Vergleich ",
        " of 20": " von 20",
        " of 48": " von 48",
        // the specification's feedback: "Richtig: [Name] steht höher." /
        // "[Name] steht höher." / "Keine Antwort. [Name] steht höher."
        "Correct: ": "Richtig: ",
        " ranks higher.": " steht höher.",
        "No answer. ": "Keine Antwort. ",
        // the neutral note between two blocks
        "Short pause. Learning block ": "Kurze Pause. Gleich folgt Lernblock ",
        " of at most 4 follows in a moment.": " von höchstens 4.",
        // the screens
        "The practice is over. Now the learning phase begins with the six names of the ranking.": "Die Übung ist beendet. Jetzt beginnt die Lernphase mit den sechs Namen der Rangfolge.",
        "After each answer you see which name ranks higher. There are 2 to 4 learning blocks of 20 comparisons.": "Nach jeder Antwort siehst du, welcher Name höher steht. Es gibt 2 bis 4 Lernblöcke mit je 20 Vergleichen.",
        // the end of learning, called neutrally
        "The learning phase is over.": "Die Lernphase ist beendet.",
        "Now 48 comparisons follow without feedback. Some pairs are familiar from the learning phase, others are new. As before, choose the name that ranks higher; the ranking is the same. If you are unsure, decide as best you can.": "Jetzt folgen 48 Vergleiche ohne Rückmeldung. Manche Paare kennst du aus der Lernphase, andere sind neu. Wähle wie bisher den Namen, der höher steht; die Rangfolge ist dieselbe. Wenn du unsicher bist, entscheide nach deiner besten Einschätzung.",
        // the pages after an interruption
        "The practice paused because the page was in the background or another window was in front. This practice comparison is shown again. Continue when you are ready.": "Die Übung wurde angehalten, weil die Seite im Hintergrund oder ein anderes Fenster im Vordergrund war. Dieser Übungsvergleich wird noch einmal gezeigt. Fahre fort, sobald du bereit bist.",
        // the practice comparison was answered already: the next one, or the end of the practice
        "The practice paused because the page was in the background or another window was in front. The next practice comparison follows. Continue when you are ready.": "Die Übung wurde angehalten, weil die Seite im Hintergrund oder ein anderes Fenster im Vordergrund war. Weiter mit dem nächsten Übungsvergleich. Fahre fort, sobald du bereit bist.",
        "The practice paused because the page was in the background or another window was in front. The practice is complete. Continue when you are ready.": "Die Übung wurde angehalten, weil die Seite im Hintergrund oder ein anderes Fenster im Vordergrund war. Die Übung ist abgeschlossen. Fahre fort, sobald du bereit bist.",
        "The page was in the background or another window was in front. This run is therefore not part of the class results; you will still see your own result. Continue when you are ready.": "Die Seite war im Hintergrund oder ein anderes Fenster war im Vordergrund. Dieser Durchlauf geht deshalb nicht in die Klassenergebnisse ein; dein eigenes Ergebnis siehst du trotzdem. Fahre fort, sobald du bereit bist.",
        "Continue": "Fortsetzen",
        // the specification's end dialog
        "The run will remain incomplete. End the task?": "Der Durchlauf bleibt unvollständig. Aufgabe beenden?",
        "End task": "Aufgabe beenden",
        "Done. Thank you.": "Fertig. Danke."
    }),
    summary: section({
        "Transitive inference: learning a hidden order": "Transitives Schlussfolgern: eine Rangfolge erschließen",
        "You ended the task early. This run gives no transfer value.": "Du hast die Aufgabe vorzeitig beendet. Dieser Durchlauf liefert keinen Transferwert.",
        "The run was interrupted: the page was in the background, another window was in front or the end dialog was opened during a comparison. It is not part of the class results; your values describe this run only.": "Der Durchlauf wurde unterbrochen: Die Seite war im Hintergrund, ein anderes Fenster war im Vordergrund oder der Beenden-Dialog wurde während eines Vergleichs geöffnet. Er geht nicht in die Klassenergebnisse ein; deine Werte beschreiben nur diesen Durchlauf.",
        "This run follows an earlier start on this device (prior exposure). It is counted apart and is not part of the class results.": "Dieser Durchlauf folgt auf einen früheren Start auf diesem Gerät (Vorwissen). Er wird getrennt gezählt und geht nicht in die Klassenergebnisse ein.",
        // the specification's criterion sentences, verbatim
        "The learning criterion was reached.": "Das Lernkriterium wurde erreicht.",
        "The learning criterion was not reached within the available blocks. The test value therefore describes a ranking that may not yet have been learned securely.": "Das Lernkriterium wurde innerhalb der verfügbaren Blöcke nicht erreicht. Der Testwert beschreibt daher eine Rangfolge, die möglicherweise noch nicht sicher gelernt war.",
        "Learning blocks completed:": "Abgeschlossene Lernblöcke:",
        "Block ": "Block ",
        // the colon after the block number ("Block 1: 15 of 20 correct") is a
        // text of its own, so a language can write it with a space before it
        ": ": ": ",
        " of 20 correct": " von 20 richtig",
        // the specification's label for more than 9 test timeouts
        "Too many missing decisions:": "Zu viele fehlende Entscheidungen:",
        " of 48 test comparisons without an answer. The test values are shown to you only, as a description.": " von 48 Testvergleichen ohne Antwort. Die Testwerte werden nur dir beschreibend gezeigt.",
        "Untrained inner pairs": "Ungeübte innere Paare",
        "correct: ": "richtig: ",
        " of 24": " von 24",
        "Trained neighbouring pairs": "Gelernte Nachbarpaare",
        " of 10": " von 10",
        "Untrained pairs with an endpoint": "Ungeübte Paare mit Endpunkt",
        " of 14": " von 14",
        "First encounter with each inner pair": "Erste Begegnung mit jedem inneren Paar",
        "correct out of 3 – very few comparisons, very uncertain": "richtig von 3 – sehr wenige Vergleiche, sehr unsicher",
        "Rank distance": "Rangabstand",
        "Distance 2: ": "Abstand 2: ",
        "Distance 3: ": "Abstand 3: ",
        "Accuracy at distance 3 minus distance 2:": "Genauigkeit bei Abstand 3 minus Abstand 2:",
        " points": " Punkte",
        "Time of correct answers (median): distance 2 ": "Zeit richtiger Antworten (Median): Abstand 2 ",
        " ms, distance 3 ": " ms, Abstand 3 ",
        " ms; distance 2 minus distance 3: ": " ms; Abstand 2 minus Abstand 3: ",
        // the specification's sentence
        "For the time comparison there are not enough correct answers in all three inner pairs.": "Für den Zeitvergleich fehlen genügend richtige Antworten in allen drei inneren Paaren.",
        "No answer within 4 s:": "Keine Antwort innerhalb von 4 s:",
        " of 48": " von 48",
        "These values describe this one run. They are not a diagnosis or a grade; how the ranking was learned cannot be decided from this task alone.": "Diese Werte beschreiben nur diesen einen Durchlauf; sie sind keine Diagnose und keine Note. Wie die Rangfolge gelernt wurde, lässt sich aus dieser Aufgabe allein nicht entscheiden.",
        // the specification's "Rangfolge ansehen": the six names from the highest to the lowest rank
        "Show the ranking": "Rangfolge ansehen",
        "highest rank": "höchster Rang",
        "lowest rank": "niedrigster Rang"
    })
} satisfies TaskRuntimeCopyEntry
