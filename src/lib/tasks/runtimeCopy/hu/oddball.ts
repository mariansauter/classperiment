import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback, the pause page, the
// visibility notice, the end dialog, the result tiles and sentences); the
// stimuli are two shapes drawn in code, without any text
export default {
    instructions: section({
        "Square or Diamond?": "Négyzet vagy rombusz?",
        // the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "Középen újra meg újra megjelenik egy alakzat: egy négyzet vagy egy rombusz (csúcsára állított négyzet). Jelezd minél gyorsabban és pontosabban, melyiket látod: négyzetnél az F, rombusznál a J billentyűt nyomd meg. Tartsd az egyik mutatóujjadat az F, a másikat a J billentyűn, és ne egérrel vagy érintőpaddal válaszolj. Telefonon vagy táblagépen koppints a kép alatti bal vagy jobb oldali mezőre, és tarts mindkét mező fölött készenlétben egy-egy ujjat (telefonon a két hüvelykujjadat). Az alakzat addig látható, amíg nem válaszolsz, de legfeljebb 1,5 másodpercig. Az első lenyomás számít.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "Először 8 gyakorló próba következik visszajelzéssel. Utána két rész jön, mindkettőben 84 próba, közben rövid szünettel. Az egész feladat körülbelül 4 perc.",
        "8 practice trials, then 2 parts of 84 trials each": "8 gyakorló próba, majd 2 rész, részenként 84 próba"
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "Square: key F or left field": "Négyzet: F billentyű vagy bal oldali mező",
        "Diamond: key J or right field": "Rombusz: J billentyű vagy jobb oldali mező",
        // the answer fields
        "Square": "Négyzet",
        "Diamond": "Rombusz",
        // the progress line
        "Get ready …": "Készülj…",
        "Practice · trial ": "Gyakorlás · próba: ",
        " of 8": " / 8",
        "Part ": "Rész: ",
        " of 2 · trial ": " / 2 · próba: ",
        " of 84": " / 84",
        // the start screen: the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "Középen újra meg újra megjelenik egy alakzat: egy négyzet vagy egy rombusz (csúcsára állított négyzet). Jelezd minél gyorsabban és pontosabban, melyiket látod: négyzetnél az F, rombusznál a J billentyűt nyomd meg. Tartsd az egyik mutatóujjadat az F, a másikat a J billentyűn, és ne egérrel vagy érintőpaddal válaszolj. Telefonon vagy táblagépen koppints a kép alatti bal vagy jobb oldali mezőre, és tarts mindkét mező fölött készenlétben egy-egy ujjat (telefonon a két hüvelykujjadat). Az alakzat addig látható, amíg nem válaszolsz, de legfeljebb 1,5 másodpercig. Az első lenyomás számít.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "Először 8 gyakorló próba következik visszajelzéssel. Utána két rész jön, mindkettőben 84 próba, közben rövid szünettel. Az egész feladat körülbelül 4 perc.",
        "Start practice": "Gyakorlás indítása",
        "Skip task": "Feladat kihagyása",
        // the practice end (the score in its own text node) and its input hint
        "Practice is over: ": "Vége a gyakorlásnak: ",
        " of 8 trials were correct. Part 1 starts now with 84 trials. From now on, feedback only appears when you press the wrong key or answer too early or too slowly.": " / 8 próba helyes. Most kezdődik az 1. rész 84 próbával. Innentől csak akkor kapsz visszajelzést, ha rossz billentyűt nyomsz meg, vagy ha túl korán vagy túl lassan válaszolsz.",
        "Please do not answer with a mouse, touchpad or pen in the main part: on a laptop use F and J (one index finger on each), on a phone or tablet keep one finger over each field.": "Az éles részben ne egérrel, érintőpaddal vagy tollal válaszolj. Laptopon az F és a J billentyűt használd (mindkettőn egy-egy mutatóujjal), telefonon vagy táblagépen tarts mindkét mező fölött egy-egy ujjat.",
        "Start part 1": "1. rész indítása",
        "Repeat practice": "Gyakorlás ismétlése",
        // the break between the parts
        "Break. Part 1 of 2 is done. Continue when you are ready.": "Szünet. Kész az 1. rész a 2-ből. Folytasd, ha készen állsz.",
        "Start part 2": "2. rész indítása",
        "Done – thank you!": "Kész, köszönjük!",
        // the feedback (practice: every outcome; main part: a wrong key, too early, too slow)
        "Correct": "Helyes",
        "Wrong key – that was the square (F)": "Rossz billentyű: ez négyzet volt (F)",
        "Wrong key – that was the diamond (J)": "Rossz billentyű: ez rombusz volt (J)",
        "Wrong key": "Rossz billentyű",
        "Too slow": "Túl lassú",
        "Too early": "Túl korai",
        // the pause page and the visibility notice, verbatim
        "The task is paused.": "A feladat szünetel.",
        "The last trial does not count.": "Az utolsó próba nem számít.",
        "Resume": "Folytatás",
        "Make sure the grey field with both answer fields is fully visible, then continue.": "Ügyelj rá, hogy a szürke mező és a két válaszmező teljesen látsszon, majd folytasd.",
        "Continue": "Tovább",
        // "End task" and its dialog, verbatim
        "End task": "Feladat leállítása",
        "End the task? Your answers so far will then not count towards the class result.": "Leállítod a feladatot? Akkor az eddigi válaszaid nem számítanak bele a kurzus eredményébe.",
        "Keep going": "Folytatás",
        "End": "Leállítás",
        "The question about ending appears after this trial.": "A leállításról szóló kérdés e próba után jelenik meg."
    }),
    summary: section({
        "Oddball task: rare and frequent shapes": "Oddball-feladat: ritka és gyakori alakzatok",
        "You skipped the task.": "Kihagytad a feladatot.",
        "Your participation is counted.": "A részvételed így is számít.",
        "You ended the task early. This round gives no difference value.": "A feladatot idő előtt leállítottad. Ebből a fordulóból nem számítható ki a különbség.",
        "It does not count towards the class result.": "Nem számít bele a kurzus eredményébe.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Frequent shape": "Gyakori alakzat",
        "Rare shape": "Ritka alakzat",
        "Your difference": "Különbség nálad",
        "Right after a change of shape": "Rögtön alakzatváltás után",
        "varies a lot: fewer trials": "erősen ingadozik: kevesebb próba",
        "Wrong key: frequent / rare": "Hibás: gyakori / ritka",
        "Too slow / too early": "Túl lassú / túl korai",
        "missing": "hiányzik",
        // the result sentences, verbatim (the number in its own text node)
        "Your difference needs more valid answers: in both parts at least 10 correct answers to the rare and 40 to the frequent shape, each between 150 ms and 1.5 s.": "A különbség kiszámításához több érvényes válasz kell: mindkét részben legalább 10 helyes válasz a ritka és 40 a gyakori alakzatra, mindegyik 150 ms és 1,5 mp között.",
        "Averaged over both parts, you answered the same shape ": "A két rész átlagában ugyanarra az alakzatra ",
        " ms more slowly when it was rare than when it was frequent.": " ms-mal lassabban reagáltál, amikor ritka volt, mint amikor gyakori.",
        " ms faster when it was rare than when it was frequent.": " ms-mal gyorsabban reagáltál, amikor ritka volt, mint amikor gyakori.",
        "You answered the same shape just as fast whether it was rare or frequent.": "Ugyanarra az alakzatra ugyanolyan gyorsan reagáltál, akár ritka volt, akár gyakori.",
        // the input sentence of a run answered with a mouse, touchpad or pen
        "More than one in ten of your answers came from a mouse, touchpad or pen. Then every change of shape costs a movement to the other field, and the rare shape almost always follows the other shape – so your difference also contains this movement time.": "A válaszaid több mint egytizede egérrel, érintőpaddal vagy tollal érkezett. Ilyenkor minden alakzatváltásnál át kell mozdulnod a másik mezőre, és a ritka alakzat szinte mindig a másik alakzat után következik. A nálad mért különbség ezért ezt a mozgásidőt is tartalmazza.",
        "That is why it does not count towards the class result.": "Ezért nem számít bele a kurzus eredményébe.",
        // the resolution: which shape was rare in which part
        "In part 1 the square was rare, in part 2 the diamond.": "Az 1. részben a négyzet volt ritka, a 2. részben a rombusz.",
        "In part 1 the diamond was rare, in part 2 the square.": "Az 1. részben a rombusz volt ritka, a 2. részben a négyzet.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Ezen az eszközön ez már ismétlés volt: az értékeidet itt látod, de a kurzus eredményébe csak az első forduló számít bele."
    })
} satisfies TaskRuntimeCopyEntry
