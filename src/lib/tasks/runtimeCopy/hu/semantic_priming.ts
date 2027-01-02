import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Word or Nonword?": "Szó vagy nem szó?",
        "You will briefly see two strings of letters, one after the other. Decide only for the second string whether it is a real word.": "Két betűsor jelenik meg egymás után, rövid ideig. Csak a másodikról döntsd el, hogy valódi szó-e.",
        "Look at the plus sign in the middle. First a word appears briefly, then the string you respond to. Choose Word if this second string is a real word. Choose Nonword if it is not a real word. Respond as fast and as accurately as you can. There is nothing to remember.": "Nézz a középen lévő pluszjelre. Először egy pillanatra megjelenik egy szó, utána az a betűsor, amelyre válaszolnod kell. Ha ez a második betűsor valódi szó, a válaszod „Szó”. Ha nem valódi szó, a válaszod „Nem szó”. Válaszolj minél gyorsabban és pontosabban. Semmit sem kell megjegyezned.",
        "Use the left button for Word and the right button for Nonword.": "A bal oldali gomb jelentése „Szó”, a jobb oldalié „Nem szó”.",
        "Place one finger on F for Word and one on J for Nonword.": "Tedd az egyik ujjadat az F billentyűre (Szó), egy másikat a J billentyűre (Nem szó).",
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "Először 12 gyakorló próba jön visszajelzéssel. Ezután 96 éles próba következik.",
        "Total trials: 96 in 3 blocks": "Összes próba: 96, 3 blokkban",
        "Word": "Szó", "Nonword": "Nem szó", "Left": "Bal", "Right": "Jobb",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "pillow", "marpel": "marpel"
    }),
    runner: section({
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "Először 12 gyakorló próba jön visszajelzéssel. Ezután 96 éles próba következik.",
        "Start practice": "Gyakorlás indítása",
        "Skip today": "Ma kihagyom",
        "Practice": "Gyakorlás",
        "Correct": "Helyes",
        "Too slow": "Túl lassú",
        "Wrong – word": "Hibás – ez szó",
        "Wrong – nonword": "Hibás – ez nem szó",
        "The task paused while the page was in the background. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került. Folytasd, ha készen állsz.",
        "The practice is over. In the test there is no feedback after single answers. The keys and buttons stay the same.": "Vége a gyakorlásnak. Az éles próbákban nincs visszajelzés az egyes válaszok után. A billentyűk és a gombok jelentése nem változik.",
        "Start test": "Éles feladat indítása",
        "Please check the mapping: F / left means Word; J / right means Nonword.": "Nézd meg még egyszer, melyik oldal mit jelent. F / bal oldal: Szó. J / jobb oldal: Nem szó.",
        "Repeat practice once": "Gyakorlás ismétlése egyszer",
        "The task does not fit safely today. You can follow the class discussion.": "A feladat ma nem megy elég biztosan. A közös megbeszélést így is követheted.",
        "Short break. Continue when you are ready.": "Rövid szünet. Folytasd, ha készen állsz.",
        "Continue": "Tovább",
        "Done. Thank you.": "Kész. Köszönjük.",
        "Word": "Szó", "Nonword": "Nem szó", "Left": "Bal", "Right": "Jobb",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "pillow", "marpel": "marpel",
        "Block ": "Blokk: ",
        " of 3": " / 3",
        " of 96": " / 96",
        " of 12": " / 12",
        "Trial ": "Próba: "
    }),
    summary: section({
        "Semantic priming": "Szemantikus előfeszítés",
        "Priming effect": "Előfeszítési hatás",
        "unrelated − related": "nem kapcsolódó − kapcsolódó",
        "run skipped": "feladat kihagyva",
        "practice not passed": "a gyakorlás nem sikerült",
        "too few usable responses": "túl kevés használható válasz",
        "accuracy below 80 %": "80% alatti pontosság",
        "Related": "Kapcsolódó",
        "Unrelated": "Nem kapcsolódó",
        "Accuracy": "Pontosság",
        "Accuracy:": "Pontosság:",
        "Nonwords": "Álszavak",
        "Overall accuracy": "Összesített pontosság",
        "Timeouts: ": "Időtúllépés: "
    })
} satisfies TaskRuntimeCopyEntry
