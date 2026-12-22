import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, start
// button, "Betrachtungsphase", question, anchors, buttons, progress line,
// personal failure note) in its lower-case du-form; the room sentence
// comes from the page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Looking at shapes": "Formen ansehen",
        "First you will see a short sequence of abstract shapes. Look at the shapes attentively; you do not need to click anything or memorise anything. Afterwards you will rate some shapes based on your personal impression. There are no right or wrong ratings. The explanation and the class results appear after the shared reveal.": "Zuerst siehst du eine kurze Folge abstrakter Formen. Betrachte die Formen aufmerksam; du musst dabei nichts anklicken und nichts auswendig lernen. Danach bewertest du einige Formen nach deinem persönlichen Eindruck. Es gibt keine richtigen oder falschen Bewertungen. Die Erklärung und die Kursergebnisse erscheinen nach gemeinsamer Freigabe.",
        "About one minute of looking, then 12 ratings": "Etwa eine Minute ansehen, danach 12 Bewertungen"
    }),
    runner: section({
        "Abstract shape": "Abstrakte Form",
        "The viewing phase takes about one minute. Keep this page in front during it; you do not need to click anything.": "Die Betrachtungsphase dauert etwa eine Minute. Lass diese Seite währenddessen im Vordergrund; du musst nichts anklicken.",
        "Start looking at the shapes": "Formen ansehen starten",
        "Viewing phase": "Betrachtungsphase",
        "The viewing phase was interrupted because a shape was not shown for the planned time.": "Die Betrachtungsphase wurde unterbrochen, weil eine Form nicht für die geplante Zeit gezeigt wurde.",
        "The viewing phase was interrupted because the page was in the background or another window was in front.": "Die Betrachtungsphase wurde unterbrochen, weil die Seite im Hintergrund war oder ein anderes Fenster im Vordergrund stand.",
        "The viewing phase was interrupted because the window size, the zoom or the orientation changed.": "Die Betrachtungsphase wurde unterbrochen, weil sich Fenstergröße, Zoom oder Ausrichtung geändert haben.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase continues with the next shapes. Continue when you are ready.": "Du kannst die Aufgabe zu Ende führen, dieser Durchgang geht aber nicht in den Klassenvergleich ein. Die Betrachtungsphase geht mit den nächsten Formen weiter. Fahre fort, sobald du bereit bist.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase is over; the ratings follow. Continue when you are ready.": "Du kannst die Aufgabe zu Ende führen, dieser Durchgang geht aber nicht in den Klassenvergleich ein. Die Betrachtungsphase ist vorbei; jetzt folgen die Bewertungen. Fahre fort, sobald du bereit bist.",
        "Continue": "Fortsetzen",
        "The viewing phase is over.": "Die Betrachtungsphase ist beendet.",
        "Now you will rate shapes based on your personal impression: 1 means you do not like the shape at all, 4 means medium, 7 means you like it very much. There are no right or wrong ratings.": "Jetzt bewertest du Formen nach deinem persönlichen Eindruck: 1 bedeutet, die Form gefällt dir überhaupt nicht, 4 bedeutet mittel, 7 bedeutet, sie gefällt dir sehr gut. Es gibt keine richtigen oder falschen Bewertungen.",
        "An example, not part of the task: if you liked this triangle very much, you would choose 7; not at all, 1; somewhere in between, a value in the middle.": "Ein Beispiel, das nicht zur Aufgabe gehört: Gefiele dir dieses Dreieck sehr gut, würdest du 7 wählen; überhaupt nicht, 1; irgendwo dazwischen, einen Wert in der Mitte.",
        "You can change a value until you save it. Saved ratings cannot be changed.": "Du kannst einen Wert ändern, bis du ihn speicherst. Gespeicherte Bewertungen lassen sich nicht mehr ändern.",
        "Start rating": "Bewertung starten",
        "Rating ": "Bewertung ",
        " of 12": " von 12",
        "How much do you like this shape?": "Wie gut gefällt dir diese Form?",
        "I do not like it at all": "gefällt mir überhaupt nicht",
        "medium": "mittel",
        "I like it very much": "gefällt mir sehr gut",
        "Save rating": "Bewertung speichern",
        "Skip this shape": "Diese Form auslassen",
        "Done. Thank you.": "Fertig. Danke."
    }),
    summary: section({
        "Mere exposure: repetition and liking": "Mere-Exposure-Effekt: Wiederholung und Gefallen",
        "Your ratings": "Deine Bewertungen",
        "This device had already started this task in this session. Such a run is counted apart and is not part of the class results.": "Dieses Gerät hatte diese Aufgabe in dieser Sitzung schon begonnen. Ein solcher Durchgang wird getrennt gezählt und geht nicht in die Klassenergebnisse ein.",
        "Your run contains missing ratings or an interrupted viewing phase. Your individual ratings remain visible; no reliable comparison of the repetition levels is calculated from them.": "Dein Durchgang enthält fehlende Bewertungen oder eine unterbrochene Betrachtungsphase. Deine Einzelbewertungen bleiben sichtbar; ein gesicherter Vergleich der Wiederholungsstufen wird daraus nicht berechnet.",
        "Difference: 8 − 0 previous presentations": "Unterschied: 8 − 0 vorherige Darbietungen",
        "scale points": "Skalenpunkte",
        "mean liking, scale 1 to 7": "mittleres Gefallen, Skala 1 bis 7",
        "Shown 0 times before": "Vorher 0-mal gezeigt",
        "Shown 2 times before": "Vorher 2-mal gezeigt",
        "Shown 8 times before": "Vorher 8-mal gezeigt",
        "mean of 4 ratings": "Mittel aus 4 Bewertungen",
        "Ratings given: ": "Abgegebene Bewertungen: ",
        " of 12": " von 12",
        " · skipped: ": " · ausgelassen: ",
        "A positive difference means that you liked the shapes you had seen eight times before more than the shapes that were new when you rated them. With four shapes per level a single run varies a lot; the class comparison says more. This short task allows no conclusion about how easily an individual person is influenced.": "Ein positiver Unterschied bedeutet, dass dir die Formen, die du vorher achtmal gesehen hattest, besser gefielen als die Formen, die bei der Bewertung neu waren. Mit vier Formen je Stufe schwankt ein einzelner Durchgang stark; der Klassenvergleich sagt mehr. Diese kurze Aufgabe erlaubt keine Aussage darüber, wie leicht eine einzelne Person beeinflussbar ist.",
        "Show the twelve shapes with your ratings": "Die zwölf Formen mit deinen Bewertungen zeigen",
        "The numbers of presentations are the planned ones; your viewing phase was interrupted.": "Die Darbietungszahlen sind die geplanten; deine Betrachtungsphase wurde unterbrochen.",
        "Not shown before (new when rated)": "Vorher nicht gezeigt (bei der Bewertung neu)",
        "your rating: ": "deine Bewertung: ",
        "skipped": "ausgelassen",
        "not reached": "nicht erreicht",
        "Group ": "Gruppe ",
        "How often each group was shown before the rating, by material rotation (every person had one rotation)": "Wie oft jede Gruppe vor der Bewertung gezeigt wurde, je Materialrotation (jede Person hatte eine Rotation)",
        "Rotation": "Rotation"
    })
} satisfies TaskRuntimeCopyEntry
