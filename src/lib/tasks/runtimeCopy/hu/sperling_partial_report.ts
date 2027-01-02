import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, instruction, the sentence
// before the main part, the closing line, the instability sentence,
// "Weiß ich nicht", "Zeile bestätigen", "Aufgabe überspringen") in its
// du-form; the room sentence comes from the page's shared notice
// (pages.task.space). The letters of the field and of the pad are never
// translated (they are no keys here).
export default {
    instructions: section({
        "Letters at a Glance": "Betűk egy pillantásra",
        // v0.20.9: the letters per row and the time to answer follow the settings
        "Look at the middle. In a moment a field with three rows will appear very briefly. Remember as much as you can from the whole field. Only afterwards does an arrow show which row you should report. Enter its": "Nézz középre. Mindjárt egy pillanatra megjelenik egy háromsoros betűmező. Jegyezz meg minél többet az egész mezőből. Csak ezután mutatja meg egy nyíl, melyik sort kell megadnod. Írd be ennek a sornak a",
        "four letters": "négy betűjét",
        "three letters": "három betűjét",
        "from left to right. If you do not know one, choose “Don’t know”. Confirm your row; you have up to": "balról jobbra. Ha valamelyiket nem tudod, válaszd a „Nem tudom” gombot. Erősítsd meg a sort; erre legfeljebb",
        "seconds for this.": "másodperced van.",
        "Tap or click the letters on the letter pad, or type them on the keyboard: ? stands for “Don’t know”, Backspace deletes, Enter confirms. Tap a position to correct it.": "Koppints vagy kattints a betűkre a betűtáblán, vagy írd be őket a billentyűzeten: a ? jelentése „Nem tudom”, a Backspace billentyű töröl, az Enter billentyű megerősít. Ha javítani szeretnél, koppints az adott helyre.",
        "First, three examples in which the field stays visible, then 6 practice trials. In a classroom session, the explanation and results appear after the instructor releases them.": "Először három példa következik, amelyben a mező látható marad, majd 6 gyakorló próba. Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "3 examples, 6 practice trials, then 36 trials in 3 blocks": "3 példa, 6 gyakorló próba, majd 36 próba 3 blokkban"
    }),
    runner: section({
        // the start screen
        "Lay your device down so that it stays still, and keep the brightness and the display settings unchanged during the task.": "Tedd le az eszközödet, hogy ne mozduljon el, és a feladat közben ne változtass a fényerőn és a kijelző beállításain.",
        "First, three examples in which the field stays visible, then 6 practice trials and 36 trials in 3 blocks.": "Először három példa következik, amelyben a mező látható marad, majd 6 gyakorló próba és 36 próba 3 blokkban.",
        "Start the examples": "Példák indítása",
        "Skip task": "Feladat kihagyása",
        // the status line
        "Get ready …": "Készülj…",
        "Example ": "Példa: ",
        " of 3": " / 3",
        "Practice ": "Gyakorlás: ",
        " of 6": " / 6",
        "Block ": "Blokk: ",
        "Trial ": "Próba: ",
        " of 36": " / 36",
        // the examples
        "The arrow points to the top row. Enter its four letters from left to right, then confirm.": "A nyíl a felső sorra mutat. Írd be a négy betűjét balról jobbra, majd erősítsd meg.",
        "The arrow points to the middle row. Enter its four letters from left to right, then confirm.": "A nyíl a középső sorra mutat. Írd be a négy betűjét balról jobbra, majd erősítsd meg.",
        "The arrow points to the bottom row. Enter its four letters from left to right, then confirm.": "A nyíl az alsó sorra mutat. Írd be a négy betűjét balról jobbra, majd erősítsd meg.",
        // v0.20.9: rows of three letters
        "The arrow points to the top row. Enter its three letters from left to right, then confirm.": "A nyíl a felső sorra mutat. Írd be a három betűjét balról jobbra, majd erősítsd meg.",
        "The arrow points to the middle row. Enter its three letters from left to right, then confirm.": "A nyíl a középső sorra mutat. Írd be a három betűjét balról jobbra, majd erősítsd meg.",
        "The arrow points to the bottom row. Enter its three letters from left to right, then confirm.": "A nyíl az alsó sorra mutat. Írd be a három betűjét balról jobbra, majd erősítsd meg.",
        " of 3 letters in the right position.": " betű van a helyén a 3-ból.",
        "In the examples the field stays visible and there is no time limit. Later the field appears only very briefly, and the arrow follows afterwards.": "A példákban a mező látható marad, és nincs időkorlát. Később a mező csak nagyon rövid ideig látszik, és a nyíl csak utána jelenik meg.",
        " of 4 letters in the right position.": " betű van a helyén a 4-ből.",
        "Next": "Következő",
        // the queried row (the heading of the answer) and the answer positions
        "Top row": "Felső sor",
        "Middle row": "Középső sor",
        "Bottom row": "Alsó sor",
        "Answer positions": "Válaszhelyek",
        "Position ": "Hely: ",
        "empty": "üres",
        "right position": "a helyén van",
        "not right": "nincs a helyén",
        // the letter pad
        "Letter pad": "Betűtábla",
        "Don’t know": "Nem tudom",
        "Confirm row": "Sor megerősítése",
        // the practice feedback
        "Correct row": "A helyes sor",
        "Your answer": "A válaszod",
        // the screens
        "Now 6 practice trials follow with the real timing: the field appears only very briefly, then the arrow. After each trial you see the correct row and your answer for a moment.": "Most 6 gyakorló próba következik a valódi időzítéssel: a mező csak nagyon rövid ideig látszik, aztán jön a nyíl. Minden próba után egy pillanatra látod a helyes sort és a válaszodat.",
        "Start practice": "Gyakorlás indítása",
        "Now 36 trials follow. After each trial you enter only the marked row. During this round we do not show the correct answers.": "Most 36 próba következik. Minden próba után csak a megjelölt sort írd be. Közben nem mutatjuk meg a helyes válaszokat.",
        "Start": "Indítás",
        "Short break. Continue when you are ready.": "Rövid szünet. Folytasd, ha készen állsz.",
        "Continue": "Tovább",
        // the display check below 50 frames per second, and the instability sentence
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "A rövid megjelenítés most nem volt megbízható. Zárd be a többi aktív ablakot, vagy próbáld ki a feladatot egy másik eszközön.",
        "Turn off power-saving mode.": "Kapcsold ki az energiatakarékos módot.",
        "Try again": "Próbáld újra",
        "Skip today": "Ma kihagyom",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "A feladat szünetel, mert megváltozott az ablak mérete, a nagyítás vagy a tájolás. Tartsd mozdulatlanul az eszközt, és folytasd, ha készen állsz.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került. Ez a próba nem számít. Folytasd, ha készen állsz.",
        "The task paused because the page was in the background. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került. Folytasd, ha készen állsz.",
        "To continue, set the zoom back to how it was when this block began.": "A folytatáshoz állítsd vissza a nagyítást olyanra, amilyen a blokk elején volt.",
        // the specification's closing line
        "Done. The results can now be looked at together.": "Kész. Az eredmények most közösen megnézhetők."
    }),
    summary: section({
        "Sperling partial report: cue delay": "Sperling-féle részleges beszámolás: a jelzőinger késleltetése",
        "You skipped the task.": "Kihagytad a feladatot.",
        "Your participation is counted.": "A részvételed így is számít.",
        "Letters in the right position: with the immediate cue": "A helyükre írt betűk aránya azonnali nyílnál:",
        ", with the cue after 1 second": "; 1 másodperc után megjelenő nyílnál:",
        ". Your difference:": ". A különbséged:",
        "points. The values describe this run only.": "százalékpont. Az értékek csak a mostani válaszaidat írják le.",
        "The display showed fewer than 50 frames per second, so the brief field could not be shown reliably and the task ended early.": "A kijelző másodpercenként kevesebb mint 50 képkockát mutatott, ezért a rövid ideig látható mező nem jelent meg megbízhatóan, és a feladat idő előtt leállt.",
        "For a comparison, at least 12 technically valid trials with each cue time are needed, at least 3 of them for each row.": "Az összehasonlításhoz a nyíl mindkét időzítésénél legalább 12 technikailag érvényes próba kell, ezen belül soronként legalább 3.",
        "The task was ended early.": "A feladatot idő előtt leállítottad.",
        "Advantage of the immediate cue": "Az azonnali nyíl előnye",
        "points": "százalékpont",
        "immediately minus after 1 second": "azonnal mínusz 1 másodperc után",
        "Cue immediately": "Nyíl azonnal",
        "Cue after 1 second": "Nyíl 1 másodperc után",
        "letters in the right position; valid trials": "betűk a helyükön; érvényes próbák:",
        // the denominators: the main trials the run showed (fewer after an early end)
        " of ": " / ",
        "of": "összes próba:",
        "Technical failures": "Technikai hibák",
        "Letters in the right position per row (valid trials in brackets)": "A helyükre írt betűk aránya soronként (zárójelben az érvényes próbák)",
        "Row": "Sor",
        "Top row": "Felső sor",
        "Middle row": "Középső sor",
        "Bottom row": "Alsó sor",
        "Of your valid trials – deadline passed:": "Az érvényes próbáidon belül – lejárt az idő:",
        "; all positions empty:": "; minden hely üres:",
        // v0.20.9: the settings of the run, when they differ from the standard
        "Settings of this run: letters shown for": "A feladat beállításai: a betűk megjelenítési ideje",
        "ms;": "ms;",
        "letters per row;": "betű soronként;",
        "seconds to answer.": "másodperc a válaszra.",
        "; empty positions:": "; üres helyek:",
        "%; “Don’t know”:": "%; „Nem tudom”:",
        "A letter counts only at its original position.": "Egy betű csak az eredeti helyén számít."
    })
} satisfies TaskRuntimeCopyEntry
