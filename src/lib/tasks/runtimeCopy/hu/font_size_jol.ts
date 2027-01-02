import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word of the pool (fontSizeJolMaterials.ts): the
// stimulus words and the word key pass through these tables too
// (tests/fontSizeJol.test.ts). The German sentences are the
// specification's, in its du-form.
export default {
    instructions: section({
        "Learning and rating words": "Szavak tanulása és értékelése",
        "You will see 24 words one at a time. Try to remember as many as you can. After each word, estimate the chance that you will recall it at the end, from 0% to 100%.": "24 szót látsz egyesével. Jegyezz meg minél többet. Minden szó után becsüld meg 0% és 100% között, mennyire valószínű, hogy a végén fel tudod idézni.",
        "You will then have one minute to type the words you remember in any order.": "Ezután egy perced van arra, hogy tetszőleges sorrendben beírd a szavakat, amelyekre emlékszel.",
        "You will then have 45 seconds to type the words you remember in any order.": "Ezután 45 másodperced van arra, hogy tetszőleges sorrendben beírd a szavakat, amelyekre emlékszel.",
        "Please do not take notes.": "Ne jegyzetelj.",
        "First you practise with two words and 10 seconds of typing. In a classroom session, the explanation and results appear after the instructor releases them.": "Először két szóval gyakorolsz, és 10 másodperced van a beírásukra. Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "2 practice words, then 24 words and one recall": "2 gyakorló szó, majd 24 szó és egy felidézés"
    }),
    runner: section({
        "First a short practice: two words, each followed by your estimate, then 10 seconds to type them.": "Először egy rövid gyakorlás: két szó, mindegyik után egy becslés, végül 10 másodperc a beírásukra.",
        "Start practice": "Gyakorlás indítása",
        "Practice word ": "Gyakorló szó: ",
        " of 2": " / 2",
        "Word ": "Szó: ",
        " of 24": " / 24",
        // the judgement page (and the preview)
        "How likely are you to remember this word at the end?": "Mennyire valószínű, hogy a végén emlékezni fogsz erre a szóra?",
        "0% – certainly not": "0% – biztosan nem",
        "100% – certainly": "100% – biztosan igen",
        "Choose a value within 5 seconds. The bar shows the time left.": "Válassz egy értéket 5 másodpercen belül. A sáv a hátralévő időt mutatja.",
        // the recall
        "Type all the words you remember – in any order. Press Enter or choose Add after each word. Your entries so far stay visible.": "Írd be az összes szót, amelyre emlékszel, tetszőleges sorrendben. Minden szó után nyomd meg az Enter billentyűt, vagy válaszd a „Hozzáadás” gombot. A már beírt szavak láthatók maradnak.",
        "Remaining: ": "Hátralévő idő: ",
        "Remembered word": "Megjegyzett szó",
        "Add": "Hozzáadás",
        "Remove": "Eltávolítás",
        "Your entries": "A beírt szavaid",
        "Time is up. Your entries have been recorded.": "Lejárt az idő. A beírt szavaidat rögzítettük.",
        "Added: ": "Hozzáadva: ",
        "Please enter one word per entry.": "Egyszerre csak egy szót írj be.",
        "At most 40 characters per entry.": "Egyszerre legfeljebb 40 karaktert írhatsz be.",
        "This word is already in your list.": "Ez a szó már szerepel a listádon.",
        "Input limit reached: 40 entries.": "Elérted a felső határt: 40 beírt szó.",
        "The practice is over. Next come the 24 words, then the recall.": "Vége a gyakorlásnak. Most a 24 szó következik, utána a felidézés.",
        "Start main task": "Éles feladat indítása",
        "Run interrupted": "A feladat megszakadt",
        "The page was hidden, or the window size or the zoom changed during the task. This run is saved as interrupted and is not part of the class results.": "A feladat közben az oldal a háttérbe került, vagy megváltozott az ablak mérete vagy a nagyítás. A feladatot megszakadtként mentettük el, ezért a válaszaid nem számítanak bele a kurzus eredményébe.",
        "Continue": "Tovább"
    }),
    summary: section({
        "Metamemory: font size and judgments of learning": "Metamemória: betűméret és tanulási ítéletek",
        "Run interrupted: this run is not evaluated and is not part of the class results.": "A feladat megszakadt: a válaszaidat nem értékeljük ki, és nem számítanak bele a kurzus eredményébe.",
        "This run repeats an earlier start on this device. It is counted separately and is not part of the class results.": "Ezen az eszközön ez a feladat már korábban is elindult. A mostani válaszaid külön számítanak, és nem részei a kurzus eredményének.",
        "There are too few ratings in one or both font sizes to compare expectations.": "Az egyik vagy mindkét betűméretnél túl kevés a becslés, ezért a várt felidézést nem lehet összehasonlítani.",
        "You did not enter any words. The recall rate is 0 %.": "Egyetlen szót sem írtál be. A felidézési arány 0%.",
        "Expectation: large − small": "Várt felidézés: nagy − kis",
        "Recall: large − small": "Felidézés: nagy − kis",
        "pts": "százalékpont",
        "mean rating, large minus small print": "átlagos becslés, nagy mínusz kis betűméret",
        "recalled share, large minus small print": "felidézett arány, nagy mínusz kis betűméret",
        "Small print": "Kis betűméret",
        "Large print": "Nagy betűméret",
        "mean rating; recalled": "átlagos becslés; felidézve:",
        "of 12": "/ 12",
        "Rating minus recall on the words you rated (over- or underestimation): small print": "Becslés mínusz felidézés azoknál a szavaknál, amelyekre becslést adtál (túlbecslés vagy alábecslés): kis betűméret",
        ", large print": ", nagy betűméret",
        "This describes your run. A short run of 24 words varies a lot; the class comparison says more.": "Ez csak a mostani válaszaidat írja le. Egy ilyen rövid, 24 szavas feladat eredménye erősen ingadozik, az összehasonlítás a kurzussal többet mond.",
        "Show the words": "Szavak megjelenítése",
        "Word": "Szó",
        "Print": "Betűméret",
        "Your rating": "A becslésed",
        "Recalled": "Felidézve",
        "large": "nagy",
        "small": "kicsi",
        "none": "nincs",
        "yes": "igen",
        "with a typo": "elírással",
        "no": "nem",
        "Other entries are counted but not kept.": "Az egyéb beírt szavakat megszámoljuk, de nem tároljuk."
    })
} satisfies TaskRuntimeCopyEntry
