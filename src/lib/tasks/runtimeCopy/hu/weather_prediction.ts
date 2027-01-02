import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// operation text, the buttons "4 Übungsdurchgänge starten", "112
// Vorhersagen starten", "Weiter", "Aufgabe beenden", the progress text,
// the feedback lines, the tie sentence, the empty text, the button
// "Wahrscheinlichkeitstabelle ansehen") in its du-form; the pause text is
// the owner's. The symbols carry no words.
export default {
    instructions: section({
        "Predicting the weather from cues": "Jósold meg az időjárást",
        // the specification's introduction and operation text, verbatim
        "On each screen you see some cards. Predict whether sun or rain follows. You learn the relations from the feedback. The same cards can lead to different weather. So try to find the prediction that is more likely in the long run. Do not take notes.": "Minden képernyőn néhány kártyát látsz. Jósold meg, hogy napsütés vagy eső következik. Az összefüggéseket a visszajelzésekből tanulod meg. Ugyanazok után a kártyák után más-más időjárás is jöhet. Ezért azt a jóslatot keresd, amelyik hosszú távon valószínűbb. Ne jegyzetelj.",
        "F stands for the left answer, J for the right one. You can also tap an answer. Decide even when you are unsure.": "Bal oldali válasz: F billentyű, jobb oldali válasz: J billentyű. A válaszokra koppinthatsz is. Akkor is dönts, ha nem vagy biztos benne.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "4 practice trials, then 112 predictions in 4 blocks with a pause after each of the first three": "4 gyakorló próba, aztán 112 jóslat 4 blokkban, az első három blokk után egy-egy szünettel"
    }),
    runner: section({
        // the answer areas and the example screen
        "Sun": "Napsütés",
        "Rain": "Eső",
        // the start screen
        "First, four practice trials with a star card. They are not scored.": "Először négy gyakorló próba jön egy csillagos kártyával. Ezek nem számítanak bele az eredménybe.",
        "F stands for the left answer, J for the right one. You can also tap or click an answer.": "Bal oldali válasz: F billentyű, jobb oldali válasz: J billentyű. A válaszokra koppinthatsz vagy kattinthatsz is.",
        "Tap the answer Sun or Rain.": "Koppints a „Napsütés” vagy az „Eső” válaszra.",
        // the specification's buttons
        "Start 4 practice trials": "4 gyakorló próba indítása",
        "Start 112 predictions": "112 jóslat indítása",
        "Continue": "Tovább",
        "End task": "Feladat leállítása",
        // the specification's progress text ("Vorhersage 17 von 112")
        "Practice trial ": "Gyakorló próba: ",
        " of 4": " / 4",
        "Prediction ": "Jóslat: ",
        " of 112": " / 112",
        // the specification's feedback
        "Today: Sun": "Ma: napsütés",
        "Today: Rain": "Ma: eső",
        "Your prediction was right": "A jóslatod helyes volt",
        "It turned out differently today": "Ma másképp alakult",
        "No prediction made": "Nincs jóslat",
        // the screens
        "The practice is over. Now 112 predictions follow with four other cards.": "Vége a gyakorlásnak. Most 112 jóslat következik négy másik kártyával.",
        "After every prediction you see the weather of that day. After 28, 56 and 84 predictions there is a pause.": "Minden jóslat után látod az aznapi időjárást. 28, 56 és 84 jóslat után szünet van.",
        // the owner's pause text
        "Pause. When you are ready, press “Continue”.": "Szünet. Ha készen állsz, nyomd meg a „Tovább” gombot.",
        "The practice paused because the page was in the background or another window was in front. This practice trial is shown again.": "A gyakorlás szünetel, mert az oldal a háttérbe került, vagy egy másik ablak volt előtérben. Ez a gyakorló próba újra megjelenik.",
        "Run interrupted": "A feladat megszakadt",
        "The page was in the background, another window was in front, or the window size or zoom changed during a prediction. This run therefore ends here and is not part of the class results.": "Egy jóslat közben az oldal a háttérbe került, egy másik ablak volt előtérben, vagy megváltozott az ablak mérete vagy a nagyítás. Ezért a feladat itt véget ér, és a válaszaid nem számítanak bele a kurzus eredményébe.",
        "The run will remain incomplete and will give no learning curve. End the task?": "A feladat befejezetlen marad, és nem lesz tanulási görbéd. Leállítod a feladatot?",
        "Done. Thank you.": "Kész. Köszönjük."
    }),
    summary: section({
        "Probabilistic category learning: weather prediction": "Valószínűségi kategóriatanulás: időjárás-előrejelzés",
        "You ended the task early. This run gives no learning curve.": "A feladatot idő előtt leállítottad. Ezekből a válaszokból nem készül tanulási görbe.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed during a prediction. It is not part of the class results; your values describe this run only.": "A feladat megszakadt: egy jóslat közben az oldal a háttérbe került, egy másik ablak volt előtérben, vagy megváltozott az ablak mérete vagy a nagyítás. A válaszaid nem számítanak bele a kurzus eredményébe; az értékeid csak a mostani válaszaidat írják le.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "Ezen az eszközön ez a feladat már korábban is elindult (ismételt tanulás). A mostani válaszaid külön számítanak, és nem részei a kurzus eredményének.",
        // the specification's figure title
        "Choice of the more frequent category": "A gyakoribb kategória választása",
        "Your choices of the more frequent category per block": "A gyakoribb kategória választása blokkonként",
        "Block ": "Blokk: ",
        // the colon after the block number ("Block 1: 14 of 20") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ", arány: ",
        " of ": " / ",
        "no value": "nincs érték",
        // the specification's empty text
        "No complete learning curve yet: at least 18 answered non-tie trials are needed in every block.": "Még nincs teljes tanulási görbe: minden blokkban legalább 18 megválaszolt próba kell azokból a kombinációkból, amelyeknél az egyik időjárás gyakoribb.",
        "The twelve combinations with a more frequent category are counted: a prediction fits when it names the category that is more frequent for these cards, whatever the weather of that day.": "Az a tizenkét kombináció számít, amelynek van gyakoribb kategóriája. Egy jóslat akkor megfelelő, ha az adott kártyáknál gyakoribb kategóriát nevezi meg, bármilyen is volt aznap az időjárás.",
        "Block 4 minus block 1": "4. blokk − 1. blokk",
        "points": "százalékpont",
        "choice of the more frequent category": "a gyakoribb kategória választása",
        "Hits on the actual weather": "Eltalált időjárás",
        " answered predictions": " megválaszolt jóslat",
        "only for a complete run with at least 84 answered predictions": "csak végigvitt feladatnál, legalább 84 megválaszolt jóslattal",
        "No prediction in time": "Nem érkezett jóslat időben",
        "of ": "a megjelent ",
        " predictions shown": " próbából",
        "Always choosing the more frequent category (and one fixed choice on the two 50/50 combinations) hits exactly 76 of 112 days, ": "Aki mindig a gyakoribb kategóriát választja (és a két 50/50 arányú kombinációnál mindig ugyanazt), minden előkészített sorozatnál pontosan 76 napot talál el a 112 közül, ez ",
        " %, with every prepared sequence: a good prediction can still be wrong on a single day.": "százalék. Egy-egy napon a jó jóslat is lehet téves.",
        "On the two 50/50 combinations (16 predictions): Sun ": "A két 50/50 arányú kombinációnál (16 jóslat) napsütés: ",
        ", Rain ": ", eső: ",
        ", no prediction ": ", nincs jóslat: ",
        "These values describe this one run. They are not a diagnosis or a grade, and they do not measure memory ability.": "Ezek az értékek csak a mostani válaszaidat írják le. Nem jelentenek diagnózist vagy osztályzatot, és nem az emlékezőképességet mérik.",
        // the specification's button and the table
        "View the probability table": "Valószínűségi táblázat megtekintése",
        "Every combination appeared 8 times. The table shows how often it was followed by sun, which weather was more frequent and how you predicted it. The cards are in the same places as on your screen.": "Minden kombináció 8 alkalommal jelent meg. A táblázat azt mutatja, hányszor követte napsütés, melyik időjárás volt gyakoribb, és te mit jósoltál. A kártyák ugyanazon a helyen vannak, mint a képernyődön.",
        // a run that ended before the 112th prediction
        "Every combination was planned 8 times. The table shows how often sun was planned for it, which weather was more frequent and how you predicted it in the predictions shown before the end. The cards are in the same places as on your screen.": "A terv szerint minden kombináció 8 alkalommal jelent volna meg. A táblázat azt mutatja, hányszor követte volna napsütés, melyik időjárás volt gyakoribb, és te mit jósoltál a leállásig megjelent próbákban. A kártyák ugyanazon a helyen vannak, mint a képernyődön.",
        // the symbols' names for screen readers (the glyphs are hidden from them)
        "circle": "kör",
        "triangle": "háromszög",
        "square": "négyzet",
        "plus": "plusz",
        "Your symbols for cues 1 to 4:": "Nálad az 1–4. jelzőinger szimbólumai:",
        "Cards": "Kártyák",
        "Sun of 8": "Napsütés (8-ból)",
        "More frequent": "Gyakoribb",
        "Your predictions": "A jóslataid",
        "Sun": "Napsütés",
        "Rain": "Eső",
        // the specification's tie sentence
        "For this combination both kinds of weather are equally frequent.": "Ennél a kombinációnál a kétféle időjárás egyformán gyakori.",
        "Sun ": "Napsütés: ",
        " · Rain ": " · eső: ",
        " · none ": " · nincs: ",
        // the projector's panel after the reveal
        "Every student had their own symbols for cues 1 to 4 (24 balanced assignments); their personal result shows their own. Each combination appeared 8 times; 56 days were sunny and 56 rainy.": "Minden hallgatónak saját szimbólumai voltak az 1–4. jelzőingerhez (24 kiegyensúlyozott hozzárendelés); a saját eredményén mindenki a magáéit látja. Minden kombináció 8 alkalommal jelent meg; 56 nap volt napos és 56 esős.",
        "Cues present": "Látható jelzőingerek",
        // the cues of a row for screen readers ("Cues 1, 2")
        "Cue ": "Jelzőinger: ",
        "Cues ": "Jelzőingerek: ",
        "P(sun)": "P(napsütés)",
        "Cues 1 and 2 point towards rain, cues 3 and 4 towards sun, cues 1 and 4 most strongly. The weights −2, −1, +1 and +2 were only used to build the table: P(sun) = (4 + the sum of the weights) / 8.": "Az 1. és a 2. jelzőinger esőre, a 3. és a 4. napsütésre utal, a legerősebben az 1. és a 4. jelzőinger. A −2, −1, +1 és +2 súly csak a táblázat összeállításához kellett: P(napsütés) = (4 + a súlyok összege) / 8."
    })
} satisfies TaskRuntimeCopyEntry
