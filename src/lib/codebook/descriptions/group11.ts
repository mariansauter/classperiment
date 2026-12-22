// Column descriptions of the codebook, group 11 (v0.31.0). Same rules as
// columnDescriptions.ts: every description is written from the code that
// computes the value, `source` names that code, and tests/codebook.test.ts
// keeps version and fingerprint in step.

import type { ColumnDescription, TaskColumnDescriptions, Text } from "../descriptionHelpers"

// ---------------------------------------------------------------------------
// Collect the targets (visual_foraging)
// ---------------------------------------------------------------------------

const VF_ORDER: Text = {
    en: "The fields stand in the order of featEnds, separated by spaces.",
    de: "Die Felder stehen in der Reihenfolge von featEnds, durch Leerzeichen getrennt."
}

const VF_NONE: Text = {
    en: "Empty when no scored field of the part was shown.",
    de: "Leer, wenn kein gewertetes Feld des Teils gezeigt wurde."
}

const VF_FEW: Text = {
    en: "Empty with fewer than 2 complete fields in the part.",
    de: "Leer bei weniger als 2 vollständigen Feldern im Teil."
}

// the conjunction part's column: the same as the feature part's
function vfConj(name: string, unit?: ColumnDescription["unit"]): ColumnDescription {
    const text = {
        en: `The same as ${name} for the conjunction part (targets by colour and shape); lists in the order of conjEnds.`,
        de: `Dasselbe wie ${name} für den Konjunktionsteil (Ziele nach Farbe und Form); Listen in der Reihenfolge von conjEnds.`
    }
    return unit ? { ...text, unit } : text
}

