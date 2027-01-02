import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Judging symbols": "Jelek megítélése",
        // the specification's intro (lower-case du)
        "You will briefly see a photograph or a grey square, followed by an unfamiliar symbol. Judge only the symbol: does it look more pleasant or more unpleasant to you? There is no correct answer. Respond with your first impression when the black-and-white pattern appears. The preceding image may influence your impression; try to base your answer only on the symbol. There are six practice trials and two sections of 30 trials. In a classroom session, the explanation and results appear after the instructor releases them.": "Egy pillanatra fényképet vagy szürke négyzetet látsz, utána egy ismeretlen jelet. Csak a jelet ítéld meg: inkább kellemesnek vagy inkább kellemetlennek tűnik? Nincs helyes válasz. Az első benyomásod szerint válaszolj, amint megjelenik a fekete-fehér minta. Az előtte látott kép befolyásolhatja a benyomásodat; próbálj csak a jel alapján válaszolni. Hat gyakorló próba lesz, majd két szakasz, egyenként 30 próbával. Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "Answer with F and J or with the two answer fields under the picture frame. Which side stands for rather pleasant is shown before the practice.": "Válaszolj az F és a J billentyűvel vagy a képkeret alatti két válaszgombbal. A gyakorlás előtt látod, melyik oldal jelenti azt, hogy inkább kellemes.",
        "Two symbols of the kind you will judge:": "Két példa a megítélendő jelekre:",
        "6 practice trials, then 60 trials in 2 sections": "6 gyakorló próba, majd 60 próba 2 szakaszban"
    }),
    runner: section({
        // the specification's mapping line, mirrored for the right side
        "F / left: rather pleasant. J / right: rather unpleasant.": "F / bal: inkább kellemes. J / jobb: inkább kellemetlen.",
        "F / left: rather unpleasant. J / right: rather pleasant.": "F / bal: inkább kellemetlen. J / jobb: inkább kellemes.",
        "rather pleasant": "inkább kellemes",
        "rather unpleasant": "inkább kellemetlen",
        // the specification's content note
        "The task contains pleasant and unpleasant pictures of everyday scenes, animals and nature.": "A feladatban kellemes és kellemetlen képek szerepelnek hétköznapi helyzetekről, állatokról és a természetről.",
        "Loading the pictures …": "A képek betöltése…",
        // the specification's load-error text
        "The pictures have not fully loaded yet. Please try again.": "A képek még nem töltődtek be teljesen. Próbáld újra.",
        "Try again": "Próbáld újra",
        "First six practice trials, then two sections of 30 symbols.": "Először hat gyakorló próba, majd két szakasz, egyenként 30 jellel.",
        "Start practice": "Gyakorlás indítása",
        "Skip today": "Ma kihagyom",
        "Get ready …": "Készülj…",
        "Practice": "Gyakorlás",
        "Trial ": "Próba: ",
        " of 6": " / 6",
        "Section ": "Szakasz: ",
        " of 2": " / 2",
        " of 60 done": " / 60 kész",
        // the practice interval (the specification's texts)
        "Answer recorded": "Válasz rögzítve",
        "Please answer once the pattern appears": "Csak akkor válaszolj, ha már megjelent a minta",
        "Fewer than four answers came in time. Please answer as soon as the black-and-white pattern appears. The practice is repeated once in a new order.": "Négynél kevesebb válasz érkezett időben. Válaszolj, amint megjelenik a fekete-fehér minta. A gyakorlás egyszer megismétlődik, új sorrendben.",
        "Repeat practice": "Gyakorlás ismétlése",
        "In the practice, fewer than four answers came in time again, so the task ends here without the main part.": "A gyakorlásban most is négynél kevesebb válasz érkezett időben, ezért a feladat itt véget ér, az éles rész nélkül.",
        "Your participation is counted.": "A részvételed így is számít.",
        "Continue": "Tovább",
        "The practice is over. Two sections of 30 symbols follow; from now on, no message appears after your answers.": "Vége a gyakorlásnak. Két szakasz következik, egyenként 30 jellel; mostantól a válaszaid után nem jelenik meg üzenet.",
        "Section 1 of 2 – Start": "1. szakasz a 2-ből – Indítás",
        "Short break. Continue when you are ready.": "Rövid szünet. Folytasd, ha készen állsz.",
        // the specification's button before the second section
        "Section 2 of 2 – Continue": "2. szakasz a 2-ből – Tovább",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This practice trial is shown again. Continue when you are ready.": "A feladat szünetel, mert egy próba közben megváltozott az ablak mérete, a nagyítás vagy a tájolás. Ez a gyakorló próba újra megjelenik. Folytasd, ha készen állsz.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Continue when you are ready.": "A feladat szünetel, mert egy próba közben megváltozott az ablak mérete, a nagyítás vagy a tájolás. Ez a próba nem számít. Folytasd, ha készen állsz.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "A feladat szünetel, mert megváltozott az ablak mérete, a nagyítás vagy a tájolás. Folytasd, ha készen állsz.",
        "The task paused because the page was in the background or not in focus. This practice trial is shown again. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került, vagy nem volt aktív. Ez a gyakorló próba újra megjelenik. Folytasd, ha készen állsz.",
        "The task paused because the page was in the background or not in focus. This trial is not counted. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került, vagy nem volt aktív. Ez a próba nem számít. Folytasd, ha készen állsz.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került, vagy nem volt aktív. Folytasd, ha készen állsz.",
        // the specification's closing question and its five options
        "Did you base your answers mainly on the symbols or on the preceding pictures?": "A válaszaidnál inkább a jelekre vagy az előttük látott képekre támaszkodtál?",
        "The symbols": "A jelekre",
        "The preceding pictures": "Az előttük látott képekre",
        "Both": "Mindkettőre",
        "Unsure": "Nem vagyok biztos benne",
        "Prefer not to say": "Nem szeretnék válaszolni",
        // the specification's closing line in a session
        "You are done. Please wait for the joint evaluation.": "Elkészültél. Várd meg a közös megbeszélést.",
        "Done. Thank you.": "Kész. Köszönjük."
    }),
    summary: section({
        "Affect Misattribution Procedure (AMP)": "Affektív téves attribúciós eljárás (AMP)",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Ezen az eszközön ez a feladat már korábban is elindult. A mostani válaszaid külön számítanak, és nem részei a kurzus eredményének.",
        "You skipped the task today.": "Ma kihagytad a feladatot.",
        "Your participation is counted.": "A részvételed így is számít.",
        "In both practice rounds, fewer than four answers came in time, so the main part did not take place.": "Mindkét gyakorlásban négynél kevesebb válasz érkezett időben, ezért az éles rész elmaradt.",
        "Your observed difference (positive minus negative photo): ": "A nálad mért különbség (pozitív mínusz negatív fénykép): ",
        " points.": " százalékpont.",
        "The value describes this run only.": "Az érték csak a mostani válaszaidat írja le.",
        "Not all 60 trials were completed, so no comparison value is calculated for your run.": "Nem fejezted be mind a 60 próbát, ezért a válaszaidból nem számítunk összehasonlító értéket.",
        // the specification's personal failure text
        "In at least one picture condition there are fewer than twelve valid judgements. Therefore no comparison value is calculated for your run.": "Legalább az egyik képfeltételben tizenkettőnél kevesebb érvényes ítéleted van. Ezért a válaszaidból nem számítunk összehasonlító értéket.",
        "Judged rather pleasant, of your valid judgements": "Inkább kellemesnek ítélt jelek az érvényes ítéleteid között",
        "Before the symbol": "A jel előtt",
        "Rather pleasant": "Inkább kellemes",
        "Share": "Arány",
        "Positive photo": "Pozitív fénykép",
        "Grey square": "Szürke négyzet",
        "Negative photo": "Negatív fénykép",
        " of ": " / ",
        "Difference": "Különbség",
        "points": "százalékpont",
        "positive minus negative photo": "pozitív mínusz negatív fénykép",
        "Valid judgements": "Érvényes ítéletek",
        "of 60": "60-ból",
        "No answer in time": "Nem érkezett válasz időben",
        "Answers under 100 ms": "Válaszok 100 ms alatt",
        "Technically invalid trials (interruptions, display timing):": "Technikai okból kizárt próbák (megszakítás, megjelenítési idő):",
        // F / J presses and touches of an answer field
        "Presses before the pattern:": "Túl korai válasz (a minta előtt):",
        // the specification's material note
        "The neutral condition showed a grey square. It therefore also differed from the photographs in its picture content and its visual complexity. For the main conclusion we compare the positive and the negative photographs.": "A semleges feltételben szürke négyzet jelent meg. Ez a képi tartalmában és a vizuális összetettségében is eltért a fényképektől. A fő következtetéshez a pozitív és a negatív fényképeket hasonlítjuk össze."
    })
} satisfies TaskRuntimeCopyEntry
