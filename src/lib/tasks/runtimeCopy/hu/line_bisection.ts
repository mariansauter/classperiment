import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, "Markierung
// erfasst", "Keine Markierung erfasst", the practice hint "Klicke oder
// tippe direkt auf die Linie", the main part's introduction) in its
// du-form; the field and the lines carry no words.
export default {
    instructions: section({
        "Mark the Middle": "Jelöld meg a közepét",
        // the specification's instruction, verbatim
        "Mark the middle of the line as precisely as you can. Click or tap there once. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "Jelöld meg minél pontosabban a vonal közepét. Kattints vagy koppints oda egyszer. Minden vonalnál ugyanazt a kezedet és ugyanazt a beviteli módot használd. A becslésed számít; nem kell különösebben gyorsnak lenned.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds. Only your first click or tap on the line counts, and it cannot be corrected. In a classroom session, the explanation and results appear after the instructor releases them.": "Minden vonal előtt nyomd meg a „Mehet” gombot, és engedd el. Egy pillanattal később megjelenik a vonal, és legfeljebb 10 másodpercig látható. Csak az első kattintásod vagy koppintásod számít a vonalon, és nem javítható. Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        // 1.1: the adjustable marker (the default marking)
        "Mark the middle of the line as precisely as you can. Tap or click there; a marker appears. You can drag the marker or tap again to move it. Then choose “Confirm”. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "Jelöld meg minél pontosabban a vonal közepét. Koppints vagy kattints oda: megjelenik egy jelölő. A jelölőt elhúzhatod, vagy újabb koppintással áthelyezheted. Ezután válaszd a „Megerősítés” gombot. Minden vonalnál ugyanazt a kezedet és ugyanazt a beviteli módot használd. A becslésed számít; nem kell különösebben gyorsnak lenned.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds until your first tap or click. After that you have up to 20 seconds to confirm. In a classroom session, the explanation and results appear after the instructor releases them.": "Minden vonal előtt nyomd meg a „Mehet” gombot, és engedd el. Egy pillanattal később megjelenik a vonal, és az első koppintásodig vagy kattintásodig legfeljebb 10 másodpercig látható. Utána legfeljebb 20 másodperced van a megerősítésre. Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "4 practice lines, then 24 lines": "4 gyakorló vonal, aztán 24 vonal"
    }),
    runner: section({
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "Ehhez a feladathoz egér, érintőpad, érintőtoll vagy érintőképernyő kell.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Mark its middle with one click or tap. First 4 practice lines, then 24 lines.": "Minden vonal előtt nyomd meg a „Mehet” gombot, és engedd el. Egy pillanattal később megjelenik a vonal. Jelöld meg a közepét egyetlen kattintással vagy koppintással. Először 4 gyakorló vonal, aztán 24 vonal következik.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Tap or click its middle. A marker appears; you can move it, then choose “Confirm”. First 4 practice lines, then 24 lines.": "Minden vonal előtt nyomd meg a „Mehet” gombot, és engedd el. Egy pillanattal később megjelenik a vonal. Koppints vagy kattints a közepére. Megjelenik egy jelölő, amelyet még áthelyezhetsz; ezután válaszd a „Megerősítés” gombot. Először 4 gyakorló vonal, aztán 24 vonal következik.",
        "Start practice": "Gyakorlás indítása",
        "Skip task": "Feladat kihagyása",
        // the status line
        "Practice ": "Gyakorlás: ",
        " of 4": " / 4",
        "Line ": "Vonal: ",
        " of 24": " / 24",
        "Marking recorded": "Jelölés rögzítve",
        "No marking recorded": "Nincs rögzített jelölés",
        "Click or tap directly on the line": "Közvetlenül a vonalra kattints vagy koppints",
        "Scroll or zoom out until the whole grey field is visible, then press Ready again.": "Görgess vagy kicsinyíts, amíg az egész szürke mező látható nem lesz, majd nyomd meg újra a „Mehet” gombot.",
        // the field and its button (also the preview on the instructions page)
        "Task field": "Feladatmező",
        "Ready": "Mehet",
        // 1.1: the row below the field (the first practice line, then "Confirm")
        "Tap the line, move the marker if needed, then confirm.": "Koppints a vonalra, ha kell, helyezd át a jelölőt, majd erősítsd meg.",
        "Confirm": "Megerősítés",
        // the screens
        "Now 24 lines follow. There is no feedback on accuracy.": "Most 24 vonal következik. A pontosságról nem kapsz visszajelzést.",
        "Start": "Indítás",
        "The task paused because the window size, the zoom or the orientation changed while a line was shown. This line is not counted. Keep the device still and continue when you are ready.": "A feladat szünetel, mert megváltozott az ablak mérete, a nagyítás vagy a tájolás, miközben egy vonal látható volt. Ez a vonal nem számít. Tartsd mozdulatlanul az eszközt, és folytasd, ha készen állsz.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "A feladat szünetel, mert megváltozott az ablak mérete, a nagyítás vagy a tájolás. Tartsd mozdulatlanul az eszközt, és folytasd, ha készen állsz.",
        "The task paused because the page was in the background while a line was shown. This line is not counted. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került, miközben egy vonal látható volt. Ez a vonal nem számít. Folytasd, ha készen állsz.",
        "The task paused because the page was in the background. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került. Folytasd, ha készen állsz.",
        "Continue": "Tovább",
        "Done. Thank you.": "Kész. Köszönjük."
    }),
    summary: section({
        "Line bisection: midpoint and lateral bias": "Vonalfelezés: középpont és oldalirányú eltérés",
        "You skipped the task. Your participation is counted.": "Kihagytad a feladatot. A részvételed így is számít.",
        "Your mean deviation from the true middle:": "Az átlagos eltérésed a valódi középponttól:",
        "% of the line length": "% a vonal hosszához képest",
        "(a leftward deviation in this round).": "(ebben a fordulóban balra tértél el).",
        "(a rightward deviation in this round).": "(ebben a fordulóban jobbra tértél el).",
        "(no lateral deviation in this round).": "(ebben a fordulóban nem volt oldalirányú eltérés).",
        "This describes this run only. It shows neither neglect of one side of space nor any other neuropsychological characteristic.": "Ez csak a mostani válaszaidat írja le. Nem mutatja sem az egyik téroldal elhanyagolását (neglekt), sem más neuropszichológiai jellemzőt.",
        "No complete result for this run: for each combination of line length and position, at least 3 of 4 valid markings are needed, at least one of them after Ready on the left and one after Ready on the right.": "Most nincs teljes eredmény: a vonalhossz és a helyzet minden kombinációjához legalább 3 érvényes jelölés kell a 4-ből, ebből legalább egy a bal oldali és egy a jobb oldali „Mehet” gomb után.",
        "Signed deviation": "Előjeles eltérés",
        "of the line length; minus = left": "a vonalhosszhoz képest; mínusz = balra",
        "Absolute inaccuracy": "Abszolút pontatlanság",
        "of the line length, without direction": "a vonalhosszhoz képest, irány nélkül",
        "120 px lines": "120 px hosszú vonalak",
        "180 px lines": "180 px hosszú vonalak",
        "240 px lines": "240 px hosszú vonalak",
        "signed deviation": "előjeles eltérés",
        "Valid markings:": "Érvényes jelölések:",
        "of 24; no marking within 10 s:": "/ 24; 10 mp-en belül nem volt jelölés:",
        "; technically interrupted:": "; technikai okból megszakadt:",
        "The percentages refer to the length of each line on your screen; screen pixels are not centimetres.": "A százalékok az egyes vonalak hosszára vonatkoznak a te képernyődön; a képernyő képpontjai nem centiméterek."
    })
} satisfies TaskRuntimeCopyEntry