export const GROUP_11_DESCRIPTIONS: Readonly<Record<string, TaskColumnDescriptions>> = {
    visual_foraging: {
        version: "1.0",
        source: { file: "visualForagingLogic.ts", functions: ["computeVisualForagingSummary", "partSummary", "scoreVfField", "vfRunsOf", "vfEndCodeOf", "vfCellCode", "listOf", "vfLocatePress", "vfItemCentre", "vfLookOf"], fingerprint: "023215c4" },
        columns: {
            firstPart: {
                en: "Which part came first: \"feature\" (targets by colour) or \"conjunction\" (targets by colour and shape). Assigned by the server in a session, drawn by the device on the try-out page. Empty when the run recorded none.",
                de: "Welcher Teil zuerst kam: \"feature\" (Ziele nach Farbe) oder \"conjunction\" (Ziele nach Farbe und Form). In einer Sitzung vom Server zugewiesen, auf der Ausprobierseite vom Gerät gezogen. Leer, wenn der Durchlauf nichts aufgezeichnet hat."
            },
            targetSet: {
                en: "Which shapes were the targets. \"A\": blue and yellow disks among light blue and orange disks in the feature part, blue squares and yellow disks among blue disks and yellow squares in the conjunction part. \"B\": the reverse in both parts. In the sequences (featSeq, conjSeq), \"A\" is the blue or light blue kind of target of the part and \"B\" the yellow or orange one. Empty when the run recorded none.",
                de: "Welche Formen die Ziele waren. \"A\": blaue und gelbe Kreise zwischen hellblauen und orangen Kreisen im Merkmalsteil, blaue Quadrate und gelbe Kreise zwischen blauen Kreisen und gelben Quadraten im Konjunktionsteil. \"B\": in beiden Teilen umgekehrt. In den Abfolgen (featSeq, conjSeq) ist \"A\" die blaue oder hellblaue Zielsorte des Teils und \"B\" die gelbe oder orange. Leer, wenn der Durchlauf nichts aufgezeichnet hat."
            },
            fieldsPerPart: {
                en: "The session's setting: the scored fields per part (4 to 10), without replacement fields.",
                de: "Die Einstellung der Sitzung: die gewerteten Felder pro Teil (4 bis 10), ohne Ersatzfelder.",
                unit: "count"
            },
            featEnds: {
                en: "How the scored fields of the feature part (targets by colour) ended, one letter per field in the order shown, without spaces: \"c\" complete (every target collected), \"e\" ended by a press on a shape that is not a target, \"t\" the 60 seconds of the field ran out, \"h\" the page was in the background, \"g\" the window width, the field or the orientation changed, \"z\" the zoom changed. A field ended by a wrong press is followed by a replacement field, at most twice per part, so the text can be up to two letters longer than the setting. Empty when no scored field of the part was shown.",
                de: "Wie die gewerteten Felder des Merkmalsteils (Ziele nach Farbe) endeten, ein Buchstabe pro Feld in der gezeigten Reihenfolge, ohne Leerzeichen: \"c\" vollständig (alle Ziele eingesammelt), \"e\" beendet durch einen Druck auf eine Form, die kein Ziel ist, \"t\" die 60 Sekunden des Feldes liefen ab, \"h\" die Seite war im Hintergrund, \"g\" Fensterbreite, Feld oder Ausrichtung änderten sich, \"z\" der Zoom änderte sich. Auf ein Feld, das mit einer falschen Form endete, folgt ein Ersatzfeld, höchstens zweimal pro Teil; der Text kann deshalb bis zu zwei Buchstaben länger sein als die Einstellung. Leer, wenn kein gewertetes Feld des Teils gezeigt wurde."
            },
            featRuns: {
                en: `The number of runs of each scored field of the feature part: a run is one or more presses on the same kind of target in a row, so a complete field with 30 targets has 2 to 30 runs. "-" for a field that is not complete. ${VF_ORDER.en} ${VF_NONE.en}`,
                de: `Die Zahl der Läufe jedes gewerteten Feldes des Merkmalsteils: Ein Lauf sind ein oder mehrere Drücke auf dieselbe Zielsorte hintereinander, ein vollständiges Feld mit 30 Zielen hat also 2 bis 30 Läufe. "-" für ein Feld, das nicht vollständig ist. ${VF_ORDER.de} ${VF_NONE.de}`
            },
            featTimesMs: {
                en: `The time from the onset of each scored field of the feature part to the press on its last target, in whole milliseconds. "-" for a field that is not complete. ${VF_ORDER.en} ${VF_NONE.en}`,
                de: `Die Zeit vom Erscheinen jedes gewerteten Feldes des Merkmalsteils bis zum Druck auf sein letztes Ziel, in ganzen Millisekunden. "-" für ein Feld, das nicht vollständig ist. ${VF_ORDER.de} ${VF_NONE.de}`
            },
            featPathPx: {
                en: `The way from target to target of each scored field of the feature part in whole CSS pixels: the sum of the straight distances between the centres of the targets pressed one after the other. "-" for a field that is not complete. ${VF_ORDER.en} ${VF_NONE.en}`,
                de: `Der Weg von Ziel zu Ziel jedes gewerteten Feldes des Merkmalsteils in ganzen CSS-Pixeln: die Summe der geraden Abstände zwischen den Mittelpunkten der nacheinander gedrückten Ziele. "-" für ein Feld, das nicht vollständig ist. ${VF_ORDER.de} ${VF_NONE.de}`
            },
            featSeq: {
                en: `The kinds of the targets collected in each scored field of the feature part, in the order of the presses: "A" and "B" are the two kinds of targets (see targetSet). An "x" at the end marks the wrong press that ended the field. ${VF_ORDER.en} ${VF_NONE.en}`,
                de: `Die Sorten der eingesammelten Ziele jedes gewerteten Feldes des Merkmalsteils in der Reihenfolge der Drücke: "A" und "B" sind die beiden Zielsorten (siehe targetSet). Ein "x" am Ende steht für den Druck auf eine falsche Form, der das Feld beendete. ${VF_ORDER.de} ${VF_NONE.de}`
            },
            featCells: {
                en: `The cells of the presses of featSeq, one character per press: 0 to 9, a to z and A to X stand for the cells 0 to 59, counted row by row from the top left of the field of 6 columns and 10 rows. The cell of a wrong press comes last. ${VF_ORDER.en} ${VF_NONE.en}`,
                de: `Die Zellen der Drücke von featSeq, ein Zeichen pro Druck: 0 bis 9, a bis z und A bis X stehen für die Zellen 0 bis 59, zeilenweise von oben links gezählt im Feld aus 6 Spalten und 10 Zeilen. Die Zelle eines Drucks auf eine falsche Form steht zuletzt. ${VF_ORDER.de} ${VF_NONE.de}`
            },
            featComplete: {
                en: "The number of complete scored fields of the feature part.",
                de: "Die Zahl der vollständigen gewerteten Felder des Merkmalsteils.",
                unit: "count"
            },
            featErrors: {
                en: "The number of scored fields of the feature part that a press on a shape that is not a target ended.",
                de: "Die Zahl der gewerteten Felder des Merkmalsteils, die mit einem Druck auf eine Form endeten, die kein Ziel ist.",
                unit: "count"
            },
            featMeanRuns: {
                en: `The mean number of runs (featRuns) over the complete fields of the feature part, two decimals. ${VF_FEW.en}`,
                de: `Die mittlere Zahl der Läufe (featRuns) über die vollständigen Felder des Merkmalsteils, zwei Nachkommastellen. ${VF_FEW.de}`
            },
            featMeanTimeMs: {
                en: `The mean of the times (featTimesMs) over the complete fields of the feature part, whole milliseconds. ${VF_FEW.en}`,
                de: `Der Mittelwert der Zeiten (featTimesMs) über die vollständigen Felder des Merkmalsteils, ganze Millisekunden. ${VF_FEW.de}`,
                unit: "ms"
            },
            featMeanPathPx: {
                en: `The mean of the ways (featPathPx) over the complete fields of the feature part, whole CSS pixels. ${VF_FEW.en}`,
                de: `Der Mittelwert der Wege (featPathPx) über die vollständigen Felder des Merkmalsteils, ganze CSS-Pixel. ${VF_FEW.de}`
            },
            conjEnds: vfConj("featEnds"),
            conjRuns: vfConj("featRuns"),
            conjTimesMs: vfConj("featTimesMs"),
            conjPathPx: vfConj("featPathPx"),
            conjSeq: vfConj("featSeq"),
            conjCells: vfConj("featCells"),
            conjComplete: vfConj("featComplete", "count"),
            conjErrors: vfConj("featErrors", "count"),
            conjMeanRuns: vfConj("featMeanRuns"),
            conjMeanTimeMs: vfConj("featMeanTimeMs", "ms"),
            conjMeanPathPx: vfConj("featMeanPathPx"),
            runsDiff: {
                en: "featMeanRuns minus conjMeanRuns, two decimals: positive when the feature part had more runs per field than the conjunction part. Empty unless both means exist.",
                de: "featMeanRuns minus conjMeanRuns, zwei Nachkommastellen: positiv, wenn der Merkmalsteil mehr Läufe pro Feld hatte als der Konjunktionsteil. Leer, wenn einer der beiden Mittelwerte fehlt."
            },
            practice: {
                en: "The practice fields (20 shapes, 10 targets): per part the end letters of its practice fields with the codes of featEnds (a practice field has 30 seconds; after a wrong press the practice is offered once more, which gives a second letter), as \"f:\" for the feature part and \"c:\" for the conjunction part, the part that came first first, for example \"f:ec c:c\". Empty when no practice field was reached.",
                de: "Die Übungsfelder (20 Formen, 10 Ziele): pro Teil die Endbuchstaben seiner Übungsfelder mit den Kürzeln von featEnds (ein Übungsfeld hat 30 Sekunden; nach einer falschen Form wird die Übung einmal wiederholt, das ergibt einen zweiten Buchstaben), als \"f:\" für den Merkmalsteil und \"c:\" für den Konjunktionsteil, der erste Teil zuerst, zum Beispiel \"f:ec c:c\". Leer, wenn kein Übungsfeld erreicht wurde."
            },
            seed: {
                en: "The random number from which every field of the run was generated; with generatorVersion and geometryVersion it reproduces them. Empty when the run recorded none.",
                de: "Die Zufallszahl, aus der alle Felder des Durchlaufs erzeugt wurden; mit generatorVersion und geometryVersion lassen sie sich wiederherstellen. Leer, wenn der Durchlauf keine aufgezeichnet hat."
            },
            generatorVersion: {
                en: "The rule that generated the fields: \"vf-gen-1\", a random arrangement with the same number of each of the four kinds of shapes (15 each in a scored field, 5 each in a practice field).",
                de: "Die Regel, nach der die Felder erzeugt wurden: \"vf-gen-1\", eine zufällige Anordnung mit gleich vielen Formen jeder der vier Sorten (je 15 in einem gewerteten Feld, je 5 in einem Übungsfeld)."
            },
            geometryVersion: {
                en: "The geometry that the cells of featCells and conjCells refer to: \"vf-geom-1\", 6 columns by 10 rows of cells 48 pixels apart, each shape up to 7 pixels beside and above or below the centre of its cell.",
                de: "Die Geometrie, auf die sich die Zellen von featCells und conjCells beziehen: \"vf-geom-1\", 6 Spalten mal 10 Zeilen mit Zellen im Abstand von 48 Pixeln, jede Form bis zu 7 Pixel neben und über oder unter der Mitte ihrer Zelle."
            },
            uiLanguage: {
                en: "The language of the app during the run, as a code such as \"en\" or \"de\". Empty when the run recorded none.",
                de: "Die Sprache der App während des Durchlaufs, als Kürzel wie \"en\" oder \"de\". Leer, wenn der Durchlauf keine aufgezeichnet hat."
            },
            viewport: {
                en: "The size of the browser window when the first scored field began, as \"width x height\" in CSS pixels, for example \"390x664\". Empty when no scored field was reached.",
                de: "Die Größe des Browserfensters zu Beginn des ersten gewerteten Feldes, als \"Breite x Höhe\" in CSS-Pixeln, zum Beispiel \"390x664\". Leer, wenn kein gewertetes Feld erreicht wurde."
            },
            devicePixelRatio: {
                en: "The device pixel ratio of the screen at the end of the first scored field that recorded one (else of a practice field), three decimals. Empty when none was recorded.",
                de: "Das Verhältnis von Geräte- zu CSS-Pixeln am Ende des ersten gewerteten Feldes, das eines aufgezeichnet hat (sonst eines Übungsfeldes), drei Nachkommastellen. Leer, wenn keines aufgezeichnet wurde."
            },
            stageLayout: {
                en: "How the scored fields were laid out: \"p\" with the status line below the field, \"l\" with it beside the field (a short window), \"pl\" fields of both kinds. Empty without a scored field.",
                de: "Wie die gewerteten Felder angeordnet waren: \"p\" mit der Statuszeile unter dem Feld, \"l\" mit ihr neben dem Feld (ein niedriges Fenster), \"pl\" Felder beider Art. Leer ohne gewertetes Feld."
            },
            inputs: {
                en: "The presses on the scored fields by input, as \"m\" mouse, \"t\" touch and \"p\" pen, each followed by its count, for example \"m0t246p0\". Every press counts, also beside the shapes and in fields that are not complete.",
                de: "Die Drücke auf die gewerteten Felder nach Eingabeart, als \"m\" Maus, \"t\" Berührung und \"p\" Stift, jeweils gefolgt von ihrer Anzahl, zum Beispiel \"m0t246p0\". Jeder Druck zählt, auch neben die Formen und in Feldern, die nicht vollständig sind."
            },
            outside: {
                en: "Presses on a scored field that belonged to no shape: further than 22 pixels from the centre of every shape still on the field. Over all scored fields; such a press changes nothing.",
                de: "Drücke auf ein gewertetes Feld, die zu keiner Form gehörten: weiter als 22 Pixel vom Mittelpunkt jeder Form, die noch auf dem Feld stand. Über alle gewerteten Felder; ein solcher Druck ändert nichts.",
                unit: "count"
            },
            outsideRunner: {
                en: "Presses on the task area outside the field while a scored field was on screen, over all scored fields.",
                de: "Drücke auf den Aufgabenbereich außerhalb des Feldes, während ein gewertetes Feld zu sehen war, über alle gewerteten Felder.",
                unit: "count"
            },
            blurCount: {
                en: "How often another window took the focus while a scored field was on screen, over all scored fields. Logged only: the field goes on.",
                de: "Wie oft ein anderes Fenster den Fokus bekam, während ein gewertetes Feld zu sehen war, über alle gewerteten Felder. Nur protokolliert: Das Feld läuft weiter.",
                unit: "count"
            },
            skipped: {
                en: "true when \"Skip task\" was chosen before the first scored field began (practice may have taken place), else false.",
                de: "true, wenn die Aufgabe übersprungen wurde, bevor das erste gewertete Feld begann (die Übung kann stattgefunden haben), sonst false."
            },
            endedEarly: {
                en: "true when \"Skip task\" was chosen after at least one scored field and before the last scored field of the second part was shown, else false.",
                de: "true, wenn die Aufgabe nach mindestens einem gewerteten Feld und vor dem letzten gewerteten Feld des zweiten Teils übersprungen wurde, sonst false."
            },
            repeat: {
                en: "true when this device had already begun a scored field of this task earlier in the same session run (for example before a reload); never on the try-out page. Such a run is kept apart from the class results.",
                de: "true, wenn dieses Gerät schon früher im selben Sitzungsdurchlauf ein gewertetes Feld dieser Aufgabe begonnen hatte (etwa vor einem Neuladen); auf der Ausprobierseite nie. Ein solcher Durchlauf wird von den Klassenergebnissen getrennt gehalten."
            },
            qualityExclude: {
                en: "The same as repeat: true for a repeated run, else false. No other rule excludes a run; the class result further needs at least 2 complete fields in each part.",
                de: "Dasselbe wie repeat: true bei einem wiederholten Durchlauf, sonst false. Keine andere Regel schließt einen Durchlauf aus; ins Klassenergebnis geht außerdem nur ein, wer in jedem Teil mindestens 2 vollständige Felder hat."
            },
            durationSec: {
                en: "Seconds from the start button of the first screen to the end of the run, one decimal. Empty when the task was skipped on the first screen.",
                de: "Sekunden vom Startknopf des ersten Bildschirms bis zum Ende des Durchlaufs, eine Nachkommastelle. Leer, wenn die Aufgabe auf dem ersten Bildschirm übersprungen wurde."
            },
            suspectCount: {
                en: "Always 0: this task does not check for too fast responses.",
                de: "Immer 0: Diese Aufgabe prüft nicht auf zu schnelle Antworten."
            },
            timeoutRate: {
                en: "Always 0: a field whose time ran out is counted in featEnds and conjEnds (\"t\"), not here.",
                de: "Immer 0: Ein Feld, dessen Zeit ablief, wird in featEnds und conjEnds gezählt (\"t\"), nicht hier."
            }
        }
    }
}
