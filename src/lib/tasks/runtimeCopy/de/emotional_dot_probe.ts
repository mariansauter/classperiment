import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the material
// note, "Richtig" / the dot's side, "Keine Antwort erfasst", both empty
// texts) in its du-form; the words of the pairs are stimuli and never
// keys here (tests/emotionalDotProbe.test.ts checks both pools).
export default {
    instructions: section({
        "Two Words and a Dot": "Zwei Wörter und ein Punkt",
        // the specification's instruction, verbatim
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "Schaue auf das Zeichen in der Mitte. Danach erscheinen zwei Wörter. Sobald der Punkt auftaucht, gib so schnell und richtig wie möglich an, ob er links oder rechts ist. Du musst die Wörter nicht bewerten.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right. You have up to 1.5 seconds; the first press counts.": "Drücke F oder tippe auf die linke Fläche, wenn der Punkt links ist, und J oder die rechte Fläche, wenn er rechts ist. Du hast bis zu 1,5 Sekunden Zeit; der erste Druck zählt.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Zuerst übst du 8 Durchgänge mit Rückmeldung. Die Erklärung und die Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        "8 practice trials, then 96 trials in 2 blocks": "8 Übungsdurchgänge, dann 96 Durchgänge in 2 Blöcken",
        // the example on the instructions page
        "Two words": "Zwei Wörter",
        "Then a dot: here on the left": "Dann ein Punkt: hier links",
        "left": "links",
        "right": "rechts"
    }),
    runner: section({
        // the example on the instructions page
        "Two words": "Zwei Wörter",
        "Then a dot: here on the left": "Dann ein Punkt: hier links",
        // the answer areas (the specification's sides)
        "left": "links",
        "right": "rechts",
        // the start screen: the specification's instruction and material note
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "Schaue auf das Zeichen in der Mitte. Danach erscheinen zwei Wörter. Sobald der Punkt auftaucht, gib so schnell und richtig wie möglich an, ob er links oder rechts ist. Du musst die Wörter nicht bewerten.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right.": "Drücke F oder tippe auf die linke Fläche, wenn der Punkt links ist, und J oder die rechte Fläche, wenn er rechts ist.",
        "Some words relate to fear, conflict and pain. You can skip the task.": "Einige Wörter betreffen Angst, Konflikte und Schmerz. Du kannst die Aufgabe überspringen.",
        "Start practice": "Übung starten",
        "Skip task": "Aufgabe überspringen",
        // the status line
        "Get ready …": "Gleich geht es los …",
        "Practice trial ": "Übungsdurchgang ",
        " of 8": " von 8",
        "Trial ": "Durchgang ",
        " of 96": " von 96",
        // the practice feedback and the timeout note (the specification's words)
        "Correct": "Richtig",
        "The dot was on the left.": "Der Punkt war links.",
        "The dot was on the right.": "Der Punkt war rechts.",
        "No answer recorded": "Keine Antwort erfasst",
        // the screens
        "The practice is over. 96 trials follow in two blocks with a short break after 48, now without feedback.": "Die Übung ist vorbei. Es folgen 96 Durchgänge in zwei Blöcken mit einer kurzen Pause nach 48, jetzt ohne Rückmeldung.",
        "Start 96 trials": "96 Durchgänge starten",
        "Short break. Continue when you are ready.": "Kurze Pause. Weiter, sobald du bereit bist.",
        "Continue": "Weiter",
        // the end control at the break and on the pause screens (drafted)
        "End the task here": "Aufgabe hier beenden",
        "End the task here? Your answers so far are saved, but this round then gives no difference value.": "Aufgabe hier beenden? Deine bisherigen Antworten werden gespeichert, aber diese Runde ergibt dann keinen Unterschiedswert.",
        "Continue the task": "Aufgabe fortsetzen",
        "End the task": "Aufgabe beenden",
        // the stage could not be shown whole before a part (drafted)
        "Make sure the grey field with both answer areas is fully visible, then continue.": "Sorge dafür, dass das graue Feld mit beiden Antwortflächen ganz zu sehen ist, und mache dann weiter.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich während eines Durchgangs Fenstergröße, Zoom oder Ausrichtung geändert haben. Dieser Durchgang wird nicht gewertet. Halte das Gerät ruhig. Weiter, sobald du bereit bist.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund war. Dieser Durchgang wird nicht gewertet. Weiter, sobald du bereit bist.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich Fenstergröße, Zoom oder Ausrichtung geändert haben. Halte das Gerät ruhig. Weiter, sobald du bereit bist.",
        "The task paused because the page was in the background. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund war. Weiter, sobald du bereit bist.",
        "Done. Thank you.": "Fertig. Danke."
    }),
    summary: section({
        "Emotional dot probe: a methods demonstration": "Emotionale Dot-Probe: eine Methodendemonstration",
        "You skipped the task.": "Du hast die Aufgabe übersprungen.",
        "Your participation is counted.": "Deine Teilnahme wird gezählt.",
        "You ended the task early. This round gives no difference value.": "Du hast die Aufgabe vorzeitig beendet. Diese Runde ergibt keinen Unterschiedswert.",
        "Your difference in this round:": "Dein Unterschied in dieser Runde:",
        "(dot at the neutral word minus dot at the emotional word). It describes this single round only and says nothing about personal anxiety.": "(Punkt am neutralen Wort minus Punkt am emotionalen Wort). Er beschreibt nur diese einzelne Runde und sagt nichts über persönliche Ängstlichkeit aus.",
        // the specification's empty texts, verbatim
        "For the comparison, at least 16 valid correct answers are missing in one of the four combinations.": "Für den Vergleich fehlen mindestens 16 gültige richtige Antworten in einer der vier Kombinationen.",
        "For both block values, at least 8 valid correct answers per combination and block are needed.": "Für beide Blockwerte werden mindestens 8 gültige richtige Antworten pro Kombination und Block benötigt.",
        // congruent and incongruent, explained only after the run
        "One word of each pair was emotional (negative), the other neutral. Congruent: the dot appeared where the emotional word had been. Incongruent: it appeared where the neutral word had been. Both kinds were equally frequent. A positive difference means that dots at the emotional word were answered faster in this round; zero and negative values are just as valid.": "Ein Wort jedes Paars war emotional (negativ), das andere neutral. Kongruent: Der Punkt erschien dort, wo das emotionale Wort gestanden hatte. Inkongruent: Er erschien dort, wo das neutrale Wort gestanden hatte. Beide Arten kamen gleich oft vor. Ein positiver Unterschied bedeutet, dass Punkte am Ort des emotionalen Wortes in dieser Runde schneller beantwortet wurden; null und negative Werte sind genauso gültig.",
        "Difference": "Unterschied",
        "incongruent minus congruent": "inkongruent minus kongruent",
        "Block 1": "Block 1",
        "Block 2": "Block 2",
        "Block 1 (ms)": "Block 1 (ms)",
        "Block 2 (ms)": "Block 2 (ms)",
        "difference in block 1": "Unterschied in Block 1",
        "difference in block 2": "Unterschied in Block 2",
        "Correct answers": "Richtige Antworten",
        "of": "von",
        "Your median response time per combination (correct answers of 150 to 1500 ms), with the valid answers out of the trials shown and the medians of both blocks. Congruent is the mean of the first two rows, incongruent the mean of the last two.": "Dein Median der Antwortzeit je Kombination (richtige Antworten von 150 bis 1500 ms), mit den gültigen Antworten der gezeigten Durchgänge und den Medianen beider Blöcke. Kongruent ist das Mittel der ersten beiden Zeilen, inkongruent das Mittel der letzten beiden.",
        "Combination": "Kombination",
        "Median": "Median",
        "Valid": "Gültig",
        "Emotional left, dot left": "Emotional links, Punkt links",
        "Emotional right, dot right": "Emotional rechts, Punkt rechts",
        "Emotional left, dot right": "Emotional links, Punkt rechts",
        "Emotional right, dot left": "Emotional rechts, Punkt links",
        "congruent": "kongruent",
        "incongruent": "inkongruent",
        "Correct answers when the dot was at the emotional word:": "Richtige Antworten, wenn der Punkt am emotionalen Wort war:",
        ", at the neutral word:": ", am neutralen Wort:",
        ". Errors:": ". Fehler:",
        ", no answer within 1.5 seconds:": ", keine Antwort innerhalb von 1,5 Sekunden:",
        ", too early (under 150 ms):": ", zu früh (unter 150 ms):",
        ", technically disturbed:": ", technisch gestört:"
    })
} satisfies TaskRuntimeCopyEntry
