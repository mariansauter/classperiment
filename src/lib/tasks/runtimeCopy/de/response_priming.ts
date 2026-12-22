import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback and question line, the
// fields, the pause texts, the end dialogs, the result tiles, the table
// and the sentences); the stimuli are arrows and line patterns drawn in
// code, without any text. Every German meaning has its own English
// text: Continue / Resume / Keep going / End task / End / Skip task /
// Skip today
export default {
    instructions: section({
        "Arrows and Patterns": "Pfeile und Muster",
        // the specification's introduction, verbatim
        "In each trial a large arrow appears above or below the middle. Indicate as quickly and accurately as possible which way it points: F for left, J for right. On a phone, tap the left or the right field below the picture.": "In jedem Durchgang erscheint über oder unter der Mitte ein großer Pfeil. Gib so schnell und so genau wie möglich an, wohin er zeigt: F für links, J für rechts. Auf dem Handy tippst du auf das linke oder das rechte Feld unter dem Bild.",
        "Keep looking at the middle. Shortly before the large arrow, a small arrow flashes there each time, often followed by a pattern of lines. The small arrow does not tell you which way the large one points: respond only to the large arrow.": "Schau dabei immer auf die Mitte. Kurz vor dem großen Pfeil blitzt dort jedes Mal ein kleiner Pfeil auf, oft gefolgt von einem Muster aus Strichen. Der kleine Pfeil verrät nicht, wohin der große zeigt: Antworte nur auf den großen Pfeil.",
        "You start with 12 practice trials with feedback. Then come 168 trials in two blocks with a short break, and finally a short part with 24 trials about the small arrow. The whole task takes about 6 minutes.": "Zuerst übst du 12 Durchgänge mit Rückmeldung. Danach folgen 168 Durchgänge in zwei Blöcken mit einer kurzen Pause und zum Schluss ein kurzer Teil mit 24 Durchgängen zum kleinen Pfeil. Alles zusammen dauert etwa 6 Minuten.",
        "12 practice trials, then 168 trials in 2 blocks and 24 trials about the small arrow": "12 Übungsdurchgänge, dann 168 Durchgänge in 2 Blöcken und 24 Durchgänge zum kleinen Pfeil",
        // the preview's captions and the fields' words
        "small arrow": "kleiner Pfeil",
        "pattern": "Muster",
        "large arrow (above or below)": "großer Pfeil (oben oder unten)",
        "left": "links",
        "right": "rechts"
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "small arrow": "kleiner Pfeil",
        "pattern": "Muster",
        "large arrow (above or below)": "großer Pfeil (oben oder unten)",
        "left": "links",
        "right": "rechts",
        // the fields' accessible names
        "Left (F)": "Links (F)",
        "Right (J)": "Rechts (J)",
        // the question line of the identification part
        "Which way did the small arrow point?": "Wohin zeigte der kleine Pfeil?",
        // the start screen
        "Place your device on a steady surface or hold it still. Do not set the brightness too low, and keep it unchanged during the task.": "Lege dein Gerät stabil ab oder halte es ruhig. Stell die Helligkeit nicht zu dunkel und lass sie während der Aufgabe unverändert.",
        "Start practice": "Übung starten",
        "Skip task": "Aufgabe überspringen",
        // the display check (the wording of visual_masking, as the task's own entries)
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "Die kurze Anzeige konnte gerade nicht zuverlässig dargestellt werden. Schließe andere aktive Fenster oder versuche die Aufgabe auf einem anderen Gerät.",
        "Turn off power-saving mode.": "Schalte den Energiesparmodus aus.",
        "Try again": "Erneut versuchen",
        "Skip today": "Heute überspringen",
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "Die kurze Anzeige lief gerade unregelmäßig. Schließe andere Fenster, schalte den Energiesparmodus aus und lass diese Seite im Vordergrund.",
        "Continue when you are ready.": "Weiter, sobald du bereit bist.",
        "Continue": "Weiter",
        // the practice end (the score in its own text node)
        "Practice is over: ": "Die Übung ist vorbei: ",
        " of 12 trials were correct. Now come 168 trials in two blocks with a short break. From now on, feedback only follows errors.": " von 12 Durchgängen waren richtig. Jetzt folgen 168 Durchgänge in zwei Blöcken mit einer kurzen Pause. Rückmeldung gibt es nur noch nach Fehlern.",
        "Start the main part": "Hauptteil starten",
        "Repeat practice": "Übung wiederholen",
        // the break and the screen before the identification part
        "Break. Block 1 of 2 is done. Keep responding only to the large arrow, as quickly and accurately as possible.": "Pause. Block 1 von 2 ist geschafft. Antworte weiter nur auf den großen Pfeil, so schnell und genau wie möglich.",
        "Almost done. Finally, 24 trials with a different task. The small arrow was there in every trial, even when the pattern came. Now watch the small arrow in the middle: after each trial we ask which way it pointed. If you did not see it, guess. You have up to 4 seconds for each answer; you do not need to be fast here. You do not need to respond to the large arrow.": "Fast geschafft. Zum Schluss kommen 24 Durchgänge mit einer anderen Aufgabe. Der kleine Pfeil war in jedem Durchgang da, auch wenn das Muster kam. Achte jetzt auf den kleinen Pfeil in der Mitte: Nach jedem Durchgang fragen wir, wohin er zeigte. Wenn du ihn nicht gesehen hast, rate. Du hast für jede Antwort bis zu 4 Sekunden Zeit; schnell sein musst du hier nicht. Auf den großen Pfeil musst du nicht antworten.",
        "Start the identification part": "Erkennungsteil starten",
        "Done – thank you!": "Geschafft – danke!",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "Gleich geht es los …",
        "Practice · trial ": "Übung · Durchgang ",
        " of 12": " von 12",
        "Identification · trial ": "Erkennen · Durchgang ",
        " of 24": " von 24",
        "Block ": "Block ",
        " of 2 · trial ": " von 2 · Durchgang ",
        " of 84": " von 84",
        // the feedback line
        "Correct": "Richtig",
        "Wrong direction": "Falsche Richtung",
        "Too early": "Zu früh",
        "Too slow": "Zu langsam",
        "No answer recorded": "Keine Antwort erfasst",
        // the pause page and the zoom sentence (visual_masking's wording, as the task's own entries)
        "The task is paused.": "Die Aufgabe ist pausiert.",
        "The last trial does not count.": "Der letzte Durchgang zählt nicht.",
        "To continue, set the zoom back to how it was when this block began.": "Um weiterzumachen, stelle den Zoom wieder so ein wie zu Beginn dieses Blocks.",
        "Resume": "Fortsetzen",
        // "End task" and its two dialogs, verbatim
        "End task": "Aufgabe beenden",
        "End the task? Your answers so far will then not count towards the class result.": "Aufgabe wirklich beenden? Deine bisherigen Antworten zählen dann nicht zum Klassenergebnis.",
        "End the identification part? Your answers from the main part stay saved.": "Erkennungsteil beenden? Deine Antworten aus dem Hauptteil bleiben gespeichert.",
        "Keep going": "Weitermachen",
        "End": "Beenden",
        "The question about ending appears after this trial.": "Die Frage zum Beenden erscheint nach diesem Durchgang."
    }),
    summary: section({
        "Response priming with arrows: visible and masked primes": "Response Priming mit Pfeilen: sichtbare und maskierte Primes",
        "The display showed fewer than 50 frames per second, so the brief arrows could not be shown reliably.": "Die Anzeige lieferte weniger als 50 Bildwechsel pro Sekunde; die kurzen Pfeile ließen sich deshalb nicht zuverlässig zeigen.",
        "You skipped the task.": "Du hast die Aufgabe übersprungen.",
        "Your participation is counted.": "Deine Teilnahme ist gezählt.",
        "You ended the task early. This round gives no priming effect.": "Du hast die Aufgabe vorzeitig beendet. Diese Runde ergibt keinen Priming-Effekt.",
        "It does not count towards the class result.": "Sie zählt nicht zum Klassenergebnis.",
        // the tiles, verbatim; a missing value is the platform's dash
        "No pattern": "Ohne Muster",
        "Pattern with the large arrow": "Muster mit großem Pfeil",
        "Pattern before the large arrow": "Muster vor großem Pfeil",
        "opposite minus same direction": "Gegenrichtung minus gleiche Richtung",
        "Small arrow identified – with pattern": "Kleinen Pfeil erkannt – mit Muster",
        "Small arrow identified – without pattern": "Kleinen Pfeil erkannt – ohne Muster",
        "Large arrow correct": "Großer Pfeil richtig",
        " of ": " von ",
        // the table
        "Your response times (median, ms)": "Deine Antwortzeiten (Median, ms)",
        "Condition": "Bedingung",
        "same direction": "gleiche Richtung",
        "opposite direction": "Gegenrichtung",
        "difference": "Unterschied",
        "no pattern": "ohne Muster",
        "pattern with the large arrow": "Muster mit großem Pfeil",
        "pattern before the large arrow": "Muster vor großem Pfeil",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "Your values need more valid trials: with the pattern, each of the two pattern conditions needs at least 22 of 36 correct answers within 1.5\u00a0s, for the same direction and for the opposite direction each.": "Für deine Werte fehlen gültige Durchgänge: Mit Muster braucht es in jeder der beiden Musterbedingungen mindestens 22 von 36 richtige Antworten innerhalb von 1,5\u00a0s, jeweils für die gleiche Richtung und für die Gegenrichtung.",
        "When the pattern came together with the large arrow, your median answer was ": "Wenn das Muster zusammen mit dem großen Pfeil kam, hast du im Median ",
        "\u00a0ms slower when the small arrow pointed the other way than when it pointed the same way.": "\u00a0ms langsamer geantwortet, wenn der kleine Pfeil in die Gegenrichtung zeigte, als wenn er in dieselbe Richtung zeigte.",
        "\u00a0ms faster when the small arrow pointed the other way than when it pointed the same way.": "\u00a0ms schneller geantwortet, wenn der kleine Pfeil in die Gegenrichtung zeigte, als wenn er in dieselbe Richtung zeigte.",
        "When the pattern came together with the large arrow, your median answer was just as fast whether the small arrow pointed the same way or the other way.": "Wenn das Muster zusammen mit dem großen Pfeil kam, hast du im Median gleich schnell geantwortet, egal ob der kleine Pfeil in dieselbe Richtung oder in die Gegenrichtung zeigte.",
        "Your value without the pattern needs more valid trials (at least 6 of 12 for each direction).": "Für den Wert ohne Muster fehlen gültige Durchgänge (mindestens 6 von 12 je Richtung).",
        "You identified the small arrow with the pattern correctly in ": "Den kleinen Pfeil mit Muster hast du in ",
        " trials (": " Durchgängen richtig angegeben (",
        "\u00a0%). Pure guessing gives half on average. Fewer hits do not show that you did not see the small arrow – ": "\u00a0%). Reines Raten ergibt im Mittel die Hälfte. Weniger Treffer zeigen nicht, dass du den kleinen Pfeil nicht gesehen hast – dafür sind ",
        " trials are too few for that.": " Durchgänge zu wenige.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Das war eine Wiederholung auf diesem Gerät: Deine Werte stehen hier, zum Klassenergebnis zählt nur die erste Runde.",
        "You ended the part about the small arrow; there are no values for it.": "Den Teil zum kleinen Pfeil hast du beendet; dafür gibt es keine Werte."
    })
} satisfies TaskRuntimeCopyEntry
