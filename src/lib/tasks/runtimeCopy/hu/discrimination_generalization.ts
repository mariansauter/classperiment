import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Similar shapes, similar expectations": "Hasonló alakzatok, hasonló elvárások",
        // the specification's introduction, verbatim
        "Watch what happens after the circles. For each circle, estimate how likely it is that a star appears afterwards. You learn the relations from the events on the screen. The events do not depend on your answer.": "Figyeld meg, mi történik a körök után. Minden körnél becsüld meg, mennyire valószínű, hogy utána megjelenik egy csillag. Az összefüggéseket a képernyőn látható eseményekből tanulod meg. Az események nem függnek a válaszodtól.",
        "Tap or click one of the eleven percentages from 0 to 100 %, or move to it with the arrow keys and press Enter. Your first choice counts.": "Koppints vagy kattints a tizenegy százalékérték egyikére 0 és 100% között, vagy lépj rá a nyílbillentyűkkel, és nyomd meg az Enter billentyűt. Az első választásod számít.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "2 practice runs, a learning phase with 32 circles, then a test with 28 comparisons": "2 gyakorló próba, tanulási szakasz 32 körrel, majd teszt 28 összehasonlítással"
    }),
    runner: section({
        // the specification's questions, scale ends and outcome texts
        "How likely is a star to appear now?": "Mennyire valószínű, hogy most megjelenik egy csillag?",
        "How likely would a star be with this circle?": "Mennyire lenne valószínű a csillag ennél a körnél?",
        "0 % – certainly no star": "0% – biztosan nem lesz csillag",
        "100 % – certainly a star": "100% – biztosan lesz csillag",
        "Star appeared": "Megjelent a csillag",
        "No star": "Nincs csillag",
        "Your choice is saved.": "A választásodat elmentettük.",
        // the start screen
        "First, two practice runs with a square. They are not scored.": "Először két gyakorló próba egy négyzettel. Ezek nem számítanak bele az eredménybe.",
        "Tap or click a percentage, or move to it with the arrow keys and press Enter.": "Koppints vagy kattints egy százalékértékre, vagy lépj rá a nyílbillentyűkkel, és nyomd meg az Enter billentyűt.",
        "The circle and the scale did not fully fit on the screen. Check the window size and the zoom, then start again.": "A kör és a skála nem fért ki teljesen a képernyőre. Ellenőrizd az ablak méretét és a nagyítást, majd kezdd újra.",
        // the specification's buttons
        "Try the procedure": "Kipróbálás",
        "Start the learning phase": "Tanulási szakasz indítása",
        "Start the test": "Teszt indítása",
        "Skip task": "Feladat kihagyása",
        "Continue": "Tovább",
        // the progress lines (the specification's "Vergleich 1 von 28"; the others drafted)
        "Practice run ": "Gyakorló próba: ",
        " of 2": " / 2",
        "Trial ": "Próba: ",
        " of 32": " / 32",
        "Comparison ": "Összehasonlítás: ",
        " of 28": " / 28",
        // the screens (drafted; the transition text is the specification's, verbatim)
        "The practice paused because the page was in the background or another window was in front. This practice run is shown again.": "A gyakorlás szünetel, mert az oldal a háttérbe került, vagy másik ablak lett aktív. Ez a gyakorló próba még egyszer megjelenik.",
        "The practice is over. Now the learning phase with circles follows.": "Vége a gyakorlásnak. Most a tanulási szakasz következik, körökkel.",
        "Watch what happens after each circle and estimate each time how likely a star is to appear. Keep the page in front until the end and do not change the window size or the zoom.": "Figyeld meg, mi történik az egyes körök után, és becsüld meg minden alkalommal, mennyire valószínű, hogy megjelenik egy csillag. A feladat végéig az oldal maradjon az előtérben, és ne változtasd meg az ablak méretét és a nagyítást.",
        "Now you will see known and new circle sizes. Estimate how likely a star would be for this size. You will not get any feedback about the event.": "Most ismert és új körméretek jelennek meg. Becsüld meg, mennyire lenne valószínű a csillag az adott méretnél. Arról, hogy mi következne, nem kapsz visszajelzést.",
        "Run interrupted": "A feladat megszakadt",
        "The page was in the background, another window was in front, or the window size or zoom changed. This run therefore ends here; its curve is not part of the class results.": "Az oldal a háttérbe került, másik ablak lett aktív, vagy megváltozott az ablak mérete vagy a nagyítás. A feladat ezért itt véget ér, és a görbéd nem számít bele a kurzus eredményébe.",
        "Done. Thank you.": "Kész. Köszönjük.",
        // the end dialog
        "The task will be skipped and this run stays incomplete. Skip the task?": "Ha kihagyod a feladatot, a mostani válaszaid hiányosak maradnak. Kihagyod a feladatot?",
        "The question follows after this trial.": "A kérdés ez után a próba után jelenik meg."
    }),
    summary: section({
        "Discrimination and generalization: judging similar circles": "Diszkrimináció és generalizáció: hasonló körök megítélése",
        "You skipped the task.": "Kihagytad a feladatot.",
        "You ended the task early. This run has no complete test curve.": "A feladatot idő előtt leállítottad, ezért nincs teljes tesztgörbéd.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed. Its curve is not part of the class results; your values describe this run only.": "A feladat megszakadt: az oldal a háttérbe került, másik ablak lett aktív, vagy megváltozott az ablak mérete vagy a nagyítás. A görbéd nem számít bele a kurzus eredményébe, az értékeid csak a mostani válaszaidról szólnak.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "Ezen az eszközön ez a feladat már korábban is elindult, így a tanulás most ismétlés volt. A mostani válaszaid külön számítanak, és nem részei a kurzus eredményének.",
        // the contingencies and the names, after the test
        "In the learning phase only two sizes appeared. For you the small circle (40 px) was always followed by the star, 16 of 16 times; the large circle (130 px) never, 0 of 16 times.": "A tanulási szakaszban csak két méret fordult elő. Nálad a kis kör (40 px) után mindig megjelent a csillag, 16 alkalomból 16-szor, a nagy kör (130 px) után soha, 16 alkalomból 0-szor.",
        "In the learning phase only two sizes appeared. For you the large circle (130 px) was always followed by the star, 16 of 16 times; the small circle (40 px) never, 0 of 16 times.": "A tanulási szakaszban csak két méret fordult elő. Nálad a nagy kör (130 px) után mindig megjelent a csillag, 16 alkalomból 16-szor, a kis kör (40 px) után soha, 16 alkalomból 0-szor.",
        // a skipped or early-ended run: the planned design, not what it showed
        "In the full learning phase only two sizes appear. For your run the star was planned after the small circle (40 px) every time, 16 of 16 times, and after the large circle (130 px) never, 0 of 16 times.": "A teljes tanulási szakaszban csak két méret fordul elő. Nálad a terv szerint a kis kör (40 px) után mindig csillag következett volna, 16 alkalomból 16-szor, a nagy kör (130 px) után soha, 16 alkalomból 0-szor.",
        "In the full learning phase only two sizes appear. For your run the star was planned after the large circle (130 px) every time, 16 of 16 times, and after the small circle (40 px) never, 0 of 16 times.": "A teljes tanulási szakaszban csak két méret fordul elő. Nálad a terv szerint a nagy kör (130 px) után mindig csillag következett volna, 16 alkalomból 16-szor, a kis kör (40 px) után soha, 16 alkalomból 0-szor.",
        "The circle followed by the star is called CS+, the other one CS−. Telling the two apart is discrimination. In the test five new sizes in between were added; carrying an expectation over to similar sizes is generalization. The new sizes had no set probability of a star: there is no right or wrong answer for them.": "Azt a kört, amelyet a csillag követett, CS+ jelöli, a másikat CS−. A kettő megkülönböztetése a diszkrimináció. A tesztben öt új, köztes méret is szerepelt. Ha egy elvárást hasonló méretekre is átviszünk, az a generalizáció. Az új méreteknél nem volt megadva a csillag valószínűsége, ezért ezeknél nincs helyes vagy hibás válasz.",
        "Learning criterion (last 8 learning trials)": "Tanulási kritérium (az utolsó 8 tanulási próba)",
        "Reached.": "Teljesült.",
        "Not reached.": "Nem teljesült.",
        // the specification's sentence
        "The learning status cannot be determined because ratings are missing.": "Hiányzó értékelések miatt nem állapítható meg, hogy teljesült-e.",
        "No complete learning phase.": "A tanulási szakasz nem teljes.",
        "After the circle with the star: ": "A csillaggal járó kör után: ",
        " · after the other one: ": " · a másik után: ",
        "The criterion: at least 3 ratings after each trained circle, after the circle with the star on average at least 70 %, after the other one at most 30 %.": "A kritérium: mindkét tanult kör után legalább 3 értékelés, a csillaggal járó kör után átlagosan legalább 70%, a másik után legfeljebb 30%.",
        "Your expectations in the test": "Az elvárásaid a tesztben",
        "Your expectation of a star per distance": "Mennyire vártál csillagot, távolságonként",
        "Distance from your circle with the star (0) to the other trained circle (6); below it the circle's outer diameter in px. Open squares: the two trained sizes.": "Távolság a csillaggal járó körtől (0) a másik tanult körig (6), alatta a kör külső átmérője px-ben. Üres négyzetek: a két tanult méret.",
        // the specification's sentence
        "The curve needs at least three ratings per circle size.": "A görbéhez körméretenként legalább három értékelés kell.",
        "No complete test.": "A teszt nem teljes.",
        "Near minus far new sizes": "Közeli − távoli új méretek",
        "points": "százalékpont",
        "distances 1, 2 minus 4, 5": "távolság: 1 és 2 mínusz 4 és 5",
        "Near new sizes (1, 2)": "Közeli új méretek (1 és 2)",
        "Far new sizes (4, 5)": "Távoli új méretek (4 és 5)",
        "No choice in time": "Nem érkezett válasz időben",
        "learning phase ": "tanulási szakasz: ",
        " · test ": " · teszt: ",
        "These values describe this one run. They are not a diagnosis or a grade.": "Ezek az értékek csak a mostani válaszaidról szólnak. Nem jelentenek diagnózist vagy osztályzatot."
    })
} satisfies TaskRuntimeCopyEntry
