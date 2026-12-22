import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the sentence for
// too little room) verbatim in its du-form; the other screens, the
// resolution, the result view and the panel are drafted (for review)
export default {
    instructions: section({
        "Cross Out the Circles": "Kreise durchstreichen",
        // the specification's instruction, verbatim
        "Find all circles that are open at the top and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "Finde alle Kreise, die oben offen sind, und tippe oder klicke sie an. Bereits markierte Zeichen bleiben durchgestrichen. Suche möglichst vollständig. Wenn du fertig bist, wähle ‚Fertig‘. Nach spätestens einer Minute endet das Feld.",
        "Every new tap or click marks one circle; tapping it again does not remove the mark. In the two search fields there is no feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Jeder neue Tipp oder Klick markiert einen Kreis; ein erneutes Antippen hebt die Markierung nicht auf. In den beiden Suchfeldern gibt es keine Rückmeldung. Die Erklärung und die Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        "1 practice field (up to 30 s), then 2 search fields (up to 60 s each)": "1 Übungsfeld (bis 30 s), dann 2 Suchfelder (je bis 60 s)",
        // v0.20.9: the closed set (the specification's instruction with its own target) and the wide field
        "Find all closed circles (circles without a gap) and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "Finde alle geschlossenen Kreise (Kreise ohne Lücke) und tippe oder klicke sie an. Bereits markierte Zeichen bleiben durchgestrichen. Suche möglichst vollständig. Wenn du fertig bist, wähle ‚Fertig‘. Nach spätestens einer Minute endet das Feld.",
        "The search fields are wide. If you use a phone, turn it to landscape.": "Die Suchfelder sind breit. Wenn du ein Handy nutzt, drehe es ins Querformat."
    }),
    runner: section({
        // the preview on the instructions page
        "Target: open at the top": "Ziel: oben offen",
        "Target: closed": "Ziel: geschlossen",
        "Not a target": "kein Ziel",
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "Für diese Aufgabe brauchst du eine Maus, ein Touchpad, einen Stift oder einen Touchscreen.",
        "First a practice field with 12 circles (up to 30 s), then two search fields with 60 circles each (up to 60 s each). Every circle you tap or click stays crossed out.": "Zuerst ein Übungsfeld mit 12 Kreisen (bis 30 s), dann zwei Suchfelder mit je 60 Kreisen (je bis 60 s). Jeder Kreis, den du antippst oder anklickst, bleibt durchgestrichen.",
        // the specification's sentence for too little room, verbatim
        "The whole search field must be visible. Enlarge the window or turn your device.": "Das ganze Suchfeld muss sichtbar sein. Vergrößere das Fenster oder drehe dein Gerät.",
        // v0.20.9: the closed set's target on the start screen; the wide field in a window higher than wide
        "The targets are the closed circles, the circles without a gap.": "Ziele sind die geschlossenen Kreise, also die Kreise ohne Lücke.",
        "The wide search field needs more width. Widen the window or turn your device to landscape.": "Das breite Suchfeld braucht mehr Breite. Mach das Fenster breiter oder drehe dein Gerät ins Querformat.",
        "Start practice": "Übung starten",
        "Skip task": "Aufgabe überspringen",
        // the field
        "Practice": "Übung",
        "Field ": "Feld ",
        " of 2": " von 2",
        "Done": "Fertig",
        "Search field": "Suchfeld",
        "The time for this field is up.": "Die Zeit für dieses Feld ist abgelaufen.",
        // the practice resolution
        "Resolution of the practice field": "Auflösung des Übungsfelds",
        " of 4 targets found": " von 4 Zielen gefunden",
        "target found": "gefundenes Ziel",
        "target left out": "ausgelassenes Ziel",
        "circle marked without a target": "markierter Kreis ohne Ziel",
        "Continue": "Weiter",
        // the screens
        "Now two search fields follow, without feedback. Choose “Done” when you are finished; after 60 seconds a field ends by itself.": "Jetzt folgen zwei Suchfelder ohne Rückmeldung. Wähle ‚Fertig‘, wenn du fertig bist; nach 60 Sekunden endet ein Feld von selbst.",
        "Start": "Starten",
        "Short break – about 5 seconds are recommended. Continue when you are ready.": "Kurze Pause – etwa 5 Sekunden sind empfohlen. Weiter, wenn du bereit bist.",
        "Recommended pause: ": "Empfohlene Pause: ",
        "The practice field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). The task goes on without the resolution.": "Das Übungsfeld wurde technisch unterbrochen (Seite im Hintergrund oder Fenster, Zoom bzw. Ausrichtung geändert). Es geht ohne Auflösung weiter.",
        "This field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). It is not replaced.": "Dieses Feld wurde technisch unterbrochen (Seite im Hintergrund oder Fenster, Zoom bzw. Ausrichtung geändert). Es wird nicht ersetzt.",
        "Done. Thank you.": "Fertig. Danke."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Row 3, column 4: marked") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        "Cancellation task: visualizing search paths": "Durchstreichaufgabe: Suchwege sichtbar machen",
        "You skipped the task. Your participation is counted.": "Du hast die Aufgabe übersprungen. Deine Teilnahme wird gezählt.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Dieser Durchgang folgt auf einen früheren Start auf diesem Gerät. Er wird getrennt gezählt und ist nicht Teil der Klassenergebnisse.",
        "Your hit share over both fields:": "Dein Trefferanteil über beide Felder:",
        "% of the targets (both fields with equal weight).": "% der Ziele (beide Felder gleich gewichtet).",
        "Only one field ended regularly. Its hit share:": "Nur ein Feld wurde regulär beendet. Sein Trefferanteil:",
        "% of the 20 targets of that field. A summary over both fields needs two regularly ended fields.": "% der 20 Ziele dieses Feldes. Für eine Zusammenfassung über beide Felder werden zwei regulär beendete Felder benötigt.",
        "No field ended regularly, so there is no result for this run.": "Kein Feld wurde regulär beendet, deshalb gibt es für diesen Durchgang kein Ergebnis.",
        "You left out no target in either field. That is common in this task (a ceiling effect); what stays informative is the order of your selections.": "Du hast in keinem der beiden Felder ein Ziel ausgelassen. Das ist bei dieser Aufgabe häufig (ein Deckeneffekt); aufschlussreich bleibt die Reihenfolge deiner Auswahl.",
        // v0.20.9: the closed set's false marks by gap
        "Circles you marked without a target:": "Ohne Ziel markierte Kreise:",
        "open on the left,": "links offen,",
        "open on the right.": "rechts offen.",
        "The selection path shows the order of your selections, not your eye movements. These self-made fields are not a clinical test.": "Der Auswahlpfad zeigt die Reihenfolge deiner Auswahl, keine Augenbewegungen. Diese selbst erzeugten Felder sind keine klinische Untersuchung.",
        "Show larger": "Größer anzeigen",
        "Show smaller": "Kleiner anzeigen",
        // the legend of the path
        "first selection of a target": "erste Auswahl eines Ziels",
        "circle marked without a target": "markierter Kreis ohne Ziel",
        "revisit": "Wiederbesuch",
        "target left out": "ausgelassenes Ziel",
        // one field
        "Field ": "Feld ",
        "This field was not reached.": "Dieses Feld wurde nicht erreicht.",
        "This field was interrupted for technical reasons and is not evaluated.": "Dieses Feld wurde technisch unterbrochen und wird nicht ausgewertet.",
        "Targets found": "Gefundene Ziele",
        "of 20": "von 20",
        "Targets left out": "Ausgelassene Ziele",
        "left ": "links ",
        " · right ": " · rechts ",
        "Side measure": "Seitenmaß",
        "left out on the left − on the right": "links ausgelassen − rechts ausgelassen",
        "Marked without a target": "Falschmarkierungen",
        "of 40": "von 40",
        "Revisits": "Wiederbesuche",
        "immediately ": "unmittelbar ",
        " · later ": " · verzögert ",
        "Presses beside the circles": "Klicks ins Leere",
        "Time": "Zeit",
        "ended with “Done”": "mit „Fertig“ beendet",
        "ended after 60 s (no time to completion)": "nach 60 s beendet (keine Zeit bis zur vollständigen Suche)",
        "First search side": "Erste Suchseite",
        "left": "links",
        "right": "rechts",
        "not determinable": "nicht bestimmbar",
        // the playback of the path
        "Step back": "Schritt zurück",
        "Step forward": "Schritt vor",
        "Play": "Abspielen",
        "Pause": "Anhalten",
        "Show all": "Alle zeigen",
        "Step ": "Schritt ",
        " of ": " von ",
        "Further presses not in the record:": "Weitere Drücke ohne Protokolleintrag:",
        "All steps as a list": "Alle Schritte als Liste",
        "Row ": "Zeile ",
        ", column ": ", Spalte ",
        "target, first selection": "Ziel, erste Auswahl",
        "no target, marked": "kein Ziel, markiert",
        "revisit (immediately)": "Wiederbesuch (unmittelbar)",
        "revisit (later)": "Wiederbesuch (verzögert)",
        "beside the circles": "ins Leere",
        // the panel "Cell map and search paths" (after the reveal)
        "No complete search fields yet.": "Noch keine vollständigen Suchfelder.",
        "Cell map": "Zellkarte",
        // the cell map's table for screen readers ("Row " stands above)
        "Column ": "Spalte ",
        "no target": "kein Ziel",
        "For this summary, two regularly ended fields per person are needed.": "Für diese Zusammenfassung werden zwei regulär beendete Felder pro Person benötigt.",
        "Share of the targets found at each grid position (%), over both fields of the persons with two regularly ended fields; n = the targets that stood there. Empty positions held no target.": "Anteil der gefundenen Ziele je Rasterposition (%), über beide Felder der Personen mit zwei regulär beendeten Feldern; n = die dort tatsächlich vorhandenen Ziele. Leere Positionen enthielten kein Ziel.",
        "Search paths (anonymous)": "Suchwege (anonym)",
        "Single search paths are offered from 3 persons with a regularly ended field.": "Einzelne Suchwege werden ab 3 Personen mit einem regulär beendeten Feld angeboten.",
        // the choice of a path: the letters in a list, "Choose" first
        "Search path": "Suchweg",
        "Choose": "Auswählen",
        "Choose a search path to show it. Nothing is shown before.": "Wähle einen Suchweg, um ihn zu zeigen. Vorher wird nichts gezeigt.",
        "This field did not end regularly.": "Dieses Feld wurde nicht regulär beendet.",
        "The selection path shows the order of the selections, not eye movements.": "Der Auswahlpfad zeigt die Reihenfolge der Auswahl, keine Augenbewegungen.",
        // more than 60 persons (or very long logs): the paths beyond the cap
        "Not offered (the list is capped): ": "Nicht angeboten (die Liste ist begrenzt): "
    })
} satisfies TaskRuntimeCopyEntry
