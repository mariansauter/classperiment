import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// buttons "Übung starten", "Lernphase starten", "Test starten", the
// counters, the feedback, the end dialog, the criterion sentences, the
// time-comparison sentence) in its du-form. The names on the cards are
// never translated (the same material in both languages).
export default {
    instructions: section({
        "Discover a ranking": "Fedezz fel egy sorrendet",
        // the specification's introduction, verbatim
        "Six invented names form one fixed ranking. For each pair, choose the name that ranks higher. You may guess at first. During learning, feedback shows which name ranks higher. Later, familiar and new pairs will be tested without feedback. The ranking stays the same. Please do not take notes.": "Hat kitalált név egyetlen állandó sorrendet alkot. Minden párnál válaszd azt a nevet, amelyik feljebb áll a sorrendben. Eleinte tippelhetsz. Tanulás közben visszajelzés mutatja, melyik név áll feljebb. Később ismerős és új párok jelennek meg, visszajelzés nélkül. A sorrend végig ugyanaz marad. Ne jegyzetelj.",
        "Answer with the left or the right card, or with the keys F (left) and J (right). Each pair stays on screen for at most 4 seconds. There is no “Don’t know” and no skipping of individual pairs; you can end the task at any time with “End task”.": "Válaszolj a bal vagy a jobb oldali kártyával, vagy az F (bal) és a J (jobb) billentyűvel. Minden pár legfeljebb 4 másodpercig látható. Nincs „Nem tudom” válasz, és egyes párokat nem lehet kihagyni; a feladatot bármikor abbahagyhatod a „Feladat leállítása” gombbal.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "4 practice comparisons, 2 to 4 learning blocks of 20 comparisons, then 48 test comparisons": "4 gyakorló összehasonlítás, 2–4 tanulási blokk, egyenként 20 összehasonlítással, majd 48 összehasonlítás a tesztben"
    }),
    runner: section({
        // the start screen
        "First, four practice comparisons with two other names. They are not scored.": "Először négy gyakorló összehasonlítás következik két másik névvel. Ezek nem számítanak bele az eredménybe.",
        "Choose the name that ranks higher: the left card or F, the right card or J.": "Válaszd azt a nevet, amelyik feljebb áll: bal oldali kártya vagy F billentyű, jobb oldali kártya vagy J billentyű.",
        "Choose the name that ranks higher: tap its card.": "Válaszd azt a nevet, amelyik feljebb áll: koppints a kártyájára.",
        // the specification's buttons
        "Start practice": "Gyakorlás indítása",
        "Start learning": "Tanulási szakasz indítása",
        "Start test": "Teszt indítása",
        // the specification's counters
        "Practice comparison ": "Gyakorló összehasonlítás: ",
        " of 4": " / 4",
        "Learning block ": "Tanulási blokk: ",
        " of at most 4": " / legfeljebb 4",
        "Comparison ": "Összehasonlítás: ",
        // the same word after the dot of the learning line ("Learning block 2
        // of at most 4 · Comparison 5 of 20"): its own text, so a language that
        // writes lower case after the dot can do so
        " · Comparison ": " · Összehasonlítás: ",
        " of 20": " / 20",
        " of 48": " / 48",
        // the specification's feedback: "Richtig: [Name] steht höher." /
        // "[Name] steht höher." / "Keine Antwort. [Name] steht höher."
        "Correct: ": "Helyes: ",
        " ranks higher.": " áll feljebb.",
        "No answer. ": "Nincs válasz. ",
        // the neutral note between two blocks
        "Short pause. Learning block ": "Rövid szünet. Mindjárt jön a következő tanulási blokk: ",
        " of at most 4 follows in a moment.": " / legfeljebb 4.",
        // the screens
        "The practice is over. Now the learning phase begins with the six names of the ranking.": "Vége a gyakorlásnak. Most a tanulási szakasz következik, a sorrend hat nevével.",
        "After each answer you see which name ranks higher. There are 2 to 4 learning blocks of 20 comparisons.": "Minden válasz után látod, melyik név áll feljebb. 2–4 tanulási blokk lesz, egyenként 20 összehasonlítással.",
        // the end of learning, called neutrally
        "The learning phase is over.": "Vége a tanulási szakasznak.",
        "Now 48 comparisons follow without feedback. Some pairs are familiar from the learning phase, others are new. As before, choose the name that ranks higher; the ranking is the same. If you are unsure, decide as best you can.": "Most 48 összehasonlítás következik visszajelzés nélkül. Néhány párt a tanulási szakaszból már ismersz, mások újak. Ugyanúgy azt a nevet válaszd, amelyik feljebb áll; a sorrend ugyanaz. Ha nem vagy biztos benne, válaszd azt, amelyik valószínűbbnek tűnik.",
        // the pages after an interruption
        "The practice paused because the page was in the background or another window was in front. This practice comparison is shown again. Continue when you are ready.": "A gyakorlás szünetel, mert az oldal a háttérbe került, vagy egy másik ablak volt az előtérben. Ez a gyakorló összehasonlítás újra megjelenik. Folytasd, ha készen állsz.",
        // the practice comparison was answered already: the next one, or the end of the practice
        "The practice paused because the page was in the background or another window was in front. The next practice comparison follows. Continue when you are ready.": "A gyakorlás szünetel, mert az oldal a háttérbe került, vagy egy másik ablak volt az előtérben. A következő gyakorló összehasonlítás jön. Folytasd, ha készen állsz.",
        "The practice paused because the page was in the background or another window was in front. The practice is complete. Continue when you are ready.": "A gyakorlás szünetel, mert az oldal a háttérbe került, vagy egy másik ablak volt az előtérben. Ezzel vége a gyakorlásnak. Folytasd, ha készen állsz.",
        "The page was in the background or another window was in front. This run is therefore not part of the class results; you will still see your own result. Continue when you are ready.": "Az oldal a háttérbe került, vagy egy másik ablak volt az előtérben. Ezért a válaszaid nem számítanak bele a kurzus eredményébe; a saját eredményedet így is megnézheted. Folytasd, ha készen állsz.",
        "Continue": "Tovább",
        // the specification's end dialog
        "The run will remain incomplete. End the task?": "A feladat így befejezetlen marad. Leállítod a feladatot?",
        "End task": "Feladat leállítása",
        "Done. Thank you.": "Kész. Köszönjük."
    }),
    summary: section({
        "Transitive inference: learning a hidden order": "Tranzitív következtetés: rejtett sorrend tanulása",
        "You ended the task early. This run gives no transfer value.": "A feladatot idő előtt leállítottad. A válaszaidból nem számítható transzferérték.",
        "The run was interrupted: the page was in the background, another window was in front or the end dialog was opened during a comparison. It is not part of the class results; your values describe this run only.": "A feladat megszakadt: az oldal a háttérbe került, egy másik ablak volt az előtérben, vagy összehasonlítás közben megnyílt a leállítás ablaka. A válaszaid nem számítanak bele a kurzus eredményébe; az értékek csak a mostani válaszaidat írják le.",
        "This run follows an earlier start on this device (prior exposure). It is counted apart and is not part of the class results.": "Ezen az eszközön ez a feladat már korábban is elindult (előzetes tapasztalat). A mostani válaszaid külön számítanak, és nem részei a kurzus eredményének.",
        // the specification's criterion sentences, verbatim
        "The learning criterion was reached.": "Elérted a tanulási kritériumot.",
        "The learning criterion was not reached within the available blocks. The test value therefore describes a ranking that may not yet have been learned securely.": "A rendelkezésre álló blokkokban nem érted el a tanulási kritériumot. A tesztérték ezért olyan sorrendre vonatkozik, amelyet talán még nem tanultál meg biztosan.",
        "Learning blocks completed:": "Befejezett tanulási blokkok:",
        "Block ": "Blokk: ",
        // the colon after the block number ("Block 1: 15 of 20 correct") is a
        // text of its own, so a language can write it with a space before it
        ": ": ", helyes: ",
        " of 20 correct": " / 20",
        // the specification's label for more than 9 test timeouts
        "Too many missing decisions:": "Túl sok hiányzó döntés:",
        " of 48 test comparisons without an answer. The test values are shown to you only, as a description.": " / 48 összehasonlítás válasz nélkül a tesztben. A tesztértékeket csak neked mutatjuk meg, tájékoztatásul.",
        "Untrained inner pairs": "Nem tanult belső párok",
        "correct: ": "helyes: ",
        " of 24": " / 24",
        "Trained neighbouring pairs": "Tanult szomszédos párok",
        " of 10": " / 10",
        "Untrained pairs with an endpoint": "Nem tanult párok szélső névvel",
        " of 14": " / 14",
        "First encounter with each inner pair": "Belső párok első előfordulása",
        "correct out of 3 – very few comparisons, very uncertain": "helyes a 3-ból; nagyon kevés összehasonlítás, nagyon bizonytalan",
        "Rank distance": "Távolság a sorrendben",
        "Distance 2: ": "2-es távolság: ",
        "Distance 3: ": "3-as távolság: ",
        "Accuracy at distance 3 minus distance 2:": "Pontosság 3-as mínusz 2-es távolságnál:",
        " points": " százalékpont",
        "Time of correct answers (median): distance 2 ": "A helyes válaszok ideje (medián): 2-es távolság: ",
        " ms, distance 3 ": " ms, 3-as távolság: ",
        " ms; distance 2 minus distance 3: ": " ms; 2-es mínusz 3-as távolság: ",
        // the specification's sentence
        "For the time comparison there are not enough correct answers in all three inner pairs.": "Az idők összehasonlításához nincs elég helyes válasz mindhárom belső párnál.",
        "No answer within 4 s:": "4 másodpercen belül nem érkezett válasz:",
        " of 48": " / 48",
        "These values describe this one run. They are not a diagnosis or a grade; how the ranking was learned cannot be decided from this task alone.": "Ezek az értékek csak a mostani válaszaidat írják le. Nem diagnózis és nem osztályzat; ebből a feladatból önmagában nem dönthető el, hogyan tanultad meg a sorrendet.",
        // the specification's "Rangfolge ansehen": the six names from the highest to the lowest rank
        "Show the ranking": "Sorrend megjelenítése",
        "highest rank": "legfelső hely",
        "lowest rank": "legalsó hely"
    })
} satisfies TaskRuntimeCopyEntry
