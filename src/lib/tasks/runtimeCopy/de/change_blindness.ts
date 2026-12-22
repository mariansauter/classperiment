import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// content note, the screens, the message row, the grid, the pause texts,
// the end dialog, the result, the figure and the lecturer panel); the
// scenes are drawn in code without any text
export default {
    instructions: section({
        "What Changes?": "Was verändert sich?",
        // the specification's introduction, verbatim
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "Du siehst gleich Bilder von Alltagsszenen. Jedes Bild wechselt immer wieder mit einer zweiten Fassung ab, in der genau eine Sache anders ist: Ein Gegenstand ist mal da und mal nicht. Manchmal erscheint zwischen den beiden Fassungen kurz eine graue Fläche, sodass das Bild flackert.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "Suche die Veränderung. Sobald du sie sicher gesehen hast, drücke „Gefunden“ (Knopf unter dem Bild oder Leertaste). Wähle dann das Feld, in dem sich etwas verändert hat, und bestätige. Du hast pro Bild einen Versuch. Rate bitte nicht: Wenn du nichts findest, geht es nach 30 Sekunden von selbst weiter.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "Zuerst übst du mit 2 Bildern. Danach folgen 12 Bilder. Alles zusammen dauert etwa 3 bis 5 Minuten.",
        // the preview: the first practice picture with the button as a pattern
        "Found it": "Gefunden",
        "Space": "Leertaste",
        "Each picture alternates with a changed version.": "Jedes Bild wechselt mit einer veränderten Fassung ab."
    }),
    runner: section({
        // the start screen: the introduction, the content note, the motion line, the buttons
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "Du siehst gleich Bilder von Alltagsszenen. Jedes Bild wechselt immer wieder mit einer zweiten Fassung ab, in der genau eine Sache anders ist: Ein Gegenstand ist mal da und mal nicht. Manchmal erscheint zwischen den beiden Fassungen kurz eine graue Fläche, sodass das Bild flackert.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "Suche die Veränderung. Sobald du sie sicher gesehen hast, drücke „Gefunden“ (Knopf unter dem Bild oder Leertaste). Wähle dann das Feld, in dem sich etwas verändert hat, und bestätige. Du hast pro Bild einen Versuch. Rate bitte nicht: Wenn du nichts findest, geht es nach 30 Sekunden von selbst weiter.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "Zuerst übst du mit 2 Bildern. Danach folgen 12 Bilder. Alles zusammen dauert etwa 3 bis 5 Minuten.",
        "In this task, pictures alternate with a grey field about two and a half times per second, so they flicker. If flickering pictures are unpleasant for you or you are sensitive to flickering light, skip the task. You can choose “End task” at any time; the flickering stops at once.": "Bei dieser Aufgabe wechseln Bilder etwa zweieinhalbmal pro Sekunde mit einer grauen Fläche ab, sodass sie flackern. Wenn dir flackernde Bilder unangenehm sind oder du empfindlich auf flackerndes Licht reagierst, überspringe die Aufgabe. Du kannst jederzeit „Aufgabe beenden“ wählen; das Flackern stoppt sofort.",
        "Your device is set to reduce motion. This task flickers; you can skip it.": "Dein Gerät ist auf „weniger Bewegung“ eingestellt. Diese Aufgabe flackert; du kannst sie überspringen.",
        "Start practice": "Übung starten",
        "Skip task": "Aufgabe überspringen",
        // the status row (the numbers in their own text nodes)
        "One moment …": "Einen Moment …",
        "Practice · picture ": "Übung · Bild ",
        " of 2": " von 2",
        "Picture ": "Bild ",
        " of 12": " von 12",
        // the message row (each at most 60 characters)
        "Press “Found it” as soon as you see the change.": "Drücke „Gefunden“, sobald du die Veränderung siehst.",
        "Where did something change? Choose the box.": "Wo hat sich etwas verändert? Wähle das Feld.",
        "Correct – this is where something changed.": "Richtig – hier hat sich etwas verändert.",
        "Not quite – the change was here.": "Nicht ganz – die Veränderung war hier.",
        "Time is up – the change was here.": "Die Zeit ist um – die Veränderung war hier.",
        // the picture, the grid and the action button
        "Picture": "Bild",
        "Box of the change": "Feld der Veränderung",
        "Found it": "Gefunden",
        "Space": "Leertaste",
        "Confirm choice": "Auswahl bestätigen",
        "Next picture": "Nächstes Bild",
        "Continue": "Weiter",
        // the practice end
        "Practice is over. Now come 12 pictures. In each one, look for the change, press “Found it” and then choose the box. You have one try per picture and at most 30 seconds. Please do not tell anyone what you found.": "Die Übung ist vorbei. Jetzt folgen 12 Bilder. Suche jeweils die Veränderung, drücke „Gefunden“ und wähle dann das Feld. Du hast pro Bild einen Versuch und höchstens 30 Sekunden. Bitte verrate niemandem, was du gefunden hast.",
        "Start the pictures": "Bilder starten",
        // the pause screen (the restart text is drafted for review)
        "The picture does not fit into the window right now. Enlarge the window or turn your device, then tap “Resume”.": "Das Bild passt gerade nicht ganz in das Fenster. Vergrößere das Fenster oder drehe dein Gerät und tippe dann auf „Fortsetzen“.",
        "The task is paused. The last picture does not count.": "Die Aufgabe ist pausiert. Das letzte Bild zählt nicht.",
        "The task is paused. The picture starts again when you continue.": "Die Aufgabe ist pausiert. Das Bild beginnt neu, wenn du fortsetzt.",
        "Resume": "Fortsetzen",
        "Done – thank you!": "Geschafft – danke!",
        // "End task" and its dialog, verbatim
        "End task": "Aufgabe beenden",
        "End the task? Your answers so far will then not count towards the class result.": "Aufgabe wirklich beenden? Deine bisherigen Antworten zählen dann nicht zum Klassenergebnis.",
        "Keep going": "Weitermachen",
        "End": "Beenden"
    }, {
        // the grid's accessible names "Row r, column c" piece by piece
        "Row ": "Zeile ",
        ", column ": ", Spalte "
    }),
    summary: section({
        "Change blindness: the flicker paradigm with and without a blank": "Veränderungsblindheit: Flicker-Paradigma mit und ohne Leerbild",
        "You skipped the task.": "Du hast die Aufgabe übersprungen.",
        "Your participation is counted.": "Deine Teilnahme ist gezählt.",
        "You ended the task early. This round gives no comparison.": "Du hast die Aufgabe vorzeitig beendet. Diese Runde ergibt keinen Vergleich.",
        "It does not count towards the class result.": "Sie zählt nicht zum Klassenergebnis.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "With the blank (median)": "Mit Leerbild (Median)",
        "Without the blank (median)": "Ohne Leerbild (Median)",
        "Your difference": "Dein Unterschied",
        "Found with / without the blank": "Gefunden mit / ohne Leerbild",
        "With the blank: central object / marginal detail": "Mit Leerbild: zentrales Objekt / Nebensache",
        "30\u00a0s (time limit)": "30\u00a0s (Zeitlimit)",
        " of 6": " von 6",
        "missing": "fehlt",
        "Blank = the brief grey field between the two versions.": "Leerbild = die kurze graue Fläche zwischen den beiden Fassungen.",
        // the personal figure
        "Your 12 searches": "Deine 12 Suchen",
        "with the blank": "mit Leerbild",
        "without the blank": "ohne Leerbild",
        "found": "gefunden",
        "wrong box (counts as 30\u00a0s)": "falsches Feld (zählt als 30\u00a0s)",
        "not found (30\u00a0s)": "nicht gefunden (30\u00a0s)",
        "median": "Median",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "With the blank, your median search time was ": "Mit Leerbild hast du im Median ",
        "\u00a0s; without it, ": "\u00a0s gebraucht, ohne Leerbild ",
        "\u00a0s, that is ": "\u00a0s – also ",
        "\u00a0s longer.": "\u00a0s länger.",
        "\u00a0s shorter.": "\u00a0s weniger.",
        "\u00a0s, the same.": "\u00a0s – also gleich lange.",
        "With the blank, you did not find most changes correctly within 30\u00a0s (median at the time limit); without it, ": "Mit Leerbild hast du die meisten Veränderungen nicht innerhalb von 30\u00a0s richtig gefunden (Median beim Zeitlimit), ohne Leerbild im Median ",
        "\u00a0s, that is at least ": "\u00a0s – also mindestens ",
        "Your comparison needs more valid pictures: at least 4 valid pictures with and without the blank, and at least 4 changes found correctly without the blank.": "Für deinen Vergleich fehlen gültige Bilder: Es braucht mit und ohne Leerbild je mindestens 4 gültige Bilder und ohne Leerbild mindestens 4 richtig gefundene Veränderungen.",
        "This device had seen these pictures in an earlier round. Your values are shown here; they do not count towards the class result.": "Diese Bilder kannte dieses Gerät schon aus einer früheren Runde. Deine Werte stehen hier; zum Klassenergebnis zählen sie nicht.",
        // the lecturer panel "Show the scenes" (localised with the summary section)
        "Central objects": "Zentrale Objekte",
        "Marginal details": "Nebensachen",
        "with the blank: ": "mit Leerbild: ",
        "without the blank: ": "ohne Leerbild: ",
        "\u00a0s · ": "\u00a0s · ",
        "\u00a0% found (n = ": "\u00a0% gefunden (n = ",
        "The scenes differ a lot; the comparison of central objects and marginal details rests on exactly these twelve drawings.": "Die Szenen unterscheiden sich stark; der Vergleich zentral gegen Nebensache beruht auf genau diesen zwölf Zeichnungen.",
        "Play with the blank": "Mit Leerbild abspielen",
        "Play without the blank": "Ohne Leerbild abspielen",
        "Stop": "Anhalten",
        "Show the change": "Veränderung zeigen",
        "Back to all scenes": "Zurück zur Übersicht",
        "Playback with the blank flickers about two and a half times per second. Announce it; anyone sensitive can look away.": "Die Wiedergabe mit Leerbild flackert etwa zweieinhalbmal pro Sekunde. Kündige sie an; wer empfindlich reagiert, schaut weg.",
        // the scenes' names (the material table)
        "Kitchen": "Küche",
        "Harbour": "Hafen",
        "Street": "Straße",
        "Market": "Markt",
        "Living room": "Wohnzimmer",
        "Farm": "Bauernhof",
        "Workshop": "Werkstatt",
        "Station": "Bahnhof",
        "Beach": "Strand",
        "Playground": "Spielplatz"
    })
} satisfies TaskRuntimeCopyEntry
