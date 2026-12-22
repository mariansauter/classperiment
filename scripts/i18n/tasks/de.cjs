// German task texts (tasks.* of messages/de.json), read by scripts/updateTaskMessages.cjs.
// Moved here verbatim from the generator in v0.22.0; the generator builds every locale
// that has a map like this one (scripts/i18n/tasks/<code>.cjs). Keys: settings, buttons and
// distributions by their English label (one entry serves every task with that label),
// categories by id, meta and library texts by task name. A text missing here falls back to
// English in the live file (node scripts/updateTaskMessages.cjs --report=de lists them).
// New task translations go between the same marker pairs as before.

const categoryTranslationsDe = {
    judgement_decision: {
        label: "Urteilen, Entscheiden und Schlussfolgern",
        description: "Aufgaben dazu, wie Menschen schätzen, wählen und Folgen abwägen."
    },
    attention_selection: {
        label: "Aufmerksamkeit, Selektion und Vigilanz",
        description: "Aufgaben, die Orientieren, Selektion, zeitliche Aufmerksamkeit und kontinuierliche Überwachung in Echtzeit sichtbar machen."
    },
    conflict_control: {
        label: "Interferenz, Konflikt und kognitive Kontrolle",
        description: "Aufgaben rund um Automatizität, Reaktionskonflikt, Inhibition und den Wechsel zwischen Regeln."
    },
    working_memory: {
        label: "Arbeitsgedächtnis und verbales Lernen",
        description: "Kurze, unterrichtstaugliche Aufgaben zu Kapazitätsgrenzen, Aktualisierung und unmittelbarer Gedächtnisspanne."
    },
    learning_exec: {
        label: "Lernen, exekutive Funktionen und Problemlösen",
        description: "Aufgaben, bei denen sich Leistung durch Feedback, Übung oder wiederholte Erfahrung verändert."
    },
    perception_spatial: {
        label: "Wahrnehmung, Raumkognition und Psychophysik",
        description: "Aufgaben, die Wahrnehmungsverzerrung, mentale Transformation und Entscheidungen unter Unsicherheit hervorheben."
    },
    social_affective: {
        label: "Bewertung und soziale Kognition",
        description: "Aufgaben zu Bewertungen und sozialen Urteilen: wie schnell Reize bewertet werden und wie eine Bewertung die nächste beeinflusst."
    },
    emotion_attention: {
        label: "Emotion und Aufmerksamkeit",
        description: "Aufgaben dazu, wie emotionale Inhalte von Wörtern und Gesichtern mit Aufmerksamkeit, Suche, Gedächtnis und Reaktionen zusammenhängen."
    }
}

// Card sorting and letter match entries below follow their 2.0 rebuilds
// (v0.12.5): config labels and descriptions, distribution labels, meta and
// library texts match messages/de.json, so a rerun does not bring back the
// 1.0 copy. Check with a dry run that writes elsewhere: both message files
// must come out byte-identical.
const configLabelTranslationsDe = {
    "Catch Trials": "Catch-Trials",
    "Choice Trials": "Wahl-Trials",
    "Confidence Question": "Sicherheitsfrage",
    "Correct in a Row": "Richtige in Folge",
    "Digit Rate (ms)": "Ziffernrate (ms)",
    "Error Feedback": "Fehlerrückmeldung",
    // v0.20.9 (line bisection 1.1, the cancellation task's settings)
    "Marking": "Markieren",
    "Field Format": "Feldformat",
    "Stimulus Set": "Reizsatz",
    "Flower Trials": "Blumen-Trials",
    "Frequent Quarter / 24": "Häufiges Viertel / 24",
    "Go Timeout (ms)": "Go-Timeout (ms)",
    "Go/No-Go Trials": "Go/No-Go-Trials",
    "Heart Trials": "Herz-Trials",
    "Initial SSD (ms)": "Initiale SSD (ms)",
    "L Offset": "L-Versatz",
    "Letters / Quarter": "Buchstaben / Viertel",
    "Max Cards": "Max. Karten",
    "Max Delay (ms)": "Maximale Verzögerung (ms)",
    "Maximum Span": "Maximale Spanne",
    "Sequences / Length": "Folgen / Länge",
    "Lists": "Listen",
    "Recall Time (s)": "Abrufzeit (s)",
    // v0.20.9: serial position's filler task, the Sperling settings
    "Filler Task": "Ablenkaufgabe",
    "Larger memory load (colours)": "Größere Gedächtnismenge (Farben)",
    "Field Duration (ms)": "Felddauer (ms)",
    "Answer Time (s)": "Antwortzeit (s)",
    "Letters per Row": "Buchstaben pro Zeile",
    "Response Window (s)": "Antwortfrist (s)",
    "Forward Block": "Vorwärts-Block",
    "Backward Block": "Rückwärts-Block",
    "Forward: Longest Sequence": "Vorwärts: längste Folge",
    "Backward: Longest Sequence": "Rückwärts: längste Folge",
    "Response Time (ms)": "Antwortzeit (ms)",
    "Block Order": "Blockreihenfolge",
    "Min Delay (ms)": "Minimale Verzögerung (ms)",
    "Mixed Trials": "Gemischte Trials",
    "N Level": "N-Stufe",
    "Part Timeout (ms)": "Teil-Timeout (ms)",
    "Practice Circles": "Übungskreise",
    "Practice Trials": "Übungs-Trials",
    "Preview (ms)": "Vorschau (ms)",
    "Cue-Target SOA (ms)": "Cue-Target-SOA (ms)",
    // 1.2 (v0.29.0): Posner cueing's cue type
    "Cue Type": "Hinweisreiz",
    "Valid Cues (%)": "Valide Cues (%)",
    "RSVP Rate (ms)": "RSVP-Rate (ms)",
    "Reps / Cell": "Wdh. / Zelle",
    "Reps / Condition": "Wdh. / Bedingung",
    "Reps / Set Size": "Wdh. / Setgröße",
    "Response Timeout (ms)": "Antwort-Timeout (ms)",
    "Sequence Repetitions": "Sequenzwiederholungen",
    "Signal Strength": "Signalstärke",
    "Simple Trials": "Einfache Trials",
    "Stop Trials (%)": "Stop-Trials (%)",
    "Test Blocks": "Testblöcke",
    "Timeout (ms)": "Timeout (ms)",
    "Total Trials": "Trials gesamt",
    "Training Blocks": "Trainingsblöcke",
    "Trials / Cell": "Trials / Zelle",
    "Trials / Coherence": "Trials / Kohärenz",
    "Trials / Side": "Trials / Seite",
    "Trials / Lag": "Trials / Lag",
    "Trials / Offset": "Trials / Winkel",
    // >>> b3:21
    // <<< b3:21
    // >>> b3:22a
    // <<< b3:22a
    // >>> b3:22b
    // <<< b3:22b
    // >>> b3:23
    // <<< b3:23
    // >>> b3:24
    // <<< b3:24
    // >>> b3:25
    // <<< b3:25
    // >>> b3:26
    // <<< b3:26
    // >>> b3:27
    // <<< b3:27
    // >>> b3:28
    // <<< b3:28
    // >>> b3:29
    // <<< b3:29
    // >>> b3:30
    // <<< b3:30
    // >>> b4:31
    // <<< b4:31
    // >>> b4:32
    // <<< b4:32
    // >>> b4:33
    // <<< b4:33
    // >>> b4:34
    // <<< b4:34
    // >>> b4:35
    // <<< b4:35
    // >>> b4:36
    // <<< b4:36
    // >>> b4:37
    // <<< b4:37
    // >>> b4:38
    // <<< b4:38
    // >>> b4:39
    // <<< b4:39
    // >>> b4:40
    // <<< b4:40
    // >>> b4:41
    // <<< b4:41
    // >>> b4:42
    // <<< b4:42
    // >>> b5:43
    // <<< b5:43
    // >>> b5:44
    // <<< b5:44
    // >>> b5:45
    // <<< b5:45
    // >>> b5:46
    // <<< b5:46
    // >>> b5:47
    // <<< b5:47
    // >>> b6:48
    // <<< b6:48
    // >>> b6:49
    // <<< b6:49
    // >>> b6:50
    // <<< b6:50
    // >>> b6:51
    // <<< b6:51
    // >>> b6:52
    // <<< b6:52
    // >>> b6:53
    // <<< b6:53
    // >>> b6:54
    // <<< b6:54
    // >>> b6:55
    // <<< b6:55
    "Fields per Part": "Felder pro Teil",
}

const configDescriptionTranslationsDe = {
    // v0.20.9 (line bisection 1.1, the cancellation task's settings)
    "Movable marker: the first tap or click on the line places a marker; students can drag it or tap again to move it and then choose “Confirm” (version 1.1, the default). First tap counts: the first tap or click counts and cannot be corrected (the original version 1.0).": "Verschiebbare Markierung: Der erste Tipp oder Klick auf die Linie setzt eine Markierung; Studierende können sie ziehen oder noch einmal tippen, um sie zu verschieben, und wählen dann „Bestätigen“ (Version 1.1, die Voreinstellung). Erste Eingabe zählt: Der erste Tipp oder Klick zählt und lässt sich nicht korrigieren (die ursprüngliche Version 1.0).",
    "Tall field: 6 × 10 circles (the default). Wide field: 10 × 6 circles, the same 60 circles, the left half columns 1–5, the right half columns 6–10; on a phone it needs landscape.": "Hohes Feld: 6 × 10 Kreise (die Voreinstellung). Breites Feld: 10 × 6 Kreise, dieselben 60 Kreise, die linke Hälfte Spalten 1–5, die rechte Hälfte Spalten 6–10; auf einem Handy nur im Querformat.",
    "Targets open at the top: the circles open at the top, among circles open at the bottom and closed ones (the default). Targets closed: the closed circles, among circles open on the left or on the right (an object-based variant after the Broken Hearts test of the Oxford Cognitive Screen).": "Ziele oben offen: die oben offenen Kreise, zwischen unten offenen und geschlossenen Kreisen (die Voreinstellung). Ziele geschlossen: die geschlossenen Kreise, zwischen links und rechts offenen Kreisen (eine objektbasierte Variante nach dem Broken-Hearts-Test des Oxford Cognitive Screen).",
    "The mean interval from the onset of the flash to the target; every trial varies it by up to 100 ms either way. Inhibition of return needs about 300 ms or more; 1.0 used 500 to 700.": "Der mittlere Abstand vom Beginn des Aufblinkens bis zum Ziel; jeder Durchgang variiert ihn um bis zu 100 ms nach oben oder unten. Inhibition of Return braucht etwa 300 ms oder mehr; 1.0 nutzte 500 bis 700.",
    // 1.2 (v0.29.0): the cue type of Posner cueing and the two settings that depend on it
    "Peripheral (flash): before the target one box flashes for 100 ms, or both boxes (one trial in five, neutral). Central (arrow): the cross in the center turns into an arrow that points to one box and stays until the answer; there are no neutral trials. Switching the cue type also switches Total Trials (48 or 64) and the SOA (150 or 500 ms) to the other type's default unless you changed them; an SOA below the central minimum of 300 ms is raised to 300. A session with the arrow is a variant of its own and is not published in the rankings.": "Peripher (Aufblinken): Vor dem Ziel blinkt ein Kasten 100 ms lang auf, oder beide Kästen (jeder fünfte Durchgang, neutral). Zentral (Pfeil): Das Kreuz in der Mitte wird zu einem Pfeil, der auf einen Kasten zeigt und bis zur Antwort stehen bleibt; neutrale Durchgänge gibt es nicht. Beim Wechsel des Hinweisreizes wechseln auch Trials gesamt (48 oder 64) und die SOA (150 oder 500 ms) auf den Standard des anderen Hinweisreizes, sofern du sie nicht geändert hast; eine SOA unter dem zentralen Minimum von 300 ms wird auf 300 angehoben. Eine Sitzung mit dem Pfeil ist eine eigene Variante und wird nicht im Ranking veröffentlicht.",
    "From the onset of the cue to the target. Peripheral flash (lasts 100 ms): 100 to 1,000 ms, 150 by default; short values (100-200) show exogenous facilitation, long ones let inhibition of return set in. Central arrow (stays until the answer): 300 to 1,000 ms, 500 by default, because an arrow needs about 300 ms for its full effect.": "Vom Beginn des Hinweisreizes bis zum Ziel. Peripheres Aufblinken (dauert 100 ms): 100 bis 1.000 ms, Standard 150; kurze Werte (100-200) zeigen exogene Erleichterung, lange lassen Inhibition of Return einsetzen. Zentraler Pfeil (bleibt bis zur Antwort): 300 bis 1.000 ms, Standard 500, weil ein Pfeil etwa 300 ms braucht, um voll zu wirken.",
    "Share of the directional cues that point to the target's box; 50 = a non-predictive cue. With the peripheral flash one trial in five has a neutral cue (both boxes flash); the central arrow has no neutral trials.": "Anteil der gerichteten Cues, die auf den Kasten des Ziels zeigen; 50 = ein nicht-prädiktiver Cue. Beim peripheren Aufblinken hat jeder fünfte Durchgang einen neutralen Cue (beide Kästen blinken); der zentrale Pfeil hat keine neutralen Durchgänge.",
    "The string appears in white this long before its colour; the reaction time counts from the colour. 0 = coloured at once (the classic procedure).": "So lange erscheint die Zeichenfolge in Weiß, bevor sie ihre Farbe annimmt; die Reaktionszeit zählt ab der Farbe. 0 = sofort farbig (das klassische Verfahren).",
    "Two per length: two different sequences at every length; a length counts with at least one correct sequence, and a direction ends after two misses at one length (new, in testing). One per length (older): the previous protocol, unchanged (one sequence per length from 3 to 7 digits, forward first); of the settings below only the response time applies, and its results are kept apart.": "Zwei je Länge: zwei verschiedene Folgen je Länge; eine Länge zählt mit mindestens einer richtigen Folge, und eine Richtung endet nach zwei Fehlern bei einer Länge (neu, in Erprobung). Eine je Länge (bisher): das bisherige Protokoll, unverändert (eine Folge je Länge von 3 bis 7 Ziffern, vorwärts zuerst); von den folgenden Einstellungen gilt nur die Antwortzeit, und die Ergebnisse werden getrennt geführt.",
    "Included: sequences repeated in the same order. Left out: a shorter session without this direction. One of the two blocks always stays included.": "Enthalten: Folgen in derselben Reihenfolge wiedergeben. Weggelassen: eine kürzere Sitzung ohne diese Richtung. Einer der beiden Blöcke bleibt immer enthalten.",
    "Included: sequences repeated in reverse order. Left out: a shorter session without this direction. One of the two blocks always stays included.": "Enthalten: Folgen in umgekehrter Reihenfolge wiedergeben. Weggelassen: eine kürzere Sitzung ohne diese Richtung. Einer der beiden Blöcke bleibt immer enthalten.",
    "Forward sequences grow from 3 digits up to this length (7, 8 or 9).": "Vorwärts-Folgen wachsen von 3 Ziffern bis zu dieser Länge (7, 8 oder 9).",
    "Backward sequences grow from 2 digits up to this length (6, 7 or 8).": "Rückwärts-Folgen wachsen von 2 Ziffern bis zu dieser Länge (6, 7 oder 8).",
    "Time to enter a sequence: 15 s by default, 12 to 20 s as a marked adaptation; what is typed when it runs out is scored.": "Zeit für die Eingabe einer Folge: standardmäßig 15 s, 12 bis 20 s als gekennzeichnete Anpassung; was bis dahin eingetippt ist, wird gewertet.",
    "Balanced: across the class, forward first for every second student. Forward first or Backward first: the same order for everyone.": "Ausgeglichen: über die Klasse, bei jeder zweiten Person vorwärts zuerst. Vorwärts zuerst oder Rückwärts zuerst: dieselbe Reihenfolge für alle.",
    "Circles on a short unscored practice board before each part: 4, 6 or 8. No practice board: each part starts with its scored board.": "Kreise auf einem kurzen, ungewerteten Übungsbrett vor jedem Teil: 4, 6 oder 8. Kein Übungsbrett: Jeder Teil beginnt gleich mit seinem gewerteten Brett.",
    "Unscored warm-up trials shown before the main block.": "Ungewertete Aufwärm-Trials vor dem Hauptblock.",
    "Unscored warm-up trials shown before each of the three blocks (this many per block).": "Ungewertete Aufwärm-Trials vor jedem der drei Blöcke (so viele pro Block).",
    "Two lists of 15 words are the standard; one list saves about 85 seconds and gives a coarser personal curve.": "Zwei Listen mit je 15 Wörtern sind der Standard; eine Liste spart etwa 85 Sekunden und macht die persönliche Kurve gröber.",
    "30 s of counting backwards in threes between the last word and the recall (Glanzer & Cunitz, 1966). None: the standard. Every student: everyone counts. Half of the class: assigned at random, so the dashboard compares both curves. A session with the filler task is a variant of its own and is not published in the rankings.": "30 s Rückwärtszählen in Dreierschritten zwischen dem letzten Wort und dem Abruf (Glanzer & Cunitz, 1966). Keine: der Standard. Alle Studierenden: alle zählen. Hälfte der Klasse: zufällig zugeteilt, sodass das Dashboard beide Kurven vergleicht. Eine Sitzung mit Ablenkaufgabe ist eine eigene Variante und wird nicht im Ranking veröffentlicht.",
    "How long the letter field stays on screen, in whole frames. 50 ms is the classic procedure; a longer field makes the task easier but measures less of the brief visual store (iconic memory). A longer field makes the session a variant with its own version (not published in the rankings).": "Wie lange das Buchstabenfeld zu sehen ist, in ganzen Bildwechseln. 50 ms sind das klassische Verfahren; ein längeres Feld macht die Aufgabe leichter, misst aber weniger vom kurzen visuellen Speicher (ikonisches Gedächtnis). Mit einem längeren Feld ist die Sitzung eine Variante mit eigener Version (nicht im Ranking veröffentlicht).",
    "Time to enter and confirm the marked row. 8 s is the standard; 12 or 16 s help when students enter the letters on a phone. A longer time makes the session a variant with its own version (not published in the rankings).": "Zeit, um die markierte Zeile einzugeben und zu bestätigen. 8 s sind der Standard; 12 oder 16 s helfen, wenn Studierende die Buchstaben am Smartphone eingeben. Mit einer längeren Zeit ist die Sitzung eine Variante mit eigener Version (nicht im Ranking veröffentlicht).",
    "3 × 4 field: 3 rows of 4 letters (the standard). 3 × 3 field: 3 rows of 3 letters, an easier field with fewer letters to hold. The letter pad keeps its 18 letters. Any setting other than the standard makes the session a variant with its own version (not published in the rankings).": "Feld 3 × 4: 3 Zeilen mit je 4 Buchstaben (der Standard). Feld 3 × 3: 3 Zeilen mit je 3 Buchstaben, ein leichteres Feld mit weniger Buchstaben zum Behalten. Das Tastenfeld behält seine 18 Buchstaben. Mit einer anderen Einstellung als dem Standard ist die Sitzung eine Variante mit eigener Version (nicht im Ranking veröffentlicht).",
    "Free recall after each list. 60 s is the standard; 45 s changes the recall conditions and should be reported as such.": "Freier Abruf nach jeder Liste. 60 s sind der Standard; 45 s ändern die Abrufbedingungen und sollten getrennt ausgewiesen werden.",
    "Correct sorts in a row that complete a category; then the rule changes without warning. 6 is a pragmatic lecture choice after Nelson (1976); the standard test uses 10.": "So viele richtige Zuordnungen in Folge schließen eine Kategorie ab; danach wechselt die Regel ohne Ankündigung. 6 ist eine pragmatische Wahl für die Lehre nach Nelson (1976); der Standardtest nutzt 10.",
    "The task ends after 6 categories or after this many cards, whichever comes first. A value too small for 6 categories is raised automatically.": "Die Aufgabe endet nach 6 Kategorien oder nach so vielen Karten – je nachdem, was zuerst eintritt. Ein Wert, der für 6 Kategorien zu klein ist, wird automatisch erhöht.",
    "After this long without an answer the next card appears. That counts as no response, not as an error, and the clock pauses while the page is in the background.": "Nach so langer Zeit ohne Antwort erscheint die nächste Karte. Das zählt als keine Antwort, nicht als Fehler, und die Uhr pausiert, solange die Seite im Hintergrund ist.",
    "Unscored warm-up with cards identical to a key card; it gives away no sorting rule.": "Ungewertetes Aufwärmen mit Karten, die einer Schlüsselkarte gleichen; verrät keine Sortierregel.",
    "Blocks of 24 trials in which the T appears in one quarter more often (4 = 96 trials).": "Blöcke zu 24 Trials, in denen das T in einem Viertel häufiger erscheint (4 = 96 Trials).",
    "Blocks of 24 trials after training with every quarter equally likely; 0 = no test part.": "Blöcke zu 24 Trials nach dem Training, in denen jedes Viertel gleich wahrscheinlich ist; 0 = kein Testteil.",
    "Targets in the frequent quarter per block of 24: 6, 9, 12, 15 or 18 (6 = no bias). Other values are rounded to a multiple of 3.": "Ziele im häufigen Viertel pro 24er-Block: 6, 9, 12, 15 oder 18 (6 = kein Bias). Andere Werte werden auf ein Vielfaches von 3 gerundet.",
    "Letters in each quarter of the display (3 = 12 letters).": "Buchstaben in jedem Viertel der Anzeige (3 = 12 Buchstaben).",
    "Distance of each L's joint from the end of its bar, in 24ths of the letter size (0 = plain L; higher = more T-like, harder search).": "Abstand der Verbindungsstelle jedes L vom Ende seines Balkens, in 24steln der Buchstabengröße (0 = normales L; höher = T-ähnlicher, schwerere Suche).",
    "After errors: 'Wrong' or 'Too slow' after errors in the scored trials. Practice only: feedback in the practice trials only.": "Nach Fehlern: „Falsch“ oder „Zu langsam“ nach Fehlern in den gewerteten Trials. Nur in der Übung: Rückmeldung nur in den Übungstrials.",
    "Ask: after the final question, ask how sure the student is. Skip: leave this question out.": "Fragen: nach der Abschlussfrage fragen, wie sicher die Person ist. Nicht fragen: diese Frage entfällt.",
    "Trials with a dot on the left and with a dot on the right; trials with dots on both sides are twice that, so one and two dots are shown equally often (16 = 64 trials with a dot).": "Durchgänge mit einem Punkt links und mit einem Punkt rechts; Durchgänge mit Punkten auf beiden Seiten gibt es doppelt so viele, sodass ein und zwei Punkte gleich oft erscheinen (16 = 64 Durchgänge mit Punkt).",
    "Trials without a dot; a response there counts as a false alarm. 0 = none.": "Durchgänge ohne Punkt; eine Reaktion dort zählt als Falschalarm. 0 = keine.",
    "Free recall after the 24 words. 60 s is the standard; 45 s is a marked variant with its own task version, kept apart from 60-s sessions (not published in the rankings).": "Freier Abruf nach den 24 Wörtern. 60 s sind der Standard; 45 s sind eine markierte Variante mit eigener Aufgabenversion, getrennt von 60-s-Sitzungen (nicht im Ranking veröffentlicht).",
    "Time for each recognition answer. 6 s is the standard; 10 s is an accessible mode with its own task version: its results and its duration are labelled and never pooled with 6-s sessions (not published in the rankings).": "Zeit für jede Wiedererkennungsantwort. 6 s sind der Standard; 10 s sind ein zugänglicher Modus mit eigener Aufgabenversion: Ergebnisse und Dauer werden gekennzeichnet und nie mit 6-s-Sitzungen zusammengefasst (nicht im Ranking veröffentlicht).",
    // >>> b3:21
    // <<< b3:21
    // >>> b3:22a
    // <<< b3:22a
    // >>> b3:22b
    // <<< b3:22b
    // >>> b3:23
    // <<< b3:23
    // >>> b3:24
    // <<< b3:24
    // >>> b3:25
    // <<< b3:25
    // >>> b3:26
    // <<< b3:26
    // >>> b3:27
    // <<< b3:27
    // >>> b3:28
    // <<< b3:28
    // >>> b3:29
    // <<< b3:29
    // >>> b3:30
    // <<< b3:30
    // >>> b4:31
    // <<< b4:31
    // >>> b4:32
    // <<< b4:32
    // >>> b4:33
    // <<< b4:33
    // >>> b4:34
    // <<< b4:34
    // >>> b4:35
    // <<< b4:35
    // >>> b4:36
    // <<< b4:36
    // >>> b4:37
    // <<< b4:37
    // >>> b4:38
    // <<< b4:38
    // >>> b4:39
    // <<< b4:39
    // >>> b4:40
    // <<< b4:40
    // >>> b4:41
    // <<< b4:41
    // >>> b4:42
    // <<< b4:42
    // >>> b5:43
    // <<< b5:43
    // >>> b5:44
    // <<< b5:44
    // >>> b5:45
    // <<< b5:45
    // >>> b5:46
    // <<< b5:46
    // >>> b5:47
    // <<< b5:47
    // >>> b6:48
    // <<< b6:48
    // >>> b6:49
    // <<< b6:49
    // >>> b6:50
    // <<< b6:50
    // >>> b6:51
    // <<< b6:51
    // >>> b6:52
    // <<< b6:52
    // >>> b6:53
    // <<< b6:53
    // >>> b6:54
    // <<< b6:54
    // >>> b6:55
    // <<< b6:55
    "Every run compares two colours with a larger number of colours. 6 is the standard. With 4 the task is less frustrating and should still show a clear difference to two colours. A session with 4 is evaluated on its own and is not listed in the rankings.":
        "Jeder Durchlauf vergleicht zwei Farben mit einer größeren Anzahl von Farben. 6 ist der Standard. Mit 4 ist die Aufgabe weniger frustrierend und sollte trotzdem einen klaren Unterschied zu zwei Farben zeigen. Eine Sitzung mit 4 wird für sich ausgewertet und erscheint nicht in den Rankings.",
    "The scored fields in each of the two parts (feature and conjunction). Each part also has a practice field, and a field ended by a wrong press is replaced, at most twice per part. 4 fields per part take about 3 minutes, 10 about 6.": "Die gewerteten Felder in jedem der beiden Teile (Merkmal und Konjunktion). Jeder Teil hat außerdem ein Übungsfeld, und ein Feld, das mit einer falschen Form endet, wird ersetzt, höchstens zweimal pro Teil. 4 Felder pro Teil dauern etwa 3 Minuten, 10 etwa 6.",
}

// v0.21.0: the names of the options of choice settings (drop-down on the
// create page), by their English name; the number stays the stored value
const configOptionTranslationsDe = {
    "After errors": "Nach Fehlern",
    "Practice only": "Nur in der Übung",
    Ask: "Fragen",
    Skip: "Nicht fragen",
    "Two per length": "Zwei je Länge",
    "One per length (older)": "Eine je Länge (bisher)",
    Included: "Enthalten",
    "Left out": "Weggelassen",
    Balanced: "Ausgeglichen",
    "Forward first": "Vorwärts zuerst",
    "Backward first": "Rückwärts zuerst",
    None: "Keine",
    "Every student": "Alle Studierenden",
    "Half of the class": "Hälfte der Klasse",
    "3 × 4 field": "Feld 3 × 4",
    "3 × 3 field": "Feld 3 × 3",
    "Movable marker": "Verschiebbare Markierung",
    "First tap counts": "Erste Eingabe zählt",
    "Tall field": "Hohes Feld",
    "Wide field": "Breites Feld",
    "Targets open at the top": "Ziele oben offen",
    "Targets closed": "Ziele geschlossen",
    "No practice board": "Kein Übungsbrett",
    "Four circles": "Vier Kreise",
    "Six circles": "Sechs Kreise",
    "Eight circles": "Acht Kreise",
    // 1.2 (v0.29.0): Posner cueing's cue type
    "Peripheral (flash)": "Peripher (Aufblinken)",
    "Central (arrow)": "Zentral (Pfeil)"
}

const buttonLabelTranslationsDe = {
    Up: "Oben",
    Down: "Unten",
    Absent: "Nicht vorhanden",
    Positive: "Positiv",
    Negative: "Negativ",
    Word: "Wort",
    Nonword: "Nichtwort",
    Blue: "Blau",
    Different: "Verschieden",
    Even: "Gerade",
    "Go / Right": "Go / Rechts",
    H: "H",
    "Lane 1": "Bahn 1",
    "Lane 2": "Bahn 2",
    "Lane 3": "Bahn 3",
    "Lane 4": "Bahn 4",
    Left: "Links",
    "Left / Blue": "Links / Blau",
    "Left Longer": "Links länger",
    Match: "Gleich",
    "Consonant / Even": "Konsonant / Gerade",
    Mirror: "Spiegelbild",
    "No Match": "Nicht gleich",
    Noise: "Rauschen",
    Normal: "Normal",
    Odd: "Ungerade",
    "Vowel / Odd": "Vokal / Ungerade",
    Present: "Vorhanden",
    Red: "Rot",
    Respond: "Reagieren",
    Right: "Rechts",
    "Right / Green": "Rechts / Grün",
    "Right Longer": "Rechts länger",
    S: "S",
    Same: "Gleich",
    Signal: "Signal",
    "Stem Left": "Stiel links",
    "Stem Right": "Stiel rechts",
    "Target Left": "Ziel links",
    "Target Right": "Ziel rechts",
    // >>> b3:21
    // <<< b3:21
    // >>> b3:22a
    // <<< b3:22a
    // >>> b3:22b
    // <<< b3:22b
    // >>> b3:23
    // <<< b3:23
    // >>> b3:24
    // <<< b3:24
    // >>> b3:25
    // <<< b3:25
    // >>> b3:26
    // <<< b3:26
    // >>> b3:27
    // <<< b3:27
    // >>> b3:28
    // <<< b3:28
    // >>> b3:29
    // <<< b3:29
    // >>> b3:30
    // <<< b3:30
    // >>> b4:31
    // <<< b4:31
    // >>> b4:32
    // <<< b4:32
    // >>> b4:33
    // <<< b4:33
    // >>> b4:34
    // <<< b4:34
    // >>> b4:35
    // <<< b4:35
    // >>> b4:36
    // <<< b4:36
    // >>> b4:37
    // <<< b4:37
    // >>> b4:38
    // <<< b4:38
    // >>> b4:39
    // <<< b4:39
    // >>> b4:40
    // <<< b4:40
    // >>> b4:41
    // <<< b4:41
    // >>> b4:42
    // <<< b4:42
    // >>> b5:43
    // <<< b5:43
    // >>> b5:44
    // <<< b5:44
    // >>> b5:45
    // <<< b5:45
    // >>> b5:46
    // <<< b5:46
    // >>> b5:47
    // <<< b5:47
    // >>> b6:48
    // <<< b6:48
    // >>> b6:49
    // <<< b6:49
    // >>> b6:50
    // <<< b6:50
    // >>> b6:51
    // <<< b6:51
    // >>> b6:52
    // <<< b6:52
    // >>> b6:53
    // <<< b6:53
    // >>> b6:54
    // <<< b6:54
    // >>> b6:55
    // <<< b6:55
}

const distributionTranslationsDe = {
    "Approx. SSRT (ms)": "Ca. SSRT (ms)",
    "Blink Magnitude (%)": "Blink-Magnitude (%)",
    "Capacity K": "Kapazität K",
    "Choice Cost (ms)": "Wahlkosten (ms)",
    "Combined Span": "Kombinierte Spanne",
    "Forward Span": "Vorwärtsspanne",
    "Conflict Cost (ms)": "Konfliktkosten (ms)",
    "Correct Count": "Anzahl korrekt",
    "Cueing Effect (ms)": "Cueing-Effekt (ms)",
    "Disruption Cost (ms)": "Störungskosten (ms)",
    "Flanker Effect (ms)": "Flanker-Effekt (ms)",
    "Gap Effect (ms/item)": "Gap-Effekt (ms/Item)",
    "Global Precedence (ms)": "Globalitätsvorsprung (ms)",
    "IOR Effect (ms)": "IOR-Effekt (ms)",
    "Illusion Bias (%)": "Illusionsbias (%)",
    "Illusion Strength (%)": "Illusionsstärke (%)",
    "Lapses (RT ≥ 500 ms)": "Aussetzer (RT ≥ 500 ms)",
    "Mean Span": "Mittlere Spanne",
    "Median RT (ms)": "Median RT (ms)",
    "Mixed Cost (ms)": "Mischkosten (ms)",
    "Name Cost (ms)": "Namenskosten (ms)",
    "Negative Priming (ms)": "Negatives Priming (ms)",
    "Quality Cost (ms)": "Qualitätskosten (ms)",
    "Redundancy Gain (ms)": "Redundanzgewinn (ms)",
    "Equivalence delay": "Gleichwertigkeitszeit",
    "Contingency effect": "Kontingenzeffekt",
    "Words recalled (%)": "Erinnerte Wörter (%)",
    "Rating difference, large minus small (pts)": "Unterschied der Einschätzungen, groß minus klein (Pkt.)",
    "Additional deviation with 6 colours (°)": "Zusätzliche Abweichung bei 6 Farben (°)",
    "Priming effect": "Primingeffekt",
    "Rotation Slope (ms/deg)": "Rotationssteigung (ms/Grad)",
    "Sensitivity Slope": "Sensitivitätssteigung",
    "Sensitivity d'": "Sensitivität d'",
    "Simon Effect (ms)": "Simon-Effekt (ms)",
    "Spatial Effect (ms)": "Raumeffekt (ms)",
    "Stroop Effect (ms)": "Stroop-Effekt (ms)",
    "Switch Cost (ms)": "Switch-Kosten (ms)",
    "Total Errors": "Fehler gesamt",
    "d-prime": "d-prime",
    // >>> b3:21
    // <<< b3:21
    // >>> b3:22a
    // <<< b3:22a
    // >>> b3:22b
    // <<< b3:22b
    // >>> b3:23
    // <<< b3:23
    // >>> b3:24
    // <<< b3:24
    // >>> b3:25
    // <<< b3:25
    // >>> b3:26
    // <<< b3:26
    // >>> b3:27
    // <<< b3:27
    // >>> b3:28
    // <<< b3:28
    // >>> b3:29
    "False recognitions: office-typical − unusual missing objects (points)": "Falsche Wiedererkennungen: bürotypische − ungewöhnliche fehlende Gegenstände (Punkte)",
    // <<< b3:29
    // >>> b3:30
    // <<< b3:30
    // >>> b4:31
    // <<< b4:31
    // >>> b4:32
    // <<< b4:32
    // >>> b4:33
    // <<< b4:33
    // >>> b4:34
    // <<< b4:34
    // >>> b4:35
    // <<< b4:35
    // >>> b4:36
    // <<< b4:36
    // >>> b4:37
    // <<< b4:37
    // >>> b4:38
    "Negative minus tool words, recalled (points)": "Negativ minus Werkzeugwörter, erinnert (Punkte)",
    // <<< b4:38
    // >>> b4:39
    // <<< b4:39
    // >>> b4:40
    // <<< b4:40
    // >>> b4:41
    // <<< b4:41
    // >>> b4:42
    // <<< b4:42
    // >>> b5:43
    "Retroactive interference: list 1 only minus both lists (points)": "Rückwirkende Störung: nur Liste 1 minus beide Listen (Punkte)",
    // <<< b5:43
    // >>> b5:44
    "Comparison words minus unpractised words of practised categories, recalled (points)": "Vergleichswörter minus nicht geübte Wörter geübter Kategorien, erinnert (Punkte)",
    // <<< b5:44
    // >>> b5:45
    // <<< b5:45
    // >>> b5:46
    // <<< b5:46
    // >>> b5:47
    // <<< b5:47
    // >>> b6:48
    // <<< b6:48
    // >>> b6:49
    // <<< b6:49
    // >>> b6:50
    // <<< b6:50
    // >>> b6:51
    // <<< b6:51
    // >>> b6:52
    // <<< b6:52
    // >>> b6:53
    // <<< b6:53
    // >>> b6:54
    // <<< b6:54
    // >>> b6:55
    // <<< b6:55
    "Runs per field: feature minus conjunction": "Läufe pro Feld: Merkmal minus Konjunktion",
}

const defaultMobileHintsDe = {
    sharedPad: "Nutze im Querformat die linke und rechte Seitentaste oder die passenden Tastaturtasten aus den Instruktionen.",
    singlePad: "Halte dein Telefon im Querformat und tippe auf eine der beiden Seitentasten, sobald der Reiz erscheint.",
    taskUiButtons: "Nutze im Querformat die Touch-Steuerung der Aufgabe oder passende Tastaturtasten, falls du eine Tastatur hast.",
    taskUiTargets: "Nutze im Querformat die direkten Touch-Ziele der Aufgabe oder auf dem Desktop ein Zeigegerät."
}

const metaTranslationsDe = {
    delay_discounting: {
        displayName: "Zeitliche Diskontierung",
        description: "Geld jetzt oder später: fünf anpassende Entscheidungen",
        mobileTouchHint: "Tippe auf die Möglichkeit, die du bevorzugst, und bestätige. Hochformat ist in Ordnung."
    },
    contingency_learning: {
        displayName: "Farben schnell erkennen",
        instructorName: "Farb-Wort-Kontingenzlernen",
        description: "Ordne die Schriftfarbe möglichst schnell der passenden Taste oder Fläche zu",
        mobileTouchHint: "Tippe auf die Farbfläche, die zur Schriftfarbe passt."
    },
    serial_position: {
        displayName: "Wörter merken",
        instructorName: "Serielle Position: freier Wortabruf",
        description: "Wortlisten, Wort für Wort gezeigt und in beliebiger Reihenfolge abgerufen",
        mobileTouchHint: "Tippe jedes erinnerte Wort ein und tippe auf Hinzufügen. Hochformat ist in Ordnung."
    },
    representativeness: {
        displayName: "Vier kurze Urteilsfragen",
        instructorName: "Repräsentativität: Konjunktion und Basisraten",
        description: "Vier erfundene Kurzfälle: zwei Aussagenvergleiche, zwei Wahrscheinlichkeiten in Prozent",
        mobileTouchHint: "Tippe auf eine Aussage oder gib eine Prozentzahl mit der Tastatur ein. Hochformat ist in Ordnung.",
        distribution: "Gültige Antworten (von 4)"
    },
    anchoring: {
        displayName: "Vier Schätzfragen",
        instructorName: "Ankereffekt",
        description: "Vier Wissensfragen, jeweils als ganzzahlige Schätzung beantwortet",
        mobileTouchHint: "Tippe auf eine Antwort und gib dann deine Schätzung mit der Tastatur ein. Hochformat ist in Ordnung.",
        distribution: "Gültige Schätzungen (von 4)"
    },
    framing: {
        displayName: "Eine Entscheidung über zwei Programme",
        instructorName: "Framing bei einer Risikoentscheidung",
        description: "Eine Entscheidung zwischen zwei Hilfsprogrammen für eine erfundene Situation",
        mobileTouchHint: "Tippe auf das Programm, das du bevorzugst, und bestätige. Hochformat ist in Ordnung.",
        distribution: "Riskante Option gewählt (%)"
    },
    font_size_jol: {
        displayName: "Wörter lernen und einschätzen",
        instructorName: "Metagedächtnis-Illusion: Schriftgröße",
        description: "24 Wörter einzeln: Nach jedem schätzt du, wie wahrscheinlich du es dir merkst; danach tippst du die erinnerten Wörter ein",
        mobileTouchHint: "Tippe nach jedem Wort auf einen Wert und tippe danach die erinnerten Wörter ein. Hochformat ist in Ordnung. Die Aufgabe hält den Bildschirm an, wo der Browser das erlaubt; sperrt sich dein Handy trotzdem, gilt der Durchlauf als unterbrochen."
    },
    color_report: {
        displayName: "Farben im Gedächtnis",
        instructorName: "Kontinuierlicher Farbbericht: zwei oder sechs Farben",
        description: "Merke dir zwei oder sechs farbige Quadrate und wähle danach die Farbe einer markierten Position auf einem Farbrad",
        mobileTouchHint: "Tippe oder ziehe auf dem Farbrad und tippe dann auf „Farbe bestätigen“. Hochformat ist in Ordnung; halte das Gerät ruhig, solange die Farben zu sehen sind."
    },
    transitive_inference: {
        displayName: "Eine Rangfolge entdecken",
        instructorName: "Transitives Schlussfolgern: eine Rangfolge erschließen",
        description: "Sechs Fantasienamen bilden eine feste Rangfolge; lerne, welcher von zwei Namen höher steht",
        mobileTouchHint: "Tippe auf die Karte mit dem Namen, der höher steht. Hochformat ist in Ordnung. Lass die Seite bis zum Ende des Tests im Vordergrund.",
        distribution: "Ungeübte innere Paare: Genauigkeit der Personen mit erreichtem Lernkriterium (%)"
    },
    sperling_partial_report: {
        displayName: "Buchstaben kurz sehen",
        instructorName: "Sperling-Teilbericht: Hinweisverzögerung",
        description: "Ein Buchstabenfeld erscheint sehr kurz; danach zeigt ein Pfeil, welche Zeile du eingeben sollst",
        mobileTouchHint: "Tippe die Buchstaben der markierten Zeile auf dem Tastenfeld und dann auf „Zeile bestätigen“. Hochformat ist in Ordnung; lege das Gerät so ab, dass es ruhig liegt.",
        distribution: "Vorteil des sofortigen Hinweises (Prozentpunkte)"
    },
    drm_false_recognition: {
        displayName: "Wörter wiedererkennen",
        instructorName: "DRM: Semantische Wortlisten und falsches Wiedererkennen",
        description: "Zwei kurze Wortlisten lernen und danach bei einzelnen Wörtern entscheiden, ob sie darin vorkamen",
        mobileTouchHint: "Tippe unter jedem Wort auf „Gesehen“ oder „Nicht gesehen“. Hochformat ist in Ordnung. Lass die Seite im Vordergrund, solange die Wortlisten laufen. Während der Listen bleibt der Bildschirm an, wo der Browser das erlaubt.",
        distribution: "Themenwörter als gesehen bewertet: Thema gelernt − nicht gelernt (Punkte)"
    },
    affect_misattribution: {
        displayName: "Zeichen beurteilen",
        instructorName: "Affect Misattribution Procedure (AMP)",
        description: "Beurteile unbekannte Zeichen als eher angenehm oder eher unangenehm",
        mobileTouchHint: "Tippe auf eines der beiden Antwortfelder unter dem Bildrahmen, sobald das schwarz-weiße Muster erscheint. Hochformat ist in Ordnung.",
        distribution: "Unterschied angenehmer Urteile: positives − negatives Foto (Punkte)",
        // the specification's content note
        contentNote: "Die Aufgabe enthält angenehme und unangenehme Alltags-, Tier- und Naturbilder."
    },
    gabor_contrast: {
        displayName: "Streifen erkennen",
        instructorName: "Gabor-Muster: Kontrast und Erkennbarkeit",
        description: "Entscheide, in welche Richtung die Streifen geneigt waren.",
        mobileTouchHint: "Tippe nach jedem Muster auf eine der beiden Antwortflächen unter dem grauen Feld. Am besten im Hochformat; lege das Gerät so ab, dass es ruhig liegt.",
        distribution: "Richtige Antworten, Mittel der sechs Kontraststufen (%)"
    },
    truth_effect: {
        displayName: "Aussagen beurteilen",
        instructorName: "Wahrheitseffekt: Wiederholung und Glaubwürdigkeit",
        description: "Kurze Aussagen zur Astronomie lesen und später beurteilen",
        mobileTouchHint: "Tippe bei jeder Aussage auf eine der Antwortflächen. Hochformat ist in Ordnung.",
        distribution: "Wahrheitseffekt, falsche Aussagen: wiederholt − neu (Skalenpunkte)"
    },
    iat_flowers_insects: {
        displayName: "Wörter zuordnen",
        instructorName: "IAT: Blumen und Insekten",
        description: "Ordne Wörter möglichst schnell und genau der linken oder rechten Seite zu; die Kategorien wechseln zwischen den Abschnitten",
        mobileTouchHint: "Halte dein Handy quer: Die beiden Seitenflächen zeigen die Kategorien des aktuellen Abschnitts.",
        distribution: "D-Wert"
    },
    affective_priming: {
        displayName: "Wörter einordnen",
        instructorName: "Affektives / evaluatives Priming",
        description: "Ordne das zweite von zwei Wörtern schnell und genau als positiv oder negativ ein",
        mobileTouchHint: "Halte dein Handy quer: Die beiden Seitenflächen zeigen die zwei Kategorien.",
        distribution: "Evaluativer Primingeffekt"
    },
    semantic_priming: {
        displayName: "Wort oder Nichtwort?",
        instructorName: "Semantisches Priming: lexikalische Entscheidung",
        description: "Entscheide schnell, ob die zweite von zwei Zeichenfolgen ein echtes Wort der Aufgabensprache ist",
        mobileTouchHint: "Halte dein Handy quer: Die linke Fläche bedeutet Wort, die rechte Nichtwort."
    },
    stroop_short: { displayName: "Klassischer Stroop (2 Farben)", description: "Farbe-Wort-Interferenzaufgabe" },
    flanker: { displayName: "Eriksen-Flanker-Aufgabe", description: "Richtungskongruenzaufgabe" },
    visual_search_2afc: { displayName: "Visuelle Suche (Merkmal vs. Konjunktion)", description: "2AFC-Aufgabe mit Set-Size-Effekt" },
    simon: { displayName: "Simon-Aufgabe", description: "Reiz-Reaktions-Kompatibilität" },
    posner_cueing: { displayName: "Räumliche Aufmerksamkeit (Posner-Cueing)", description: "Räumliches Cueing: ein peripheres Aufblinken oder ein zentraler Pfeil, ein Dreieck zum Klassifizieren, SOA einstellbar" },
    popout_search: { displayName: "Visuelle Suche (vorhanden/nicht vorhanden)", description: "Merkmals- vs. Konjunktionssuche mit Durchgängen ohne Ziel" },
    location_probability: {
        displayName: "Buchstabensuche",
        instructorName: "Lernen von Ortswahrscheinlichkeiten",
        description: "Finde das gedrehte T unter den Ls",
        distribution: "Vorteil häufiges Viertel, Teil 1 (ms)"
    },
    change_detection: { displayName: "Veränderungsentdeckung (Arbeitsgedächtnis)", description: "Visuelle Arbeitsgedächtniskapazität" },
    signal_detection: { displayName: "Signalentdeckung", description: "Perzeptuelle Sensitivität (d')" },
    attentional_blink: {
        displayName: "Aufmerksamkeits-Blink",
        description: "Zeitliche Grenzen der Aufmerksamkeit",
        mobileTouchHint: "Nutze nach jedem RSVP-Strom im Querformat die Bildschirmtastatur 2-9, um die erste und zweite gesehene Ziffer einzugeben."
    },
    motion_decision: { displayName: "Random-Dot-Motion (RDK)", description: "Perzeptuelle Evidenzakkumulation" },
    navon_global_local: { displayName: "Global vs. Lokal (Navon)", description: "Hierarchische Buchstabenverarbeitung" },
    spatial_working_memory: {
        displayName: "Räumliches Arbeitsgedächtnis (Corsi)",
        description: "Sequenzielle visuell-räumliche Kapazität",
        mobileTouchHint: "Beobachte die aufleuchtende Sequenz und tippe die Quadrate anschließend in derselben Reihenfolge an. Hochformat funktioniert auf dem Telefon am besten."
    },
    mental_rotation_letters: { displayName: "Mentale Rotation (Buchstaben)", description: "2D-alphanumerische Rotation" },
    inhibition_of_return: { displayName: "Inhibition of Return (IOR)", description: "Exogenes Cueing: nicht-prädiktives Aufblinken, ein Dreieck zum Klassifizieren, SOA einstellbar" },
    task_switching: { displayName: "Aufgabenwechsel", description: "Kosten beim Wechsel zwischen Regeln" },
    n_back: { displayName: "N-Back-Aufgabe", description: "Aktualisierung und Überwachung im Arbeitsgedächtnis" },
    mueller_lyer: { displayName: "Mueller-Lyer-Illusion", description: "Perzeptueller Längenbias" },
    stop_signal: { displayName: "Stop-Signal-Aufgabe", description: "Reaktive Antwortinhibition" },
    attentional_network: { displayName: "Aufmerksamkeitsnetzwerk-Aufgabe", description: "Alerting, Orienting und Konflikt in einer Aufgabe" },
    digit_span: {
        displayName: "Ziffernspanne",
        description: "Vorwärts- und Rückwärts-Spanne des unmittelbaren Gedächtnisses",
        mobileTouchHint: "Halte dein Telefon aufrecht, gib jede Sequenz über die Bildschirmtastatur ein und tippe dann auf Absenden."
    },
    serial_reaction_time: {
        displayName: "Serial-Reaction-Time-Aufgabe",
        description: "Implizites Sequenzlernen",
        mobileTouchHint: "Nutze im Querformat die vier Bahntasten unter dem Reiz und tippe auf die Bahn, die aufleuchtet."
    },
    mental_rotation_objects: { displayName: "Mentale Rotation (3D-Objekte)", description: "Shepard-und-Metzler-Objekte" },
    negative_priming: { displayName: "Negatives Priming", description: "Auflösung von Distraktorinterferenz" },
    left_right: { displayName: "Links-Rechts-Aufgabe", description: "Wortbedeutung versus räumliche Position" },
    donders_response_types: { displayName: "Donders-Reaktionstypen", description: "Einfache, Go/No-Go- und Wahlreaktionsbedingungen" },
    stimulus_quality: { displayName: "Reizqualitäts-Aufgabe", description: "Perzeptuelle Degradation und Verarbeitungsgeschwindigkeit" },
    posner_letter_match: { displayName: "Posner-Buchstabenabgleich", description: "Buchstabenvergleich nach Namen: physische vs. Namensidentität" },
    hearts_and_flowers: { displayName: "Herzen und Blumen", description: "Kongruente, inkongruente und gemischte Regelblöcke" },
    psychomotor_vigilance: {
        displayName: "Psychomotorische Vigilanzaufgabe",
        description: "Aufrechterhaltene Bereitschaft mit unvorhersehbaren Vorintervallen",
        mobileTouchHint: "Halte dein Telefon im Querformat und tippe auf eine der beiden Seitentasten, sobald der Reiz erscheint."
    },
    redundant_target: {
        displayName: "Punkt-Reaktionsaufgabe",
        description: "Einfache Reaktionen auf einen oder zwei Punkte",
        mobileTouchHint: "Halte dein Telefon im Querformat und tippe immer mit dem Daumen deiner dominanten Hand auf dieselbe Seitentaste, sobald ein Punkt erscheint."
    },
    rapid_visual_processing: { displayName: "Schnelle visuelle Verarbeitung", description: "Schnelle Ziffernströme mit Überwachung einer Zielsequenz" },
    symbol_digit_substitution: {
        displayName: "Symbol-Ziffern-Substitution",
        description: "Verarbeitungsgeschwindigkeit mit sichtbarer Codetabelle",
        mobileTouchHint: "Halte dein Telefon aufrecht, behalte die Codetabelle im Blick und nutze die Bildschirmtastatur 1-4 unter dem Symbol."
    },
    trail_making: {
        displayName: "Trail Making",
        description: "Sequenzielle visuelle Suche und alternierender Set-Wechsel",
        mobileTouchHint: "Tippe direkt auf das Brett und verbinde die Elemente in der geforderten Reihenfolge. Hochformat funktioniert auf dem Telefon am besten."
    },
    card_sorting: {
        displayName: "Karten-Sortieraufgabe",
        description: "Bildkarten nach einer verborgenen Regel sortieren, geleitet allein vom Feedback (nach Grant & Berg, 1948)",
        mobileTouchHint: "Tippe auf eine der vier Schlüsselkarten, um die Karte zuzuordnen. Funktioniert im Hoch- und im Querformat."
    },
    // >>> b3:21
    false_consensus: {
        displayName: "Entscheiden und einschätzen",
        instructorName: "False-Consensus-Effekt: angenommene Ähnlichkeit",
        description: "Vier kurze Fragen zu deinen Vorlieben, jeweils mit einer Schätzung für deinen Kurs",
        mobileTouchHint: "Tippe auf A oder B und gib dann deine Schätzung mit der Tastatur ein. Hochformat ist in Ordnung.",
        distribution: "Gültige Paare (von 4)"
    },
    // <<< b3:21
    // >>> b3:22a
    allais_choices: {
        displayName: "Zwei Entscheidungen",
        instructorName: "Allais-Paradox: zwei Lotteriewahlen",
        description: "Zwei Entscheidungen zwischen vorgestellten Geldangeboten, nach einer Frage zu Gewinnchancen",
        mobileTouchHint: "Tippe auf ein Angebot oder eine der beiden anderen Antworten und dann auf „Entscheidung speichern“. Hochformat ist in Ordnung.",
        distribution: "Klassisches Muster A und D unter Personen mit zwei strikten Wahlen (%)"
    },
    // <<< b3:22a
    // >>> b3:22b
    repeated_pair_choices: {
        displayName: "Wiederholte Paarwahlen",
        instructorName: "Intransitivität: wiederholte Paarwahlen (nach Tversky, 1969)",
        description: "Vierzig Wahlen zwischen zwei vorgestellten Angeboten, die jeweils einen Geldbetrag oder sonst 0\u00a0€ liefern",
        mobileTouchHint: "Tippe auf ein Angebot oder auf eine der beiden anderen Antworten und speichere dann die Entscheidung. Hochformat ist in Ordnung.",
        distribution: "Personen mit mindestens einem gerichteten Kreis (unter Personen mit entscheidbarer Dreiergruppe, %)"
    },
    // <<< b3:22b
    // >>> b3:23
    mere_exposure: {
        displayName: "Formen ansehen",
        instructorName: "Mere-Exposure-Effekt: Wiederholung und Gefallen",
        description: "Eine kurze Folge abstrakter Formen ansehen und danach einige davon bewerten",
        mobileTouchHint: "Schau dir die Formen etwa eine Minute lang an, ohne den Bildschirm zu berühren; tippe danach für jede Form einen Wert von 1 bis 7 und „Bewertung speichern“. Hochformat ist in Ordnung. Während der Betrachtungsphase bleibt der Bildschirm an, wo der Browser es erlaubt.",
        distribution: "Gefallensunterschied: 8 − 0 vorherige Darbietungen (Skalenpunkte)"
    },
    // <<< b3:23
    // >>> b3:24
    ease_of_retrieval: {
        displayName: "Erinnern und einschätzen",
        instructorName: "Verfügbarkeitsheuristik: Leichtigkeit des Erinnerns",
        description: "Einige Alltagssituationen in kurzen Stichwörtern erinnern und danach zwei kurze Fragen beantworten",
        mobileTouchHint: "Tippe mit der Bildschirmtastatur in jedes Feld ein kurzes Stichwort und tippe danach auf jeder der beiden Skalen einen Wert an und speichere ihn. Hochformat ist in Ordnung.",
        distribution: "Momentane Selbsteinschätzung (1–7)"
    },
    // <<< b3:24
    // >>> b3:25
    visual_masking: {
        displayName: "Kurz gezeigte Formen erkennen",
        instructorName: "Visuelle Maskierung: Rückwärts-Mustermaske",
        description: "Ein T erscheint sehr kurz; wähle danach, in welche Richtung sein Querbalken zeigte",
        mobileTouchHint: "Tippe auf das Antwortfeld mit dem T, das du gesehen hast, sobald die vier Felder erscheinen. Hochformat ist in Ordnung; lege das Gerät so ab, dass es ruhig liegt.",
        distribution: "Maskierungseffekt: ohne Maske minus ISI 0 (Prozentpunkte)"
    },
    // <<< b3:25
    // >>> b3:26
    line_bisection: {
        displayName: "Die Mitte markieren",
        instructorName: "Linienhalbierung: Mitte und Seitenabweichung",
        description: "Markiere möglichst genau die Mitte waagerechter Linien",
        mobileTouchHint: "Tippe auf die Mitte jeder Linie, immer mit demselben Finger. Hochformat ist in Ordnung; halte das Gerät ruhig.",
        distribution: "Signierte Abweichung von der wahren Mitte (% der Linienlänge)"
    },
    // <<< b3:26
    // >>> b3:27
    weather_prediction: {
        displayName: "Wetter aus Hinweisen vorhersagen",
        instructorName: "Probabilistisches Kategorienlernen: Wettervorhersage",
        description: "Auf jedem Bildschirm erscheinen einige Karten; sage Sonne oder Regen voraus und lerne die Zusammenhänge aus der Rückmeldung",
        mobileTouchHint: "Tippe auf die Antwort Sonne oder Regen. Hochformat ist in Ordnung. Lass die Seite im Vordergrund und die Fenstergröße unverändert, bis die 112 Vorhersagen vorbei sind.",
        distribution: "Wahl der häufigeren Kategorie: Block 4 − Block 1 (Punkte)"
    },
    // <<< b3:27
    // >>> b3:28
    evaluative_conditioning: {
        // the specification's title
        displayName: "Namen und Eindrücke",
        instructorName: "Evaluative Konditionierung: Namen und Wortpaarungen",
        description: "Fantasienamen bewerten, Namen zusammen mit Wörtern ansehen und die Namen danach noch einmal bewerten",
        mobileTouchHint: "Tippe bei jedem Namen und Wort auf eine der sieben Schaltflächen. Hochformat ist in Ordnung. Lass die Seite im Vordergrund, solange Namen und Wörter gezeigt werden; während der Paarungen bleibt der Bildschirm an, wo der Browser das erlaubt.",
        distribution: "Veränderung der angenehm minus der unangenehm gepaarten Namen (Skalenpunkte)"
    },
    // <<< b3:28
    // >>> b3:29
    schema_scene_memory: {
        displayName: "Ein Raum und seine Gegenstände",
        instructorName: "Schemagetriebenes Szenengedächtnis: Was stand im Büro?",
        description: "Sieh dir einen Raum aufmerksam an. Anschließend folgen einige kurze Aufgaben.",
        mobileTouchHint: "Tippe auf die Schaltflächen auf dem Bildschirm. Hochformat ist in Ordnung; drehe ein kleines Handy ins Querformat, wenn die Größenprüfung darum bittet. Lass die Seite im Vordergrund, solange der Raum zu sehen ist. Der Bildschirm bleibt an, wo der Browser das erlaubt.",
        distribution: "Falsche Wiedererkennungen: bürotypische − ungewöhnliche fehlende Gegenstände (Punkte)"
    },
    // <<< b3:29
    // >>> b3:30
    endowment_hypothetical: {
        displayName: "Ein Gegenstand und sein Preis",
        instructorName: "Besitztumseffekt: hypothetische Preisurteile",
        description: "Ein Gegenstand in einer vorgestellten Situation und sein Preis; nichts wird wirklich gekauft oder verkauft",
        mobileTouchHint: "Tippe auf deine Antworten und gib den Betrag mit der Tastatur ein. Hochformat ist in Ordnung.",
        distribution: "Preis in Euro angegeben (%)"
    },
    // <<< b3:30
    // >>> b4:31
    cancellation_task: {
        displayName: "Kreise durchstreichen",
        instructorName: "Durchstreichaufgabe: Suchwege sichtbar machen",
        description: "Finde jeden Kreis, der oben offen ist, und tippe oder klicke ihn an",
        mobileTouchHint: "Tippe jeden Zielkreis einmal an; die Anleitung zeigt, welche Kreise die Ziele sind. Das ganze Feld muss sichtbar sein; drehe dein Handy bei einem breiten Feld ins Querformat.",
        distribution: "Trefferanteil (Mittel beider Felder, %)"
    },
    // <<< b4:31
    // >>> b4:32
    emotional_stroop: {
        displayName: "Wörter in Farbe",
        instructorName: "Emotionale Stroop-Aufgabe: Farben benennen",
        description: "Benenne die Schriftfarbe verschiedener Wörter und vergleiche die Antwortzeiten.",
        mobileTouchHint: "Tippe auf das Feld für die Schriftfarbe: Blau, Grün, Orange oder Violett. Hochformat ist in Ordnung.",
        distribution: "Negative minus neutrale Wörter (ms)",
        // the specification's sentence, verbatim (lower-case du)
        contentNote: "In dieser Aufgabe kommen auch unangenehme Wörter vor, zum Beispiel zu Gefahr und Verlust. Du kannst die Teilnahme jederzeit beenden."
    },
    // <<< b4:32
    // >>> b4:33
    emotional_attentional_blink: {
        // the owner's student name; the specification's title and content note
        displayName: "Zwei hervorgehobene Wörter",
        instructorName: "Emotionaler Attentional Blink: zweites Wortziel",
        description: "Wörter erscheinen schnell nacheinander; wähle danach die beiden hervorgehobenen",
        mobileTouchHint: "Tippe bei jeder der beiden Fragen auf das Wort, das du gesehen hast, oder auf „Weiß ich nicht“. Hochformat ist in Ordnung; lege das Gerät so ab, dass es ruhig liegt. Der Bildschirm bleibt an, wo der Browser das erlaubt.",
        distribution: "Negativ-emotional minus neutral bei Lag 3 (zweites Wort bei richtigem erstem Wort, Punkte)",
        contentNote: "Die Aufgabe enthält Wörter zu Angst, Konflikten und Schmerz. Du kannst sie überspringen."
    },
    // <<< b4:33
    // >>> b4:34
    valence_contingency: {
        // the specification's title
        displayName: "Wörter schnell zuordnen",
        instructorName: "Valenz-Kontingenzlernen: Vorhersagbare Wortkategorien",
        description: "Entscheide schnell, ob ein Wort etwas Angenehmes oder Unangenehmes bezeichnet; vor jedem Wort erscheint eine Buchstabenfolge",
        mobileTouchHint: "Tippe unten auf dem Bildschirm auf Angenehm oder Unangenehm. Hochformat ist in Ordnung. Lass die Seite im Vordergrund und die Fenstergröße unverändert, solange die Wörter gezeigt werden.",
        // the specification's main value
        distribution: "Zusätzliche Zeit bei seltenen Kombinationen (ms)"
    },
    // <<< b4:34
    // >>> b4:35
    classical_expectancy: {
        // the specification's title
        displayName: "Formen kündigen Ereignisse an",
        instructorName: "Klassische Konditionierung: differenzielles Erwartungslernen",
        description: "Zwei Formen erscheinen immer wieder; schätze jedes Mal, wie wahrscheinlich danach ein Stern folgt",
        mobileTouchHint: "Tippe innerhalb von 3 Sekunden auf einen der elf Werte. Hochformat ist in Ordnung. Lass die Seite während der 48 Durchgänge (etwa 4 Minuten) im Vordergrund und die Fenstergröße unverändert.",
        distribution: "Erwartungsunterschied CS+ − CS−, Durchgänge 17–32 (Punkte)"
    },
    // <<< b4:35
    // >>> b4:36
    operant_fixed_schedules: {
        displayName: "Punkte durch Handlungen",
        instructorName: "Operantes Lernen: feste Quote und festes Intervall",
        description: "Probiere zwei Maschinen aus: Drücke eine Taste oder eine Schaltfläche und sammle Spielpunkte",
        mobileTouchHint: "Tippe auf die Schaltfläche „Drücken“. Hochformat ist in Ordnung. Lass die Seite während der Runden zu 75 Sekunden im Vordergrund und das Fenster unverändert.",
        distribution: "Druckrate FR − FI (Drucke pro Minute)"
    },
    // <<< b4:36
    // >>> b4:37
    approach_avoidance_zoom: {
        displayName: "Wörter bewegen",
        instructorName: "Approach–Avoidance: Wort-Zoom-Adaptation",
        description: "Wörter mit zwei Tasten oder Antwortfeldern heranholen oder wegbewegen, nach einer Regel, die zwischen den Abschnitten wechselt",
        mobileTouchHint: "Tippe auf eines der beiden Bewegungsfelder unter dem Rahmen, sobald das Wort erscheint. Hochformat ist in Ordnung; bleib die ganze Aufgabe über beim Tippen.",
        distribution: "Zuordnungsunterschied: unpassende − passende Regel (ms)"
    },
    // <<< b4:37
    // >>> b4:38
    emotional_word_memory: {
        displayName: "Eine Wortliste merken",
        instructorName: "Emotionales Wortgedächtnis: Emotion und Zusammenhang",
        description: "Einzelne Wörter nacheinander, eine kurze Aufgabe mit Ziffern, dann die erinnerten Wörter eintippen",
        mobileTouchHint: "Sieh dir die Wörter an, tippe bei jeder Ziffer auf gerade oder ungerade und gib danach die erinnerten Wörter ein. Hochformat ist in Ordnung. Lass die Seite im Vordergrund, solange Wörter und Ziffern zu sehen sind. Der Bildschirm bleibt an, wo der Browser das erlaubt.",
        distribution: "Negativ minus Werkzeugwörter, erinnert (Punkte)",
        contentNote: "Einige Wörter beziehen sich auf Gefahr oder unangenehme Gefühle. Du kannst diese Aufgabe überspringen oder jederzeit beenden."
    },
    // <<< b4:38
    // >>> b4:39
    emotional_dot_probe: {
        displayName: "Zwei Wörter und ein Punkt",
        instructorName: "Emotionale Dot-Probe: eine Methodendemonstration",
        description: "Zwei Wörter erscheinen, dann ein Punkt: gib so schnell wie möglich an, ob er links oder rechts ist",
        mobileTouchHint: "Tippe auf die linke oder die rechte Antwortfläche, sobald der Punkt erscheint. Hochformat ist in Ordnung; halte das Gerät ruhig.",
        distribution: "Unterschied: Punkt am neutralen Wort minus Punkt am emotionalen Wort (ms)",
        // the specification's material note, verbatim
        contentNote: "Einige Wörter betreffen Angst, Konflikte und Schmerz. Du kannst die Aufgabe überspringen."
    },
    // <<< b4:39
    // >>> b4:40
    emotional_face_search: {
        displayName: "Ist das Gesicht dabei?",
        instructorName: "Emotionale Suche: schematische Gesichter",
        description: "Suche ein vorgegebenes Gesicht unter anderen Gesichtern und entscheide, ob es dabei ist",
        mobileTouchHint: "Tippe unter dem Feld auf „Vorhanden“ oder „Nicht vorhanden“; ein Tippen auf ein Gesicht bewirkt nichts. Hochformat ist in Ordnung; lege das Gerät so ab, dass es ruhig liegt.",
        distribution: "Suchunterschied freundlich − ärgerlich, Mittel aus 4 und 8 Gesichtern (ms)"
    },
    // <<< b4:40
    // >>> b4:41
    four_deck_learning: {
        displayName: "Vier Stapel",
        instructorName: "Vier Stapel: Lernen aus Gewinnen und Verlusten (IGT-Lehradaption)",
        description: "Wähle zwischen vier Stapeln und untersuche, wie du aus Gewinnen und Verlusten lernst.",
        mobileTouchHint: "Tippe auf einen der vier Stapel. Hochformat ist in Ordnung. Die Aufgabe dauert etwa 8–12 Minuten; lass die Seite im Vordergrund, solange die Rückmeldung läuft.",
        distribution: "Wahlen aus C und D: Block 5 − Block 1 (Prozentpunkte)"
    },
    // <<< b4:41
    // >>> b4:42
    discrimination_generalization: {
        // the specification's student title (owner) and instructor title
        displayName: "Ähnliche Formen, ähnliche Erwartungen",
        instructorName: "Diskrimination und Generalisierung: ähnliche Kreise beurteilen",
        description: "Beobachte, was nach den Kreisen geschieht, und schätze jedes Mal, wie wahrscheinlich ein Stern erscheint",
        mobileTouchHint: "Tippe bei jedem Kreis auf einen der elf Prozentwerte. Hochformat ist in Ordnung. Lass die Seite im Vordergrund und Fenstergröße und Zoom unverändert, bis der Test vorbei ist; der Bildschirm bleibt an, wo der Browser das erlaubt.",
        distribution: "Übertragung: nahe minus ferne neue Kreisgrößen (Punkte)"
    },
    // <<< b4:42
    // >>> b5:43
    paired_associate_interference: {
        // the specification's names and texts (lower-case du)
        displayName: "Wortpaare merken",
        instructorName: "Proaktive und retroaktive Interferenz: Wortpaare A–B, A–C",
        description: "Wortpaare nacheinander ansehen, danach zu einem Wort das zweite Wort eintippen",
        mobileTouchHint: "Sieh dir die Wortpaare an und tippe danach zu jedem ersten Wort das zweite ein. Halte das Telefon bitte hochkant. Lass die Seite im Vordergrund, solange die Paare zu sehen sind. Der Bildschirm bleibt an, wo der Browser es erlaubt.",
        distribution: "Rückwirkende Störung: nur Liste 1 minus beide Listen (Punkte)"
    },
    // <<< b5:43
    // >>> b5:44
    retrieval_induced_forgetting: {
        // the specification's student title (owner, F1), instructor title and short description
        displayName: "Kategorien und Beispiele",
        instructorName: "Abrufinduziertes Vergessen (Retrieval-Induced Forgetting)",
        description: "Paare aus Kategorie und Beispiel merken und später zu Kategorie und Anfangsbuchstabe das Beispiel eintippen",
        mobileTouchHint: "Tippe die Wörter mit der Bildschirmtastatur ein; Enter oder „Weiter“ schickt die Antwort ab. Hochformat ist in Ordnung. Lass die Seite im Vordergrund, solange die Paare zu sehen sind. Der Bildschirm bleibt an, wo der Browser das erlaubt.",
        distribution: "Vergleichswörter minus nicht geübte Wörter geübter Kategorien, erinnert (Punkte)"
    },
    // <<< b5:44
    // >>> b5:45
    wason_selection: {
        displayName: "Vier Karten, eine Regel",
        instructorName: "Wason-Wahlaufgabe: Buchstabenregel und Getränkeregel",
        description: "Zwei Regeln mit je vier Karten: Welche Karten müsste man umdrehen?",
        mobileTouchHint: "Tippe die Karten an, die du wählen möchtest, und dann auf „Auswahl speichern“. Hochformat ist in Ordnung.",
        distribution: "Buchstabenregel richtig gelöst (%)"
    },
    // <<< b5:45
    // >>> b5:46
    psychological_refractory_period: {
        // the specification's student title, instructor name and catalogue line
        displayName: "Form und Pfeil",
        instructorName: "Psychologische Refraktärperiode (PRP): zwei Aufgaben kurz nacheinander",
        description: "Zwei Zeichen erscheinen kurz nacheinander; beantworte beide in der richtigen Reihenfolge.",
        mobileTouchHint: "Halte das Handy im Hochformat mit beiden Händen: linker Daumen für Kreis oder Quadrat, rechter Daumen für die Pfeile.",
        distribution: "PRP-Effekt: Pfeil bei 50\u00a0ms minus bei 950\u00a0ms Abstand (ms)"
    },
    // <<< b5:46
    // >>> b5:47
    habituation_sensitisation: {
        displayName: "Wohin zeigt der Pfeil?",
        instructorName: "Habituation und Sensitivierung: Ablenkung durch eine wiederholte Form",
        description: "In der Mitte erscheint kurz ein Pfeil: Gib so schnell wie möglich an, wohin er zeigt.",
        mobileTouchHint: "Tippe auf das linke oder rechte Feld unter dem Bild, sobald der Pfeil erscheint. Hochformat ist in Ordnung; halte das Gerät ruhig.",
        distribution: "Abnahme der Verlangsamung, Abschnitt 1 − 4 (ms)",
        // the specification's material note, verbatim
        contentNote: "Im letzten Teil erscheint einige Male kurz eine große dunkle Fläche (ein einzelner Wechsel, kein Flackern). Du kannst die Aufgabe überspringen."
    },
    // <<< b5:47
    // >>> b6:48
    risky_lotteries: {
        displayName: "Entscheidungen über Geld",
        instructorName: "Riskante Lotterien: Risikoaversion und Reflexionseffekt",
        description: "Vierzehn Entscheidungen zwischen zwei vorgestellten Geldangeboten, nach einer Frage zu Wahrscheinlichkeiten",
        mobileTouchHint: "Tippe auf ein Angebot und dann auf „Entscheidung speichern“. Hochformat ist in Ordnung.",
        distribution: "Lotterie gewählt: Verluste minus Gewinne (Punkte)"
    },
    // <<< b6:48
    // >>> b6:49
    mouselab_search: {
        displayName: "Ein Zimmer aussuchen",
        instructorName: "Multiattributive Entscheidungen mit Informationssuche (Mouselab)",
        description: "Vier Entscheidungen zwischen Zimmern, deren Angaben du einzeln aufdeckst",
        mobileTouchHint: "Tippe auf ein graues Feld, um es aufzudecken, wähle dann ein Zimmer und tippe auf „Wahl speichern“. Halte das Handy hochkant.",
        distribution: "Anteil geöffneter Felder: 5 Zimmer minus 2 Zimmer (Prozentpunkte)"
    },
    // <<< b6:49
    // >>> b6:50
    oddball: {
        // the specification's student title, instructor name and catalogue line
        displayName: "Quadrat oder Raute?",
        instructorName: "Oddball-Aufgabe: seltene und häufige Formen",
        description: "In der Mitte erscheint eine Form: Gib so schnell wie möglich an, ob es ein Quadrat oder eine Raute ist.",
        mobileTouchHint: "Tippe auf das linke Feld für das Quadrat und auf das rechte für die Raute, sobald die Form erscheint. Halte das Handy aufrecht mit beiden Händen und lass über jedem Feld einen Daumen bereit.",
        distribution: "Seltene minus häufige Form (ms)"
    },
    // <<< b6:50
    // >>> b6:51
    response_priming: {
        // the specification's student title, instructor name and catalogue line
        displayName: "Pfeile und Muster",
        instructorName: "Response Priming mit Pfeilen: sichtbare und maskierte Primes",
        description: "Ein kleiner Pfeil blitzt kurz auf, dann folgt ein großer: Gib so schnell wie möglich an, wohin der große Pfeil zeigt.",
        mobileTouchHint: "Tippe auf das linke oder rechte Feld unter dem Bild, sobald der große Pfeil erscheint. Schau dabei auf die Mitte. Hochformat ist in Ordnung; halte das Gerät ruhig.",
        distribution: "Priming-Effekt, Muster mit großem Pfeil: Gegenrichtung minus gleiche Richtung (ms)"
    },
    // <<< b6:51
    // >>> b6:52
    prior_entry: {
        // the specification's student title, instructor name and catalogue line
        displayName: "Zuerst oder gleichzeitig?",
        instructorName: "Prior Entry: Reihenfolge- vs. Gleichzeitigkeitsurteile",
        description: "Zwei Formen erscheinen kurz nacheinander oder gleichzeitig; gib an, welche zuerst kam oder ob beide gleichzeitig kamen.",
        mobileTouchHint: "Halte das Handy im Hochformat und ruhig; tippe auf die beiden Felder unter den Kästchen.",
        distribution: "Verschiebung zugunsten der markierten Form im Reihenfolgeurteil (ms)"
    },
    // <<< b6:52
    // >>> b6:53
    counting_bounces: {
        displayName: "Abpraller zählen",
        instructorName: "Unaufmerksamkeitsblindheit: das unerwartete Kreuz",
        description: "Bewegte Formen beobachten und zählen, wie oft die einer Farbe den Rand berühren",
        mobileTouchHint: "Schau auf das Feld und zähle im Kopf; tippe nach jeder Runde die Zahl ein. Hochformat ist in Ordnung.",
        distribution: "Kreuz bemerkt (%)"
    },
    // <<< b6:53
    // >>> b6:54
    change_blindness: {
        // the specification's student title, instructor name and catalogue line
        displayName: "Was verändert sich?",
        instructorName: "Veränderungsblindheit: Flicker-Paradigma mit und ohne Leerbild",
        description: "Bilder wechseln mit einer veränderten Fassung ab: Finde, was sich verändert.",
        mobileTouchHint: "Tippe auf „Gefunden“ unter dem Bild, sobald du die Veränderung siehst, dann auf das Feld, in dem sie war, und bestätige. Am besten im Hochformat.",
        distribution: "Suchzeit mit minus ohne Leerbild (s)",
        // the specification's material note, verbatim
        contentNote: "Bei dieser Aufgabe wechseln Bilder etwa zweieinhalbmal pro Sekunde mit einer grauen Fläche ab, sodass sie flackern. Wenn dir flackernde Bilder unangenehm sind oder du empfindlich auf flackerndes Licht reagierst, überspringe die Aufgabe. Du kannst jederzeit „Aufgabe beenden“ wählen; das Flackern stoppt sofort."
    },
    // <<< b6:54
    // >>> b6:55
    snarc: {
        // the specification's student title, instructor name and catalogue line
        displayName: "Gerade oder ungerade?",
        instructorName: "SNARC-Effekt: Zahlen und Raum im Paritätsurteil",
        description: "Ziffern erscheinen einzeln: Entscheide so schnell wie möglich, ob sie gerade oder ungerade sind.",
        mobileTouchHint: "Halte das Handy im Hochformat mit beiden Händen: linker Daumen für das linke Feld, rechter Daumen für das rechte.",
        distribution: "SNARC-Steigung (ms je Zahlenschritt)"
    },
    // <<< b6:55
    visual_foraging: {
        displayName: "Ziele einsammeln",
        instructorName: "Visuelles Foraging",
        description: "Tippe oder klicke auf einem Feld mit farbigen Formen so schnell wie möglich alle Ziele an.",
        mobileTouchHint: "Tippe jedes Ziel einmal mit einem Finger an; vor jedem Teil zeigt ein Bildschirm, welche Formen die Ziele sind. Halte das Handy im Hochformat: Das ganze Feld muss sichtbar sein.",
        distribution: "Läufe pro Feld: Merkmal minus Konjunktion"
    },
}

const libraryTranslationsDe = {
    delay_discounting: {
        studentAction: "Studierende wählen fünfmal zwischen 500 € jetzt und 1.000 € nach einer Wartezeit. Die Wartezeit passt sich jeder Antwort an und grenzt ein, ab welcher Wartezeit beide Beträge für sie gleich viel wert sind.",
        principle: "Entscheidungen zwischen einem kleineren Betrag jetzt und einem größeren Betrag später.",
        projectorOutput: "Die Klassenverteilung der Gleichwertigkeitszeiten (die Wartezeit, ab der 1.000 € später so viel wert sind wie 500 € jetzt) mit der mittleren Wartezeit; dazu, wie oft der spätere Betrag gewählt wurde, wie viele ihn bei der ersten Entscheidung wählten und wie viele am Rand der Skala landeten.",
        lectureHallFit: "Unter einer Minute Entscheidungen, keine Übung, auch auf dem Handy im Hochformat. Die publizierte Fünf-Entscheidungs-Aufgabe mit anpassender Wartezeit (Koffarnus & Bickel, 2014) liefert jeder Person eine grobe Gleichwertigkeitszeit; die Klassenverteilung zeigt, wie unterschiedlich Menschen Warten und Betrag gegeneinander abwägen. Das Ergebnis ist eine Präferenz unter den heutigen Bedingungen mit hypothetischem Geld, keine Diagnose von Impulsivität, und es gibt keinen experimentellen Vergleich. Die Ergebnisseite erklärt das hyperbolische Modell V = A / (1 + kD) mit k = 1 / ED50.",
        resultHint: "Deine Entscheidungen grenzen ungefähr ein, nach welcher Wartezeit 1.000 € für dich ähnlich attraktiv werden wie 500 € sofort. Kürzere Zeiten bedeuten eine stärkere Abwertung durch Warten in dieser Aufgabe. Die Diskontrate k beschreibt das im hyperbolischen Modell V = A / (1 + kD): Ein Betrag A, der nach D Tagen gezahlt wird, ist heute V wert, und k = 1 / ED50 ist eins geteilt durch deine Gleichwertigkeitszeit in Tagen. Die Klassenverteilung zeigt, wie unterschiedlich Menschen entscheiden; sie erlaubt keine Bewertung einzelner Personen.",
        teachingNote: "Bei zeitlicher Diskontierung kann ein späterer Gewinn subjektiv weniger wert sein als derselbe Gewinn sofort. Diese kurze Aufgabe schätzt anhand von fünf Entscheidungen einen groben Gleichwertigkeitszeitpunkt. Die Klassenverteilung zeigt Unterschiede unter den heutigen Bedingungen. Sie erlaubt keine Diagnose oder Bewertung einzelner Personen.",
        discussionQuestions: [
            "Warum könnte jemand den kleineren Betrag sofort bevorzugen?",
            "Würden sich die Entscheidungen mit echtem Geld oder größeren Beträgen ändern?",
            "Warum gibt es hier keinen besseren oder schlechteren Wert?"
        ]
    },
    contingency_learning: {
        studentAction: "Studierende benennen die Schriftfarbe von Zeichenfolgen aus vier Buchstaben mit vier Tasten oder Flächen: 16 Übungsdurchgänge mit ####, dann 144 Durchgänge mit vier neutralen Wörtern in drei Blöcken und fünf kurze Fragen dazu, was ihnen aufgefallen ist.",
        principle: "Schnelles Farbbenennen kurzer Zeichenfolgen.",
        projectorOutput: "Mittlere richtige Reaktionszeit bei häufigen und seltenen Wort-Farb-Paarungen mit dem Kontingenzeffekt (selten minus häufig), die Fehlerquoten, der Effekt in jedem der drei Blöcke und der Effekt bei den Wörtern, deren dominante Farbe die Person danach benannte, und bei den übrigen, jeweils von den Studierenden mit persönlichem Effekt; für alle, wie viele eine Regelmäßigkeit bemerkten (ja, nein, unsicher), wie viele dominante Farben sie benannten und wie sicher sie waren.",
        lectureHallFit: "Etwa fünf Minuten mit vier Antworttasten (S, D, J, K) oder vier Flächen auf dem Handy; standardmäßig erscheint jede Zeichenfolge 250\u00a0ms in Weiß, bevor sie ihre Farbe annimmt (Einstellung „Vorschau“; 0 = sofort farbig, das klassische Verfahren). Studierende sehen die Aufgabe als „Farben schnell erkennen“: Jedes von vier neutralen Wörtern erscheint in 75 % seiner Durchgänge in derselben Farbe, und richtige Antworten auf diese häufigen Paarungen sind tendenziell schneller (Farb-Wort-Kontingenzlernen; Schmidt, Crump, Cheesman & Besner, 2007, Experiment 1). Diese verkürzte Lehrfassung (3 × 48 Durchgänge, keine Rückmeldung im Test, eigene deutsche Wörter, eine für Bildschirme angepasste Palette) übernimmt die Häufigkeitsstruktur des Originals, braucht aber einen eigenen Pilot; ihre Effektstärke ist nicht garantiert. Die anschließenden Fragen beschreiben Eindrücke und können bewusstes und unbewusstes Lernen nicht trennen. Gesprächsanlässe: Warum sind insgesamt alle Farben gleich häufig? Warum bekommt jede Person eine zufällig gezogene Wort-Farb-Zuordnung? Was bedeutet eine schnellere, aber fehleranfälligere Bedingung? Welche zusätzliche Untersuchung wäre für Aussagen über Bewusstheit nötig?",
        resultHint: "Jedes Wort erschien meistens in derselben Farbe: Diese Farbe kam bei dem Wort in 75 % der Durchgänge vor, die anderen drei Farben jeweils gleich selten. Im Klassenmittel können richtige Antworten auf die häufigen Paarungen schneller sein als auf die seltenen; der Kontingenzeffekt ist die seltene minus die häufige Reaktionszeit. Die Schriftfarbe war die eigentliche Aufgabe. Trotzdem konnten die Wörter im Verlauf zusätzliche Hinweise auf die richtige Antwort geben, und ein positiver Effekt passt dazu, dass diese Regelmäßigkeiten genutzt wurden. Manche Personen bemerkten die Zusammenhänge, andere waren unsicher; die kurzen Nachfragen beschreiben diese Eindrücke, trennen bewusstes und unbewusstes Lernen aber nicht. Fehlt dein eigener Effekt, steht der Grund darunter, zum Beispiel zu wenige verwertbare Antworten oder eine Genauigkeit unter 75 %; du kannst das Klassenergebnis trotzdem mitbetrachten.",
        teachingNote: "Jedes Wort erschien meistens in derselben Farbe. Diese Farbe kam bei dem Wort in 75 % der Durchgänge vor. Die anderen drei Farben kamen jeweils gleich selten vor. Im Klassenmittel können richtige Antworten auf die häufigen Paarungen schneller sein. Die Schriftfarbe war die eigentliche Aufgabe. Trotzdem konnten die Wörter im Verlauf zusätzliche Hinweise auf die richtige Antwort geben. Ein positiver Kontingenzeffekt passt dazu, dass diese Regelmäßigkeiten genutzt wurden. Manche Personen bemerkten die Zusammenhänge, andere waren unsicher. Unsere kurzen Nachfragen beschreiben diese Eindrücke. Sie reichen nicht aus, um bewusste und unbewusste Lernprozesse zuverlässig zu trennen.",
        discussionQuestions: [
            "Warum sind insgesamt alle Farben gleich häufig?",
            "Warum bekommen verschiedene Personen verschiedene Wort-Farb-Zuordnungen?",
            "Was lässt sich aus einer schnelleren Antwort schließen, wenn gleichzeitig mehr Fehler auftreten?",
            "Welche zusätzliche Untersuchung wäre nötig, um Aussagen über Bewusstheit zu machen?"
        ]
    },
    serial_position: {
        studentAction: "Studierende sehen zwei Listen mit je 15 Wörtern, ein Wort alle 1,5 Sekunden, und tippen nach jeder Liste innerhalb von 60 Sekunden die erinnerten Wörter ein, eines nach dem anderen; eine Übungsliste mit drei Wörtern kommt zuerst.",
        principle: "Wortlisten merken, die Wort für Wort gezeigt werden.",
        projectorOutput: "Die Klassenkurve des Abrufs über die 15 Listenpositionen mit dem Abrufanteil und seinem Intervall, Primacy (Positionen 1-3 minus 7-9) und Recency (13-15 minus 7-9) in Prozentpunkten, Einträge aus der anderen Liste und unbekannte Einträge.",
        lectureHallFit: "Etwa dreieinhalb Minuten mit Texteingabe, auch auf dem Handy im Hochformat. Studierende sehen die Aufgabe als „Wörter merken“; die Klassenkurve zeigt meist den Effekt der seriellen Position: Frühe Wörter werden gut erinnert (Primacy), die letzten beim unmittelbaren Abruf ebenfalls (Recency), die mittleren am wenigsten (Murdock, 1962; Glanzer & Cunitz, 1966). Die Wortpools (Deutsch: die Nomen der Spezifikation, mit Glocke und Spiegel statt Hose und Insel, die Dose und Pinsel zu ähnlich sahen; Englisch: ein eigener Pool derselben Art) sind redaktionell, nicht normiert, und die Fassung braucht einen eigenen Pilot. Jede Person zieht eine von 30 Formen (zyklische Verschiebungen beider Listen, jede Liste zuerst), die jedes Wort durch die Positionen wandern lassen; der Server gleicht die Formen über die Klasse aus (welche Liste zuerst kommt alle zwei Personen, die Verschiebung alle 15), sodass jedes Wort gleichmäßig durch die Positionen wandert. Gewertet wird exakt nach Normalisierung (Groß-/Kleinschreibung, Umlaute, äußere Satzzeichen); eine tippfehlertolerante Auswertung wird getrennt ausgewiesen. Gesprächsanlässe: Warum hat die Kurve zwei Enden? Was bringt der unmittelbare Abruf den letzten Wörtern? Warum hilft Wiederholen den ersten? Warum sagt eine Klassenkurve mehr als die zwei Listen einer Person? Einstellung Ablenkaufgabe: 30 s Rückwärtszählen in Dreierschritten vor jedem Abruf, für alle Studierenden oder für eine zufällige Hälfte der Klasse; bei Glanzer & Cunitz (1966, Experiment 2) verschwand mit einer solchen Ablenkaufgabe der Recency-Teil der Kurve, während sich die früheren Positionen wenig änderten. Die Einstellung für die Hälfte der Klasse zeigt beide Kurven in einer Grafik.",
        resultHint: "Erinnerung hängt oft davon ab, an welcher Stelle ein Wort in einer Liste stand. Früh gezeigte Wörter werden häufig besonders gut gelernt; spät gezeigte Wörter sind beim unmittelbaren Abruf oft noch gut verfügbar. Wie stark sich diese Vorteile zeigen, hängt von Strategie, Material und Ablauf ab. Dein kurzer Durchgang liefert eine anschauliche Momentaufnahme. Die Klassenkurve ist aussagekräftiger als eine einzelne kleine Kurve.",
        teachingNote: "Jede Person trägt pro Position bei zwei Listen 0, 50 oder 100 % bei, bei einer Liste 0 oder 100 %; die Klassenkurve mittelt diese Personenwerte. Frühe Positionen profitieren oft von zusätzlichem Wiederholen (Primacy), die letzten vom unmittelbaren Abruf (Recency), und die Mitte liegt meist am niedrigsten. Strategie, Material und Tempo prägen die Kurve. Durchläufe mit unterbrochener oder fehlender Liste sind nicht enthalten.",
        discussionQuestions: [
            "Warum hat die Kurve zwei Enden?",
            "Was bringt der unmittelbare Abruf den letzten Wörtern?",
            "Warum hilft Wiederholen den ersten Wörtern?",
            "Warum sagt eine Klassenkurve mehr als die zwei Listen einer Person?"
        ]
    },
    representativeness: {
        studentAction: "Studierende lesen vier erfundene Kurzfälle: Bei zweien sagen sie, welche von zwei Aussagen über eine Person wahrscheinlicher ist (oder dass beide gleich wahrscheinlich sind), bei zweien geben sie die Wahrscheinlichkeit in Prozent an, dass eine zufällig aus einer Datei von 100 gezogene Person einen bestimmten Beruf hat, mit einer ausdrücklich informationslosen Beschreibung; jede Person sieht entweder 30 oder 70 Zielberufe von 100, zufällig zugeteilt.",
        principle: "Vier erfundene Kurzfälle: Aussagen vergleichen und Wahrscheinlichkeiten einschätzen.",
        projectorOutput: "Teil 1: Für jeden Konjunktionsfall der Anteil der Studierenden, die die Konjunktion dem Einzelereignis vorzogen, und der Anteil, die „gleich wahrscheinlich“ wählten, mit Intervallen. Teil 2: Für jeden Basisratenfall die mittlere Wahrscheinlichkeit der Gruppe mit 30 und der Gruppe mit 70 von 100, der Unterschied in Prozentpunkten neben den 40 Punkten vollständiger Berücksichtigung, die Rohantworten als Punkte mit den angegebenen Anteilen als Linien, die mittlere absolute Abweichung je Gruppe, fehlende Antworten und die Fallreihenfolgen als Kontrolle.",
        lectureHallFit: "Drei bis vier Minuten mit Lesen und getippten Prozentzahlen, auch auf dem Handy im Hochformat. Studierende sehen die Aufgabe als „Vier kurze Urteilsfragen“; der Konjunktionsteil kommt stets zuerst. Die Konjunktionsfälle folgen Tversky und Kahneman (1983): Allein die Wahl der Konjunktion über das Einzelereignis zählt als Verletzung, Gleichwahrscheinlichkeit ist zulässig. Die Basisratenfälle folgen der klassischen Repräsentativitätsforschung (Tversky & Kahneman, 1974) mit einem bewussten Unterschied: Der Beschreibungstext wird als unabhängig vom Beruf erklärt, sodass allein der angegebene Anteil die Wahrscheinlichkeit bestimmt; der Server teilt jeder Person die Anteile 30 oder 70 von 100 in zufälligen Zweierblöcken zu, sodass sich die Gruppen höchstens um eine Person unterscheiden, und gleicht die Fallreihenfolgen und die Reihenfolge der beiden Aussagen innerhalb jeder Gruppe aus. Alle vier Texte sind eine eigene Lehradaptation mit erfundenen Personen und Berufen und noch nicht pilotiert; die Unabhängigkeitshinweise können die Verzerrungen klein halten, was selbst ein Lehrresultat ist. Gesprächsanlässe: Warum kann eine Konjunktion nie wahrscheinlicher sein als einer ihrer Teile? Warum entscheidet hier allein der angegebene Anteil über die Wahrscheinlichkeit? Wie unterscheiden sich die klassischen Paradigmen von dieser Kurzfassung?",
        resultHint: "Eine ausführliche Beschreibung kann zu einer Gruppe besonders passend wirken. Bei einer Konjunktion müssen jedoch beide Aussagen zugleich zutreffen. Deshalb kann ‚Bankangestellte und ehrenamtlich engagiert‘ höchstens so wahrscheinlich sein wie ‚Bankangestellte‘. Gleichwahrscheinlichkeit bleibt möglich. Bei den beiden Basisratenfällen wurde der Zusatztext ausdrücklich unabhängig vom Beruf gezogen. Hier bestimmt allein der angegebene Anteil den gesuchten Prozentwert. Abweichungen können durch Passungseindrücke, Verständnis, Aufmerksamkeit oder Zufall entstehen. Vier kurze Antworten erlauben keine allgemeine Bewertung deiner Rationalität. Die bekannten Forschungsparadigmen und diese genaue Kurzfassung unterscheiden sich. Die Unabhängigkeitshinweise können dafür sorgen, dass in einer Klasse kaum Verzerrungen auftreten. Auch das ist ein informatives Lehrresultat.",
        teachingNote: "Eine ausführliche Beschreibung kann zu einer Gruppe besonders passend wirken. Bei einer Konjunktion müssen jedoch beide Aussagen zugleich zutreffen, deshalb kann die Konjunktion höchstens so wahrscheinlich sein wie das Einzelereignis; Gleichwahrscheinlichkeit bleibt möglich. Bei den Basisratenfällen wurde die Beschreibung unabhängig vom Beruf gezogen, sodass allein der angegebene Anteil den Prozentwert bestimmt. Bei vollständiger Berücksichtigung der Anteile würden sich die Gruppen um 40 Prozentpunkte unterscheiden. Abweichungen können durch Passungseindrücke, Verständnis, Aufmerksamkeit oder Zufall entstehen; vier kurze Antworten erlauben keine Bewertung der Rationalität einzelner Personen, und die Unabhängigkeitshinweise können in einer Klasse kaum Verzerrungen übrig lassen, was selbst ein Lehrresultat ist.",
        discussionQuestions: [
            "Warum kann eine Konjunktion nie wahrscheinlicher sein als einer ihrer Teile?",
            "Warum entscheidet in den Basisratenfällen allein der angegebene Anteil über die Wahrscheinlichkeit?",
            "Warum folgten manche Antworten trotzdem der Beschreibung?",
            "Wie unterscheiden sich die klassischen Paradigmen von dieser Kurzfassung, und was würde sich ohne den Unabhängigkeitshinweis ändern?"
        ]
    },
    anchoring: {
        studentAction: "Studierende beantworten vier Wissensfragen (Entfernung des Mondes, eine Drehung der Venus, Hauptspannweite der Golden Gate Bridge, Treppenstufen des Eiffelturms): Zu jeder sagen sie zuerst, ob der wahre Wert kleiner oder größer als eine vorgegebene Zahl ist, und geben dann ihre eigene Schätzung ein; jede Person sieht entweder vier niedrige oder vier hohe Vergleichszahlen, zufällig zugeteilt.",
        principle: "Vier Wissensfragen, als ganzzahlige Schätzungen beantwortet.",
        projectorOutput: "Für jede der vier Fragen der Median der Schätzungen der Gruppe mit den niedrigen und der Gruppe mit den hohen Zahlen, der Unterschied hoch minus niedrig in der Einheit der Frage, die Rohschätzungen als Punkte mit dem Sachwert als Linie, die Zahl der Antworten und der fehlenden Schätzungen je Gruppe sowie die Itemreihenfolgen als Kontrolle.",
        lectureHallFit: "Drei bis vier Minuten mit getippten Zahlen, auch auf dem Handy im Hochformat. Studierende sehen die Aufgabe als „Vier Schätzfragen“; der Server teilt jeder Person die niedrigen oder die hohen Anker zu (alle vier Fragen gleich) in zufälligen Zweierblöcken, sodass sich die Gruppen höchstens um eine Person unterscheiden, und gleicht die vier Itemreihenfolgen innerhalb jeder Gruppe aus. Erst wird der Anker verglichen (kleiner oder größer), dann die Schätzung als ganze Zahl eingegeben; beides kann übersprungen werden, es gibt kein Zeitlimit. Der Vergleich folgt Tversky und Kahneman (1974) und der Many-Labs-Replikation (Klein et al., 2014); die vier Fragen, Anker und Texte sind eine eigene Lehradaptation und noch nicht pilotiert. Das Klassenmaß je Frage ist der Unterschied der Gruppenmediane; extreme Schätzungen bleiben erhalten, daher ist der Median die Hauptkennzahl. Gesprächsanlässe: Warum erhält dieselbe Frage nach verschiedenen Zahlen verschiedene Schätzungen? Warum zeigt eine einzelne Schätzung kein Ankern? Warum sind Genauigkeit und Ankereffekt zwei verschiedene Fragen?",
        resultHint: "Ein vorgegebener Zahlenwert kann spätere Schätzungen in seine Richtung verschieben. In dieser Aufgabe sieht jede Person nur eine Ankerbedingung. Deine einzelne Schätzung zeigt daher noch nicht, wie du ohne diesen Anker oder mit einem anderen Anker geantwortet hättest. Aufschluss gibt der Vergleich der zufällig gebildeten Gruppen bei derselben Frage. Vorwissen, Zufall und die gewählten Fragen können das Ergebnis beeinflussen.",
        teachingNote: "Ein vorgegebener Zahlenwert kann spätere Schätzungen in seine Richtung verschieben. In dieser Aufgabe sieht jede Person nur eine Ankerbedingung. Eine einzelne Schätzung zeigt daher noch nicht, wie diese Person ohne diesen Anker oder mit einem anderen Anker geantwortet hätte. Aufschluss gibt der Vergleich der zufällig gebildeten Gruppen bei derselben Frage. Vorwissen, Zufall und die gewählten Fragen können das Ergebnis beeinflussen. Die Lösungen dienen der inhaltlichen Einordnung; Genauigkeit und Ankereffekt sind verschiedene Auswertungsfragen.",
        discussionQuestions: [
            "Warum kann eine Zahl, die nichts mit der Antwort zu tun hat, die Schätzungen trotzdem verschieben?",
            "Warum zeigt eine einzelne Schätzung keinen Ankereffekt?",
            "Bei welcher der vier Fragen war der Unterschied am größten, und was könnte das erklären?",
            "Wie würde Vorwissen zu einer Frage den Ankereffekt verändern?"
        ]
    },
    framing: {
        studentAction: "Studierende lesen eine erfundene Situation über eine Krankheit, die 600 Menschen bedroht, und wählen eines von zwei Hilfsprogrammen, ein sicheres und ein riskantes, beschrieben entweder über die geretteten Menschen oder über die sterbenden; jede Person sieht eine zufällig zugeteilte Formulierung.",
        principle: "Eine Entscheidung zwischen zwei Programmen für eine erfundene Situation.",
        projectorOutput: "Der Anteil der Studierenden, die in der Gewinn- und in der Verlustformulierung das riskante Programm wählten, mit Intervallen und dem Unterschied in Prozentpunkten, die Zahl der Antworten hinter jedem Anteil, wie viele übersprungen haben, und die vier Zuteilungszellen als Kontrolle.",
        lectureHallFit: "Ein bis zwei Minuten, keine Übung, auch auf dem Handy im Hochformat. Studierende sehen die Aufgabe als „Eine Entscheidung über zwei Programme“; der Server teilt jeder Person in zufälligen Zweierblöcken die Gewinnformulierung (gerettete Menschen) oder die Verlustformulierung (sterbende Menschen) zu, sodass sich die beiden Gruppen höchstens um eine Person unterscheiden, und gleicht die Reihenfolge der beiden Programme innerhalb jeder Formulierung aus. Die Struktur mit 600 Menschen folgt Tversky und Kahneman (1981) und der Many-Labs-Replikation (Klein et al., 2014); die Texte sind eine eigene Lehradaptation und noch nicht pilotiert. Gruppen wählen in der Verlustformulierung oft häufiger das riskante Programm. Verlustaversion wird hier nicht gemessen: Eine einzelne Framingentscheidung liefert keinen persönlichen Verlustaversionswert und keinen Rationalitätsscore. Gesprächsanlässe: Warum beschreiben beide Formulierungen dieselben Folgen? Warum können nur zufällig gebildete Gruppen einen Framingeffekt zeigen? Warum kann eine einzelne Klasse vom publizierten Muster abweichen?",
        resultHint: "Die beiden Formulierungen beschreiben dieselben möglichen Folgen. Der sichere Plan rettet 200 Menschen; beim riskanten Plan werden mit einer Wahrscheinlichkeit von einem Drittel alle und sonst niemand gerettet. Forschung findet im Gruppenvergleich häufig mehr riskante Entscheidungen bei der Beschreibung über Todesfälle. Deine einzelne Wahl kann eine nachvollziehbare Präferenz zwischen Sicherheit und Risiko ausdrücken. Erst unterschiedliche Wahlanteile zwischen zufällig zugeteilten Formulierungen zeigen einen Framingeffekt in dieser Klasse. Dieses Beispiel untersucht Framing. Es liefert keinen persönlichen Verlustaversionswert und keinen allgemeinen Rationalitätsscore.",
        teachingNote: "Bei einem Between-Subjects-Design bearbeitet jede Person nur eine Variante. Zufällige Zuweisung soll systematische Unterschiede zwischen den Gruppen im Mittel vermeiden. Auch bei zufälliger Zuweisung können kleine Gruppen zufällig verschieden ausfallen. Der dargestellte Unterschied beschreibt diese Klasse. Beide Formulierungen beschreiben dieselben Folgen, und die Erwartungswerte beider Programme sind gleich; ein Framingeffekt zeigt sich im Anteil riskanter Wahlen zwischen den Formulierungen, nicht in einer einzelnen Wahl.",
        discussionQuestions: [
            "Warum beschreiben beide Formulierungen dieselben Folgen?",
            "Warum können nur zufällig gebildete Gruppen einen Framingeffekt zeigen?",
            "Was könnte die Anteile in einer Klasse vom publizierten Muster abweichen lassen?",
            "Würde sich die Wahl ändern, wenn es um Geld statt um Menschenleben ginge?"
        ]
    },
    transitive_inference: {
        studentAction: "Studierende lernen eine verborgene Rangfolge aus sechs Fantasienamen (Naro, Veku, Pali, Tumo, Sefi, Loda), die auf jedem Gerät zufällig gezogen wird. Nach vier Übungsvergleichen mit zwei anderen Namen wählen sie bei jedem Paar den Namen, der höher steht (mit einer Karte oder F / J, höchstens 4 s je Paar). In der Lernphase erscheinen nur die fünf benachbarten Paare, mit Rückmeldung nach jeder Antwort, in 2 bis 4 Blöcken zu 20, bis zwei aufeinanderfolgende Blöcke fast fehlerfrei sind. Danach folgen 48 Vergleiche ohne Rückmeldung: bekannte Nachbarpaare und neue Paare.",
        principle: "Lernen, welcher von zwei Fantasienamen höher steht.",
        projectorOutput: "Nach der Freigabe die Genauigkeit bei den drei ungeübten inneren Paaren (B–D, C–E, B–E) als ein Punkt je Person mit dem gleichgewichteten Mittel, seinem 95-%-t-Intervall und einer 50-%-Linie, in zwei getrennten beschreibenden Gruppen: Lernkriterium erreicht und nicht erreicht (Gruppen, die sich durch das Lernen ergeben, nie eine Zufallsbedingung). Daneben der Anteil der abgeschlossenen Durchläufe mit erreichtem Kriterium (Wilson-Intervall) und die vorzeitig beendeten, unterbrochenen und nach einem früheren Start erneut begonnenen Durchläufe (Vorwissen). Weitere Grafiken: gelernte Nachbarpaare, ungeübte innere Paare und ungeübte Paare mit Endpunkt je Gruppe auf einer gemeinsamen Prozentachse; die Distanzansicht (B–D und C–E mit Rangabstand 2, B–E mit Abstand 3; Endpunktpaare nie beigemischt) und der Zeitvergleich der richtigen Antworten (Abstand 2 minus Abstand 3, mit mindestens 4 richtigen Antworten in jedem inneren Paar) für die Gruppe mit Kriterium, die andere Gruppe aufklappbar. Eine Gruppe mit einer bis vier Personen erhält den Kleingruppenhinweis; nichts wird als „signifikant über 50 %“ behauptet. Im Dashboard ein Methodenbereich (Kriteriumsanteil, benötigte Blöcke, beendete Durchläufe, Unterbrechungen, Zeitüberschreitungen, Dauer).",
        lectureHallFit: "Plane 6–9 Minuten ein (bis etwa 11½, wenn jedes Antwortfenster ausgeschöpft wird und alle vier Lernblöcke laufen), dazu Einführung und Besprechung; Laptops und Handys im Hochformat. Studierende sehen die Aufgabe als „Eine Rangfolge entdecken“; die Wörter Innenpaar und Endpunkt und die Zahl erwarteter richtiger Antworten bleiben bis zur Auflösung verborgen. Jedes Gerät ordnet die Namen den Rängen A bis F zufällig zu (alle 720 Reihenfolgen gleich wahrscheinlich) und behält die Zuordnung für den Durchlauf; die Klasse wertet nach Rangpaaren aus, nie nach Namen. Lernen: Blöcke zu 20 (jedes Nachbarpaar viermal, der höhere Name zweimal auf jeder Seite; nie dasselbe Paar zweimal hintereinander und höchstens drei höhere Namen hintereinander auf derselben Seite, auch über Blockgrenzen), 400 ms Fixation, das Paar höchstens 4.000 ms, 800 ms Rückmeldung mit dem höheren Namen hervorgehoben auf seiner Karte, 300 ms leer; Antworten zählen ab 200 ms nach Beginn und erst nach dem Loslassen gehaltener Tasten. Das Lernen endet nach dem ersten Block ab Block 2, bei dem die beiden letzten Blöcke je mindestens 17 von 20 und für jedes Paar mindestens 3 von 4 erreichen (eine Zeitüberschreitung zählt als nicht korrekt), nach Block 4 in jedem Fall; das Kriterium beruht nur auf den Lerndaten, und alle erhalten denselben Test. Der Test: 48 Fragen in zwei Hälften zu 24 ohne sichtbare Pause (jedes innere Paar achtmal, jedes Nachbar- und jedes Endpunktpaar zweimal, die Seiten in jeder Hälfte und insgesamt ausgeglichen; 300 ms Fixation, das Paar höchstens 4.000 ms, 300 ms leer, keine Rückmeldung). Der primäre Transferwert einer Person ist das Mittel der drei Quoten der inneren Paare (richtig von 8; eine Zeitüberschreitung zählt als falsch und bleibt im Nenner); Nachbar- und Endpunktpaare werden getrennt berichtet, die erste Begegnung mit jedem inneren Paar (von 3) mit deutlichem Hinweis auf die kleine Zahl. Mehr als 9 Zeitüberschreitungen im Test machen die Testwerte rein individuell („zu viele fehlende Entscheidungen“); niemand wird wegen niedriger Genauigkeit, der Richtung eines Effekts oder eines fehlenden Distanzeffekts ausgeschlossen. Eine verdeckte Seite, ein anderes Fenster im Vordergrund oder ein Neuladen während Lernen oder Test nimmt den Durchlauf aus den Klassengrafiken (die Person macht mit einem individuellen Ergebnis weiter); ein neuer Start nach einem Neuladen oder ein späterer Durchlauf in derselben Sitzung vor einem Zurücksetzen zählt als Vorwissen. „Aufgabe beenden“ ist der einzige Ausstieg (mit dem Dialog der Spezifikation); ein beendeter Durchlauf hat keinen Transferwert und wird gezählt. Die CSV enthält Materialversion, Rangzuordnung, Kriteriumsfelder, Unterbrechungen und jede Frage als kodierten Text (die Entschlüsselung steht im Lehrendenleitfaden). Nach Potts (1972) und Frank et al. (2005), mit Merritt und Terrace (2011) zu inferentiellen Ordnungsurteilen und Rangabstand; diese Fassung sagt den Studierenden, dass eine feste lineare Rangfolge existiert, sie zeigt also bewusstes Lernen und Übertragen, kein unbewusstes Schlussfolgern; Namen, Mengen und Kriterium sind eine eigene Unterrichtsadaption ohne Normwerte.",
        // the specification's teaching note (Lehrhinweis), verbatim: the students' explanation after the reveal
        resultHint: "Du hast zunächst nur direkte Nachbarn einer Rangfolge geübt. Die inneren Testpaare prüfen, wie diese Beziehungen auf ungeübte Vergleiche übertragen werden. Paare mit dem obersten oder untersten Element können einfacher sein; deshalb werden sie separat gezeigt. Ein größerer Rangabstand kann Entscheidungen erleichtern. Welche Lern- oder Denkstrategie das Ergebnis erzeugt hat, lässt sich aus dieser Aufgabe allein nicht entscheiden.",
        teachingNote: "Die Studierenden haben zunächst nur direkte Nachbarn einer Rangfolge geübt. Die inneren Testpaare prüfen, wie diese Beziehungen auf ungeübte Vergleiche übertragen werden. Paare mit dem obersten oder untersten Element können einfacher sein; deshalb werden sie separat gezeigt. Ein größerer Rangabstand kann Entscheidungen erleichtern. Welche Lern- oder Denkstrategie das Ergebnis erzeugt hat, lässt sich aus dieser Aufgabe allein nicht entscheiden. Die beiden Kriteriumsgruppen haben sich durch das Lernen selbst gebildet: Deute den Transferwert für die Gruppe mit erreichtem Kriterium und lies den Unterschied zwischen den Gruppen nicht als Effekt.",
        discussionQuestions: [
            "Warum sind die Paare B–D, C–E und B–E die aussagekräftigsten Testpaare, und warum werden Paare mit dem höchsten oder niedrigsten Namen getrennt gezeigt?",
            "Warum sagt ein guter Transferwert der Personen mit erreichtem Lernkriterium wenig über die ganze Klasse?",
            "Welche Strategien außer dem Aufbau einer geordneten Liste im Kopf könnten zu richtigen Antworten bei neuen Paaren führen?"
        ]
    },
    sperling_partial_report: {
        studentAction: "Studierende schauen auf einen Punkt in der Mitte eines hellen Feldes; ein Feld aus 3 × 4 Großbuchstaben erscheint etwa 50 ms lang, danach ein schwarzer Pfeil links neben einer Zeile, entweder sofort oder nach 1 Sekunde, für 200 ms. Sie geben die vier Buchstaben dieser Zeile von links nach rechts auf einem Tastenfeld ein (oder mit der Tastatur; „Weiß ich nicht“ für einen unbekannten Buchstaben) und bestätigen innerhalb von 8 Sekunden. Drei Beispiele ohne Zeitgrenze, 6 Übungsdurchgänge mit Rückmeldung, danach 36 Durchgänge in 3 Blöcken zu 12 mit kurzen Pausen.",
        principle: "Ein Buchstabenfeld sehr kurz sehen und eine seiner Zeilen wiedergeben.",
        projectorOutput: "Zwei Punkte auf einer festen Achse von 0–100 %, „Hinweis sofort“ und „Hinweis nach 1 Sekunde“: die Klassenmittel der persönlichen Anteile von Buchstaben an der richtigen Position, aus genau denselben Studierenden (mindestens 12 technisch gültige Durchgänge je Hinweiszeit und 3 je Zeile), mit 95-%-Intervallen und einer blassen Linie je Person (nur Dashboard und Projektor, nie veröffentlicht); der Hauptwert ist der Vorteil des sofortigen Hinweises in Prozentpunkten mit t-Intervall. Unter der Grafik die Summen der Klasse je Hinweiszeit (gültige Durchgänge, technische Ausfälle, vollständig leere Antworten). Eine auswertbare Person wird als Einzelbeobachtung gekennzeichnet, unter 10 steht der Kleingruppenhinweis, ein sachlicher Satz zählt die Personen mit positivem, null und negativem Vorteil, und ein Hinweis erscheint, wenn die Klasse viele Antwortplätze leer lässt. Im Dashboard Karten je Zeile und Hinweiszeit, die gepaarte Statistik in Punkten und ein Methodenbereich (technische Ausfälle nach Ursache, leere Antworten, unbeantwortete Plätze und Plätze mit „Weiß ich nicht“ mit ihren Nennern, gemessene Felddauern). Keine Kapazitätszahl.",
        lectureHallFit: "Plane 4–5 Minuten (langsam bis etwa 8) plus die Besprechung ein; Laptops und Handys im Hochformat (das Tastenfeld nutzt die volle Breite eines 320 px breiten Handys; ein niedriges Querformatfenster erhält das Tastenfeld neben dem Feld). Bitte die Studierenden, das Gerät abzulegen, andere Fenster zu schließen und Energiesparmodi auszuschalten: Unter 50 Bildwechseln pro Sekunde startet kein Block. Studierende sehen die Aufgabe als „Buchstaben kurz sehen“. Die App erzeugt ihre Buchstabenfelder selbst (kein Testmaterial): 18 Konsonanten (B C D F G H J K L M N P R S T V W Z), 12 verschiedene je Feld in einem Raster von 3 × 4, IBM Plex Mono SemiBold in 32 CSS-Bildpunkten mit Mittelpunkten im Abstand von 40 px, schwarz auf #EEEEEE in beiden Farbschemata. Je Hinweiszeit folgen die Felder dem zyklischen Rezept der Spezifikation (eine zufällige Grundreihenfolge der 18 Buchstaben; Feld s enthält an Position p den Eintrag s + p, seine abgefragte Zeile ist s mod 3), sodass jeder Buchstabe einmal an jeder Position steht und in jeder abgefragten Spalte einmal Ziel ist. Dieselben Viererfolgen einer Zeile kommen je Hinweiszeit dreimal vor (eine davon abgefragt); das gilt für beide Hinweiszeiten gleich, spätere Durchgänge können dadurch aber etwas leichter werden. Das Feld steht die nächstgelegene ganze Zahl von Bildwechseln für 50 ms (3 bei 60 Hz, 6 bei 120 Hz), der sofortige Pfeil beginnt auf dem Bildwechsel, auf dem das Feld verschwindet, der verzögerte 1.000 ms später; ein verdeckter Tab, ein geändertes Fenster, ein geänderter Zoom oder eine gedrehte Ausrichtung vor dem Ende des Pfeils oder ein unregelmäßiger Bildwechsel macht den Durchgang technisch ungültig, und er wird nicht wiederholt. Ein Buchstabe zählt nur an seiner ursprünglichen Position; je Person und Hinweiszeit das ungewichtete Mittel der drei Zeilenquoten; ein persönlicher Vorteil braucht mindestens 12 gültige Durchgänge je Hinweiszeit und 3 je Zeile, und weder Fristablauf noch niedrige Leistung schließen jemanden aus. Die klassische Hochrechnung verfügbarer Buchstaben, 3 × die mittlere Anzahl korrekter Buchstaben einer abgefragten Viererzeile (= 12 × Trefferanteil), setzt voraus, dass die abgefragte Zeile die ganze Anzeige angemessen repräsentiert; sie beschreibt die unter diesen Anzeige-, Hinweis- und Berichtsbedingungen verfügbare Information, keine reine, persönliche Größe eines ikonischen Speichers, deshalb zeigt die Aufgabe keine Kapazitätszahl. Nach Sperling (1960, Psychological Monographs 74(11), https://doi.org/10.1037/h0093759; ein Modell in Sperling, 1963, Human Factors 5, https://doi.org/10.1177/001872086300500103), der die Zeilen mit Tönen anzeigte und auch mit Ganzbericht verglich; diese Fassung nutzt nur einen visuellen Pfeil und zwei Hinweisverzögerungen und behauptet deshalb keinen Teilberichtvorteil gegenüber Ganzbericht. Bridges et al. (2020, PeerJ 8:e9414, https://doi.org/10.7717/peerj.9414) zu den Grenzen der Zeitsteuerung im Browser: Die Bilddaten beschreiben die Planung des Browsers, nicht das Licht auf dem Bildschirm. Ist die Aufgabe für eine Gruppe zu schwer (etwa bei der Eingabe am Handy), machen drei Einstellungen sie leichter: ein längeres Feld (100 bis 200 ms), mehr Zeit zum Antworten (12 oder 16 s) oder Zeilen mit drei Buchstaben; ein längeres Feld misst weniger vom ikonischen Gedächtnis.",
        // the specification's teaching note (Lehrhinweis), also the students' result hint
        resultHint: "Ein sofortiger Hinweis kann Informationen auswählbar machen, die nach einer Verzögerung schwerer zugänglich sind. Unsere Runde zeigt dies mit einem visuellen Zeilenpfeil und zwei Hinweiszeiten. Aufmerksamkeit, Lesen, Darbietung und Antwortgeschwindigkeit tragen zum Ergebnis bei. Der klassische Teilbericht nutzte auch Töne und einen Vergleich mit Ganzbericht; diese beiden Bestandteile wurden hier nicht untersucht.",
        teachingNote: "Ein sofortiger Hinweis kann Informationen auswählbar machen, die nach einer Verzögerung schwerer zugänglich sind. Unsere Runde zeigt dies mit einem visuellen Zeilenpfeil und zwei Hinweiszeiten. Aufmerksamkeit, Lesen, Darbietung und Antwortgeschwindigkeit tragen zum Ergebnis bei. Der klassische Teilbericht nutzte auch Töne und einen Vergleich mit Ganzbericht; diese beiden Bestandteile wurden hier nicht untersucht.",
        discussionQuestions: [
            "Warum muss erst nach dem Feld feststehen, welche Zeile berichtet wird?",
            "Unter welcher Annahme darf man aus einer berichteten Zeile auf die ganze Anzeige schließen?",
            "Welche Wirkung könnte ein visueller Hinweis selbst haben?"
        ]
    },
    drm_false_recognition: {
        studentAction: "Studierende üben zuerst mit zwei Wörtern und zwei Entscheidungen. Dann lernen sie zwei Listen mit je 12 deutschen Wörtern (alle 1,5 s ein Wort, insgesamt 41 s) und beantworten 28 Wiedererkennungsfragen mit „Gesehen“ oder „Nicht gesehen“ (F / J oder zwei Schaltflächen, je höchstens 6 s; 10 s im zugänglichen Modus): zuerst vier nie gezeigte Themenwörter (zwei, deren Liste sie gelernt haben, zwei, deren Liste sie nicht gelernt haben), danach 12 gelernte und 12 neue Kontrollwörter.",
        principle: "Zwei Wortlisten lernen und danach Wörter wiedererkennen.",
        projectorOutput: "Der Hauptwert ist das Klassenmittel der persönlichen Unterschiede: Themenwörter als gesehen bewertet, wenn ihr Thema vorher gelernt wurde, minus wenn nicht, in Prozentpunkten mit 95-%-t-Intervall (gleiches Gewicht je Person, nur Personen mit allen vier beantworteten Themenwörtern). Vier Balken auf einer festen Achse von 0–100 %: gelernte Wörter erkannt (Trefferquote) und neue Kontrollwörter als gesehen bewertet (Falschalarme), jeweils über die Personen mit mindestens 9 von 12 beantworteten Fragen, und die beiden Anteile der Themenwörter; unter jedem Balken n. Eine Tabelle der vier Themenwörter mit ihrem Anteil „gesehen“ nach ihrer Liste und ohne sie (Wilson-Intervalle, n je Zelle), der themenbalancierte Kontrollwert und ein Hinweis bei ungleichen Themenzellen. Die Zahl der begonnenen, abgeschlossenen und gültigen Durchgänge mit jedem Grund, aus dem ein Durchgang nicht im Ergebnis ist, die Leer- und Kleingruppentexte der Spezifikation; im Dashboard ein Methodenbereich mit den unvollständigen Vergleichen, unterbrochenen Durchgängen, Wiederholungen, Zeitüberschreitungen und ungültigen Fragen.",
        lectureHallFit: "Plane etwa 2–3 Minuten plus Besprechung ein (etwa 4,5 Minuten, wenn jede Antwortfrist ausgeschöpft wird). Setze die Aufgabe ein, bevor du das DRM-Paradigma behandelst: Wer es kennt, antwortet womöglich anders; Vorwissen ist eine Grenze dieser Demonstration. Studierende sehen die Aufgabe als „Wörter wiedererkennen“; Themenwörter, Köder und falsche Erinnerungen werden erst in der Auflösung nach der Freigabe genannt. Eine DRM-Adaption mit eigenen, unnormierten deutschen Listen (Materialversion drm-de-own-v1; Sitzungen mit einer anderen Materialsprache zeigen Listen dieser Sprache; die Fensterliste enthält „Scheibe“ statt „Flügel“), nach Roediger und McDermott (1995); Stadler, Roediger und McDermott (1999) dokumentieren starke Unterschiede zwischen Listen, ein ausbleibender Unterschied ist also möglich. Der Server gleicht aus, welche zwei der vier Themen eine Person lernt (zufällige Blöcke der sechs Paare), die Reihenfolge der beiden Listen innerhalb jedes Paares (im Wechsel) und die Seite von „Gesehen“; vollständige Zwölferblöcke enthalten damit jede geordnete Kombination einmal. Ein verdecktes Fenster oder ein anderes Fenster im Vordergrund während der Wortlisten beendet den Durchgang endgültig (gezählt, nicht ausgewertet); während einer Frage macht es diese Frage ungültig. Handys funktionieren im Hochformat. Auf geteilten Geräten (Pool-PCs) zählt ein späterer Durchgang im selben Browserprofil als Wiederholung. Einstellung Antwortfrist: 6 s sind der Standard, 10 s ein zugänglicher Modus mit eigener Version, nie mit 6-s-Sitzungen zusammengefasst.",
        // the specification's teaching note (Lehrhinweis), verbatim; also the students' result hint
        resultHint: "Zusammengehörige Wörter können die Bedeutung eines Themas aktivieren. Deshalb kann ein passendes Wort vertraut wirken, obwohl es selbst nicht vorkam. Entscheidend ist hier der Vergleich mit Themenwörtern ohne vorherige passende Liste. Unsere eigenen deutschen Listen sind unnormiert; ein ausbleibender Unterschied ist möglich. Diese kurze Aufgabe sagt nichts darüber aus, ob eine persönliche Alltagserinnerung wahr oder falsch ist.",
        teachingNote: "Zusammengehörige Wörter können die Bedeutung eines Themas aktivieren. Deshalb kann ein passendes Wort vertraut wirken, obwohl es selbst nicht vorkam. Entscheidend ist hier der Vergleich mit Themenwörtern ohne vorherige passende Liste. Unsere eigenen deutschen Listen sind unnormiert; ein ausbleibender Unterschied ist möglich. Diese kurze Aufgabe sagt nichts darüber aus, ob eine persönliche Alltagserinnerung wahr oder falsch ist.",
        discussionQuestions: [
            "Warum vergleichen wir die Themenwörter mit Themenwörtern, deren Liste nicht gelernt wurde, statt einfach zu zählen, wie oft sie als gesehen bewertet wurden?",
            "Warum stehen die vier Themenwörter am Anfang des Tests, und was könnte sich ändern, wenn sie erst nach den anderen neuen Wörtern kämen?",
            "Warum sagt diese kurze Aufgabe nichts darüber, ob eine persönliche Alltagserinnerung wahr ist, und warum ist der Wert einer Person in Schritten von 50 Punkten sehr unsicher?"
        ]
    },
    affect_misattribution: {
        studentAction: "Studierende sehen ein Fixationskreuz, dann 75 ms lang ein Foto oder eine einfarbige graue Fläche, 125 ms einen leeren Rahmen, 100 ms ein unbekanntes schwarz-weißes Zeichen und danach ein schwarz-weißes Muster; sie beurteilen nur das Zeichen als eher angenehm oder eher unangenehm, mit F oder J oder den beiden Antwortfeldern (welche Seite für angenehm steht, ist über die Klasse ausgeglichen). 6 Übungsdurchgänge, dann 60 Zeichen in zwei Abschnitten zu 30 mit einer freiwilligen Pause und am Ende eine freiwillige Frage.",
        principle: "Unbekannte Zeichen als eher angenehm oder eher unangenehm beurteilen.",
        projectorOutput: "Drei Balken: das Klassenmittel der persönlichen Anteile „eher angenehm“ nach einem positiven Foto, nach der grauen Fläche und nach einem negativen Foto, immer aus denselben Personen (ein vollständiger Durchgang mit mindestens 12 gültigen Urteilen in jeder Bedingung), mit 95-%-Intervallen; der Hauptwert ist der mittlere persönliche Unterschied positives minus negatives Foto in Prozentpunkten mit Intervall, dazu die gepaarte Statistik in Punkten und die Zahl der begonnenen, abgeschlossenen und gültigen Durchgänge mit jedem Grund, aus dem ein Durchgang nicht im Ergebnis ist. Bei ein bis vier Werten steht der Hinweis auf sehr kleine Gruppen, ohne Wert der Leerhinweis der Aufgabe. Nach der Freigabe der Hinweis zur grauen Fläche. Karten: Zeitüberschreitungen, Antworten unter 100 ms und technische Ausfälle je Person, der Anteil mit gleichbleibendem Urteil und die Antworten auf die Abschlussfrage (explorativ). Im Dashboard ein Methodenbereich mit den Zählungen und den gemessenen Foto-, Leer- und Zeichendauern.",
        // the specification's instructor text first
        lectureHallFit: "Plane etwa 3–5 Minuten plus Besprechung ein. Manche Bilder sind unangenehm, explizite Gewaltbilder werden nicht verwendet. Die Teilnehmenden beurteilen jeweils nur das Zeichen; dabei gibt es keine richtige Antwort. Bitte erläutere die erwartete Bildwirkung erst bei der gemeinsamen Auswertung. Diese Materialanpassung ist noch in Erprobung. Wer die 5 Sekunden je Antwort ausschöpft, braucht allein für den Hauptteil knapp sechs Minuten (für die ganze Aufgabe etwa 7). Studierende sehen die Aufgabe als „Zeichen beurteilen“, auf Laptops und Handys im Hochformat; ein Inhaltsvermerk vor dem Start nennt die Bilder, und Studierende können die Aufgabe heute überspringen. Nach Payne, Cheng, Govorun und Stewart (2005), mit eigenem Material (Materialversion amp-1): 24 OASIS-Fotos (Kurdi, Lozano & Banaji, 2017; 10 positive und 10 negative Hauptfotos mit je 4 Tier-, 3 Objekt- und 3 Szenenbildern, ohne Personen, im mittleren Arousal abgestimmt, dazu 2 + 2 Übungsfotos; Nachweise unter den Bildnachweisen), eine einfarbige graue Fläche als neutraler Prime und 68 eigens gestaltete abstrakte Zeichen (je sechs Striche; ihre Neutralität ist angenommen, nicht normiert). Je Durchgang: Fixation 500 ms, Prime 75 ms, Leere 125 ms, Zeichen 100 ms, Maske bis zur Antwort (höchstens 5 s); eine Phase mehr als 35 ms neben ihrer Sollzeit, ein verdeckter Tab, ein Fokusverlust des Fensters oder ein geändertes Fenster, ein geänderter Zoom oder eine gedrehte Ausrichtung machen den Durchgang technisch ungültig, und nichts wird ersetzt. Die 60 Zeichen werden für jede Person neu auf die Bildplätze verteilt; jedes Hauptfoto erscheint zweimal, jedes Zeichen einmal. Ein persönlicher Unterschied braucht alle 60 Durchgänge und mindestens 12 gültige Urteile (100 bis 5000 ms) in jeder Bedingung; nichts wird ersetzt. Die Freigabe schließt die Datenerhebung: Danach abgeschlossene Durchgänge werden getrennt gezählt. Deutsche und englische Durchgänge werden zusammengefasst; die CSV nennt die Sprache und die Seite von angenehm. Das Originalverfahren nutzte chinesische Schriftzeichen und eigene Bilder; diese 60-Durchgänge-Fassung mit OASIS-Fotos und eigenen Zeichen ist noch nicht erprobt.",
        resultHint: "Ein kurzes Bild vor einem Zeichen kann färben, wie angenehm das Zeichen wirkt. Deine drei Anteile zeigen, wie oft du die Zeichen nach einem positiven Foto, nach der grauen Fläche und nach einem negativen Foto als eher angenehm beurteilt hast; der Unterschied vergleicht die beiden Fotobedingungen. Ein einzelner Durchgang mit 60 Zeichen schwankt stark und sagt nichts über deine Einstellungen oder deinen Charakter.",
        // the specification's teaching note, verbatim
        teachingNote: "In dieser Aufgabe haben wir unbekannte Zeichen nach einem kurzen Bild beurteilt. Wenn die Zeichen nach positiven Bildern häufiger angenehm wirken als nach negativen Bildern, passt das zu einem Übertragungseffekt der vorausgehenden Bewertung. Dieser Unterschied wird mit der Affect Misattribution Procedure untersucht. Er kann durch mehrere Bewertungs- und Interpretationsprozesse entstehen. Unser Ergebnis allein zeigt weder, dass der Einfluss unbewusst war, noch misst es eine stabile Eigenschaft einer einzelnen Person. Die hier verwendeten Fotos und selbst gestalteten Zeichen sind eine neue Classperiment-Anpassung.",
        discussionQuestions: [
            "Warum beurteilen alle dieselbe Art von Zeichen nach positiven, negativen und grauen Primes, und warum werden die Zeichen für jede Person neu auf die Bilder verteilt?",
            "Was außer einer Übertragung der Bildbewertung könnte Zeichen nach positiven Fotos angenehmer wirken lassen, zum Beispiel Vermutungen über den Zweck, Stimmung oder der Unterschied zwischen einem Foto und einer grauen Fläche?",
            "Warum sagt das Klassenmittel mehr als der Unterschied einer einzelnen Person, und warum erlaubt diese Aufgabe keine Aussage über Einstellungen oder Charakter einer Person?"
        ]
    },
    gabor_contrast: {
        studentAction: "Studierende schauen auf einen Punkt in der Mitte eines grauen Feldes; ein Streifenmuster erscheint etwa 100 ms lang, und nach 200 ms Grau fragen zwei Antwortflächen, ob die Streifen links (\\) oder rechts (/) geneigt waren, beantwortet mit F oder J oder durch Tippen, innerhalb von 1,8 Sekunden. 8 Übungsdurchgänge beim höchsten Kontrast mit Rückmeldung, danach 60 Durchgänge bei sechs Kontrasten in zwei Blöcken zu 30 mit einer kurzen Pause.",
        principle: "Entscheiden, in welche Richtung kurz gezeigte Streifen geneigt waren.",
        projectorOutput: "Sechs Punkte auf den nominellen Bildkontrasten 1, 2, 4, 8, 16 und 32 % (logarithmische Skala), jeweils das Klassenmittel der persönlichen Anteile richtiger Antworten auf dieser Stufe mit 95-%-Intervall, aus den Studierenden mit mindestens 8 gültigen Antworten auf jeder Stufe, mit gestrichelten Linien bei 50 % (Zufallsniveau bei zwei Antwortmöglichkeiten) und 75 % (Orientierungswert für eine Kontrastschwelle); der Hauptwert ist das Mittel der sechs Stufen. Unter der Grafik die Summen der Klasse je Stufe (gültige Antworten, Auslassungen, technische Ausfälle). Eine auswertbare Person erscheint als vorläufige Kurve (n = 1), zwei bis neun erhalten den Hinweis auf eine kleine Gruppe, und ab zehn nennt ein Satz den 75-%-Bereich zwischen zwei benachbarten Stufen nur dann, wenn genau eine Lücke die 75 % einklammert; sonst steht, dass sich kein eindeutiger Bereich bestimmen lässt. Karten: richtige Antworten nach gezeigter Richtung (um eine Seitenverwechslung zu besprechen) und technische Ausfälle je Person; in jeder Geräteklasse gelten dieselben Regeln.",
        lectureHallFit: "Plane 3–4 Minuten (langsam bis etwa 5) plus die Besprechung ein; Laptops und Handys im Hochformat (ein niedriges Querformatfenster erhält den Hinweis auf zu wenig Platz). Bitte die Studierenden, das Gerät abzulegen und Helligkeit, Nachtmodus und Bildschirmdarstellung unverändert zu lassen. Studierende sehen die Aufgabe als „Streifen erkennen“. Die App erzeugt die Muster selbst (kein Bildmaterial): ein Gabor-Muster in einem Feld von 192 CSS-Bildpunkten auf einer grauen Fläche von 320 × 320 CSS-Bildpunkten (Gaußhülle mit 32 px Standardabweichung, 16 px je Streifenzyklus, Streifen ±45° zur Senkrechten, zufällige Phase), je Gerätebildpunkt gezeichnet. C ist der nominelle Bildkontrast, der in die Zeichenfläche geschrieben wird, kein kalibrierter Michelson-Kontrast auf dem Bildschirm, und CSS-Bildpunkte sind keine Grad Sehwinkel; bei 1 % und 2 % unterscheidet sich das 8-Bit-Bild nur um ein bis drei Graustufen vom Hintergrund, die untersten Punkte hängen also stark von Bildschirmen und Raum ab. Das Muster steht eine ganze Zahl von Bildwechseln für 100 ms (gemessen vor der Übung und vor jedem Block); ein verdeckter Tab, ein geändertes Fenster, ein geänderter Zoom oder eine gedrehte Ausrichtung oder ein unregelmäßiger Bildwechsel macht den Durchgang technisch ungültig, und er wird nicht wiederholt. Eine Person geht mit mindestens 8 gültigen Antworten auf jeder Stufe in die Kurve ein; nichts wird angepasst, interpoliert oder als persönliche Schwelle berichtet, und die Aufgabe wird nie in den Rankings veröffentlicht. Nach Sasaki und Yamada (2019, PeerJ 7:e8339, https://doi.org/10.7717/peerj.8339), deren Vergleich von Online- und Labormessungen zeigt, wie Onlinebedingungen solche Ergebnisse verändern; Levitt (1971, https://doi.org/10.1121/1.1912375) für eine spätere adaptive Treppe; Bridges et al. (2020, PeerJ 8:e9414, https://doi.org/10.7717/peerj.9414) für die Grenzen der Zeitsteuerung im Browser. Eine Raumfrequenz, sechs Stufen und 60 Durchgänge sind die eigene Unterrichtsfassung von Classperiment.",
        resultHint: "Mit höherem Kontrast werden die beiden Streifenrichtungen häufig besser unterscheidbar. Deine Werte zeigen den Anteil richtiger Antworten auf jeder Kontraststufe unter den Bedingungen dieser Runde: Bildschirm, Helligkeit, Betrachtungsabstand und Darbietungsdauer beeinflussen, was sichtbar ist. Die Prozentwerte beschreiben die Bilddatei; das ist keine kalibrierte Untersuchung der Sehfähigkeit.",
        teachingNote: "Mit höherem Kontrast werden die beiden Streifenrichtungen häufig besser unterscheidbar. Die Kurve zeigt eine psychophysische Beziehung unter den Bedingungen dieser Runde. Bildschirm, Helligkeit, Betrachtungsabstand und Darbietungsdauer beeinflussen die sichtbaren Reize. Die Prozentwerte beschreiben unsere Bilddatei; sie sind keine kalibrierte Untersuchung der Sehfähigkeit.",
        discussionQuestions: [
            "Warum liegt das Zufallsniveau bei 50 %?",
            "Was geschieht mit dem geschätzten Schwellenbereich, wenn wir mehr Wiederholungen oder weitere Kontraststufen aufnehmen?"
        ]
    },
    truth_effect: {
        studentAction: "Studierende lesen 12 deutsche Aussagen zur Astronomie je 6 Sekunden lang und schätzen ein, wie interessant sie sie finden (vier Stufen), wählen für zehn Ziffern gerade oder ungerade (30 Sekunden) und beurteilen danach alle 24 Aussagen – die 12 vorher gezeigten und 12 neue – auf einer sechsstufigen Skala von „sicher falsch“ bis „sicher wahr“, jeweils höchstens 12 Sekunden lang. Freiwillig kommt vorher eine Bedienübung mit einem fachfremden Satz.",
        principle: "Kurze Aussagen lesen und später beurteilen.",
        projectorOutput: "Das Klassenmittel der persönlichen Unterschiede für falsche Aussagen (wiederholt minus neu, in Skalenpunkten) mit Intervall als Hauptwert, darunter derselbe Unterschied für wahre Aussagen mit eigenem n, eine Grafik auf einer festen Achse von 1 bis 6 mit den mittleren Urteilen über neue und wiederholte falsche Aussagen (genau die Personen des Hauptwerts) und über neue und wiederholte wahre Aussagen (eigene Personen), der Satz bei einem Klassenunterschied unter 0,10 Punkten, die gepaarte Statistik in Skalenpunkten und nach der Auflösung „Fakten prüfen“: alle 24 Aussagen mit Korrektur und Quelle, ohne Bewertungen. Im Dashboard: die Unterschiede jeder Person als Punkte ohne Namen, ein Methodenbereich (gültige Personen und mittlerer Unterschied je Materialform, ihr gleich gewichteter Mittelwert, fehlende Urteile, unterbrochene Expositionen und Urteile, abgeschlossene Tests, gleichbleibende Wertungen, Wiederholungen, Abbrüche, ein Hinweis bei starkem Formungleichgewicht) und nach der Auflösung die Klassenmittel jeder Aussage als wiederholte und als neue.",
        lectureHallFit: "Plane 4–6 Minuten plus 2–3 Minuten für die gemeinsame Besprechung ein (bis etwa 8 Minuten, wenn alle Antwortfenster ausgeschöpft werden); auf dem Handy im Hochformat gut machbar. Katalogtext der Spezifikation: „Beurteile Aussagen und entdecke, wie sich Wiederholung auf Glaubwürdigkeit auswirken kann.“ Studierende sehen die Aufgabe als „Aussagen beurteilen“; führe sie vor einer Faktenbesprechung zur Astronomie durch. Die 24 Aussagen sind eigene deutsche Classperiment-Sätze, geprüft an NASA-Faktenseiten (Materialversion Astronomie DE 1; Sitzungen mit einer anderen Materialsprache zeigen die Aussagen in dieser Sprache; nicht normiert: Schwierigkeit und Ausgangsglaubwürdigkeit sind noch zu erproben). Jede Liste A/B enthält pro Planet eine wahre und eine falsche Aussage. Der Server gleicht in zufälligen Zweierblöcken aus, welche Liste vorab gezeigt wird (Form A oder B); über beide Formen ist jede Aussage einmal wiederholt und einmal neu. Die Form ist eine Materialform, keine Versuchsgruppe. Exposition 12 × 6 s (Antworten ab 1 s, die Zeit verkürzt sich nie), Zwischenaufgabe 30 s, Test bis 12 s je Aussage. Eine verdeckte Seite oder ein Fokusverlust des Fensters während einer Expositionsaussage nimmt diese Aussage aus der Wiederholungsanalyse (nie als neu umetikettiert); eine verdeckte Seite im Test lässt dieses Urteil fehlen; nichts wird wiederholt oder ersetzt. Ein persönlicher Unterschied braucht einen abgeschlossenen Test und mindestens 4 von 6 gültigen Bewertungen in beiden Zellen; keine Ausschlüsse wegen geringer Faktenkenntnis, ungewohnter Effektrichtung oder gleichbleibender Wertungen (als geringe Streuung gezählt). Ein Durchgang auf einem Gerät, das diese Aussagen schon gesehen hat (jede Sitzung, /try), wird getrennt gezählt; ein Zurücksetzen der Sitzung nach der Exposition macht spätere Durchgänge daher zu Wiederholungen. Auf gemeinsam genutzten Geräten (Pool-PCs oder Tablets, die mehrere Studierende mit demselben Browserprofil nutzen) zählt jeder spätere Durchgang als Wiederholung; nutze daher eigene Geräte oder je Person ein frisches Browserprofil. Das Dashboard führt solche Durchgänge unter „Aussagen auf demselben Gerät schon gesehen“. Wer bewusst abbricht, sieht sofort die Fakten zu den gesehenen Aussagen. Überschneidung: Die Aufgabe zum Ankereffekt fragt nach der Rotation der Venus (243 Erdentage, Aussage VE3); nenne das, wenn beide Aufgaben aufeinander folgen. Fazio et al. (2015) und Hassan und Barber (2021) beschreiben den Effekt; diese Kurzfassung ist noch nicht erprobt.",
        resultHint: "Wiederholung kann dazu führen, dass uns eine Aussage leichter verarbeitbar und dadurch glaubwürdiger erscheint. Ein positiver Unterschied bedeutet, dass zuvor gezeigte falsche Aussagen in dieser Klasse höhere Wahrheitsurteile erhielten. Vorwissen, Aufmerksamkeit und die konkreten Aussagen beeinflussen das Ergebnis. Die kurze Aufgabe erlaubt keine Beurteilung einzelner Personen.",
        teachingNote: "Wiederholung kann dazu führen, dass uns eine Aussage leichter verarbeitbar und dadurch glaubwürdiger erscheint. Ein positiver Unterschied bedeutet, dass zuvor gezeigte falsche Aussagen in dieser Klasse höhere Wahrheitsurteile erhielten. Vorwissen, Aufmerksamkeit und die konkreten Aussagen beeinflussen das Ergebnis. Die kurze Aufgabe erlaubt keine Beurteilung einzelner Personen. Hinweis: Die Aufgabe zum Ankereffekt fragt ebenfalls nach der Rotation der Venus (Aussage VE3); nenne das, wenn beide in derselben Sitzung laufen. Gemeinsam genutzte Geräte: Auf Pool-PCs oder geteilten Tablets zählt jeder spätere Durchgang im selben Browserprofil als Wiederholung; nutze eigene Geräte oder ein frisches Browserprofil.",
        discussionQuestions: [
            "Warum beurteilen alle dieselben 24 Aussagen, und warum sieht die eine Hälfte der Klasse zuerst Liste A und die andere zuerst Liste B?",
            "Warum kann eine wiederholte falsche Aussage glaubwürdiger wirken, auch wenn man etwas über Astronomie weiß?",
            "Warum sagt ein Klassenmittel mehr als der Unterschied einer einzelnen Person, und warum sagt diese Aufgabe nichts darüber aus, wie leichtgläubig jemand ist?"
        ]
    },
    iat_flowers_insects: {
        studentAction: "Studierende ordnen 20 deutsche Wörter (Blumen, Insekten, angenehme und unangenehme Wörter) mit F oder J, auf dem Handy im Querformat mit den zwei Seitenflächen, der linken oder rechten Seite zu: sieben Abschnitte mit 20 bis 40 Wörtern, insgesamt 190. Die Kategorien oben wechseln zwischen manchen Abschnitten; nach einer falschen Seite bleibt ein Kreuz stehen, bis die richtige Seite gewählt ist.",
        principle: "Wörter schnell zwei Seiten zuordnen.",
        projectorOutput: "Das Klassenmittel der persönlichen D-Werte mit Intervall und Nulllinie, jeder gültige D-Wert als Punkt ohne Namen, die mittlere Zeit bis zur richtigen Antwort (einschließlich Fehlerkorrektur) unter Kombination A (Blumen + angenehm gemeinsam) und B (Insekten + angenehm gemeinsam) derselben Personen mit dem gepaarten Unterschied B − A, der D-Wert nach Startreihenfolge mit seinem n, die Erstfehler je Kombination und wie viele Durchgänge begonnen, eingegangen, vollständig und gültig sind, mit jedem Grund, aus dem ein Durchgang keinen D-Wert hat.",
        lectureHallFit: "Plane 6–9 Minuten plus Besprechung ein. Die Zuordnung wechselt mehrfach; bitte die neuen Überschriften vor jedem Abschnitt lesen lassen. Korrekturen nach einem Kreuz gehören zur Messung. Besprich anschließend die gemeinsame Geschwindigkeit unter beiden Kombinationen. Ein einzelner Wert erlaubt keine sichere Aussage über eine Person. Studierende sehen die Aufgabe als „Wörter zuordnen“ und antworten mit F und J oder den zwei Seitenflächen eines Handys im Querformat. Der vollständige IAT mit sieben Abschnitten (Greenwald, McGhee & Schwartz, 1998; Aufbau nach Greenwald et al., 2022) und 190 Zuordnungen eines eigenen, festen deutschen Wortsatzes (Materialversion de-1; Sitzungen mit einer anderen Materialsprache zeigen den Wortsatz dieser Sprache; redaktionell gewählte Wörter, keine normierte Sammlung): Die Abschnitte 1, 2 und 5 dienen dem Einüben der Seiten, die Abschnitte 3, 4, 6 und 7 (120 Zuordnungen) gehen in den D-Wert ein. Es gibt keine Antwortfrist und keinen zusätzlichen Übungsblock; die Pausen zwischen den Abschnitten sind unbegrenzt. Der Server gleicht die Startreihenfolge (A oder B zuerst) in zufälligen Zweierblöcken aus und die Seite von „angenehm“ in zufälligen Zweierblöcken innerhalb jeder Startreihenfolge. Der D-Wert folgt Greenwald, Nosek & Banaji (2003) mit der Zeit bis zur richtigen Antwort; Fehler tragen so ihre Korrekturzeit, eine Strafzeit kommt nicht hinzu. Ein persönlicher D-Wert braucht den vollständigen Durchgang, mindestens 16 von 20 und 32 von 40 verbleibende Zuordnungen je kombiniertem Abschnitt (eigene Classperiment-Mindestmenge), höchstens 10 % Antworten unter 300 ms und eine messbare Streuung. Diese Fassung ist noch nicht im Unterricht erprobt.",
        resultHint: "Im IAT werden dieselben Wörter unter zwei verschiedenen gemeinsamen Antwortzuordnungen bearbeitet. Oft gelingt Blumen + angenehm zusammen mit Insekten + unangenehm schneller als die umgekehrte Verbindung. Der D-Wert beschreibt diesen relativen Unterschied und berücksichtigt auch die Zeit für Fehlerkorrekturen. Kategorien, Wortauswahl, Übung, Reihenfolge und die aktuelle Situation beeinflussen den Wert. Diese Unterrichtsaufgabe erlaubt keine verlässliche Diagnose der Einstellung einer einzelnen Person und keine Aussage über ihr Verhalten.",
        teachingNote: "Im IAT werden dieselben Wörter unter zwei verschiedenen gemeinsamen Antwortzuordnungen bearbeitet. Oft gelingt Blumen + angenehm zusammen mit Insekten + unangenehm schneller als die umgekehrte Verbindung. Der D-Wert beschreibt diesen relativen Unterschied und berücksichtigt auch die Zeit für Fehlerkorrekturen. Kategorien, Wortauswahl, Übung, Reihenfolge und die aktuelle Situation beeinflussen den Wert. Diese Unterrichtsaufgabe erlaubt keine verlässliche Diagnose der Einstellung einer einzelnen Person und keine Aussage über ihr Verhalten.",
        discussionQuestions: [
            "Warum ordnen alle dieselben Wörter unter beiden Kombinationen zu, und warum wird die Startreihenfolge über die Klasse ausgeglichen?",
            "Was außer einer Bewertung könnte eine Kombination schneller machen, zum Beispiel Übung, die Reihenfolge der Abschnitte oder wie vertraut die Wörter sind?",
            "Warum sagt ein Klassenmittel mehr als der D-Wert einer einzelnen Person, und warum erlaubt ein einzelner Wert keine Aussage über die Einstellung oder das Verhalten einer Person?"
        ]
    },
    affective_priming: {
        studentAction: "Studierende sehen zwei Wörter kurz nacheinander, das erste 200 ms lang, und ordnen das zweite mit F oder J (oder den zwei Seitentasten) als positiv oder negativ ein: 12 Übungsdurchgänge mit Rückmeldung, dann 96 Durchgänge in drei Abschnitten zu 32.",
        principle: "Wörter schnell als positiv oder negativ einordnen.",
        projectorOutput: "Das Klassenmittel der persönlichen Unterschiede (Bewertung passt nicht minus passt, aus den Medianen der richtigen Antworten je Bedingung) mit Intervall, die mittleren Reaktionszeiten beider Vergleiche derselben Personen, die vier Bedingungen mit ihrer Genauigkeit, die Verteilung der persönlichen Unterschiede und wie viele abgeschlossene Durchgänge nicht in der Hauptauswertung sind.",
        lectureHallFit: "Plane 4–6 Minuten plus gemeinsame Besprechung ein. Lass die Gruppe leise und möglichst ohne Gerätewechsel arbeiten. Bitte verrate die beiden Passungsbedingungen erst bei der Auflösung. Fehler sind normal. Nutze für die Demonstration den Klassenvergleich; einzelne Differenzen können stark schwanken. Studierende sehen die Aufgabe als „Wörter einordnen“ und antworten mit zwei Tasten oder den zwei Seitentasten auf dem Handy im Querformat. Das erste Wort ist positiv oder negativ und passt zur Bewertung des zweiten Wortes oder nicht; im Klassenmittel sind richtige Antworten meist schneller, wenn beide passen (evaluatives Priming; Fazio, Sanbonmatsu, Powell & Kardes, 1986). Die Lehrfassung nutzt nur Wörter, eine SOA von 300 ms (erstes Wort 200 ms, leerer Wortbereich 100 ms) und einen eigenen festen deutschen Wortsatz (Materialversion de-1; Sitzungen mit einer anderen Materialsprache zeigen den Wortsatz dieser Sprache; die Valenzen sind redaktionelle Zuordnungen, keine Normwerte); jedes erste und zweite Wort kommt gleich oft in passenden und unpassenden Paaren vor. Der Server gleicht die Tastenbelegung (positiv links oder rechts) in zufälligen Zweierblöcken aus. Ein persönlicher Unterschied zählt nach allen 96 Durchgängen mit mindestens 12 auswertbaren Antworten in jeder der vier Bedingungen; Wortsatz und diese 96-Durchgänge-Fassung sind noch nicht pilotiert, und der Effekt ist oft klein. Gesprächsanlässe: Warum erscheinen dieselben zweiten Wörter nach passenden und unpassenden ersten Wörtern? Was außer der Bewertung kann eine Wortfolge schneller machen? Warum sagt ein Klassenmittel mehr als ein einzelner Durchgang?",
        resultHint: "Ein vorausgehendes Wort kann die Bewertung des nächsten Wortes beeinflussen. In dieser Aufgabe erwarten wir im Klassenmittel schnellere richtige Antworten, wenn beide Wörter eine ähnliche positive oder negative Bedeutung haben. Der Unterschied heißt evaluatives Priming. Auch Bedeutungsbeziehungen, Antwortvorbereitung, Übung und Fehler können das Ergebnis beeinflussen. Diese kurze Classperiment-Fassung misst keine stabile persönliche Einstellung. Ein kleiner oder umgekehrter Klassenunterschied ist ein beobachtetes Ergebnis und kein Beweis, dass Bewertungen grundsätzlich ohne Einfluss bleiben.",
        teachingNote: "Ein vorausgehendes Wort kann die Bewertung des nächsten Wortes beeinflussen. In dieser Aufgabe erwarten wir im Klassenmittel schnellere richtige Antworten, wenn beide Wörter eine ähnliche positive oder negative Bedeutung haben. Der Unterschied heißt evaluatives Priming. Auch Bedeutungsbeziehungen, Antwortvorbereitung, Übung und Fehler können das Ergebnis beeinflussen. Diese kurze Classperiment-Fassung misst keine stabile persönliche Einstellung. Ein kleiner oder umgekehrter Klassenunterschied ist ein beobachtetes Ergebnis und kein Beweis, dass Bewertungen grundsätzlich ohne Einfluss bleiben.",
        discussionQuestions: [
            "Warum erscheinen dieselben zweiten Wörter nach passenden und nach unpassenden ersten Wörtern?",
            "Was außer der Bewertung könnte eine Wortfolge schneller machen, zum Beispiel Bedeutungsbeziehungen oder die Vorbereitung der Antwort?",
            "Warum sagt das Klassenmittel mehr als der Unterschied einer einzelnen Person, und was würde ein umgekehrter Klassenunterschied bedeuten?"
        ]
    },
    font_size_jol: {
        studentAction: "Studierende sehen 24 deutsche Nomen einzeln, 12 in kleiner und 12 in großer Schrift, jedes 1,5 Sekunden lang; nach jedem Wort schätzen sie innerhalb von 5 Sekunden ein, wie wahrscheinlich sie es am Ende erinnern (0 bis 100 %), danach tippen sie die erinnerten Wörter innerhalb von 60 Sekunden ein. Zuerst kommt eine Übung mit zwei Wörtern.",
        principle: "Wörter lernen und einschätzen, wie gut man sie behalten wird.",
        projectorOutput: "Zwei Messgrößen nebeneinander auf einer 0-100-%-Achse, von denselben Studierenden: die mittlere Einschätzung für kleine und große Schrift (erwartete Erinnerung) und der erinnerte Anteil für kleine und große Schrift (tatsächliche Erinnerung); die beiden Unterschiede groß minus klein in Prozentpunkten mit ihren Intervallen; im Dashboard die beiden Unterschiede jeder Person als Punkte ohne Namen, die Über- oder Unterschätzung je Schriftgröße, ein eigenes Diagramm zum Abruf aller vollständigen Durchläufe mit eigenem n und die Anzahl der Durchläufe mit zu wenigen Einschätzungen, der unterbrochenen Durchläufe und der Wiederholungen.",
        lectureHallFit: "Plane 3-5 Minuten plus gemeinsame Besprechung ein; Eingabe per Tastatur, auf dem Handy im Hochformat gut machbar. Studierende sehen die Aufgabe als „Wörter lernen und einschätzen“. Die 24 Wörter sind der deutsche Pool der Spezifikation (Materialversion font-de-own-v1; Sitzungen mit einer anderen Materialsprache zeigen den Pool dieser Sprache; eigene, nicht normierte Wörter, keine veröffentlichten Stimuli), gezeigt in der Public Sans der App mit 24 und 64 CSS-Pixeln, die keine physische Größe festlegen. Der Server vergibt die 48 Formen (24 zyklische Verschiebungen der Wortreihenfolge × 2 Größenfolgen, groß-klein-klein-groß oder umgekehrt) in gemischten Blöcken von 48, sodass jeder vollständige Block von 48 Personen jedes Wort gleich oft an jeder Position und in jeder Größe zeigt; der Bereich Versuchsdesign nennt die vollständigen Blöcke und den offenen, und eine Klasse, die innerhalb eines Blocks endet, ist nur annähernd ausgeglichen. Ein Tabwechsel, eine Änderung der Fenstergröße oder Zoom während des Tests beendet den Durchlauf als unterbrochen; Vergrößern vor dem Start ist erlaubt und wird gespeichert. Erwartungs- und Kalibrierungswerte brauchen mindestens 10 gültige Einschätzungen in jeder Schriftgröße; der Abruf zählt für jeden vollständigen Durchlauf. Rhodes und Castel (2008) fanden höhere Einschätzungen für große Schrift bei kaum oder keinem Abrufvorteil; diese kurze Einlisten-Fassung ist noch nicht pilotiert. Gesprächsanlässe: Worauf beruhen die Einschätzungen? Warum können die beiden Unterschiede auseinanderfallen? Warum ist ein fehlender oder umgekehrter Unterschied ein mögliches Ergebnis?",
        resultHint: "Schriftgröße kann beeinflussen, wie gut wir uns etwas zu merken glauben. Vergleiche deshalb die Unterschiede der Erwartungen mit den Unterschieden des tatsächlichen Abrufs. Große Schrift kann auch die Erinnerung etwas verbessern. Unsere kurze Aufgabe zeigt die Ergebnisse dieser Gruppe; ein fehlender Unterschied oder eine andere Richtung ist möglich. Lernurteile beruhen auf mehreren Hinweisen, und ein auffälliger Hinweis sagt noch wenig über die spätere Erinnerung aus.",
        teachingNote: "Schriftgröße kann beeinflussen, wie gut wir uns etwas zu merken glauben. Vergleiche deshalb die Unterschiede der Erwartungen mit den Unterschieden des tatsächlichen Abrufs. Große Schrift kann auch die Erinnerung etwas verbessern. Unsere kurze Aufgabe zeigt die Ergebnisse dieser Gruppe; ein fehlender Unterschied oder eine andere Richtung ist möglich. Lernurteile beruhen auf mehreren Hinweisen, und ein auffälliger Hinweis sagt noch wenig über die spätere Erinnerung aus.",
        discussionQuestions: [
            "Worauf könnten die Einschätzungen außer der Schriftgröße beruht haben?",
            "Warum können der Unterschied der Einschätzungen und der Unterschied im Abruf auseinanderfallen?",
            "Was würde sich ändern, wenn alle vorher wüssten, dass die Schriftgröße absichtlich wechselt?"
        ]
    },
    color_report: {
        studentAction: "Studierende sehen kurz zwei oder sechs farbige Quadrate (200 ms); nach einer kurzen Pause wird eine Position markiert, und sie wählen deren Farbe auf einem Farbrad, das sich in jedem Durchgang dreht, und bestätigen innerhalb von 8 Sekunden. Ein Bedienbeispiel, 6 Übungsdurchgänge mit Rückmeldung, dann 48 Durchgänge (24 je Last) in zwei Blöcken.",
        principle: "Farben behalten und auf einem Farbrad wieder auswählen.",
        projectorOutput: "Die mittlere Abweichung auf dem Farbrad bei 2 und bei 6 Farben, von denselben Studierenden (mindestens 16 gültige Antworten je Last), auf einer festen Achse von 0 bis 180 Grad mit einer blassen Linie je Person (nur Dashboard und Beamer, nie veröffentlicht) und den Klassenmitteln mit 95-%-Intervallen; die Kennzahl ist die zusätzliche Abweichung bei 6 Farben (6 minus 2) mit ihrem Intervall, bei einer Person als Einzelbeobachtung markiert und unter 10 mit einem Kleingruppenhinweis; im Dashboard die Abweichungen in sechs 30-Grad-Abschnitten je Last mit Datentabelle, die bestätigten Antworten, Auslassungen und technisch ungültigen Durchgänge je Last und die gepaarte Statistik in Grad.",
        lectureHallFit: "Plane 4-5 Minuten plus gemeinsame Besprechung ein (bis etwa 9 Minuten, wenn sehr langsam geantwortet wird); Maus, Touch oder Tastatur, auf dem Handy im Hochformat gut machbar. Studierende sehen die Aufgabe als „Farben im Gedächtnis“ und können sie auf dem ersten Bildschirm überspringen (sie setzt voraus, Farben unterscheiden zu können; nichts wird abgefragt oder diagnostiziert). Die 180 Farben liegen auf einem CIELAB-Kreis (L* 65, Buntheit 35, D65), ohne Clipping nach sRGB umgerechnet; ihre nominal gleiche Helligkeit ist auf unkalibrierten Bildschirmen keine gleiche Leuchtdichte, und Grad beziehen sich auf das Farbrad, nicht auf den Sehwinkel. Das Array von 200 ms wird in Bildwechseln gezählt, die vor der Übung und vor jedem Block gemessen werden; ein verdeckter Tab, eine Änderung von Fenster, Zoom oder Ausrichtung zwischen Array und Ende der Antwort oder ein unregelmäßiges Array-Bild macht den Durchgang technisch ungültig, und er wird nicht wiederholt. Jede Person erhält eine eigene Folge aus einem Generator mit Startwert (Startwert und Generatorversion stehen in der CSV): Je Last ist jede Position genau dreimal Ziel, und die Zielfarben liegen zweimal in jedem 30-Grad-Abschnitt. Ein persönlicher Unterschied braucht mindestens 16 bestätigte, technisch gültige Antworten je Last; Auslassungen und technische Durchgänge werden gezählt, nie als 0 oder 180 Grad gewertet. Zhang und Luck (2008) haben den kontinuierlichen Farbbericht eingeführt; diese kurze Fassung schätzt weder eine Raterate noch eine Kapazität. Gesprächsanlässe: Warum dreht sich das Rad, warum sind 358 und 0 Grad Nachbarn, und was außer dem Gedächtnis steckt in der Abweichung?",
        resultHint: "Wenn mehr Farben gleichzeitig behalten werden sollen, weichen die später ausgewählten Farben häufig stärker vom Ziel ab. Unser Vergleich zeigt die mittlere Erinnerungsabweichung bei zwei und sechs Farben. Er enthält Wahrnehmung, Aufmerksamkeit, Gedächtnis und Auswahlbewegung. Bildschirmfarben und Bedienung können das Ergebnis ebenfalls beeinflussen. Aus dieser kurzen Runde lässt sich keine feste Zahl persönlicher Gedächtnisplätze ablesen.",
        variantResultHint: "Wenn mehr Farben gleichzeitig behalten werden sollen, weichen die später ausgewählten Farben häufig stärker vom Ziel ab. Unser Vergleich zeigt die mittlere Erinnerungsabweichung bei zwei und vier Farben. Er enthält Wahrnehmung, Aufmerksamkeit, Gedächtnis und Auswahlbewegung. Bildschirmfarben und Bedienung können das Ergebnis ebenfalls beeinflussen. Aus dieser kurzen Runde lässt sich keine feste Zahl persönlicher Gedächtnisplätze ablesen.",
        teachingNote: "Wenn mehr Farben gleichzeitig behalten werden sollen, weichen die später ausgewählten Farben häufig stärker vom Ziel ab. Unser Vergleich zeigt die mittlere Erinnerungsabweichung bei zwei und sechs Farben. Er enthält Wahrnehmung, Aufmerksamkeit, Gedächtnis und Auswahlbewegung. Bildschirmfarben und Bedienung können das Ergebnis ebenfalls beeinflussen. Aus dieser kurzen Runde lässt sich keine feste Zahl persönlicher Gedächtnisplätze ablesen.",
        variantTeachingNote: "Wenn mehr Farben gleichzeitig behalten werden sollen, weichen die später ausgewählten Farben häufig stärker vom Ziel ab. Unser Vergleich zeigt die mittlere Erinnerungsabweichung bei zwei und vier Farben. Er enthält Wahrnehmung, Aufmerksamkeit, Gedächtnis und Auswahlbewegung. Bildschirmfarben und Bedienung können das Ergebnis ebenfalls beeinflussen. Aus dieser kurzen Runde lässt sich keine feste Zahl persönlicher Gedächtnisplätze ablesen.",
        discussionQuestions: [
            "Warum dreht sich das Farbrad zwischen den Durchgängen?",
            "Weshalb müssen 358° und 0° als benachbarte Farben behandelt werden?"
        ]
    },
    semantic_priming: {
        studentAction: "Studierende sehen zwei Zeichenfolgen hintereinander, die erste 200 ms lang, und entscheiden mit F oder J (oder den zwei Seitentasten), ob die zweite ein echtes Wort ist: 12 Übungsdurchgänge mit Rückmeldung, dann 96 Testdurchgänge in drei Blöcken.",
        principle: "Schnelle Entscheidungen, ob eine Zeichenfolge ein Wort ist.",
        projectorOutput: "Mittlere richtige Reaktionszeit auf Wortziele nach einem verwandten und nach einem unverwandten ersten Wort mit dem Primingeffekt (unverwandt minus verwandt) und seinem Intervall und die Genauigkeit der beiden Wortbedingungen, jeweils von den Studierenden mit persönlichem Effekt; für alle die Genauigkeit bei den Nichtwörtern und insgesamt sowie die Zeitüberschreitungen.",
        lectureHallFit: "Etwa vier Minuten mit zwei Tasten (F = Wort, J = Nichtwort) oder den zwei Seitentasten auf dem Handy im Querformat. Studierende sehen die Aufgabe als „Wort oder Nichtwort?“; die Hälfte der Wortziele folgt einem verwandten ersten Wort (wie Brot – Butter), die andere einem unverwandten, und die verwandten werden meist schneller erkannt (semantisches Priming; Neely, 1977; Hutchison et al., 2013). Zwei Materialversionen tauschen, welche Ziele verwandt sind; der Server teilt sie abwechselnd zu, sodass über die Klasse jedes Ziel in beiden Bedingungen vorkommt. Die Lehrfassung nutzt eine SOA von 200 ms und 96 Durchgänge; ihr Wortmaterial (Deutsch und Englisch) stammt aus den abgeglichenen Stimuli des Projekts Semantic Priming Across Many Languages (Buchanan et al., 2025; MIT-Lizenz): Die verwandten Paare sind Paare des Archivs, die Nichtwörter seine Pseudowörter, in der Länge auf die Wortziele abgestimmt, und die ersten Wörter der Nichtwort-Durchgänge stammen aus derselben Themenmischung wie die übrigen. Die Auswahl ist noch nicht durch einen Sprachpilot geprüft. Gesprächsanlässe: Warum sind dieselben Ziele bei manchen verwandt und bei anderen unverwandt? Was würde ein Geschwindigkeitsvorteil bei mehr Fehlern bedeuten? Warum kann ein Klasseneffekt deutlicher sein als ein persönlicher Wert?",
        resultHint: "Verglichen werden richtige Wortantworten nach inhaltlich verwandten und unverwandten ersten Wörtern. Ein positiver Wert bedeutet: Die Wörter wurden nach verwandten ersten Wörtern schneller erkannt. Ein vorher gesehenes Wort kann die Verarbeitung eines inhaltlich verwandten Wortes erleichtern (wie Brot – Butter); die Zielwörter sind über zwei Materiallisten hinweg vergleichbar, und der Unterschied wird innerhalb derselben Personen betrachtet. Der Befund hängt auch von Wortauswahl, Sprachvertrautheit und Durchführung ab. Diese kurze Fassung demonstriert einen Gruppenbefund; sie trennt Erklärungen wie semantische Aktivierung, Assoziation und Erwartung nicht vollständig. Fehlt dein eigener Effekt, steht der Grund darunter, zum Beispiel zu wenige verwertbare Antworten oder eine Genauigkeit unter 80 %; deine Genauigkeit wird weiterhin angezeigt.",
        teachingNote: "Ein vorher gesehenes Wort kann die Verarbeitung eines inhaltlich verwandten Wortes erleichtern. Wir halten die Zielwörter über zwei Materiallisten hinweg vergleichbar und betrachten den Unterschied innerhalb derselben Personen. Der Befund hängt auch von Wortauswahl, Sprachvertrautheit und Durchführung ab. Diese kurze Fassung demonstriert einen Gruppenbefund. Sie trennt einzelne Erklärungen wie semantische Aktivierung, Assoziation und Erwartung nicht vollständig.",
        discussionQuestions: [
            "Warum erscheinen die gleichen Zielwörter bei anderen Personen in der jeweils anderen Bedingung?",
            "Was würde ein Geschwindigkeitsvorteil bei gleichzeitig mehr Fehlern bedeuten?",
            "Warum kann ein Klasseneffekt deutlicher sein als ein einzelner persönlicher Wert?"
        ]
    },
    stroop_short: {
        studentAction: "Studierende benennen die Schriftfarbe und ignorieren das geschriebene Wort.",
        principle: "Automatizität und Konflikt zwischen konkurrierenden Reizdimensionen.",
        projectorOutput: "Median der RTs für kongruente und inkongruente Trials plus der Stroop-Effekt in Millisekunden.",
        lectureHallFit: "Kurz, ikonisch und auch bei verrauschten Unterrichtsdaten robust.",
        resultHint: "Der Stroop-Effekt ist die Inkongr. RT minus die Kongr. RT: die zusätzliche Zeit, um die Schriftfarbe zu benennen, wenn das Wort eine andere Farbe bezeichnet. Laborstudien mit Tastendruck finden meist 50-100 ms; ein kurzer Durchlauf im Kurs ergibt oft einen kleineren Wert. Je größer, desto stärker stört das automatische Lesen."
    },
    flanker: {
        studentAction: "Studierende reagieren auf den mittleren Pfeil und ignorieren die flankierenden Pfeile.",
        principle: "Selektive Aufmerksamkeit unter Reaktionskonflikt.",
        projectorOutput: "Kongruente versus inkongruente RT und der Flanker-Effekt.",
        lectureHallFit: "Einfache Steuerung, schnelles Tempo und ein verlässliches Interferenzmuster.",
        resultHint: "Der Flanker-Effekt ist die Inkongr. RT minus die Kongr. RT: die Verlangsamung, wenn die äußeren Pfeile entgegen dem mittleren Zielpfeil zeigen. Typisch ist ein positiver Wert (in Labor- und Onlinestudien oft 25-50 ms); je größer, desto schwerer ließen sich die flankierenden Pfeile ignorieren."
    },
    simon: {
        studentAction: "Studierende reagieren auf ein relevantes Merkmal und ignorieren die Reizposition.",
        principle: "Reiz-Reaktions-Kompatibilität und automatische Aktivierung durch irrelevanten Raum.",
        projectorOutput: "Korrespondierende versus nicht korrespondierende RT und der Simon-Effekt.",
        lectureHallFit: "Kompakt, deutlich und leicht mit Stroop oder Flanker zu vergleichen.",
        resultHint: "Der Simon-Effekt ist die Inkongr. RT minus die Kongr. RT: die Verlangsamung, wenn der Kreis auf der Gegenseite der richtigen Antworttaste erscheint. Typisch ist ein kleiner positiver Wert - der eigentlich irrelevante Ort aktiviert automatisch die gleichseitige Antwort."
    },
    negative_priming: {
        studentAction: "Studierende ignorieren ein Item und reagieren auf ein anderes über verbundene Trial-Paare hinweg.",
        principle: "Ignorierte Information kann einen messbaren nachgelagerten Kostenfaktor hinterlassen.",
        projectorOutput: "RT-Differenz zwischen Ignored-Repetition- und Kontroll-Trials.",
        lectureHallFit: "Besonders passend, wenn die Veranstaltung die Folgen selektiver Aufmerksamkeit behandelt.",
        resultHint: "Negatives Priming ist die RT negativ geprimt minus die RT Kontrolldurchgänge. Reaktionen sind typischerweise etwas langsamer (kleiner positiver Wert), wenn die aktuelle Zielzahl im vorherigen Durchgang der ignorierte Distraktor war - ihre Verarbeitung wurde gerade unterdrückt."
    },
    task_switching: {
        studentAction: "Studierende wechseln zwischen zwei einfachen Kategorisierungsregeln.",
        principle: "Trägheit des Task-Sets und kognitive Flexibilität.",
        projectorOutput: "Median der RTs bei Wiederholungen und Wechseln plus Switch-Kosten.",
        lectureHallFit: "Studierende spüren die Switch-Kosten direkt, und der Effekt lässt sich leicht besprechen.",
        resultHint: "Die Wechselkosten sind die RT Aufgabenwechsel minus die RT Aufgabenwiederholung: die Extra-Zeit, wenn die Regel (Buchstaben- vs. Zahlenaufgabe) von Durchgang zu Durchgang wechselt. Typisch ist ein klar positiver Wert (oft 100-300 ms) - das Aufgabenset muss neu eingestellt werden."
    },
    stop_signal: {
        studentAction: "Studierende machen schnelle Go-Reaktionen, versuchen aber bei einem Stop-Signal ihre Reaktion zu unterdrücken.",
        principle: "Reaktive Inhibition und latente Stoppgeschwindigkeit.",
        projectorOutput: "Go-RT, Erfolgsrate bei Stop-Trials und eine angenäherte SSRT.",
        lectureHallFit: "Inhaltlich reich, aber trotzdem kurz genug für eine Vorlesung, wenn es klar gerahmt wird.",
        resultHint: "Die ungef. SSRT schätzt, wie lange das Abbrechen einer bereits gestarteten Reaktion dauert (Go-RT minus mittlere SSD); typisch sind etwa 200-280 ms, kürzere Werte bedeuten schnelleres Stoppen. Ein Stopp-Erfolg nahe 50 % ist normal, weil sich die Stoppsignal-Verzögerung anpasst."
    },
    posner_cueing: {
        studentAction: "Studierende klassifizieren ein Dreieck (nach oben oder unten zeigend), das nach einem räumlichen Cue erscheint: einem peripheren Aufblinken (valide, invalide oder neutral) oder, mit der Einstellung Hinweisreiz, einem zentralen Pfeil (valide oder invalide).",
        principle: "Aufmerksamkeitsorientierung und Cue-Validität.",
        projectorOutput: "Median der RTs für valide und invalide Cues plus der Cueing-Effekt.",
        lectureHallFit: "Einfach, theoretisch zentral und sofort gut erklärbar. Der Cue ist ein peripheres Aufblinken vor dem Ziel (SOA standardmäßig 150 ms, einstellbar von 100 bis 1.000 ms), das dessen Ort vorhersagt (standardmäßig 75 % der gerichteten Cues valide; einstellbar bis 50 %, ein nicht-prädiktiver Cue); mit der Voreinstellung verbindet der Vorteil am angekündigten Ort also exogene Aufmerksamkeitslenkung mit willentlicher Orientierung. Seit 1.1 klassifizieren die Studierenden die Form des Ziels, ein Dreieck nach oben oder unten, statt seinen Ort: Eine Lokalisationsantwort vermischt Cueing mit Response Priming (das Aufblinken bahnt die Antwort derselben Seite), eine Diskriminationsantwort nicht. Die Aufgabe Inhibition of Return zeigt dieselbe Anordnung mit einem nicht-prädiktiven Aufblinken und längerer Verzögerung, wo aus dem Vorteil ein Nachteil wird. Seit 1.2 bietet die Einstellung Hinweisreiz statt des Aufblinkens einen zentralen Pfeil (endogene Orientierung): Das Kreuz wird zu einem Pfeil, der auf einen Kasten zeigt und bis zur Antwort stehen bleibt, ohne neutrale Durchgänge (standardmäßig 64 Durchgänge, bei 75\ % 48 valide und 16 invalide) und mit einer SOA von standardmäßig 500 ms (300 bis 1.000 ms; ein Pfeil braucht etwa 300 ms, um voll zu wirken, Chica et al., 2014). Die Instruktion nennt die Regel (bei 75\ %: Der Pfeil zeigt in 3 von 4 Fällen auf den Kasten des Dreiecks), weil manche Personen ohne sie keinen Effekt zeigen (Chica et al., 2014). Mit 75\ % validen zentralen Hinweisen, einer Diskriminationsantwort und SOAs ab 500 ms berichten Chica et al. (2014) im Mittel etwa 30 ms (ihre zentralen Hinweise fassen Pfeile, Gesichter und symmetrische Symbole zusammen; SD der Differenz 44 ms); einzelne Studierende streuen also stark, belastbar ist der Klassenwert. Pfeile lenken die Aufmerksamkeit auch dann etwas, wenn sie nichts vorhersagen (Tipples, 2002: 16 bis 19 ms; Ristic, Friesen & Kingstone, 2002: etwa 22 ms); der Effekt des Pfeils ist also überwiegend, aber nicht rein willentlich. Anders als beim Aufblinken kehrt er sich bei langen SOAs nicht in Inhibition of Return um (Chica et al., 2014). Der Pfeil ist eine Variante mit eigener Version: Seine Ergebnisse werden nicht mit denen des Aufblinkens gerankt oder verglichen.",
        resultHint: "Der Cueing-Effekt ist die Median-RT-Differenz Invalide - Valide. Ein positiver Wert zeigt, dass die Aufmerksamkeit dem Hinweisreiz gefolgt ist: Am angekündigten Ort wird das Ziel schneller erkannt, ein falscher Hinweis kostet Zeit. Typisch sind rund 20-50 ms.",
        // 1.2: the central arrow's hint
        variantResultHint: "Der Cueing-Effekt ist die Median-RT-Differenz Invalide - Valide. Ein positiver Wert zeigt, dass die Aufmerksamkeit dem Pfeil gefolgt ist: In dem Kasten, auf den der Pfeil zeigt, wird das Ziel schneller erkannt, ein irreführender Pfeil kostet Zeit. Mit zentralen Hinweisen, die in 75\ % der Durchgänge auf den richtigen Kasten zeigen, einer Diskriminationsaufgabe wie dieser und mindestens 500 ms zwischen Hinweis und Ziel liegt der Mittelwert bei etwa 30 ms (Chica et al., 2014); ein Pfeil, der seltener richtig zeigt, ergibt einen kleineren Effekt. Einzelne Ergebnisse streuen stark."
    },
    attentional_network: {
        studentAction: "Studierende reagieren auf die Zielrichtung, während Cues Alerting und Orienting und Flanker Konflikt manipulieren.",
        principle: "Aufmerksamkeit ist mehrkomponentig und keine einheitliche Fähigkeit.",
        projectorOutput: "Alerting-Gewinn, Orienting-Gewinn und Konfliktkosten.",
        lectureHallFit: "Dicht, aber effizient und daher ideal für integrative Aufmerksamkeitsvorlesungen.",
        resultHint: "Alerting, Orienting und Konflikt sind RT-Differenzen für drei Aufmerksamkeitsnetzwerke: Warnreize beschleunigen (Alerting), räumliche Hinweise helfen zusätzlich (Orienting), inkongruente Flankierpfeile bremsen (Konflikt). Alle drei sind typischerweise positiv, Konflikt am größten."
    },
    attentional_blink: {
        studentAction: "Studierende identifizieren zwei Targets in einem raschen visuellen Strom.",
        principle: "Zeitliche Grenzen der Aufmerksamkeit unter RSVP.",
        projectorOutput: "T2-Genauigkeit nach Lag und Blink-Magnitude.",
        lectureHallFit: "Visuell einprägsam und theoretisch ergiebig, wenn zeitliche Begrenzungen das Thema sind.",
        resultHint: "Die Blink-Stärke ist die T2-Genauigkeit bei Lag 8 minus Lag 2 (bei korrektem T1). Typisch wird das zweite Ziel bei Lag 2 oft verpasst und bis Lag 8 wieder erkannt – ein deutlich positiver Wert ist der klassische Attentional Blink. T1-Erkennung ist die Trefferquote für das erste Ziel."
    },
    inhibition_of_return: {
        studentAction: "Studierende klassifizieren ein Dreieck (nach oben oder unten zeigend), das nach einem nicht-prädiktiven Aufblinken mit längerem Cue-Target-Abstand erscheint.",
        principle: "Aufmerksamkeitsorientierung kann sich über die Zeit in Inhibition umkehren.",
        projectorOutput: "Cueing-Kosten bei langen Verzögerungen und der IOR-Effekt.",
        lectureHallFit: "Am besten für spätere Sitzungen, wenn einfache Cueing-Effekte bereits bekannt sind. Es ist die Anordnung des Posner-Cueings mit einem nicht-prädiktiven Aufblinken (die angekündigte Seite enthält das Ziel in der Hälfte der Durchgänge) und längerem Abstand zwischen Cue und Ziel (standardmäßig im Mittel 600 ms, je Durchgang um bis zu 100 ms variiert; einstellbar von 300 bis 1.500 ms): Die Aufmerksamkeit hat den Ort schon verlassen, und Reaktionen dort sind langsamer. Seit 1.1 klassifizieren die Studierenden die Form des Ziels, ein Dreieck nach oben oder unten, statt seinen Ort, wie beim Posner-Cueing 1.1: Eine Lokalisationsantwort vermischt Cueing mit Response Priming, eine Diskriminationsantwort nicht.",
        resultHint: "Der IOR-Wert ist die Differenz Cued-RT - Uncued-RT. Beim langen Cue-Ziel-Abstand ist ein positiver Wert typisch: Am zuvor aufgeblinkten Ort fällt die Reaktion langsamer aus, weil die Aufmerksamkeit nur zögerlich dorthin zurückkehrt – das Gegenteil des frühen Cueing-Vorteils."
    },
    visual_search_2afc: {
        studentAction: "Studierende lokalisieren ein Target unter leichten und schwierigen Suchbedingungen.",
        principle: "Sucheffizienz und die Logik von Set-Size-Effekten.",
        projectorOutput: "Such-Steigungen (ms pro Objekt auf dem Bildschirm) und die Differenz zwischen Merkmals- und Konjunktionssuche.",
        lectureHallFit: "Starke Visuals, einfache Steuerung und ein sehr klares Aggregatmuster.",
        resultHint: "Die Steigungen zeigen, wie viel Suchzeit jedes weitere Objekt auf dem Bildschirm kostet; die Objekte beider Felder zählen zusammen. Die Merkmalssteigung liegt typisch nahe null, weil die abweichende Farbe sofort ins Auge springt; die Konj.-Steigung ist deutlich positiv, weil Objekt für Objekt gesucht wird – der Gap-Effekt ist die Differenz der beiden."
    },
    popout_search: {
        studentAction: "Studierende beurteilen, ob ein Target in Merkmals- und Konjunktionssucharrays vorhanden ist.",
        principle: "Merkmalssuche versus Konjunktionssuche.",
        projectorOutput: "Median-RT und Steigungsunterschiede zwischen Suchmodi.",
        lectureHallFit: "Derselbe Kontrast Merkmals- gegen Konjunktionssuche wie in der 2AFC-Kernversion, aber mit der klassischen Entscheidung vorhanden oder nicht (Treisman & Gelade, 1980): Die Hälfte der Anordnungen enthält kein Ziel, sodass die Studierenden auch die erschöpfende Suche erleben. Nur die leichte Bedingung ist eine Pop-out-Suche; die Steigungen stammen aus den Durchgängen mit Ziel. Die 2AFC-Version liefert sauberere Steigungen mit weniger Durchgängen; diese Variante passt, wenn Durchgänge ohne Ziel Teil der Lehreinheit sind.",
        resultHint: "Jede Steigung ist die zusätzliche Suchzeit pro weiterem Objekt (ms / Item). Die Merkmalssteigung liegt typisch nahe null (der andersfarbige Kreis fällt sofort auf), die Konjunktionssteigung ist deutlich positiv; daher sind die Median-RTs in der Konjunktionsbedingung langsamer."
    },
    location_probability: {
        studentAction: "Studierende suchen ein liegendes T zwischen Ls und geben an, in welche Richtung sein Stiel zeigt. Ohne ihr Wissen erscheint das T im ersten Teil in einem Viertel der Anzeige häufiger (Lernen von Ortswahrscheinlichkeiten, auch Probability Cueing). Im zweiten Teil sind alle Viertel gleich wahrscheinlich; das prüft, ob der gelernte Bias bleibt. Eine Abschlussfrage erfasst, wo das T am häufigsten erschien.",
        principle: "Ein Ziel unter ähnlichen Buchstaben finden.",
        projectorOutput: "Suchzeiten für das häufige und die anderen Viertel in Teil 1 (Training) und Teil 2 (alle Viertel gleich wahrscheinlich). Die Hauptzahl ist der Vorteil in Teil 1 in ms; er enthält kurzfristige Wiederholungseffekte. Das Dashboard ergänzt den Vorteil in Teil 2 mit Intervall und d_z (der Beleg für Lernen), beschreibende Wiederholungskontrollen und den Anteil der Studierenden, die ihr häufiges Viertel benannt haben.",
        lectureHallFit: "Läuft ohne Pausen. Die Sitzung vor der Veranstaltung oder bei stummgeschaltetem Projektor anlegen, weil die Sitzungsansicht das Design beschreibt. Vor der Auflösung nicht verraten, was gemessen wird; während der Bearbeitung die Projektoransicht statt des Dashboards zeigen; um Ruhe bitten, bis alle die Abschlussfrage beantwortet haben. Studierende sehen ihr eigenes Ergebnis erst nach der Freigabe des Klassenergebnisses.",
        resultHint: "Im ersten Teil erschien das T in einem Viertel häufiger als in den anderen: dein häufiges Viertel. Dein Vorteil, Teil 1 ist deine Suchzeit in den anderen Vierteln minus deine Suchzeit im häufigen Viertel; ein positiver Wert heißt, dass du dort schneller warst, wo das T oft war. Ein Teil dieses Vorteils entsteht, weil das T oft im selben Viertel wie im Bild davor erschien. In Teil 2 waren alle Viertel gleich wahrscheinlich; ein Vorteil, der dort bleibt, ist das bessere Zeichen dafür, dass du gelernt hast, wohin du schauen musst. Ein einzelnes Ergebnis schwankt stark; der Klassenmittelwert zeigt den Effekt."
    },
    n_back: {
        studentAction: "Studierende entscheiden, ob das aktuelle Item mit einem von vor n Schritten übereinstimmt.",
        principle: "Kontinuierliche Aktualisierung und Belastung des Arbeitsgedächtnisses.",
        projectorOutput: "Trefferquote, Falschalarmquote, d-prime und RT.",
        lectureHallFit: "Kompakt und vielen Studierenden vertraut, mit intuitiv verständlicher Lastmanipulation.",
        resultHint: "d-prime zeigt, wie gut Zielreize von Nicht-Zielen unterschieden wurden; Werte deutlich über 0 sind typisch, je höher, desto besser das Updating im Arbeitsgedächtnis. Viele Treffer bei wenigen Falschalarmen ergeben ein hohes d-prime, die Median RT zeigt das Antworttempo."
    },
    digit_span: {
        studentAction: "Studierende reproduzieren kurze Ziffernfolgen vorwärts und rückwärts, je Länge zwei verschiedene Folgen; eine Länge zählt, wenn eine davon richtig ist, und eine Richtung endet nach zwei Fehlern bei einer Länge.",
        principle: "Kapazitätsgrenzen des unmittelbaren Gedächtnisses und die Zusatzanforderung der Rückwärtsspanne.",
        projectorOutput: "Vorwärtsspanne als Hauptwert, Vorwärts- und Rückwärtsspanne nebeneinander; das Dashboard zeigt zusätzlich den Anteil richtiger Folgen je Richtung und wie viele Studierende die längste Länge geschafft oder die erste verfehlt haben.",
        lectureHallFit: "Kurz, intuitiv und leicht an klassische Kapazitätsideen anschließbar. Zwei Folgen je Länge (die Konvention klinischer Spannentests und von Treviño et al., 2021) machen eine Spanne weniger abhängig von einer einzelnen leichten oder schweren Folge als das bisherige Protokoll mit einer Folge, das in den Einstellungen verfügbar bleibt. Typisch 4 bis 8 Minuten für beide Richtungen; eine Richtung allein dauert 2 bis 4 Minuten. Die visuelle Darbietung im Browser ist eine Anpassung des gesprochenen Tests und trägt keine klinischen Normen.",
        resultHint: "Die Vorwärtsspanne beschreibt, wie viele Ziffern du hier in ihrer gezeigten Reihenfolge wiedergeben konntest. Rückwärts musstest du die Reihenfolge zusätzlich umkehren; beide Ergebnisse werden deshalb getrennt gezeigt. Zwei Folgen pro Länge verringern den Einfluss einer einzelnen günstigen oder ungünstigen Folge. Ein kurzer Durchlauf kann durch Strategie, Aufmerksamkeit, Übung und Eingabe beeinflusst werden. Das Ergebnis ist eine Unterrichtsdemonstration ohne diagnostische Normierung.",
        teachingNote: "Die Vorwärtsspanne zeigt, wie viele Ziffern die Studierenden in der gezeigten Reihenfolge wiedergeben konnten. Rückwärts musste die Reihenfolge zusätzlich umgekehrt werden; deshalb stehen beide Spannen nebeneinander und werden nicht gemittelt. Zwei Folgen je Länge machen eine Spanne weniger abhängig von einer einzelnen leichten oder schweren Folge. Eine Spanne von mindestens der längsten Länge ist eine Untergrenze; unter der ersten Länge zählt als eins weniger als der Start. Diese Browserfassung ist eine Lehradaption ohne diagnostische Normen.",
        discussionQuestions: [
            "Warum liefern zwei Folgen je Länge eine stabilere Schätzung als eine?",
            "Was bedeutet „mindestens“ an der längsten Länge für den Klassenmittelwert?",
            "Warum ist die Rückwärtsspanne meist kürzer als die Vorwärtsspanne?",
            "Warum gibt es für diese visuelle Browserfassung keine klinischen Normen?"
        ]
    },
    spatial_working_memory: {
        studentAction: "Studierende reproduzieren Folgen räumlicher Positionen auf einem Raster.",
        principle: "Kapazität des visuell-räumlichen Arbeitsgedächtnisses.",
        projectorOutput: "Spannenschätzung und Genauigkeit nach Sequenzlänge.",
        lectureHallFit: "Touch-freundlich und nützlich für den Vergleich verbaler und räumlicher Gedächtnisleistungen.",
        resultHint: "Die Gedächtnisspanne (Schwelle) schätzt die räumliche Arbeitsgedächtniskapazität: die längste noch zuverlässig reproduzierte Blockfolge, bei Erwachsenen meist etwa 5–6. Die Genauigkeit nach Sequenzlänge bleibt bei kurzen Folgen hoch und fällt oberhalb dieser Spanne deutlich ab."
    },
    change_detection: {
        studentAction: "Studierende entscheiden, ob sich ein visuelles Array nach einer kurzen Verzögerung verändert hat.",
        principle: "Grenzen des visuellen Arbeitsgedächtnisses und Kapazitätsschätzung.",
        projectorOutput: "Genauigkeit nach Setgröße und eine Kapazitätsschätzung K.",
        lectureHallFit: "Geeignet, wenn die Veranstaltung Messungen des Arbeitsgedächtnisses in den Mittelpunkt stellt.",
        resultHint: "Die Visuelle Arbeitsgedächtniskapazität (K nach Cowan) schätzt, wie viele Quadrate gleichzeitig im Gedächtnis gehalten wurden. In einem kurzen Durchlauf wie diesem erreichen Studierende meist etwa 2 bis 3 Elemente, klassische Laborschätzungen liegen bei etwa 3 bis 4. Bei Set-Größe 2 ist die Genauigkeit meist sehr hoch, bei Set-Größe 4 und 6 sinkt sie, während K sich einpendelt."
    },
    serial_reaction_time: {
        studentAction: "Studierende reagieren schnell auf Orte, während sich verborgene Regelmäßigkeiten wiederholen.",
        principle: "Implizites Sequenzlernen.",
        projectorOutput: "Median-RT für wiederholte versus zufällige Struktur und die Störungskosten.",
        lectureHallFit: "Eleganter Nachweis im Unterricht, dass Lernen auch ohne Bewusstheit entstehen kann.",
        resultHint: "Die Störungskosten (Zufalls-RT minus Sequenz-RT) zeigen, um wie viel langsamer die Reaktionen werden, sobald die geübte Abfolge durch zufällige Positionen ersetzt wird. Ein deutlich positiver Wert spricht für implizites Sequenzlernen – oft, ohne dass die Abfolge bewusst auffällt."
    },
    signal_detection: {
        studentAction: "Studierende entscheiden, ob ein schwaches Signal in visuellem Rauschen vorhanden ist.",
        principle: "Sensitivität, Entscheidungskriterium und Entscheidungen unter Unsicherheit.",
        projectorOutput: "Trefferquote, Falschalarmquote, d-prime und Kriterium.",
        lectureHallFit: "Eine hervorragende Brücke zwischen Aufmerksamkeitsvorlesungen und Psychophysik.",
        resultHint: "Die Sensitivität (d') – aus Trefferquote und Falschalarmquote berechnet – zeigt, wie gut Signal und Rauschen getrennt wurden: je höher, desto besser; um 0 heißt Raten. Das Kriterium (c) misst die Antworttendenz: positiv heißt vorsichtig (eher Rauschen), negativ liberal (eher Signal)."
    },
    motion_decision: {
        studentAction: "Studierende beurteilen die Bewegungsrichtung in verrauschten Punktwolken.",
        principle: "Perzeptuelle Evidenzakkumulation unter Unsicherheit.",
        projectorOutput: "Genauigkeit nach Kohärenz und eine Sensitivitätssteigung.",
        lectureHallFit: "Visuell ansprechend und nützlich, um psychometrische Schwierigkeit zu besprechen.",
        resultHint: "Von 5 % zu 30 % Kohärenz steigt die Genauigkeit typischerweise, und die RT sinkt, weil mehr gemeinsam bewegte Punkte die Richtung leichter erkennbar machen. Die Sensitivitätssteigung gibt diesen Genauigkeitszuwachs pro Kohärenzeinheit an; erwartet wird eine klar positive Steigung."
    },
    navon_global_local: {
        studentAction: "Studierende identifizieren Buchstaben auf globaler oder lokaler Ebene in hierarchischen Stimuli.",
        principle: "Global-lokale Verarbeitung und hierarchische Wahrnehmung.",
        projectorOutput: "Globalitätsvorsprung und Genauigkeitsmuster.",
        lectureHallFit: "Eine starke konzeptuelle Ergänzung für Wahrnehmungs- oder Aufmerksamkeitsveranstaltungen.",
        resultHint: "Der Globalitätsvorsprung (Lokale RT - Globale RT) ist typischerweise positiv: Der große Buchstabe wird schneller erkannt als die kleinen. Auch der Interferenz-Effekt (Inkongruente RT - Kongruente RT) ist meist positiv, weil ein widersprechender Buchstabe auf der anderen Ebene bremst."
    },
    mental_rotation_letters: {
        studentAction: "Studierende beurteilen, ob rotierte Buchstaben normal oder spiegelverkehrt sind.",
        principle: "Mentale Transformation und räumliche Repräsentation.",
        projectorOutput: "RT und Fehlerrate nach Winkel und die Rotationssteigung.",
        lectureHallFit: "Klassisch, intuitiv und mit einem Muster, das Studierende sofort verstehen.",
        resultHint: "Die Rotationssteigung gibt an, wie viel ms jedes zusätzliche Grad Drehung kostet, wenn der Buchstabe im Kopf aufgerichtet wird. Erwartet wird eine positive Steigung: Die RT nach Winkel steigt von 0° bis 180° stetig an – das klassische Zeichen eines analogen mentalen Drehprozesses. Die Fehler nach Winkel zeigen, ob die längeren Zeiten bei großen Winkeln mit mehr Fehlern einhergingen."
    },
    mental_rotation_objects: {
        studentAction: "Studierende vergleichen rotierte 3D-Objekte und entscheiden über gleich versus spiegelverkehrt.",
        principle: "Mentale Rotation bei komplexen räumlichen Formen.",
        projectorOutput: "Winkelabhängige RT und Fehlerrate und die Rotationssteigung.",
        lectureHallFit: "Eine reichere Fortsetzung, sobald die Grundidee mentaler Rotation etabliert ist.",
        resultHint: "Die 3D-Rotationssteigung gibt an, wie viele ms jedes Grad Winkeldifferenz zwischen den Objekten zusätzlich kostet. Die RT nach Winkeldifferenz steigt typischerweise von 0° bis 180° an – eine klar positive Steigung zeigt, dass ein Objekt gedanklich in Deckung gedreht wird. Die Fehler nach Winkeldifferenz zeigen, ob die längeren Zeiten bei großen Winkeln mit mehr Fehlern einhergingen."
    },
    mueller_lyer: {
        studentAction: "Studierende beurteilen, welche von zwei Mueller-Lyer-Figuren länger erscheint.",
        principle: "Wahrnehmung ist konstruktiv und kann systematisch verzerrt sein.",
        projectorOutput: "Illusionsbias bei gleich langen Linien und Umkehrraten über die Klasse.",
        lectureHallFit: "Unmittelbare subjektive Erfahrung plus Aggregatbestätigung macht die Aufgabe vorlesungstauglich.",
        resultHint: "Die Illusionsstärke zeigt, wie oft bei gleich langen Linien die Außenpfeil-Linie als länger gewählt wurde; Werte klar über 50 % belegen den klassischen Effekt. Illusion vs. Realität zählt, wie oft sie selbst dann gewählt wurde, wenn die Innenpfeil-Linie wirklich länger war."
    },
    psychomotor_vigilance: {
        studentAction: "Studierende warten nach unvorhersehbarer Verzögerung auf ein Signal und reagieren so schnell wie möglich.",
        principle: "Aufrechterhaltene Aufmerksamkeit schwankt über die Zeit selbst bei sehr einfachen Aufgaben.",
        projectorOutput: "Median-RT, Lapse-Anzahl, Anteil langsamer Trials und RT-Variabilität.",
        lectureHallFit: "Kurz, robust und gut auf Smartphones als Basisdemonstration von Aufmerksamkeit.",
        resultHint: "Lapses sind sehr langsame Reaktionen (RT ≥ 500 ms); bei wacher Daueraufmerksamkeit bleiben sie selten. Eine niedrige Median-RT und eine geringe RT Variability stehen für stabile Reaktionsbereitschaft; viele Lapses und hohe Variabilität sind klassische Zeichen nachlassender Vigilanz."
    },
    redundant_target: {
        studentAction: "Studierende drücken so schnell wie möglich eine Taste, sobald links vom Fixationskreuz, rechts davon oder auf beiden Seiten zugleich ein Punkt aufblitzt (ein und zwei Punkte gleich oft). In einigen Durchgängen erscheint kein Punkt; dann ist keine Reaktion gefragt.",
        principle: "Einfache Reaktionen auf kurze visuelle Signale.",
        projectorOutput: "Median-Reaktionszeit bei einem Punkt und bei zwei Punkten sowie der Redundanzgewinn (ein Punkt minus zwei Punkte). Das Dashboard zeigt zusätzlich beide Seiten getrennt, den Gewinn gegenüber der schnelleren Seite, verpasste Punkte, Falschalarme und zu frühe Reaktionen.",
        lectureHallFit: "Für Studierende heißt sie Punkt-Reaktionsaufgabe; der Name verrät den Effekt nicht, sodass ein Kurs das Design selbst erarbeiten kann. Etwa zweieinhalb Minuten mit nur einer Antworttaste, auch auf dem Handy im Querformat. Auf zwei Punkte wird etwas schneller reagiert als auf einen (Redundant-Target-Effekt; Schmid & Schenk, 2022). In Millisekunden ist der Effekt klein, als standardisierter Effekt groß: Die Meta-Analyse von Schmid, Hesse & Schenk (2023) schätzt nach Korrektur für Publikationsverzerrung g = 0,96 für gesunde Erwachsene und findet etwa 14 Personen ausreichend, um den Gruppeneffekt mit 95 % Teststärke nachzuweisen, während Einzelpersonen ihn oft nicht zeigen – ein guter Anlass, über Aussagen für Gruppen und für Einzelfälle zu sprechen. Ablauf und Auswertung folgen dem Labor der Kollegin, die die Aufgabe vorgeschlagen hat: ein und zwei Punkte gleich oft, das Fixationskreuz immer sichtbar, der Ein-Punkt-Wert als Mittel aus linkem und rechtem Median.",
        resultHint: "Der Redundanzgewinn ist deine Median-Reaktionszeit bei einem Punkt (links und rechts gemittelt) minus deine Median-Reaktionszeit bei zwei Punkten. Ein positiver Wert bedeutet, dass du schneller warst, wenn zwei Punkte erschienen: der Redundant-Target-Effekt. Der Effekt ist klein, deshalb schwankt ein einzelnes Ergebnis stark und kann auch negativ sein; der Klassendurchschnitt zeigt den Effekt."
    },
    rapid_visual_processing: {
        studentAction: "Studierende überwachen schnelle Ziffernströme und berichten, ob die Zielsequenz erschien.",
        principle: "Kontinuierliche Aufmerksamkeit hängt davon ab, unter Zeitdruck den jüngsten Kontext aktiv zu halten.",
        projectorOutput: "Trefferquote, Falschalarmquote, d-prime und mediane Detektions-RT.",
        lectureHallFit: "Erzeugt einen klaren Geschwindigkeits-Genauigkeits-Kompromiss in einer kompakten Überwachungsaufgabe.",
        resultHint: "d-prime misst, wie zuverlässig die Folge 2-4-6 von gewöhnlichen Ziffernströmen unterschieden wurde: 0 entspricht Raten, höhere Werte bedeuten präzisere Daueraufmerksamkeit. Treffer sind erkannte Zielfolgen, FA (Falschalarme) gemeldete Folgen, die gar nicht kamen."
    },
    left_right: {
        studentAction: "Studierende reagieren auf das Wort LINKS oder RECHTS und ignorieren seine Position auf dem Bildschirm.",
        principle: "Kompatibilitätseffekte können aus irrelevanter räumlicher Kodierung entstehen.",
        projectorOutput: "Korrespondierende versus nicht korrespondierende RT und der räumliche Kompatibilitätseffekt.",
        lectureHallFit: "Schnell erklärt, kurz durchgeführt und nützlich zum Vergleich Simon-ähnlicher Konfliktquellen.",
        resultHint: "Der Raumeffekt ist die Nicht-korresp. RT minus die Korresp. RT: die Verlangsamung, wenn das Wort LINKS oder RECHTS auf der Gegenseite seiner Bedeutung erscheint. Typisch sind einige zehn ms im Plus - die irrelevante Position aktiviert automatisch die gleichseitige Antwort."
    },
    donders_response_types: {
        studentAction: "Studierende bearbeiten Blöcke mit einfacher RT, Go/No-Go und Wahlreaktionen.",
        principle: "Zusätzliche mentale Operationen erhöhen die gesamte Verarbeitungszeit.",
        projectorOutput: "Median-RT in jedem Block plus Go/No-Go- und Wahlkosten.",
        lectureHallFit: "Historisch wichtig und leicht mit mentaler Chronometrie in der Vorlesung verknüpfbar.",
        resultHint: "Die Einfache RT ist die schnellste Basis; Go / No-Go verlangt zusätzlich das Unterscheiden der Reize, die Wahl-RT außerdem die Antwortauswahl. Die Kosten sind jeweils die Block-RT minus die Einfache RT - typisch beide positiv, mit Einfache RT < Go / No-Go < Wahl-RT."
    },
    stimulus_quality: {
        studentAction: "Studierende identifizieren klare und degradierte Ziffern mit derselben Tastenbelegung.",
        principle: "Verlangsamung kann schon bei der perzeptuellen Enkodierung vor der Reaktionsauswahl entstehen.",
        projectorOutput: "Klare versus degradierte RT und die Kosten der Reizqualität.",
        lectureHallFit: "Einfache Steuerung und eine direkte Demonstration perzeptueller Verlangsamung.",
        resultHint: "Die Qualitätskosten sind die RT für Degradierte Reize minus die RT für Klare Reize: die zusätzliche Zeit, um die Ziffer zu erkennen, wenn sie visuell verrauscht ist. Typisch ist ein positiver Wert, denn schlechtere Reizqualität verlangsamt die frühe Wahrnehmungsverarbeitung."
    },
    posner_letter_match: {
        studentAction: "Studierende entscheiden, ob zwei Buchstaben denselben Namen haben, egal ob sie gleich aussehen (AA) oder sich in Groß- und Kleinschreibung unterscheiden (Aa).",
        principle: "Identische Buchstaben lassen sich über ihre visuelle Form abgleichen; Buchstaben in unterschiedlicher Schreibweise nur über ihren Namen, und das dauert länger (Posner & Mitchell, 1967).",
        projectorOutput: "Median-RT für physisch identische (AA) und namensidentische (Aa) Paare sowie die Namenskosten (Aa minus AA).",
        lectureHallFit: "Eine Instruktion für die ganze Aufgabe und ein klassischer Einstieg in mentale Chronometrie und Repräsentationsebenen.",
        resultHint: "Die Namenskosten sind die RT für Namensidentität (Aa) minus die RT für physische Identität (AA), jeweils aus richtigen Gleich-Antworten. AA lässt sich schon an der Form abgleichen, Aa erst über die Buchstabennamen, daher sind die Kosten typischerweise positiv (Posner & Mitchell, 1967). Jede Person beantwortet nur wenige Paare pro Typ, daher streuen Einzelwerte stark und können sogar negativ sein; den Effekt bildet der Klassenmittelwert ab. Eine niedrige Genauigkeit bei Aa-Paaren heißt meist, dass nach dem Aussehen statt nach dem Namen entschieden wurde."
    },
    hearts_and_flowers: {
        studentAction: "Studierende reagieren auf dieselbe oder die gegenüberliegende Seite, je nachdem ob sie HERZ oder BLUME sehen.",
        principle: "Exekutive Kontrolle umfasst sowohl Regelaufrechterhaltung als auch Inhibition.",
        projectorOutput: "RT und Genauigkeit nach kongruenten, inkongruenten und gemischten Blöcken.",
        lectureHallFit: "Studierende spüren die Kosten gemischter Regeln unmittelbar.",
        resultHint: "Die Mischkosten sind die RT im Gemischten Block minus die RT im Herz-Block: die Verlangsamung, wenn sich Herz-Regel (gleiche Seite) und Blumen-Regel (Gegenseite) abwechseln. Typisch positiv; der Blumen-Block ist meist ebenfalls langsamer, weil der gleichseitige Impuls gehemmt werden muss."
    },
    trail_making: {
        studentAction: "Studierende verbinden Elemente der Reihenfolge nach, zuerst innerhalb einer Sequenz und dann unter alternierendem Wechsel zwischen Mengen.",
        principle: "Visuelle Suche, Verarbeitungsgeschwindigkeit und Wechselkosten lassen sich in einem einfachen Format trennen.",
        projectorOutput: "Bearbeitungszeit für Teil A und B plus die Switch-Kosten B-A.",
        lectureHallFit: "Touch-freundlich und leicht zu erklären als Brücke zwischen Neuropsychologie und kognitiver Kontrolle.",
        resultHint: "Die Wechselkosten geben an, wie viel länger Teil B (abwechselnd 1-A-2-B) gegenüber Teil A (nur Zahlen) dauert. Teil B ist typischerweise deutlich langsamer, weil das ständige Umschalten zwischen Zahlen- und Buchstabenreihe zusätzliche exekutive Kontrolle verlangt."
    },
    card_sorting: {
        studentAction: "Studierende legen Bildkarten (Farbe, Form, Anzahl) auf eine von vier Schlüsselkarten, erschließen die verborgene Sortierregel allein aus dem Feedback richtig/falsch und müssen bemerken, wenn sie ohne Ankündigung wechselt.",
        principle: "Lernen einer verborgenen Sortierregel allein aus dem Feedback richtig/falsch (Grant & Berg, 1948).",
        projectorOutput: "Mittlere Fehlerzahl gesamt, Fehler in jeder abgeschlossenen Kategorie (Farbe, Form, Anzahl, je zweimal), perseverative Fehler, abgeschlossene Kategorien, Karten bis zur ersten Kategorie und wie oft die Regel nach einer richtigen Serie verloren ging (Heatons „failures to maintain set“).",
        lectureHallFit: "Selbstgetaktet und im Gefühl ganz anders als RT-Aufgaben; der unangekündigte Regelwechsel ist ein starker Moment für die Nachbesprechung zu Set-Wechsel und Perseveration (Milner, 1963), solange ihn vorher niemand erwähnt.",
        resultHint: "Fehler gesamt zählt die falsch sortierten Karten. Nach jeder abgeschlossenen Kategorie wechselte die Sortierregel ohne Ankündigung; etwa ein Fehler pro Wechsel ist daher kaum vermeidbar. Perseverative Fehler sind falsche Zuordnungen nach einer Regel, an der du festgehalten hast, obwohl sie falsch war – meist die Regel, die gerade aufgehört hatte zu gelten. Flexibilität zeigt sich darin, wie schnell du sie nach dem ersten „Falsch“ aufgibst. Kategorien zählt, wie viele der 6 Regelphasen (Farbe, Form, Anzahl, je zweimal) du abgeschlossen hast."
    },
    symbol_digit_substitution: {
        studentAction: "Studierende verwenden eine sichtbare Codetabelle, um Symbole so schnell wie möglich Ziffern zuzuordnen.",
        principle: "Verarbeitungsgeschwindigkeit spiegelt mehrere koordinierte Operationen statt eines einzigen reinen Prozesses.",
        projectorOutput: "Korrekte Zuordnungen, Genauigkeit, mediane RT und frühe versus späte Verlangsamung.",
        lectureHallFit: "Schnell, inklusiv und leicht für große Gruppen auszuwerten.",
        resultHint: "Korrekt und Median RT erfassen die Verarbeitungsgeschwindigkeit beim Zuordnen der Symbole zu Ziffern. Späte - frühe RT vergleicht die zweite mit der ersten Hälfte: Werte um oder unter null sind typisch, da die Paare vertrauter werden; deutlich positive Werte zeigen Verlangsamung."
    },
    // >>> b3:21
    false_consensus: {
        studentAction: "Studierende beantworten vier feste Alltagsfragen zu ihren Vorlieben (Urlaub am Meer oder in den Bergen, ein Buch lesen oder einen Film ansehen, eine kleine Aufgabe am Vormittag oder am Abend beginnen, eine freie Stunde allein oder mit anderen) mit Option A oder B; nach jeder Wahl schätzen sie, wie viel Prozent der Personen, die die Aufgabe heute im Kurs bearbeiten, Option A wählen werden, sich selbst eingeschlossen (eine ganze Zahl von 0 bis 100). Jede Frage kann ausgelassen werden.",
        principle: "Vier kurze Fragen zu deinen Vorlieben, jeweils mit einer Schätzung für deinen Kurs.",
        projectorOutput: "Nach der Freigabe vier getrennte Karten, eine pro Frage: die mittlere Schätzung des Anteils von Option A unter den A-Wählenden und unter den B-Wählenden als Balken auf einer Achse von 0 bis 100 % mit der Zahl der Personen, der Unterschied A-Wählende minus B-Wählende in Prozentpunkten mit Welch-Intervall und der beobachtete Anteil von A unter den vollständigen Antworten des Kurses als gestrichelte Linie. Über die Fragen wird nichts gemittelt.",
        lectureHallFit: "Zwei bis vier Minuten im eigenen Tempo, auch auf dem Handy im Hochformat. Studierende sehen die Aufgabe als „Entscheiden und einschätzen“. Der False-Consensus-Effekt nach Ross, Greene und House (1977) mit vier eigenen, ungetesteten und noch nicht pilotierten Präferenzfragen: Die Vergleichsgruppen bilden sich pro Frage durch die eigene Wahl, deshalb beschreibt der Unterschied diesen Kurs und ist kein randomisierter Effekt, und starke Mehrheiten können eine Gruppe klein oder leer lassen. Der Server gleicht die vier Fragenreihenfolgen und pro Frage die Position der beiden Optionen aus. Gesprächsanlässe: Warum werden die Schätzungen der beiden Wahlgruppen verglichen und nicht eine Schätzung mit dem beobachteten Anteil? Was prägt eine Schätzung außer der eigenen Wahl? Warum sagt eine einzelne Antwort nichts Stabiles über eine Person?",
        resultHint: "Menschen halten die eigene Wahl häufig für verbreiteter als Menschen, die anders wählen. Diesen Unterschied zwischen den Wahlgruppen bezeichnet man als False-Consensus-Effekt. Hier vergleichen wir deshalb, wie A- und B-Wählende denselben Anteil von A einschätzen. Die Referenzlinie zeigt den Anteil unter den vollständigen Antworten unseres Kurses. Wissen über andere, eigene Erfahrungen und die Zusammensetzung der Gruppe können die Schätzungen ebenfalls beeinflussen. Aus einer einzelnen Antwort lässt sich keine stabile Eigenschaft oder allgemeine Unvernunft ableiten.",
        teachingNote: "Plane 2–4 Minuten ein und lasse zunächst ohne Diskussion antworten. Vergleiche später für jede Frage die Schätzungen von A- und B-Wählenden. Kleine Wahlgruppen können stark schwanken. Die tatsächliche Kursverteilung ist eine zusätzliche Orientierung. Menschen halten die eigene Wahl häufig für verbreiteter als Menschen, die anders wählen; diesen Unterschied zwischen den Wahlgruppen bezeichnet man als False-Consensus-Effekt. Die Referenzlinie zeigt den Anteil unter den vollständigen Antworten des Kurses. Wissen über andere, eigene Erfahrungen und die Zusammensetzung der Gruppe können die Schätzungen ebenfalls beeinflussen, und aus einer einzelnen Antwort lässt sich keine stabile Eigenschaft oder allgemeine Unvernunft ableiten.",
        discussionQuestions: [
            "Bei welchen Fragen schätzten die A-Wählenden einen höheren Anteil von A als die B-Wählenden, und wie groß war der Unterschied?",
            "Warum vergleichen wir die beiden Wahlgruppen miteinander und nicht jede Schätzung mit dem beobachteten Anteil?",
            "Was könnte eine Schätzung außer der eigenen Wahl prägen: Wissen über den Kurs, eigene Erfahrungen oder die Zusammensetzung der Gruppe?",
            "Warum können kleine oder sehr ungleiche Wahlgruppen den Unterschied stark schwanken lassen?"
        ]
    },
    // <<< b3:21
    // >>> b3:22a
    allais_choices: {
        studentAction: "Studierende beantworten zuerst eine Verständnisfrage zu Gewinnchancen (20\u00a0%, 50\u00a0% oder 80\u00a0%; nach einer Korrektur ein zweiter Versuch; ein zweiter Fehler oder Auslassen beendet den Durchgang ohne Entscheidungen). Danach treffen sie zwei hypothetische Wahlen zwischen vorgestellten Geldangeboten: A (sicher 1\u00a0000\u00a0000\u00a0€) oder B (89\u00a0% 1\u00a0000\u00a0000\u00a0€, 10\u00a0% 5\u00a0000\u00a0000\u00a0€, 1\u00a0% 0\u00a0€) sowie C (11\u00a0% 1\u00a0000\u00a0000\u00a0€) oder D (10\u00a0% 5\u00a0000\u00a0000\u00a0€), jeweils auch „Beide gleich attraktiv“ oder ausgelassen, gespeichert mit „Entscheidung speichern“. Die Reihenfolge der beiden Wahlen und das Angebot auf der ersten Karte sind über die Klasse ausgeglichen.",
        principle: "Zwei Entscheidungen zwischen vorgestellten Geldangeboten.",
        projectorOutput: "Nach der Freigabe: der Anteil des klassischen Allais-Musters A und D unter den Personen mit zwei strikten Wahlen (Wilson-Intervall) als Hauptwert, daneben der umgekehrte Wechsel B und C in einer eigenen Zeile und einem eigenen Balken, nie hinzuaddiert; die vier Muster AC, AD, BC und BD als Balken mit n; daneben die 3 × 3-Tabelle aller vollständigen Antwortkombinationen (A, B oder gleich attraktiv nach C, D oder gleich attraktiv), jede Zelle mit Anzahl und Anteil an allen vollständigen Datensätzen; eine Zeile mit den vollständigen Datensätzen, den strikten, denen mit mindestens einem „gleich attraktiv“ und denen mit einer ausgelassenen Entscheidung; die Durchgänge mit nicht gelöster Verständnisfrage unter den Gründen außerhalb der Hauptauswertung. Das Fenster „Auflösung“ zeigt beide Entscheidungen auf denselben 100 Fällen und im zweiten Schritt die vier Geld-Erwartungswerte. Keine Gesamtquote „irrationaler“ Entscheidungen und keine persönliche Diagnose.",
        lectureHallFit: "Plane 2–4 Minuten plus Besprechung ein; Laptops und Handys im Hochformat. Studierende sehen die Aufgabe als „Zwei Entscheidungen“; die Wörter Allais, Unabhängigkeitsaxiom und Erwartungswert bleiben bis zur Freigabe verborgen. Bitte Wahrscheinlichkeiten und Betrag voneinander unterscheiden lassen, ohne die späteren Vergleichsmuster zu verraten. Bei Allais wird zweimal gewählt. Besprich danach zuerst die beobachteten Kombinationen, dann die gemeinsame Konsequenzänderung und zuletzt den Geld-Erwartungswert. Gleichgültigkeit ist eine zulässige Antwort. Nach Allais (1953) mit der klassischen Wahrscheinlichkeitsstruktur und eigenen Texten mit hypothetischen Eurobeträgen; alle Gewinne bleiben vorgestellt, es gibt weder Zahlung noch eine ausgelöste Lotterie. Der Server weist die Reihenfolge der beiden Wahlen (A oder B zuerst, C oder D zuerst) in zufälligen Zweierblöcken zu und innerhalb jeder Reihenfolge, welches Angebot jedes Paares auf der ersten Karte steht, in eigenen Zweierblöcken; die Kennungen A bis D bleiben beim jeweiligen Inhalt. Ein gültiger Datensatz enthält Antworten zu beiden Wahlen („Beide gleich attraktiv“ ist eine Antwort, Auslassen fehlt); Bearbeitungszeiten werden nur beschreibend erfasst, und niemand wird wegen der Zeit ausgeschlossen. Deutsche und englische Durchgänge werden zusammengefasst (dieselben Beträge und Wahrscheinlichkeiten); der Methodenbereich nennt die Durchgänge je Sprache und die Materialversion. Die Freigabe beendet die Erhebung. Die getrennte Variante „Wiederholte Paarwahlen“ (Intransitivität nach Tversky, 1969) ist eine eigene Aufgabe in der Bibliothek: Sie wird nie an diesen Durchgang angehängt, und ihre Ergebnisse werden nie mit diesen verrechnet.",
        // the specification's teaching note (Lehrhinweis), verbatim: the students' explanation after the reveal
        resultHint: "Beim Allais-Vergleich ändern sich in beiden Angeboten dieselben 89 von 100 Fällen. Das Unabhängigkeitsaxiom der Erwartungsnutzentheorie verlangt, dass diese gemeinsame Änderung die Rangfolge der übrigen Angebote nicht umkehrt. Manche Menschen wählen A und D; dies ist das klassische Allais-Muster. Davon zu unterscheiden ist der Geld-Erwartungswert: Wer einen sicheren Gewinn bevorzugt, muss deshalb noch nicht gegen die Erwartungsnutzentheorie verstoßen. Zwei Antworten erlauben keine allgemeine Bewertung der Vernünftigkeit einer Person.",
        teachingNote: "Beim Allais-Vergleich ändern sich in beiden Angeboten dieselben 89 von 100 Fällen. Das Unabhängigkeitsaxiom der Erwartungsnutzentheorie verlangt, dass diese gemeinsame Änderung die Rangfolge der übrigen Angebote nicht umkehrt. Manche Menschen wählen A und D; dies ist das klassische Allais-Muster. Davon zu unterscheiden ist der Geld-Erwartungswert: Wer einen sicheren Gewinn bevorzugt, muss deshalb noch nicht gegen die Erwartungsnutzentheorie verstoßen. Zwei Antworten erlauben keine allgemeine Bewertung der Vernünftigkeit einer Person.",
        discussionQuestions: [
            "Welche Kombinationen hat die Klasse gewählt, und wie viele Personen wählten A und D oder B und C?",
            "Was haben die beiden Entscheidungen gemeinsam, wenn man beide auf dieselben 100 Fälle schreibt, und warum sollte diese gemeinsame Änderung nach der Erwartungsnutzentheorie keine Rangfolge umkehren?",
            "Warum kann die Wahl der sicheren 1\u00a0000\u00a0000\u00a0€ mit der Erwartungsnutzentheorie vereinbar sein, obwohl B den höheren Geld-Erwartungswert hat?",
            "Warum erlauben zwei Antworten keine Bewertung, wie vernünftig eine Person ist?"
        ]
    },
    // <<< b3:22a
    // >>> b3:22b
    repeated_pair_choices: {
        studentAction: "Studierende vergleichen 40-mal zwei vorgestellte Angebote: fünf feste Lotterien (von 5,00 € in 7 von 24 Fällen bis 4,00 € in 11 von 24, sonst 0 €), jedes Paar viermal, in vier Abschnitten zu je zehn. Jede Karte zeigt den Betrag, die Fälle von 24 mit diesem Betrag, die Fälle mit 0 € und einen gezeichneten Kreisanteil. Sie wählen jeweils ein Angebot, „Beide gleich attraktiv“ oder „Diese Entscheidung auslassen“ und bestätigen mit „Entscheidung speichern“; keine Zeitgrenze, keine Rückmeldung, keine Auszahlung. Zuerst beantworten sie die Verständnisfrage der Allais-Aufgabe „Zwei Entscheidungen“ (eine Wiederholung).",
        principle: "Immer wieder zwischen zwei vorgestellten Angeboten mit einem Betrag und einer Gewinnchance wählen.",
        projectorOutput: "Nach der Freigabe der Anteil der Personen mit mindestens einem gerichteten Kreis unter den Personen mit einer entscheidbaren Dreiergruppe (Wilson-Intervall), mit der Zahl der vollständigen Personen, der Personen mit entscheidbarer Dreiergruppe und der Personen mit Kreis sowie den geprüften Dreiergruppen zusammen mit den beobachteten Kreisen. Pro Paar der Anteil der Antworten für den höheren Betrag (Balken, geordnet nach dem Abstand der beiden Lotterien, t-Intervalle) neben der Tabelle aller Antworten pro Paar (höherer Betrag, höhere Gewinnchance, gleich attraktiv, ausgelassen) und der Hinweis, dass ein Kreis in den Mehrheiten der Klasse kein individueller Kreis ist.",
        lectureHallFit: "Plane 5–8 Minuten plus die Einführung ein; Laptops und Handys im Hochformat. Dies ist die getrennte Variante von Eintrag 22: Standard ist die Allais-Aufgabe „Zwei Entscheidungen“ (zwei Lotteriewahlen, 2–4 Minuten). Starte die Variante als eigene Sitzung; sie wird nie an die Allais-Entscheidungen angehängt, und ihre Ergebnisse, Version und Dauer bleiben getrennt und werden nie gemeinsam verrechnet. Studierende sehen sie als „Wiederholte Paarwahlen“; die Wörter Intransitivität und Kreis und der Aufbau der fünf Lotterien nach Tversky (1969, Tabelle 1, auf Euro übertragen) bleiben bis zur Freigabe verborgen. Jedes Gerät zieht die Reihenfolge aus einem gespeicherten Startwert: vier Abschnitte zu zehn, jedes Paar einmal pro Abschnitt und über den Durchgang zweimal auf jeder Seite, dasselbe Paar nie unmittelbar an einer Abschnittsgrenze. Eine Paar-Richtung gilt ab 3 von 4 strikten Antworten für dieselbe Lotterie; ein gerichteter Kreis wird nur in Dreiergruppen mit drei bestimmten Richtungen geprüft, unbestimmte Paare zählen also weder als transitiv noch als intransitiv. Diese kurze Bildschirmfassung reduziert Wiederholungen und zeigt numerische Wahrscheinlichkeiten; sie ist eine neue Anpassung und kann deutlich andere Befunde als das Original ergeben. Lass die Studierenden Wahrscheinlichkeiten und Betrag voneinander unterscheiden, ohne die späteren Vergleichsmuster zu verraten; Gleichgültigkeit ist eine zulässige Antwort. Beträge, Wahrscheinlichkeiten und Auswertung sind fest; eine Veränderung wäre eine eigene Materialvariante.",
        resultHint: "So wird gezählt: Ein Paar hat eine Richtung, wenn mindestens drei deiner vier Antworten dasselbe Angebot gewählt haben; sonst bleibt sie unbestimmt. Eine Dreiergruppe aus drei Angeboten wird nur geprüft, wenn alle drei Richtungen bestimmt sind; ein gerichteter Kreis heißt: A vor B, B vor C und C vor A. Unbestimmte Paare zählen weder als widerspruchsfrei noch als Kreis.",
        // the specification's teaching sentence (Lehrsatz), verbatim, then the scoring and the class caveat
        teachingNote: "Wiederholte Entscheidungen können gerichtete Kreise ergeben. Zufällige Schwankungen, Gleichgültigkeit und veränderte Abwägungen können ebenfalls solche Muster erzeugen. Diese kurze Aufgabe zeigt beschreibende Wahlmuster; sie beweist keine stabile Intransitivität einer Person. Eine Paar-Richtung braucht mindestens 3 von 4 strikten Antworten für dieselbe Lotterie, und nur Dreiergruppen mit drei bestimmten Richtungen werden geprüft; geprüfte Dreiergruppen und beobachtete Kreise stehen immer zusammen. Ein Kreis in den Mehrheiten der Klasse pro Paar ist kein Kreis einer einzelnen Person. Tversky (1969) beschrieb Kreise bei manchen Versuchspersonen, die benachbarte Lotterien nach dem Betrag und weit auseinanderliegende nach der Gewinnchance wählten.",
        discussionQuestions: [
            "Warum gilt eine Paar-Richtung erst ab drei von vier gleichen Wahlen, und was bleibt bei zwei zu zwei unbestimmt?",
            "Welche Gründe außer einer intransitiven Präferenz könnten in den Antworten einer Person einen gerichteten Kreis erzeugen?",
            "Warum darf ein Kreis in den Mehrheiten der Klasse nicht als Kreis einer einzelnen Person gelesen werden?",
            "Wie unterscheiden sich die Wahlen bei benachbarten und bei weit auseinanderliegenden Lotterien, und welche Abwägung könnte dahinterstehen?"
        ]
    },
    // <<< b3:22b
    // >>> b3:23
    mere_exposure: {
        studentAction: "Studierende sehen etwa eine Minute lang ohne Eingabe 40 kurze Darbietungen abstrakter grauer Formen (jede Form 1 s, danach 0,5 s leeres Feld) und bewerten danach alle zwölf Formen einmal in neuer Reihenfolge auf einer siebenstufigen Skala von „gefällt mir überhaupt nicht“ (1) über „mittel“ (4) bis „gefällt mir sehr gut“ (7), mit „Bewertung speichern“ oder „Diese Form auslassen“. Vor der Bewertung wurden vier Formen achtmal gezeigt, vier zweimal und vier gar nicht.",
        principle: "Abstrakte Formen ansehen und nach dem persönlichen Eindruck bewerten.",
        projectorOutput: "Das Klassenmittel der persönlichen Unterschiede im Gefallen nach acht und nach keiner vorherigen Darbietung (in Skalenpunkten) mit Intervall als Hauptwert, eine Grafik auf einer festen Achse von 1 bis 7 mit den mittleren Bewertungen nach 0, 2 und 8 vorherigen Darbietungen derselben gültigen Personen (n unter jedem Punkt), der Hinweis auf sehr kleine Gruppen bei einer bis vier Personen, die gepaarte Statistik in Skalenpunkten, wie viele Durchgänge begonnen, abgeschlossen und gültig sind, mit den Gründen (gestörte Betrachtungsphase, fehlende Bewertungen, wiederholter Durchgang), und nach der Auflösung „Formen zeigen“: die zwölf Formen in ihren Gruppen mit der Rotationstabelle, ohne Bewertungen. Im Dashboard: ein Methodenbereich (gültige Personen und mittlerer Unterschied je Materialrotation, vollständig bewertete Durchgänge, Störungen nach Grund, Formen außerhalb von 1000 ± 100 ms, gemessene Darbietungsdauern, ausgelassene Bewertungen, durchgehend gleiche Wertungen, Unterbrechungen nach der Betrachtungsphase, Wiederholungen, Durchgänge je Sprache) und nach der Auflösung das Klassenmittel jeder Form nach 0, 2 und 8 Darbietungen.",
        lectureHallFit: "Plane 3–5 Minuten ein. Die Betrachtungsphase dauert etwa eine Minute. Zeige die Formen vorher nicht und kündige die Wiederholungsbedingungen erst bei der Auflösung an. Der Effekt kann klein, uneinheitlich oder bei hoher Wiederholung umgekehrt sein. Studierende sehen die Aufgabe als „Formen ansehen“. In der Betrachtungsphase schauen sie nur zu; bitte sie daher, die Seite im Vordergrund und den Bildschirm an zu lassen (die App hält den Bildschirm wach, wo der Browser es erlaubt): Eine verdeckte Seite, ein anderes Fenster im Vordergrund, eine Änderung von Fenstergröße oder Zoom oder eine Form, die mehr als 100 ms von ihren 1000 ms abweicht, kennzeichnet den Durchgang als gestört; er kann zu Ende geführt werden, liefert aber keinen Vergleich. Die zwölf Formen sind eigene, durch die Spezifikation definierte Classperiment-Polygone (Materialversion shapes-12 v1, dunkelgrau auf Weiß in beiden Darstellungen; keine externen Bilder oder Normdaten). Der Server gleicht aus, welche feste Vierergruppe von Formen 0-, 2- oder 8-mal gezeigt wird (drei Materialrotationen in zufälligen Dreierblöcken), damit besondere Formeigenschaften den Vergleich möglichst wenig bestimmen; die Rotationen sind eine Gegenbalancierung, keine drei Gruppen. Ein persönlicher Wert braucht eine ungestörte, vollständige Betrachtungsphase und alle zwölf Bewertungen; ausgelassene Bewertungen bleiben fehlend und werden nie ersetzt. Deutsche und englische Durchgänge werden zusammengefasst (die Formen tragen keine Sprache). Ein späterer Durchgang auf demselben Gerät im selben Sitzungsdurchlauf wird getrennt gezählt. Klassische Referenz: Zajonc (1968), Attitudinal effects of mere exposure, Journal of Personality and Social Psychology 9 (2, Pt. 2), https://doi.org/10.1037/h0025848; Vorläufer ist Zajoncs technischer Bericht von 1965 (University of Michigan, https://cdn.isr.umich.edu/pubFiles/historicPublications/Theattitudinaleffects_2360_.PDF). Die eigenen Polygone und Kurzparameter sind durch keine der beiden Quellen validiert; diese Fassung ist noch nicht im Unterricht erprobt.",
        resultHint: "Wiederholte Begegnungen können verändern, wie gut uns ein zunächst unbekannter Reiz gefällt. Hier wurden dieselben Formen je nach Person unterschiedlich oft gezeigt, damit besondere Formeigenschaften den Häufigkeitsvergleich möglichst wenig bestimmen. Ein positiver Unterschied zwischen acht und keiner vorherigen Darbietung passt zum Mere-Exposure-Effekt. Ausgangsgefallen, Aufmerksamkeit, Vertrautheit und Langeweile können den Verlauf verändern. Diese kurze Aufgabe erlaubt keine stabile Aussage über die Beeinflussbarkeit einer einzelnen Person.",
        teachingNote: "Wiederholte Begegnungen können verändern, wie gut uns ein zunächst unbekannter Reiz gefällt. Hier wurden dieselben Formen je nach Person unterschiedlich oft gezeigt, damit besondere Formeigenschaften den Häufigkeitsvergleich möglichst wenig bestimmen. Ein positiver Unterschied zwischen acht und keiner vorherigen Darbietung passt zum Mere-Exposure-Effekt. Ausgangsgefallen, Aufmerksamkeit, Vertrautheit und Langeweile können den Verlauf verändern. Diese kurze Aufgabe erlaubt keine stabile Aussage über die Beeinflussbarkeit einer einzelnen Person.",
        discussionQuestions: [
            "Warum wurde jede Form je nach Person 0-, 2- oder 8-mal gezeigt, und warum erlebt trotzdem jede Person alle drei Häufigkeiten?",
            "Was außer der Wiederholung kann eine Form angenehmer oder weniger angenehm wirken lassen, zum Beispiel ihre Gestalt, Aufmerksamkeit, Vertrautheit oder Langeweile?",
            "Warum sagt das Klassenmittel mehr als der Unterschied einer einzelnen Person, und warum erlaubt diese kurze Aufgabe keine Aussage darüber, wie leicht eine einzelne Person beeinflussbar ist?"
        ]
    },
    // <<< b3:23
    // >>> b3:24
    ease_of_retrieval: {
        studentAction: "Studierende lesen den Auftrag, sich an drei oder acht unterschiedliche Alltagssituationen zu erinnern, in denen sie ihren eigenen Wunsch deutlich vertreten haben (jede Person erhält eine der beiden Zahlen, zufällig zugeteilt), und tippen nach einem ausdrücklichen Start in genau drei oder acht nummerierte Felder je Situation ein kurzes Stichwort, in höchstens zwei Minuten. Danach beantworten sie eine Selbsteinschätzung („Ich vertrete meine eigenen Wünsche deutlich“, 1–7) und auf einer eigenen Seite, wie leicht oder schwer das Erinnern fiel (1–7). Die Stichwörter bleiben auf dem Gerät und werden weder gezeigt noch gespeichert.",
        principle: "Einige Alltagssituationen erinnern und danach zwei kurze Fragen beantworten.",
        projectorOutput: "Nach der Freigabe zwei getrennte Diagramme auf einer festen Achse von 1–7 mit Balken: die momentane Selbsteinschätzung nach zugewiesener Variante (3 oder 8 Beispiele) und die Abrufleichtigkeit nach Variante, jeweils mit den Gruppenmitteln, ihren t-Intervallen, der Zahl der Antworten unter jedem Balken und dem beobachteten Unterschied drei minus acht in Skalenpunkten mit seinem Welch-Intervall über dem Diagramm. Fehlt eine Variante, steht nur der Wert der anderen mit dem Leerhinweis der Spezifikation; eine bis vier Antworten in einer Variante ergeben den Kleingruppenhinweis. Im Dashboard eine Tabelle je Variante (zugewiesen, begonnen, abgeschlossen, vorhandene Antworten, eingetragene Stichwörter, geforderte Anzahl erreicht, Abrufdauer, mit allen Feldern weiter, vorzeitig weiter, Zeit abgelaufen, Unterbrechungen, die Selbsteinschätzung der Durchgänge ohne Unterbrechung als Zusatzzeile, Durchgänge je Sprache) und ein Methodenbereich. Kein Gesamtscore verbindet diese Zahlen.",
        lectureHallFit: "Plane 3–5 Minuten ein. Bitte keine Beispiele gemeinsam sammeln und keine Rückmeldung zur Zahl gefundener Situationen geben. Die eigentliche Frage ist, ob sich die Gruppen nach der unterschiedlich großen Erinnerungsanforderung anders einschätzen. Prüfe zusätzlich, ob die große Anforderung tatsächlich schwerer erlebt wurde. Studierende sehen die Aufgabe als „Erinnern und einschätzen“; der Server teilt beim ersten Start in zufälligen Zweierblöcken drei oder acht Situationen zu (die Gruppen unterscheiden sich höchstens um eine Person), der Name der Variante bleibt intern und die beiden Aufträge unterscheiden sich nur im Zahlwort. 3 / 8, die zwei Minuten und beide Fragen sind fest; eine Fassung näher am Original mit 6 / 12 wäre eine eigene, längere Aufgabenvariante. Die Zeit beginnt mit „Erinnerungsphase starten“, läuft weiter, wenn die Seite verdeckt ist oder das Fenster den Fokus verliert (markiert, nie ausgeschlossen), und schließt die Felder bei 0; weiter geht es, sobald alle Felder ausgefüllt sind, mit „Mir fällt gerade nichts Weiteres ein – weiter“ jederzeit und nach Ablauf der Frist auch mit leeren Feldern. Ein Feld zählt mit 3 bis 120 Zeichen nach Entfernen äußerer Leerzeichen als ausgefüllt; sein Inhalt wird nie bewertet. Die Stichwörter bleiben während der Erinnerungsphase im Browser-Tab und werden beim Verlassen verworfen: Sie stehen weder in den Ergebnissen noch im Export noch in einer Anfrage. Die Zielgrößen folgen der Zuweisung (eine Person mit drei von acht Feldern bleibt in der Gruppe mit acht), ausgelassene Antworten fehlen und zählen nie als niedrig, und jede Frage hat ihre eigene Zahl an Antworten. Gib die Ergebnisse erst frei, wenn die Zahl der Abschlüsse der Zahl der Begonnenen entspricht: Die Freigabe schließt die Datenerhebung, eine Person, die noch an der zweiten Frage ist, zählt dann nicht. Nach Tversky und Kahneman (1973) und Schwarz et al. (1991, sechs oder zwölf Beispiele); diese Kurzadaption mit drei oder acht Beispielen und 120 s ist unvalidiert, ein ausbleibender Leichtigkeitsunterschied oder eine schwache Klassenwirkung ist daher besonders plausibel.",
        // the specification's teaching note (Lehrhinweis), verbatim (lower-case du): the students' explanation after the reveal
        resultHint: "Beim Erinnern können sowohl die gefundenen Beispiele als auch das Gefühl, wie leicht sie uns einfallen, unser Urteil beeinflussen. Die klassische Forschung verglich unter anderem sechs und zwölf Beispiele. Unsere kurze Fassung verlangte drei oder acht. Wenn drei Beispiele leichter fielen und die Selbsteinschätzung danach höher ausfiel, passt das zur Nutzung der Abrufleichtigkeit. Zeitdruck, die Zahl tatsächlich gefundener Beispiele und das Gefühl, eine Vorgabe erreicht zu haben, können ebenfalls beitragen. Ein einzelnes Ergebnis beschreibt keine stabile Eigenschaft deiner Person.",
        teachingNote: "Beim Erinnern können sowohl die gefundenen Beispiele als auch das Gefühl, wie leicht sie uns einfallen, unser Urteil beeinflussen. Die klassische Forschung verglich unter anderem sechs und zwölf Beispiele; diese kurze Fassung verlangte drei oder acht. Wenn drei Beispiele leichter fielen und die Selbsteinschätzung danach höher ausfiel, passt das zur Nutzung der Abrufleichtigkeit. Zeitdruck, die Zahl tatsächlich gefundener Beispiele und das Gefühl, eine Vorgabe erreicht zu haben, können ebenfalls beitragen. Lies den Unterschied der Selbsteinschätzungen zusammen mit dem Unterschied der Leichtigkeit: Unterscheidet sich die Abrufleichtigkeit nicht, wurde die beabsichtigte Abrufschwierigkeitsvariation in dieser Klasse möglicherweise nicht erreicht. Ein einzelnes Ergebnis beschreibt keine stabile Eigenschaft einer Person.",
        discussionQuestions: [
            "Warum wird die Leichtigkeitsfrage erst nach der Selbsteinschätzung und auf einer eigenen Seite gestellt?",
            "Was bedeutet es für den Vergleich der Selbsteinschätzungen, wenn sich die Abrufleichtigkeit zwischen den Gruppen kaum unterscheidet?",
            "Was könnte außer der Abrufleichtigkeit dazu führen, dass sich die beiden Gruppen unterschiedlich einschätzen, zum Beispiel Zeitdruck, die Zahl gefundener Beispiele oder eine erreichte oder verfehlte Vorgabe?"
        ]
    },
    // <<< b3:24
    // >>> b3:25
    visual_masking: {
        studentAction: "Studierende schauen auf einen Punkt in der Mitte eines hellen Feldes; ein schwarzes T erscheint etwa 33 ms lang, sein Querbalken oben, rechts, unten oder links; an derselben Stelle können 0, 50 oder 150 ms nach dem Ende des T für 100 ms schwarze Linien folgen, oder die Stelle bleibt leer. 300 ms nach dem Ende des T erscheinen in jeder Bedingung vier Antwortfelder (die gedrehten T in einem 2 × 2-Raster: oben, rechts, unten, links, Ziffern 1–4), und die Studierenden wählen innerhalb von 2 Sekunden das T, das sie gesehen haben; die erste Wahl zählt. 8 Übungsdurchgänge mit Rückmeldung, danach 64 Durchgänge in zwei Blöcken zu 32 mit einer kurzen Pause.",
        principle: "Die Richtung einer kurz gezeigten Form erkennen.",
        projectorOutput: "Vier Punkte auf einer festen Achse von 0–100 %: „Ohne Maske“ als getrennte Vergleichsmarke neben den verbundenen Punkten „0 ms“, „50 ms“ und „150 ms“ (der Abstand vom Ende des T bis zur Maske, ISI, als gleich breite Kategorien mit ihren ms-Angaben), jeweils das Klassenmittel der persönlichen Anteile richtig erkannter T (das ungewichtete Mittel der vier Richtungen) aus genau denselben Studierenden (mindestens 12 gültige Antworten je Bedingung und 2 je Richtung), mit 95-%-Intervallen, einer gestrichelten Linie bei 25 % (Zufallsniveau bei vier Antwortmöglichkeiten) und einer blassen Linie je Person (nur Dashboard und Projektor, nie veröffentlicht); flache oder nicht monotone Verläufe werden unverändert gezeigt, nichts wird angepasst. Der Hauptwert ist der Maskierungseffekt, ohne Maske minus ISI 0 in Prozentpunkten, mit seinem t-Intervall; das gepaarte Feld zeigt denselben Kontrast. Unter der Grafik (auf dem Projektor daneben) die Summen der Klasse je Bedingung (gültige Antworten, keine Antwort in der Zeit und der Anteil der Auslassungen an den intakten Durchgängen). Eine auswertbare Person wird als Einzelbeobachtung gekennzeichnet, unter 10 steht der Kleingruppenhinweis, und ab zwei Personen erscheint „Kein klarer Erkennungsverlust in dieser Runde“, wenn die untere Grenze des Intervalls des Maskierungseffekts höchstens 0 ist. Im Dashboard Karten mit den vier Trefferquoten der Klasse, den Auslassungsanteilen je Bedingung und den technischen Ausfällen sowie ein Methodenbereich (technische Ausfälle nach Ursache und je Bedingung, gemessene Dauern des T, SOAs und Antwortbeginne, Bildwechselraten).",
        lectureHallFit: "Plane 3–5 Minuten plus die Besprechung ein; Laptops und Handys im Hochformat (ein 336 px breites Fenster reicht; ein niedriges Querformatfenster erhält die Antwortfelder neben dem Feld). Bitte die Studierenden, das Gerät abzulegen, andere Fenster zu schließen und Energiesparmodi auszuschalten: Unter 50 Bildwechseln pro Sekunde startet kein Block. Studierende sehen die Aufgabe als „Kurz gezeigte Formen erkennen“. Die App zeichnet ihr Material selbst (keine Bilddatenbank): Das T besteht aus zwei 4 px breiten Strichen mit rechtwinkligen Enden (Balken von (−12, −12) bis (12, −12), Stamm von (0, −12) bis (0, 12) CSS-Bildpunkten um die Mitte), schwarz auf #EEEEEE in beiden Farbschemata auf einem festen Feld von 320 × 320 CSS-Bildpunkten; jede Maske besteht aus 32 schwarzen Strichen von 24 × 4 px, je 8 mit 0°, 45°, 90° und 135°, mit Mittelpunkten auf ganzen Bildpunkten in [−22, 22] auf beiden Achsen (so bleibt jeder Strich im mittleren Quadrat von 72 × 72) und mindestens 12 Mittellinien durch das mittlere Zielquadrat von 28 × 28. Jede Teilnahme erhält 16 Masken aus einem Generator mit Startwert (Generator msk-gen-1, Material msk-mat-1): Jede Maske erscheint einmal in jeder maskierten Bedingung und trägt einen unmaskierten Durchgang als Planungsindex, und ihre Richtungen rotieren über die vier Bedingungen, sodass keine Maske an einen Abstand gebunden ist. Das T steht die nächstgelegene ganze Zahl von Bildwechseln für 33,3 ms (2 bei 60 Hz, 4 bei 120 Hz, 5 bei 144 Hz = 34,7 ms), ISI, Maske (100 ms) und die 300 ms bis zur Antwort jeweils eigene ganze Bildwechsel; die SOA (Beginn der Maske nach Beginn des T) ist die Dauer des T plus ISI, 83,3 ms bei ISI 50 und 60 Hz. Ein verdeckter Tab von der Fixation bis zum Ende der Antwort, ein geändertes Fenster, ein geänderter Zoom oder eine gedrehte Ausrichtung vom Beginn des T bis zum Antwortbeginn oder ein unregelmäßiger Bildwechsel in diesem Fenster macht den Durchgang technisch ungültig; er wird nicht wiederholt und zählt weder als richtig noch als falsch. Eine gültige Antwort ist eine Wahl innerhalb von 2 s; Auslassungen werden getrennt ausgewiesen und nie als geraten gewertet. Eine Person geht mit mindestens 12 gültigen Antworten je Bedingung und mindestens 2 je Richtung in den Vergleich ein; die Trefferquote einer Bedingung ist das ungewichtete Mittel ihrer vier Richtungsquoten. Nach Turvey (1973, Psychological Review 80, 1–52, https://doi.org/10.1037/h0033872), dem experimentellen Standardbezug für Mustermaskierung, mit Breitmeyer (2008, Advances in Cognitive Psychology) zu den unterschiedlichen Maskierungsverläufen; Bridges et al. (2020, PeerJ 8:e9414, https://doi.org/10.7717/peerj.9414) zu den Grenzen der Zeitsteuerung im Browser: Die Bilddaten beschreiben die Planung des Browsers, nicht das Licht auf dem Bildschirm. Die T-Formen, Masken und Trialzahlen sind eigene Lehrmaterialien von Classperiment; die Stärke dieser selbst erzeugten Maske muss sich in der Nutzung zeigen, und Vorwärtsmaskierung und Metakontrast gehören nicht zu dieser Fassung.",
        // the specification's teaching note (Lehrhinweis), also the students' result hint
        resultHint: "Auch ein Reiz, der erst nach einer Form erscheint, kann deren Identifikation erschweren. Hier vergleichen wir eine räumlich überlappende Linienmaske bei drei Zeitabständen mit einer unmaskierten Kontrolle. Die Stärke und Form des Verlaufs hängen von Ziel, Maske, Abstand und Darstellung ab. Unsere Runde prüft keine unbewusste Verarbeitung.",
        teachingNote: "Auch ein Reiz, der erst nach einer Form erscheint, kann deren Identifikation erschweren. Hier vergleichen wir eine räumlich überlappende Linienmaske bei drei Zeitabständen mit einer unmaskierten Kontrolle. Die Stärke und Form des Verlaufs hängen von Ziel, Maske, Abstand und Darstellung ab. Unsere Runde prüft keine unbewusste Verarbeitung.",
        discussionQuestions: [
            "Warum müssen wir ISI ab Zielende und SOA ab Zielbeginn unterscheiden?",
            "Was zeigt die unmaskierte Kontrolle?",
            "Wie könnte sich der Verlauf mit einer dichteren Maske oder einem länger gezeigten T ändern?"
        ]
    },
    // <<< b3:25
    // >>> b3:26
    line_bisection: {
        studentAction: "Studierende drücken unten links oder unten rechts auf einer grauen Fläche von 320 × 320 CSS-Bildpunkten auf „Bereit“; 250 ms nach dem Loslassen erscheint eine schwarze waagerechte Linie (120, 180 oder 240 px lang, ihre Mitte an einer von zwei Positionen), und sie markieren innerhalb von 10 s ihre Mitte: in der Voreinstellung (Version 1.1) setzt der erste Tipp oder Klick eine Markierung, die sie ziehen oder durch erneutes Tippen verschieben können, bevor sie „Bestätigen“ wählen (bis 20 s); mit der Einstellung Markieren = 0 zählt der erste Tipp oder Klick (Version 1.0). 4 Übungslinien, die nur „Markierung erfasst“ bestätigen, danach 24 Linien ohne Rückmeldung zur Genauigkeit.",
        principle: "Die Mitte waagerechter Linien möglichst genau markieren.",
        projectorOutput: "Die mittlere signierte Abweichung jeder auswertbaren Person als Punkt auf einem waagerechten Streifen um eine kräftige Nulllinie („Mitte = 0 %“), beschriftet mit „links ← Abweichung in % der gesamten Linienlänge → rechts“, mit dem Klassenmittel und seinem 95-%-Intervall als Hauptwert; eine Grafik der signierten Abweichung nach Linienlänge (120, 180, 240 px) mit der Nulllinie und daneben die absolute Ungenauigkeit nach Länge, alles von denselben Personen (mindestens 3 von 4 gültigen Markierungen in jeder Kombination aus Länge und Lage, mit beiden Startseiten darunter). Unter der Grafik die Summen der Klasse je Länge (gültige Markierungen, keine Markierung, technische Ausfälle). Eine auswertbare Person ergibt eine vorläufige Beobachtung, zwei bis neun erhalten den Hinweis auf eine kleine Gruppe, ab zwei nennt ein Satz die Richtung des Klassenmittels, und ein Hinweis kennzeichnet eine stark vergrößerte Achse, wenn alle Werte innerhalb von ±5 % liegen (und das Intervall des Klassenmittels den Streifen nicht über ±10 % hinaus verbreitert). Im Dashboard ein Methodenbereich mit den verwendeten Markierungen und Personen, Auslassungen, technischen Ausfällen nach Ursache, Drücken außerhalb des Bandes, den Halbpixel-Korrekturen, den Eingabemethoden und den Startseiten als Kontext sowie der Markierungsart der Durchgänge mit, bei der verschiebbaren Markierung, dem Anteil verschobener Markierungen, der mittleren Verschiebung und den Markierungen, die an der 20-s-Grenze gezählt wurden.",
        lectureHallFit: "Plane 2–3 Minuten einschließlich der Anleitung ein (langsame Antworten und lange Pausen vor „Bereit“ verlängern das, bis etwa 11 Minuten, wenn jede Markierung ihre 20 s ausschöpft, mit Markieren = 0 bis etwa 6 Minuten, wenn jede Linie ihre 10 s ausschöpft) plus die Besprechung. Studierende brauchen eine Maus, ein Touchpad, einen Stift oder einen Touchscreen; Laptops und Handys im Hochformat funktionieren (ein niedriges Querformatfenster erhält den Hinweis auf zu wenig Platz), und die ganze Fläche muss sichtbar sein. Bitte sie, durchgehend dieselbe Hand und dieselbe Eingabemethode zu verwenden. Mit der voreingestellten Markierung (Version 1.1) setzt ein Tipp oder Klick eine Markierung auf die Linie, die Studierende ziehen oder durch erneutes Tippen verschieben können, bevor sie „Bestätigen“ wählen (bis 20 s; danach zählt die Markierung, wo sie steht); die Einstellung Markieren = 0 stellt Version 1.0 wieder her, in der der erste Tipp oder Klick zählt. Studierende sehen die Aufgabe als „Die Mitte markieren“. Eigene Geometrie, kein Bildmaterial: eine Fläche von 320 × 320 CSS-Bildpunkten (#EEEEEE), eine schwarze Linie von 2 px bei y = 130, Längen 120, 180 und 240 px, Mittelpunkte bei x = 144 und 176 (16 px links und rechts der Feldmitte), der „Bereit“-Knopf bei (40, 270) oder (280, 270); 3 Längen × 2 Mittelpunkte × 2 Startseiten × 2 = 24 Linien in einer eigenen Reihenfolge je Person (höchstens drei gleiche Längen oder Startseiten hintereinander). CSS-Bildpunkte sind nominale Bildschirmgrößen, keine Zentimeter oder Grad Sehwinkel. Signierte Abweichung = 100 × (Markierung − wahrer Mittelpunkt) / Linienlänge (links negativ, die Enden bei −50 und +50 %); je Person werden innerhalb jeder Kombination die beiden Startseiten gleich gewichtet, danach die sechs Kombinationen. Maus- und Stiftkoordinaten, die genau auf einer Gerätepixelkante liegen, werden in die Mitte ihres Pixels verschoben (ein halbes Gerätepixel), damit eine Pixelkanten-Konvention nicht als Linksabweichung erscheint; die CSV enthält beide Werte. Eine verdeckte Seite oder ein geändertes Fenster, ein geänderter Zoom oder eine gedrehte Ausrichtung, während eine Linie zu sehen ist, macht diese Linie technisch ungültig (sie wird nicht wiederholt); fehlende und unterbrochene Linien zählen nie als 0. Nach Mitchell, Kandt und McIntosh (2022, Online-Maße des Pseudoneglects) und Jewell und McCourt (2000, Metaanalyse); diagnostische Normwerte werden nicht übernommen, und die Aufgabe wird nie in den Rankings veröffentlicht.",
        resultHint: "Viele Menschen setzen die Mitte einer Linie etwas zu weit links; diese kleine Abweichung heißt Pseudoneglect. Dein Wert ist deine mittlere signierte Abweichung in % der Linienlänge (minus = links der wahren Mitte). In einer kurzen Runde kann er genauso gut bei null oder rechts liegen, und er sagt nichts über die Aufmerksamkeit für eine Raumseite oder über eine klinische Eigenschaft aus.",
        // the specification's teaching note and question, verbatim, then two drafts
        teachingNote: "Bei Linienhalbierungen wurden häufig kleine Linksabweichungen gefunden, die Pseudoneglect genannt werden. Ihre Größe hängt von Aufgabe, Darstellung und Bedienung ab. In unserer kurzen Runde kann der Mittelwert auch bei null oder rechts liegen. Ein Klassenmittel und die Streuung einzelner Schätzungen beantworten verschiedene Fragen.",
        discussionQuestions: [
            "Weshalb teilen wir die Abweichung durch die Linienlänge? Könnte dieselbe Verschiebung in Bildpunkten bei einer kurzen Linie stärker ins Gewicht fallen?",
            "Warum wechselt der „Bereit“-Knopf zwischen links und rechts, und warum liegt die Mitte der Linie nicht immer in der Mitte des Feldes?",
            "Was sagt uns das Klassenmittel, und was sagt uns die Streuung der einzelnen Punkte? Warum erlaubt keines von beiden eine Aussage über eine einzelne Person?"
        ]
    },
    // <<< b3:26
    // >>> b3:27
    weather_prediction: {
        studentAction: "Studierende sehen eine bis drei von vier schwarzen Symbolkarten (Kreis, Dreieck, Quadrat, Pluszeichen) auf vier festen Plätzen und sagen mit der linken oder der rechten Antwort Sonne oder Regen voraus (F / J oder Tippen, höchstens 2,5 s); nach jeder Vorhersage sehen sie das Wetter dieses Tages. Auf vier Übungsdurchgänge mit einer Sternkarte folgen 112 Vorhersagen in vier Blöcken zu 28 mit einer Pause nach jedem der ersten drei. Dieselben Karten können zu unterschiedlichem Wetter führen: Jede der 14 Kombinationen hat ihre eigene feste Sonnenwahrscheinlichkeit.",
        principle: "Wahrscheinlichkeiten durch Erfahrung lernen.",
        projectorOutput: "Nach der Freigabe die Wahl der häufigeren Kategorie je Block: vier Punkte auf einer 0–100-%-Achse, jeweils das gleichgewichtete Mittel der persönlichen Blockquoten mit seinem 95-%-t-Intervall, eine 50-%-Linie und eine blasse verbundene Linie je Person, über die Personen mit vollständigem Durchlauf und mindestens 18 beantworteten Durchgängen ohne Gleichstand in jedem Block; der Kopfwert ist das Mittel der persönlichen Differenzen Block 4 minus Block 1 in Punkten mit seinem t-Intervall. Darunter getrennt die Treffer beim tatsächlichen Wetter je Block für die Personen mit mindestens 84 beantworteten Vorhersagen, mit eigenem n, einer 50-%-Linie und den beschrifteten 67,9 % der Regel „immer die häufigere Kategorie“ über alle 112. Eine neutrale Zählung der Personen, deren Block 4 über, auf oder unter ihrem Block 1 liegt; eine Person ist eine Einzelbeobachtung, zwei bis neun erhalten den Kleingruppenhinweis. Eine Schaltfläche auf dem Beamer zeigt die Wahrscheinlichkeitstabelle der 14 Kombinationen. Im Dashboard die Klassensummen je Block, Karten, die Zählzeile mit ihren Gründen und ein Methodenbereich.",
        lectureHallFit: "Plane 5–8 Minuten ein, dazu die Pausen, die Einführung und die Besprechung; Laptops und Handys im Hochformat. Studierende sehen die Aufgabe als „Wetter aus Hinweisen vorhersagen“; die Wahrscheinlichkeitstabelle, die beiden Maße und die Mehrheitsregel bleiben bis zur Freigabe verborgen. Der Server weist jedem Gerät eine der 24 Zuordnungen der vier Symbole zu den internen Hinweisen 1 bis 4 zu (Konstruktionsgewichte −2, −1, +1, +2; P(Sonne) = (4 + Summe der Gewichte) / 8), in zufälligen Blöcken zu 24, und die Seite von „Sonne“ in zufälligen Zweierblöcken; der Bildschirmplatz gehört zum Symbol, sodass über die Klasse jedes Gewicht gleich oft auf jedem Platz steht. Die 14 Kombinationen (nie keine und nie alle vier Karten) erscheinen je achtmal mit genau ihrer tabellierten Zahl sonniger Tage (56 Sonne, 56 Regen; 16 Trials auf den beiden 50/50-Kombinationen); jeder Block enthält jede Kombination zweimal und 14 sonnige und 14 regnerische Tage, nie dieselbe Kombination zweimal hintereinander und höchstens vier gleiche Wetter in Folge, auch über die Pausen hinweg. Die Folge wird vor dem Start aus einem Startwert vorbereitet; eine Antwort verändert oder wiederholt kein Wetter. Ein Trial: 300 ms Fixation, die Karten und die beiden Antwortflächen bis zur Antwort oder 2.500 ms, 700 ms das Wetter dieses Tages („Heute: Sonne“ mit „Deine Vorhersage traf zu“ oder „Heute anders ausgefallen“, nach einem Timeout „Keine Vorhersage abgegeben“), 200 ms leer: höchstens 3,7 s, ein Timeout verlängert ihn nie. Antworten zählen ab 150 ms nach Beginn und nur für Tasten, die danach gedrückt werden. Als Fortschritt erscheint nur „Vorhersage n von 112“. Das primäre Maß zählt eine Vorhersage als passend, wenn sie die häufigere Kategorie ihrer Kombination nennt, unabhängig vom Wetter dieses Tages; die Wettertreffer schließen die 50/50-Kombinationen ein. Eine verdeckte Seite, ein anderes Fenster im Vordergrund oder eine Änderung der Fenstergröße oder des Zooms während eines Trials beendet den Durchlauf als unterbrochen (getrennt gezählt, in keiner Grafik); ein neuer Start nach einem Neuladen oder ein späterer Durchlauf desselben Geräts in derselben Sitzung zählt als erneute Lernerfahrung. Niemand wird wegen niedriger Genauigkeit oder einer abfallenden Kurve ausgeschlossen. Die CSV enthält die Zuordnung, den Startwert, die Materialversion, die Blockwerte und jeden Trial als kodierten Text (die Entschlüsselung steht im Lehrendenleitfaden). Nach Knowlton, Squire und Gluck (1994); Symbole, Tabelle und die 112 Trials sind eine eigene Unterrichtsadaption ohne Normwerte. Eine steigende Kurve kann aus bewussten Regeln ebenso wie aus anderen Lernstrategien entstehen; die Aufgabe misst weder ein isoliertes implizites Gedächtnis noch eine neurologische Störung.",
        // the specification's teaching note (Lehrhinweis), verbatim: the students' explanation after the reveal
        resultHint: "Wahrscheinlichkeitslernen bedeutet, sich trotz wechselnder Einzelrückmeldungen an einem längerfristigen Zusammenhang zu orientieren. Eine gute Vorhersage kann heute falsch liegen. Vergleiche deshalb die Wahl der häufigeren Kategorie mit der Trefferquote beim tatsächlich gezeigten Wetter. Auch bewusste Regeln können bei dieser Aufgabe helfen.",
        teachingNote: "Wahrscheinlichkeitslernen bedeutet, sich trotz wechselnder Einzelrückmeldungen an einem längerfristigen Zusammenhang zu orientieren. Eine gute Vorhersage kann heute falsch liegen. Vergleiche die Wahl der häufigeren Kategorie mit der Trefferquote beim tatsächlich gezeigten Wetter: Die Regel „immer die häufigere Kategorie“ trifft bei jeder vorbereiteten Folge genau 76 von 112 Tagen (67,9 %), während sie beim ersten Maß immer passt. Auch bewusste Regeln können bei dieser Aufgabe helfen; eine steigende Kurve zeigt Lernen aus Erfahrung, grenzt aber für sich allein kein eigenes implizites Gedächtnissystem ab. Eine flache oder fallende Kurve ist ebenfalls ein Ergebnis und wird so gezeigt.",
        discussionQuestions: [
            "Warum kann eine gute Vorhersage an einem einzelnen Tag falsch liegen?",
            "Warum ergeben die Wahl der häufigeren Kategorie und die Treffer beim tatsächlichen Wetter unterschiedliche Werte?",
            "Welche Strategien – bewusste Regeln, Erinnerung an einzelne Kombinationen oder ein Gefühl für die Karten – könnten eine steigende Kurve erzeugen?"
        ]
    },
    // <<< b3:27
    // >>> b3:28
    evaluative_conditioning: {
        studentAction: "Studierende probieren die Bewertungsskala zuerst einmal mit dem Fantasienamen Daku aus. Dann bewerten sie sechs Fantasienamen (Ranu, Tovi, Lefa, Meko, Suna, Vepi) mit sieben Schaltflächen von −3 (sehr unangenehm) bis +3 (sehr angenehm), je höchstens 6 s, und sehen 48 Paarungen aus Name und Wort in zwei Hälften von etwa einer Minute mit einer kurzen Pause (jede Paarung 2,4 s: Fixation, der Name, der Name mit einem Wort darunter, leer). Danach bewerten sie die sechs Namen noch einmal, bewerten die 12 Wörter auf derselben Skala (je höchstens 4 s) und beantworten für jeden Namen, welche Art von Wörtern meistens mit ihm erschien (je höchstens 6 s).",
        principle: "Fantasienamen bewerten, Namen zusammen mit Wörtern ansehen und die Namen noch einmal bewerten.",
        projectorOutput: "Der Hauptwert ist das Klassenmittel der persönlichen Kontraste: die mittlere Veränderung der beiden mit angenehmen Wörtern gepaarten Namen minus die der beiden mit unangenehmen Wörtern gepaarten Namen (nachher minus vorher, in Skalenpunkten von −12 bis +12), mit 95-%-t-Intervall, gleiches Gewicht je Person, über die Personen, die alle vier dieser Namen vorher und nachher bewertet haben; jeder persönliche Kontrast als Punkt mit der Linie bei 0. Die Hauptgrafik zeigt drei Vorher-Nachher-Verbindungen (mit angenehmen, unangenehmen und neutralen Wörtern gepaarte Namen) auf einer festen Achse von −3 bis +3, alle aus den Personen mit allen sechs Namen (n unter jeder Reihe; eine Zeile nennt beide Personenkreise); eine weitere Grafik im Dashboard zeigt die beiden Gruppen über den größeren Kreis mit vier Namen mit eigenem n. Karten mit eigenem n: die mittlere Veränderung jeder Gruppe, die Wortprüfung (die Klassenmittel der angenehmen, unangenehmen und neutralen Wörter) und die Zuordnungsantworten, die zur eigenen Paarung passen. Eine Person wird als Einzelbeobachtung markiert, zwei bis neun erhalten die Kleingruppenzeile, ein Mittelwert von 0 einen eigenen Satz; dazu die Zahl der begonnenen, abgeschlossenen und gültigen Teilnahmen mit jedem Grund, aus dem eine Teilnahme nicht im Ergebnis ist. Im Dashboard ein Methodenbereich (die beiden Nenner, unterbrochene Paarungsphasen nach Ursache, Zeitüberschreitungen je Teil, die Zuordnungsantworten nach tatsächlicher Gruppe, Timing) und nach der Freigabe das Klassenmittel jedes Wortes.",
        lectureHallFit: "Plane 3–5 Minuten plus Besprechung ein (bis etwa 6, wenn jede Bewertungsfrist ausgeschöpft wird). Studierende sehen die Aufgabe als „Namen und Eindrücke“; Konditionierung, die Wortgruppen und der eigene Schlüssel aus Namen und Wörtern erscheinen erst nach der Freigabe. Eine Lehradaption nach Levey und Martin (1975), die Bilder paarten, mit eigenen Fantasienamen und unnormierten deutschen Wörtern (Materialversion ec-word-de-v1; angenehm Freude, Freundschaft, Geborgenheit, Fröhlichkeit; unangenehm Streit, Ärger, Ekel, Enttäuschung; neutral Tisch, Ordner, Schalter, Behälter); Sitzungen mit einer anderen Materialsprache zeigen Wörter dieser Sprache. Die Paarungen sind sichtbar; das Bemerken ihrer Struktur und Vermutungen über den Zweck der Aufgabe können beitragen; die Aufgabe behauptet weder unterschwellige Beeinflussung noch eine Messung unbewusster Einstellungen. Der Server gleicht aus, welche zwei Namen mit angenehmen, welche zwei mit unangenehmen und welche zwei mit neutralen Wörtern erscheinen: die 90 Zuordnungen der Spezifikation als zwei verschachtelte Faktoren (die Valenzfolge von drei Namenspaaren in zufälligen Sechserblöcken, die Aufteilung der Namen in Paare in zufälligen Fünfzehnerblöcken innerhalb jeder Folge), sodass alle 90 vollständigen Starts jede Zuordnung einmal enthalten. Lass die Seite während der Paarungen im Vordergrund: Eine verdeckte Seite, ein anderes Fenster im Vordergrund oder ein geändertes Fenster, ein geänderter Zoom oder eine gedrehte Ansicht beenden den Durchgang (die Bewertungen vorher bleiben erhalten; der Durchgang wird gezählt, nicht ausgewertet); während der Paarungen bleibt der Bildschirm an, wo der Browser das erlaubt. Während einer Bewertung zeigt eine solche Unterbrechung das Element noch einmal. Handys funktionieren im Hochformat. Auf geteilten Geräten (Pool-PCs) zählt ein späterer Durchgang im selben Browserprofil als Wiederholung. Die Wörter sind eine eigene, unnormierte Liste: Eine kleine oder fehlende Veränderung ist möglich.",
        // the specification's teaching note (Lehrhinweis), verbatim; also the students' result hint
        resultHint: "Wiederholte Paarungen können beeinflussen, wie ein zuvor wenig bekannter Name bewertet wird. Unsere Runde misst Veränderungen persönlicher Ratings nach sichtbaren Wortpaarungen. Die Bedeutung der Wörter, bewusstes Wissen über die Paarungen und vermutete Aufgabenabsichten können das Ergebnis beeinflussen. Eine kleine oder fehlende Veränderung ist möglich.",
        teachingNote: "Wiederholte Paarungen können beeinflussen, wie ein zuvor wenig bekannter Name bewertet wird. Unsere Runde misst Veränderungen persönlicher Ratings nach sichtbaren Wortpaarungen. Die Bedeutung der Wörter, bewusstes Wissen über die Paarungen und vermutete Aufgabenabsichten können das Ergebnis beeinflussen. Eine kleine oder fehlende Veränderung ist möglich.",
        discussionQuestions: [
            "Warum bewertet jede Person dieselben sechs Namen vorher und nachher, und warum sind bei verschiedenen Personen unterschiedliche Namen mit angenehmen Wörtern gepaart?",
            "Was außer einer Übertragung der Wortbewertung könnte dazu führen, dass die angenehm gepaarten Namen gewinnen, zum Beispiel das Bemerken der Paarungen oder Vermutungen über den Zweck der Aufgabe?",
            "Was tragen die Wortprüfung und die Zuordnungsfragen bei, und warum zeigt eine falsche oder fehlende Zuordnungsantwort nicht, dass die Paarung unbewusst gewirkt hat?"
        ]
    },
    // <<< b3:28
    // >>> b3:29
    schema_scene_memory: {
        studentAction: "Die Aufgabenkarte für dich: „Schau dir einen Raum an und prüfe später deine Erinnerung an seine Gegenstände.“ Studierende sehen nur die neutrale Einleitung „Sieh dir den Raum aufmerksam an. Anschließend folgen einige kurze Aufgaben.“ Zuerst eine Größenprüfung: Zwei neutrale Gegenstände (ein Apfel und ein Schlüssel) erscheinen im Maßstab des Bildes und werden als eindeutig erkennbar bestätigt. Dann ist eines von zwei Bürobildern 30 s lang zu sehen, danach folgen zehn Ziffern, jeweils als gerade oder ungerade zu beurteilen (je 3 s), und zuletzt 16 deutsche Gegenstandsnamen, jeweils mit „Gesehen“ oder „Nicht gesehen“ beantwortet (F / J oder zwei Schaltflächen, je höchstens 6 s).",
        principle: "Einen Raum ansehen und danach einige kurze Aufgaben bearbeiten.",
        projectorOutput: "Der Hauptwert ist das Klassenmittel der persönlichen Unterschiede: falsche Wiedererkennungen fehlender bürotypischer minus fehlender ungewöhnlicher Gegenstände, in Prozentpunkten mit 95-%-t-Intervall (gleiches Gewicht je Person, nur Personen mit mindestens 3 Antworten in beiden Fehlend-Zellen). Zwei Balken auf einer festen Achse von 0–100 % zeigen beide Falschalarmraten dieser Personen (n unter jedem Balken). Eine zweite Grafik, auf dem Projektor unter der ersten, zeigt alle vier Zellen (Treffer und falsche Wiedererkennungen, jeweils je Art) über die Personen mit mindestens 3 Antworten in jeder Zelle, mit eigenem n; neben der Hauptgrafik die Klassensummen je Zelle (gesehen, nicht gesehen, keine Antwort, ungültig). Im Dashboard die vier Zellen je Materialform aufklappbar, nach der Freigabe jeder Gegenstand mit seinem Anteil „gesehen“, wenn er im Bild war und wenn er fehlte, die Zahl der begonnenen, abgeschlossenen und gültigen Durchgänge mit jedem Grund, aus dem ein Durchgang nicht im Ergebnis ist, und ein Methodenbereich. Nach der Freigabe zeigt ein Projektorfenster beide Bilder und die Lösung nach Form.",
        lectureHallFit: "Plane 3–5 Minuten plus Besprechung ein. Setze die Aufgabe ein, bevor du Schemata und Szenengedächtnis behandelst: Wer das Paradigma kennt, betrachtet den Raum womöglich anders; Vorwissen ist eine Grenze dieser Demonstration. Studierende sehen die Aufgabe als „Ein Raum und seine Gegenstände“; Büros, Schemata und falsche Wiedererkennungen werden erst in der Auflösung nach der Freigabe genannt. Eine Bildschirmadaption nach Brewer und Treyens (1981) mit zwei eigenen Bürobildern (flache Zeichnungen, Materialversion scm-de-own-v1, identischer Hintergrund, acht feste Objektplätze) und den 16 Gegenständen der Spezifikation; die Gegenstandsnamen folgen der Materialsprache der Sitzung. Der Server gleicht die Materialform (A oder B) und die Seite von „Gesehen“ in unabhängigen zufälligen Zweierblöcken aus; über beide Formen ist jeder Gegenstand einmal vorhanden und einmal fehlend. Die Bildgröße folgt einer festen Stufenleiter (800 × 500 bis 320 × 200 CSS-px) und wird einmal vor dem Start nach der Größenprüfung gewählt; sehr kleine Handys brauchen womöglich das Querformat. Eine verdeckte Seite, ein anderes Fenster im Vordergrund, ein verändertes Fenster, Zoom oder eine Drehung oder ein Bild, das den Bildschirm verlässt, beendet während der 30 s den Durchgang (gezählt, nicht ausgewertet); während eines Testitems macht es dieses Item ungültig. Auf geteilten Geräten (Pool-PCs) zählt ein späterer Durchgang im selben Browserprofil als Wiederholung. Bürotypische und ungewöhnliche Gegenstände unterscheiden sich auch in Bedeutung und Auffälligkeit, und eine einzelne Büroszene isoliert einen reinen Schemaeinfluss nur begrenzt.",
        // the specification's teaching note (Lehrhinweis), verbatim (lower-case du); also the students' result hint
        resultHint: "Vergleiche zuerst die falschen Wiedererkennungen. Ein vertrauter Bürogegenstand kann plausibel erscheinen, obwohl er im gezeigten Bild fehlte. Die Auswahl und Auffälligkeit der Gegenstände können das Ergebnis mitprägen.",
        teachingNote: "Vergleiche zuerst die falschen Wiedererkennungen. Ein vertrauter Bürogegenstand kann plausibel erscheinen, obwohl er im gezeigten Bild fehlte. Die Auswahl und Auffälligkeit der Gegenstände können das Ergebnis mitprägen.",
        discussionQuestions: [
            "Warum vergleichen wir fehlende bürotypische mit fehlenden ungewöhnlichen Gegenständen, statt nur zu zählen, wie oft fehlende Gegenstände als gesehen bewertet wurden?",
            "Bürotypische und ungewöhnliche Gegenstände unterscheiden sich auch in Bedeutung und Auffälligkeit: Wie könnte das die falschen Wiedererkennungen außer einem Büroschema prägen?",
            "Warum ist jeder Gegenstand in einem Bild zu sehen und fehlt im anderen, und was würde sich ändern, wenn alle dasselbe Bild gesehen hätten?"
        ]
    },
    // <<< b3:29
    // >>> b3:30
    endowment_hypothetical: {
        studentAction: "Studierende lesen eine feste Beschreibung eines Gegenstands, eines neuen A5-Notizbuchs, das die App selbst zeichnet, und stellen sich eine von zwei zufällig zugeteilten Rollen vor: In der Verkaufsrolle haben sie das Notizbuch geschenkt bekommen und jemand möchte es ihnen abkaufen (der niedrigste Preis, zu dem sie es abgeben würden, WTA); in der Kaufrolle gehört es einer anderen Person (der höchste Preis, den sie aus eigenem Geld zahlen würden, WTP). Nach einer Frage zu ihrer Rolle (zwei Versuche) geben sie genau eine Preisantwort von 0 bis 1000 Euro oder eine zusätzliche Antwort (über 1000 Euro, keinen Betrag angeben; beim Verkauf auch „für keinen Geldbetrag“, beim Kauf auch „würde es nicht kaufen“, das als 0 Euro zählt) und sagen danach, ob ihnen klar war, dass die Situation nur vorgestellt ist. Niemand kauft, verkauft oder erhält etwas.",
        principle: "Den Preis eines Gegenstands in einer vorgestellten Situation beurteilen.",
        projectorOutput: "Nach der Freigabe: der Unterschied Median WTA minus Median WTP in Euro, als hypothetisch bezeichnet, mit der Zeile „Vergleich unter Personen mit beziffertem Preis bis 1000 €“ direkt am Wert und ohne Intervall; jeder bezifferte Preis als Punkt mit dem Medianbalken und n je Rolle (Verkaufsrolle WTA, Kaufrolle WTP); daneben gleichrangig die Antwortarten je Rolle (zugeteilt, begonnen ohne Abschluss, Rollenfrage nicht bestanden, bezifferter Preis einschließlich „nicht kaufen“ als 0 €, über 1000 €, für keinen Geldbetrag, keinen Betrag angegeben, ausgeschlossen; im Dashboard außerdem die bestandenen Rollenfragen, die Antworten zur Verständnisfrage und die Materialsprache) und eine Zeile mit dem Gegenstand und dem Wort hypothetisch. Ohne bezifferten Preis in einer Rolle ersetzt der Leerhinweis der Spezifikation den Unterschied, die Preise der anderen Rolle bleiben sichtbar; bei einem bis vier Preisen in einer Rolle erscheint der Kleingruppenhinweis. Die Schaltfläche „Gegenstand zeigen“ im Projektormodus zeigt das Notizbuch mit seiner Beschreibung und beiden Rollentexten. Im Dashboard zählt ein Methodenbereich die Durchgänge je Sprache und weist darauf hin, wenn eine Sitzung beide mischt.",
        // der Lehrkrafttext der Spezifikation zuerst ("Sprich" statt "Spreche")
        lectureHallFit: "Plane 3–5 Minuten ein. Betone, dass keine reale Transaktion stattfindet. Vergleiche anschließend Kauf- und Verkaufsurteile samt verweigerten oder nicht bezifferten Antworten. Sprich im Ergebnis von einer hypothetischen Rollenwirkung; das Experiment mit tatsächlich geschenkten Gegenständen ist ein eigener Modus. Studierende sehen die Aufgabe als „Ein Gegenstand und sein Preis“, auf Laptops und Handys im Hochformat (ein Durchgang dauert etwa ein bis zwei Minuten). Beim ersten Start teilt der Server die Verkaufs- oder die Kaufrolle in zufälligen Zweierblöcken zu (die Rollen unterscheiden sich höchstens um eine Person) und behält sie für den Durchgang des Geräts; die Instruktionsseite sagt nur, dass die Aufgabe in unterschiedlichen Versionen vorliegen kann. Beide Rollen beurteilen dasselbe Notizbuch: dieselbe Beschreibung und eine eigene Zeichnung der App (kein Foto, keine Marke, kein Preis). Die Rollenfrage (feste Optionen, Verkauf zuerst) hat genau einen zweiten Versuch, bei dem die eigene Rollenbeschreibung erneut erscheint; eine zweite Antwort, die nicht zur Rolle passt, beendet den Durchgang ohne Preis und wird je Rolle gezählt. Das Preisfeld nimmt 0 bis 1000 Euro mit höchstens zwei Nachkommastellen an (Komma oder Punkt; kein Schieberegler, kein Standardwert, kein Beispielbetrag); die zusätzlichen Antworten sind „über 1000 €“, „keinen Betrag angeben“ und je Rolle „für keinen Geldbetrag abgeben“ (Verkauf) oder „würde es nicht kaufen“ (Kauf, gezählt als 0 €). Der Klassenwert ist der Median der bezifferten WTA-Preise minus der Median der bezifferten WTP-Preise in Euro, nur wenn beide Rollen einen Preis haben; 0 € ist gültig, gleiche Mediane ergeben 0 €, eine fehlende Rolle ergibt nie 0. Antworten über 1000 €, „für keinen Geldbetrag“ und verweigerte Angaben werden je Rolle gezählt und nie durch eine Zahl ersetzt; es gibt keinen WTA/WTP-Quotienten und keine persönliche Differenz, weil jede Person nur eine Rolle beantwortet. Die Verständnisbestätigung ist beschreibend und schließt niemanden aus. Die Freigabe schließt die Datenerhebung; ein späterer Durchgang eines Geräts im selben Sitzungsdurchlauf wird getrennt gehalten (die erste Teilnahme zählt). Das Material folgt der Materialsprache der Sitzung (Deutsch oder Englisch, je Zeile gespeichert und in der Tabelle gezählt; behält jedes Gerät seine eigene Sprache, wird eine gemischte Sitzung gemeinsam ausgewertet, und das Dashboard weist darauf hin). Nach Kahneman, Knetsch und Thaler (1990), die tatsächliche Eigentumszuteilung und potentiell bindende Tauschhandlungen untersuchten; in dieser Browserfassung werden die Rollen nur vorgestellt, daher wirken Rolle, Transaktionsperspektive, strategische Preisvorstellungen und die hypothetische Eigentumsbeschreibung zusammen, und ein Gefallen (Mere Ownership) wird nicht gesondert gemessen. Der Modus mit realen Gegenständen („Reale Gegenstände: behalten oder tauschen“, mit tatsächlich geschenkten Notizbüchern und Kugelschreibern) ist eine eigene, später geplante Aufgabe und nicht Teil dieser. Texte, Zeichnung und Regeln sind eine eigene Lehradaptation und noch nicht pilotiert.",
        resultHint: "In dieser Aufgabe stellte sich jede Person eine von zwei Rollen für dasselbe Notizbuch vor: es zu besitzen und zu verkaufen oder es zu kaufen. In Studien wird ein Gegenstand häufig unterschiedlich bewertet, je nachdem, ob Menschen ihn kaufen oder aus ihrem Eigentum abgeben sollen. Hier waren beide Rollen nur vorgestellt; ein höherer genannter Verkaufspreis ist deshalb zunächst ein Unterschied hypothetischer Preisurteile. Deine einzelne Antwort zeigt keinen Effekt: Erst der Vergleich der zufällig gebildeten Gruppen, zusammen mit den Antworten ohne bezifferten Preis, gibt Aufschluss.",
        // der Lehrhinweis Browsermodus der Spezifikation, wörtlich
        teachingNote: "Ein Gegenstand wird in Studien häufig unterschiedlich bewertet, je nachdem, ob Menschen ihn kaufen oder aus ihrem Eigentum abgeben sollen. Hier haben wir diese Rollen nur vorgestellt. Ein höherer genannter Verkaufspreis ist deshalb zunächst ein Unterschied hypothetischer Preisurteile. Tatsächlicher Besitz, Perspektive, strategische Preisvorstellungen und die Bereitschaft, überhaupt einen Preis zu nennen, lassen sich damit nicht vollständig auseinanderhalten. Die klassische Forschung umfasst auch echte Eigentumszuteilung und reale Entscheidungen.",
        discussionQuestions: [
            "Warum zeigt ein höherer genannter Verkaufspreis in dieser Browserfassung noch keinen Effekt tatsächlichen Besitzes?",
            "Wie könnten Antworten über 1000 €, „für keinen Geldbetrag“ und verweigerte Angaben den Vergleich der Mediane verändern?",
            "Welche anderen Gründe als Besitz könnten dazu führen, dass Verkaufende höhere Preise nennen als Kaufende?",
            "Was würde ein Experiment mit tatsächlich geschenkten Notizbüchern hinzufügen?"
        ]
    },
    // <<< b3:30
    // >>> b4:31
    cancellation_task: {
        studentAction: "Studierende suchen in zwei Feldern mit 6 × 10 eigenen Kreisen (288 × 480 CSS-Bildpunkte auf #EEEEEE; je Feld 20 oben offene, 20 unten offene und 20 geschlossene Kreise) jeden Kreis, der oben offen ist, und tippen oder klicken ihn an; ein Druck streicht den Kreis dauerhaft mit einem dünnen diagonalen Strich durch, ein zweiter Druck ist ein Wiederbesuch und hebt nichts auf. Zuerst ein Übungsfeld mit 3 × 4 Zellen (bis 30 s) mit einer Auflösung aller Ziele und der eigenen Markierungen, danach zwei Felder ohne Rückmeldung, jedes bis „Fertig“ oder 60 s, dazwischen eine empfohlene Pause von 5 s. Zwei Einstellungen ändern das Material: Feldformat = 1 zeigt dieselben 60 Kreise als breites Feld mit 10 × 6 Kreisen (480 × 288 CSS-Bildpunkte; Handys im Querformat), und Reizsatz = 1 macht die geschlossenen Kreise zu Zielen zwischen links und rechts offenen Kreisen (eine objektbasierte Variante nach dem Broken-Hearts-Test des Oxford Cognitive Screen).",
        principle: "Unter ähnlichen Kreisen jeden Zielkreis finden und markieren.",
        projectorOutput: "Nach der Freigabe: das Klassenmittel der persönlichen Trefferanteile (% der 20 Ziele je Feld, beide Felder gleich gewichtet) mit seinem 95-%-Intervall, über die Personen mit zwei regulär beendeten Feldern („Fertig“ oder die 60-s-Frist, keine technische Unterbrechung; null Treffer bleiben gültig); die ausgelassenen Ziele in der linken und in der rechten Hälfte (Mittel über beide Felder) mit dem Wertepaar jeder Person; Karten für das Seitenmaß (links minus rechts ausgelassen), die ohne Ziel markierten Kreise und die Wiederbesuche je Feld; daneben die erste Suchseite je Feld (links, rechts, nicht bestimmbar) als Summen der Klasse. Im Dashboard außerdem die persönlichen Trefferanteile als Punkte mit der Linie „Alle Ziele gefunden“, der gepaarte Unterschied links − rechts, der Trefferanteil in Feld 1 und Feld 2 derselben Personen, die Personen mit nur einem regulär beendeten Feld mit eigenem n und ein Methodenbereich (wie die Felder endeten, die mittlere Zeit bis „Fertig“ über die so beendeten Felder, Klicks ins Leere, Wiederbesuche, dieselbe erste Seite in beiden Feldern, die Übung, Eingaben, Anordnungen, Oberflächensprachen, die Durchgänge je Feldformat und Reizsatz und, mit geschlossenen Kreisen als Zielen, die Falschmarkierungen auf links und auf rechts offenen Kreisen). Nach der Freigabe öffnen die Schaltfläche „Zellkarte und Suchwege“ im Projektormodus und der gleichnamige aufklappbare Bereich im Dashboard (nur in der Gesamtansicht) eine Ansicht mit der zusammengefassten Zellkarte, gezeichnet als das Feld der Sitzung (6 × 10 Positionen, mit Feldformat = 1 10 × 6; je Rasterposition der Anteil der gefundenen Ziele an den dort tatsächlich vorhandenen Zielen, mit n; eine Position ohne Ziel bleibt leer), und ab 3 Personen mit einem regulär beendeten Feld deren Suchwege, anonym als A, B, … angeboten (höchstens 60; ohne Pseudonym, Gerät oder Zeit): Von einem Suchweg wird nichts gezeichnet, bevor du einen Buchstaben auswählst; dann zeigen beide Felder dieser Person den nummerierten Auswahlpfad mit einer schrittweisen Wiedergabe. Eine Person ist eine Einzelbeobachtung ohne Intervall, zwei bis neun erhalten den Hinweis auf eine kleine Gruppe, und wenn niemand ein Ziel ausgelassen hat, nennt ein Satz den Deckeneffekt der Aufgabe. Nie ein Tempo-Ranking.",
        lectureHallFit: "Plane 2–4 Minuten einschließlich der Anleitung ein (viele beenden ein Feld nach 30 bis 45 s mit „Fertig“; spätestens nach 60 s endet ein Feld) plus die Besprechung. Studierende brauchen eine Maus, ein Touchpad, einen Stift oder einen Touchscreen; Laptops und die meisten Handys im Hochformat funktionieren. Das ganze Feld und „Fertig“ müssen gleichzeitig sichtbar sein (288 × 530 CSS-Bildpunkte unter der Kopfzeile der Seite; ein Handy im Hochformat braucht also ein Browserfenster von etwa 660 CSS-Bildpunkten Höhe, das die meisten aktuellen Handys mit eingeblendeten Browserleisten bieten; ein breites, niedriges Fenster erhält „Fertig“ neben dem Feld); ein zu kleines Fenster zeigt „Das ganze Suchfeld muss sichtbar sein. Vergrößere das Fenster oder drehe dein Gerät.“ mit „Aufgabe überspringen“ daneben. Bitte Studierende mit kleinen Handys oder vergrößerter Laptopansicht deshalb, die Ansicht vor dem Start zu verkleinern oder ein anderes Gerät zu nutzen. Mit Feldformat = 1 ist das Feld breit (10 × 6, 480 × 338 CSS-Bildpunkte mit „Fertig“ darunter): Laptops haben dafür Platz, Handys brauchen das Querformat (im Hochformat bittet die Aufgabe darum, das Gerät zu drehen). Mit Reizsatz = 1 sind die Ziele geschlossene Kreise zwischen links und rechts offenen Kreisen (je Feld 20 von jeder Sorte, 10 in jeder Hälfte), und die Zusammenfassung zählt Falschmarkierungen auf links und rechts offenen Kreisen getrennt. Studierende sehen die Aufgabe als „Kreise durchstreichen“. Eigene Landolt-ähnliche Kreise, kein klinischer Testbogen: Radius 10 px, Strichbreite 2 px, schwarz auf #EEEEEE, das Ziel mit einer 60°-Lücke oben, die übrigen Kreise mit derselben Lücke unten oder geschlossen; je Feld genau 20 von jeder Sorte, in jeder Zeile je ein Ziel pro Hälfte, jede Spalte einer Hälfte mit 3 oder 4 Zielen (eine mit 4); die beiden Felder werden je Person unabhängig erzeugt (Generator ct-gen-1) und sind nie identisch. Jeder neue Druck auf das zentrierte 44 × 44-Antippfeld einer Zelle markiert sie dauerhaft; ein Druck auf eine markierte Zelle ist ein Wiederbesuch (unmittelbar nach derselben Zelle, verzögert nach einer anderen); Drücke in die Lücken zählen als Klicks ins Leere; Ziehen markiert nie eine zweite Zelle. Es gibt keine Zielanzahl, keinen Fundzähler und kein automatisches Ende. Eine verdeckte Seite oder ein geändertes Fenster, ein geänderter Zoom oder eine gedrehte Ausrichtung beendet das Feld als technisch unterbrochen, ohne Ersatzfeld; ein anderes Fenster im Vordergrund wird nur gezählt. Deutsche und englische Durchgänge werden zusammengefasst (die Kreise tragen keine Wörter). Der Auswahlpfad heißt Auswahlpfad, niemals Blickpfad. Nach Dalmaijer et al. (2015, CancellationTools) als methodischer Quelle; klinische Bögen, Normwerte, Grenzwerte und die Pfadmaße von CancellationTools werden nicht übernommen, und die Aufgabe wird nie in den Rankings veröffentlicht.",
        resultHint: "Eine Durchstreichaufgabe macht sichtbar, wie man viele Ziele absucht. Dein Ergebnis zeigt, wie viele Ziele du in jedem Feld gefunden hast, welche du ausgelassen hast und in welcher Reihenfolge du die Kreise ausgewählt hast (der Auswahlpfad). In vielen Klassen werden fast alle Ziele gefunden; der Pfad zeichnet deine Tipps oder Klicks auf, nicht deine Augenbewegungen, und er sagt nichts Klinisches über dich aus.",
        // the specification's teaching note and question, verbatim, then one draft
        teachingNote: "Eine Durchstreichaufgabe macht sichtbar, wie wir viele Ziele absuchen. Wichtig sind Vollständigkeit und die Reihenfolge der Auswahl. In einer gesunden Klasse können fast alle Ziele gefunden werden; dann liefern Auslassungen wenig Unterschied, während Suchwege weiterhin anschaulich sind. Unsere selbst erzeugten Felder sind keine klinische Untersuchung.",
        discussionQuestions: [
            "Welche Suchstrategie erkennst du im Auswahlpfad?",
            "Warum ist dieser Pfad keine Aufzeichnung der Augenbewegungen?",
            "Warum findet eine gesunde Klasse fast alle Ziele, und was zeigt dann noch Unterschiede zwischen Personen?"
        ]
    },
    // <<< b4:31
    // >>> b4:32
    emotional_stroop: {
        studentAction: "Studierende sehen ein Wort in einer von vier Schriftfarben (Blau, Grün, Orange, Violett) auf einer hellen Fläche und drücken F, G, H oder J oder tippen auf das passende Feld, möglichst schnell und richtig; die Bedeutung des Wortes spielt keine Rolle. Nach einer Farblegende und Farbprüfung folgen 12 Übungsdurchgänge mit „####“ und Rückmeldung (eine Wiederholung unter 9 richtigen), dann vier Blöcke mit je 24 Wörtern ohne Rückmeldung: Jeder Block enthält einen Satz aus sechs Wörtern, jedes Wort einmal in jeder Farbe, mit einer Pause von 10 s nach jedem der ersten drei Blöcke. Zwei Sätze enthalten negative beziehungsweise bedrohungsbezogene Wörter, zwei neutrale Haushalts- und Bürogegenstände.",
        principle: "Die Schriftfarbe von Wörtern schnell benennen.",
        projectorOutput: "Nach der Freigabe die Farbreaktionen nach Wortgruppe: die Klassenmittel der negativen und neutralen Werte der Personen (jeweils das Mittel zweier Blockmediane richtiger Antworten von 200 bis 1.800 ms) mit 95-%-t-Intervallen und einer blassen Linie je Person, über die Personen mit vier auswertbaren Blöcken; der Kopfwert ist das Mittel der persönlichen Differenzen negativ minus neutral in ms mit seinem t-Intervall. Darunter die Fehlerquoten beider Wortgruppen über alle vollständigen Durchläufe (eigenes n). Enthält das Intervall die 0, sagt der Satz der Spezifikation, dass in dieser Runde kein deutlicher Zeitunterschied sichtbar ist. Im Dashboard zusätzlich die Blockmediane in der gezeigten Reihenfolge mit einer Linie je Person, der Unterschied nach zugeteilter Blockfolge (aufklappbar, jeweils mit n), Karten, die Zählzeile mit ihren Gründen und ein Methodenbereich.",
        lectureHallFit: "Plane 4–6 Minuten ein (etwa 7 bei langsamen Antworten und einer zweiten Übung), dazu die Einführung; Laptops und Handys im Hochformat. Studierende sehen die Aufgabe als „Wörter in Farbe“; die Wortgruppen und der Vergleich bleiben bis zur Freigabe verborgen. Die Materialsprache der Sitzung bestimmt die Wörter: Deutsch ergibt die 24 deutschen Wörter der Spezifikation (estroop-de-1), Englisch einen Pool gleicher Struktur (estroop-en-1, die muttersprachliche Prüfung steht noch aus). Mit „Sprache des jeweiligen Geräts“ erhalten deutsche Seiten die deutschen Wörter und alle anderen die englischen; beide werden dann zusammengefasst, der Methodenbereich zählt die Durchläufe je Sprache und warnt, wenn eine Sitzung beide enthält. Der Server weist eine von vier Blockfolgen zu (E1–N1–N2–E2, N1–E1–E2–N2, E2–N2–N1–E1, N2–E2–E1–N1), in verdeckten Viererblöcken; über die vier Folgen steht jeder Wortsatz einmal auf jeder Position. Ein Trial: 400 ms Fixationskreuz, das Wort bis zur ersten Antwort oder 1.800 ms, 500 ms leer (in der Übung mit „Richtig“, „Andere Farbe“ oder „Bitte schneller antworten“). Ein Block braucht mindestens 18 von 24 richtigen Antworten und 12 richtige, technisch unauffällige Antwortzeiten von 200 bis 1.800 ms; der persönliche Wert braucht alle vier Blöcke. Eine verdeckte Seite oder ein anderes Fenster im Vordergrund zwischen Fixation und Antwort macht den Trial technisch ungültig; der Durchlauf pausiert und geht mit dem nächsten geplanten Trial weiter (ein unterbrochener Übungsdurchgang wird noch einmal gezeigt). „Aufgabe beenden“ steht auf jedem Bildschirm nach der Farbprüfung; beendete Durchläufe und eine übersprungene Farbprüfung werden getrennt gezählt. Ein Neustart nach dem ersten Hauptwort im selben Sitzungsdurchlauf zählt als Wiederholung und bleibt aus den Grafiken. Der Inhaltshinweis nennt vor der Runde Gefahr und Verlust. Zehn der 24 deutschen Wörter kommen auch im emotionalen Wortgedächtnis („Eine Wortliste merken“) vor, einige bei Annäherung–Vermeidung, beim affektiven Priming, bei der evaluativen Konditionierung, bei DRM, beim semantischen Priming, im Szenengedächtnis und in der Metagedächtnis-Aufgabe zur Schriftgröße (der Lehrhinweis nennt sie); führe diese Aufgaben nicht unmittelbar vor dieser durch. Eigene Lehradaption nach McKenna und Sharma (1995); die Wörter sind nicht normiert (es werden keine BAWL-R-Werte verwendet), der Kontrast vergleicht daher diese Wortgruppen und ist kein klinischer Test.",
        // the specification's Auflösung, verbatim
        resultHint: "Du hast auf Farben reagiert. Wir vergleichen nun zwei Arten von Wörtern, deren Bedeutung für die Antwort keine Rolle spielte. Langsamere Reaktionen bei einer Wortgruppe können auf zusätzliche Verarbeitung hinweisen; auch Eigenschaften der Wörter tragen dazu bei.",
        // the specification's Lehrhinweis (its first two sentences verbatim)
        teachingNote: "Ein positiver Wert bedeutet in dieser Runde langsamere Farbreaktionen bei den negativen Wörtern. Blockreihenfolge, Gewöhnung und die konkrete Wortwahl beeinflussen diesen Vergleich. Die Wortgruppen sind eigene, unnormierte Lehrmaterialien: Häufigkeit, Erregung und persönliche Bedeutung sind nicht kontrolliert; der Kontrast vergleicht daher diese Wörter und nicht Bedrohung allgemein, und er ist weder ein klinischer Test noch eine individuelle Diagnose. Der Inhaltshinweis nennt vor der Runde zwei Wörter des ersten negativen Satzes (Gefahr, Verlust). Andere Aufgaben zeigen einige derselben deutschen Wörter: das emotionale Wortgedächtnis („Eine Wortliste merken“) sechs der zwölf negativen Wörter (Gefahr, Angriff, Panik, Drohung, Verlust, Unfall) und vier neutrale (Fenster, Teppich, Schublade, Kalender); Annäherung–Vermeidung („Wörter bewegen“) und das affektive Priming Unfall und Verlust; die evaluative Konditionierung Ordner; DRM Fenster und Gardine; das semantische Priming Fenster, Teppich, Becher und Kalender; das schemagetriebene Szenengedächtnis Ordner, Kalender und Schlüssel; die Metagedächtnis-Aufgabe zur Schriftgröße Becher. Wer diese Wörter kurz vorher gesehen hat, begegnet ihnen hier wieder, was den Kontrast verändern kann; führe diese Aufgaben daher nicht unmittelbar vor dieser durch. Mit englischem Material können sich nur die englischen Wortlisten des emotionalen Wortgedächtnisses und von Annäherung–Vermeidung mit dieser Aufgabe überschneiden.",
        discussionQuestions: [
            "Warum kann die Bedeutung eines Wortes das Benennen seiner Schriftfarbe verlangsamen, obwohl die Bedeutung für die Antwort keine Rolle spielt?",
            "Welche Eigenschaften der Wörter außer ihrem emotionalen Inhalt könnten eine Wortgruppe langsamer machen, zum Beispiel Länge, Häufigkeit oder wie überraschend ein Wort im Hörsaal ist?",
            "Warum stehen die Wortgruppen in getrennten Blöcken, und wie könnten die Blockfolge und die zunehmende Übung den Unterschied verändern?"
        ]
    },
    // <<< b4:32
    // >>> b4:33
    emotional_attentional_blink: {
        // the specification's teaching note (Lehrhinweis), verbatim (lower-case du), also the students' result hint
        studentAction: "Studierende schauen auf die Mitte eines grauen Feldes; dort erscheinen nacheinander 18 Wörter in Großbuchstaben, jedes etwa 80 ms lang bei einem nominalen Takt von einem Wort pro 100 ms. 16 Wörter sind schwarz und zwei hell (weiß): das erste (ein Wort aus dem Haushalt) an Position 5, 6 oder 7, das zweite 3 oder 8 Positionen später. Danach wählen sie zuerst das erste und dann das zweite helle Wort aus je vier Optionen (Ziffern 1–4 oder Tippen; „Weiß ich nicht“ mit 5 oder einer fünften Schaltfläche), höchstens 3 Sekunden je Frage; die erste Wahl zählt. 8 neutrale Übungsdurchgänge mit einer kurzen Anzeige beider Wörter und der eigenen Wahl, danach 48 Durchgänge in zwei Blöcken zu 24 mit einer kurzen Pause.",
        principle: "Zwei hervorgehobene Wörter in einer schnellen Wortfolge erkennen.",
        projectorOutput: "Nach der Freigabe: das zweite Wort erkannt bei richtig erkanntem erstem Wort (T2|T1) für die negativ-emotionalen und die neutralen zweiten Wörter bei Lag 3 (nominal 300 ms) und Lag 8 (800 ms) als zwei überlagerte Linien über denselben beiden Abständen (negativ-emotional durchgezogen mit gefüllten Kreisen, neutral gestrichelt mit offenen Quadraten, in einer Legende benannt), auf einer festen Achse von 0–100 %, jeder Punkt das Klassenmittel der persönlichen Anteile genau derselben auswertbaren Studierenden (mindestens 8 gültige Durchgänge mit richtigem erstem Wort in jeder der vier Bedingungen), mit 95-%-Intervallen (die Zahl der Studierenden steht in der Kopfzeile), einer beschrifteten grauen, gestrichelten Linie bei 25 % (Zufallsniveau bei vier Optionen) und einer blassen Linie je Person (nur Dashboard und Projektor, nie veröffentlicht). Der Hauptwert ist der vorab geplante Kurzlag-Kontrast, negativ-emotional minus neutral bei Lag 3 in Punkten, mit seinem t-Intervall; daneben derselbe Kontrast bei Lag 8. Unter der Hauptgrafik (auf dem Projektor) der Anteil richtig erkannter erster Wörter derselben Studierenden als methodische Kontrolle, im Dashboard zusätzlich das zweite Wort ohne die Bedingung des ersten (beide ebenso gezeichnet). Neben der Grafik die Summen der Klasse je Bedingung über alle gezählten Teilnahmen, auch die nicht auswertbaren: die Durchgänge mit richtigem erstem Wort, „Weiß ich nicht“ und keine Antwort beim zweiten Wort. Eine auswertbare Person ergibt eine Einzelbeobachtung, unter 10 steht der Kleingruppenhinweis, ab zwei Personen der Hinweis, dass ein allgemeiner emotionaler Vorteil allein keine Veränderung des Blinkverlaufs belegt; ohne auswertbare Person der Leerhinweis der Spezifikation. Im Dashboard Karten mit den vier Klassenwerten, dem Lag-8-Kontrast, dem Unterschied der beiden Kontraste, den Anteilen von „Weiß ich nicht“ und keiner Antwort und den technischen Ausfällen sowie ein Methodenbereich (technische Ausfälle nach Ursache und Bedingung, geplante und gemessene Abstände, Bildwechselraten, Teilnahmen je Wortliste).",
        lectureHallFit: "Plane 4–6 Minuten plus die Besprechung ein; bei langsamer Auswahl bis etwa 9 (jedes 3-Sekunden-Fenster ausgeschöpft). Laptops und Handys im Hochformat funktionieren (ein 336 px breites Fenster reicht). Bitte die Studierenden, das Gerät abzulegen, andere Fenster zu schließen und Energiesparmodi auszuschalten: Unter 50 Bildwechseln pro Sekunde startet kein Block. Gib die Ergebnisse erst frei, wenn die Zahl der Abschlüsse der Zahl der Begonnenen entspricht: Die Freigabe schließt die Datenerhebung. Studierende sehen die Aufgabe als „Zwei hervorgehobene Wörter“; der Inhaltshinweis vor dem Start nennt Angst, Konflikte und Schmerz und bietet das Überspringen an (auf dem Startbildschirm, vor dem Hauptteil und in der Pause). Die Materialsprache der Sitzung bestimmt die Wortliste: Deutsch ergibt das Material der Spezifikation „Emotion-T2 DE 1“ (eab-de-1), Englisch eine Liste derselben Art (eab-en-1, ein eigener unnormierter Entwurf). Mit „Sprache des jeweiligen Geräts“ erhalten deutsche Seiten die deutsche Liste und alle anderen die englische; beide werden dann zusammen ausgewertet, und der Methodenbereich zählt die Teilnahmen je Liste und warnt, wenn eine Sitzung beide mischt. Eigenes, unnormiertes Material: zwölf negativ-emotionale und zwölf neutrale zweite Wörter in Paaren gleicher Buchstabenlänge, zwölf Haushaltswörter als erste Wörter und 24 Distraktoren; emotionale Stärke, Häufigkeit, Konkretheit und Bekanntheit sind nicht abgeglichen. Die negativ-emotionalen Wörter sind überwiegend abstrakt, die neutralen konkrete Haushaltsgegenstände derselben Art wie die ersten Wörter und die Distraktoren; ein Vorteil der negativ-emotionalen Wörter ist deshalb zugleich der Vorteil einer abgegrenzten Kategorie. Innerhalb jeder Person 2 Arten zweiter Wörter × 2 Abstände × 12 = 48 Durchgänge aus einem Generator mit Startwert (eab-gen-1): jedes zweite Wort einmal je Block und im zweiten Block beim anderen Abstand, jedes erste Wort einmal je Bedingung, seine Position 5, 6 oder 7 je Bedingung viermal, die richtige Option je Bedingung dreimal an jedem der vier Orte; die drei falschen Optionen eines zweiten Wortes sind andere Wörter derselben Art, nie ein bedeutungsnahes (wie ANGST und FURCHT oder FEAR und DREAD). SOA und Anzeigedauer eines Wortes sind ganze Bildwechsel (6 und 5 bei 60 Hz: Lag 3 = 300 ms, Lag 8 = 800 ms; bei 75 Hz eine SOA von 106,7 ms und Lag 3 = 320 ms); die geplanten Werte je Person stehen im Methodenbereich und in der CSV. Eine verdeckte Seite, ein geändertes Fenster, ein geänderter Zoom oder eine gedrehte Ausrichtung während der Wortfolge oder ein unregelmäßiger Bildwechsel macht einen Durchgang technisch ungültig; er wird nicht ersetzt. „Zwei hervorgehobene Wörter“ und „Zwei Wörter und ein Punkt“ verwenden dieselben 24 emotionalen und neutralen Wörter (in beiden Sprachen); wer beide Aufgaben im selben Kurs einsetzt, zeigt in der zweiten bereits bekannte Wörter. Nach Anderson und Phelps (2001, Nature) zum Vorteil aversiver Wortziele unter begrenzter Aufmerksamkeit und Bach et al. (2011, Neuropsychologia) zu deutschen Wortfolgen und der Auswertung von T2 bei richtigem T1; Bridges et al. (2020, PeerJ 8:e9414) zu den Grenzen der Zeitsteuerung im Browser: Die Bilddaten beschreiben die Planung des Browsers, nicht das Licht auf dem Bildschirm. Eine Bildfassung und ein emotionaler Distraktor vor einem neutralen Ziel (Emotion-Induced Blindness) sind eigene Experimente und gehören nicht zu dieser Fassung.",
        resultHint: "Wenn zwei Ziele rasch nacheinander erscheinen, wird das zweite häufig schlechter berichtet. Emotional bedeutsame Wörter können dabei einen Erkennungsvorteil besitzen. Wir betrachten T2 zunächst nur in Durchgängen mit richtigem T1 und zeigen deshalb auch die T1-Trefferquote. Unsere eigene Wortliste und das Auswahlformat beeinflussen das Ergebnis; eine Bildfassung oder ein emotionaler Distraktor wäre ein anderes Experiment.",
        teachingNote: "Wenn zwei Ziele rasch nacheinander erscheinen, wird das zweite häufig schlechter berichtet. Emotional bedeutsame Wörter können dabei einen Erkennungsvorteil besitzen. Wir betrachten T2 zunächst nur in Durchgängen mit richtigem T1 und zeigen deshalb auch die T1-Trefferquote. Unsere eigene Wortliste und das Auswahlformat beeinflussen das Ergebnis; eine Bildfassung oder ein emotionaler Distraktor wäre ein anderes Experiment.",
        discussionQuestions: [
            "Warum ändert sich der Nenner, wenn wir T2 nur nach richtigem T1 auswerten?",
            "Wäre ein gleich großer emotionaler Vorteil bei beiden Abständen schon eine Veränderung des Blinkeffekts?",
            "Welche Eigenschaften unserer eigenen Wortliste außer der Emotionalität – Länge, Häufigkeit, Konkretheit, Bekanntheit – könnten beeinflussen, wie gut das zweite Wort erkannt wird?"
        ]
    },
    // <<< b4:33
    // >>> b4:34
    valence_contingency: {
        studentAction: "Studierende sehen eine bedeutungsarme Buchstabenfolge (TAFEKU, BONIVA, LUMASE oder RIPODA; das englische Material hat BOGINU statt BONIVA) und darunter ein angenehmes oder unangenehmes Wort (deutsches Material: Freude, Glück, Liebe / Ärger, Ekel, Hass; englisches Material: Joy, Love, Happiness / Anger, Disgust, Hate) und entscheiden möglichst schnell, ob das untere Wort etwas Angenehmes oder Unangenehmes bezeichnet (F / J oder die beiden Antwortflächen unten, höchstens 1,8\u00a0s). Jede Buchstabenfolge steht je Block in 9 ihrer 12 Durchgänge vor Wörtern einer Kategorie. 12 Übungsdurchgänge mit XXXX, 3 Blöcke mit je 48 Durchgängen und einer Pause nach den ersten beiden, danach vier kurze Fragen, welche Art von Wort jeder Buchstabenfolge häufiger folgte.",
        principle: "Wörter schnell zwei Kategorien zuordnen.",
        projectorOutput: "Nach der Freigabe: der Kopfwert „Zusätzliche Zeit bei seltenen Kombinationen“ in ms, das gleichgewichtete Klassenmittel der persönlichen Werte (je Buchstabenfolge der Median der richtigen Antworten in seltenen minus der in häufigen Kombinationen, Blöcke 2 und 3, dann der Mittelwert der vier Differenzen) mit seinem 95-%-t-Intervall, über die Personen mit mindestens 12 häufigen und 4 seltenen gültigen Zeiten bei jeder Buchstabenfolge; daneben jeder persönliche Wert als Punkt mit der Linie bei 0. Die Grafik zeigt „Häufige Kombination“ und „Seltene Kombination“ (das Mittel der vier Mediane jeder Person) genau dieser Personen mit einer blassen Linie je Person. Darunter auf dem Beamer auf eigener Achse die Fehler in häufigen und seltenen Kombinationen mit eigenem n (mindestens 15 häufige und 5 seltene rechtzeitige Antworten bei jeder Buchstabenfolge) und ihr Unterschied in Punkten. Eine Person ist eine Einzelbeobachtung, zwei bis neun erhalten die Zeile „Kleine Gruppe – RT-Unterschiede können stark schwanken“. Im Dashboard weitere Grafiken in aufklappbaren Bereichen (beide Maße über die in beiden gültigen Personen, keine Antwort und Antworten unter 200\u00a0ms, der Verlauf über die drei Blöcke mit Block 1 als Lernanlauf), Karten, die Zählzeile mit ihren Gründen und ein Methodenbereich.",
        lectureHallFit: "Plane 4–6 Minuten plus Einführung, Pausen und Besprechung ein; werden alle Fristen ausgeschöpft, rund 8 Minuten plus diese (156 Durchgänge zu höchstens 2,85\u00a0s und vier Fragen zu höchstens 6,2\u00a0s). Gib erst frei, wenn „abgeschlossen“ gleich „begonnen“ ist. Laptops und Handys im Hochformat. Studierende sehen die Aufgabe als „Wörter schnell zuordnen“; die Kategorien der Buchstabenfolgen und die Maße bleiben bis zur Freigabe verborgen. Nach Schmidt und De Houwer (2012), deren Korrektur von 2019 die Bewusstheitsfragen nach der tatsächlich angekündigten Valenz einer Buchstabenfolge kodiert (hier wird jede Antwort so kodiert), und Gast, Richter und Ruszpel (2020), die das RT- und Fehlerlernen replizierten, eine Veränderung der späteren Ratings aber nicht: Ziel ist das Reaktionslernen, keine Einstellung. Diese Kurzfassung (144 Hauptdurchgänge, vier eigene Buchstabenfolgen, sechs eigene unnormierte Wörter) ist eine eigene Unterrichtsadaption. Der Server gleicht aus, welche zwei Buchstabenfolgen angenehme Wörter ankündigen (sechs Aufteilungen, zufällige Sechserblöcke), und innerhalb jeder Aufteilung die Seite von „Angenehm“ (zufällige Zweierblöcke). Die Materialsprache der Sitzung bestimmt das Material: Deutsch ergibt die deutschen Wörter (valence-own-de-v1), Englisch den englischen Pool (valence-own-en-v1, eine muttersprachliche Prüfung steht aus). Mit „Sprache des jeweiligen Geräts“ erhalten deutsche Seiten die deutschen Wörter und alle anderen den englischen Pool; das Klassenergebnis fasst dann beide zusammen, der Methodenbereich zählt die Teilnahmen je Sprache. Block 1 ist der feste Lernanlauf: Der Hauptwert nutzt nur die Blöcke 2 und 3 und lässt sich für eine Klasse nicht verschieben. Eine verdeckte Seite, ein anderes Fenster im Vordergrund oder eine geänderte Fenstergröße oder ein geänderter Zoom während eines Durchgangs macht diesen Durchgang technisch ungültig (kein Ersatzdurchgang; die Aufgabe pausiert und geht mit „Fortsetzen“ weiter); ebenso, ohne Pause, eine Buchstabenfolge, deren gemessene Anzeigedauer mehr als 50\u00a0ms von ihren 250\u00a0ms abweicht. Mehr als 7 technisch ungültige Hauptdurchgänge beider Arten nehmen die Teilnahme aus dem Klassenvergleich. „Aufgabe überspringen“ ist jederzeit möglich. Eine spätere Teilnahme desselben Geräts in derselben Sitzung zählt als Wiederholung. Freude, Ärger und Ekel kommen auch in der evaluativen Konditionierung (Namen und Eindrücke) vor, Freude, Glück, Liebe und Hass in der Annäherungs-Vermeidungs-Aufgabe: In derselben Veranstaltung bedeutet das eine Vorerfahrung. Der Kontrast unterscheidet sich von der schnellen Farbbenennung (Farbwörter) und von der evaluativen Konditionierung (Ratings nach Paarungen): Schnellere Antworten auf häufige Kombinationen zeigen weder, dass eine Buchstabenfolge angenehmer geworden ist, noch, dass ohne Bewusstsein gelernt wurde.",
        // the specification's teaching note (Lehrhinweis), verbatim; also the students' result hint
        resultHint: "Wenn eine Buchstabenfolge meist eine bestimmte Wortkategorie ankündigt, kann sich die Antwort auf häufige Kombinationen beschleunigen. Wir messen hier das Nutzen statistischer Regelmäßigkeiten während einer Reaktionsaufgabe. Bewusste Erwartungen können beitragen. Aus dem RT-Unterschied folgt keine Aussage darüber, ob du die Buchstabenfolge sympathischer findest oder ohne Bewusstsein gelernt hast.",
        teachingNote: "Wenn eine Buchstabenfolge meist eine bestimmte Wortkategorie ankündigt, kann sich die Antwort auf häufige Kombinationen beschleunigen. Wir messen hier das Nutzen statistischer Regelmäßigkeiten während einer Reaktionsaufgabe. Bewusste Erwartungen können beitragen. Aus dem RT-Unterschied folgt keine Aussage darüber, ob du die Buchstabenfolge sympathischer findest oder ohne Bewusstsein gelernt hast.",
        discussionQuestions: [
            "Warum vergleichen wir jede Buchstabenfolge mit sich selbst (seltene minus häufige Wörter nach derselben Folge), und warum hebt das Mittel der vier Differenzen den Unterschied zwischen angenehmen und unangenehmen Wörtern auf?",
            "Warum bleibt Block 1 aus dem Hauptwert, und warum darf dieser Lernanlauf nicht nachträglich für eine einzelne Klasse verschoben werden?",
            "Was tragen die Fehlerraten bei: Könnte jemand seltene Kombinationen langsamer, aber genauer beantworten oder schneller mit mehr Fehlern?",
            "Warum zeigen schnellere Antworten auf häufige Kombinationen nicht, dass eine Buchstabenfolge angenehmer geworden ist, und warum belegen fehlende oder falsche Antworten auf die vier Fragen kein Lernen ohne Bewusstsein?"
        ]
    },
    // <<< b4:34
    // >>> b4:35
    classical_expectancy: {
        studentAction: "Studierende sehen nacheinander zwei schwarze Formen, einen Kreis und ein aufrechtes Dreieck, in einem Feld und schätzen auf elf Schaltflächen von 0 bis 100\u00a0%, wie wahrscheinlich danach ein Stern erscheint (3\u00a0s je Schätzung; nichts ist vorausgewählt, die erste Auswahl zählt). Danach erscheint 0,7\u00a0s lang das für diesen Durchgang vorbereitete Ergebnis neben der Form: ein goldener Stern mit „Stern erschienen“ oder „Kein Stern“. Zuerst kommen zwei Übungsdurchgänge mit einem grauen Quadrat und je eine Anfangsschätzung pro Form (ohne Ergebnis); dann folgen 48 Durchgänge in einem Durchlauf von etwa 4 Minuten. Die Ergebnisse folgen einer vor dem Start vorbereiteten Folge, nie den Schätzungen.",
        principle: "Erwartungen aus Erfahrung.",
        projectorOutput: "Nach der Freigabe „Erwartete Wahrscheinlichkeit eines Sterns“: zwei Linien über die sechs Abschnitte mit je 8 Durchgängen auf einer 0–100-%-Achse, CS+ (die Form mit dem häufigeren Stern) durchgezogen mit gefüllten Kreisen und CS− gestrichelt mit offenen Quadraten, jeder Punkt das gleichgewichtete Mittel derselben Personen (vollständiger Durchlauf mit mindestens 3 gültigen Schätzungen je Form in jedem Abschnitt) mit seinem 95-%-t-Intervall, eine blasse Linie je Person, die Hintergrundmarkierungen „Erwerb“ (Abschnitte 1–4) und „Outcome bleibt aus“ (5–6) und eine Legende mit n. Der Kopfwert ist das Mittel der persönlichen Differenzen CS+ − CS− in den Durchgängen 17–32 in Punkten mit seinem t-Intervall (vollständige Durchläufe mit mindestens 6 gültigen Schätzungen je Form dort); auf dem Beamer darunter „Später Erwerb, Durchgänge 17–32“ mit eigenem n. Eine Person ist eine Einzelbeobachtung; unter zehn Personen „Kleine Gruppe – der Verlauf kann deutlich schwanken“; das eigene n der Kurve steht in ihrer Legende. Das Seitenfeld zählt die gültigen und fehlenden Schätzungen je Abschnitt; eine Schaltfläche zeigt die Zuordnung der Formen und die Häufigkeiten. Im Dashboard außerdem die Anfangsschätzungen vor jedem Ergebnis (eigenes n), Karten mit den Abnahmen von den Durchgängen 17–32 zu 41–48, den fehlenden Schätzungen und der Zeit bis zur ersten Auswahl, eine neutrale Zählung der Personen mit CS+ über, gleich oder unter CS−, die Zählzeile mit ihren Gründen und ein Methodenbereich.",
        lectureHallFit: "Plane 4–6 Minuten ein, dazu die Einführung und die Besprechung; Laptops und Handys im Hochformat. Studierende sehen die Aufgabe als „Formen kündigen Ereignisse an“; die Häufigkeiten, die Begriffe CS+ und CS− und die Klassengrafiken bleiben bis zur Freigabe verborgen. Der Server weist jedem Gerät in zufälligen Zweierblöcken die Form zu, die den Stern häufiger ankündigt (Kreis oder Dreieck); die Zuordnung bleibt für die Person gleich. Je Abschnitt mit 8 Durchgängen erscheint CS+ in den Abschnitten 1–4 viermal mit drei Sternen und CS− viermal mit einem Stern (12 von 16 = 75\u00a0% gegenüber 4 von 16 = 25\u00a0%), danach in den Abschnitten 5–6 jede Form viermal ohne Stern; innerhalb eines Abschnitts ist die Reihenfolge zufällig mit höchstens drei gleichen Formen in Folge, auch über die Abschnitte hinweg. Die ganze Folge wird vor dem Start aus einem Startwert vorbereitet; eine Schätzung verändert weder ein Ergebnis noch seinen Zeitpunkt. Ein Durchgang: 300\u00a0ms Fixation, 500\u00a0ms die Form allein, 3\u00a0s die Form mit der Frage und den elf Schaltflächen (die erste Auswahl zählt und bleibt markiert; eine fehlende Schätzung wird erfasst, nie als 0), 700\u00a0ms das Ergebnis neben der Form, 300\u00a0ms leer: genau 4,8\u00a0s. Auf Durchgang 32 folgt Durchgang 33 ohne Pause, Hinweis oder Wechsel des Erscheinungsbilds; als Fortschritt erscheint nur „Durchgang n von 48“. Eine verdeckte Seite, ein anderes Fenster im Vordergrund oder eine Änderung der Fenstergröße oder des Zooms während der 48 Durchgänge beendet den Durchlauf als unterbrochen (getrennt gezählt, in keiner Grafik): Bitte die Studierenden, die Seite etwa vier Minuten im Vordergrund zu lassen. Ein neuer Start nach einem Neuladen oder ein späterer Durchlauf desselben Geräts in derselben Sitzung zählt als erneute Lernerfahrung. Niemand wird wegen gleichbleibender, niedriger oder gegenläufiger Schätzungen ausgeschlossen. Die CSV enthält die Zuordnung, den Startwert, die Materialversion, die Abschnittswerte und jeden Durchgang als kodierten Text (die Entschlüsselung steht im Lehrendenleitfaden). Nach Rescorla (1967) zu Kontingenzen und geeigneten Kontrollen; Formen, Stern und die 48 Durchgänge sind eine eigene Unterrichtsadaption ohne Normwerte. Gemessen wird nur die berichtete Erwartung eines sichtbaren Sterns: physiologisches Konditionieren (etwa mit Herzratenmessung wie bei Sayão et al., 2021), die Bewertung des Sterns, Hemmungsnachweise und eine Gruppe mit wirklich unkontingentem Stern sind gesonderte Erweiterungen.",
        // the specification's teaching note (Lehrhinweis), verbatim: the students' explanation after the reveal
        resultHint: "Die beiden Formen kündigten den Stern unterschiedlich oft an. Deine Bewertungen zeigen, wie sich Erwartungen durch diese Erfahrung entwickeln können. Später blieb der Stern bei beiden Formen aus. Beobachte, ob die Erwartungen darauf reagieren. Wir haben hier bewusste Vorhersagen gemessen; Körperreaktionen oder Reflexe gehörten nicht zur Aufgabe.",
        teachingNote: "Die beiden Formen kündigten den Stern unterschiedlich oft an: CS+ in 12 von 16 Erwerbsdurchgängen (75\u00a0%), CS− in 4 von 16 (25\u00a0%); in den Durchgängen 33–48 blieb der Stern bei beiden aus. Die Schätzungen zeigen, wie sich Erwartungen durch diese Erfahrung entwickeln und ob sie reagieren, sobald der Stern ausbleibt. Gemessen wurden nur bewusste Vorhersagen; Körperreaktionen oder Reflexe gehörten nicht zur Aufgabe, und ein Rückgang der Erwartung ist kein unabhängiger Extinktionsnachweis. CS− beginnt oft niedrig, deshalb kann seine Abnahme klein oder sogar negativ sein. Ohne eine Gruppe, die den Stern unabhängig von den Formen sieht, können die beiden Kurven allein nicht klären, ob der Zusammenhang selbst den Unterschied erzeugt hat (Rescorla, 1967).",
        discussionQuestions: [
            // the specification's question (Lehrfrage), verbatim
            "Warum sollte das angekündigte Ereignis unabhängig von deiner Antwort auftreten?",
            "Was könnte eine zusätzliche Gruppe ohne Vorhersagezusammenhang klären?",
            "Warum könnte sich die Erwartung beim CS− weniger ändern als beim CS+, sobald der Stern ausbleibt?"
        ]
    },
    // <<< b4:35
    // >>> b4:36
    operant_fixed_schedules: {
        studentAction: "Studierende probieren zwei „Maschinen“ aus, die ein Kreis und ein Quadrat kennzeichnen, und sammeln Spielpunkte mit der Leertaste oder einer Schaltfläche auf dem Bildschirm (vor dem Start selbst gewählt). Nach 20\u00a0s Übung an einer eigenen Rautenmaschine, bei der jeder Druck einen Punkt gibt, folgen vier Runden mit genau 75 aktiven Sekunden, jede nach einem 3-s-Countdown, mit einer frei beendeten Pause nach jeder der ersten drei. Eine Maschine gibt für jeden achten Druck einen Punkt, die andere für den ersten Druck, sobald seit dem Rundenbeginn oder dem letzten Punkt mindestens 6\u00a0s vergangen sind. Während einer Runde zeigt der Bildschirm die Maschine, „Runde n von 4“ und die Punkte dieser Runde; Regeln und Restzeit werden nicht angezeigt.",
        // student-visible on the instructions page, so it stays neutral
        principle: "Folgen eigener Handlungen.",
        projectorOutput: "Nach der Freigabe „Druckrate je Regel“: die Klassenmittel der persönlichen Druckraten bei fester Quote und festem Intervall (Drucke pro Minute über die beiden 75-s-Runden der Regel) mit ihren 95-%-t-Intervallen und einer blassen Linie je Person, über die Personen mit vier vollständigen Runden; der Kopfwert ist das Mittel der persönlichen Differenzen FR − FI mit seinem t-Intervall. Darunter die Drucke je 15-s-Abschnitt einer Runde je Regel (das Mittel der beiden Runden einer Person mit dieser Regel). Das Seitenfeld zählt die vier Zuteilungsformen (Regelfolge × Regel des Kreises); eine Person ist eine Einzelbeobachtung, zwei bis neun erhalten den Kleingruppenhinweis. Eine Schaltfläche auf dem Beamer zeigt die beiden Regeln und den Lehrhinweis. Im Dashboard außerdem die persönlichen Differenzen als Punkte, die erste und die zweite Erfahrung mit jeder Regel, Karten mit den Spielpunkten pro Minute, pro Druck und der Zeit vom Punkt bis zum nächsten Druck, die Zählzeile mit ihren Gründen und ein Methodenbereich.",
        lectureHallFit: "Plane 6–7 Minuten ein, dazu die Pausen, die Einführung und die Besprechung; Laptops und Handys im Hochformat. Studierende sehen die Aufgabe als „Punkte durch Handlungen“; die Regeln, die Raten und die Klassengrafiken bleiben bis zur Freigabe verborgen. Der Server weist jedem Gerät die Reihenfolge der Regeln zu (FR–FI–FI–FR oder FI–FR–FR–FI) und unabhängig davon die Regel des Kreises (feste Quote oder festes Intervall; das Quadrat hat die andere), jeweils in zufälligen Zweierblöcken, sodass die vier Zuteilungsformen ausbalanciert sind; ein Symbol behält immer seine Regel. FR 8 zählt die akzeptierten Drucke in jeder Runde ab 0 und gibt bei jedem achten einen Punkt; FI 6\u00a0s gibt einen Punkt für den ersten Druck zu oder nach 6.000\u00a0ms seit dem Rundenbeginn oder der tatsächlichen letzten Punktvergabe; frühere Drucke geben nichts und setzen die Uhr nicht zurück, ohne Druck gibt es keinen Punkt und nach langem Warten keine Nachzahlung. Jede Runde hat genau 75 aktive Sekunden (0 ≤ t < 75.000\u00a0ms nach dem eigenen Zeitstempel des Ereignisses) nach einem 3-s-Countdown außerhalb der aktiven Zeit; die Pausen zählen nicht mit. Nur ein frischer Druck zählt: eine gehaltene Leertaste, ihre automatischen Wiederholungen, ein zweiter Finger und der Klick nach einem Tippen werden verworfen und gezählt. Eine verdeckte Seite, ein anderes Fenster im Vordergrund, eine Pause des Geräts (1,5\u00a0s ohne Zeitgeber) oder eine Änderung von Fenstergröße, Zoom oder Ausrichtung beendet diese Runde als technisch unterbrochen, und der Durchlauf geht weiter; ein Durchlauf mit unterbrochener Runde, ein vorzeitig beendeter Durchlauf und ein späterer Durchlauf desselben Geräts werden getrennt gezählt und bleiben aus jeder Grafik heraus. Desktop-Fenster verlieren leicht den Fokus (eine Benachrichtigung, ein Klick auf einen anderen Bildschirm): Bitte die Studierenden, die Seite im Vordergrund zu lassen. Die Raten hängen von der Eingabe ab (Leertaste oder Tippen); deshalb erscheint die Aufgabe in keinem Ranking, und das Dashboard warnt, wenn beide Eingabearten gemischt sind. Stoddard, Sidman und Brady (1988) untersuchten feste Quoten- und Intervallpläne bei Menschen und beschrieben den Einfluss eigener Regeln und Instruktionen; diese kurze Spielpunkte-Fassung ist eine eigene Unterrichtsadaption ohne Normwerte. Punkte sind programmierte Konsequenzen, keine nachgewiesenen Verstärker, und klassische FI-Wellen sind in 150\u00a0s je Regel nicht garantiert.",
        // the specification's teaching note (Lehrhinweis): the students' explanation after the reveal
        resultHint: "Bei der festen Quote folgte ein Punkt auf jeden achten Druck. Beim festen Intervall gab es den Punkt für den ersten Druck, sobald mindestens sechs Sekunden vergangen waren. Viele Drucke während der Wartezeit beschleunigten diesen Zeitpunkt nicht. Vergleiche deine Handlungen und die tatsächlich erhaltenen Punkte. Eigene Regeln und der Wert der Spielpunkte können die Reaktionsmuster beeinflussen.",
        teachingNote: "Bei der festen Quote folgte ein Punkt auf jeden achten Druck; beim festen Intervall gab es den Punkt für den ersten Druck, sobald mindestens sechs Sekunden vergangen waren, und viele Drucke während der Wartezeit beschleunigten diesen Zeitpunkt nicht. Vergleiche die Handlungen mit den tatsächlich erhaltenen Punkten: Bei der festen Quote bringt jeder Druck den nächsten Punkt näher, beim festen Intervall bringen die meisten Drucke nichts. Die Spielpunkte sind programmierte Konsequenzen; ob sie das Verhalten verstärken, ist eine empirische Frage, und menschliche Regelbildung, der geringe Wert bloßer Punkte sowie Tastatur gegenüber Touch können die Muster bestimmen (Stoddard, Sidman & Brady, 1988). Eine ausbleibende FI-Welle oder ein kleiner Unterschied ist ein Ergebnis zum Besprechen, kein Fehlschlag.",
        discussionQuestions: [
            "Warum brachten mehr Drucke bei der einen Regel schneller Punkte und bei der anderen nicht?",
            "Welche Regeln hast du dir während der Runden selbst gebildet, und passten sie zu den tatsächlichen Regeln?",
            "Warum könnten sich die Druckraten zwischen der ersten und der zweiten Erfahrung mit einer Regel unterscheiden?",
            "Was müsste sich ändern, damit die Punkte als echte Verstärker wirken?"
        ]
    },
    // <<< b4:36
    // >>> b4:37
    approach_avoidance_zoom: {
        studentAction: "Studierende sehen nacheinander positive und negative Wörter in einem unsichtbaren quadratischen Rahmen auf einer weißen Fläche (260 × 260\u00a0px auf dem Handy, bis 480 × 480\u00a0px, wo das Fenster Platz hat). Unter dem Rahmen liegen zwei Bewegungsfelder übereinander: Mit dem oberen oder den Tasten O oder E bewegen sie das Wort weg (es schrumpft in 400\u00a0ms gleichmäßig auf ein Viertel), mit dem unteren oder den Tasten M oder C holen sie es heran (es wächst gleichmäßig, bis es den Rahmen in der Breite füllt), so wie es die aktuelle Regel verlangt: in einem Abschnitt positive Wörter heranholen und negative wegbewegen, im anderen Abschnitt umgekehrt. Das Wort bleibt bis zur Antwort stehen, auf jede Antwort folgt also ihre Bewegung. Die Felder behalten ihre Bedeutung; nur die Regel wechselt. Jeder Abschnitt mit 64 Wörtern beginnt mit 8 Übungswörtern mit Rückmeldung; zwischen den Abschnitten kommen eine freiwillige Pause und die neue Regel, die vor ihrer Übung bestätigt wird.",
        principle: "Wörter nach einer Regel auf dem Bildschirm bewegen.",
        projectorOutput: "Der Hauptwert ist das Klassenmittel der persönlichen Zuordnungsunterschiede (unpassende minus passende Regel, I − C, in ms; C = positive heranholen und negative wegbewegen, I = positive wegbewegen und negative heranholen) mit seinem t-Intervall, aus den Studierenden mit gültigem Kontrast (alle 128 Haupttrials, beide Übungen bestanden, mindestens 16 auswertbare Antworten in jeder der vier Bedingungen), jede Person gleich gewichtet. Die Grafik zeigt die Mittel der persönlichen Mediane der vier Bedingungen (positive Wörter: heranholen, wegbewegen; negative Wörter: heranholen, wegbewegen) genau derselben Studierenden mit n unter jedem Punkt; weitere Grafiken zeigen C und I mit einer blassen Linie je Person (Dashboard und Projektor, nie veröffentlicht) und die richtigen ersten Antworten je Bedingung (auf dem Projektor unter der Hauptgrafik, damit Geschwindigkeit auf Kosten von Fehlern sichtbar bleibt); hinter einer Aufklappfläche zeigt die Kontrollansicht den Unterschied je Startreihenfolge mit ihrem n. Neben der Grafik die Summen der Klasse je Bedingung (auswertbare Zeiten, andere Bewegung, über 2000\u00a0ms, unter 200\u00a0ms, technisch). Bei einer bis vier gültigen Personen erscheint der Kleingruppenhinweis; ohne gültige Person der Leerhinweis, nie eine Nullwirkung. Im Dashboard: jeder gültige Unterschied als Punkt mit der Nulllinie, die Zählungen und Gründe und ein Methodenbereich (Übungsabbrüche je Regel, technische Ausfälle nach Ursache, gültige Personen je Startreihenfolge, der Kontrollwert der Startreihenfolgen, Eingabearten, Durchgänge je Materialsprache, gemessene Zeiten).",
        // der Lehrkrafttext der Spezifikation zuerst
        lectureHallFit: "Plane 4–6 Minuten ein; wiederholte Übungen oder Pausen verlängern den Ablauf. Bitte vor jedem Abschnitt die neue Regel lesen lassen. Die Bewegungsfelder behalten ihre Bedeutung, die Wortregel wechselt. Erkläre bei der Auswertung ausdrücklich, dass eine Taste mit Zoom die körperliche Zieh-/Schubbewegung nur als eigene Bildschirmvariante abbildet. Frühe Freigabe schließt die Erhebung; unvollständige Durchgänge tragen keinen Vier-Zellen-Kontrast bei, gib also erst frei, wenn „beendet“ gleich „begonnen“ ist. Tastatur und Touch möglichst innerhalb eines Durchgangs unverändert verwenden (eine Antwort mit einer anderen Eingabe als die vorige zählt nicht); Laptops mit Tastatur und Handys im Hochformat funktionieren, ein niedriges Querformatfenster nicht. Studierende sehen die Aufgabe als „Wörter bewegen“; sie ist eine Adaptation der Hebelaufgabe von Chen und Bargh (1999): Hier löst ein Tastendruck oder ein Tippen einen festen Zoom aus, eine Armbewegung wird nicht gemessen. Der Server gleicht die Startreihenfolge (Regel A oder B zuerst) aus. Die zwei Felder bedeuten für alle dasselbe: Das obere oder die Tasten O oder E bewegen ein Wort weg, das untere oder die Tasten M oder C holen es heran. Gewertet werden Zeiten von 200 bis 2000\u00a0ms; eine langsamere Antwort bekommt trotzdem ihre Bewegung und wird getrennt gezählt. Die Wörter sind eigene, unnormierte Listen von Classperiment: die deutsche Liste der Spezifikation (aaz-de-own-v1) und ein englischer Pool derselben Art (aaz-en-own-v1, für eine muttersprachliche Prüfung entworfen). Welche Liste alle Geräte erhalten, legt die Materialsprache der Sitzung fest; mit „Sprache des jeweiligen Geräts“ erhalten deutsche Seiten die deutsche Liste und alle anderen die englische, und beide werden gemeinsam ausgewertet, mit einer Methodenzeile je Sprache. Viele Wörter kommen auch in „Wörter einordnen“ (affektives Priming) vor und einige in „Wörter zuordnen“ (IAT), „Namen und Eindrücke“, „Wörter in Farbe“, „Zwei hervorgehobene Wörter“, „Wörter schnell zuordnen“, „Eine Wortliste merken“ und „Zwei Wörter und ein Punkt“: Wer mehrere dieser Aufgaben im selben Kurs einsetzt, zeigt bekannte Wörter. Einzelne Übungswörter der deutschen Liste kommen auch in „Wörter merken“ und „Wort oder Nichtwort?“ (Sonne) sowie in „Wörter wiedererkennen“ (Musik) vor. Der Zoom läuft auch bei der Einstellung für reduzierte Bewegung, weil er die Antwort selbst ist. Nach Chen und Bargh (1999, Personality and Social Psychology Bulletin, https://doi.org/10.1177/0146167299025002007) und Rinck und Becker (2007); Kahveci et al. (2024, Behavior Research Methods, https://doi.org/10.3758/s13428-023-02109-1) zu den Folgen von Auswertungsentscheidungen in AAT-Daten, ein Grund für die festen Regeln hier, keine Validierung dieser Tasten- oder Touch-Zoom-Adaptation.",
        // der Lehrhinweis der Spezifikation, wörtlich (auch der Ergebnishinweis der Studierenden)
        resultHint: "Annäherungs- und Vermeidungsaufgaben untersuchen, wie Bewertung und Handlung zusammenwirken. In dieser Bildschirmvariante lösten Tasten oder Berührungen einen Zoom aus. Ein positiver Unterschied bedeutet, dass positive Wörter heranzuholen und negative wegzubewegen gemeinsam schneller ging als die umgekehrte Regel. Das Ergebnis kann von Wortbedeutung, Zuordnung, Übung, Reihenfolge und Gerät abhängen. Unsere Zoomantwort entspricht keiner direkt gemessenen Armbewegung und sagt kein persönliches Alltagsverhalten voraus.",
        teachingNote: "Annäherungs- und Vermeidungsaufgaben untersuchen, wie Bewertung und Handlung zusammenwirken. In dieser Bildschirmvariante lösten Tasten oder Berührungen einen Zoom aus. Ein positiver Unterschied bedeutet, dass positive Wörter heranzuholen und negative wegzubewegen gemeinsam schneller ging als die umgekehrte Regel. Das Ergebnis kann von Wortbedeutung, Zuordnung, Übung, Reihenfolge und Gerät abhängen. Unsere Zoomantwort entspricht keiner direkt gemessenen Armbewegung und sagt kein persönliches Alltagsverhalten voraus.",
        // die Lernfrage der Spezifikation zuerst, dann drei Entwürfe
        discussionQuestions: [
            "Unterscheidet sich die Bearbeitung, wenn positive Wörter herangeholt und negative weggeschoben werden, gegenüber der umgekehrten Zuordnung?",
            "Warum bildet ein Tastendruck mit Zoom eine körperliche Zieh- oder Schubbewegung nur als eigene Bildschirmvariante ab, und was könnte das am Ergebnis ändern?",
            "Wie könnten die Reihenfolge der beiden Regeln, die Übung und das Eingabegerät den Unterschied beeinflussen?",
            "Warum sagt die Aufgabe nichts über eine unbewusste Bewertung oder eine persönliche Annäherungs- oder Vermeidungstendenz aus, obwohl die Bedeutung der Wörter die Antwort bestimmte?"
        ]
    },
    // <<< b4:37
    // >>> b4:38
    emotional_word_memory: {
        studentAction: "Die Aufgabenkarte für dich: „Lerne verschiedene Wörter und untersuche, welche Wortgruppen du später erinnerst.“ Studierende sehen nur die neutrale Instruktion „Gleich siehst du einzelne Wörter. Versuche, sie dir zu merken. Nach einer kurzen Zwischenaufgabe gibst du alle Wörter ein, an die du dich noch erinnerst. Die Reihenfolge ist frei.“ und den Inhaltshinweis. Zuerst eine Übung mit zwei Wörtern und 10 Sekunden zum Eintippen. Dann 36 Wörter nacheinander (je 1,2\u00a0s mit 0,3\u00a0s Pause, nach 1\u00a0s Fixation): 12 negative Wörter (Bedrohung), 12 neutrale Werkzeugwörter und 12 unverbundene neutrale Wörter, je eines in jedem Dreierblock; dann zehn Ziffern, je 3\u00a0s, als gerade oder ungerade zu beurteilen (F / J oder zwei Schaltflächen); dann 90\u00a0s, um die erinnerten Wörter einzeln einzugeben (Komma, Semikolon oder Zeilenwechsel trennen Wörter; Einträge lassen sich entfernen; „Abruf abschließen“ beendet nach einer Rückfrage vorzeitig).",
        principle: "Einzelne Wörter merken und danach eintippen.",
        projectorOutput: "Der Hauptwert ist das Klassenmittel der persönlichen Unterschiede negative minus Werkzeugwörter, in Prozentpunkten mit 95-%-t-Intervall (gleiches Gewicht je Person, nur vollständige Durchgänge). Drei Balken auf einer festen Achse von 0–100\u00a0% zeigen den Anteil erinnerter Wörter je Gruppe („Erinnerte Wörter (%)“) über dieselben Personen (n unter jedem Balken), mit einer blassen Linie je Person. Neben dem Hauptwert die beiden beschreibenden Vergleiche (negativ minus gemischt, Werkzeug minus gemischt) mit demselben n und ihren Intervallen, jeweils als „Beschreibender Vergleich“ bezeichnet; auf dem Projektor stehen sie gestapelt neben dem Hauptkontrast. Unter der Grafik zählt eine Zeile die unbekannten Einträge, die Wiederholungen und die vorzeitig abgeschlossenen Abrufe. Nach der Freigabe erscheint der Auflösungssatz, und die Schaltfläche „Wortgruppen zeigen“ im Projektormodus zeigt die drei Gruppen mit ihren zwölf Wörtern (je Materialsprache der Sitzung). Im Dashboard nach der Freigabe jedes Wort mit dem Anteil der Klasse, der es erinnerte, die Zählzeile mit jedem Grund, aus dem ein Durchgang nicht im Ergebnis ist, und ein Methodenbereich (Durchgänge je Materialsprache mit Hinweis bei einer gemischten Sitzung, vorzeitige Abschlüsse, unbekannte Einträge, Wiederholungen, die Gerade-ungerade-Aufgabe, Unterbrechungen, die gemessene Zeitsteuerung).",
        lectureHallFit: "Plane 3–5 Minuten plus Besprechung ein; gib erst frei, wenn „abgeschlossen“ gleich „begonnen“ ist, denn die Freigabe schließt die Datenerhebung. Studierende sehen die Aufgabe als „Eine Wortliste merken“; die Gruppenüberschriften erscheinen erst in der Auflösung nach der Freigabe, und der Satz der Aufgabenkarte über Wortgruppen bleibt in dieser Bibliothek. Eine sofortige Kurzfassung nach Talmi und Moscovitch (2004), die emotionale, kategorisierte neutrale und unverbundene neutrale Wörter nach 40–55 Minuten verglichen; hier folgt der Abruf auf eine Ziffernaufgabe von 30\u00a0s, die Aufgabe sagt also nichts über Konsolidierung. Mit Deutsch als Materialsprache der Sitzung erhalten alle Geräte den eigenen Pool der Spezifikation (ewm-de-own-v1: 12 + 12 + 12 Wörter und die Übungswörter Schachtel und Wiese), mit Englisch einen englischen Pool derselben Art (ewm-en-own-v1, für eine Prüfung durch Muttersprachler entworfen); beide sind weder nach Häufigkeit noch nach Erregung oder Zusammenhang normiert, ein Unterschied lässt sich also nicht allein der Emotionalität zuschreiben, und die Werkzeugwörter sind leicht zu erraten, sobald ihr Thema auffällt. Der Server vergibt einen gemeinsamen zyklischen Versatz der drei Pools (0–11) in ausgeglichenen Zwölferblöcken; innerhalb jedes Dreierblocks wird die Reihenfolge der Gruppen je Durchgang gezogen (im Tab gespeichert), sodass die drei Gruppen über die ganze Liste verteilt sind. Gewertet wird exakt nach der Normalisierung (Groß-/Kleinschreibung, Leerzeichen außen und Satzzeichen ignoriert, ä/ae, ö/oe, ü/ue und ß/ss gleichgesetzt; keine Tippfehler- oder Bedeutungszuordnung), ein falsch geschriebenes langes Wort zählt also nicht. Eine verdeckte Seite während der Liste oder der Ziffern nimmt den Durchgang aus den Klassengrafiken (die Person ruft trotzdem ab und sieht ihr eigenes Ergebnis); während des Abrufs wird sie nur vermerkt; niemand wird wegen des Ergebnisses ausgeschlossen. Der Inhaltshinweis nennt Gefahr, und „Gefahr“ / „Danger“ ist eines der negativen Wörter. Wortüberschneidungen: Einige Wörter kommen auch in anderen Gedächtnisaufgaben vor (Wörter merken: Zange, Mantel, Kerze; Wörter lernen und einschätzen: Hammer, Wolke, Fahrrad, Wiese; Wörter wiedererkennen: Fenster, Geige; Ein Raum und seine Gegenstände: Geige, Kalender) und in Wortaufgaben wie Wörter einordnen, Wort oder Nichtwort?, Wörter in Farbe, Zwei hervorgehobene Wörter, Zwei Wörter und ein Punkt und Wörter bewegen; die Spezifikation verlangt, dass die Listen nicht schon in einer anderen Gedächtnisaufgabe derselben Unterrichtsrunde gelernt wurden, setze die Aufgabe also zuerst oder an einem anderen Tag ein.",
        // the students' result hint: the specification's teaching note (the resolution sentence stands in the result view)
        resultHint: "Emotionalität und inhaltliche Zusammengehörigkeit können gemeinsam wirken. Prüfe deshalb auch den Vergleich der beiden neutralen Wortgruppen. Diese kurze Fassung untersucht unmittelbares Erinnern.",
        // the specification's teaching note (Lehrhinweis)
        teachingNote: "Emotionalität und inhaltliche Zusammengehörigkeit können gemeinsam wirken. Prüfe deshalb auch den Vergleich der beiden neutralen Wortgruppen. Diese kurze Fassung untersucht unmittelbares Erinnern.",
        // the specification's teaching note gives the first; two drafted (CHANGELOG)
        discussionQuestions: [
            "Warum vergleichen wir die negativen Wörter nicht nur mit den gemischten, sondern auch mit den Werkzeugwörtern, und was zeigt der Vergleich der beiden neutralen Wortgruppen?",
            "Welche Eigenschaften unserer eigenen Wortliste außer der Emotionalität, etwa Häufigkeit, Länge oder wie leicht sich die Wörter erraten lassen, könnten einen Unterschied zwischen den Gruppen erklären?",
            "Was könnte sich ändern, wenn die Wörter nicht nach 30 Sekunden, sondern wie in der Originalstudie nach 40 bis 55 Minuten abgerufen würden?"
        ]
    },
    // <<< b4:38
    // >>> b4:39
    emotional_dot_probe: {
        studentAction: "Studierende schauen auf ein kleines Kreuz in der Mitte einer hellen Fläche; links und rechts erscheinen 500 ms lang zwei gleich lange Wörter (ein negativ-emotionales und ein neutrales, aus dem deutschen oder dem englischen Pool, je nach Materialsprache der Sitzung); auf dem Bildwechsel, der sie ausblendet, erscheint ein 8-px-Punkt an der Stelle eines der Wörter, und sie drücken F oder tippen auf die linke Fläche bei einem Punkt links, J oder die rechte Fläche bei einem Punkt rechts, so schnell und richtig wie möglich (höchstens 1,5 s; der erste Druck zählt). 8 Übungsdurchgänge mit neutralen Wortpaaren und Rückmeldung, dann 96 Durchgänge in zwei Blöcken zu 48 mit einer kurzen, selbst beendeten Pause, ohne Rückmeldung. Die Aufgabe kann auf dem Startbildschirm übersprungen und in der Pause oder auf einem Pausenbildschirm beendet werden.",
        principle: "Schnell angeben, auf welcher Seite nach zwei Wörtern ein Punkt erscheint.",
        projectorOutput: "Zwei Punkte in ms: das Klassenmittel der persönlichen Antwortzeiten, wenn der Punkt das emotionale Wort ersetzte (kongruent) und wenn er das neutrale Wort ersetzte (inkongruent), der Wert jeder Person das Mittel der beiden Seitenmediane, aus genau den Personen mit mindestens 16 gültigen richtigen Antworten je Kombination, mit 95-%-t-Intervallen und einer blassen Linie pro Person (Dashboard und Projektor, nie veröffentlicht). Der Hauptwert ist das Klassenmittel der persönlichen Unterschiede D (inkongruent minus kongruent) mit seinem t-Intervall; die gepaarte Statistik zeigt denselben Kontrast. Eine Person wird als einzelner Wert einer einzelnen Runde markiert, unter 10 steht der Kleingruppenhinweis, ohne auswertbare Person der Leerhinweis der Spezifikation. Neben der Abbildung (im Dashboard darunter) die Klassensummen je Ergebnis (richtig, falsche Seite, keine Antwort, zu früh, technisch) für kongruente und inkongruente Durchgänge. Nach der Freigabe zeigt der Projektor außerdem D Block 1 gegen D Block 2 für die Personen mit beiden Blockwerten (gleiche Achsen und beide Nulllinien; ab 10 Personen als Punktwolke, darunter als vorläufige Tabelle der Paare; die Zahl gleicher und gewechselter Vorzeichen; keine Korrelation, keine Reliabilitätszahl). Im Dashboard: Karten mit den Genauigkeiten, den Fehler- und Auslassungsanteilen, zu frühen und technisch gestörten Durchgängen und den Blockwerten; die Methodenansicht mit den Grundreaktionszeiten beider Blöcke gegeneinander; ein Methodenbereich mit den Zählungen, Bildraten, gemessenen Wortdauern und den Teilnahmen je Materialsprache.",
        lectureHallFit: "Plane 4–5 Minuten plus Besprechung ein (bis etwa 6, wenn viele Antwortfenster ablaufen); Laptops und Handys im Hochformat (ein 336 px breites Fenster genügt). Studierende sehen die Aufgabe als „Zwei Wörter und ein Punkt“; ein Inhaltsvermerk vor dem Start sagt, dass einige Wörter Angst, Konflikte und Schmerz betreffen und die Aufgabe übersprungen werden kann; beenden lässt sie sich auch in der Pause und auf jedem Pausenbildschirm. Die Aufgabe ist als Methodendemonstration gedacht, nicht als Effektnachweis: eine Lehradaption der Dot-Probe-Aufgabenfamilie von MacLeod, Mathews und Tata (1986) mit Wortpaaren und einer räumlichen Punktantwort in jedem Durchgang; Xu et al. (2025) fanden über 36 Varianten und 9.600 Personen keine hinreichende Zuverlässigkeit der üblichen Differenzmaße (andere Reizklassen, daher kein fester Kennwert für diesen Pool); Kappenman et al. (2014) als weitere Messkritik. Kein Wert wird als Angst, Bedrohungsempfindlichkeit, unbewusste Präferenz oder Aufmerksamkeitsstil bezeichnet, und es werden keine klinischen Fragen gestellt. Material: der deutsche Pool dot-probe-de-1 (die 12 Paare der Spezifikation) oder der englische Pool dot-probe-en-1, gewählt nach der Materialsprache der Sitzung (mit „Sprache des jeweiligen Geräts“ nach der Sprache der Seite beim Start); beide sind eigene, unnormierte Wortlisten mit gleich vielen Buchstaben in jedem Paar; in einer Sitzung mit beiden Sprachen gehen sie in ein gemeinsames Klassenergebnis ein, mit einer Methodenzeile je Sprache und einem Hinweis. „Zwei hervorgehobene Wörter“ und „Zwei Wörter und ein Punkt“ verwenden dieselben 24 emotionalen und neutralen Wörter (in beiden Sprachen); wer beide Aufgaben im selben Kurs einsetzt, zeigt in der zweiten bereits bekannte Wörter. Einige deutsche Wörter kommen auch in anderen Wortaufgaben vor: negative Wörter wie ANGST, UNFALL und VERLUST in „Wörter in Farbe“, „Wörter bewegen“, „Eine Wortliste merken“ und „Wörter einordnen“, einzelne auch in „Wörter zuordnen“ und „Namen und Eindrücke“; einzelne neutrale Wörter (zum Beispiel ORDNER, BECHER, GABEL) stehen auch in weiteren Wort- und Gedächtnisaufgaben. Fixation 400 ms, Wortpaar 500 ms, der Punkt bis zur Antwort (höchstens 1,5 s), jede Phase auf ganze Bilder des vorher gemessenen Medians gerundet; eine verdeckte Seite oder ein geändertes Fenster, ein geänderter Zoom oder eine gedrehte Ausrichtung vom Kreuz bis zur Antwort oder ein unregelmäßiges Bild macht den Durchgang technisch gestört, und er wird nie ersetzt. Die Bilddaten beschreiben die Planung des Browsers, nicht das Licht auf dem Bildschirm. Die Freigabe schließt die Datenerhebung: Gib erst frei, wenn „abgeschlossen“ gleich „begonnen“ ist.",
        // the specification's Lehrhinweis, verbatim
        resultHint: "Die Dot-Probe-Aufgabe versucht, räumliche Aufmerksamkeit über Antwortzeiten nach einem Wortpaar zu erschließen. Der Unterschied zweier Antwortzeiten ist oft klein und kann stark schwanken. Umfangreiche Forschung stellt die Zuverlässigkeit solcher Biaswerte infrage. Wir verwenden die Aufgabe hier, um dieses Messproblem zu diskutieren; der Wert beschreibt keine persönliche Ängstlichkeit.",
        teachingNote: "Die Dot-Probe-Aufgabe versucht, räumliche Aufmerksamkeit über Antwortzeiten nach einem Wortpaar zu erschließen. Der Unterschied zweier Antwortzeiten ist oft klein und kann stark schwanken. Umfangreiche Forschung stellt die Zuverlässigkeit solcher Biaswerte infrage. Wir verwenden die Aufgabe hier, um dieses Messproblem zu diskutieren; der Wert beschreibt keine persönliche Ängstlichkeit. „Zwei hervorgehobene Wörter“ und „Zwei Wörter und ein Punkt“ verwenden dieselben 24 emotionalen und neutralen Wörter (in beiden Sprachen); wer beide Aufgaben im selben Kurs einsetzt, zeigt in der zweiten bereits bekannte Wörter. Einige deutsche Wörter kommen auch in anderen Wortaufgaben vor: negative Wörter wie ANGST, UNFALL und VERLUST in „Wörter in Farbe“, „Wörter bewegen“, „Eine Wortliste merken“ und „Wörter einordnen“, einzelne auch in „Wörter zuordnen“ und „Namen und Eindrücke“; einzelne neutrale Wörter (zum Beispiel ORDNER, BECHER, GABEL) stehen auch in weiteren Wort- und Gedächtnisaufgaben.",
        discussionQuestions: [
            // the specification's Lehrfrage, verbatim
            "Wie ähnlich sind die beiden Blockwerte? Was geschieht mit einem kleinen Unterschied, wenn beide zugrunde liegenden Reaktionszeiten etwas schwanken?",
            "Warum stimmen die Grundreaktionszeiten der beiden Blöcke viel besser überein als die beiden Unterschiedswerte?",
            "Warum erlaubt ein einzelner D-Wert keine Aussage über Ängstlichkeit oder einen Aufmerksamkeitsstil, auch wenn das Klassenmittel von 0 abweicht?"
        ]
    },
    // <<< b4:39
    // >>> b4:40
    emotional_face_search: {
        studentAction: "Studierende sehen zuerst ein Gesichtssymbol, das sie suchen sollen, dann ein helles Feld von 320 × 320 px mit 4 oder 8 schematischen Gesichtern auf einem unsichtbaren Kreis, und entscheiden so schnell und richtig wie möglich, ob das gesuchte Gesicht darunter ist („Vorhanden“ / „Nicht vorhanden“ mit F und J oder zwei Antwortflächen; welche Taste „Vorhanden“ bedeutet, wird in der Klasse ausgeglichen). 8 Übungsdurchgänge mit Lösung, danach 64 Durchgänge in 4 Blöcken zu 16 (jeder Block mit einem gesuchten Gesicht) und am Ende zwei freiwillige Eindrucksurteile über die beiden gesuchten Gesichter (1 „sehr unfreundlich“ bis 5 „sehr freundlich“).",
        principle: "Ein vorgegebenes Gesicht unter anderen Gesichtern finden.",
        projectorOutput: "Über der Grafik die beiden Suchunterschiede freundlich − ärgerlich bei 4 und bei 8 Gesichtern in ms, gleichwertig nebeneinander, jeweils das Klassenmittel der persönlichen Unterschiede mit seinem 95-%-t-Intervall (positiv: Das ärgerlich wirkende Symbol wurde in dieser Runde schneller gefunden). Die Grafik zeigt nur Durchgänge mit vorhandenem Ziel: die Klassenmittel der persönlichen Median-Antwortzeiten bei 4 und 8 Gesichtern, eine Linie für das freundlich und eine für das ärgerlich wirkende Ziel (Kreise und Quadrate, Legende mit n), und eine blasse Linie je Person (nur Dashboard und Projektor, nie veröffentlicht). Daneben die Klassensummen übersehener Ziele, Fehlalarme und Fristabläufe je gesuchtem Gesicht und Setgröße, über alle gezählten Teilnahmen. Die beiden Unterschiede und die Grafik stammen von denselben Studierenden (mindestens 5 richtige, gültige Antworten mit vorhandenem Ziel in jeder der vier Zellen). Eine auswertbare Person wird als Einzelbeobachtung gekennzeichnet, unter 10 steht der Kleingruppenhinweis, und zwei Hinweise sagen, was das Vorzeichen bedeutet und dass zwei Setgrößen weder parallele noch serielle Verarbeitung beweisen. Im Dashboard: die Genauigkeit aller acht Zellen (vorhanden durchgezogen, fehlend gestrichelt) mit eigenem n, die Verteilung der Eindrucksurteile je Symbol mit eigener Antwortzahl, die Mediane ohne Ziel in einem aufklappbaren Bereich mit eigenem n und ein Methodenbereich. Nach der Freigabe zeigt das Panel „Die drei Gesichter“ die drei Symbole vergrößert mit ihren Arbeitsbezeichnungen.",
        lectureHallFit: "Plane 3–5 Minuten plus die Besprechung ein (bei langsamen Antworten bis etwa 6); Laptops und Handys im Hochformat (ein 336 px breites Fenster reicht; ein niedriges Querformatfenster erhält die Antwortflächen neben dem Feld). Bitte die Studierenden, das Gerät abzulegen. Studierende sehen die Aufgabe als „Ist das Gesicht dabei?“ und lesen vor ihrem Ergebnis kein Emotionswort: Die Blockeinleitungen zeigen das Gesicht mit „Suche in diesem Block dieses Gesicht.“ Die App zeichnet ihre drei Symbole selbst (keine Fotos, keine Emojis, keine Bilddatenbank), nach dem Rezept der Anforderung in CSS-Bildpunkten um die Symbolmitte: ein Kreis mit Radius 20 und 2 px Strichbreite, schwarz auf #EEEEEE in beiden Farbschemata; gefüllte Augen mit Radius 1,8 bei (−7, −4) und (7, −4); die Nase von (0, 0) bis (0, 4); „freundlich wirkend“: der Mund als quadratische Kurve von (−9, 6) über (0, 16) nach (9, 6), Brauen von (−11, −8) nach (−3, −12) und von (3, −12) nach (11, −8); „ärgerlich wirkend“: der gespiegelte Mund von (−9, 12) über (0, 2) nach (9, 12) mit derselben Länge, Brauen von (−11, −12) nach (−3, −8) und von (3, −8) nach (11, −12); neutral: ein gerader Mund von (−9, 9) nach (9, 9) und waagerechte Brauen bei y = −10 mit der Länge √80; alle offenen Striche mit gleicher Breite und rechtwinkligen Enden (Material efs-faces-1). Auf dem festen Feld von 320 × 320 stehen die Gesichter auf einem unsichtbaren Kreis mit Radius 95 (8 Plätze, auf ganze Bildpunkte gerundet); Setgröße 8 nutzt alle Plätze, Setgröße 4 die geraden oder die ungeraden, gleich häufig; je gesuchtem Gesicht und Setgröße steht das Ziel einmal an jedem Platz; Distraktoren sind immer neutral. Die Blockfolge freundlich–ärgerlich–ärgerlich–freundlich oder umgekehrt und die Taste von „Vorhanden“ (F/links oder J/rechts) gleicht der Server aus; Positionen und Reihenfolge stammen aus einem Generator mit Startwert (efs-gen-1). Ein Durchgang: 500\u00a0ms Fixation, das vollständige Feld bis zur Antwort oder höchstens 3.000\u00a0ms (die Antwortzeit läuft ab dem Bildwechsel, der das vollständige Feld zeigt), 300\u00a0ms leer. Ein verdeckter Tab, ein geändertes Fenster, ein geänderter Zoom oder eine gedrehte Ausrichtung während des Durchgangs oder ein nicht vollständig gezeichnetes Feld (die DOM-Prüfung vor dem Beginn und sein erster Bildwechsel) machen den Durchgang technisch ungültig; er wird nicht wiederholt. Antworten unter 150\u00a0ms werden getrennt als vorzeitig gezählt. Ein Fokusverlust des Fensters wird nur erfasst. Nach Öhman, Lundqvist & Esteves (2001, Journal of Personality and Social Psychology 80, 381–396, https://pubmed.ncbi.nlm.nih.gov/11300573/) für die schematische Gesichtersuche, Hansen & Hansen (1988, Journal of Personality and Social Psychology 54, 917–924, https://pubmed.ncbi.nlm.nih.gov/3397866/) für das ursprüngliche Paradigma und Calvo & Nummenmaa (2008, Journal of Experimental Psychology: General 137, 471–494) zu auffälligen physischen Merkmalen. Die Symbole sind eigene, unnormierte Lehrmaterialien von Classperiment: Mundkrümmung und Brauenrichtung unterscheiden sich, ein Suchvorteil ist daher kein isoliertes Maß emotionaler Aufmerksamkeit, und seine Richtung hängt von dieser Zeichnung ab; die Fotofassung braucht eine eigene Rechteklärung und gehört nicht zu dieser Aufgabe. Die Bilddaten des Browsers beschreiben seine Planung, nicht das Licht auf dem Bildschirm.",
        // the specification's teaching note (Lehrhinweis), also the students' result hint
        resultHint: "Auffällige Gesichtsformen können schneller gefunden werden als andere. Bei unseren Zeichnungen unterscheiden sich Mundkrümmung und Brauenrichtung. Deshalb lässt sich ein Suchvorteil nicht eindeutig allein auf Emotion zurückführen. Auch bei echten Fotos können Merkmale wie Zähne und Helligkeit die Suche beeinflussen. Die Richtung des Unterschieds ist eine Beobachtung dieser Materialfassung.",
        teachingNote: "Auffällige Gesichtsformen können schneller gefunden werden als andere. Bei unseren Zeichnungen unterscheiden sich Mundkrümmung und Brauenrichtung. Deshalb lässt sich ein Suchvorteil nicht eindeutig allein auf Emotion zurückführen. Auch bei echten Fotos können Merkmale wie Zähne und Helligkeit die Suche beeinflussen. Die Richtung des Unterschieds ist eine Beobachtung dieser Materialfassung.",
        discussionQuestions: [
            "Was wäre nötig, um eine Erklärung durch Linienformen von einer Erklärung durch emotionalen Ausdruck zu trennen?",
            "Wie wirkt das Symbol nach eurer eigenen Einschätzung?",
            "Warum betrachten wir die Durchgänge mit und ohne Ziel getrennt, und was zeigt der Anstieg von 4 auf 8 Gesichter – und was nicht?"
        ]
    },
    // <<< b4:40
    // >>> b4:41
    four_deck_learning: {
        studentAction: "Studierende wählen 100-mal zwischen vier gleich großen neutralen Stapeln 1 bis 4 (F, G, H, J oder Antippen) und beginnen mit 2.000 hypothetischen Punkten. Jeder Zug bringt Punkte und kann zusätzlich Punkte kosten; nach jeder Wahl sehen sie zuerst den Gewinn, dann Gewinn, zusätzlichen Verlust (auch 0), Veränderung und neuen Punktestand gleichzeitig. Vorher kommen zwei Übungszüge aus einem eigenen Übungsstapel. Hinter den Stapeln stehen vier Punktpläne: Zwei bringen je Zug mehr, verlieren aber langfristig, zwei bringen je Zug weniger und gewinnen langfristig.",
        principle: "Lernen aus Gewinnen und Verlusten.",
        projectorOutput: "Nach der Freigabe der Anteil der Wahlen aus den Stapeltypen C und D je Block zu 20 Entscheidungen: fünf Punkte auf einer 0–100-%-Achse, jeweils der Mittelwert der persönlichen Anteile derselben Personen mit seinem 95-%-t-Intervall, eine 50-%-Linie und eine blasse verbundene Linie je Person, über die vollständigen ersten Durchläufe; der Kopfwert ist der mittlere Lernwert Block 5 − Block 1 in Prozentpunkten mit seinem t-Intervall. Darunter der Anteil der 100 Wahlen je Stapeltyp A–D mit einer 25-%-Linie für gleichmäßiges Wählen und die Klassensummen je Block und Typ. Eine neutrale Zählung der Personen, deren Block 5 über, auf oder unter ihrem Block 1 liegt; eine Person ist eine Einzelbeobachtung, zwei bis neun erhalten den Kleingruppenhinweis. Eine Schaltfläche auf dem Beamer zeigt die vier Punktpläne. Im Dashboard Karten für den Nettowahlwert, den Endpunktestand, die zusätzlichen Verluste und die Wechsel, die Zählzeile mit ihren Gründen und ein Methodenbereich.",
        lectureHallFit: "Plane 8–12 Minuten ein, dazu die Einführung und die Besprechung; wer lange überlegt oder Pausen macht, braucht länger. Laptops und Handys im Hochformat. Gib erst frei, wenn „abgeschlossen“ gleich „gestartet“ ist: Die Freigabe schließt die Datenerhebung. Studierende sehen die Aufgabe als „Vier Stapel“; die Stapeltypen, ihre erwarteten Erträge und Verlustraten bleiben bis zur Freigabe verborgen. Erläutere die Punktpläne deshalb erst nach der Runde und zeige das Dashboard vor der Freigabe nicht auf dem Beamer (es nennt die Stapeltypen). Der Server weist jedem Gerät eine der 24 Reihenfolgen der Typen A–D auf den vier Positionen zu, in zufälligen Blöcken zu 24; die Verlustpositionen jedes Typs werden einmal je Teilnahme in ausgeglichenen Zyklen zu zehn eigenen Zügen gezogen, und der Ziehzähler eines Stapels steigt nur, wenn dieser Stapel gewählt wird. Ein Neuladen im selben Tab setzt den Durchlauf fort; ein neuer Start auf demselben Gerät in derselben Sitzung zählt als Wiederholung (getrennt gezählt, in keiner Grafik). Mit „Aufgabe beenden“ beendete Durchläufe werden mit ihren erfassten Entscheidungen gezählt und stehen in keiner Grafik. Eine eigene punktbasierte Lehradaption nach der Iowa Gambling Task (Bechara et al., 1994) mit einer vereinfachten Zehnerstruktur; die kommerzielle IGT2 (Manual, Normen, klinische Auswertung) wird nicht bereitgestellt, und die Aufgabe trifft keine diagnostischen Aussagen.",
        resultHint: "Häufige kleine und seltene große Verluste können unterschiedliche Präferenzen hervorrufen. Betrachte deshalb alle vier Stapel und den Lernverlauf. Einzelne Gewinne und die Endsumme können zufällig günstig oder ungünstig ausfallen.",
        teachingNote: "Häufige kleine und seltene große Verluste können unterschiedliche Präferenzen hervorrufen. Betrachte deshalb alle vier Stapel und den Lernverlauf; einzelne Gewinne und die Endsumme können zufällig günstig oder ungünstig ausfallen. Die Stapel A und B bringen je Zug mehr, verlieren aber 250 Punkte je zehn Züge; C und D bringen weniger und gewinnen 250. Der seltene große Verlust von B hält diesen Stapel oft lange attraktiv, und die häufigen kleinen Verluste von C können von einem günstigen Stapel abschrecken. Ein Anstieg des C+D-Anteils ist eine plausible Unterrichtshypothese, kein Versprechen: Mit 20 Wahlen je Block schwanken einzelne Kurven stark, und eine flache oder fallende Klassenkurve ist ebenfalls ein Ergebnis. Die Aufgabe ist eine eigene punktbasierte Lehradaption nach der Iowa Gambling Task (Bechara et al., 1994; Ergebnisstruktur nach Worthy, Pang und Byrne, 2013) mit vereinfachten Zehnerplänen; sie misst keine Entscheidungsfähigkeit und stützt keine klinische oder diagnostische Aussage.",
        discussionQuestions: [
            "Steigt der Anteil der Wahlen aus C und D in unserer Klasse von Block 1 zu Block 5 – und was könnte es erklären, wenn nicht?",
            "Warum kann ein Stapel mit seltenem großem Verlust attraktiv bleiben, obwohl er langfristig Punkte kostet?",
            "Wie könnten sich häufige kleine Verluste anders anfühlen als ein seltener mittlerer Verlust, obwohl C und D langfristig gleich viel bringen?",
            "Warum ist der Endpunktestand allein kein gutes Maß für das Lernen?"
        ]
    },
    // <<< b4:41
    // >>> b4:42
    discrimination_generalization: {
        studentAction: "Studierende probieren den Ablauf zuerst zweimal mit einem Quadratumriss aus (einmal folgt ein Stern, einmal nicht). In der Lernphase sehen sie 32-mal einen von zwei schwarzen Kreisumrissen auf einem hellen Feld (40 oder 130 CSS-px; vier Abschnitte zu 8) und schätzen innerhalb von genau 3\u00a0s mit elf Schaltflächen von 0 bis 100\u00a0%, wie wahrscheinlich ein Stern erscheint; danach folgt 700\u00a0ms lang das Ereignis bei weiter sichtbarem Kreis: nach der einen Größe immer der Stern mit „Stern erschienen“, nach der anderen immer „Kein Stern“, wie vorbereitet und unabhängig von der Antwort. Nach einem kurzen Text zeigen 28 Fragen alle sieben Größen (40 bis 130 px in Schritten von 15, je viermal) und fragen, wie wahrscheinlich bei diesem Kreis ein Stern wäre, bis zur ersten Auswahl oder höchstens 4\u00a0s, ohne Ereignis und ohne Rückmeldung.",
        principle: "Aus Ereignissen lernen, was nach einer Form zu erwarten ist.",
        projectorOutput: "Nach der Freigabe der Generalisierungsverlauf der Personen, die das Lernkriterium erreicht haben (letzte 8 Lerndurchgänge: mindestens 3 Ratings nach jedem trainierten Kreis, im Mittel mindestens 70\u00a0% nach dem Kreis mit Stern und höchstens 30\u00a0% nach dem anderen) und eine vollständige Testkurve haben (mindestens 3 von 4 Ratings bei jeder Größe): die mittlere Erwartung an den sieben Abständen 0 (der eigene Kreis mit Stern) bis 6 (der andere trainierte Kreis) auf einer 0–100-%-Achse mit 95-%-t-Intervallen, die trainierten Endpunkte als offene Quadrate mit eigenem Legendeneintrag, eine blasse Linie je Person und ein Satz mit beiden körperlichen Richtungen (0 → 6 entspricht bei kleinem Kreis mit Stern 40 → 130 px, bei großem 130 → 40 px, je mit n). Der Kopfwert ist das Mittel der persönlichen Übertragungskontraste: die neuen nahen Größen (Abstände 1, 2) minus die neuen fernen Größen (4, 5) in Punkten mit t-Intervall. Darunter getrennt die Kurve der Personen, die das Kriterium nicht erreicht haben oder deren Status nicht bestimmbar ist, mit eigenem n. Daneben die Tabelle „Lernstatus“ (erreicht, nicht erreicht, nicht bestimmbar nach abgeschlossenen Lernphasen, vollständigen Testkurven und beendeten Tests) und die Quote erreichter Kriterien unter allen abgeschlossenen Lernphasen. Eine Person ist eine Einzelbeobachtung, zwei bis neun erhalten den Kleingruppenhinweis. Im Dashboard Karten, die Zählzeile mit ihren Gründen, ein Methodenbereich und hinter einer Ausklappfläche die Kurven der Lernenden nach körperlicher Größe je Kreis mit Stern und der Lernverlauf je Abschnitt zu 8.",
        lectureHallFit: "Plane 4–6 Minuten ein, dazu die Einführung und die Besprechung (höchstens etwa 5 Minuten getaktete Durchgänge); Laptops und Handys im Hochformat. Studierende sehen die Aufgabe als „Ähnliche Formen, ähnliche Erwartungen“; die Namen Diskrimination und Generalisierung, CS+ und CS− und die realen Kontingenzen erscheinen erst nach dem Test, in einer Sitzung nach der Freigabe. Der Server weist jedem Gerät in zufälligen Zweierblöcken zu, auf welchen trainierten Kreis der Stern folgt (40 oder 130 px); derselbe Durchmesser behält seine Bedeutung durchgehend. Die Folge wird vor dem Start aus einem Startwert vorbereitet: vier Lernabschnitte zu 8 mit je vier Durchgängen jeder Größe (höchstens drei gleiche Größen hintereinander, auch über die Abschnitte hinweg) und vier Testabschnitte zu 7, jeder eine neue Reihenfolge der sieben Größen (nie dieselbe Größe über eine Abschnittsgrenze, keine streng auf- oder absteigende Folge von vier Größen). Ein Lerndurchgang dauert genau 4,8\u00a0s (300\u00a0ms Fixation, 500\u00a0ms Kreis allein, 3.000\u00a0ms Rating, 700\u00a0ms Ereignis, 300\u00a0ms leer); die erste Auswahl zählt und bleibt markiert, spätere Eingaben werden nur gezählt, und ein fehlendes Rating verändert das vorbereitete Ereignis nie. Eine Testfrage: 300\u00a0ms Fixation, 500\u00a0ms Kreis allein, das Rating bis zur ersten Auswahl oder höchstens 4\u00a0s, 300\u00a0ms leer; kein Ereignis und kein „Kein Stern“. Ein fehlendes Rating bleibt fehlend, nie 0\u00a0%. Eine verdeckte Seite, ein anderes Fenster im Vordergrund oder eine Änderung von Fenstergröße, Zoom, Pinch-Zoom, Ausrichtung oder Reizfeld während eines Lern- oder Testdurchgangs beendet den Durchlauf als unterbrochen (eine Unterbrechung in der Lernphase hält den Durchlauf aus jeder Grafik heraus; eine im Test lässt seinen Lernstatus in der Quote, in keiner Kurve); eine Zoomänderung zwischen den Phasen wird beim Teststart erkannt; ein neuer Start nach einem Neuladen oder ein späterer Durchlauf desselben Geräts in derselben Sitzung zählt als Wiederholung. Die festen 3-s-Fenster erschweren die reine Tastaturbedienung. CSS-px sind auf Handys körperlich kleiner, daher können Handys und Laptops abweichen. Nach der kontrollierten Größendimension von Lissek et al. (2008), die furchtpotenzierten Schreckreflex maßen; Stern, Erwartungsratings und die sieben Kreise sind eine eigene harmlose Lehradaption ohne Normwerte und sagen nichts über Furchtgeneralisierung oder Ängstlichkeit. Habituation und Sensitivierung (Rankin et al., 2009) werden in dieser Version nicht gemessen.",
        // the specification's teaching note (Lehrhinweis), verbatim; also the students' result hint
        resultHint: "Im Training unterschieden sich zwei Kreisgrößen darin, ob ein Stern folgte. Im Test kamen Zwischenstufen hinzu. Der Verlauf zeigt, wie Erwartungen auf ähnliche Reize übertragen wurden. Ähnlichkeit, bewusste Regeln und die Testfrage können beitragen. Die neuen Größen hatten im Test keine festgelegte Ereigniswahrscheinlichkeit. Habituation und Sensitivierung haben wir in dieser Runde nicht gemessen.",
        teachingNote: "Im Training unterschieden sich zwei Kreisgrößen darin, ob ein Stern folgte (16 von 16 gegenüber 0 von 16). Im Test kamen fünf Zwischenstufen hinzu. Der Verlauf zeigt, wie Erwartungen auf ähnliche Reize übertragen wurden: Ein Verlauf, der mit dem Abstand zum Kreis mit Stern fällt, zeigt Generalisierung, der klare Unterschied zwischen den beiden trainierten Größen zeigt Diskrimination. Ähnlichkeit, bewusste Regeln („je größer, desto eher“) und die Testfrage können beitragen; auch eine Stufe oder eine Gerade ist deshalb ein Ergebnis, und eine Spitze neben der trainierten Größe ist möglich und kein Fehler. Die neuen Größen hatten im Test keine festgelegte Ereigniswahrscheinlichkeit: Für sie gibt es keine richtige Antwort. Der Hauptkontrast verwendet nur die neuen Größen (1, 2 minus 4, 5) und wird so nicht von den trainierten Reizen getragen. Habituation und Sensitivierung haben wir in dieser Runde nicht gemessen.",
        discussionQuestions: [
            "Warum gibt es für die fünf neuen Kreisgrößen keine richtige oder falsche Antwort?",
            "Welchen Verlauf würde eine Erwartung nach Ähnlichkeit erzeugen und welchen eine bewusste Regel wie „je größer, desto eher ein Stern“?",
            "Warum verwendet der Hauptkontrast nur die neuen Größen an den Abständen 1, 2 und 4, 5 und lässt die trainierten Endpunkte und die mittlere Größe weg?"
        ]
    },
    // <<< b4:42
    // >>> b5:43
    paired_associate_interference: {
        // the specification's library texts, verbatim
        studentAction: "Studierende sehen nach einer Übung mit zwei Paaren zwei Listen mit je 15 Wortpaaren (je 4\u00a0s, dann 0,5\u00a0s leer), aus dem Pool der Materialsprache der Sitzung. Zehn Hinweiswörter stehen in beiden Listen mit verschiedenen zweiten Wörtern, je fünf weitere nur in der ersten oder nur in der zweiten Liste. Danach tippen sie zu 20 Hinweiswörtern das zweite Wort ein (je höchstens 12\u00a0s; ‚Weiß ich nicht‘ möglich), zuerst 10 Fragen zur ersten, dann 10 zur zweiten Liste, und geben zum Schluss an, ob ihnen wiederkehrende Wörter aufgefallen sind.",
        principle: "Wortpaare lernen und später zu einem Wort das passende zweite Wort eintippen.",
        projectorOutput: "Kopfzahl ist das Klassenmittel der retroaktiven Interferenz (erste Liste: Hinweiswort nur dort minus Hinweiswort in beiden Listen, in Prozentpunkten mit 95-%-t-Intervall), daneben die proaktive Interferenz (zweite Liste) mit eigenem Intervall; die beiden werden nicht der Größe nach verglichen. Vier Balken auf 0–100\u00a0% zeigen die richtig erinnerten zweiten Wörter je Bedingung über dieselben Personen, mit einer blassen Linie je Person; eine Seitentabelle zählt die Antwortarten (richtig, Wort der anderen Liste, anderes Wort, keine Antwort). Unter der Grafik der Anteil der Fehler, die das Wort der anderen Liste waren, und die Richtungszählung; unter 20 Personen ein Hinweis auf das breite Intervall. Nach der Freigabe zeigt der Knopf ‚Aufbau zeigen‘ das Schema der Listen.",
        lectureHallFit: "5–7 Minuten plus Diskussion (im ungünstigsten Fall, wenn jede Frage die zwölf Sekunden ausschöpft, gut 8); Freigabe erst, wenn ‚fertig‘ gleich ‚gestartet‘ ist, weil die Freigabe die Datensammlung schließt. Am besten ab etwa 30 Teilnehmenden: Mit fünf Paaren je Bedingung schließt das Intervall in kleineren Gruppen die Null oft ein. Kurze Lehrfassung des A–B/A–C-Paradigmas (Barnes & Underwood, 1959; Postman & Underwood, 1973) mit dem Aufbau gemischter Listen (Wahlheim & Jacoby, 2013): einmalige Darbietung unverbundener Paare statt Lernen bis zum Kriterium, sofortiger Abruf, fünf Paare je Bedingung, kein Abruf beider Antworten ohne Zeitdruck. Eigenes, unnormiertes Material (pai-de-1 mit Deutsch als Materialsprache der Sitzung, pai-en-1 mit Englisch, Entwurf zur Native-Prüfung); der Server verteilt vier Fassungen, in denen jedes Wortpaar jede Rolle übernimmt. Die Fragen zur ersten Liste kommen immer zuerst. Kein Benchmark. Am besten nicht direkt nach einer anderen Wortlernaufgabe derselben Stunde einsetzen, weil sich proaktive Interferenz über aufeinanderfolgende Listen aufbaut (Kliegl & Bäuml, 2021).",
        resultHint: "Hinweiswörter, die in beiden Listen mit verschiedenen zweiten Wörtern vorkamen, werden oft schlechter beantwortet als Hinweiswörter aus nur einer Liste: Die zweite Liste kann das Erinnern an die erste stören (retroaktive Interferenz), die erste das Erinnern an die zweite (proaktive Interferenz). Die proaktive Störung ist in kurzen Fassungen oft klein. Aussagekräftig ist erst der Mittelwert der Klasse mit seinem Intervall; auch er schwankt in kleinen Klassen.",
        teachingNote: "Die retroaktive Interferenz ist in dieser kurzen Fassung der erwartete Haupteffekt; mit fünf Paaren je Bedingung schließt das Intervall der Klasse aber unter etwa 30 Personen die Null oft ein, auch wenn der Effekt besteht. Die proaktive Interferenz ist bei sofortigem Abruf meist klein. Beide können kleiner ausfallen oder sich umkehren, wenn Studierende die wiederkehrenden Hinweiswörter bemerken und auf die erste Liste zurückblicken (Jacoby et al., 2015). Die beiden Werte nicht der Größe nach vergleichen: Die Kontrollwörter der zweiten Liste sind dort die einzigen neuen Hinweiswörter und fallen dadurch auf, und die beiden Effekte wurden zu verschiedenen Zeitpunkten abgefragt. Antworten aus der anderen Liste zeigen, dass beide Antworten verfügbar sind und konkurrieren; schon Melton und Irwin (1940) fanden aber, dass solche Eindringlinge nur einen Teil des Vergessens erklären – ob der Rest Verlust (Verlernen) oder verdeckte Konkurrenz ist, prüfte erst der Abruf beider Antworten ohne Zeitdruck (Barnes & Underwood, 1959), den diese kurze Fassung nicht enthält. Die Schlussfrage nach wiederkehrenden Wörtern kommt nach dem Test; ihre Antwort kann aus dem Test selbst stammen und ist kein Maß dafür, was beim Lernen bemerkt wurde.",
        // the specification's three questions, verbatim
        discussionQuestions: [
            "Warum vergleichen wir Hinweiswörter aus beiden Listen mit Hinweiswörtern aus nur einer Liste – und nicht einfach die erste mit der zweiten Liste?",
            "Was sagen Antworten aus der jeweils anderen Liste über die Ursache des Vergessens: Ist die Erinnerung verloren, oder konkurrieren zwei Antworten?",
            "Wie könnte sich das Ergebnis ändern, wenn zwischen Lernen und Abruf ein Tag läge oder wenn man euch vorher gesagt hätte, dass manche Hinweiswörter wiederkommen?"
        ]
    },
    // <<< b5:43
    // >>> b5:44
    retrieval_induced_forgetting: {
        // the specification's library texts (studentAction, principle, the projector's output, lectureHallFit)
        studentAction: "Die Studierenden probieren den Ablauf mit zwei Wetterwörtern und zwei Probefragen aus. Dann lernen sie 24 Paare aus Kategorie und Beispiel (je 3 Sekunden) und tippen in einer Zwischenabfrage sechs der Wörter dreimal zu Kategorie und den ersten zwei Buchstaben ein (bis 7 Sekunden je Frage). Nach zehn Ziffern (gerade oder ungerade) tippen sie zum Schluss alle 24 Wörter zu Kategorie und Anfangsbuchstabe ein (bis 8 Sekunden je Frage).",
        principle: "Paare aus Kategorie und Beispiel lernen, einige davon abfragen und später die Beispiele zu Kategorie und Anfangsbuchstabe eintippen.",
        projectorOutput: "Kopfzeile: der Klassenmittelwert des persönlichen Unterschieds „Vergleichswörter (Nrp−) minus nicht geübte Wörter geübter Kategorien (Rp−)“ in Prozentpunkten mit 95-%-t-Intervall, daneben der Übungsgewinn Rp+ − Nrp+. Grafik: vier Punkte auf fester 0–100-%-Achse (Rp−, Nrp−, Rp+, Nrp+) mit Intervallen und n, hinterlegt nach Testteil 1 und 2, Vergleichswörter als offene Quadrate. Seitenspalte: die persönlichen Unterschiede als Punkte; ein Satz zählt positive, gleiche und negative Werte. Nur Dashboard: Zählzeile mit Gründen, Abruferfolg je Runde, Wortübersicht nach der Freigabe und Methodenblock mit den Fassungen. Nach der Freigabe zeigt das Panel „Wortmaterial zeigen“ die Kategorien und Wörter.",
        // the literature check's "Must change" 2, updated after the norm check of v0.20.9
        lectureHallFit: "Plane 6–8 Minuten einschließlich Instruktion plus Besprechung ein (bis etwa 9½ Minuten, wenn jede Antwortzeit ausgeschöpft wird). Gib erst frei, wenn „abgeschlossen“ gleich „begonnen“ ist, denn die Freigabe schließt die Datenerhebung. Laptops und Handys im Hoch- oder Querformat; getippt wird mit der Bildschirmtastatur. Führe die Aufgabe durch, bevor das Paradigma behandelt wird, und bitte darum, nichts mitzuschreiben. Die Studierenden sehen die Aufgabe als „Kategorien und Beispiele“; die Begriffe stehen erst in der Auflösung. Erwarte für den Vergessenseffekt meist einen positiven Klassenmittelwert mit einem Intervall, das null einschließt; der Übungsgewinn ist meist deutlich. Der Server balanciert in Viererblöcken, welche drei Kategorien und welche zwei Wörter je Kategorie geübt werden; der Methodenblock zeigt, wie gleichmäßig die Fassungen verteilt sind. Eigene Wortlisten mit starken, aber nicht den häufigsten Mitgliedern jeder Kategorie, geprüft an Kategorienormen (Englisch: Van Overschelde et al., 2004; Deutsch: Schröder et al., 2012); nach der Prüfung wurden zehn Wörter ersetzt. Drei deutsche Kategorien (Baum, Körperteil, Fisch) sind noch ungeprüft, weil keine zugängliche Norm sie enthält. Deutsch rif-de-2, englisch rif-en-2, nach der Materialsprache der Sitzung. Eine verdeckte Seite während Lernphase oder Zwischenabfrage nimmt den Durchgang aus dem Klassenvergleich; in der Schlussabfrage macht sie nur die eine Frage ungültig. Nach Anderson, Bjork und Bjork (1994), dort mit deutlich längerer Liste und einer Pause von vielen Minuten; hier 24 Paare und 30 Sekunden. Murayama et al. (2014) für die Größenordnung des Effekts. Kein Wiederlesen als Kontrollbedingung: Die Aufgabe zeigt nicht, dass gerade das Abrufen den Effekt erzeugt. Der Übungsgewinn ist deshalb auch kein Testungseffekt im engeren Sinn, der einen Vergleich mit Wiederlesen und längere Abstände braucht (Roediger & Karpicke, 2006).",
        // the specification's result hint, verbatim
        resultHint: "Das gezielte Abrufen einiger Wörter einer Kategorie stärkt diese Wörter. Es kann aber die anderen, nicht geübten Wörter derselben Kategorie schwerer zugänglich machen: Sie werden später seltener erinnert als vergleichbare Wörter aus Kategorien, die gar nicht geübt wurden. Ob sich das in unserer Runde zeigt, hängt von wenigen Wörtern pro Person ab; eine einzelne Klasse kann den Effekt verfehlen. Das Ergebnis sagt nichts über dein Gedächtnis im Alltag.",
        // the specification's teaching note (four sentences), verbatim
        teachingNote: "Die Aufgabe zeigt zwei Seiten des Abrufens: Geübte Wörter werden besser erinnert, nicht geübte Wörter derselben Kategorien oft schlechter als Wörter nie geübter Kategorien (abrufinduziertes Vergessen; Anderson, Bjork & Bjork, 1994). Mit je sechs Wörtern pro Bedingung ist der Vergessenseffekt in einer Klasse unsicher: Meist ist der Klassenmittelwert positiv, das Intervall schließt null aber in den meisten Klassen ein, und das widerlegt den Effekt nicht. Der Übungsgewinn ist dagegen meist deutlich. Führe die Aufgabe durch, bevor das Paradigma im Kurs behandelt wird.",
        // the specification's three questions, verbatim
        discussionQuestions: [
            "Warum vergleichen wir die nicht geübten Wörter geübter Kategorien mit Wörtern aus nicht geübten Kategorien und nicht einfach mit den geübten Wörtern? Unser Intervall schließt null (nicht) ein – was folgt daraus, und was nicht?",
            "Warum kommen in der Schlussabfrage die nicht geübten Wörter und ihre Vergleichswörter zuerst? Was könnte sich ändern, wenn die geübten Wörter zuerst abgefragt würden?",
            "Falls nicht geübte Wörter geübter Kategorien seltener erinnert wurden: Ist das eine aktive Unterdrückung oder eine Folge stärker gewordener Konkurrenten? Welche zusätzliche Bedingung könnte das unterscheiden?"
        ]
    },
    // <<< b5:44
    // >>> b5:45
    wason_selection: {
        studentAction: "Studierende bearbeiten zwei Kartenaufgaben ohne Zeitlimit. Zuerst die Buchstabenregel mit den Karten E, K, 4 und 7 („Wenn auf einer Seite ein Vokal steht, steht auf der anderen eine gerade Zahl“), dann eine Getränkeregel mit derselben Wenn-dann-Form („Wenn eine Person Bier trinkt, muss sie mindestens 18 Jahre alt sein“; Karten trinkt Bier, trinkt Cola, 25 Jahre alt, 15 Jahre alt). Jedes Mal wählen sie die Karten, die sie umdrehen müssten, und speichern; eine Frage lässt sich überspringen. Zum Schluss geben sie an, ob sie eine solche Aufgabe schon kannten. Die Kartenpositionen sind je Person zufällig.",
        principle: "Karten auswählen, um eine Regel zu prüfen.",
        projectorOutput: "Nach der Freigabe zeigt der Projektor als Hauptwert den Anteil der Personen, die bei der Buchstabenregel genau E und 7 gewählt haben, mit Wilson-Intervall. Darunter steht für jede Karte beider Regeln der Anteil, der sie umdrehen wollte (Balken mit n), daneben die Tabelle der Auswahlmuster. Zeilen nennen die gültigen Antworten je Regel, bei denselben Personen, wie oft beide, nur eine oder keine Regel gelöst wurde, und wie viele die Aufgabe nach eigener Angabe schon kannten. Das Fenster „Auflösung“ zeigt beide Regeln mit ihren Karten und in einem zweiten Schritt die Lösung mit Begründung. Das Dashboard zeigt zusätzlich den Unterschied Getränkeregel minus Buchstabenregel (t-Intervall), die Anteile nach Vorkenntnis und den Methodenblock mit den übersprungenen und den nicht gewerteten Antworten. Keine persönliche Diagnose.",
        // LITERATURE-CHECK.md 45: "Must change" 1 (the vowel rule cited, the
        // common textbook cards) and "Should change" 1 (the local law)
        lectureHallFit: "Plane 2–4 Minuten plus Besprechung ein; Laptops und Handys im Hochformat. Starte die Aufgabe, bevor Schlussfolgern in der Veranstaltung behandelt wird, und bitte die Klasse, allein, ohne Suche im Netz und ohne Gespräch zu arbeiten, auf der Seite zu bleiben und den Bildschirm anzulassen. Eine Antwort zählt nicht für die Klasse, wenn die Seite während dieser Aufgabe insgesamt 5 s oder länger verborgen war, in Browsern ohne Wachhalten des Bildschirms auch durch eine automatische Bildschirmsperre; wer bei Aufgabe 1 so lange weg war, zählt auch bei Aufgabe 2 nicht. Wer die Seite verlässt, sieht danach den allgemeinen Fokus-Hinweis der Plattform. Gib die Ergebnisse erst frei, wenn „fertig“ gleich „gestartet“ ist; die Freigabe beendet die Datenerhebung. Studierende sehen die Aufgabe als „Vier Karten, eine Regel“; die Namen Wason und Wahlaufgabe sowie die Lösung bleiben bis zur Freigabe verborgen. Die Buchstabenregel ist die klassische Vokal-Regel der Wahlaufgabe (Wason, 1966; Wason & Johnson-Laird, 1972), hier mit den gängigen Lehrbuchkarten E, K, 4 und 7; danach kommt immer eine Getränkeregel mit derselben Wenn-dann-Form nach Griggs und Cox (1982) mit eigenem Wortlaut. In der abstrakten Fassung wählt in der Literatur nur eine kleine Minderheit genau p und nicht-q; bei einer Trinkalter-Regel gelingt das der Mehrheit. Die Altersgrenze 18 ist hier die Regel einer Feier und nicht unbedingt das örtliche Gesetz (in Deutschland und Österreich ist Bier ab 16 erlaubt), darum kann der Vorteil kleiner ausfallen als in der Originalstudie. Wer die Aufgabe schon kennt, verändert den Anteil stark; die Schlussfrage zeigt, wie viele das waren. Deutsche und englische Durchgänge werden zusammengefasst.",
        // the specification's binding result hint
        resultHint: "Eine Regel der Form „Wenn p, dann q“ wird nur durch eine Karte verletzt, die auf der einen Seite p und auf der anderen nicht-q hat. Bei der Buchstabenregel müssen deshalb die Karte mit dem Vokal (E) und die mit der ungeraden Zahl (7) umgedreht werden; die gerade Zahl (4) und der Konsonant (K) können die Regel nicht verletzen. Viele wählen E und 4 oder nur E. Bei der Getränkeregel mit derselben Wenn-dann-Form sind „trinkt Bier“ und „15 Jahre alt“ nötig, und das gelingt meist deutlich mehr Menschen. Deine Auswahl ist kein Maß für deine Denkfähigkeit.",
        teachingNote: "Nötig sind bei der Buchstabenregel nur E und 7, denn nur eine Karte mit Vokal auf der einen und ungerader Zahl auf der anderen Seite verletzt die Regel; häufig gewählt werden E und 4 oder nur E, also die Karten, die die Regel nennt. Wer die Regel als „genau dann, wenn“ liest, muss alle vier Karten prüfen, und E, 4 und 7 gilt als Auswahl mit teilweiser Einsicht (Johnson-Laird & Wason, 1970); beides sind nachvollziehbare Deutungen, keine Zufallsantworten. Die Getränkeregel hat dieselbe Wenn-dann-Form, ist aber eine Soll-Regel, bei der Regelbrecher gesucht werden und nicht die Wahrheit der Regel, weshalb manche Autorinnen und Autoren darin eine andere Aufgabe sehen (Manktelow & Over, 1991); der Unterschied enthält zudem die andere Frageform und die feste Reihenfolge. Wer die Aufgabe samt Lösung schon gesehen hat, löst sie vermutlich häufiger, und die Schlussfrage zeigt, wie viele das waren; ein einzelnes Ergebnis sagt nichts über die Denkfähigkeit einer Person.",
        discussionQuestions: [
            "Warum muss die Karte mit der 7 umgedreht werden, die mit der 4 aber nicht – und warum wählen trotzdem so viele die 4?",
            "Beide Regeln haben dieselbe Wenn-dann-Form. Welche Erklärungen gibt es dafür, dass die Getränkeregel leichter fällt (Vertrautheit, Erlaubnisregeln, Suche nach Regelbrechern, andere Frageform, feste Reihenfolge) – und ist eine Soll-Regel überhaupt dieselbe Aufgabe?",
            "Was ändert sich am Ergebnis, wenn einige die Aufgabe samt Lösung schon kannten? Und warum half ein ganzer Logikkurs bei Cheng, Holyoak, Nisbett und Oliver (1986) kaum, während das Kennen genau dieser Aufgabe vermutlich hilft?"
        ]
    },
    // <<< b5:45
    // >>> b5:46
    psychological_refractory_period: {
        studentAction: "Studierende sehen in jedem Durchgang links eine Form (Kreis oder Quadrat) und 50, 350, 650 oder 950\u00a0ms später rechts einen Pfeil (nach links oder rechts) und beantworten beide nacheinander: die Form mit D oder F (linke Hand), den Pfeil mit J oder K (rechte Hand), auf dem Handy im Hochformat mit zwei Daumen auf vier Feldern; 8 Übungsdurchgänge mit Rückmeldung, dann 80 Durchgänge in zwei Blöcken mit einer Pause.",
        principle: "Zwei einfache Entscheidungen kurz nacheinander.",
        projectorOutput: "Die mittleren Antwortzeiten auf Form und Pfeil bei den vier Abständen als zwei Linien mit blassen Einzellinien; der PRP-Effekt (Pfeil bei 50\u00a0ms minus bei 950\u00a0ms) mit 95-%-Intervall und dieselbe Differenz für die Form; daneben die Durchgänge nach Ergebnis je Abstand.",
        // the specification's text with the literature check's change 1 (the
        // unconfirmed visual-PRP citation dropped); the window measured in the browser (336 x 352)
        lectureHallFit: "Plane 4–6 Minuten plus Besprechung ein (bei ausgeschöpften Zeitfenstern bis etwa 9, mit Instruktion 10). Laptops mit Tastatur (D, F, J, K) und Handys im Hochformat mit zwei Daumen; ein Fenster von 336 × 352 CSS-Pixeln reicht, Handys im Querformat sind meist zu niedrig. Studierende sehen die Aufgabe als „Form und Pfeil“; die Abstände und der Effekt bleiben bis zur Freigabe verborgen. Bitte Laptop-Nutzende, die Tasten statt der Maus zu verwenden: Durchgänge mit beiden Antworten per Maus oder Stift zählen nicht, überwiegend so beantwortete Durchläufe ebenfalls nicht. Eigene Lehradaption des PRP-Paradigmas nach Pashler (1994) mit zwei visuellen Wahlaufgaben statt Ton und Bild (kein Ton im Hörsaal, keine Kopfhörerlatenzen): 80 Hauptdurchgänge mit den Abständen 50, 350, 650 und 950\u00a0ms (je 20), Antworten zuerst auf die Form, dann auf den Pfeil. In die Antwortzeiten gehen nur Durchgänge mit beiden Antworten richtig, in der richtigen Reihenfolge und mindestens 100\u00a0ms auseinander ein; ausgewertet wird, wer bei jedem Abstand mindestens 8 solche Durchgänge hat. Der Effekt ist groß (in Laborstudien rund 200 ms und mehr) und schon mit wenigen Personen sichtbar. Kein Benchmark: Für genau dieses Design gibt es keinen publizierten Vergleichswert.",
        // the specification's result hint, verbatim
        resultHint: "Der PRP-Effekt (PRP = psychologische Refraktärperiode) ist der Median deiner Antwortzeiten auf den Pfeil – gezählt ab seinem Erscheinen –, wenn er 50\u00a0ms nach der Form kam, minus der Median bei 950\u00a0ms Abstand. Ein positiver Wert heißt: Kam der Pfeil kurz nach der Form, hast du langsamer auf ihn geantwortet, obwohl er genauso leicht war. Nach dem Modell des zentralen Flaschenhalses kann die Entscheidung über den Pfeil erst beginnen, wenn die Entscheidung über die Form gefallen ist. Weil die Form zuerst an der Reihe ist, sollte die Antwort auf sie nach diesem Modell fast gleich schnell bleiben. Ein einzelner Wert schwankt; die Klasse zeigt den Verlauf verlässlicher. Der Wert beschreibt diese Runde, keine Fähigkeit zum Multitasking.",
        // the specification's teaching note, verbatim
        teachingNote: "Die Aufgabe zeigt den PRP-Effekt, das Kernbefund-Muster für den zentralen Flaschenhals bei Doppelaufgaben: Kommt der Pfeil kurz nach der Form, wartet die Entscheidung über ihn, bis die Entscheidung über die Form gefallen ist, und die Antwort auf den Pfeil wird – gemessen ab seinem Erscheinen – um einige hundert Millisekunden langsamer; absolut gesehen kommt sie dann etwa so spät, wie die Formentscheidung es zulässt, während die Antwort auf die Form fast gleich bleibt. Beide Reize sind visuell statt Ton und Bild; bei kurzen Abständen kann daher auch die Wahrnehmung beider Zeichen etwas konkurrieren. Ob der Engpass eine feste Grenze, eine Strategie oder geteilte Kapazität ist und wo genau er liegt, kann eine einzelne Klasse nicht entscheiden. Wer in derselben Sitzung den Attentional Blink zeigt, kann beide als zeitliche Engpässe vergleichen.",
        // the specification's three questions, verbatim
        discussionQuestions: [
            "Warum wurde die Antwort auf den Pfeil langsamer, wenn er kurz nach der Form kam, obwohl der Pfeil selbst nicht schwieriger war? Liegt das eher am Sehen oder am Entscheiden – und wie könnte man das prüfen?",
            "Wenn die Antwort auf den Pfeil bei kurzem Abstand deutlich langsamer wurde, die auf die Form aber kaum: Was sagt das über die Reihenfolge der Verarbeitung? Und warum reichen diese Daten nicht, um zu sagen, ob der Engpass beim Sehen, Entscheiden oder Drücken liegt – was müsste man zusätzlich verändern?",
            "Ist der Engpass eine feste Grenze oder eine Strategie? Was müsste sich nach sehr viel Übung ändern, wenn er eine Strategie wäre?"
        ]
    },
    // <<< b5:46
    // >>> b5:47
    habituation_sensitisation: {
        // the specification's library texts, verbatim (lectureHallFit with the literature check's change 3)
        studentAction: "Nach einer Übung mit 8 Durchgängen geben die Studierenden in 180 Durchgängen so schnell wie möglich an, ob ein kleiner Pfeil in der Mitte (200 ms) nach links oder rechts zeigt (F/J oder zwei Felder). In einem Drittel der Durchgänge erscheint 100 ms vor dem Pfeil eine aufgabenirrelevante Form am Rand: in Teil 1 (96 Durchgänge) immer dieselbe, in Teil 2 (36) zusätzlich sechsmal eine neue Form an neuen Orten, in Teil 3 (48) wieder die bekannte, wobei vor je sechs Durchgängen kurz eine große dunkle oder eine kleine graue Fläche in der Mitte erscheint. Am Ende eine Frage, ob man die Aufgabe schon kannte.",
        principle: "So schnell und genau wie möglich auf die Richtung eines Pfeils antworten.",
        projectorOutput: "Nach der Freigabe die mittlere Abnahme der Verlangsamung durch die wiederholte Form von Abschnitt 1 zu Abschnitt 4 (ms, 95-%-t-Intervall), daneben die Reizwechsel-Differenz (neue minus bekannte Form) und die erkundende Flächen-Differenz (nach groß minus nach klein), jeweils mit eigenem n. Die Hauptgrafik zeigt die Verlangsamung (Antwortzeit mit minus ohne Form) über die vier Abschnitte von Teil 1, für bekannte und neue Form in Teil 2 und nach kleiner und großer Fläche in Teil 3, mit Nulllinie und blassen Einzellinien; darunter die Antwortzeiten mit und ohne Form in Teil 1; daneben die Durchgänge nach Ergebnis je Teil.",
        lectureHallFit: "5–7 Minuten plus Einführung und Diskussion; Laptops (F/J) und Handys im Hochformat (zwei Felder). Eine eigene, harmlose Lehradaption der Habituation der Aufmerksamkeitsablenkung durch plötzlich erscheinende Reize (Turatto & Pascucci, 2016), gekürzt auf 180 Durchgänge in einer Sitzung, mit eigenen Zeiten und Formen, ohne Physiologie, Blickmessung und Töne. Die Kriterien der Habituation (Rankin et al., 2009) werden über Reizspezifität (Teil 2) und eine Vergleichsfläche (Teil 3, erkundend; Dishabituation und Sensitivierung nicht trennbar) geprüft; Spontanerholung und Langzeithabituation werden nicht gemessen. Wer die Aufgabe schon kennt, ist bereits gewöhnt: einmal je Gruppe einsetzen, nicht vorher am Projektor vorführen; Geräte, auf denen sie schon lief, werden markiert und getrennt gezählt. Die Server-Zuteilung balanciert, welche Form wiederholt wird (Scheibe an den Ecken oder Kreuz an den Seiten) und die Reihenfolge der Flächen. Einzelwerte schwanken stark; mit etwa 15 Personen schließt das Intervall die 0 oft ein, ab etwa 25 Personen zeigt sich die Abnahme eher.",
        // the specification's result hint (Ergebnishinweis), verbatim
        resultHint: "Die Formen am Rand waren für die Aufgabe unwichtig. Gemessen wurde, wie stark sie deine Antwort auf den Pfeil verlangsamt haben: die Antwortzeit mit Form minus ohne Form. Wird diese Verlangsamung durch dieselbe, immer wiederkehrende Form kleiner, spricht man von Habituation. Ein Teil der Abnahme kann auch daher kommen, dass die Form den Zeitpunkt des Pfeils ankündigt. Kehrt die Verlangsamung bei einer neuen Form an neuen Orten zurück, ist die Abnahme reizspezifisch und keine allgemeine Ermüdung. Teil 3 prüft, ob eine große Fläche die Reaktion auf die bekannte Form wieder verstärkt (Dishabituation, Sensitivierung) – im Vergleich zu einer kleinen Fläche. Deine eigenen Werte beruhen auf wenigen Durchgängen; aussagekräftig ist der Mittelwert der Klasse.",
        // the specification's Lehrhinweis with the literature check's changes 1 and 2
        teachingNote: "Gemessen wird die Verlangsamung der Pfeilantwort durch eine aufgabenirrelevante Form, die 100 ms vor dem Pfeil am Rand erscheint – eine Verhaltensspur der Orientierungsreaktion. Ihre Abnahme in Teil 1 kann zwei Gründe haben: Gewöhnung an die Form und einen Zeitvorteil, weil die Form den Zeitpunkt des Pfeils ankündigt; ein solcher allgemeiner Zeitvorteil müsste auch für die neue Form in Teil 2 gelten, deshalb spricht eine stärkere Verlangsamung durch die neue Form gegen eine reine Zeit-Erklärung und gegen allgemeine Ermüdung. Teil 3 prüft erkundend, ob eine große Fläche die Reaktion auf die bekannte Form wiederherstellt (Dishabituation); die Zwei-Prozess-Theorie deutet das als Sensitivierung. Dass sich beides trennen lässt, zeigten Marcus et al. (1988) bei Aplysia; diese Aufgabe kann es nicht. Ein Wert um 0 widerlegt die Habituation nicht – ein harmloses visuelles Ereignis ist ein schwacher Auslöser; sensorische Adaptation ist bei diesen Abständen ohnehin unwahrscheinlich (jeder Ort wird nur etwa alle 18 s für 100 ms gereizt). Die Aufgabe mit derselben Gruppe nur einmal einsetzen und vor dem Durchlauf nicht über /try am Projektor vorführen: Die Gewöhnung an solche Formen wird kontextspezifisch und langfristig gespeichert (Turatto, Bonetti & Pascucci, 2018). Geräte, auf denen die Aufgabe schon lief (auch auf /try), werden markiert und getrennt gezählt; auf Pool-PCs oder geteilten Tablets gilt das für jeden späteren Durchgang im selben Browserprofil – persönliche Geräte oder ein frisches Browserprofil verwenden.",
        discussionQuestions: [
            // the specification's three questions, verbatim
            "Warum vergleichen wir immer Durchgänge mit und ohne Form aus demselben Abschnitt, statt nur die Antwortzeiten am Anfang und am Ende?",
            "Welche Erklärungen der Abnahme in Teil 1 schließt Teil 2 aus, und was könnte die Erholung in Teil 2 tragen – die neue Form, die neuen Orte oder beides? Wozu braucht Teil 3 die kleine Fläche als Vergleich?",
            "Ist die kleiner werdende Ablenkung Gewöhnung oder gelernte Erwartung, auch über den Zeitpunkt des Pfeils? Was sagt Sokolovs Modell der Orientierungsreaktion dazu?"
        ]
    },
    // <<< b5:47
    // >>> b6:48
    risky_lotteries: {
        studentAction: "Studierende beantworten zuerst eine Frage zu Wahrscheinlichkeiten (20 %, 50 % oder 80 %; nach einer Korrektur eine Wiederholung; ein zweiter Fehler oder Auslassen beendet den Durchgang ohne Entscheidungen). Dann entscheiden sie 14-mal zwischen einem sicheren Betrag und einem Betrag, der nur in 50, 75 oder 90 von 100 Fällen eintritt (sonst nichts): sechsmal bei Gewinnen und sechsmal bei denselben Beträgen als Verlust, in gemischter Reihenfolge, dazu zwei Kontrollentscheidungen mit einem klar besseren Angebot. Jede Entscheidung wird mit „Entscheidung speichern“ bestätigt oder ausgelassen; kein Zeitlimit, keine Rückmeldung, kein echtes Geld. Zum Schluss geben sie an, ob sie schon wussten, wie Menschen bei solchen Wahlen typischerweise entscheiden (ja, nein, unsicher oder auslassen).",
        principle: "Zwischen einem sicheren Betrag und einem Betrag mit Zufall wählen.",
        projectorOutput: "Nach der Freigabe zeigt der Projektor als Hauptwert den Mittelwert der persönlichen Unterschiede: Anteil der Lotterie-Wahlen bei Verlusten minus bei Gewinnen, in Punkten mit t-Intervall, darunter eine Zeile, wie viele Personen bei Verlusten mehr, gleich viele oder weniger Lotterien wählten. Darunter die Anteile bei Gewinnen und bei Verlusten mit einer Linie je Person und der 50-%-Linie, daneben die Tabelle der persönlichen Muster (öfter sicher, gleich oft, öfter Lotterie bei Gewinnen und bei Verlusten). Das Fenster „Auflösung“ zeigt die Paare mit ihren Erwartungswerten und eine Skizze der Wertfunktion mit dem Sicherheitseffekt. Das Dashboard zeigt zusätzlich den Anteil mit Spiegelmuster, die sechs Paare einzeln, die Anteile nach Wahrscheinlichkeit, die persönlichen Unterschiede als Punkte und den Methodenblock mit Kontrollen und Vorwissen. Keine persönliche Diagnose.",
        // LITERATURE-CHECK-W1, 48, "Must change" 1: the Ruggeri et al. clause
        lectureHallFit: "Plane 3–5 Minuten plus Besprechung; Laptops und Handys (Hochformat empfohlen). Studierende sehen die Aufgabe als „Entscheidungen über Geld“; die Begriffe Reflexionseffekt, Risikoaversion, Erwartungswert und Prospect-Theorie bleiben bis zur Freigabe verborgen. Alle Beträge sind vorgestellt; es wird nichts ausgezahlt oder abgezogen. Der Server teilt in Zweierblöcken zu, ob der sichere Betrag links oder rechts steht; die Reihenfolge der 14 Entscheidungen zieht jedes Gerät zufällig. Gewertet wird eine Person mit gelöster Frage zu Wahrscheinlichkeiten, mindestens 4 von 6 gespeicherten Entscheidungen bei Gewinnen und bei Verlusten und höchstens einer Kontrollentscheidung gegen das klar bessere Angebot. Ein einzelnes Ergebnis ist grob (sechs Entscheidungen je Bereich); für den Klassenwert, den Unterschied zwischen Verlusten und Gewinnen, sind 20 oder mehr Personen gut; ob die Klasse bei Verlusten mehrheitlich die Lotterie wählt, zeigt eine einzelne Klasse viel unsicherer. Die Aufgabe folgt Kahneman und Tversky (1979) mit eigenen Euro-Beträgen und gleichen Erwartungswerten; eine große Replikation mit vorgestellten Beträgen in 19 Ländern bestätigte die Befunde von 1979 überwiegend, teils mit kleineren Effekten (Ruggeri et al., 2020). Soll die Klasse auch „Eine Entscheidung über zwei Programme“ (Framing) bearbeiten, starte jene vorher oder an einem anderen Tag. Die Freigabe beendet die Datenerhebung. Deutsche und englische Durchgänge werden zusammengefasst.",
        // the specification's binding result hint
        resultHint: "Bei den zwölf Hauptentscheidungen hatten beide Angebote denselben Erwartungswert: Der sichere Betrag war genau so groß wie der Betrag der Lotterie mal ihre Wahrscheinlichkeit, und die Verluste spiegelten die Gewinne. Viele Menschen wählen bei solchen Gewinnen eher den sicheren Betrag und bei den gespiegelten Verlusten eher die Lotterie. Die Prospect-Theorie (Kahneman & Tversky, 1979) erklärt das mit zwei Annahmen: Sichere Ergebnisse wiegen schwerer als bloß wahrscheinliche, und jeder weitere Euro zählt etwas weniger, je weiter er vom Ausgangspunkt entfernt ist – bei Gewinnen wie bei Verlusten. Deine Wahlen sind kein Maß für Vernunft und keine Aussage über deine Risikobereitschaft im Alltag; es ging um vorgestellte Beträge.",
        teachingNote: "Beide Angebote jedes Hauptpaares haben denselben Erwartungswert, und die Verluste spiegeln die Gewinne; die Prospect-Theorie (Kahneman & Tversky, 1979) erwartet bei mittleren und hohen Wahrscheinlichkeiten Risikoscheu bei Gewinnen und Risikosuche bei Verlusten, erklärt durch die Übergewichtung sicherer Ergebnisse und eine Wertfunktion, die bei Gewinnen konkav und bei Verlusten konvex ist. Risikoscheu allein ist mit der Erwartungsnutzentheorie vereinbar (konkaver Nutzen); schwer vereinbar ist, dass dieselben Personen bei gleich großen Verlusten risikofreudig wählen – das spricht für eine Bewertung relativ zu einem Bezugspunkt und gegen bloße Abneigung gegen Streuung (Kahneman & Tversky, 1979). Der Hauptwert prüft den Unterschied zwischen Verlusten und Gewinnen, nicht, ob eine Mehrheit bei Verlusten die Lotterie wählt; die Tabelle der Muster zeigt, wie viele Personen das Spiegelmuster selbst zeigen, denn ein Klassenunterschied verlangt nicht, dass alle es zeigen. Mit echtem Geld fiel der Unterschied in einigen Studien schwächer aus (Laury & Holt, 2008), bei kleinen Wahrscheinlichkeiten kehrt sich das Muster oft um (Tversky & Kahneman, 1992), und Verlustaversion braucht Angebote mit Gewinn und Verlust zugleich; nichts davon misst diese Aufgabe. Anders als beim Framing (Tversky & Kahneman, 1981; Aufgabe „Eine Entscheidung über zwei Programme“) unterscheiden sich hier die Ergebnisse selbst, nicht nur ihre Beschreibung.",
        discussionQuestions: [
            "Wie oft hat die Klasse bei Gewinnen und bei Verlusten die Lotterie gewählt? Wie lässt sich ein Unterschied erklären, obwohl die Erwartungswerte gleich waren – und wäre er unvernünftig?",
            "Wie viele Personen zeigen das Spiegelmuster selbst? Warum kann ein Klassenunterschied entstehen, obwohl viele Einzelne es nicht zeigen?",
            "Wäre das Muster dasselbe mit echtem Geld, bei sehr kleinen Wahrscheinlichkeiten (Lotto, Versicherung) oder bei Angeboten, die Gewinn und Verlust mischen?"
        ]
    },
    // <<< b6:48
    // >>> b6:49
    mouselab_search: {
        studentAction: "Studierende üben einmal mit zwei Cafés und treffen dann vier hypothetische Entscheidungen zwischen WG-Zimmern, zweimal zwischen zwei und zweimal zwischen fünf Zimmern (Reihenfolge 2–5–5–2 oder 5–2–2–5; vorab wird die Zahl der Zimmer nicht angekündigt). Die vier Angaben jedes Zimmers – Miete, Weg zur Uni, Größe und Licht – sind verdeckt; ein Tippen oder Klicken deckt ein Feld auf, und es ist immer höchstens ein Feld offen. Sie sehen so viele Angaben an, wie sie möchten, wählen ein Zimmer und speichern; es gibt kein Zeitlimit und keine Rückmeldung. Anordnung (Zimmer als Zeilen oder als Spalten), Reihenfolge der Merkmale und Plätze der Zimmer wechseln zwischen Personen.",
        principle: "Zwischen Zimmern wählen, deren Angaben man einzeln aufdeckt.",
        projectorOutput: "Nach der Freigabe zeigt der Projektor als Hauptwert den Unterschied im Anteil geöffneter Felder zwischen den Entscheidungen mit fünf und mit zwei Zimmern in Prozentpunkten mit t-Intervall. Die Grafik zeigt den Anteil geöffneter Felder je Brettgröße auf einer Achse von 0 bis 100 % mit einer blassen Linie je Person. Darunter zeigt eine zweite Grafik die Suchrichtung als Suchindex nach Payne von −1 (merkmalsweise) bis +1 (zimmerweise) je Brettgröße, getrennt für Zimmer als Zeilen und als Spalten, mit einer gepunkteten Linie für eine zufällige Reihenfolge derselben Öffnungen derselben Personen. Daneben zählt eine Tabelle die Entscheidungen nach Suchumfang (alle Felder, jedes Zimmer, nicht jedes Zimmer, keines). Zeilen nennen die Personen je Anordnung und den Zufallswert des Suchindex. Das Fenster ‚Suchkarte der Klasse‘ zeigt für die beiden Bretter mit fünf Zimmern, welcher Anteil der Klasse jedes Feld geöffnet und jedes Zimmer gewählt hat. Das Dashboard zeigt zusätzlich die Zahl der Öffnungen, vollständig angesehene Zimmer, wieder geöffnete Felder, das zuerst geöffnete Merkmal, die Bedenkzeit, die Streuung der Suche über die Zimmer und den Methodenblock. Keine persönliche Diagnose.",
        // LITERATURE-CHECK-W3, 49, "Must change" 1 and the session-page sentence
        lectureHallFit: "Plane 3–5 Minuten einschließlich Instruktion plus Besprechung ein; Laptops und Handys im Hochformat (Handys im Querformat und sehr schmale Handys sehen vor dem Start den Hinweis, das Fenster zu vergrößern oder das Gerät zu drehen). Bitte die Klasse, allein und in eigenem Tempo zu wählen. Lege die Sitzung vor der Stunde oder bei stummem Beamer an – die Sitzungsseite zeigt den eigentlichen Namen der Aufgabe und ihre Beschreibung (ihr Designbereich bleibt neutral); erkläre die Aufgabe und zeige die Sitzungsseite erst nach der Freigabe. Gib die Ergebnisse erst frei, wenn ‚fertig‘ gleich ‚gestartet‘ ist; die Freigabe beendet die Datenerhebung. Studierende sehen die Aufgabe als ‚Ein Zimmer aussuchen‘; dass Zahl, Reihenfolge und Dauer der Öffnungen gemessen werden und dass die Zahl der Zimmer wechselt, wird vorab nicht angekündigt; was gespeichert wurde, erfahren sie mit dem eigenen Ergebnis. Der Server teilt jedem Gerät die Anordnung (Zimmer als Zeilen oder als Spalten) und die Reihenfolge der Brettgrößen in Zufallsblöcken zu; Merkmalsfolge und Plätze der Zimmer sind je Person gemischt. Nach Payne (1976) mit eigenem Material; geöffnet wird per Tippen oder Klicken wie in der Klick-Variante von Mouselab, nicht durch Überfahren mit der Maus, damit Handys und Laptops gleich arbeiten. Je Brettgröße gibt es zwei feste Bretter: Die Zwei-Zimmer-Bretter sind genaue Abwägungen, die Fünf-Zimmer-Bretter enthalten schwächere Zimmer; der Unterschied gilt für dieses Material. Der Suchindex hängt von der Form des Bretts (Böckenholt & Hynan, 1994) und von der Anordnung ab; vergleiche die Brettgrößen darum vor allem über den Anteil geöffneter Felder. Touchpads, Mäuse und Finger sind verschieden schnell; Zeiten sind darum nur beschreibend. Ein Neustart auf demselben Gerät zählt als Wiederholung. Deutsche und englische Durchgänge werden zusammengefasst.",
        // the specification's binding result hint
        resultHint: "Bei mehr Zimmern sehen sich Menschen oft einen kleineren Teil der Angaben an: Sie sortieren manche Zimmer nach wenigen Angaben aus oder hören auf, sobald ein Zimmer gut genug erscheint, statt jedes Zimmer vollständig zu prüfen. Wie weit jemand sucht, zeigt hier der Anteil geöffneter Felder. Ob jemand Zimmer für Zimmer oder Merkmal für Merkmal sucht, zeigt der Suchindex (Payne, 1976): +1 heißt nur innerhalb eines Zimmers weiter, −1 nur innerhalb eines Merkmals. Er hängt aber auch von der Form des Bretts ab – darum steht der Wert für eine zufällige Reihenfolge derselben Öffnungen daneben – und davon, ob die Zimmer als Zeilen oder als Spalten standen. Mit vier Entscheidungen sind deine Werte grob; sie beschreiben deine Suche bei diesen vier Entscheidungen, nicht, wie gut du entscheidest.",
        teachingNote: "Der verlässliche Befund ist der Anteil geöffneter Felder: Bei fünf Zimmern werden meist absolut mehr, anteilig aber weniger Felder geöffnet als bei zwei – passend zu Aussortieren wie zu frühem Aufhören, sobald ein Zimmer gut genug erscheint; ungleiche Suche über die Zimmer gilt seit Payne (1976) als Zeichen eliminierender Regeln (kompensatorische Regeln sehen jedes Zimmer gleich weit an), darum zeigt das Dashboard die Streuung über die Zimmer und die vollständig angesehenen Zimmer. Der Suchindex zeigt die Richtung der Suche, ist zwischen Brettern verschiedener Form aber nicht direkt vergleichbar: Schon eine zufällige Reihenfolge ergibt bei zwei Zimmern einen positiven und bei fünf Zimmern einen negativen Wert (Böckenholt & Hynan, 1994), und dieser Wert hängt auch davon ab, welche Felder geöffnet wurden; die Grafik zeigt ihn darum für dieselben Öffnungen. Wer zeilenweise liest, sucht bei Zimmern in Zeilen eher zimmerweise und bei Zimmern in Spalten eher merkmalsweise; jede Anordnung umfasst nur etwa die halbe Klasse, und in kleineren Klassen können die beiden Linien zufällig auch umgekehrt liegen. Verdeckte Felder und das Öffnen per Klick machen Information teurer als im Alltag; die Werte beschreiben Suche unter Suchkosten, nicht die Entscheidungsfähigkeit einer Person.",
        discussionQuestions: [
            "Hat die Klasse bei fünf Zimmern einen kleineren Teil der Angaben angesehen als bei zwei? Wenn ja: Bequemlichkeit oder sinnvolle Anpassung an den Aufwand? Wenn nein: Woran könnte es liegen (zum Beispiel alle Felder öffnen ‚wie in einem Test‘)?",
            "Zimmer als Zeilen oder als Spalten: Was sagt der Suchindex über Strategien, was über Lesegewohnheiten und die Form des Bretts – und wie könnte man beides trennen?",
            "Was würde sich ändern, wenn alle Angaben offen auf dem Bildschirm stünden oder wenn es eine Zeitgrenze gäbe (Payne, Bettman & Johnson, 1988) – und was könnte eine Blickbewegungsmessung zeigen, das Mouselab nicht zeigt?"
        ]
    },
    // <<< b6:49
    // >>> b6:50
    oddball: {
        // the specification's library texts, verbatim (lectureHallFit with the
        // literature check's change 1 and suggestion 1, and the session-page
        // sentence of the neutral design texts; projectorOutput names the
        // sentence for the wrong keys: the projector has no companion figure)
        studentAction: "Studierende sehen in der Mitte nacheinander ein Quadrat oder eine Raute und geben so schnell und genau wie möglich an, welche Form es ist (F für das Quadrat, J für die Raute, je ein Zeigefinger; auf dem Handy zwei Felder unter dem Bild, mit beiden Daumen). Nach 8 Übungsdurchgängen mit Rückmeldung folgen zwei Teile zu je 84 Durchgängen mit einer Pause; in jedem Teil ist eine Form selten (16 von 80 gewerteten Durchgängen), in Teil 2 die andere.",
        principle: "Zwei Formen so schnell und genau wie möglich unterscheiden.",
        projectorOutput: "Die Antwortzeiten auf die häufige und die seltene Form (Klassenmittel der persönlichen Mediane), für alle Durchgänge und nur direkt nach einem Formwechsel, mit blassen Einzellinien; der Unterschied selten minus häufig mit 95-%-Intervall; darunter in einem Satz der Anteil falscher Tasten für beide Formen (als Grafik im Dashboard).",
        lectureHallFit: "Plane etwa 5 Minuten plus Besprechung ein (bei ausgeschöpften Zeitfenstern bis etwa 9). Laptops mit den Tasten F und J (je ein Zeigefinger, nicht Maus oder Touchpad) und Handys im Hochformat mit beiden Daumen; ein Fenster von 336 × 370 CSS-Pixeln reicht, Handys im Querformat sind meist zu niedrig. Lege die Sitzung vor der Stunde oder bei stummem Beamer an – die Sitzungsseite zeigt den eigentlichen Namen der Aufgabe und ihre Beschreibung (ihr Designbereich bleibt neutral); erkläre die Aufgabe und zeige die Sitzungsseite erst nach der Freigabe. Studierende sehen die Aufgabe als „Quadrat oder Raute?“; dass eine Form selten ist und in Teil 2 die andere, bleibt bis zur Freigabe unerwähnt. Eigene Lehradaption der Oddball-Aufgabe (Sutton et al., 1965; Squires, Squires & Hillyard, 1975; Polich, 2007) als Zweifach-Wahlaufgabe ohne Hirnstrommessung: Jede Form wird beantwortet, damit es Antwortzeiten für die seltene und die häufige Form gibt (Informations- und Wahrscheinlichkeitseffekt in Wahlreaktionen: Hick, 1952; Hyman, 1953; Proctor & Schneider, 2018). Je Teil 80 gewertete Durchgänge mit 16 seltenen Formen; ausgewertet wird, wer in beiden Teilen mindestens 10 gültige Antworten auf die seltene und 40 auf die häufige Form hat und höchstens jede zehnte Antwort mit Maus, Touchpad oder Stift gibt. Kein Benchmark: Für genau dieses Design ist kein publizierter Vergleichswert bekannt.",
        resultHint: "In jedem Teil kam eine der beiden Formen selten vor – etwa jedes fünfte Mal –, die andere häufig; im zweiten Teil war es umgekehrt. Dein Unterschied ist deine typische Antwortzeit (Median) auf die seltene Form minus die auf die häufige, je Teil berechnet und über beide Teile gemittelt; so wird jede Form einmal als seltene und einmal als häufige verglichen. Ein positiver Wert heißt: Dieselbe Form hast du langsamer beantwortet, wenn sie selten war. Aus der erlebten Häufigkeit entsteht eine Erwartung: Die häufige Form wird schneller erkannt und ihre Taste eher vorbereitet; die seltene Form kostet meist Zeit und wird häufiger als die häufige mit der falschen Taste beantwortet. Ein Teil des Unterschieds kann daher rühren, dass die häufige Form oft direkt auf sich selbst folgt; der Wert ‚direkt nach einem Formwechsel‘ nimmt solche Wiederholungen heraus, beruht aber auf weniger Durchgängen. Ein einzelner Wert schwankt; die Klasse zeigt das Muster verlässlicher. Der Wert beschreibt diese Runde, keine Fähigkeit.",
        teachingNote: "Die Aufgabe zeigt die Verhaltensseite der Oddball-Aufgabe; Hirnströme (die P300 der klassischen Oddball-Studien) werden nicht gemessen. Eine Form, die in einem Teil selten ist (16 von 80 gewerteten Durchgängen), wird in der Regel langsamer und häufiger mit der falschen Taste beantwortet als dieselbe Form, wenn sie häufig ist; weil die seltene Form in Teil 2 wechselt, kann die Form selbst den Unterschied nicht erklären. Die übliche Deutung ist eine Erwartung aus der erlebten Häufigkeit, die das Erkennen der häufigen Form und die Vorbereitung ihrer Taste begünstigt; ein Teil kann aber aus Wiederholungen stammen, denn die häufige Form folgt oft auf sich selbst. Die gestrichelte Linie zeigt nur Durchgänge direkt nach einem Formwechsel; dort können häufige Formen nach einer seltenen zusätzlich verlangsamt sein, der Wert ist also eher eine vorsichtige Schätzung und schwankt stärker.",
        discussionQuestions: [
            "Wenn dieselbe Form langsamer beantwortet wurde, als sie selten war: Woher ‚weiß‘ das Gehirn, welche Form häufig ist – und warum hilft ihm das bei der häufigen Form, schadet aber bei der seltenen?",
            "Die häufige Form folgt oft auf sich selbst, die seltene kaum. Könnte der ganze Unterschied an solchen Wiederholungen liegen? Was zeigt die Linie ‚nach einem Formwechsel‘ – und warum ist auch sie nicht ganz sauber?",
            "Gepäckkontrolle, Röntgenbilder, Leitstände: Wo sind wichtige Ereignisse im Alltag selten? Was folgt aus der Aufgabe für solche Tätigkeiten?"
        ]
    },
    // <<< b6:50
    // >>> b6:51
    response_priming: {
        // the specification's library texts (teachingNote with the
        // literature check's change 1, lectureHallFit with change 2)
        studentAction: "Studierende sehen in der Bildmitte nach einem Kreuz einen sehr kurz aufblitzenden kleinen Doppelpfeil, danach entweder nichts oder ein Strichmuster, und über oder unter der Mitte einen großen Doppelpfeil – manchmal zusammen mit dem Muster, manchmal danach –, dessen Richtung sie so schnell wie möglich angeben (F/J oder zwei Felder, auf dem Handy im Hochformat). 12 Übungsdurchgänge mit Rückmeldung, 168 Durchgänge in zwei Blöcken mit Rückmeldung nur nach Fehlern, zum Schluss 24 Durchgänge, in denen sie die Richtung des kleinen Pfeils angeben.",
        principle: "So schnell und genau wie möglich angeben, wohin ein großer Pfeil zeigt.",
        projectorOutput: "Der Priming-Effekt (Antwortzeit bei entgegengesetztem minus bei gleichgerichtetem kleinem Pfeil) ohne Maske und mit Maske, wenn der große Pfeil zusammen mit der Maske oder nach ihr erscheint, mit 95-%-Intervallen, einer Nulllinie und blassen Einzellinien; darunter, wie oft die kleinen Pfeile im Erkennungsteil richtig angegeben wurden (Rateniveau 50\u00a0%); daneben die Durchgänge nach Ergebnis je Bedingung, dazu Hinweise, ob die Richtung der Effekte bei der Gruppengröße offen ist und wie gut die Maske verdeckt hat.",
        lectureHallFit: "Plane 6–7 Minuten plus Besprechung ein (bei ausgeschöpften Zeitfenstern bis etwa 13). Laptops mit Tastatur (F, J) und Handys im Hochformat; ein Fenster von 336 × 374 CSS-Pixeln reicht. Bitte um hellen Bildschirm, ausgeschalteten Energiesparmodus und die Seite im Vordergrund: Unter 50 Bildern pro Sekunde startet ein Abschnitt nicht. Die Aufgabe zeigt sehr kurze, kleinflächige Einblendungen. Studierende sehen die Aufgabe als „Pfeile und Muster“; Priming, Maske und die zwei Abstände bleiben bis zur Freigabe ungenannt. Eigene Lehradaption des maskierten Pfeil-Primings nach dem Zeitverlauf von Atas und Cleeremans (2015), mit eigenem Material und einem Erkennungsteil nach Vorberg et al. (2003): ein kleiner Doppelpfeil in der Mitte für zwei Bilder (33,3\u00a0ms bei 60 Hz), danach nichts oder ein Strichmuster für 100\u00a0ms, der große Doppelpfeil über oder unter der Mitte, entweder zusammen mit dem Muster oder direkt danach; 168 Hauptdurchgänge (ohne Maske 24, Maske mit Ziel 72, Maske vor Ziel 72, je zur Hälfte kompatibel) und 24 Erkennungsdurchgänge. In die Antwortzeiten gehen nur richtige Antworten zwischen 150 und 1.500\u00a0ms ein; für den Hauptwert braucht jede Person genug gültige Durchgänge in den vier Zellen mit Maske. Die Zeiten sind Bildplanungen des Browsers, keine gemessenen Lichtzeiten (Bridges et al., 2020); wie stark die Maske wirkt, hängt vom Bildschirm ab. Der Effekt ohne Maske zeigt sich fast immer. Der Hauptwert ist im Labor positiv, im Browser aber nicht gesichert: Nach eigener Planung schließt sein Intervall die 0 bei 15 Personen etwa in jeder zweiten Klasse aus, bei 30 meist, bei halb so großem Effekt selten; die Umkehr bei „Maske vor Ziel“ zeigt eine Klasse oft nicht sicher. Kein Benchmark: Für genau dieses Design ist kein publizierter Vergleichswert bekannt.",
        resultHint: "Vor jedem großen Pfeil erschien in der Mitte kurz ein kleiner Pfeil, der Prime. Zeigte er in dieselbe Richtung wie der große Pfeil (kompatibel), antworten die meisten schneller, als wenn er in die Gegenrichtung zeigte (inkompatibel): Der kleine Pfeil bereitet die Antwort schon vor – das nennt man Response Priming. Das gilt oft auch dann, wenn ein Strichmuster, die Maske, den kleinen Pfeil kaum erkennbar macht und der große Pfeil zusammen mit dem Muster erscheint; ob es auf den Geräten deiner Klasse gelingt, zeigt erst der Mittelwert. Kommt der große Pfeil erst nach dem Muster, kann sich der Unterschied umkehren: Dann ist die Antwort nach einem gleichgerichteten kleinen Pfeil langsamer (negativer Kompatibilitätseffekt). Woran diese Umkehr liegt, ist umstritten. Der Erkennungsteil zeigt, wie gut der kleine Pfeil zu sehen war. Deine eigenen Werte beruhen auf wenigen Durchgängen; aussagekräftig ist der Mittelwert der Klasse.",
        teachingNote: "Die Aufgabe zeigt Response Priming: Ein sehr kurz gezeigter kleiner Pfeil bereitet die Antwort in seine Richtung vor, sodass ein gleichgerichteter großer Pfeil schneller beantwortet wird – im Labor auch dann, wenn eine Maske den kleinen Pfeil kaum erkennbar macht und der große Pfeil zusammen mit ihr erscheint (Atas & Cleeremans, 2015); ob das im Browser auf den Geräten einer Klasse gelingt, ist nicht gesichert, und das Intervall des Hauptwerts kann die 0 einschließen. Kommt der große Pfeil erst nach dem Muster, kehrt sich der Effekt in vielen Studien um (negativer Kompatibilitätseffekt), gedeutet als Hemmung der vorbereiteten Antwort (Eimer & Schlaghecken, 1998) oder als Wirkung von Merkmalen der Maske (Lleras & Enns, 2004); diese Umkehr ist klein, hängt von Maske, Abstand und Bildschirm ab, und der Vergleich ist erkundend. Ohne neutrale kleine Pfeile misst die Aufgabe nur den Unterschied zwischen gleicher Richtung und Gegenrichtung, nicht Nutzen und Kosten getrennt. Der Erkennungsteil zeigt, wie gut die kleinen Pfeile zu sehen waren; ob sie unbewusst verarbeitet wurden, kann eine Klasse mit 8 Erkennungsdurchgängen je Bedingung nicht zeigen (Schmidt & Vorberg, 2006).",
        discussionQuestions: [
            "Warum kann ein kleiner Pfeil, den man kaum erkennt, die Antwort auf den großen Pfeil verändern? Was sagt das über die Reihenfolge von Sehen und Handeln?",
            "Kam der große Pfeil erst nach dem Muster, hat sich der Effekt (vielleicht) umgekehrt. Ist das eine Hemmung der vorbereiteten Antwort – oder wirkt das Muster selbst wie ein Pfeil in die Gegenrichtung? Wie könnte man das prüfen?",
            "Was müsste man zeigen, um zu sagen, der kleine Pfeil sei ‚unbewusst‘ verarbeitet worden? Reicht es, dass die Klasse ihn im Mittel kaum erkannt hat?"
        ]
    },
    // <<< b6:51
    // >>> b6:52
    prior_entry: {
        // the specification's library texts (lectureHallFit with the
        // literature check's change 1 and the planning value named as the
        // task's own assumption, LITERATURE-CHECK-W3 rule 7)
        studentAction: "Studierende sehen in jedem Durchgang zwei Kästchen; eines wird kurz markiert, dann erscheinen ein Kreis und ein Quadrat, 0 bis 133\u00a0ms nacheinander. In einem Teil geben sie an, welche Form zuerst kam (F oder J), im anderen, ob beide gleichzeitig kamen (F oder J); auf dem Handy tippen sie auf zwei Felder. Je Teil 4 Übungsdurchgänge mit Rückmeldung und 54 Durchgänge ohne; welcher Teil zuerst kommt, wechselt zwischen den Studierenden.",
        principle: "Zeitliche Reihenfolge und Gleichzeitigkeit kurz aufeinander folgender Ereignisse.",
        projectorOutput: "Der Anteil „markierte Form zuerst“ und der Anteil „gleichzeitig“ je Abstand als zwei Kurven; die Verschiebung der Reihenfolgeurteile zugunsten der markierten Form in ms mit 95-%-Intervall; darunter beide Verschiebungen je Person (Reihenfolge und Gleichzeitigkeit) mit blassen Einzellinien; daneben die Durchgänge nach Ergebnis.",
        lectureHallFit: "Plane 5–6 Minuten plus Besprechung ein (bei ausgeschöpften Antwortfenstern bis etwa 9). Laptops mit Tastatur (F, J) und Handys im Hochformat; ein Fenster von 336 × 370 CSS-Pixeln reicht, Handys im Querformat sind wegen der Browserleisten meist zu niedrig. Studierende sehen die Aufgabe als „Zuerst oder gleichzeitig?“; die Rolle der Markierung und der erwartete Effekt bleiben bis zur Freigabe verborgen, die Markierung wird vorab aber als zufällig angekündigt. Eigene Lehradaption des Prior-Entry-Paradigmas (Titchener, 1908; visuell mit peripherem Hinweis und einer Antwort nach der Form statt nach dem Ort wie bei Shore, Spence & Klein, 2001; Reihenfolge- und Gleichzeitigkeitsurteile im Vergleich z. B. Schneider & Bavelier, 2003): neun Abstände von −133 bis +133\u00a0ms in Schritten ganzer Bildwechsel, je Urteilsart 54 Durchgänge, die Reihenfolge der Teile ausbalanciert. Ausgewertet wird ohne Kurvenanpassung (Spearman-Kärber für die Reihenfolge, Schwerpunkt der ‚gleichzeitig‘-Antworten für die Gleichzeitigkeit). Unter der eigenen Planungsannahme einer Verschiebung um 20\u00a0ms (kein Literaturwert) zeigt eine Klasse ab etwa 15 auswertbaren Personen den Effekt im Reihenfolgeurteil meist; er kann auch kleiner ausfallen. Ob das Gleichzeitigkeitsurteil einen kleineren Wert liefert, bleibt in Klassen unter etwa 40 Personen oft offen. Kein Benchmark: Für genau dieses Design ist kein publizierter Vergleichswert bekannt.",
        resultHint: "In jedem Durchgang wurde kurz vor den Formen eines der Kästchen markiert – zufällig und ohne Hinweis auf die Reihenfolge. Deine Werte sagen, um wie viele Millisekunden deine Urteile zugunsten der markierten Form verschoben waren: Ein positiver Wert heißt, die markierte Form musste etwas später kommen, damit beide etwa gleich oft als erste gewählt wurden bzw. im Mittel als gleichzeitig galten. Nach dem Prinzip ‚Prior Entry‘ wird Beachtetes etwas früher wahrgenommen, und die Markierung zieht die Aufmerksamkeit kurz auf ihr Kästchen. Sie kann ihren Ort aber auch nur kurz empfindlicher machen, und im Reihenfolgeurteil kann eine Neigung mitspielen, im Zweifel die markierte Form zu nennen; das Gleichzeitigkeitsurteil ist dafür weniger anfällig. Beide Urteile beruhen auf verschiedenen Entscheidungen und können deshalb verschiedene Werte liefern; bei einer einzelnen Person liegt ein Unterschied aber meist am Zufall der wenigen Durchgänge. Der Wert beschreibt diese Runde, keine Fähigkeit.",
        teachingNote: "Die Aufgabe untersucht Prior Entry: Die Form im kurz markierten Kästchen wird oft eher als erste gewählt – sie muss etwas später kommen, damit beide Formen gleich oft als erste gelten –, obwohl die Markierung die Reihenfolge nicht vorhersagt und beide Urteile dieselben Bilder sehen. Weil nach der Form gefragt wird und nicht nach der Seite (wie bei Shore, Spence & Klein, 2001), kann die Markierung die Antworttaste nicht systematisch zugunsten der markierten Form anstoßen; eine Neigung, im Zweifel die markierte Form zu nennen, bleibt im Reihenfolgeurteil aber möglich. Das Gleichzeitigkeitsurteil ist dafür weniger anfällig, folgt aber eigenen Kriterien, und bei breiten Gleichzeitigkeitsfenstern wird sein Wert zur 0 gezogen; ein kleinerer Gleichzeitigkeitswert belegt deshalb noch keine Entscheidungsneigung. Ob Aufmerksamkeit die Wahrnehmung beschleunigt, die Markierung ihren Ort nur kurz sensorisch bahnt oder nur das Urteil verschoben ist, kann eine einzelne Klasse nicht entscheiden.",
        discussionQuestions: [
            "Falls die markierte Form in eurer Klasse öfter als erste genannt wurde: Woran könnte das liegen, obwohl die Markierung nicht vorhersagte, welche Form zuerst kommt – und wie könnte man prüfen, ob das am Sehen liegt oder an einer Neigung, im Zweifel die markierte Form zu nennen?",
            "Unterschieden sich die beiden Schätzungen in eurer Klasse? Warum könnten sie sich unterscheiden, obwohl dieselben Bilder gezeigt wurden – und warum zeigt eine einzelne Klasse einen kleinen Unterschied oft nicht?",
            "Beschleunigt die Aufmerksamkeit die beachtete Form, oder verzögert sie die andere? Was bräuchte man, um das zu unterscheiden?"
        ]
    },
    // <<< b6:52
    // >>> b6:53
    counting_bounces: {
        studentAction: "Studierende sehen ein graues Feld mit vier weißen und vier schwarzen Formen, die sich auf geknickten Bahnen bewegen und von den Rändern abprallen. In drei Runden von 15 Sekunden zählen sie still, wie oft die Formen ihrer Farbe den Rand berühren, und geben die Zahl ein; welche Farbe sie zählen, teilt der Server in Zweierblöcken zu. In Runde 3 zieht unangekündigt ein schwarzes Kreuz durch die Mitte; danach geben sie an, ob ihnen etwas Neues aufgefallen ist, und wählen dessen Form aus vier Formen. In Runde 4 schauen sie ohne Zählaufgabe zu und sagen, was sie gesehen haben; zum Schluss sagen sie, ob sie solche Aufgaben schon kannten.",
        principle: "Bewegte Formen beobachten und mitzählen.",
        projectorOutput: "Nach der Freigabe zeigt der Projektor als große Zahl den Unterschied im Anteil „Kreuz bemerkt“ zwischen den Gruppen „schwarz gezählt“ und „weiß gezählt“ in Prozentpunkten, darunter beide Anteile als Balken mit Wilson-Intervall und den Satz zur Richtung. Der Anteil „Weiß gezählt“ ist die klassische Bedingung der Unaufmerksamkeitsblindheit, denn dort gleicht das Kreuz den ignorierten Formen. Daneben steht eine Tabelle je Gruppe (zugeteilt, abgeschlossen, im Vergleich, „Ja“ gesagt, Kreuz gewählt, Runde 4 ohne Zählen, Vorkenntnis); darunter Zeilen zum 95-%-Intervall des Unterschieds, zum selben Unterschied über alle, auch mit Vorkenntnis, und zu Runde 4 und Vorkenntnis. Das Fenster „Runde 3 zeigen“ spielt eine Beispielrunde mit dem Kreuz ab, auf Wunsch mit Markierung. Das Dashboard zeigt zusätzlich den Anteil beider Gruppen zusammen, die Antwortmuster nach Runde 3 und den Methodenblock mit den Gründen, aus denen Durchgänge nicht im Vergleich sind. Keine persönliche Diagnose.",
        lectureHallFit: "Plane 3–5 Minuten plus Besprechung ein; Laptops und Handys im Hochformat, kein Ton. Fenster unter 340 × 460 CSS-px (320-px-Handys, quer gehaltene Handys) erhalten den Hinweis, das Fenster zu vergrößern oder das Gerät zu drehen. Starte die Aufgabe, bevor Aufmerksamkeit oder Unaufmerksamkeitsblindheit in der Veranstaltung vorkommt, und zeige vorher kein Gorilla-Video; zeige dem Raum bis zur Auflösung nur die Projektoransicht, nie das Dashboard, dessen Titel den Effekt nennt. Lege die Sitzung an, lass alle im Warteraum beitreten und starte dann, damit alle zugleich beginnen; bitte um Stille, denn ein Ausruf in der Reihe verrät das Kreuz allen, die Runde 3 noch vor sich haben. Studierende sehen die Aufgabe als „Abpraller zählen“; das Kreuz, der Name und die zwei Gruppen bleiben bis zur Freigabe verborgen. Gib die Ergebnisse frei, sobald „fertig“ gleich „gestartet“ ist (die Freigabe beendet die Datenerhebung), und löse in derselben Veranstaltung auf: Sag, was in Runde 3 passierte, und zeige „Runde 3 zeigen“ – ohne Freigabe sehen die Studierenden die Auflösung nicht. Die Anzeige folgt der von Most et al. (2001); dort bemerkten das Kreuz meist die, die die Formen in seiner Farbe zählten, und übersahen es meist die, die die andere Farbe zählten. Die Hälfte der Klasse zählt die eine, die Hälfte die andere Farbe. Nicht im Vergleich steht ein Durchgang, wenn das Gerät die Aufgabe schon gezeigt hatte (auch auf gemeinsam genutzten Geräten), wenn Runde 3 nach dem Erscheinen des Kreuzes nicht ungestört lief, wenn die Aufgabe vor dem Ende der Fragen zu Runde 3 beendet wurde, wenn in Runde 4 eine andere Antwort als das Kreuz kam, wenn die Zahl in Runde 3 mehr als 50 % danebenlag, wenn die Frage danach fehlt oder wenn die Person solche Aufgaben nach eigener Angabe schon kannte; eine Zeile zeigt den Unterschied auch über alle.",
        // the specification's binding result hint
        resultHint: "In Runde 3 zog ein schwarzes Kreuz 5 Sekunden lang durch die Mitte des Feldes. Ein gut sichtbares, unerwartetes Objekt zu übersehen, während man mit etwas anderem beschäftigt ist, nennt man Unaufmerksamkeitsblindheit. Wie oft das passiert, hängt davon ab, worauf man achtet: Wer Formen einer anderen Farbe zählt, übersieht so etwas meist häufiger als wer Formen in der Farbe des Objekts zählt. Ob du das Kreuz bemerkt hast, sagt kaum etwas über deine Aufmerksamkeit im Alltag oder deine Fähigkeiten aus.",
        // LITERATURE-CHECK-W2, 53, "Must change" 3: the round-4 and prior-knowledge rules are the task's own
        teachingNote: "In Runde 3 zog ein schwarzes Kreuz fünf Sekunden lang durch die Mitte des Feldes; typischerweise übersehen es vor allem diejenigen, die die weißen Formen zählen, denn was man bemerkt, hängt von der Aufmerksamkeitseinstellung ab, und das Kreuz gleicht den Formen, die sie absichtlich nicht beachten (Most et al., 2001; Most et al., 2005). Der Anteil „Weiß gezählt“ ist deshalb die klassische Bedingung der Unaufmerksamkeitsblindheit, „Schwarz gezählt“ die Gegenprobe, und Runde 4 zeigt, dass das Kreuz ohne Zählaufgabe gut zu sehen ist. Personen, die in Runde 4 eine andere Antwort als das Kreuz gaben oder solche Aufgaben schon kannten, zählen nicht mit: Wer solche Vorführungen kennt, rechnet mit einem Eindringling und bemerkt das Kreuz wahrscheinlich häufiger; andere unerwartete Veränderungen bemerkte man in Simons (2010) dadurch nicht besser. „Bemerkt“ heißt „Ja“ und danach das Kreuz gewählt; ein „Nein“ mit Kreuz kann geraten sein, und ob Übersehenes nicht wahrgenommen oder sofort vergessen wurde, ist umstritten (Wolfe, 1999; Ward & Scholl, 2015). Ob jemand das Kreuz bemerkt, sagt kaum etwas über seine Fähigkeiten aus (Kreitz et al., 2015). Bis zur Auflösung gehört nur die Projektoransicht an die Wand, denn Titel und Ergebnisse dieses Dashboards nennen den Effekt.",
        discussionQuestions: [
            "Das Kreuz zog fünf Sekunden lang durch die Mitte des Feldes. Wie viele haben es übersehen, und unterschieden sich die beiden Gruppen? Was erwartet die Literatur, und woran könnte es liegen, wenn eure Klasse davon abweicht?",
            "Haben diejenigen, die das Kreuz übersehen haben, es gar nicht wahrgenommen oder nur sofort wieder vergessen? Wählten die, die „Nein“ sagten, das Kreuz häufiger als in einem von vier Fällen – und wie könnte man die Frage mit einer anderen Frage oder einem anderen Ablauf prüfen?",
            "Wo kann Unaufmerksamkeitsblindheit im Alltag oder im Beruf folgenreich sein (Straßenverkehr, Handy beim Gehen, Befunde auf Röntgenbildern) – und schützt es, das Phänomen zu kennen?"
        ]
    },
    // <<< b6:53
    // >>> b6:54
    change_blindness: {
        // the specification's library texts, verbatim (lectureHallFit with
        // the literature check's change 1: no benchmark "is known")
        studentAction: "Studierende sehen zwölf eigene gezeichnete Alltagsszenen, die jeweils mit einer zweiten Fassung abwechseln, in der ein Gegenstand fehlt – bei sechs Szenen mit einer kurzen grauen Fläche dazwischen (300\u00a0ms Bild, 100\u00a0ms grau), bei sechs direkt (400\u00a0ms je Fassung). Sobald sie die Veränderung sehen, drücken sie „Gefunden“ (Knopf oder Leertaste) und wählen das Feld der Veränderung in einem Raster aus 4 × 3 Feldern; ein Versuch, höchstens 30\u00a0s je Bild, danach wird die Veränderung gezeigt. Vorher 2 Übungsbilder.",
        principle: "Eine Veränderung in einem Bild suchen.",
        projectorOutput: "Nach der Freigabe: die Suchzeit ohne und mit Leerbild (Median je Person, Klassenmittel mit 95-%-Intervallen) auf einer festen Achse von 0 bis 30\u00a0s mit einer blassen Linie je Person; der Hauptwert ist die Differenz mit minus ohne Leerbild in Sekunden mit 95-%-t-Intervall. Darunter die Suchzeiten für zentrale Objekte und Nebensachen in beiden Bedingungen (beschreibend), daneben die Bilder nach Ergebnis (gefunden, falsches Feld, nicht gefunden, technisch). Über „Szenen ansehen“ zeigt der Beamer alle zwölf Szenen, nach zentralen Objekten und Nebensachen geordnet, mit markierter Veränderung und den Klassenwerten je Szene; jede Szene lässt sich mit und ohne Leerbild vorführen.",
        lectureHallFit: "Plane 3–5 Minuten plus Besprechung ein (wenn viele Bilder bis zum Zeitlimit laufen, bis etwa 8). Laptops und Handys im Hochformat; das Bild passt sich einmal vor dem Start einer festen Größenleiter an (320–640 CSS-Pixel breit), Handys im Querformat sind zu niedrig. Lass alle leise und jede Person für sich arbeiten: Die Rückmeldung zeigt nach jedem Bild die Lösung, und alle sehen dieselben zwölf Szenen. Bitte nichts verraten, bis alle fertig sind. Studierende sehen die Aufgabe als „Was verändert sich?“; dass nur die Hälfte der Bilder flackert und dass das verglichen wird, bleibt bis zur Freigabe verborgen. Die Bilder flackern mit grauer Fläche etwa zweieinhalbmal pro Sekunde und immer unter der Grenze von drei Blitzen pro Sekunde der WCAG 2.2; ein Hinweis vor dem Start bietet das Überspringen an, und „Aufgabe beenden“ stoppt das Flackern sofort. Ein Gerät, das die Szenen schon gesehen hat, auch auf /try, zählt als Wiederholung: Gib die Aufgabe nicht vorher zum Ausprobieren frei. Eigene Lehradaption des Flicker-Paradigmas nach Rensink, O'Regan und Clark (1997) mit zwölf eigenen Zeichnungen statt Fotos, einfacher statt doppelter Bildfolge, einer Kontrollbedingung ohne Leerbild bei gleichem Wechseltakt und einer Ortsangabe in einem Raster statt mündlicher Beschreibung; jede Szene erscheint bei der Hälfte der Klasse mit und bei der anderen ohne Leerbild. Erwartet wird ein großer Unterschied mit gegenüber ohne Leerbild, der meist schon ab etwa 8–10 auswertbaren Personen klar sein sollte (Planungsannahme bis zum Pilot); der Vergleich zentraler Objekte mit Nebensachen hat abgeglichene Lagen im Bild, beruht aber auf denselben sechs plus sechs eigenen Zeichnungen und ist beschreibend (Überblick: Simons & Rensink, 2005). Kein Benchmark: Für dieses Design ist kein publizierter Vergleichswert bekannt.",
        // the specification's binding result hint
        resultHint: "In jedem Bild verschwand ein Gegenstand und erschien wieder. Ohne Leerbild – ohne die kurze graue Fläche zwischen den beiden Fassungen – blitzt genau an dieser Stelle etwas auf, und das zieht den Blick sofort dorthin; deshalb ging die Suche dann meist schnell. Mit Leerbild flackert das ganze Bild, das Signal an der einen Stelle geht unter, und man muss die Dinge nacheinander prüfen: Die Veränderung bleibt oft viele Sekunden unbemerkt, obwohl sie deutlich zu sehen ist, sobald man sie einmal bemerkt hat. Das heißt Veränderungsblindheit; sie ist kein persönlicher Fehler, sondern der Normalfall. Veränderungen an Dingen, die für die Szene wichtig sind, werden oft schneller gefunden als an Nebensachen; dein Vergleich dazu beruht auf nur je drei Bildern und ist nur ein grober Hinweis. Dein Unterschied ist der Median deiner Suchzeiten mit minus ohne Leerbild; ein nicht oder am falschen Ort gefundenes Bild zählt mit 30\u00a0s. Ein einzelner Wert schwankt; er beschreibt diese Runde, keine Fähigkeit.",
        teachingNote: "Das Flicker-Paradigma (Rensink, O'Regan & Clark, 1997) macht Veränderungsblindheit sichtbar: Liegt zwischen dem Original und der veränderten Fassung kurz eine graue Fläche, braucht die Suche nach einer deutlich sichtbaren Veränderung oft viele Wechsel; ohne Unterbrechung springt dieselbe Veränderung fast sofort ins Auge. Die übliche Deutung: Ohne Leerbild zieht das örtliche Bewegungs- und Helligkeitssignal an der Stelle der Veränderung die Aufmerksamkeit an; das Leerbild erzeugt solche Signale überall und überdeckt es, sodass eine Veränderung erst bemerkt wird, wenn die Aufmerksamkeit gerade auf dem Objekt liegt. Wer in derselben Sitzung „Veränderungsentdeckung (Arbeitsgedächtnis)“ zeigt, kann beide verbinden: Beide zeigen dieselbe Grenze, denn über eine kurze Unterbrechung hinweg bleiben nur wenige Objekte erhalten – die Veränderungsentdeckung misst diese Grenze mit 2 bis 6 Quadraten (die Leistung sinkt mit der Anzahl), und in einer Szene mit vielen Objekten muss die Aufmerksamkeit deshalb die Objekte über viele Wechsel nacheinander prüfen. Der Vergleich zentraler Objekte mit Nebensachen beruht auf zwölf eigenen, nicht normierten Zeichnungen mit abgeglichener Lage im Bild; er ist beschreibend.",
        discussionQuestions: [
            "Ohne Leerbild war die Veränderung meist sofort zu sehen, mit Leerbild oft erst nach vielen Wechseln – obwohl es dieselbe Veränderung war. Was macht die kurze graue Fläche mit dem Signal, das uns sonst auf eine Veränderung aufmerksam macht?",
            "Vergleicht die Suchzeiten für zentrale Objekte und Nebensachen. Falls zentrale schneller gefunden wurden: Liegt das an ihrer Bedeutung für die Szene, an ihrer Auffälligkeit oder an den zwölf einzelnen Zeichnungen – und wie könnte man das trennen?",
            "Was können wir aus Veränderungsblindheit über unsere Repräsentation einer Szene schließen – und was nicht?"
        ]
    },
    // <<< b6:54
    // >>> b6:55
    snarc: {
        // the specification's library texts, verbatim (lectureHallFit and
        // teachingNote with the literature check's changes 1, 2 and 5)
        studentAction: "Studierende sehen 160 einzelne Ziffern (1 bis 9 ohne 5) und entscheiden jeweils so schnell wie möglich, ob die Ziffer gerade oder ungerade ist: am Laptop mit F (links) und J (rechts), am Handy im Hochformat mit beiden Daumen auf zwei Feldern. Nach der Hälfte wechselt die Seitenzuordnung; vor jeder Hälfte stehen 8 Übungsdurchgänge mit Rückmeldung.",
        principle: "Schnelle Entscheidungen über Ziffern.",
        projectorOutput: "Die mittlere SNARC-Steigung (Änderung der Rechts-minus-links-Differenz je Zahlenschritt) mit 95-%-Intervall, die persönlichen Steigungen als Punktreihe und die mittlere Rechts-minus-links-Differenz je Ziffer; daneben die Durchgänge nach Ergebnis je Zuordnung.",
        lectureHallFit: "Plane 4–6 Minuten plus Besprechung ein (bei ausgeschöpften Zeitfenstern bis etwa 9, mit Instruktion 10). Laptops mit Tastatur (F und J) und Handys im Hochformat mit zwei Daumen; ein Fenster von 336 × 328 CSS-Pixeln reicht, Handys im Querformat sind meist zu niedrig. Studierende sehen die Aufgabe als „Gerade oder ungerade?“; dass die Größe der Zahlen ausgewertet wird, bleibt bis zur Freigabe verborgen. Bitte Laptop-Nutzende, die Tasten statt der Maus zu verwenden: Überwiegend mit Maus oder Stift beantwortete Durchläufe zählen nicht. Eigene Lehradaption des Paritätsparadigmas von Dehaene, Bossini und Giraux (1993) mit der Steigungsauswertung nach Fias et al. (1996): 10 Durchgänge je Ziffer und Seite, für den Hörsaal kurz gehalten. Der Effekt ist klein; erst ab etwa 30 Personen liegt das 95-%-Intervall meist ganz unter null (eigene Planungssimulation). Kein Benchmark: Für genau dieses Design ist kein publizierter Vergleichswert bekannt.",
        resultHint: "Für jede Ziffer wurde verglichen, wie schnell du mit der rechten und mit der linken Seite geantwortet hast (Median rechts minus Median links). Die Steigung sagt, wie sich dieser Unterschied ändert, wenn die Zahl um 1 größer wird. Ein negativer Wert heißt: Je größer die Zahl, desto mehr holte die rechte Seite gegenüber der linken auf – kleine Zahlen liefen im Vergleich eher links, große im Vergleich eher rechts schneller –, obwohl die Größe für die Aufgabe keine Rolle spielte. Ob du insgesamt links oder rechts schneller warst, spielt für die Steigung keine Rolle. Dieses Muster heißt SNARC-Effekt (Spatial-Numerical Association of Response Codes). Erklärt wird es mit einem inneren Zahlenstrahl von links nach rechts, mit zusammengehörigen Kategorien („klein“ und „links“, „groß“ und „rechts“) oder mit der Reihenfolge im Arbeitsgedächtnis. Wie deutlich und in welche Richtung sich das Muster zeigt, hängt auch mit Lese- und Zählgewohnheiten zusammen. Ein einzelner Wert aus einer Runde ist sehr unsicher; das Klassenmittel ist verlässlicher. Der Wert beschreibt diese Runde, keine Rechenfähigkeit.",
        teachingNote: "Die Aufgabe zeigt den SNARC-Effekt: Obwohl nur die Parität zählt, beeinflusst die Größe der Zahl, welche Seite schneller antwortet – im Vergleich kleine Zahlen links, große rechts, gemessen als negative Steigung der Rechts-minus-links-Differenz über die Ziffern (Dehaene, Bossini & Giraux, 1993; Auswertung nach Fias et al., 1996). Der Effekt ist im Mittel verlässlich, aber klein: Einzelne Steigungen schwanken stark, viele Personen zeigen zufällig die umgekehrte Richtung, und unter etwa 20 Personen schließt das Intervall die Null oft ein. Wie deutlich und in welche Richtung sich der Effekt zeigt, hängt mit Lese- und Zählgewohnheiten zusammen (Shaki, Fischer & Petrusic, 2009; Fischer, 2008), und er lässt sich durch den Kontext verschieben; ob ein mentaler Zahlenstrahl, zusammengehörige Kategorien wie „klein–links“ oder die Reihenfolge im Arbeitsgedächtnis dahinterstehen, kann eine Klasse nicht entscheiden.",
        discussionQuestions: [
            "Für die Entscheidung gerade oder ungerade war die Größe der Zahl unwichtig. Warum kann sie trotzdem beeinflussen, welche Seite schneller ist (in eurer Klasse oder in der Literatur) – und was spricht für einen ‚mentalen Zahlenstrahl‘, was für andere Erklärungen?",
            "Würde der Effekt bei Menschen, die von rechts nach links lesen, genauso aussehen? Und hängt er an der Hand oder an der Seite – wie könnte man das prüfen?",
            "Die persönlichen Steigungen streuen stark: Viele zeigen die umgekehrte Richtung, auch wenn das Mittel einer Gruppe negativ ist. Was heißt das für Aussagen über einzelne Personen – etwa ‚Wer einen starken SNARC-Effekt hat, kann besser rechnen‘?"
        ]
    },
    // <<< b6:55
    visual_foraging: {
        studentAction: "Studierende sehen ein schwarzes Feld mit 60 farbigen Formen und tippen oder klicken so schnell wie möglich alle Ziele an; ein Ziel verschwindet dabei, und wer eine andere Form erwischt, beendet das Feld (es wird ersetzt, höchstens zweimal pro Teil). Zwei Teile in ausgeglichener Reihenfolge: Ziele, die sich nur durch die Farbe von den anderen Formen unterscheiden (Kreise in zwei Farben zwischen Kreisen in zwei anderen Farben), und Ziele, die erst durch Farbe und Form zusammen bestimmt sind (zum Beispiel blaue Quadrate und gelbe Kreise zwischen blauen Kreisen und gelben Quadraten). Jeder Teil hat ein Übungsfeld mit 20 Formen und 4 gewertete Felder mit je 30 Zielen (einstellbar: 4 bis 10).",
        principle: "Ziele aus einem Feld mit Formen einsammeln.",
        projectorOutput: "Nach der Freigabe: die mittlere Zahl der Läufe pro Feld in beiden Teilen (ein Lauf ist eine Folge von Zielen derselben Sorte hintereinander), das Wertepaar jeder Person als blasse Linie, eine Linie bei den 16 Läufen einer zufälligen Reihenfolge und als Hauptwert die Differenz Farbe minus Farbe-und-Form mit 95-%-t-Intervall. Karten zeigen Zeit und Weg pro Feld in beiden Teilen und die Felder, die mit einer falschen Form endeten; eine Tabelle zählt die Felder nach ihrem Ende.",
        lectureHallFit: "Plane etwa 3 Minuten bei 4 Feldern pro Teil ein (etwa 6 bei 10), dazu die Besprechung. Handys im Hochformat, Tablets und Laptops mit Maus oder Touchpad; das Feld ist fest 288 × 480 CSS-Pixel groß und muss ganz zu sehen sein. Bitte alle, für sich und so schnell wie möglich zu arbeiten, ohne eine falsche Form zu erwischen. Studierende sehen die Aufgabe als „Ziele einsammeln“; dass die Reihenfolge ihrer Tipps und Klicks ausgewertet wird, bleibt bis zur Freigabe verborgen. Eine Lehradaption der iPad-Foraging-Aufgabe von Kristjánsson, Jóhannesson und Thornton (2014): 60 Formen pro Feld statt 80, 4 gewertete Felder pro Teil statt 20, höchstens zwei Ersatzfelder pro Teil, Handys und Mäuse statt eines iPads und eine Palette, die auch bei Farbsehschwäche funktioniert (Blau, Gelb, Hellblau, Orange), statt Rot, Grün, Blau und Gelb. Erwartet werden viele kurze Läufe bei Zielen nach Farbe, etwa 12 bis 14 pro Feld und damit etwas unter einer zufälligen Reihenfolge (16), und meist zwei lange Läufe bei Zielen nach Farbe und Form, um den Preis eines längeren Wegs und von mehr Zeit. Im Original war der Unterschied sehr groß; er sollte meist schon ab etwa 8–10 auswertbaren Personen klar sein (Planungsannahme bis zum Pilot). Im Original wechselten 4 von 16 Personen im Konjunktionsteil genauso oft wie im Merkmalsteil; rechne in jeder Klasse mit einigen solchen Personen. Kein Benchmark: Die Zahlen des Originals beruhen auf 40 Zielen pro Feld auf einem iPad.",
        resultHint: "In beiden Teilen hast du zwei Sorten von Zielen eingesammelt. Hier zählt die Reihenfolge, in der du sie genommen hast: Ein Lauf ist eine Folge von Zielen derselben Sorte hintereinander. Unterscheiden sich die Ziele nur durch die Farbe von den anderen Formen, wechseln die meisten frei zwischen beiden Sorten und nehmen einfach das nächste Ziel; das ergibt viele kurze Läufe, meist etwas weniger als bei einer zufälligen Reihenfolge (16). Ist ein Ziel erst durch Farbe und Form zusammen bestimmt, sammeln die meisten zuerst alle Ziele der einen Sorte und dann alle der anderen: zwei lange Läufe, obwohl der Weg über das Feld dadurch länger wird. Die übliche Erklärung: So ein Ziel zu finden braucht Aufmerksamkeit, und zwei solche Suchvorlagen gleichzeitig im Kopf zu halten ist schwer, also bleibt man bei einer Sorte. Tiere, die gut getarnte Nahrung suchen, zeigen dasselbe Muster. Manche Menschen wechseln in beiden Teilen gleich oft; das ist ein bekannter Unterschied zwischen Personen und kein Fehler. Deine Zahlen beschreiben diese Runde, keine Fähigkeit.",
        teachingNote: "Kristjánsson, Jóhannesson und Thornton (2014) haben eine klassische Beobachtung aus der Nahrungssuche von Tieren auf die menschliche Aufmerksamkeit übertragen: Ist Nahrung leicht zu sehen, nehmen Räuber die verfügbaren Sorten bunt gemischt; ist sie schwer zu entdecken, nehmen sie eine Sorte in langen Läufen und lassen die andere eine Weile liegen. Die Tierliteratur erklärt das mit einer Grenze der Aufmerksamkeit: Ein Suchbild für getarnte Beute lässt sich nur für eine Sorte zugleich halten. In der Aufgabe springen die beiden Zielsorten entweder durch ihre Farbe ins Auge (Merkmalsteil) oder sie brauchen Farbe und Form zusammen (Konjunktionsteil), die klassische Unterscheidung der visuellen Suche (Treisman & Gelade, 1980). Bei Merkmalszielen lag die Zahl der Läufe bei rund 80 % einer zufälligen Reihenfolge; bei Konjunktionszielen sammelten die meisten Personen eine Sorte vollständig vor der anderen (zwei Läufe), legten einen längeren Weg zurück und brauchten länger. Eine Minderheit, im Original 4 von 16, wechselte im Konjunktionsteil so frei wie im Merkmalsteil; die Autoren sehen darin Personen, deren Kapazität für zwei Konjunktionsvorlagen zugleich reicht. Die Zahl der Läufe sagt also etwas über die Kosten des Wechselns zwischen Suchvorlagen, nicht über Tempo oder Genauigkeit. Läuft in derselben Sitzung auch „Visuelle Suche (Merkmal vs. Konjunktion)“, zeigt sich derselbe Gegensatz dort in den Reaktionszeiten.",
        discussionQuestions: [
            "Bei Zielen nach Farbe habt ihr vermutlich zwischen den beiden Sorten gewechselt, ohne es zu merken. Bei Zielen nach Farbe und Form haben die meisten erst eine Sorte abgeräumt. Was hat das Wechseln dort teuer gemacht, obwohl jedes Ziel genauso gut zu sehen war wie vorher?",
            "Eine Sorte vollständig einzusammeln bedeutet einen längeren Weg über das Feld. Warum kann ein längerer Weg trotzdem die bessere Strategie sein? Was würde ein Tier, das gut getarnte Nahrung sucht, dadurch gewinnen oder verlieren?",
            "Einige wechseln in beiden Teilen frei. Was könnte sie von den anderen unterscheiden, und wie ließe sich das prüfen?"
        ]
    },
}

// English texts German keeps as they are (technical terms, names); --report lists them as
// "identical by design" instead of "equal to English". Digits and single key letters count
// without being listed.
const identicalByDesign = [
    "Timeout (ms)",
    "Median RT (ms)",
    "Trials / Lag",
    "d-prime",
    "Signal",
    "Normal",
    "Inhibition of Return (IOR)",
    "Affect Misattribution Procedure (AMP)",
    "Trail Making"
]

module.exports = {
    categories: categoryTranslationsDe,
    configLabels: configLabelTranslationsDe,
    configDescriptions: configDescriptionTranslationsDe,
    configOptions: configOptionTranslationsDe,
    buttonLabels: buttonLabelTranslationsDe,
    distributions: distributionTranslationsDe,
    defaultMobileHints: defaultMobileHintsDe,
    meta: metaTranslationsDe,
    library: libraryTranslationsDe,
    identicalByDesign
}
