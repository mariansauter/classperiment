import { section, type TaskRuntimeCopyEntry } from "../types"

// The German sentences of the specification (instruction, try-out,
// the screen before the main part, the start screen, the omission
// message, the feedback line) in its du-form; no number or colour name
// is shown during the task. The wheel's aria-valuetext is set by the
// runner in the page's language (not a localized attribute).
export default {
    instructions: section({
        "Colours in Memory": "Színek az emlékezetben",
        "Remember the colours and their positions. After a short pause, one position is highlighted. On the colour wheel, choose the colour that was there as precisely as you can, and confirm your choice. Accuracy matters more than speed. You have up to 8 seconds for this.": "Jegyezd meg a színeket és a helyüket. Rövid szünet után az egyik hely kiemelve jelenik meg. Válaszd ki a színkörön minél pontosabban azt a színt, amely ott volt, és erősítsd meg a választásodat. A pontosság fontosabb, mint a gyorsaság. A válaszra legfeljebb 8 másodperced van.",
        "First you try out the colour wheel, then you practise 6 times. In a classroom session, the explanation and results appear after the instructor releases them.": "Először kipróbálod a színkört, aztán 6 gyakorló próba következik. Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "1 try-out, 6 practice trials, then 48 trials in 2 blocks": "1 kipróbálás, 6 gyakorló próba, majd 48 próba 2 blokkban"
    }),
    runner: section({
        "For this task you need to be able to tell colours apart. You can skip the task.": "Ehhez a feladathoz meg kell tudnod különböztetni a színeket. A feladatot kihagyhatod.",
        "Start": "Indítás",
        "Skip task": "Feladat kihagyása",
        "Try out the colour wheel. Here the target colour stays visible. Click or tap the matching hue, then choose “Confirm colour”.": "Próbáld ki a színkört. A célszín itt végig látható marad. Kattints vagy koppints a megfelelő árnyalatra, majd válaszd a „Szín megerősítése” gombot.",
        "You can also drag along the ring. With the keyboard, the arrow keys move the choice from the top of the wheel in small steps, with Shift in larger steps; Enter or the space bar confirms.": "A gyűrű mentén húzhatod is a jelölőt. Billentyűzettel a nyílbillentyűk a színkör tetejéről indulva kis lépésekben mozgatják, a Shift billentyűvel együtt nagyobb lépésekben; az Enter vagy a szóköz billentyű megerősíti a választást.",
        "Get ready …": "Készülj…",
        "Try-out": "Kipróbálás",
        "Practice": "Gyakorlás",
        "Block ": "Blokk: ",
        " of 2": " / 2",
        "Colour wheel": "Színkör",
        "Arrow keys choose a colour, Enter or the space bar confirms.": "A nyílbillentyűkkel választasz színt, az Enter vagy a szóköz billentyűvel erősíted meg.",
        "Confirm colour": "Szín megerősítése",
        "Target": "Célszín",
        "Your colour": "A te színed",
        "Deviation: ": "Eltérés: ",
        "° on the colour wheel": "° a színkörön",
        "No confirmed colour recorded": "Nincs megerősített szín",
        "Choose a colour on the wheel and confirm it within 8 seconds.": "Válassz egy színt a színkörön, és erősítsd meg 8 másodpercen belül.",
        "Now 6 practice trials follow, with the timing of the task. After each one you see the target colour, your colour and the deviation.": "Most 6 gyakorló próba következik, a feladat valódi időzítésével. Mindegyik után látod a célszínt, a te színedet és az eltérést.",
        "Start practice": "Gyakorlás indítása",
        "Now 48 trials follow. You will get a summary only at the end.": "Most 48 próba következik. Összefoglalót csak a végén kapsz.",
        "Short break. Continue when you are ready.": "Rövid szünet. Folytasd, ha készen állsz.",
        "Continue": "Tovább",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "A feladat szünetel, mert egy próba közben megváltozott az ablak mérete, a nagyítás vagy a tájolás. Ez a próba nem számít. Tartsd mozdulatlanul az eszközt, és folytasd, ha készen állsz.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került. Ez a próba nem számít. Folytasd, ha készen állsz.",
        // the pauses that void no trial (between trials, after an answer, during the frame measurement)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "A feladat szünetel, mert megváltozott az ablak mérete, a nagyítás vagy a tájolás. Tartsd mozdulatlanul az eszközt, és folytasd, ha készen állsz.",
        "The task paused because the page was in the background. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került. Folytasd, ha készen állsz.",
        "Done. Thank you.": "Kész. Köszönjük."
    }),
    summary: section({
        "Continuous colour report: two or six colours": "Folytonos színfelidézés: két vagy hat szín",
        "Continuous colour report: two or four colours": "Folytonos színfelidézés: két vagy négy szín",
        "You skipped the task. Your participation is counted.": "Kihagytad a feladatot. A részvételed így is számít.",
        "Your additional deviation with 6 colours is": "A többleteltérésed 6 színnél:",
        "Your additional deviation with 4 colours is": "A többleteltérésed 4 színnél:",
        ": the mean deviation on the colour wheel with six colours minus that with two.": ". Ez a hat színnél mért átlagos eltérés a színkörön, mínusz ugyanez két színnél.",
        ": the mean deviation on the colour wheel with four colours minus that with two.": ". Ez a négy színnél mért átlagos eltérés a színkörön, mínusz ugyanez két színnél.",
        "This describes this run; a short run does not show a fixed number of memory slots.": "Az érték csak a mostani válaszaidat írja le; egy rövid feladatból nem olvasható ki, hogy rögzített számú hely van az emlékezetben.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with six colours are needed.": "Az összehasonlításhoz legalább 16 megerősített, technikailag érvényes válasz kell két színnél és 16 hat színnél.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with four colours are needed.": "Az összehasonlításhoz legalább 16 megerősített, technikailag érvényes válasz kell két színnél és 16 négy színnél.",
        "Additional deviation with 6 colours": "Többleteltérés 6 színnél",
        "Additional deviation with 4 colours": "Többleteltérés 4 színnél",
        // the tile's sub-line (a variable in the SummaryView)
        "task skipped": "feladat kihagyva",
        "fewer than 16 valid answers with 2 or 6 colours": "16-nál kevesebb érvényes válasz 2 vagy 6 színnél",
        "fewer than 16 valid answers with 2 or 4 colours": "16-nál kevesebb érvényes válasz 2 vagy 4 színnél",
        "6 minus 2 colours": "6 szín − 2 szín",
        "4 minus 2 colours": "4 szín − 2 szín",
        "2 colours": "2 szín",
        "6 colours": "6 szín",
        "4 colours": "4 szín",
        "mean deviation; valid": "átlagos eltérés; érvényes:",
        "of 24": "/ 24",
        "Your answers by the size of the deviation (share of your valid answers)": "A válaszaid az eltérés nagysága szerint (arány az érvényes válaszaidon belül)",
        "Deviation": "Eltérés",
        "Omissions:": "Elmaradt válasz:",
        "(2 colours),": "(2 szín),",
        "(6 colours); technically invalid:": "(6 szín); technikai okból kizárva:",
        "(4 colours); technically invalid:": "(4 szín); technikai okból kizárva:",
        "(6 colours).": "(6 szín).",
        "(4 colours).": "(4 szín).",
        "Degrees refer to the colour wheel, not to visual angle.": "A fokok a színkörre vonatkoznak, nem a látószögre."
    })
} satisfies TaskRuntimeCopyEntry
