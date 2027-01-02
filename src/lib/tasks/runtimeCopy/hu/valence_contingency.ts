import { section, type TaskRuntimeCopyEntry } from "../types"

// valence_contingency (v0.18.4): the specification's German sentences
// (the title, the introduction, the answer areas "Angenehm" /
// "Unangenehm", the feedback "Falsche Kategorie" / "Keine Antwort", the
// buttons "12 Übungsdurchgänge starten", "Hauptaufgabe starten",
// "Weiter", "Fortsetzen", "Aufgabe überspringen", "k von 12 richtig und
// rechtzeitig", the question with "angenehm" / "unangenehm" / "weiß ich
// nicht", the main value's wording, the empty text and "Fehlende oder
// falsche Antworten belegen keine Unbewusstheit."), lower-case du; the
// other screen texts are drafted for review. The letter strings and the
// words are material: no entry ever names them.
export default {
    instructions: section({
        "Assigning words quickly": "Szavak gyors besorolása",
        // the specification's introduction, verbatim
        "Decide as quickly and accurately as possible whether the lower word names something pleasant or unpleasant. Before it, a meaningless string of letters appears each time. Respond to the lower word. The keys for this are shown at the bottom of the screen.": "Döntsd el minél gyorsabban és pontosabban, hogy az alsó szó kellemes vagy kellemetlen dolgot jelöl. Előtte minden alkalommal egy értelmetlen betűsor jelenik meg. Az alsó szóra reagálj. A hozzá tartozó billentyűket a képernyő alján látod.",
        "You can also tap the two areas at the bottom. Keep this page in front while the words are shown. You can skip the task at any time.": "A képernyő alján lévő két mezőre is koppinthatsz. Amíg a szavak láthatók, tartsd ezt az oldalt előtérben. A feladatot bármikor kihagyhatod.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "12 practice trials, then 3 blocks of 48 trials and 4 short questions": "12 gyakorló próba, majd 3 blokk, egyenként 48 próbával, és 4 rövid kérdés"
    }),
    runner: section({
        // the answer areas, the word table and the example
        "Pleasant": "Kellemes",
        "Unpleasant": "Kellemetlen",
        "pleasant": "kellemes",
        "unpleasant": "kellemetlen",
        "left": "bal oldal",
        "right": "jobb oldal",
        "F or the left area: pleasant. J or the right area: unpleasant.": "F billentyű vagy a bal oldali mező: kellemes. J billentyű vagy a jobb oldali mező: kellemetlen.",
        "F or the left area: unpleasant. J or the right area: pleasant.": "F billentyű vagy a bal oldali mező: kellemetlen. J billentyű vagy a jobb oldali mező: kellemes.",
        "Left area: pleasant. Right area: unpleasant.": "Bal oldali mező: kellemes. Jobb oldali mező: kellemetlen.",
        "Left area: unpleasant. Right area: pleasant.": "Bal oldali mező: kellemetlen. Jobb oldali mező: kellemes.",
        // the start screen
        "These six words appear. Sort each one into its category:": "Ez a hat szó fordul elő. Sorold be mindegyiket a kategóriájába:",
        "First 12 practice trials with the sign XXXX, then 3 blocks of 48 trials and 4 short questions.": "Először 12 gyakorló próba következik az XXXX jelsorral, majd 3 blokk, egyenként 48 próbával, végül 4 rövid kérdés.",
        "Start 12 practice trials": "12 gyakorló próba indítása",
        // the progress line ("Block 2 von 3 · Durchgang 17 von 48")
        "Practice": "Gyakorlás",
        "Trial ": "Próba: ",
        " of 12": " / 12",
        "Block ": "Blokk: ",
        " of 3": " / 3",
        " of 48": " / 48",
        // the specification's feedback
        "Wrong category": "Rossz kategória",
        "No answer": "Nincs válasz",
        // the practice screen ("k von 12 richtig und rechtzeitig")
        "The practice is over.": "Vége a gyakorlásnak.",
        " of 12 correct and in time": " / 12 válasz helyes volt, és időben érkezett",
        "For these words the answer did not fit or came too late:": "Ezeknél a szavaknál a válasz hibás volt, vagy túl későn érkezett:",
        "Some answers came in under 200 ms, too fast to count. Answer once you have read the lower word.": "Néhány válasz túl gyors volt (200 ms alatti), ezért nem számít. Csak akkor válaszolj, ha már elolvastad az alsó szót.",
        "Some trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing); they do not count here.": "Néhány próbát technikai hiba zavart meg (az oldal a háttérbe került, egy másik ablak volt előtérben, megváltozott az ablak, vagy egyenetlen volt a megjelenítés időzítése); ezek itt nem számítanak.",
        "If the words or the task are difficult for you, you can skip the task with “Skip task”. That is fine.": "Ha nehéznek érzed a szavakat vagy a feladatot, a „Feladat kihagyása” gombbal kihagyhatod. Ez rendben van.",
        "The words and their categories:": "A szavak és a kategóriáik:",
        "In the main part a letter string appears above instead of XXXX. Keep responding to the lower word. 3 blocks of 48 trials with a pause between the blocks.": "Az éles próbákban az XXXX helyett egy betűsor jelenik meg felül. Továbbra is az alsó szóra reagálj. 3 blokk következik, egyenként 48 próbával, a blokkok között szünettel.",
        "Start main task": "Éles feladat indítása",
        // the pause between blocks
        "Pause. When you are ready, continue with “Continue”.": "Szünet. Ha készen állsz, a „Tovább” gombbal folytathatod.",
        "Next: block ": "Következő blokk: ",
        " of 3.": " / 3.",
        "Continue": "Tovább",
        // the four questions
        "Finally, four short questions about the letter strings follow, each for at most 6 seconds.": "Végül négy rövid kérdés következik a betűsorokról, mindegyikre legfeljebb 6 másodperced van.",
        "Question ": "Kérdés: ",
        " of 4": " / 4",
        "Which kind of word followed more often?": "Milyen szó követte gyakrabban?",
        "don't know": "nem tudom",
        "Keys 1 to 3, or the arrow keys and Enter.": "Billentyűk: 1–3, vagy a nyílbillentyűk és az Enter.",
        // the pause after a disturbance
        "The task paused: the page was in the background, another window was in front, or the window size or zoom changed during a trial. This trial is not counted. With “Resume”, the next trial follows.": "A feladat szünetel: egy próba közben az oldal a háttérbe került, egy másik ablak volt előtérben, vagy megváltozott az ablak mérete vagy a nagyítás. Ez a próba nem számít. A „Folytatás” gomb után a következő próba jön.",
        "The task paused because the page was in the background or another window was in front. Your last answer was saved. With “Resume”, the next trial follows.": "A feladat szünetel, mert az oldal a háttérbe került, vagy egy másik ablak volt előtérben. Az utolsó válaszodat elmentettük. A „Folytatás” gomb után a következő próba jön.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next trial follows.": "A feladat szünetel, mert az oldal a háttérbe került, vagy egy másik ablak volt előtérben. A „Folytatás” gomb után a következő próba jön.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next question follows.": "A feladat szünetel, mert az oldal a háttérbe került, vagy egy másik ablak volt előtérben. A „Folytatás” gomb után a következő kérdés jön.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the question is shown again.": "A feladat szünetel, mert az oldal a háttérbe került, vagy egy másik ablak volt előtérben. A „Folytatás” gomb után a kérdés még egyszer megjelenik.",
        "Resume": "Folytatás",
        "Done. Thank you.": "Kész. Köszönjük.",
        // "Skip task" and its question
        "Skip task": "Feladat kihagyása",
        "Skip the task? Your run is then not part of the class results.": "Kihagyod a feladatot? Akkor a válaszaid nem számítanak bele a kurzus eredményébe.",
        "Back to the task": "Vissza a feladathoz",
        "The question follows after this trial.": "A próba végén még egyszer rákérdezünk.",
        "You can confirm skipping after this question.": "A kihagyást a kérdés után erősítheted meg."
    }),
    summary: section({
        "Valence contingency learning: predictable word categories": "Valenciakontingencia tanulása: bejósolható szókategóriák",
        "You skipped the task. This run gives no values and is not part of the class results.": "Kihagytad a feladatot. Így nincsenek értékeid, és a válaszaid nem számítanak bele a kurzus eredményébe.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Ezen az eszközön ez a feladat már korábban is elindult. A mostani válaszaid külön számítanak, és nem részei a kurzus eredményének.",
        "More than 7 trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing). This run is therefore not part of the class comparison.": "Több mint 7 próbát technikai hiba zavart meg (az oldal a háttérbe került, egy másik ablak volt előtérben, megváltozott az ablak, vagy egyenetlen volt a megjelenítés időzítése). A válaszaid ezért nem számítanak bele a kurzussal való összehasonlításba.",
        // the specification's main value
        "Additional time for rare combinations: ": "Többletidő ritka kombinációknál: ",
        "Per letter string, the median of your correct answers in rare combinations minus that in frequent combinations (blocks 2 and 3), then the mean of the four differences. A minus sign means faster in rare combinations.": "Betűsoronként vesszük a helyes válaszaid reakcióidejének mediánját a ritka kombinációkban, és kivonjuk belőle a gyakori kombinációk mediánját (2. és 3. blokk), majd átlagoljuk a négy különbséget. A mínuszjel azt jelenti, hogy a ritka kombinációknál voltál gyorsabb.",
        // the specification's empty text
        "For a complete RT comparison, there are not enough correct answers for all four letter strings.": "A reakcióidők teljes összehasonlításához nincs mind a négy betűsornál elég helyes válasz.",
        "Frequent combination": "Gyakori kombináció",
        "Rare combination": "Ritka kombináció",
        "mean of four medians": "négy medián átlaga",
        "Errors, frequent": "Hibák (gyakori)",
        "Errors, rare": "Hibák (ritka)",
        "blocks 2 and 3": "2. és 3. blokk",
        "No answer in time": "Nem érkezett válasz időben",
        "blocks 2 and 3, of 96": "2. és 3. blokk, összesen 96 próba",
        "Under 200 ms": "200 ms alatt",
        "logged, not scored": "rögzítve, de nem számít",
        "Rare − frequent, category named": "Ritka − gyakori, kategória megnevezve",
        "Rare − frequent, category not named": "Ritka − gyakori, kategória nincs megnevezve",
        " of 4 letter strings": " / 4 betűsor",
        "Block 1 (lead-in, not in the main value): ": "1. blokk (kezdeti tanulás, nincs benne a fő értékben): ",
        "Block 2: ": "2. blokk: ",
        "Block 3: ": "3. blokk: ",
        "frequent ": "gyakori: ",
        " · rare ": " · ritka: ",
        "Your four letter strings": "A négy betűsorod",
        "Letter string": "Betűsor",
        "Mostly followed by": "Többnyire ezek követték",
        "Your answer": "A válaszod",
        "Fits?": "Egyezik?",
        "pleasant words": "kellemes szavak",
        "unpleasant words": "kellemetlen szavak",
        "pleasant": "kellemes",
        "unpleasant": "kellemetlen",
        "don't know": "nem tudom",
        "no answer": "nincs válasz",
        "fits": "egyezik",
        "does not fit": "nem egyezik",
        // the specification's sentence
        "Missing or wrong answers do not show that you learned without awareness.": "A hiányzó vagy hibás válaszok nem bizonyítják, hogy tudatosulás nélkül tanultál.",
        "These values describe this one run. They are not a diagnosis and say nothing about whether you like a letter string more or less.": "Ezek az értékek csak a mostani válaszaidat írják le. Nem jelentenek diagnózist, és nem mondják meg, hogy egy betűsor jobban vagy kevésbé tetszik-e neked."
    })
} satisfies TaskRuntimeCopyEntry
