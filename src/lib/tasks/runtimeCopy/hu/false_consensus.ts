import { section, type TaskRuntimeCopyEntry } from "../types"

// v0.17.1: Choosing and estimating (false consensus); the specification's
// German wording with the lower-case "du"
export default {
    instructions: section({
        "Choosing and estimating": "Választás és becslés",
        "You answer four short questions about your preferences. Each time, choose the alternative that suits you better at the moment. Then you estimate how many of the people doing this task in your course today will choose option A. Include yourself.": "Négy rövid kérdésre válaszolsz arról, mit szeretsz jobban. Mindig azt a lehetőséget válaszd, amelyik most közelebb áll hozzád. Utána megbecsülöd, hogy a kurzusodon azok közül, akik ma elvégzik ezt a feladatot, hányan választják az „A” lehetőséget. Magadat is számold bele.",
        "Please do not discuss your answers with others yet. You can skip a question. ": "Még ne beszéld meg a válaszaidat másokkal. Egy-egy kérdést kihagyhatsz. ",
        "The explanation and the results are shown after the shared reveal.": "A magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "The explanation appears right after the last question.": "A magyarázat közvetlenül az utolsó kérdés után jelenik meg.",
        "How to respond": "Így válaszolj",
        "Choose A or B, then type a percentage": "Válaszd az „A” vagy a „B” lehetőséget, majd írj be egy százalékot",
        "Total questions: 4": "Összes kérdés: 4"
    }),
    runner: section({
        "Question 1 of 4": "Kérdés: 1 / 4",
        "A short question about your preferences": "Egy rövid kérdés arról, mit szeretsz jobban",
        "Option A": "„A” lehetőség",
        "Option B": "„B” lehetőség",
        "Then your estimate in percent": "Utána a becslésed százalékban",
        "Your answers so far are saved. The task continues with the next open question.": "Az eddigi válaszaidat elmentettük. A feladat a következő megválaszolatlan kérdéssel folytatódik.",
        "Continue to the estimate": "Tovább a becsléshez",
        "Skip question": "Kérdés kihagyása",
        "Your choice": "A választásod",
        "0 % = nobody; 100 % = everybody": "0% = senki; 100% = mindenki",
        "Please enter a whole number from 0 to 100.": "Írj be egy egész számot 0 és 100 között.",
        "Save estimate": "Becslés mentése",
        "Your answers are saved.": "A válaszaidat elmentettük."
    }, {
        "Question ": "Kérdés: ",
        " of 4": " / 4"
    }),
    summary: section({
        "False consensus: assumed similarity": "Hamis konszenzus: feltételezett hasonlóság",
        "Your four answers": "A négy válaszod",
        "Your choice": "A választásod",
        "skipped": "kihagyva",
        "not answered": "nincs válasz",
        "Your estimate for option A": "A becslésed az „A” lehetőségre",
        "No complete pair: this question is not in the comparison.": "Nincs teljes pár: ez a kérdés nem szerepel az összehasonlításban.",
        "More people are needed to compare the choice groups.": "Az „A” és a „B” lehetőséget választók összehasonlításához több résztvevő kell.",
        "Explanation": "Magyarázat"
    })
} satisfies TaskRuntimeCopyEntry
