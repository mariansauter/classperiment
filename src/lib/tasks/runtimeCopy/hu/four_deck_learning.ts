import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction and its
// addition, the pause line, the end sentence, the empty text, the type
// names, the table headers) in lower-case du; the rest drafted for
// review. The decks carry no words; numbers are formatted by the page.
export default {
    instructions: section({
        // the specification's neutral title
        "Four Decks": "Négy pakli",
        // the specification's instruction, verbatim
        "You start with 2,000 points. Choose one of the four decks 100 times. Each draw brings points and can also cost points. Try to have as many points as possible at the end. On every draw you can freely decide which deck you choose.": "2000 ponttal indulsz. 100 alkalommal választasz a négy pakli közül. Minden húzás pontot hoz, de pontba is kerülhet. Próbálj a végére minél több pontot gyűjteni. Minden húzásnál szabadon eldöntheted, melyik paklit választod.",
        // the specification's addition, verbatim
        "The points are hypothetical. A low score has no consequences. The four decks stay available; their rules do not change during your participation.": "A pontok hipotetikusak. Az alacsony pontszámnak nincs következménye. A négy pakli végig elérhető, és a szabályaik közben nem változnak.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also tap or click a deck. After each choice you first see the gain, then the whole result with your new score.": "Az F, a G, a H és a J billentyűvel balról jobbra az 1–4. paklit választod, de koppinthatsz vagy kattinthatsz is egy paklira. Minden választás után először a nyereséget látod, majd a teljes eredményt az új pontszámoddal.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "2 practice draws, then 100 decisions; about 8–12 minutes, longer at your own pace": "2 gyakorló húzás, majd 100 döntés; körülbelül 8–12 perc, saját tempóban akár hosszabb"
    }),
    runner: section({
        // the progress ("Entscheidung 17 von 100") and the score; also the example screen
        "Decision ": "Döntés: ",
        " of 100": " / 100",
        "Score ": "Pontszám: ",
        // the start screen
        "First, two practice draws from a separate practice deck. They are not scored.": "Először két gyakorló húzás egy külön gyakorló pakliból. Ezek nem számítanak bele az eredménybe.",
        "In the practice, F, G, H or J or a click on the practice deck draws a card.": "A gyakorlásban az F, a G, a H vagy a J billentyűvel, illetve a gyakorló paklira kattintva húzol lapot.",
        "In the practice, tap the practice deck.": "A gyakorlásban koppints a gyakorló paklira.",
        "Start two practice draws": "Indítás: két gyakorló húzás",
        // after a reload
        "Your decisions so far are saved. The task continues where you left off.": "Az eddigi döntéseidet elmentettük. A feladat ott folytatódik, ahol abbahagytad.",
        // the practice
        "Practice draw ": "Gyakorló húzás: ",
        " of 2": " / 2",
        "Practice score ": "Gyakorló pontszám: ",
        "Practice": "Gyakorlás",
        "Practice deck": "Gyakorló pakli",
        // a deck's name for screen readers ("Stapel 2")
        "Deck ": "Pakli: ",
        // the keys under the practice deck
        "F G H J": "F G H J",
        // the feedback (the specification's steps)
        "Shown again after an interruption": "Megszakítás után még egyszer megjelenítve",
        "Gain ": "Nyereség: ",
        "Gain": "Nyereség",
        "Extra loss": "Veszteség",
        "Change": "Változás",
        "New practice score": "Új gyakorló pontszám",
        "New score": "Új pontszám",
        // the specification's line after 30 s without a choice
        "Do you need a break? You can continue here.": "Szünetre van szükséged? Itt folytathatod.",
        // the whole result for screen readers
        ", extra loss ": ", veszteség: ",
        ", change ": ", változás: ",
        ", new practice score ": ", új gyakorló pontszám: ",
        ", new score ": ", új pontszám: ",
        // the screen after the practice
        "Now the task begins with 2,000 points and four new decks.": "Most kezdődik a feladat 2000 ponttal és négy új paklival.",
        "The practice deck tells you nothing about the four new decks.": "A gyakorló pakli semmit sem árul el a négy új pakliról.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also click a deck.": "Az F, a G, a H és a J billentyűvel balról jobbra az 1–4. paklit választod, de kattinthatsz is egy paklira.",
        "Tap a deck to choose it.": "Koppints arra a paklira, amelyiket választod.",
        "Start 100 decisions": "Indítás: 100 döntés",
        // the specification's sentence after an end
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "Az eddigi döntéseidet elmentettük. A tanulás teljes kiértékeléséhez 100 döntés kell.",
        "Done. Thank you.": "Kész. Köszönjük.",
        // the specification's button and the drafted dialog
        "End task": "Feladat leállítása",
        "End the task now? Your decisions so far are kept, but the full learning comparison needs 100 decisions.": "Leállítod a feladatot? Az eddigi döntéseid megmaradnak, de a tanulás teljes kiértékeléséhez 100 döntés kell.",
        "Continue": "Tovább",
        "The question to end the task follows after this feedback.": "A leállításra vonatkozó kérdés ez után a visszajelzés után jelenik meg."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Block 1: 8 of 20", "Deck 2: C") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": "; ",
        // the task's name after the reveal (no IGT on the students' side)
        "Four decks: learning from gains and losses": "Négy pakli: tanulás nyereségekből és veszteségekből",
        // the specification's sentence
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "Az eddigi döntéseidet elmentettük. A tanulás teljes kiértékeléséhez 100 döntés kell.",
        "This run follows an earlier start on this device in this session. It is counted apart and is not part of the class results.": "Ezen az eszközön ez a feladat ebben a munkamenetben már korábban is elindult. A mostani válaszaid külön számítanak, és nem részei a kurzus eredményének.",
        // the own decks with their types (the specification's type names)
        "Your four decks": "A négy paklid",
        "Each deck had one of four point schedules. Positions and schedules stayed the same for all 100 decisions.": "Minden paklihoz négyféle pontterv egyike tartozott. A paklik helye és pontterve mind a 100 döntés alatt ugyanaz maradt.",
        "Deck ": "Pakli: ",
        "A: frequent losses, unfavourable": "A: gyakori veszteségek, kedvezőtlen",
        "B: rare large loss, unfavourable": "B: ritka nagy veszteség, kedvezőtlen",
        "C: frequent small losses, favourable": "C: gyakori kis veszteségek, kedvező",
        "D: rare medium loss, favourable": "D: ritka közepes veszteség, kedvező",
        "Gain per draw ": "Nyereség húzásonként: ",
        " · extra losses in ten draws ": " · veszteségek tíz húzásban: ",
        " · net per ten draws ": " · egyenleg tíz húzás után: ",
        "Your choices: ": "A választásaid: ",
        " of ": " / ",
        // the own curve
        "Your choices from C and D per block": "Választásaid a „C” és a „D” pakliból, blokkonként",
        "Your share of choices from C and D per block": "A „C” és a „D” pakli választási aránya nálad, blokkonként",
        "Block ": "Blokk: ",
        " from C or D": " választás a „C” vagy a „D” pakliból",
        " (incomplete block)": " (hiányos blokk)",
        "Show your incomplete curve": "Hiányos görbe megjelenítése",
        "Incomplete: only blocks with all 20 decisions have a share. This curve is in no class figure.": "Hiányos: arány csak azokhoz a blokkokhoz tartozik, amelyekben mind a 20 döntés megszületett. Ez a görbe a kurzus egyik ábráján sem szerepel.",
        // the tiles
        "Block 5 minus block 1": "5. blokk − 1. blokk",
        "percentage points": "százalékpont",
        "share of choices from C and D": "a „C” és a „D” pakli választási aránya",
        "Net choice score": "Nettó választási mutató",
        "choices from C and D minus A and B, from −100 to +100": "választások: „C” és „D” mínusz „A” és „B”, −100 és +100 között",
        "Final score": "Végső pontszám",
        "game points": "játékpont",
        "after ": "összesen ",
        " decisions": " döntés után",
        " decision": " döntés után",
        "Extra losses": "Veszteségek",
        "in ": "veszteséggel: ",
        " draws": " húzás",
        " draw": " húzás",
        "Switches": "Váltások",
        "between consecutive decisions": "egymást követő döntések között",
        "These values describe this one run. Single gains and the final total can turn out favourable or unfavourable by chance; they are not a diagnosis or a grade.": "Ezek az értékek csak a mostani válaszaidról szólnak. Az egyes nyereségek és a végösszeg véletlenül is alakulhatnak kedvezően vagy kedvezőtlenül: nem jelentenek diagnózist vagy osztályzatot.",
        // the projector's panel after the reveal (the specification's table headers)
        "Every student had the four deck types at their own positions 1 to 4 (24 balanced orders); their personal result shows their own. Within every ten draws from a deck the extra losses came in a random order.": "A négyféle pakli hallgatónként más elrendezésben állt az 1–4. helyen (24 kiegyensúlyozott sorrend). A saját eredményénél mindenki a saját elrendezését látja. Egy-egy pakli minden tíz húzásán belül a veszteségek véletlenszerű sorrendben következtek.",
        "Type": "Típus",
        "Gain on every draw": "Nyereség minden húzásnál",
        "Extra losses in ten own draws": "Veszteségek a pakli tíz húzásában",
        "Net / ten draws": "Egyenleg / tíz húzás",
        "Mean net / draw over a full cycle": "Átlagos egyenleg / húzás egy teljes ciklusban",
        "Always A or always B: ": "Mindig „A” vagy mindig „B”: ",
        " points after 100 draws; always C or always D: ": " pont 100 húzás után; mindig „C” vagy mindig „D”: ",
        " points (start: ": " pont (kezdés: "
    })
} satisfies TaskRuntimeCopyEntry
