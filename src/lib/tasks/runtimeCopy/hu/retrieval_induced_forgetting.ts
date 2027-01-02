import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form; the words,
// categories, stems and practice words are stimuli and never keys here,
// and the task has no substring entry (tests/retrievalInducedForgetting.test.ts
// checks both pools against every section).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Categories and examples": "Kategóriák és példák",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "Párok jelennek meg, egy-egy kategória és a hozzá tartozó példa, mint az IDŐJÁRÁS – Jégeső. Jól jegyezd meg a párokat. Utána néhány példára rákérdezünk: látod a kategóriát és a szó elejét, és beírod az egész szót. Egy rövid számjegyes feladat után újabb kérdések következnek a párokról. Ne készíts jegyzetet, és hagyd ezt az oldalt az előtérben.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét."
    }),
    runner: section({
        // the example on the instructions page and the field's button
        "Next": "Következő",
        // the start screen: the title, the intro and the specification's buttons
        "Categories and examples": "Kategóriák és példák",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "Párok jelennek meg, egy-egy kategória és a hozzá tartozó példa, mint az IDŐJÁRÁS – Jégeső. Jól jegyezd meg a párokat. Utána néhány példára rákérdezünk: látod a kategóriát és a szó elejét, és beírod az egész szót. Egy rövid számjegyes feladat után újabb kérdések következnek a párokról. Ne készíts jegyzetet, és hagyd ezt az oldalt az előtérben.",
        "Try the procedure": "Kipróbálás",
        "Skip task": "Feladat kihagyása",
        // the screens between the phases: the specification's sentences, verbatim
        "The practice was paused. Continue when you are ready.": "A gyakorlás szünetel. Folytasd, ha készen állsz.",
        "Continue": "Tovább",
        "Now two sample questions. Type the whole word and press Enter or “Next”.": "Most két próbakérdés következik. Írd be az egész szót, és nyomd meg az Enter billentyűt vagy a „Következő” gombot.",
        "Start the sample questions": "Próbakérdések indítása",
        "You will now see 24 pairs of a category and an example, each for 3 seconds. Remember as many pairs as you can. Please do not take notes.": "Most 24 pár jelenik meg, egy-egy kategória és példa, mindegyik 3 másodpercig. Jegyezz meg minél több párt. Ne készíts jegyzetet.",
        "Start the pairs": "Párok megjelenítése",
        "The page was in the background, so the pairs were interrupted. This run does not count for the class comparison; you can still finish the task.": "Az oldal a háttérbe került, ezért a párok bemutatása megszakadt. A mostani válaszaid nem számítanak bele a kurzus eredményébe, de a feladatot befejezheted.",
        "Now some questions about the pairs. You see the category and the first two letters of a word from the pairs. Type the whole word and press Enter or “Next”. If nothing comes to mind, just press “Next”. You have up to 7 seconds each.": "Most néhány kérdés következik a párokról. Látod a kategóriát és az egyik szó első két betűjét. Írd be az egész szót, és nyomd meg az Enter billentyűt vagy a „Következő” gombot. Ha semmi nem jut eszedbe, csak nyomd meg a „Következő” gombot. Kérdésenként legfeljebb 7 másodperced van.",
        "Start the questions": "Kérdések indítása",
        "The page was in the background, so the questions were interrupted. This run does not count for the class comparison; you can still finish the task.": "Az oldal a háttérbe került, ezért a kérdések megszakadtak. A mostani válaszaid nem számítanak bele a kurzus eredményébe, de a feladatot befejezheted.",
        "A short task with digits: decide for each digit whether it is even or odd. Key F or “even”, key J or “odd”. Each digit stays for 3 seconds.": "Rövid feladat számjegyekkel: mindegyikről döntsd el, hogy páros vagy páratlan. Páros: F billentyű vagy a „páros” gomb. Páratlan: J billentyű vagy a „páratlan” gomb. Minden számjegy 3 másodpercig látható.",
        "Start the digits": "Számjegyek indítása",
        "Finally: you see a category and the first letter of a word from the pairs. Type the whole word. There is no feedback. You have up to 8 seconds each.": "Végül: látsz egy kategóriát és egy szó első betűjét a párokból. Írd be az egész szót. Nincs visszajelzés. Kérdésenként legfeljebb 8 másodperced van.",
        "Start the final questions": "Záró kérdések indítása",
        "The page was in the background. This question does not count. The next question follows.": "Az oldal a háttérbe került. Ez a kérdés nem számít. A következő kérdéssel folytatjuk.",
        "Done. Your answers are saved.": "Kész. A válaszaidat elmentettük.",
        // the progress lines: exact entries only (no key of this task occurs in a stimulus)
        "Practice · Pair ": "Gyakorlás · pár: ",
        " of 2": " / 2",
        "Pair ": "Pár: ",
        " of 24": " / 24",
        "Practice · Question ": "Gyakorlás · kérdés: ",
        "Question ": "Kérdés: ",
        " of 18": " / 18",
        "Digit ": "Számjegy: ",
        " of 10": " / 10",
        // the sample questions' feedback, the field's name and status lines, the practice hint
        "Correct.": "Helyes.",
        "The word was: ": "A keresett szó: ",
        "word begins with": "a szó eleje:",
        "Please type one word only.": "Csak egy szót írj be.",
        "At most 40 characters.": "Legfeljebb 40 karakter.",
        "Nothing comes to mind? Just press “Next”.": "Semmi nem jut eszedbe? Csak nyomd meg a „Következő” gombot.",
        // the digits
        "Even or odd?": "Páros vagy páratlan?",
        "even": "páros",
        "odd": "páratlan",
        // "End task" (the platform's EndTaskControl): the specification's wording
        "End task": "Feladat leállítása",
        "End the task now? Your answers so far will then not be analysed.": "Leállítod a feladatot? Akkor az eddigi válaszaidat nem értékeljük ki.",
        "Continue task": "Feladat folytatása",
        "The task stops after the current pair, question or digit.": "A feladat a mostani pár, kérdés vagy számjegy után leáll."
    }),
    summary: section({
        "You skipped the task.": "Kihagytad a feladatot.",
        "You ended the task early. No result was computed.": "A feladatot idő előtt leállítottad. Nem számoltunk eredményt.",
        // the specification's four tiles and two sentences
        "Practised words (Rp+)": "Gyakorolt szavak (Rp+)",
        "Comparison words for Rp+ (Nrp+)": "Összehasonlító szavak az Rp+ szavakhoz (Nrp+)",
        "Unpractised words from practised categories (Rp−)": "Gyakorolt kategóriák nem gyakorolt szavai (Rp−)",
        "Comparison words for Rp− (Nrp−)": "Összehasonlító szavak az Rp− szavakhoz (Nrp−)",
        " of ": " / ",
        "Your difference Nrp− minus Rp−: ": "A különbség nálad, Nrp− mínusz Rp−: ",
        "Your practice benefit Rp+ minus Nrp+: ": "A gyakorlás haszna nálad, Rp+ mínusz Nrp+: ",
        "cannot be determined": "nem állapítható meg",
        " points": " százalékpont",
        "In the first questions you practised words from: ": "Az első kérdéseknél ezekből a kategóriákból gyakoroltál szavakat: ",
        "With six words each, a single word shifts your value by about 17 points. Your own value is therefore very uncertain; only the class mean says something.": "Feltételenként csak hat szó van, ezért egyetlen szó körülbelül 17 százalékponttal tolja el az értékedet. A saját értéked így nagyon bizonytalan, csak a kurzus átlaga informatív.",
        // why the run is not in the comparison (the specification's example for the study)
        "Your run is not in the class comparison because it repeats an earlier start on this device.": "A válaszaid nem számítanak bele a kurzus eredményébe, mert ezen az eszközön ez a feladat már korábban is elindult.",
        "Your run is not in the class comparison because the first questions were interrupted.": "A válaszaid nem számítanak bele a kurzus eredményébe, mert az első kérdések megszakadtak.",
        "Your run is not in the class comparison because the pairs were interrupted.": "A válaszaid nem számítanak bele a kurzus eredményébe, mert a párok bemutatása megszakadt.",
        "Your run is not in the class comparison because the first questions have no answer.": "A válaszaid nem számítanak bele a kurzus eredményébe, mert az első kérdésekre nem érkezett válasz.",
        "Your run is not in the class comparison because the final questions have no answer.": "A válaszaid nem számítanak bele a kurzus eredményébe, mert a záró kérdésekre nem érkezett válasz.",
        "Your run is not in the class comparison because too few questions were valid.": "A válaszaid nem számítanak bele a kurzus eredményébe, mert túl kevés érvényes kérdés volt.",
        "Your run is not in the class comparison because it used an earlier word list.": "A válaszaid nem számítanak bele a kurzus eredményébe, mert egy korábbi szólistával készültek.",
        // the specification's debriefing: in a session, and on /try
        "Which categories you practised was assigned at random. The server handed out four versions in turn, so across the class every category and every word was practised about equally often. The question was how practising some words affects the other words of the same category.": "Véletlenszerű volt, hogy mely kategóriákat gyakoroltad. A szerver felváltva négy változatot osztott ki, így a kurzusban minden kategóriát és minden szót nagyjából ugyanannyian gyakoroltak. A kérdés az volt, hogyan hat egyes szavak gyakorlása ugyanannak a kategóriának a többi szavára.",
        "Which categories you practised was assigned at random. Across many people, every category and every word is practised equally often. The question was how practising some words affects the other words of the same category.": "Véletlenszerű volt, hogy mely kategóriákat gyakoroltad. Sok résztvevő esetén minden kategóriát és minden szót ugyanannyian gyakorolnak. A kérdés az volt, hogyan hat egyes szavak gyakorlása ugyanannak a kategóriának a többi szavára.",
        // the projector's panel (rendered with this section)
        "German word material": "Német szóanyag",
        "English word material": "Angol szóanyag",
        "Half": "Kategóriák fele",
        "Category": "Kategória",
        "Set 1": "1. készlet",
        "Set 2": "2. készlet",
        "The server assigned per person which half and which set were practised (versions A1, A2, B1, B2).": "A szerver résztvevőnként osztotta ki, hogy a kategóriák melyik felét és melyik készletet kell gyakorolni (változatok: A1, A2, B1, B2)."
    })
} satisfies TaskRuntimeCopyEntry
