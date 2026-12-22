import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the runner, the result and the panel take their texts from the
    // material in the device's language (mouselabSearchMaterials.ts);
    // these are the instructions and the preview, verbatim from the
    // specification (lower-case du).
    // tests/mouselabSearch.test.ts checks that no German table changes a
    // text of the German material
    instructions: section({
        "Choosing a room": "Ein Zimmer aussuchen",
        "Imagine you are looking for a room in a shared flat. You are about to make four decisions between rooms. Each room has four details: rent per month in € (bills included), travel time to the university in minutes, room size in m² and light from 1 (dark) to 5 (very bright). The details are covered. Tap or click a field to uncover it; it stays open until you open another field. Look at as many or as few details as you like, then choose the room you would take. There is no right or wrong choice and no time limit. The rooms and amounts are made up.": "Stell dir vor, du suchst ein Zimmer in einer WG. Du triffst gleich vier Entscheidungen zwischen Zimmern. Zu jedem Zimmer gibt es vier Angaben: Miete pro Monat in € (warm), Weg zur Uni in Minuten, Zimmergröße in m² und Licht von 1 (dunkel) bis 5 (sehr hell). Die Angaben sind verdeckt. Tippe oder klicke auf ein Feld, um es aufzudecken; es bleibt offen, bis du ein anderes Feld öffnest. Sieh dir so viele oder so wenige Angaben an, wie du möchtest, und wähle dann das Zimmer, das du nehmen würdest. Es gibt keine richtige oder falsche Wahl und kein Zeitlimit. Zimmer und Beträge sind erfunden.",
        "Tap or click a grey field to see the detail; tapping it again closes it. Then choose the room's letter below and tap Save choice. With a keyboard: Tab takes you into the grid, the arrow keys move between fields, Enter or Space opens one.": "Tippe oder klicke auf ein graues Feld, um die Angabe zu sehen; ein zweites Antippen schließt es. Wähle dann unten den Buchstaben des Zimmers und tippe auf „Wahl speichern“. Mit der Tastatur: Tab führt in das Raster, die Pfeiltasten wechseln das Feld, Enter oder Leertaste öffnet es.",
        "How to respond": "So antwortest du",
        "One practice round, then four decisions": "Eine Übung, dann vier Entscheidungen"
    }),
    // the preview on the instructions page (the café board, Café A · Price open)
    runner: section({
        "Price": "Preis",
        "Travel": "Weg",
        "2.80": "2,80",
        // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
        "First you practise with two cafés.": "Zuerst übst du mit zwei Cafés.",
        "Start practice": "Übung starten",
        "Skip task": "Aufgabe überspringen",
        "Practice": "Übung",
        "Tap or click a grey field to see the detail.": "Tippe oder klicke auf ein graues Feld, um die Angabe zu sehen.",
        "In practice: first open a field, then choose and save.": "In der Übung: zuerst ein Feld öffnen, dann wählen und speichern.",
        "Save choice": "Wahl speichern",
        "The practice is over. Next come four decisions between rooms in a shared flat. The fields work as in the practice.": "Die Übung ist vorbei. Jetzt kommen vier Entscheidungen zwischen WG-Zimmern. Die Felder funktionieren wie in der Übung.",
        "Start the decisions": "Entscheidungen starten",
        "Decision 1 of 4": "Entscheidung 1 von 4",
        "Decision 2 of 4": "Entscheidung 2 von 4",
        "Decision 3 of 4": "Entscheidung 3 von 4",
        "Decision 4 of 4": "Entscheidung 4 von 4",
        "Grid with 2 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "Raster mit 2 Zimmern und vier Angaben. Pfeiltasten wechseln das Feld, Enter oder Leertaste öffnet es.",
        "Grid with 5 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "Raster mit 5 Zimmern und vier Angaben. Pfeiltasten wechseln das Feld, Enter oder Leertaste öffnet es.",
        "Grid with two cafés and two details. Arrow keys move between the fields, Enter or Space opens one.": "Raster mit zwei Cafés und zwei Angaben. Pfeiltasten wechseln das Feld, Enter oder Leertaste öffnet es.",
        "Done – thank you! Your choices have been saved.": "Geschafft – danke! Deine Wahlen sind gespeichert.",
        "End task": "Aufgabe beenden",
        "End the task? Your choices so far will then not count towards the class result.": "Aufgabe wirklich beenden? Deine bisherigen Wahlen zählen dann nicht zum Klassenergebnis.",
        "Keep going": "Weitermachen",
        "End": "Beenden"
    }),
    // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
    summary: section({
        "Information search (Mouselab)": "Informationssuche (Mouselab)",
        "You skipped the task; there are no values.": "Du hast die Aufgabe übersprungen; es gibt keine Werte.",
        "Fields opened with 2 rooms": "Geöffnete Felder bei 2 Zimmern",
        "Fields opened with 5 rooms": "Geöffnete Felder bei 5 Zimmern",
        "Difference 5 − 2 rooms": "Unterschied 5 − 2 Zimmer",
        "Search index with 2 rooms": "Suchindex bei 2 Zimmern",
        "Search index with 5 rooms": "Suchindex bei 5 Zimmern",
        "Openings in total": "Öffnungen insgesamt",
        "points": "Punkte",
        "Your search in your first decision with five rooms": "Deine Suche bei der ersten Entscheidung mit fünf Zimmern",
        "Chosen: room A": "Gewählt: Zimmer A",
        "Chosen: room B": "Gewählt: Zimmer B",
        "Chosen: room C": "Gewählt: Zimmer C",
        "Chosen: room D": "Gewählt: Zimmer D",
        "Chosen: room E": "Gewählt: Zimmer E",
        "The numbers show the order in which you first opened the fields. You did not open the grey fields.": "Die Zahlen zeigen, in welcher Reihenfolge du die Felder zum ersten Mal geöffnet hast. Graue Felder hast du nicht geöffnet.",
        "In at least one decision you chose without opening a field. Your values therefore do not count towards the class's main value; your decisions appear only in the table of search extent.": "Bei mindestens einer Entscheidung hast du gewählt, ohne ein Feld zu öffnen. Deine Werte zählen deshalb nicht für den Hauptwert der Klasse; deine Entscheidungen erscheinen nur in der Tabelle zum Suchumfang.",
        "You ended the task early. Your values do not count towards the class result.": "Du hast die Aufgabe vorzeitig beendet. Deine Werte zählen nicht für das Klassenergebnis.",
        "This was a repeat on the same device; it does not count towards the class result.": "Dies war eine Wiederholung auf demselben Gerät; sie zählt nicht für das Klassenergebnis.",
        "For every decision, what was saved is which fields you opened, in which order, for how long and with what (mouse, finger, pen or keyboard), how long the decision took, whether the page was hidden meanwhile and which room you chose; from the practice only the number of openings. The rooms were made up; there was no right choice.": "Gespeichert wurde für jede Entscheidung, welche Felder du in welcher Reihenfolge, wie lange und womit (Maus, Finger, Stift oder Tastatur) geöffnet hast, wie lange die Entscheidung gedauert hat, ob die Seite dabei verborgen war und welches Zimmer du gewählt hast; aus der Übung nur die Zahl der Öffnungen. Die Zimmer waren erfunden; es gab keine richtige Wahl.",
        "Board S1 (5 rooms)": "Brett S1 (5 Zimmer)",
        "Board S2 (5 rooms)": "Brett S2 (5 Zimmer)",
        "Board L1 (5 rooms)": "Brett L1 (5 Zimmer)",
        "Board L2 (5 rooms)": "Brett L2 (5 Zimmer)",
        "Room 1": "Zimmer 1",
        "Room 2": "Zimmer 2",
        "Room 3": "Zimmer 3",
        "Room 4": "Zimmer 4",
        "Room 5": "Zimmer 5",
        "chosen": "gewählt",
        "Share of persons who opened the field at least once; the positions were mixed for each person.": "Anteil der Personen, die das Feld mindestens einmal geöffnet haben; die Plätze waren für jede Person gemischt.",
        "No data yet.": "Noch keine Daten."
    }, {
        // a label glued to the index ("random order: +0.12")
        "random order: ": "zufällige Reihenfolge: "
    })
} satisfies TaskRuntimeCopyEntry
