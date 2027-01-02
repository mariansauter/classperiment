import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German instruction and content note in its
// du-form; the prompts, the feedback, the timeout note, the pause and
// display texts drafted (the masking task's wording where it fits). The
// stream words and the options are the material itself: a German
// device shows the German list, which no entry here may equal
// (tests/emotionalAttentionalBlink.test.ts)
export default {
    instructions: section({
        "Two Highlighted Words": "Két kiemelt szó",
        // the specification's instruction, verbatim
        "Remember the two bright words in their order. Afterwards choose first the first and then the second bright word. If you did not recognise any word, choose “Don’t know”. Pay attention to both words.": "Jegyezd meg a két világos szót és a sorrendjüket. Utána válaszd ki először az első, majd a második világos szót. Ha egyiket sem ismerted fel, válaszd a „Nem tudom” gombot. Mindkét szóra figyelj.",
        "Words appear one after another very quickly in the middle of a grey field. Most are black; two are bright (white). After each sequence four words appear for each question: press the digit 1–4 or tap the word; 5 or the button below them means “Don’t know”. You have up to 3 seconds per question, and the first choice counts.": "Egy szürke mező közepén szavak jelennek meg nagyon gyorsan egymás után. A legtöbb fekete, kettő világos (fehér). Minden szósor után mindkét kérdéshez négy szó jelenik meg: nyomd meg a megfelelő számjegyet (1–4), vagy koppints a szóra; az 5 vagy a szavak alatti gomb azt jelenti: „Nem tudom”. Kérdésenként legfeljebb 3 másodperced van, és az első választásod számít.",
        "First you practise 8 times; afterwards you briefly see the two bright words and your choices. In a classroom session, the explanation and results appear after the instructor releases them.": "Először 8 próbával gyakorolsz; minden próba után rövid ideig látod a két világos szót és a válaszaidat. Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "8 practice trials, then 48 trials in 2 blocks": "8 gyakorló próba, majd 48 próba 2 blokkban"
    }),
    runner: section({
        // the example on the instructions page
        "Most words: black": "A legtöbb szó: fekete",
        "The two words to remember: bright": "A két megjegyzendő szó: világos",
        // the start screen (the content note: the specification's sentence) and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Tedd az eszközödet stabil felületre. A feladat közben ne változtass a fényerőn és a kijelző beállításain.",
        "The task contains words about fear, conflicts and pain. You can skip it.": "A feladatban félelemről, konfliktusokról és fájdalomról szóló szavak is vannak. A feladatot kihagyhatod.",
        "Start 8 practice trials": "8 gyakorló próba indítása",
        "Skip task": "Feladat kihagyása",
        "Get ready …": "Készülj…",
        "Practice trial ": "Gyakorló próba: ",
        " of 8": " / 8",
        "Trial ": "Próba: ",
        " of 48": " / 48",
        // the two questions (drafted prompts; "Weiß ich nicht" is the specification's)
        "Which was the first bright word?": "Melyik volt az első világos szó?",
        "Which was the second bright word?": "Melyik volt a második világos szó?",
        "Don’t know": "Nem tudom",
        // the practice feedback and the timeout note (drafted)
        "First bright word": "Első világos szó",
        "Second bright word": "Második világos szó",
        "Your choice: ": "A válaszod: ",
        "no answer": "nincs válasz",
        "First bright word: ": "Első világos szó: ",
        "Second bright word: ": "Második világos szó: ",
        ". Your choice: ": ". A válaszod: ",
        "No answer recorded": "Nincs rögzített válasz",
        // the screens
        "The practice is over. 48 trials follow, with a short break after 24, now without the solution.": "Vége a gyakorlásnak. 48 próba következik, 24 próba után rövid szünettel, most már a megoldás nélkül.",
        "Start 48 trials": "48 próba indítása",
        "Short break. Continue when you are ready.": "Rövid szünet. Folytasd, ha készen állsz.",
        "Continue": "Tovább",
        // the display check below 50 frames per second
        "The fast word sequence could not be shown reliably just now. Close other active windows or try the task on another device.": "A gyors szósort az előbb nem lehetett megbízhatóan megjeleníteni. Zárd be a többi aktív ablakot, vagy próbáld ki a feladatot egy másik eszközön.",
        "Turn off power-saving mode.": "Kapcsold ki az energiatakarékos módot.",
        "Try again": "Próbáld újra",
        "Skip today": "Ma kihagyom",
        // the irregular-display notice before block 2 (drafted, no refusal)
        "The fast word sequence ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "A gyors szósor az előbb egyenetlenül jelent meg. Zárd be a többi ablakot, kapcsold ki az energiatakarékos módot, és tartsd ezt az oldalt előtérben.",
        "Continue when you are ready.": "Folytasd, ha készen állsz.",
        // the pause texts (the platform's, with the task's word sequence and the practice repetition)
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This trial is not counted. Keep the device still and continue when you are ready.": "A feladat szünetel, mert a szósor közben megváltozott az ablak mérete, a nagyítás vagy a tájolás. Ez a próba nem számít. Tartsd mozdulatlanul az eszközt, és folytasd, ha készen állsz.",
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This practice trial will be shown again. Keep the device still and continue when you are ready.": "A feladat szünetel, mert a szósor közben megváltozott az ablak mérete, a nagyítás vagy a tájolás. Ez a gyakorló próba még egyszer megjelenik. Tartsd mozdulatlanul az eszközt, és folytasd, ha készen állsz.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "A feladat szünetel, mert megváltozott az ablak mérete, a nagyítás vagy a tájolás. Tartsd mozdulatlanul az eszközt, és folytasd, ha készen állsz.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került. Ez a próba nem számít. Folytasd, ha készen állsz.",
        "The task paused because the page was in the background. This practice trial will be shown again. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került. Ez a gyakorló próba még egyszer megjelenik. Folytasd, ha készen állsz.",
        "The task paused because the page was in the background. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került. Folytasd, ha készen állsz.",
        // the field not fully on screen before a stream (stageReveal; drafted)
        "The task paused because the grey field was not fully visible. Close anything that covers it and continue when you are ready.": "A feladat szünetel, mert a szürke mező nem látszott teljesen. Zárd be, ami eltakarja, és folytasd, ha készen állsz.",
        // a part starts at the normal page size only (drafted)
        "First zoom out to the normal page size, so that the whole grey field fits on the screen.": "Először kicsinyítsd vissza az oldalt a szokásos méretre, hogy az egész szürke mező elférjen a képernyőn.",
        "To continue, set the zoom back to how it was when this block began.": "A folytatáshoz állítsd vissza a nagyítást olyanra, amilyen a blokk elején volt.",
        "Done. Thank you.": "Kész. Köszönjük."
    }),
    summary: section({
        "Emotional attentional blink: second word target": "Érzelmi figyelmi pislogás: a második célszó",
        "You skipped the task.": "Kihagytad a feladatot.",
        "Your participation is counted.": "A részvételed így is számít.",
        "Second word recognised after a correctly recognised first word, negative minus neutral: at Lag 3": "A második szó felismerése helyesen felismert első szó után, negatív − semleges: Lag 3 esetén",
        "points, at Lag 8": "százalékpont, Lag 8 esetén",
        "points. The values describe this run only.": "százalékpont. Az értékek csak a mostani válaszaidat írják le.",
        "The display showed fewer than 50 frames per second, so the fast word sequence could not be shown reliably and the task ended early.": "A kijelző másodpercenként 50 képkockánál kevesebbet mutatott, a gyors szósort így nem lehetett megbízhatóan megjeleníteni, ezért a feladat idő előtt leállt.",
        "No complete comparison yet. At least 8 trials with a correctly recognised first word are needed in each of the four conditions.": "Még nincs teljes összehasonlítás. Mind a négy feltételben legalább 8 olyan próba kell, amelyben az első szót helyesen ismerted fel.",
        "The task was ended early.": "A feladatot idő előtt leállítottad.",
        "Lag 3: negative − neutral": "Lag 3: negatív − semleges",
        "Lag 8: negative − neutral": "Lag 8: negatív − semleges",
        "Difference of the two": "A kettő különbsége",
        "points": "százalékpont",
        "second word given a correct first word": "második szó, ha az első helyes",
        "Lag 3 minus Lag 8": "Lag 3 − Lag 8",
        "Technical failures": "Technikai hibák",
        "of": "összes próba:",
        "Your answers per condition: the second word correct among the trials with a correct first word (with the number of these trials), the first word correct, and the second word correct over all valid trials.": "A válaszaid feltételenként: a helyes második szavak aránya azokban a próbákban, amelyekben az első szó helyes volt (az ilyen próbák számával), a helyes első szavak aránya, valamint a helyes második szavak aránya az összes érvényes próbában.",
        "Condition": "Feltétel",
        "2nd | 1st correct": "2. | 1. helyes",
        "1st word": "1. szó",
        "2nd word": "2. szó",
        "Negative, Lag 3": "Negatív, Lag 3",
        "Negative, Lag 8": "Negatív, Lag 8",
        "Neutral, Lag 3": "Semleges, Lag 3",
        "Neutral, Lag 8": "Semleges, Lag 8",
        "“Don’t know”: first word": "„Nem tudom” válasz: első szó",
        ", second word": ", második szó",
        ". No answer within 3 s: first word": ". Nem érkezett válasz 3 másodpercen belül: első szó",
        "With four options, guessing alone gives about 25 % correct answers; this reference is not an estimate of your own guessing. A trial with a wrong first word is left out of the column “2nd | 1st correct” only; technically invalid trials are not counted.": "Négy válaszlehetőségnél a puszta találgatás körülbelül 25% helyes választ ad; ez csak viszonyítási érték, nem azt becsüli meg, hogy te mennyit találgattál. A hibás első szavú próbák csak a „2. | 1. helyes” oszlopból maradnak ki; a technikai okból kizárt próbák nem számítanak."
    })
} satisfies TaskRuntimeCopyEntry
