import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German texts (lower-case du), keyed by the exact
// English strings of paired_associate_interference.tsx; the words of the
// pairs are stimuli and never keys here (tests/pairedAssociateInterference.test.ts
// checks both pools and every pair string).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Remembering word pairs": "Szópárok megjegyzése",
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "Mindjárt szópárokat látsz, egyszerre egyet, mindegyiket négy másodpercig. Jegyezd meg, melyik első szóhoz melyik második szó tartozik. Két lista következik egymás után. Utána mindig egy pár első szavát látod, és a második szót kell beírnod: először az első lista, aztán a második lista szavait. Ha nem vagy biztos benne, tippelhetsz. Ne jegyzetelj.",
        "First you practise with two word pairs.": "Először két szópárral gyakorolsz.",
        "Keep this page in front while the word pairs are shown.": "Ez az oldal maradjon előtérben, amíg a szópárok láthatók.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "2 practice pairs, then two lists of 15 word pairs and 20 questions": "2 gyakorló pár, majd két lista egyenként 15 szópárral és 20 kérdés"
    }),
    runner: section({
        // the start screen: the specification's intro and its lines (lower-case du)
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "Mindjárt szópárokat látsz, egyszerre egyet, mindegyiket négy másodpercig. Jegyezd meg, melyik első szóhoz melyik második szó tartozik. Két lista következik egymás után. Utána mindig egy pár első szavát látod, és a második szót kell beírnod: először az első lista, aztán a második lista szavait. Ha nem vagy biztos benne, tippelhetsz. Ne jegyzetelj.",
        "First you practise with two word pairs.": "Először két szópárral gyakorolsz.",
        "Keep this page in front while the word pairs are shown.": "Ez az oldal maradjon előtérben, amíg a szópárok láthatók.",
        "Please hold the phone upright: in landscape the on-screen keyboard covers the words.": "Tartsd a telefont álló helyzetben: fekvő helyzetben a képernyő-billentyűzet eltakarja a szavakat.",
        "Start practice": "Gyakorlás indítása",
        "Skip task": "Feladat kihagyása",
        // the progress lines
        "Practice · Pair ": "Gyakorlás · pár: ",
        " of 2": " / 2",
        "List 1 · Pair ": "1. lista · pár: ",
        "List 2 · Pair ": "2. lista · pár: ",
        " of 15": " / 15",
        "Practice · Question ": "Gyakorlás · kérdés: ",
        "First list · Question ": "Első lista · kérdés: ",
        "Second list · Question ": "Második lista · kérdés: ",
        " of 10": " / 10",
        // the practice
        "Now two practice questions. You see the first word of a pair. Type the second word and confirm with Enter or “Next”.": "Most két gyakorló kérdés következik. Egy pár első szavát látod. Írd be a második szót, és erősítsd meg az Enter billentyűvel vagy a „Következő” gombbal.",
        "Start practice questions": "Gyakorló kérdések indítása",
        "Second word": "Második szó",
        "Correct.": "Helyes.",
        "The word was: ": "A keresett szó: ",
        "The practice is over. The first list with 15 word pairs starts in a moment.": "Vége a gyakorlásnak. Mindjárt kezdődik az első lista 15 szópárral.",
        "Start the first list": "Első lista indítása",
        "The practice was paused. Continue when you are ready.": "A gyakorlás szünetel. Folytasd, ha készen állsz.",
        "Continue": "Tovább",
        // the break and the lists
        "The first list is over. The second list with 15 word pairs starts in a moment. Remember these pairs too; later we will ask about both lists.": "Vége az első listának. Mindjárt kezdődik a második lista 15 szópárral. Ezeket a párokat is jegyezd meg; később mindkét listáról kérdezünk.",
        "Start the second list": "Második lista indítása",
        "The list was interrupted because the page was not in front. You can continue; your answers will then appear only in your own result, not in the class comparison.": "A lista megszakadt, mert az oldal nem volt előtérben. Folytathatod, de a válaszaid akkor csak a saját eredményedben jelennek meg, a kurzussal való összehasonlításban nem.",
        // the questions
        "Now we ask about the first list. You see the first word of a pair. Type the second word that went with it in the first list and confirm with Enter or “Next”. If it does not come to mind, choose “Don’t know”. You have twelve seconds for each question.": "Most az első listáról kérdezünk. Egy pár első szavát látod. Írd be azt a második szót, amely az első listán hozzá tartozott, és erősítsd meg az Enter billentyűvel vagy a „Következő” gombbal. Ha nem jut eszedbe, válaszd a „Nem tudom” gombot. Minden kérdésre tizenkét másodperced van.",
        "Questions about the first list": "Kérdések az első listáról",
        "Word from the first list": "Szó az első listáról",
        "Now we ask about the second list. Each time, type the second word that went with it in the second list.": "Most a második listáról kérdezünk. Mindig azt a második szót írd be, amely a második listán tartozott hozzá.",
        "Questions about the second list": "Kérdések a második listáról",
        "Word from the second list": "Szó a második listáról",
        "Next": "Következő",
        "Don’t know": "Nem tudom",
        "Type a word or choose “Don’t know”.": "Írj be egy szót, vagy válaszd a „Nem tudom” gombot.",
        "Only one word, please.": "Csak egy szót írj be.",
        "At most 40 characters.": "Legfeljebb 40 karakter.",
        "Time is up": "Lejárt az idő",
        "This question was interrupted and is not scored.": "Ez a kérdés megszakadt, és nem számít bele az eredménybe.",
        // the final question and the closing line
        "One last question: did the second list contain words that had already been in the first list?": "Még egy utolsó kérdés: voltak a második listán olyan szavak, amelyek már az első listán is szerepeltek?",
        "Yes": "Igen",
        "No": "Nem",
        "Not sure": "Nem tudom biztosan",
        "Save answer": "Válasz mentése",
        "Continue without answering": "Tovább válasz nélkül",
        "Done. Thank you!": "Kész. Köszönjük!",
        // "End task" (the platform's EndTaskControl)
        "End task": "Feladat leállítása",
        "End the task now? Your answers will then not be analysed.": "Leállítod a feladatot? Akkor a válaszaidat nem értékeljük ki.",
        "Keep going": "Folytatás",
        "End": "Leállítás",
        "The task will pause after this word pair.": "E szópár után a feladat szünetel.",
        "The task will pause after this question.": "E kérdés után a feladat szünetel."
    }),
    summary: section({
        // the own result (the specification's labels and explanation, lower-case du)
        "Your result": "Az eredményed",
        "You skipped the task.": "Kihagytad a feladatot.",
        "You ended the task early. Your answers were not analysed.": "A feladatot idő előtt leállítottad. A válaszaidat nem értékeltük ki.",
        "A study list was interrupted; your answers are not part of the class comparison.": "Az egyik lista megszakadt, ezért a válaszaid nem szerepelnek a kurzussal való összehasonlításban.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Ezen az eszközön ez a feladat már korábban is elindult. A mostani válaszaid külön számítanak, és nem részei a kurzus eredményének.",
        "First list asked": "Kérdések az első listáról",
        "Second list asked": "Kérdések a második listáról",
        "Cue word only in the first list": "Hívószó csak az első listán",
        "Cue word also in the second list": "Hívószó a második listán is",
        "Cue word only in the second list": "Hívószó csak a második listán",
        "Cue word also in the first list": "Hívószó az első listán is",
        " of ": " / ",
        "Retroactive interference": "Retroaktív interferencia",
        "Proactive interference": "Proaktív interferencia",
        "Answers from the other list": "Szavak a másik listáról",
        "points": "százalékpont",
        "not available": "nem meghatározható",
        "This is how the task was built: ten cue words appeared in both lists, each time with a different second word – for you, for example, first “": "Így épült fel a feladat: tíz hívószó mindkét listán szerepelt, de mindig más második szóval. Nálad például először „",
        "”, then “": "”, aztán „",
        "”. Ten more cue words stood in only one of the two lists. When the second list disturbs remembering the first, this is called retroactive interference; when the first list disturbs remembering the second, proactive interference. A positive value means that you remembered fewer words for cue words from both lists. With five pairs per condition, every single answer moves your value by 20 points or more, so your value says nothing about your memory. Few correct answers are normal after seeing 30 pairs once.": "”. További tíz hívószó a két lista közül csak az egyiken szerepelt. Ha a második lista zavarja az első felidézését, azt retroaktív interferenciának nevezzük; ha az első lista zavarja a második felidézését, azt proaktív interferenciának. A pozitív érték azt jelenti, hogy a mindkét listán szereplő hívószavakhoz kevesebb szót idéztél fel helyesen. Feltételenként csak öt pár volt, ezért minden egyes válasz legalább 20 százalékponttal változtatja az értékedet; az értéked tehát semmit nem mond az emlékezetedről. Ha valaki 30 párt egyszer lát, természetes, hogy kevés a helyes válasz.",
        // the projector's panel "Show the design" (rendered with this section)
        "Cue word": "Hívószó",
        "First list": "Első lista",
        "Second list": "Második lista",
        "Asked about": "Kérdezett lista",
        "only in the first list": "csak az első listán",
        "in both lists": "mindkét listán",
        "only in the second list": "csak a második listán",
        "cue – word": "hívószó – szó",
        "cue – word 1": "hívószó – 1. szó",
        "cue – word 2": "hívószó – 2. szó",
        "first list": "első lista",
        "second list": "második lista",
        "Example of a cue word in both lists: “": "Példa egy mindkét listán szereplő hívószóra: „",
        "” in the first list, “": "” az első listán, „",
        "” in the second.": "” a másodikon.",
        "Five cue words in each row; every cue word was asked once. Retroactive interference: rows 1 minus 2. Proactive interference: rows 3 minus 4.": "Soronként öt hívószó; minden hívószóra egyszer kérdeztünk rá. Retroaktív interferencia: 1. sor − 2. sor. Proaktív interferencia: 3. sor − 4. sor."
    })
} satisfies TaskRuntimeCopyEntry
