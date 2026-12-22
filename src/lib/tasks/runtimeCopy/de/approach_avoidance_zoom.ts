import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the rule
// sentences A and B, the field labels "Heranholen" / "Wegbewegen", the
// practice feedback, the progress "Abschnitt x von 2", the personal
// text and the closing line) in its lower-case du-form; the other
// screens are drafted (listed in the CHANGELOG for review) and follow
// the AMP and the IAT.
export default {
    instructions: section({
        "Moving words": "Wörter bewegen",
        // the specification's introduction (its last sentence stands on the start screen in a session)
        "You will see positive and negative words. Depending on the section, you are to bring certain words closer and move others away. Bringing a word closer makes it larger; moving it away makes it smaller. Use the keys or answer fields shown, as quickly and accurately as possible. The keys and fields keep their meaning; the rule for positive and negative words changes after the first section. Before each section you practise.": "Du siehst positive und negative Wörter. Je nach Abschnitt sollst du bestimmte Wörter heranholen und andere wegbewegen. Heranholen lässt das Wort größer werden, Wegbewegen kleiner. Benutze die angezeigten Tasten oder Antwortfelder möglichst schnell und genau. Tasten und Felder behalten ihre Bedeutung; die Regel für positive und negative Wörter wechselt nach dem ersten Abschnitt. Vor jedem Abschnitt übst du.",
        "The two answer fields lie under the frame, one above the other: the upper one moves a word away, the lower one brings it closer. On a keyboard, use O (away) and M (closer) with your right hand, or E and C with your left. Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "Die zwei Antwortfelder liegen übereinander unter dem Rahmen: Das obere bewegt ein Wort weg, das untere holt es heran. Auf der Tastatur nimmst du O (weg) und M (heran) mit der rechten Hand oder E und C mit der linken. Benutze bitte durchgehend eine Eingabeart: die Tasten, Maus oder Touchpad, deinen Finger oder einen Stift.",
        "2 × 8 practice words and 2 sections of 64 words": "2 × 8 Übungswörter und 2 Abschnitte mit je 64 Wörtern",
        // the example on the instructions page
        "Bring closer": "Heranholen",
        "Move away": "Wegbewegen"
    }),
    runner: section({
        // the example on the instructions page and the two movement fields
        "Bring closer": "Heranholen",
        "Move away": "Wegbewegen",
        // the specification's rule sentences
        "Bring positive words closer; move negative words away.": "Positive Wörter heranholen; negative Wörter wegbewegen.",
        "Move positive words away; bring negative words closer.": "Positive Wörter wegbewegen; negative Wörter heranholen.",
        "Upper field, key O or E: move away. Lower field, key M or C: bring closer.": "Oberes Feld, Taste O oder E: wegbewegen. Unteres Feld, Taste M oder C: heranholen.",
        "Upper field: move away. Lower field: bring closer.": "Oberes Feld: wegbewegen. Unteres Feld: heranholen.",
        // the start screen
        "The explanation and the results follow after the joint release.": "Die Erklärung und die Ergebnisse folgen nach gemeinsamer Freigabe.",
        "Section 1 of 2 follows this rule:": "Abschnitt 1 von 2 folgt dieser Regel:",
        "Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "Benutze bitte durchgehend eine Eingabeart: die Tasten, Maus oder Touchpad, deinen Finger oder einen Stift.",
        "First you practise with 8 words, then section 1 follows with 64 words.": "Zuerst übst du mit 8 Wörtern, danach folgt Abschnitt 1 mit 64 Wörtern.",
        "The rule, the frame and both fields must be fully visible. Scroll or enlarge the window, then try again.": "Die Regel, der Rahmen und beide Felder müssen vollständig sichtbar sein. Scrolle oder vergrößere das Fenster und versuche es dann erneut.",
        "Start practice": "Übung starten",
        // the progress line (the specification's "Abschnitt x von 2")
        "Get ready …": "Gleich geht es los …",
        "Practice": "Übung",
        "Trial ": "Durchgang ",
        " of 8": " von 8",
        "Section ": "Abschnitt ",
        " of 2": " von 2",
        " of 128": " von 128",
        // the specification's practice feedback
        "Correct": "Richtig",
        "Other movement": "Andere Bewegung",
        "Please answer faster": "Bitte schneller antworten",
        // the practice screens
        "Fewer than 6 of the 8 answers were correct and in time. Please read the rule again: the practice is repeated once in a new order.": "Weniger als 6 der 8 Antworten waren richtig und rechtzeitig. Lies bitte die Regel noch einmal: Die Übung wird einmal in neuer Reihenfolge wiederholt.",
        "Repeat practice": "Übung wiederholen",
        "Again fewer than 6 of the 8 answers were correct and in time, so the task ends here without a valid main comparison.": "Wieder waren weniger als 6 der 8 Antworten richtig und rechtzeitig. Die Aufgabe endet deshalb hier ohne gültigen Hauptkontrast.",
        "Your participation is counted.": "Deine Teilnahme wird gezählt.",
        "Continue": "Weiter",
        "The practice is over. Section 1 of 2 follows with 64 words; from now on there is no feedback.": "Die Übung ist vorbei. Es folgt Abschnitt 1 von 2 mit 64 Wörtern; ab jetzt gibt es keine Rückmeldung.",
        "The practice is over. Section 2 of 2 follows with 64 words; from now on there is no feedback.": "Die Übung ist vorbei. Es folgt Abschnitt 2 von 2 mit 64 Wörtern; ab jetzt gibt es keine Rückmeldung.",
        "Start section 1 of 2": "Abschnitt 1 von 2 starten",
        "Start section 2 of 2": "Abschnitt 2 von 2 starten",
        // the voluntary pause and the rule change, confirmed before the second practice
        "Section 1 of 2 is done. Take a short break if you like and continue when you are ready.": "Abschnitt 1 von 2 ist geschafft. Wenn du möchtest, mach eine kurze Pause und mach weiter, sobald du bereit bist.",
        "New rule for section 2:": "Neue Regel für Abschnitt 2:",
        "The movement fields keep their meaning; the word rule changes.": "Die Bewegungsfelder behalten ihre Bedeutung, die Wortregel wechselt.",
        "First you practise the new rule with 8 words.": "Zuerst übst du die neue Regel mit 8 Wörtern.",
        "New rule read – start practice": "Neue Regel gelesen – Übung starten",
        // the pauses after an interruption or another input
        "You answered with another kind of input than before. Please use one kind of input from now on. Continue when you are ready.": "Du hast mit einer anderen Eingabeart als zuvor geantwortet. Benutze bitte ab jetzt nur eine Eingabeart. Mach weiter, wenn du bereit bist.",
        "You answered with another kind of input than before. This trial is not counted. Please use one kind of input from now on. Continue when you are ready.": "Du hast mit einer anderen Eingabeart als zuvor geantwortet. Dieser Durchgang wird nicht gewertet. Benutze bitte ab jetzt nur eine Eingabeart. Mach weiter, wenn du bereit bist.",
        // which input before and which now (the four input classes; a touchpad reports as a mouse)
        "Before:": "Vorher:",
        ". Now:": ". Jetzt:",
        "the keys": "die Tasten",
        "the mouse or touchpad": "Maus oder Touchpad",
        "your finger": "dein Finger",
        "a pen": "ein Stift",
        "The task paused because the window size, the zoom or the orientation changed during a word. This practice trial counts as not correct. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich während eines Wortes Fenstergröße, Zoom oder Ausrichtung geändert haben. Dieser Übungsdurchgang zählt als nicht richtig. Mach weiter, wenn du bereit bist.",
        "The task paused because the window size, the zoom or the orientation changed during a word. This trial is not counted. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich während eines Wortes Fenstergröße, Zoom oder Ausrichtung geändert haben. Dieser Durchgang wird nicht gewertet. Mach weiter, wenn du bereit bist.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich Fenstergröße, Zoom oder Ausrichtung geändert haben. Mach weiter, wenn du bereit bist.",
        "The task paused because the page was in the background or not in focus during a word. This practice trial counts as not correct. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite während eines Wortes im Hintergrund oder nicht im Fokus war. Dieser Übungsdurchgang zählt als nicht richtig. Mach weiter, wenn du bereit bist.",
        "The task paused because the page was in the background or not in focus during a word. This trial is not counted. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite während eines Wortes im Hintergrund oder nicht im Fokus war. Dieser Durchgang wird nicht gewertet. Mach weiter, wenn du bereit bist.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund oder nicht im Fokus war. Mach weiter, wenn du bereit bist.",
        // the specification's closing line before the reveal
        "You are done. Please wait for the joint evaluation.": "Du bist fertig. Warte bitte auf die gemeinsame Auswertung.",
        "Done. Thank you.": "Geschafft. Danke!"
    }),
    summary: section({
        "Approach–avoidance: word zoom adaptation": "Approach–Avoidance: Wort-Zoom-Adaptation",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Dieser Durchgang wiederholt einen früheren Start auf diesem Gerät. Er wird getrennt gezählt und geht nicht in die Klassenergebnisse ein.",
        "In both practice attempts before section 1, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "In beiden Übungsversuchen vor Abschnitt 1 waren weniger als 6 von 8 Antworten richtig und rechtzeitig; der Hauptvergleich fand deshalb nicht statt.",
        "In both practice attempts before section 2, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "In beiden Übungsversuchen vor Abschnitt 2 waren weniger als 6 von 8 Antworten richtig und rechtzeitig; der Hauptvergleich fand deshalb nicht statt.",
        "Your participation is counted.": "Deine Teilnahme wird gezählt.",
        // the specification's personal text
        "Your observed mapping difference is ": "Dein beobachteter Zuordnungsunterschied beträgt ",
        "This value describes the run with these words, rules and your input device. It is not a diagnosis of your approach or avoidance tendency.": "Dieser Wert beschreibt den Ablauf mit diesen Wörtern, Regeln und deinem Eingabegerät. Er ist keine Diagnose deiner Annäherungs- oder Vermeidungstendenz.",
        "Not all 128 main trials were completed, so no comparison value is calculated for your run.": "Nicht alle 128 Haupttrials wurden abgeschlossen; für deinen Durchgang wird deshalb kein Vergleichswert berechnet.",
        "In at least one of the four conditions there are fewer than 16 usable answers, so no comparison value is calculated for your run.": "In mindestens einer der vier Bedingungen gibt es weniger als 16 auswertbare Antworten; für deinen Durchgang wird deshalb kein Vergleichswert berechnet.",
        // the tiles: "passend" / "unpassend" appear only here, after the reveal
        "Difference I − C": "Unterschied I − C",
        "non-matching minus matching rule": "unpassende minus passende Regel",
        "Matching rule (C)": "Passende Regel (C)",
        "positive closer, negative away": "positive heranholen, negative wegbewegen",
        "Non-matching rule (I)": "Unpassende Regel (I)",
        "positive away, negative closer": "positive wegbewegen, negative heranholen",
        "Main trials": "Haupttrials",
        "of 128": "von 128",
        // the table of the four conditions
        "Your four conditions: median of the usable times, correct first answers and the trials per reason": "Deine vier Bedingungen: Median der auswertbaren Zeiten, richtige erste Antworten und die Trials je Grund",
        "Condition": "Bedingung",
        "Median": "Median",
        "Correct": "Richtig",
        "Usable": "Auswertbar",
        "Other movement": "Andere Bewegung",
        "Over 2000 ms": "Über 2000 ms",
        "Under 200 ms": "Unter 200 ms",
        "Technical": "Technisch",
        "Positive · bring closer": "Positiv · heranholen",
        "Positive · move away": "Positiv · wegbewegen",
        "Negative · bring closer": "Negativ · heranholen",
        "Negative · move away": "Negativ · wegbewegen",
        "Usable: correct first answers from 200 to 2000 ms in technically valid trials; at least 16 per condition are needed.": "Auswertbar: richtige erste Antworten von 200 bis 2000 ms in technisch gültigen Trials; je Bedingung werden mindestens 16 gebraucht.",
        "Correct: correct first answers of the technically valid trials, whatever their time.": "Richtig: richtige erste Antworten der technisch gültigen Trials, unabhängig von ihrer Zeit.",
        "Presses during the cross (ignored):": "Drücke während des Kreuzes (nicht gewertet):",
        "Input:": "Eingabe:",
        "keys": "Tasten",
        "touch": "Tippen",
        "mouse": "Maus",
        "pen": "Stift",
        "mixed": "gemischt",
        "none": "keine"
    })
} satisfies TaskRuntimeCopyEntry
