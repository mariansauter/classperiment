import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        // the neutral title and the specification's instruction, verbatim (lower-case du)
        "Remembering a word list": "Egy szólista megjegyzése",
        "You will see single words in a moment. Try to remember them. After a short task in between, type all the words you still remember. The order is up to you.": "Mindjárt szavak jelennek meg, egyenként. Próbáld megjegyezni őket. Egy rövid közbülső feladat után írd be az összes szót, amelyre még emlékszel. A sorrend nem számít.",
        "Please do not take notes.": "Ne készíts jegyzetet.",
        "First you practise with two words and 10 seconds of typing.": "Először két szóval gyakorolsz, a beírásra 10 másodperced van.",
        "Keep this page in front while the words and the digits are shown. In a classroom session, the explanation and results appear after the instructor releases them.": "Az oldal maradjon az előtérben, amíg a szavak és a számjegyek láthatók. Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "2 practice words, then 36 words, ten digits and 90 seconds of typing": "2 gyakorló szó, majd 36 szó, tíz számjegy és 90 másodperc a beírásra"
    }),
    runner: section({
        // the example on the instructions page
        "Remembered word": "Megjegyzett szó",
        "Add": "Hozzáadás",
        // the start screen: the specification's sentence before the start (lower-case du)
        "Some words refer to danger or unpleasant feelings. You can skip this task or end it at any time.": "Néhány szó veszélyre vagy kellemetlen érzésekre utal. A feladatot kihagyhatod, és bármikor abbahagyhatod.",
        "First a short practice: two words, then 10 seconds to type them.": "Először egy rövid gyakorlás: két szó, majd 10 másodperc a beírásukra.",
        "Start practice": "Gyakorlás indítása",
        "Skip task": "Feladat kihagyása",
        // the digits
        "Even or odd?": "Páros vagy páratlan?",
        "even": "páros",
        "odd": "páratlan",
        // the recall: the specification's hint, verbatim (lower-case du), and the panel's lines
        "Time left: ": "Hátralévő idő: ",
        "Enter one word at a time and confirm it with Enter or “Add”. You can remove or correct entries until the time is up.": "Egyszerre egy szót írj be, és erősítsd meg az Enter billentyűvel vagy a „Hozzáadás” gombbal. Amíg le nem jár az idő, a beírt szavakat eltávolíthatod vagy kijavíthatod.",
        "Remove": "Eltávolítás",
        "Your entries": "A beírt szavaid",
        "Your entries have been recorded.": "A beírt szavaidat elmentettük.",
        "Added: ": "Hozzáadva: ",
        "Please enter one word per entry.": "Egyszerre csak egy szót írj be.",
        "At most 40 characters per entry.": "Egy szó legfeljebb 40 karakter lehet.",
        "This word is already in your list.": "Ez a szó már szerepel a listádon.",
        "Input limit reached: 40 entries.": "Elérted a felső határt: 40 szó.",
        "Finish recall": "Felidézés befejezése",
        "Finish the recall now? You cannot enter more words afterwards.": "Befejezed a felidézést? Utána már nem írhatsz be több szót.",
        "Keep typing": "Beírás folytatása",
        "Finish": "Befejezés",
        "Your recall took": "A felidézés időtartama:",
        " seconds": " másodperc",
        " second": " másodperc",
        "Time is up.": "Lejárt az idő.",
        // the screens between
        "The practice was paused. The two practice words are shown again. Continue when you are ready.": "A gyakorlás szünetel. A két gyakorló szó még egyszer megjelenik. Folytasd, ha készen állsz.",
        "Continue": "Tovább",
        "The practice is over. The word list follows now.": "Vége a gyakorlásnak. Most a szólista következik.",
        "Then ten digits appear, 3 seconds each. Decide for each digit whether it is even or odd. Then you have 90 seconds to type the words.": "Ezután tíz számjegy jelenik meg, mindegyik 3 másodpercig. Mindegyikről döntsd el, hogy páros vagy páratlan. Utána 90 másodperced van a szavak beírására.",
        "Even: left button or F. Odd: right button or J.": "Páros: bal oldali gomb vagy F billentyű. Páratlan: jobb oldali gomb vagy J billentyű.",
        "Even: left button. Odd: right button.": "Páros: bal oldali gomb. Páratlan: jobb oldali gomb.",
        "Keep this page in front while the words and the digits are shown.": "Az oldal maradjon az előtérben, amíg a szavak és a számjegyek láthatók.",
        "Start the word list": "Szólista indítása",
        // the specification's sentence for a missing study phase, verbatim; the digits drafted alike
        "The word list was interrupted; this recall is not part of the class comparison.": "A szólista megszakadt, ezért ez a felidézés nem számít bele a kurzus eredményébe.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "A számjegyes feladat megszakadt, ezért ez a felidézés nem számít bele a kurzus eredményébe.",
        "The list is not shown again. The digits and the recall follow; you will see your own result.": "A lista nem jelenik meg újra. Most a számjegyek és a felidézés következik, utána látod a saját eredményedet.",
        "The remaining digits and the recall follow; you will see your own result.": "Most a hátralévő számjegyek és a felidézés következik, utána látod a saját eredményedet.",
        "The recall follows; you will see your own result.": "Most a felidézés következik, utána látod a saját eredményedet.",
        // "End task" (the platform's EndTaskControl)
        "End task": "Feladat leállítása",
        "End the task now? Your answers so far are then not evaluated.": "Leállítod a feladatot? Akkor az eddigi válaszaidat nem értékeljük ki.",
        "Continue the task": "Feladat folytatása",
        "End the task": "Leállítás",
        "The task ends after the current word or digit.": "A feladat a mostani szó vagy számjegy után leáll."
    }),
    summary: section({
        // the specification's group headings (held until the resolution)
        "Negative / threat": "Negatív / fenyegetés",
        "Neutral / tools": "Semleges / szerszámok",
        "Neutral / mixed": "Semleges / vegyes",
        "(recalled)": "(felidézve)",
        "Emotional word memory and semantic relatedness": "Érzelmi szavak emlékezete és szemantikai kapcsolat",
        "You skipped the task.": "Kihagytad a feladatot.",
        "You ended the task early. No result was computed.": "A feladatot idő előtt leállítottad. Nem számoltunk eredményt.",
        "The word list was interrupted; this recall is not part of the class comparison.": "A szólista megszakadt, ezért ez a felidézés nem számít bele a kurzus eredményébe.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "A számjegyes feladat megszakadt, ezért ez a felidézés nem számít bele a kurzus eredményébe.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Ezen az eszközön ez a feladat már korábban is elindult. A mostani válaszaid külön számítanak, és nem részei a kurzus eredményének.",
        "Your difference, negative minus tool words: ": "A különbség nálad, negatív szavak mínusz szerszámnevek: ",
        " points.": " százalékpont.",
        "Descriptive comparisons: negative minus mixed words": "Leíró összehasonlítás. Negatív szavak mínusz vegyes szavak:",
        " points, tool minus mixed words": " százalékpont, szerszámnevek mínusz vegyes szavak:",
        "With twelve words per group, each value moves in steps of about 8 points.": "Csoportonként tizenkét szó van, ezért minden érték körülbelül 8 százalékpontos lépésekben változik.",
        " of 12": " / 12",
        "Your recall took": "A felidézés időtartama:",
        " seconds": " másodperc",
        " second": " másodperc",
        " (finished early)": " (idő előtt befejezve)",
        "Other entries (counted, not kept):": "Egyéb beírt szavak (megszámoltuk, de nem mentettük el őket):",
        "; repeated entries of a word:": "; ugyanannak a szónak az ismételt beírása:",
        "You did not enter any words. Your recall counts as 0 %.": "Nem írtál be egyetlen szót sem. A felidézésed 0%-nak számít.",
        "The three word groups": "A három szócsoport",
        // the specification's resolution, verbatim
        "A difference can be linked to emotional content, relatedness, familiarity or properties of individual words. The tool group offers a thematically related neutral comparison. The words of this teaching version have not yet been normed for this.": "A különbség összefügghet az érzelmi tartalommal, a szavak összetartozásával, az ismerősségükkel vagy egyes szavak sajátosságaival. A szerszámnevek csoportja tematikusan összetartozó, semleges összehasonlítási alapot ad. Ennek az oktatási változatnak a szavaihoz ilyen normaadatok még nincsenek.",
        "Ticked and bold: the words you recalled.": "Pipával és félkövér betűvel: azok a szavak, amelyeket felidéztél.",
        "This task is a short version of its own with immediate recall. Long-term memory, emotional consolidation and individual psychological traits cannot be judged from it.": "Ez a feladat önálló, rövid változat azonnali felidézéssel. A hosszú távú emlékezetről, az érzelmi konszolidációról és az egyéni pszichológiai jellemzőkről nem ad képet.",
        // the projector's panel (rendered with this section)
        "German word list": "Német szólista",
        "English word list": "Angol szólista"
    })
} satisfies TaskRuntimeCopyEntry
