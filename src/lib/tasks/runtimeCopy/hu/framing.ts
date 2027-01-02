import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "A decision about two programmes": "Döntés két programról",
        "Read the hypothetical situation and choose the programme you prefer, using only the stated outcomes. Decide independently and discuss it after the shared explanation.": "Olvasd el a kitalált helyzetet, és válaszd ki azt a programot, amelyiket jobban szeretnéd. Csak a megadott következményeket vedd figyelembe. Dönts önállóan, és csak a közös megbeszélés után beszélj róla másokkal.",
        "There is no time limit, and you may skip the decision. The explanation will be released to the class together.": "Nincs időkorlát, és a döntést ki is hagyhatod. A magyarázat a közös megbeszélésen következik, az egész kurzusnak egyszerre.",
        "How to respond": "Így válaszolj",
        "Choose a programme, then confirm": "Válassz egy programot, majd erősítsd meg",
        "Total decisions: 1": "Összes döntés: 1"
    }),
    runner: section({
        "Programme A": "„A” program",
        "Programme B": "„B” program",
        "One decision between two programmes": "Egy döntés két program között",
        "Decision 1 of 1": "Döntés: 1 / 1",
        "The situation": "A helyzet",
        "Choose Programme A": "„A” program választása",
        "Choose Programme B": "„B” program választása",
        "Confirm choice": "Választás megerősítése",
        "Skip the decision": "Döntés kihagyása",
        "Your decision is saved.": "A döntésedet elmentettük."
    }),
    summary: section({
        "Risky-choice framing": "Keretezés kockázatos döntésben",
        "Your wording": "A megfogalmazás nálad",
        "Gains: the people saved": "Nyereség: akiket megmentenek",
        "Losses: the people who die": "Veszteség: akik meghalnak",
        "Your choice": "A választásod",
        "The safe programme": "A biztos program",
        "The risky programme": "A kockázatos program",
        "Skipped": "Kihagyva",
        "shown as Programme A": "nálad ez volt az „A” program",
        "shown as Programme B": "nálad ez volt a „B” program",
        "Decision time": "Döntési idő",
        "s": "mp",
        "Both wordings describe the same outcomes": "Mindkét megfogalmazás ugyanazokat a következményeket írja le",
        "Wording": "Megfogalmazás",
        "Safe programme": "Biztos program",
        "Risky programme": "Kockázatos program",
        "Gains": "Nyereség",
        "Losses": "Veszteség"
    })
} satisfies TaskRuntimeCopyEntry
