import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, subtitle, instruction,
// start note, buttons, pause, "Keine Antwort erfasst.", "Richtig",
// "Richtig wäre:") in its du-form; the room sentence comes from the
// page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Spot the Stripes": "Streifen erkennen",
        "Decide which way the stripes were tilted.": "Entscheide, in welche Richtung die Streifen geneigt waren.",
        "Look at the dot in the middle. Then a striped pattern appears very briefly. Choose tilted left or tilted right. If you are unsure, choose a direction anyway. Answer as soon as the two answer buttons appear.": "Schaue auf den Punkt in der Mitte. Danach erscheint ganz kurz ein Streifenmuster. Wähle links geneigt oder rechts geneigt. Wenn du unsicher bist, entscheide dich trotzdem für eine Richtung. Antworte, sobald die beiden Antwortflächen erscheinen.",
        "Use F for tilted left and J for tilted right, or tap or click the two buttons under the grey field.": "Benutze F für links geneigt und J für rechts geneigt oder tippe oder klicke auf die beiden Antwortflächen unter dem grauen Feld.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Zuerst übst du 8 Durchgänge mit Rückmeldung. Die Erklärung und die Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        "8 practice trials, then 60 trials in 2 blocks": "8 Übungsdurchgänge, dann 60 Durchgänge in 2 Blöcken"
    }),
    runner: section({
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Lege dein Gerät stabil ab. Lass Helligkeit und Bildschirmdarstellung während der Aufgabe unverändert.",
        "Start 8 practice trials": "8 Übungsdurchgänge starten",
        "Skip task": "Aufgabe überspringen",
        "Get ready …": "Gleich geht es los …",
        "Practice trial ": "Übungsdurchgang ",
        " of 8": " von 8",
        "Trial ": "Durchgang ",
        " of 60": " von 60",
        // the answer buttons, the feedback and the example on the instructions page
        "Tilted left": "Links geneigt",
        "Tilted right": "Rechts geneigt",
        "Correct": "Richtig",
        "Correct answer:": "Richtig wäre:",
        "No answer recorded.": "Keine Antwort erfasst.",
        "The practice is over. Next come 60 trials without feedback, with a short break after 30.": "Die Übung ist vorbei. Es folgen 60 Durchgänge mit einer kurzen Pause nach 30, jetzt ohne Rückmeldung.",
        "Start 60 trials": "60 Durchgänge starten",
        "Short break. Continue when you are ready.": "Kurze Pause. Weiter, sobald du bereit bist.",
        "Continue": "Weiter",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich während eines Durchgangs Fenstergröße, Zoom oder Ausrichtung geändert haben. Dieser Durchgang wird nicht gewertet. Halte das Gerät ruhig. Weiter, sobald du bereit bist.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund war. Dieser Durchgang wird nicht gewertet. Weiter, sobald du bereit bist.",
        // the pauses that void no trial (a fixation starts again, a recorded answer stays)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich Fenstergröße, Zoom oder Ausrichtung geändert haben. Halte das Gerät ruhig. Weiter, sobald du bereit bist.",
        "The task paused because the page was in the background. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund war. Weiter, sobald du bereit bist.",
        // the pause screen while the zoom or the pinch zoom differs from the block's start
        "To continue, set the zoom back to how it was when this block began.": "Um weiterzumachen, stelle den Zoom wieder so ein wie zu Beginn dieses Blocks.",
        "Done. Thank you.": "Fertig. Danke."
    }),
    summary: section({
        "Gabor patches: contrast and detectability": "Gabor-Muster: Kontrast und Erkennbarkeit",
        "You skipped the task.": "Du hast die Aufgabe übersprungen.",
        "Your participation is counted.": "Deine Teilnahme wird gezählt.",
        "Your share of correct answers at each of the six contrast levels. With ten answers per level the values vary a lot; this is not an eyesight test.": "Dein Anteil richtiger Antworten auf jeder der sechs Kontraststufen. Bei zehn Antworten je Stufe schwanken die Werte stark; das ist kein Sehtest.",
        "For the class curve, at least 8 valid answers are needed at every contrast level.": "Für die Klassenkurve werden auf jeder Kontraststufe mindestens 8 gültige Antworten benötigt.",
        "The task was ended early.": "Die Aufgabe wurde vorzeitig beendet.",
        "Correct answers, mean of the six levels": "Richtige Antworten, Mittel der sechs Stufen",
        "chance level: 50 %": "Zufallsniveau: 50 %",
        "Valid answers": "Gültige Antworten",
        "of 60": "von 60",
        "No answer in time": "Keine Antwort in der Zeit",
        "Technical failures": "Technische Ausfälle",
        "Your answers per nominal image contrast": "Deine Antworten je nominellem Bildkontrast",
        "Contrast": "Kontrast",
        "Correct": "Richtig",
        "The percentages describe the image file (nominal image contrast), not what reached your eyes: screen, brightness, viewing distance and the display time change what is visible.": "Die Prozentwerte beschreiben die Bilddatei (nomineller Bildkontrast), nicht das, was bei deinen Augen ankam: Bildschirm, Helligkeit, Betrachtungsabstand und Darbietungsdauer verändern, was sichtbar ist."
    })
} satisfies TaskRuntimeCopyEntry
