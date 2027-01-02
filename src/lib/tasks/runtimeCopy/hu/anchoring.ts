import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four estimation questions": "Négy becslési kérdés",
        "You answer four knowledge questions. For each question you first compare a given number with the value you suspect. Then you enter your own estimate. Round to whole numbers.": "Négy ismeretkérdésre válaszolsz. Mindegyiknél először egy megadott számot hasonlítasz össze azzal az értékkel, amelyre gondolsz. Ezután beírod a saját becslésedet. Kerekíts egész számra.",
        "Please estimate without looking anything up, without a calculator and without talking to others. There is no time limit. You may skip any question. The given numbers and the purpose of the task are explained after the shared reveal.": "Becsülj úgy, hogy nem nézel utána semminek, nem használsz számológépet, és nem beszélsz másokkal. Nincs időkorlát. Bármelyik kérdést kihagyhatod. A megadott számokról és a feladat céljáról a közös megbeszélésen lesz szó.",
        "How to respond": "Így válaszolj",
        "Compare, then type your estimate": "Hasonlítsd össze, majd írd be a becslésedet",
        "Total questions: 4": "Összes kérdés: 4"
    }),
    runner: section({
        "Question 1 of 4": "Kérdés: 1 / 4",
        "Smaller or larger than a given number?": "Kisebb vagy nagyobb egy megadott számnál?",
        "Then your own estimate as a whole number": "Utána a saját becslésed egész számként",
        "Continue to the estimate": "Tovább a becsléshez",
        "Skip the comparison": "Összehasonlítás kihagyása",
        "Confirm estimate": "Becslés megerősítése",
        "Skip this estimate": "Becslés kihagyása",
        "Your answers are saved.": "A válaszaidat elmentettük.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Whole numbers only; you may skip the estimate.": "Csak egész számot írj be. A becslést ki is hagyhatod.",
        "Please enter a whole number from 1 to 999999999 without thousands separators, or skip the estimate.": "Írj be egy egész számot 1 és 999999999 között, ezres tagolás nélkül, vagy hagyd ki a becslést."
    }, {
        "Question ": "Kérdés: ",
        " of 4 · Comparison": " / 4 · Összehasonlítás",
        " of 4 · Estimate": " / 4 · Becslés"
    }),
    summary: section({
        "Anchoring": "Lehorgonyzás",
        "Your four estimates": "A négy becslésed",
        "Your estimate": "A becslésed",
        "skipped / not answered": "kihagyva / nincs válasz",
        "Number you compared with": "A megadott szám",
        "Reference value": "Referenciaérték",
        "The reference values are for orientation only. Accuracy and the anchoring effect are two different questions.": "A referenciaértékek csak tájékoztatásul szolgálnak. A pontosság és a lehorgonyzási hatás két külön kérdés."
    })
} satisfies TaskRuntimeCopyEntry
