import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German instruction and content note in its
// du-form; the prompts, the feedback, the timeout note, the pause and
// display texts drafted (the masking task's wording where it fits). The
// stream words and the options are the material itself: a German
// device shows the German list, which no entry here may equal
// (tests/emotionalAttentionalBlink.test.ts)
export default {
    instructions: section({
        "Two Highlighted Words": "Zwei hervorgehobene Wörter",
        // the specification's instruction, verbatim
        "Remember the two bright words in their order. Afterwards choose first the first and then the second bright word. If you did not recognise any word, choose “Don’t know”. Pay attention to both words.": "Merke dir die beiden hellen Wörter in ihrer Reihenfolge. Wähle danach zuerst das erste und dann das zweite helle Wort. Wenn du keines erkannt hast, wähle ‚Weiß ich nicht‘. Achte auf beide Wörter.",
        "Words appear one after another very quickly in the middle of a grey field. Most are black; two are bright (white). After each sequence four words appear for each question: press the digit 1–4 or tap the word; 5 or the button below them means “Don’t know”. You have up to 3 seconds per question, and the first choice counts.": "Wörter erscheinen sehr schnell nacheinander in der Mitte eines grauen Feldes. Die meisten sind schwarz, zwei sind hell (weiß). Nach jeder Folge erscheinen zu jeder Frage vier Wörter: Drücke die Ziffer 1–4 oder tippe auf das Wort; 5 oder die Schaltfläche darunter bedeutet „Weiß ich nicht“. Du hast je Frage höchstens 3 Sekunden, und die erste Wahl zählt.",
        "First you practise 8 times; afterwards you briefly see the two bright words and your choices. In a classroom session, the explanation and results appear after the instructor releases them.": "Zuerst übst du 8-mal; danach siehst du jeweils kurz die beiden hellen Wörter und deine Auswahl. Die Erklärung und die Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        "8 practice trials, then 48 trials in 2 blocks": "8 Übungsdurchgänge, dann 48 Durchgänge in 2 Blöcken"
    }),
    runner: section({
        // the example on the instructions page
        "Most words: black": "Die meisten Wörter: schwarz",
        "The two words to remember: bright": "Die beiden Wörter zum Merken: hell",
        // the start screen (the content note: the specification's sentence) and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Lege dein Gerät stabil ab. Lass Helligkeit und Bildschirmdarstellung während der Aufgabe unverändert.",
        "The task contains words about fear, conflicts and pain. You can skip it.": "Die Aufgabe enthält Wörter zu Angst, Konflikten und Schmerz. Du kannst sie überspringen.",
        "Start 8 practice trials": "8 Übungsdurchgänge starten",
        "Skip task": "Aufgabe überspringen",
        "Get ready …": "Gleich geht es los …",
        "Practice trial ": "Übungsdurchgang ",
        " of 8": " von 8",
        "Trial ": "Durchgang ",
        " of 48": " von 48",
        // the two questions (drafted prompts; "Weiß ich nicht" is the specification's)
        "Which was the first bright word?": "Welches war das erste helle Wort?",
        "Which was the second bright word?": "Welches war das zweite helle Wort?",
        "Don’t know": "Weiß ich nicht",
        // the practice feedback and the timeout note (drafted)
        "First bright word": "Erstes helles Wort",
        "Second bright word": "Zweites helles Wort",
        "Your choice: ": "Deine Wahl: ",
        "no answer": "keine Antwort",
        "First bright word: ": "Erstes helles Wort: ",
        "Second bright word: ": "Zweites helles Wort: ",
        ". Your choice: ": ". Deine Wahl: ",
        "No answer recorded": "Keine Antwort erfasst",
        // the screens
        "The practice is over. 48 trials follow, with a short break after 24, now without the solution.": "Die Übung ist vorbei. Es folgen 48 Durchgänge mit einer kurzen Pause nach 24, jetzt ohne Auflösung.",
        "Start 48 trials": "48 Durchgänge starten",
        "Short break. Continue when you are ready.": "Kurze Pause. Weiter, sobald du bereit bist.",
        "Continue": "Weiter",
        // the display check below 50 frames per second
        "The fast word sequence could not be shown reliably just now. Close other active windows or try the task on another device.": "Die schnelle Wortfolge konnte gerade nicht zuverlässig dargestellt werden. Schließe andere aktive Fenster oder versuche die Aufgabe auf einem anderen Gerät.",
        "Turn off power-saving mode.": "Schalte den Energiesparmodus aus.",
        "Try again": "Erneut versuchen",
        "Skip today": "Heute überspringen",
        // the irregular-display notice before block 2 (drafted, no refusal)
        "The fast word sequence ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "Die schnelle Wortfolge lief gerade unregelmäßig. Schließe andere Fenster, schalte den Energiesparmodus aus und lass diese Seite im Vordergrund.",
        "Continue when you are ready.": "Weiter, sobald du bereit bist.",
        // the pause texts (the platform's, with the task's word sequence and the practice repetition)
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This trial is not counted. Keep the device still and continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich während der Wortfolge Fenstergröße, Zoom oder Ausrichtung geändert haben. Dieser Durchgang wird nicht gewertet. Halte das Gerät ruhig. Weiter, sobald du bereit bist.",
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This practice trial will be shown again. Keep the device still and continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich während der Wortfolge Fenstergröße, Zoom oder Ausrichtung geändert haben. Dieser Übungsdurchgang wird noch einmal gezeigt. Halte das Gerät ruhig. Weiter, sobald du bereit bist.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich Fenstergröße, Zoom oder Ausrichtung geändert haben. Halte das Gerät ruhig. Weiter, sobald du bereit bist.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund war. Dieser Durchgang wird nicht gewertet. Weiter, sobald du bereit bist.",
        "The task paused because the page was in the background. This practice trial will be shown again. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund war. Dieser Übungsdurchgang wird noch einmal gezeigt. Weiter, sobald du bereit bist.",
        "The task paused because the page was in the background. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund war. Weiter, sobald du bereit bist.",
        // the field not fully on screen before a stream (stageReveal; drafted)
        "The task paused because the grey field was not fully visible. Close anything that covers it and continue when you are ready.": "Die Aufgabe wurde angehalten, weil das graue Feld nicht vollständig zu sehen war. Schließe, was es verdeckt. Weiter, sobald du bereit bist.",
        // a part starts at the normal page size only (drafted)
        "First zoom out to the normal page size, so that the whole grey field fits on the screen.": "Zoome zuerst heraus bis zur normalen Seitengröße, damit das ganze graue Feld auf den Bildschirm passt.",
        "To continue, set the zoom back to how it was when this block began.": "Um weiterzumachen, stelle den Zoom wieder so ein wie zu Beginn dieses Blocks.",
        "Done. Thank you.": "Fertig. Danke."
    }),
    summary: section({
        "Emotional attentional blink: second word target": "Emotionaler Attentional Blink: zweites Wortziel",
        "You skipped the task.": "Du hast die Aufgabe übersprungen.",
        "Your participation is counted.": "Deine Teilnahme wird gezählt.",
        "Second word recognised after a correctly recognised first word, negative minus neutral: at Lag 3": "Zweites Wort erkannt nach richtig erkanntem erstem Wort, negativ-emotional minus neutral: bei Lag 3",
        "points, at Lag 8": "Punkte, bei Lag 8",
        "points. The values describe this run only.": "Punkte. Die Werte beschreiben nur diesen Durchgang.",
        "The display showed fewer than 50 frames per second, so the fast word sequence could not be shown reliably and the task ended early.": "Die Anzeige lieferte weniger als 50 Bildwechsel pro Sekunde; die schnelle Wortfolge ließ sich deshalb nicht zuverlässig darstellen, und die Aufgabe endete vorzeitig.",
        "No complete comparison yet. At least 8 trials with a correctly recognised first word are needed in each of the four conditions.": "Noch kein vollständiger Vergleich. Nötig sind in jeder der vier Bedingungen mindestens 8 Durchgänge mit richtig erkanntem erstem Wort.",
        "The task was ended early.": "Die Aufgabe wurde vorzeitig beendet.",
        "Lag 3: negative − neutral": "Lag 3: negativ-emotional − neutral",
        "Lag 8: negative − neutral": "Lag 8: negativ-emotional − neutral",
        "Difference of the two": "Unterschied der beiden",
        "points": "Punkte",
        "second word given a correct first word": "zweites Wort bei richtigem erstem Wort",
        "Lag 3 minus Lag 8": "Lag 3 minus Lag 8",
        "Technical failures": "Technische Ausfälle",
        "of": "von",
        "Your answers per condition: the second word correct among the trials with a correct first word (with the number of these trials), the first word correct, and the second word correct over all valid trials.": "Deine Antworten je Bedingung: das zweite Wort richtig unter den Durchgängen mit richtigem erstem Wort (mit der Zahl dieser Durchgänge), das erste Wort richtig und das zweite Wort richtig über alle gültigen Durchgänge.",
        "Condition": "Bedingung",
        "2nd | 1st correct": "2. | 1. richtig",
        "1st word": "1. Wort",
        "2nd word": "2. Wort",
        "Negative, Lag 3": "Negativ, Lag 3",
        "Negative, Lag 8": "Negativ, Lag 8",
        "Neutral, Lag 3": "Neutral, Lag 3",
        "Neutral, Lag 8": "Neutral, Lag 8",
        "“Don’t know”: first word": "„Weiß ich nicht“: erstes Wort",
        ", second word": ", zweites Wort",
        ". No answer within 3\u00a0s: first word": ". Keine Antwort innerhalb von 3\u00a0s: erstes Wort",
        "With four options, guessing alone gives about 25\u00a0% correct answers; this reference is not an estimate of your own guessing. A trial with a wrong first word is left out of the column “2nd | 1st correct” only; technically invalid trials are not counted.": "Bei vier Antwortmöglichkeiten ergibt bloßes Raten etwa 25\u00a0% richtige Antworten; diese Referenz ist keine Schätzung deines eigenen Ratens. Ein Durchgang mit falschem erstem Wort fehlt nur in der Spalte „2. | 1. richtig“; technisch gestörte Durchgänge zählen nicht."
    })
} satisfies TaskRuntimeCopyEntry
