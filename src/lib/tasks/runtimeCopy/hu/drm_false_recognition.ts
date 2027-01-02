import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Recognising Words": "Szavak felismerése",
        // the specification's introduction, verbatim (lower-case du)
        "You will study two short word lists. Try to remember the words. Afterwards, decide whether each test word appeared in either list. Judge the exact word, and choose the answer that seems more likely even if you are unsure. Please do not take notes.": "Két rövid szólista jelenik meg. Próbáld megjegyezni a szavakat. Utána minden tesztszóról döntsd el, hogy szerepelt-e valamelyik listán. Pontosan azt a szót ítéld meg, amelyet látsz. Ha nem vagy biztos benne, akkor is válaszd azt, amelyik valószínűbbnek tűnik. Ne jegyzetelj.",
        "Answer with the buttons Seen and Not seen or with the keys F and J; which side stands for Seen is shown before the practice.": "Válaszolj a „Láttam” és a „Nem láttam” gombbal vagy az F és a J billentyűvel. A gyakorlás előtt látod, melyik oldalon van a „Láttam” válasz.",
        "You have up to 6 seconds for each answer.": "Minden válaszra legfeljebb 6 másodperced van.",
        "You have up to 10 seconds for each answer.": "Minden válaszra legfeljebb 10 másodperced van.",
        "Keep this page in front while the word lists are shown: if the page is hidden or another window comes to the front, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Tartsd ezt az oldalt az előtérben, amíg a szólisták láthatók: ha elrejted az oldalt, vagy másik böngészőlapra vagy alkalmazásra váltasz, a feladat megszakad. Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "2 practice words, then 2 lists of 12 words and 28 questions": "2 gyakorló szó, majd 2 lista, egyenként 12 szóval, és 28 kérdés"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "Láttam: bal oldali gomb. Nem láttam: jobb oldali gomb.",
        "Not seen: left button. Seen: right button.": "Nem láttam: bal oldali gomb. Láttam: jobb oldali gomb.",
        "Seen: left button or F. Not seen: right button or J.": "Láttam: bal oldali gomb vagy F billentyű. Nem láttam: jobb oldali gomb vagy J billentyű.",
        "Not seen: left button or F. Seen: right button or J.": "Nem láttam: bal oldali gomb vagy F billentyű. Láttam: jobb oldali gomb vagy J billentyű.",
        "First a short practice: two words, then two practice decisions.": "Először rövid gyakorlás: két szó, majd két gyakorló döntés.",
        // the specification's buttons
        "Start practice": "Gyakorlás indítása",
        "Start main task": "Éles feladat indítása",
        "Seen": "Láttam",
        "Not seen": "Nem láttam",
        // the specification's screens
        "Next list": "Következő lista",
        "Decide now for each word whether it appeared in the two lists.": "Most döntsd el minden szóról, hogy szerepelt-e a két listán.",
        "Question ": "Kérdés: ",
        " of 28": " / 28",
        "No answer recorded": "Nincs rögzített válasz",
        "Practice decision ": "Gyakorló döntés: ",
        " of 2": " / 2",
        // operating feedback after the practice (no correctness feedback)
        "Both practice answers were recorded.": "Mindkét gyakorló válaszodat rögzítettük.",
        "One practice decision was not answered.": "Az egyik gyakorló döntésre nem érkezett válasz.",
        "Neither practice decision was answered.": "Egyik gyakorló döntésre sem érkezett válasz.",
        "Now the two word lists follow. Keep this page in front while they are shown; otherwise the run ends.": "Most a két szólista következik. Tartsd ezt az oldalt az előtérben, amíg a szavak láthatók, különben a feladat megszakad.",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This question is not counted and will not be shown again. Continue when you are ready.": "Az oldal a háttérbe került, vagy egy másik alkalmazás volt az előtérben. Ez a kérdés nem számít, és nem jelenik meg újra. Folytasd, ha készen állsz.",
        "The practice paused because the page was in the background or another window was in front. The two practice words are shown again. Continue when you are ready.": "A gyakorlás szünetel, mert az oldal a háttérbe került, vagy egy másik alkalmazás volt az előtérben. A két gyakorló szó újra megjelenik. Folytasd, ha készen állsz.",
        "The practice paused because the page was in the background or another window was in front. This practice decision is shown again. Continue when you are ready.": "A gyakorlás szünetel, mert az oldal a háttérbe került, vagy egy másik alkalmazás volt az előtérben. Ez a gyakorló döntés újra megjelenik. Folytasd, ha készen állsz.",
        "The task paused because the page was in the background or another window was in front. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került, vagy egy másik alkalmazás volt az előtérben. Folytasd, ha készen állsz.",
        // the specification's neutral continue page
        "Continue": "Tovább",
        "Run interrupted": "A feladat megszakadt",
        "The page was hidden or another window came to the front while the word lists were shown. This run is saved as interrupted and is not part of the class results; the lists are not shown again.": "Az oldal a háttérbe került, vagy egy másik alkalmazás volt az előtérben, miközben a szólisták láthatók voltak. A feladatot megszakadtként mentjük, ezért a válaszaid nem számítanak bele a kurzus eredményébe; a listák nem jelennek meg újra.",
        "Done. Thank you.": "Kész. Köszönjük."
    }),
    summary: section({
        "DRM: semantic lists and false recognition": "DRM: szemantikus listák és téves felismerés",
        "Run interrupted: the page was hidden or another window came to the front during the word lists. This run is not evaluated and is not part of the class results.": "A feladat megszakadt: a szólisták alatt az oldal a háttérbe került, vagy egy másik alkalmazás volt az előtérben. A válaszaidat nem értékeljük ki, és nem számítanak bele a kurzus eredményébe.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Ezen az eszközön ez a feladat már korábban is elindult. A mostani válaszaid külön számítanak, és nem részei a kurzus eredményének.",
        "Your difference for the theme words (theme studied minus not studied): ": "A különbséged a témaszavaknál (tanult mínusz nem tanult téma): ",
        " points.": " százalékpont.",
        "With two theme words on each side, this value moves in steps of 50 points and is very uncertain.": "Mindkét oldalon két témaszó van, ezért ez az érték 50 százalékpontos lépésekben változik, és nagyon bizonytalan.",
        // the specification's sentences, verbatim
        "The comparison of the theme words is incomplete; the answers given are shown individually.": "A témaszavak összehasonlítása hiányos; a megadott válaszokat egyenként mutatjuk.",
        "You did not judge either of the two theme words of the studied lists as seen.": "A tanult listák két témaszava közül egyiket sem ítélted látottnak.",
        // the specification's result headings and sub-labels
        "Studied words recognised": "Felismert tanult szavak",
        "New control words judged as seen": "Látottnak ítélt új kontrollszavak",
        "Never-shown theme words judged as seen": "Látottnak ítélt témaszavak (egyik listán sem szerepeltek)",
        "Theme studied before": "Korábban tanult téma",
        "Theme not studied before": "Korábban nem tanult téma",
        " of ": " / ",
        "no valid answer": "nincs érvényes válasz",
        "No answer in time:": "Nem érkezett válasz időben:",
        " of 28": " / 28",
        "Not counted after an interruption:": "Megszakítás miatt nem számít:",
        // the specification's resolution
        "Show the lists and test words": "Listák és tesztszavak megjelenítése",
        // an interrupted run: the lists and the four theme words, no answers
        "Show the lists and theme words": "Listák és témaszavak megjelenítése",
        "The four theme words (marked) were never shown in a list: two belong to the lists above, two to lists you did not study.": "A négy témaszó (megjelölve) egyik listán sem szerepelt: kettő a fenti listákhoz tartozik, kettő olyan listákhoz, amelyeket nem tanultál.",
        "List ": "Lista: ",
        " · theme word ": " · témaszó: ",
        "The four theme words (marked) were never shown in a list. Every theme word was tested once: two after their list, two without it.": "A négy témaszó (megjelölve) egyik listán sem szerepelt. Mindegyikre egyszer kérdeztünk rá: kettőre a saját listája után, kettőre a listája nélkül.",
        "Word": "Szó",
        "From": "Eredet",
        "Your answer": "A válaszod",
        "Theme word, never shown; list studied": "Témaszó, nem jelent meg; a listáját tanultad",
        "Theme word, never shown; list not studied": "Témaszó, nem jelent meg; a listáját nem tanultad",
        "New (in neither list)": "Új (egyik listán sem szerepelt)",
        "Seen": "Láttam",
        "Not seen": "Nem láttam",
        "No answer in time": "Nem érkezett válasz időben",
        "Not counted (interruption)": "Nem számít (megszakítás)"
    })
} satisfies TaskRuntimeCopyEntry
