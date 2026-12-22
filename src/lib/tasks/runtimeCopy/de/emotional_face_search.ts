import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the block intro "Suche in
// diesem Block dieses Gesicht.", the instruction, "Keine Antwort
// erfasst", the rating question with its anchors, "Überspringen", the
// accuracy empty text) in its du-form; the screens follow the visual
// masking task (pause texts), the rest drafted for review.
export default {
    instructions: section({
        "Is the Face There?": "Ist das Gesicht dabei?",
        "You search for a given face among other faces and decide whether it is there.": "Du suchst ein vorgegebenes Gesicht unter anderen Gesichtern und entscheidest, ob es dabei ist.",
        "Before each block you see the face you are looking for. Then several faces appear on a light field. Decide as quickly and accurately as possible whether the face is among them: “Present” or “Absent”. Answer with the two answer fields below the field or with the keys F and J; tapping or clicking a face does nothing. Which side means “Present” is shown before the practice.": "Vor jedem Block siehst du das Gesicht, das du suchst. Danach erscheinen mehrere Gesichter auf einem hellen Feld. Entscheide so schnell und richtig wie möglich, ob das Gesicht darunter ist: „Vorhanden“ oder „Nicht vorhanden“. Antworte mit den beiden Antwortflächen unter dem Feld oder mit den Tasten F und J; ein Tippen oder Klicken auf ein Gesicht bewirkt nichts. Welche Seite „Vorhanden“ bedeutet, siehst du vor der Übung.",
        "First you practise 8 times with the solution shown. Then 4 blocks of 16 trials follow, with a break between the blocks. At the end you can give your impression of two faces. In a classroom session, the explanation and results appear after the instructor releases them.": "Zuerst übst du 8 Durchgänge mit Lösung. Danach folgen 4 Blöcke mit je 16 Durchgängen und einer Pause zwischen den Blöcken. Am Ende kannst du deinen Eindruck von zwei Gesichtern angeben. Die Erklärung und die Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "Für diese Aufgabe musst du die Gesichtssymbole sehen und unterscheiden können. Du kannst die Aufgabe überspringen.",
        "8 practice trials, then 64 trials in 4 blocks": "8 Übungsdurchgänge, dann 64 Durchgänge in 4 Blöcken"
    }),
    runner: section({
        // the example on the instructions page
        "An example field with four faces": "Ein Beispielfeld mit vier Gesichtern",
        // the answer fields and the mapping (the specification's words)
        "Present": "Vorhanden",
        "Absent": "Nicht vorhanden",
        ": F (left field)": ": F (linke Fläche)",
        ": J (right field)": ": J (rechte Fläche)",
        ": left field": ": linke Fläche",
        ": right field": ": rechte Fläche",
        // the block intro and the instruction, verbatim
        "Search for this face in this block.": "Suche in diesem Block dieses Gesicht.",
        "Decide as quickly and accurately as possible whether this face appears among the other faces. Choose “Present” or “Absent”. It can appear at most once.": "Entscheide so schnell und richtig wie möglich, ob dieses Gesicht unter den anderen Gesichtern vorkommt. Wähle ‚Vorhanden‘ oder ‚Nicht vorhanden‘. Es kann höchstens einmal vorkommen.",
        // the start screen
        "Place your device on a steady surface and keep this page in front during the task.": "Lege dein Gerät stabil ab und lass diese Seite während der Aufgabe im Vordergrund.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "Für diese Aufgabe musst du die Gesichtssymbole sehen und unterscheiden können. Du kannst die Aufgabe überspringen.",
        "Start the practice": "Übung starten",
        "Skip task": "Aufgabe überspringen",
        // the intros of the practice halves and the blocks
        "Practice: 4 trials with this face, then 4 with another one. You see the solution after each trial.": "Übung: 4 Durchgänge mit diesem Gesicht, dann 4 mit einem anderen. Nach jedem Durchgang siehst du die Lösung.",
        "Practice: now 4 trials with another face.": "Übung: jetzt 4 Durchgänge mit einem anderen Gesicht.",
        "Continue the practice": "Übung fortsetzen",
        "The practice is over. Now the main part follows. There is no feedback any more.": "Die Übung ist vorbei. Jetzt folgt der Hauptteil. Es gibt keine Rückmeldung mehr.",
        "Block ": "Block ",
        " of 4 done. Take a break for as long as you like.": " von 4 geschafft. Pause, solange du möchtest.",
        "Start block ": "Block ",
        " of 4": " von 4 starten",
        "Get ready …": "Gleich geht es los …",
        // the practice solution and the timeout note
        "Correct": "Richtig",
        "Not correct": "Nicht richtig",
        "No answer recorded": "Keine Antwort erfasst",
        "The face was there.": "Das Gesicht war dabei.",
        "The face was not there.": "Das Gesicht war nicht dabei.",
        // the pause texts (the platform's, and one for a field out of view)
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich während eines Durchgangs Fenstergröße, Zoom oder Ausrichtung geändert haben. Dieser Durchgang wird nicht gewertet. Halte das Gerät ruhig. Weiter, sobald du bereit bist.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Die Aufgabe wurde angehalten, weil sich Fenstergröße, Zoom oder Ausrichtung geändert haben. Halte das Gerät ruhig. Weiter, sobald du bereit bist.",
        "The task paused because the search field and the two answer fields were not completely visible. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil das Suchfeld und die beiden Antwortflächen nicht vollständig zu sehen waren. Weiter, sobald du bereit bist.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund war. Dieser Durchgang wird nicht gewertet. Weiter, sobald du bereit bist.",
        "The task paused because the page was in the background. Continue when you are ready.": "Die Aufgabe wurde angehalten, weil die Seite im Hintergrund war. Weiter, sobald du bereit bist.",
        "Continue": "Weiter",
        // the optional ratings (the specification's question, anchors and skip)
        "Finally, two optional questions about the two faces you searched for.": "Zum Schluss zwei freiwillige Fragen zu den beiden Gesichtern, die du gesucht hast.",
        "Question ": "Frage ",
        " of 2": " von 2",
        "How does this face seem to you?": "Wie wirkt dieses Gesicht auf dich?",
        "very unfriendly": "sehr unfreundlich",
        "very friendly": "sehr freundlich",
        "Save": "Speichern",
        "Skip": "Überspringen",
        "Done. Thank you.": "Fertig. Danke."
    }),
    summary: section({
        "Emotional visual search: schematic faces": "Emotionale Suche: schematische Gesichter",
        "You skipped the task.": "Du hast die Aufgabe übersprungen.",
        "Your participation is counted.": "Deine Teilnahme wird gezählt.",
        "Your search difference friendly − angry: at 4 faces": "Dein Suchunterschied freundlich − ärgerlich: bei 4 Gesichtern",
        ", at 8 faces": ", bei 8 Gesichtern",
        ". Positive values mean that you found the angry-looking face faster in this run. The values describe this run only.": ". Positive Werte bedeuten, dass du das ärgerlich wirkende Gesicht in dieser Runde schneller gefunden hast. Die Werte beschreiben nur diesen Durchgang.",
        // the specification's RT empty text
        "No complete search comparison yet. For each target type and set size, at least 5 correct, valid answers with the target present are needed.": "Noch kein vollständiger Suchvergleich. Pro Zielart und Setgröße werden mindestens 5 richtige, gültige Antworten mit vorhandenem Ziel benötigt.",
        "The task was ended early.": "Die Aufgabe wurde vorzeitig beendet.",
        "Your median response times with the face present (correct, valid answers only):": "Deine Median-Antwortzeiten mit vorhandenem Gesicht (nur richtige, gültige Antworten):",
        "Searched face": "Gesuchtes Gesicht",
        "4 faces": "4 Gesichter",
        "8 faces": "8 Gesichter",
        "friendly-looking": "freundlich wirkend",
        "angry-looking": "ärgerlich wirkend",
        "Your correct answers per cell, with the face present and without it (a missing answer within 3 seconds counts as not correct; premature answers and technically invalid trials are not counted):": "Deine richtigen Antworten je Zelle, mit und ohne vorhandenes Gesicht (keine Antwort innerhalb von 3 Sekunden zählt als nicht richtig; vorzeitige Antworten und technisch gestörte Durchgänge zählen nicht):",
        "Trials": "Durchgänge",
        "Present · 4 faces": "Vorhanden · 4 Gesichter",
        "Present · 8 faces": "Vorhanden · 8 Gesichter",
        "Absent · 4 faces": "Nicht vorhanden · 4 Gesichter",
        "Absent · 8 faces": "Nicht vorhanden · 8 Gesichter",
        // the specification's accuracy empty text
        "There are still too few valid trials for this cell.": "Für diese Zelle liegen noch zu wenige gültige Durchgänge vor.",
        "This device had already started the task in this session; this run is kept apart.": "Dieses Gerät hatte die Aufgabe in dieser Sitzung schon begonnen; dieser Durchgang wird getrennt geführt.",
        "Of the ": "Von den ",
        " main trials: ": " Hauptdurchgängen: ",
        " without an answer within 3\u00a0s, ": " ohne Antwort innerhalb von 3\u00a0s, ",
        " technically invalid, ": " technisch gestört, ",
        " premature (under 150\u00a0ms).": " vorzeitig (unter 150\u00a0ms).",
        // the projector's panel "The three faces" (rendered with this section)
        "“friendly-looking”": "„freundlich wirkend“",
        "“angry-looking”": "„ärgerlich wirkend“",
        "neutral (the other faces)": "neutral (die anderen Gesichter)",
        "Corners of the mouth up": "Mundwinkel nach oben",
        "Corners of the mouth down": "Mundwinkel nach unten",
        "Mouth straight": "Mund gerade",
        "Brows higher at the inside": "Brauen innen höher",
        "Brows lower at the inside": "Brauen innen tiefer",
        "Brows horizontal": "Brauen waagerecht",
        "Working labels of our own drawings: outline, eyes, nose and line width are the same; the two searched faces differ from the others in the curvature of the mouth and the direction of the brows. The drawings are not normed. In the search each face was 40 CSS pixels wide.": "Arbeitsbezeichnungen unserer eigenen Zeichnungen: Umriss, Augen, Nase und Strichbreite sind gleich; die beiden gesuchten Gesichter unterscheiden sich von den anderen durch die Krümmung des Mundes und die Richtung der Brauen. Die Zeichnungen sind nicht normiert. In der Suche war jedes Gesicht 40 CSS-Bildpunkte breit."
    })
} satisfies TaskRuntimeCopyEntry
