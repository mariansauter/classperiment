import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the labels
// oben / rechts / unten / links, the feedback "Passend" / "Dieses T war
// zu sehen", "Keine Antwort erfasst") in its du-form; the screens follow
// the Gabor patches and the Sperling partial report.
export default {
    instructions: section({
        "Recognising Brief Shapes": "Rövid ideig látható alakzatok",
        // the specification's instruction, verbatim
        "Look at the dot in the middle. A T will appear briefly. Remember which way its crossbar points. Lines may appear afterwards. Then choose the matching T. Decide even if you are unsure.": "Nézz a középen lévő pontra. Egy pillanatra megjelenik egy T betű. Jegyezd meg, merre áll a keresztszára. Utána vonalak is megjelenhetnek. Ezután válaszd ki a megfelelő T betűt. Akkor is dönts, ha nem vagy biztos benne.",
        "Four answer fields show the T in its four directions: 1 up, 2 right, 3 down, 4 left. Press the digit or tap the field; you have up to 2 seconds, and the first choice counts.": "A négy válaszmező a T négy irányát mutatja: 1 fent, 2 jobbra, 3 lent, 4 balra. Nyomd meg a megfelelő számbillentyűt, vagy koppints a mezőre. Legfeljebb 2 másodperced van, és az első választásod számít.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Először 8 próbával gyakorolsz, visszajelzéssel. Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "8 practice trials, then 64 trials in 2 blocks": "8 gyakorló próba, aztán 64 próba 2 blokkban"
    }),
    runner: section({
        // the example on the instructions page
        "A T (crossbar up)": "Egy T (keresztszára fent)",
        "Lines that may follow": "Vonalak, amelyek utána jöhetnek",
        // the answer fields (the specification's labels)
        "up": "fent",
        "right": "jobbra",
        "down": "lent",
        "left": "balra",
        "Answer fields": "Válaszmezők",
        // the start screen and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Tedd az eszközödet stabil felületre. A feladat alatt ne változtass a fényerőn és a kijelző beállításain.",
        "Start 8 practice trials": "8 gyakorló próba indítása",
        "Skip task": "Feladat kihagyása",
        "Get ready …": "Készülj…",
        "Practice trial ": "Gyakorló próba: ",
        " of 8": " / 8",
        "Trial ": "Próba: ",
        " of 64": " / 64",
        // the practice feedback and the timeout note (the specification's words)
        "A match": "Egyezik",
        "This T was shown": "Ez a T volt látható",
        "This T was shown:": "Ez a T volt látható:",
        "No answer recorded": "Nincs rögzített válasz",
        // the screens
        "The practice is over. 64 trials follow, with a short break after 32, now without feedback.": "Vége a gyakorlásnak. Most 64 próba következik, már visszajelzés nélkül. A 32. próba után rövid szünet lesz.",
        "Start 64 trials": "64 próba indítása",
        "Short break. Continue when you are ready.": "Rövid szünet. Folytasd, ha készen állsz.",
        "Continue": "Tovább",
        // the display check below 50 frames per second
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "A rövid ideig látható ábra most nem jelent meg megbízhatóan. Zárd be a többi aktív ablakot, vagy próbáld ki a feladatot egy másik eszközön.",
        "Turn off power-saving mode.": "Kapcsold ki az energiatakarékos módot.",
        "Try again": "Próbáld újra",
        "Skip today": "Ma kihagyom",
        // the irregular-display notice before the next part (drafted, no refusal)
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "A rövid ideig látható ábra most egyenetlenül jelent meg. Zárd be a többi ablakot, kapcsold ki az energiatakarékos módot, és tartsd ezt az oldalt előtérben.",
        "Continue when you are ready.": "Folytasd, ha készen állsz.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "A feladat szünetel, mert egy próba közben megváltozott az ablak mérete, a nagyítás vagy a tájolás. Ez a próba nem számít. Tartsd mozdulatlanul az eszközt, és folytasd, ha készen állsz.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került. Ez a próba nem számít. Folytasd, ha készen állsz.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "A feladat szünetel, mert megváltozott az ablak mérete, a nagyítás vagy a tájolás. Tartsd mozdulatlanul az eszközt, és folytasd, ha készen állsz.",
        "The task paused because the page was in the background. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került. Folytasd, ha készen állsz.",
        "To continue, set the zoom back to how it was when this block began.": "A folytatáshoz állítsd vissza a nagyítást olyanra, amilyen a blokk elején volt.",
        "Done. Thank you.": "Kész. Köszönjük."
    }),
    summary: section({
        "Visual masking: backward pattern mask": "Vizuális maszkolás: visszaható mintázatmaszk",
        "You skipped the task.": "Kihagytad a feladatot.",
        "Your participation is counted.": "A részvételed így is számít.",
        "Correct identifications without a mask:": "Helyes felismerések maszk nélkül:",
        ", with the mask right after the T (ISI 0):": ", közvetlenül a T után megjelenő maszkkal (ISI 0):",
        ". Your difference:": ". A különbség nálad:",
        "points. The values describe this run only.": "százalékpont. Az értékek csak a mostani válaszaidat írják le.",
        "The display showed fewer than 50 frames per second, so the brief T could not be shown reliably and the task ended early.": "A kijelző másodpercenként 50 képnél kevesebbet mutatott. A T betű így nem jelenhetett meg megbízhatóan rövid ideig, ezért a feladat idő előtt leállt.",
        "For a comparison, at least 12 valid answers are needed in each condition, at least 2 for each direction.": "Az összehasonlításhoz minden feltételben legalább 12 érvényes válasz kell, irányonként legalább 2.",
        "The task was ended early.": "A feladatot idő előtt leállítottad.",
        "Difference": "Különbség",
        "points": "százalékpont",
        "without a mask minus ISI 0": "maszk nélkül − ISI 0",
        "Valid answers": "Érvényes válaszok",
        "of": "/",
        "No answer in time": "Nem érkezett válasz időben",
        "Technical failures": "Technikai hibák",
        "Your answers per condition: share correct, valid answers out of the trials shown, no answer within 2 seconds, technically invalid trials (ISI: the interval from the end of the T to the mask).": "A válaszaid feltételenként: a helyes válaszok aránya, az érvényes válaszok a bemutatott próbákból, azok a próbák, amelyekben 2 másodpercen belül nem érkezett válasz, és a technikai okból kizárt próbák (ISI: a T eltűnése és a maszk megjelenése közötti idő).",
        "Condition": "Feltétel",
        "Correct": "Helyes",
        "Valid": "Érvényes",
        "No answer": "Nincs válasz",
        "Technical": "Technikai",
        "No mask": "Maszk nélkül",
        // the ISI names stay the same in German
        "ISI 0 ms": "ISI 0 ms",
        "ISI 50 ms": "ISI 50 ms",
        "ISI 150 ms": "ISI 150 ms",
        "With four answer options, guessing alone gives about 25 % correct answers. The share of a condition is the mean of its four directions; answers after 2 seconds and technically invalid trials are not counted.": "Négy válaszlehetőségnél puszta találgatással is a válaszok körülbelül 25%-a helyes. Egy feltétel aránya a négy irány átlaga. A 2 másodperc után adott válaszok és a technikai okból kizárt próbák nem számítanak."
    })
} satisfies TaskRuntimeCopyEntry
