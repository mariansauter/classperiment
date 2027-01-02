import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the rule
// sentences A and B, the field labels "Heranholen" / "Wegbewegen", the
// practice feedback, the progress "Abschnitt x von 2", the personal
// text and the closing line) in its lower-case du-form; the other
// screens are drafted (listed in the CHANGELOG for review) and follow
// the AMP and the IAT.
export default {
    instructions: section({
        "Moving words": "Szavak mozgatása",
        // the specification's introduction (its last sentence stands on the start screen in a session)
        "You will see positive and negative words. Depending on the section, you are to bring certain words closer and move others away. Bringing a word closer makes it larger; moving it away makes it smaller. Use the keys or answer fields shown, as quickly and accurately as possible. The keys and fields keep their meaning; the rule for positive and negative words changes after the first section. Before each section you practise.": "Pozitív és negatív szavak jelennek meg. Szakaszonként más szabály mondja meg, mely szavakat kell közelebb hoznod, és melyeket távolabb vinned. Ha egy szót közelebb hozol, nagyobb lesz, ha távolabb viszed, kisebb. Használd a látható billentyűket vagy válaszmezőket, minél gyorsabban és pontosabban. A billentyűk és a mezők jelentése végig ugyanaz, a pozitív és a negatív szavakra vonatkozó szabály viszont az első szakasz után megváltozik. Minden szakasz előtt gyakorolsz.",
        "The two answer fields lie under the frame, one above the other: the upper one moves a word away, the lower one brings it closer. On a keyboard, use O (away) and M (closer) with your right hand, or E and C with your left. Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "A két válaszmező a keret alatt van, egymás fölött: a felső távolabb viszi a szót, az alsó közelebb hozza. Billentyűzeten jobb kézzel az O (távolabb) és az M (közelebb), bal kézzel az E (távolabb) és a C (közelebb) billentyűt használd. Végig ugyanúgy válaszolj: a billentyűkkel, egérrel vagy érintőpaddal, az ujjaddal vagy tollal.",
        "2 × 8 practice words and 2 sections of 64 words": "2 × 8 gyakorló szó és 2 szakasz, egyenként 64 szóval",
        // the example on the instructions page
        "Bring closer": "Közelebb",
        "Move away": "Távolabb"
    }),
    runner: section({
        // the example on the instructions page and the two movement fields
        "Bring closer": "Közelebb",
        "Move away": "Távolabb",
        // the specification's rule sentences
        "Bring positive words closer; move negative words away.": "A pozitív szavakat hozd közelebb, a negatív szavakat vidd távolabb.",
        "Move positive words away; bring negative words closer.": "A pozitív szavakat vidd távolabb, a negatív szavakat hozd közelebb.",
        "Upper field, key O or E: move away. Lower field, key M or C: bring closer.": "Felső mező, O vagy E billentyű: távolabb. Alsó mező, M vagy C billentyű: közelebb.",
        "Upper field: move away. Lower field: bring closer.": "Felső mező: távolabb. Alsó mező: közelebb.",
        // the start screen
        "The explanation and the results follow after the joint release.": "A magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "Section 1 of 2 follows this rule:": "Szakasz: 1 / 2. Ebben a szakaszban ez a szabály:",
        "Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "Végig ugyanúgy válaszolj: a billentyűkkel, egérrel vagy érintőpaddal, az ujjaddal vagy tollal.",
        "First you practise with 8 words, then section 1 follows with 64 words.": "Először 8 szóval gyakorolsz, utána következik az 1. szakasz 64 szóval.",
        "The rule, the frame and both fields must be fully visible. Scroll or enlarge the window, then try again.": "A szabálynak, a keretnek és mindkét mezőnek teljesen látszania kell. Görgess, vagy méretezd nagyobbra az ablakot, és próbáld újra.",
        "Start practice": "Gyakorlás indítása",
        // the progress line (the specification's "Abschnitt x von 2")
        "Get ready …": "Készülj…",
        "Practice": "Gyakorlás",
        "Trial ": "Próba: ",
        " of 8": " / 8",
        "Section ": "Szakasz: ",
        " of 2": " / 2",
        " of 128": " / 128",
        // the specification's practice feedback
        "Correct": "Helyes",
        "Other movement": "Másik mozgás",
        "Please answer faster": "Válaszolj gyorsabban",
        // the practice screens
        "Fewer than 6 of the 8 answers were correct and in time. Please read the rule again: the practice is repeated once in a new order.": "A 8 válaszból 6-nál kevesebb érkezett időben és volt helyes. Olvasd el újra a szabályt: a gyakorlás egyszer megismétlődik, új sorrendben.",
        "Repeat practice": "Gyakorlás ismétlése",
        "Again fewer than 6 of the 8 answers were correct and in time, so the task ends here without a valid main comparison.": "A 8 válaszból megint 6-nál kevesebb érkezett időben és volt helyes, ezért a feladat itt véget ér, és a két szabályt nem lehet összehasonlítani.",
        "Your participation is counted.": "A részvételed így is számít.",
        "Continue": "Tovább",
        "The practice is over. Section 1 of 2 follows with 64 words; from now on there is no feedback.": "Vége a gyakorlásnak. A 2 szakaszból most az 1. következik 64 szóval. Innentől nincs visszajelzés.",
        "The practice is over. Section 2 of 2 follows with 64 words; from now on there is no feedback.": "Vége a gyakorlásnak. A 2 szakaszból most a 2. következik 64 szóval. Innentől nincs visszajelzés.",
        "Start section 1 of 2": "Szakasz indítása: 1 / 2",
        "Start section 2 of 2": "Szakasz indítása: 2 / 2",
        // the voluntary pause and the rule change, confirmed before the second practice
        "Section 1 of 2 is done. Take a short break if you like and continue when you are ready.": "A 2 szakaszból az 1. kész. Ha szeretnél, tarts egy rövid szünetet, és folytasd, ha készen állsz.",
        "New rule for section 2:": "Új szabály a 2. szakaszban:",
        "The movement fields keep their meaning; the word rule changes.": "A mozgatómezők jelentése nem változik, csak a szavakra vonatkozó szabály.",
        "First you practise the new rule with 8 words.": "Először 8 szóval gyakorlod az új szabályt.",
        "New rule read – start practice": "Elolvastam az új szabályt, gyakorlás indítása",
        // the pauses after an interruption or another input
        "You answered with another kind of input than before. Please use one kind of input from now on. Continue when you are ready.": "Most más módon adtál választ, mint eddig. Innentől használd mindig ugyanazt a módot. Folytasd, ha készen állsz.",
        "You answered with another kind of input than before. This trial is not counted. Please use one kind of input from now on. Continue when you are ready.": "Most más módon adtál választ, mint eddig. Ez a próba nem számít. Innentől használd mindig ugyanazt a módot. Folytasd, ha készen állsz.",
        // which input before and which now (the four input classes; a touchpad reports as a mouse)
        "Before:": "Eddig:",
        ". Now:": ". Most:",
        "the keys": "billentyűk",
        "the mouse or touchpad": "egér vagy érintőpad",
        "your finger": "ujj",
        "a pen": "toll",
        "The task paused because the window size, the zoom or the orientation changed during a word. This practice trial counts as not correct. Continue when you are ready.": "A feladat szünetel, mert egy szó közben megváltozott az ablak mérete, a nagyítás vagy a tájolás. Ez a gyakorló próba hibásnak számít. Folytasd, ha készen állsz.",
        "The task paused because the window size, the zoom or the orientation changed during a word. This trial is not counted. Continue when you are ready.": "A feladat szünetel, mert egy szó közben megváltozott az ablak mérete, a nagyítás vagy a tájolás. Ez a próba nem számít. Folytasd, ha készen állsz.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "A feladat szünetel, mert megváltozott az ablak mérete, a nagyítás vagy a tájolás. Folytasd, ha készen állsz.",
        "The task paused because the page was in the background or not in focus during a word. This practice trial counts as not correct. Continue when you are ready.": "A feladat szünetel, mert egy szó közben az oldal a háttérbe került, vagy másik ablak lett aktív. Ez a gyakorló próba hibásnak számít. Folytasd, ha készen állsz.",
        "The task paused because the page was in the background or not in focus during a word. This trial is not counted. Continue when you are ready.": "A feladat szünetel, mert egy szó közben az oldal a háttérbe került, vagy másik ablak lett aktív. Ez a próba nem számít. Folytasd, ha készen állsz.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került, vagy másik ablak lett aktív. Folytasd, ha készen állsz.",
        // the specification's closing line before the reveal
        "You are done. Please wait for the joint evaluation.": "Elkészültél. Várd meg a közös megbeszélést.",
        "Done. Thank you.": "Kész. Köszönjük."
    }),
    summary: section({
        "Approach–avoidance: word zoom adaptation": "Megközelítés–elkerülés: változat szónagyítással",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Ezen az eszközön ez a feladat már korábban is elindult. A mostani válaszaid külön számítanak, és nem részei a kurzus eredményének.",
        "In both practice attempts before section 1, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "Az 1. szakasz előtt mindkét gyakorlásban 8 válaszból 6-nál kevesebb érkezett időben és volt helyes, ezért a két szabály összehasonlítása elmaradt.",
        "In both practice attempts before section 2, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "A 2. szakasz előtt mindkét gyakorlásban 8 válaszból 6-nál kevesebb érkezett időben és volt helyes, ezért a két szabály összehasonlítása elmaradt.",
        "Your participation is counted.": "A részvételed így is számít.",
        // the specification's personal text
        "Your observed mapping difference is ": "A nálad mért különbség a két szabály között: ",
        "This value describes the run with these words, rules and your input device. It is not a diagnosis of your approach or avoidance tendency.": "Ez az érték a mostani feladatról szól, ezekkel a szavakkal, ezekkel a szabályokkal és a beviteli eszközöddel. Nem diagnózis arról, mennyire hajlasz a megközelítésre vagy az elkerülésre.",
        "Not all 128 main trials were completed, so no comparison value is calculated for your run.": "Nem készült el mind a 128 éles próba, ezért nálad nem számítható ki a két szabály különbsége.",
        "In at least one of the four conditions there are fewer than 16 usable answers, so no comparison value is calculated for your run.": "A négy feltétel közül legalább az egyikben 16-nál kevesebb a használható válasz, ezért nálad nem számítható ki a két szabály különbsége.",
        // the tiles: "passend" / "unpassend" appear only here, after the reveal
        "Difference I − C": "Különbség, I − C",
        "non-matching minus matching rule": "nem illeszkedő − illeszkedő szabály",
        "Matching rule (C)": "Illeszkedő szabály (C)",
        "positive closer, negative away": "pozitív közelebb, negatív távolabb",
        "Non-matching rule (I)": "Nem illeszkedő szabály (I)",
        "positive away, negative closer": "pozitív távolabb, negatív közelebb",
        "Main trials": "Éles próbák",
        "of 128": "128 próbából",
        // the table of the four conditions
        "Your four conditions: median of the usable times, correct first answers and the trials per reason": "A négy feltétel nálad: a használható idők mediánja, a helyes első válaszok és a nem használható próbák száma okonként",
        "Condition": "Feltétel",
        "Median": "Medián",
        "Correct": "Helyes",
        "Usable": "Használható",
        "Other movement": "Másik mozgás",
        "Over 2000 ms": "2000 ms felett",
        "Under 200 ms": "200 ms alatt",
        "Technical": "Technikai ok",
        "Positive · bring closer": "Pozitív · közelebb",
        "Positive · move away": "Pozitív · távolabb",
        "Negative · bring closer": "Negatív · közelebb",
        "Negative · move away": "Negatív · távolabb",
        "Usable: correct first answers from 200 to 2000 ms in technically valid trials; at least 16 per condition are needed.": "Használható: helyes első válasz 200 és 2000 ms között, technikailag érvényes próbában. Feltételenként legalább 16 ilyen válasz kell.",
        "Correct: correct first answers of the technically valid trials, whatever their time.": "Helyes: a technikailag érvényes próbák helyes első válaszai, az időtől függetlenül.",
        "Presses during the cross (ignored):": "Lenyomások, amíg a kereszt látszott (nem számítanak):",
        "Input:": "Válaszadás módja:",
        "keys": "billentyűk",
        "touch": "érintés",
        "mouse": "egér",
        "pen": "toll",
        "mixed": "vegyes",
        "none": "nincs"
    })
} satisfies TaskRuntimeCopyEntry
