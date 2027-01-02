import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the block intro "Suche in
// diesem Block dieses Gesicht.", the instruction, "Keine Antwort
// erfasst", the rating question with its anchors, "Überspringen", the
// accuracy empty text) in its du-form; the screens follow the visual
// masking task (pause texts), the rest drafted for review.
export default {
    instructions: section({
        "Is the Face There?": "Ott van az arc?",
        "You search for a given face among other faces and decide whether it is there.": "Egy megadott arcot keresel más arcok között, és eldöntöd, hogy ott van-e.",
        "Before each block you see the face you are looking for. Then several faces appear on a light field. Decide as quickly and accurately as possible whether the face is among them: “Present” or “Absent”. Answer with the two answer fields below the field or with the keys F and J; tapping or clicking a face does nothing. Which side means “Present” is shown before the practice.": "Minden blokk előtt látod a keresett arcot. Ezután több arc jelenik meg egy világos mezőben. Döntsd el minél gyorsabban és pontosabban, hogy köztük van-e a keresett arc: „Van” vagy „Nincs”. A mező alatti két válaszmezővel vagy az F és a J billentyűvel válaszolj. Ha egy arcra koppintasz vagy kattintasz, nem történik semmi. Azt, hogy melyik oldal jelenti a „Van” választ, a gyakorlás előtt látod.",
        "First you practise 8 times with the solution shown. Then 4 blocks of 16 trials follow, with a break between the blocks. At the end you can give your impression of two faces. In a classroom session, the explanation and results appear after the instructor releases them.": "Először 8 próbával gyakorolsz, ilyenkor látod a megoldást. Utána 4 blokk következik, egyenként 16 próbával, a blokkok között szünettel. A végén megadhatod, milyen benyomást kelt benned két arc. Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "Ehhez a feladathoz látnod kell az arcszimbólumokat, és meg kell tudnod különböztetni őket. A feladatot kihagyhatod.",
        "8 practice trials, then 64 trials in 4 blocks": "8 gyakorló próba, majd 64 próba 4 blokkban"
    }),
    runner: section({
        // the example on the instructions page
        "An example field with four faces": "Példa: egy mező négy arccal",
        // the answer fields and the mapping (the specification's words)
        "Present": "Van",
        "Absent": "Nincs",
        ": F (left field)": ": F (bal oldali mező)",
        ": J (right field)": ": J (jobb oldali mező)",
        ": left field": ": bal oldali mező",
        ": right field": ": jobb oldali mező",
        // the block intro and the instruction, verbatim
        "Search for this face in this block.": "Ebben a blokkban ezt az arcot keresd.",
        "Decide as quickly and accurately as possible whether this face appears among the other faces. Choose “Present” or “Absent”. It can appear at most once.": "Döntsd el minél gyorsabban és pontosabban, hogy ez az arc ott van-e a többi arc között. Válaszd a „Van” vagy a „Nincs” választ. Az arc legfeljebb egyszer fordul elő.",
        // the start screen
        "Place your device on a steady surface and keep this page in front during the task.": "Tedd az eszközt stabil felületre, és hagyd ezt az oldalt a feladat alatt az előtérben.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "Ehhez a feladathoz látnod kell az arcszimbólumokat, és meg kell tudnod különböztetni őket. A feladatot kihagyhatod.",
        "Start the practice": "Gyakorlás indítása",
        "Skip task": "Feladat kihagyása",
        // the intros of the practice halves and the blocks
        "Practice: 4 trials with this face, then 4 with another one. You see the solution after each trial.": "Gyakorlás: 4 próba ezzel az arccal, majd 4 egy másikkal. Minden próba után látod a megoldást.",
        "Practice: now 4 trials with another face.": "Gyakorlás: most 4 próba egy másik arccal.",
        "Continue the practice": "Gyakorlás folytatása",
        "The practice is over. Now the main part follows. There is no feedback any more.": "Vége a gyakorlásnak. Most az éles próbák következnek. Innentől nincs visszajelzés.",
        "Block ": "Blokk: ",
        " of 4 done. Take a break for as long as you like.": " / 4 kész. Tarts szünetet, ameddig csak szeretnél.",
        "Start block ": "Blokk indítása: ",
        " of 4": " / 4",
        "Get ready …": "Készülj…",
        // the practice solution and the timeout note
        "Correct": "Helyes",
        "Not correct": "Hibás",
        "No answer recorded": "Nincs rögzített válasz",
        "The face was there.": "Az arc ott volt.",
        "The face was not there.": "Az arc nem volt ott.",
        // the pause texts (the platform's, and one for a field out of view)
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "A feladat szünetel, mert egy próba közben megváltozott az ablak mérete, a nagyítás vagy a tájolás. Ez a próba nem számít. Tartsd mozdulatlanul az eszközt, és folytasd, ha készen állsz.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "A feladat szünetel, mert megváltozott az ablak mérete, a nagyítás vagy a tájolás. Tartsd mozdulatlanul az eszközt, és folytasd, ha készen állsz.",
        "The task paused because the search field and the two answer fields were not completely visible. Continue when you are ready.": "A feladat szünetel, mert a keresőmező és a két válaszmező nem látszott teljesen. Folytasd, ha készen állsz.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került. Ez a próba nem számít. Folytasd, ha készen állsz.",
        "The task paused because the page was in the background. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került. Folytasd, ha készen állsz.",
        "Continue": "Tovább",
        // the optional ratings (the specification's question, anchors and skip)
        "Finally, two optional questions about the two faces you searched for.": "Végül két nem kötelező kérdés a két arcról, amelyet kerestél.",
        "Question ": "Kérdés: ",
        " of 2": " / 2",
        "How does this face seem to you?": "Milyennek látod ezt az arcot?",
        "very unfriendly": "nagyon barátságtalan",
        "very friendly": "nagyon barátságos",
        "Save": "Mentés",
        "Skip": "Kihagyás",
        "Done. Thank you.": "Kész. Köszönjük."
    }),
    summary: section({
        "Emotional visual search: schematic faces": "Érzelmi vizuális keresés: sematikus arcok",
        "You skipped the task.": "Kihagytad a feladatot.",
        "Your participation is counted.": "A részvételed így is számít.",
        "Your search difference friendly − angry: at 4 faces": "A keresési különbség nálad, barátságos − dühös: 4 arcnál",
        ", at 8 faces": ", 8 arcnál",
        ". Positive values mean that you found the angry-looking face faster in this run. The values describe this run only.": ". A pozitív érték azt jelenti, hogy most a dühösnek látszó arcot találtad meg gyorsabban. Az értékek csak a mostani válaszaidról szólnak.",
        // the specification's RT empty text
        "No complete search comparison yet. For each target type and set size, at least 5 correct, valid answers with the target present are needed.": "Az összehasonlítás még nem teljes. A keresett arc és az arcok száma szerinti minden kombinációban legalább 5 helyes, érvényes válasz kell olyan próbákból, amelyekben a keresett arc ott volt.",
        "The task was ended early.": "A feladatot idő előtt leállítottad.",
        "Your median response times with the face present (correct, valid answers only):": "A reakcióidőid mediánja, amikor az arc ott volt (csak helyes, érvényes válaszok):",
        "Searched face": "Keresett arc",
        "4 faces": "4 arc",
        "8 faces": "8 arc",
        "friendly-looking": "barátságosnak látszó",
        "angry-looking": "dühösnek látszó",
        "Your correct answers per cell, with the face present and without it (a missing answer within 3 seconds counts as not correct; premature answers and technically invalid trials are not counted):": "A helyes válaszaid cellánként, olyan próbákban, ahol az arc ott volt, és ahol nem (ha 3 másodpercen belül nem érkezett válasz, az hibásnak számít; a túl korai válaszok és a technikai okból kizárt próbák nem számítanak):",
        "Trials": "Próbák",
        "Present · 4 faces": "Van · 4 arc",
        "Present · 8 faces": "Van · 8 arc",
        "Absent · 4 faces": "Nincs · 4 arc",
        "Absent · 8 faces": "Nincs · 8 arc",
        // the specification's accuracy empty text
        "There are still too few valid trials for this cell.": "Ehhez a cellához még túl kevés az érvényes próba.",
        "This device had already started the task in this session; this run is kept apart.": "Ezen az eszközön ez a feladat ebben a munkamenetben már korábban is elindult, ezért a mostani válaszaid külön számítanak.",
        "Of the ": "Összesen ",
        " main trials: ": " éles próba, ebből: ",
        " without an answer within 3 s, ": " próbában nem érkezett válasz 3 másodpercen belül, ",
        " technically invalid, ": " technikai okból kizárva, ",
        " premature (under 150 ms).": " túl korai (150 ms alatt).",
        // the projector's panel "The three faces" (rendered with this section)
        "“friendly-looking”": "„barátságosnak látszó”",
        "“angry-looking”": "„dühösnek látszó”",
        "neutral (the other faces)": "semleges (a többi arc)",
        "Corners of the mouth up": "Felfelé görbülő száj",
        "Corners of the mouth down": "Lefelé görbülő száj",
        "Mouth straight": "Egyenes száj",
        "Brows higher at the inside": "A szemöldök belül magasabban van",
        "Brows lower at the inside": "A szemöldök belül alacsonyabban van",
        "Brows horizontal": "Vízszintes szemöldök",
        "Working labels of our own drawings: outline, eyes, nose and line width are the same; the two searched faces differ from the others in the curvature of the mouth and the direction of the brows. The drawings are not normed. In the search each face was 40 CSS pixels wide.": "Ezek a saját rajzaink munkanevei. A körvonal, a szem, az orr és a vonalvastagság mindenhol azonos. A két keresett arc a száj görbületében és a szemöldök irányában tér el a többitől. A rajzokhoz nincsenek normaadatok. A keresésben minden arc 40 CSS-képpont széles volt."
    })
} satisfies TaskRuntimeCopyEntry
