import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the material
// note, "Richtig" / the dot's side, "Keine Antwort erfasst", both empty
// texts) in its du-form; the words of the pairs are stimuli and never
// keys here (tests/emotionalDotProbe.test.ts checks both pools).
export default {
    instructions: section({
        "Two Words and a Dot": "Két szó és egy pont",
        // the specification's instruction, verbatim
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "Nézz a középen lévő jelre. Ezután két szó jelenik meg. Amint megjelenik a pont, jelezd minél gyorsabban és pontosabban, hogy a bal vagy a jobb oldalon van. A szavakat nem kell értékelned.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right. You have up to 1.5 seconds; the first press counts.": "Ha a pont a bal oldalon van, nyomd meg az F billentyűt, vagy koppints a bal oldali mezőre. Ha a jobb oldalon van, nyomd meg a J billentyűt, vagy koppints a jobb oldali mezőre. Legfeljebb 1,5 másodperced van, és az első válaszod számít.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Először 8 próbával gyakorolsz, visszajelzéssel. Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "8 practice trials, then 96 trials in 2 blocks": "8 gyakorló próba, majd 96 próba 2 blokkban",
        // the example on the instructions page
        "Two words": "Két szó",
        "Then a dot: here on the left": "Aztán egy pont: itt a bal oldalon",
        "left": "bal",
        "right": "jobb"
    }),
    runner: section({
        // the example on the instructions page
        "Two words": "Két szó",
        "Then a dot: here on the left": "Aztán egy pont: itt a bal oldalon",
        // the answer areas (the specification's sides)
        "left": "bal",
        "right": "jobb",
        // the start screen: the specification's instruction and material note
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "Nézz a középen lévő jelre. Ezután két szó jelenik meg. Amint megjelenik a pont, jelezd minél gyorsabban és pontosabban, hogy a bal vagy a jobb oldalon van. A szavakat nem kell értékelned.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right.": "Ha a pont a bal oldalon van, nyomd meg az F billentyűt, vagy koppints a bal oldali mezőre. Ha a jobb oldalon van, nyomd meg a J billentyűt, vagy koppints a jobb oldali mezőre.",
        "Some words relate to fear, conflict and pain. You can skip the task.": "Néhány szó félelemmel, konfliktussal vagy fájdalommal kapcsolatos. A feladatot kihagyhatod.",
        "Start practice": "Gyakorlás indítása",
        "Skip task": "Feladat kihagyása",
        // the status line
        "Get ready …": "Készülj…",
        "Practice trial ": "Gyakorló próba: ",
        " of 8": " / 8",
        "Trial ": "Próba: ",
        " of 96": " / 96",
        // the practice feedback and the timeout note (the specification's words)
        "Correct": "Helyes",
        "The dot was on the left.": "A pont a bal oldalon volt.",
        "The dot was on the right.": "A pont a jobb oldalon volt.",
        "No answer recorded": "Nincs rögzített válasz",
        // the screens
        "The practice is over. 96 trials follow in two blocks with a short break after 48, now without feedback.": "Vége a gyakorlásnak. 96 próba következik két blokkban, 48 próba után rövid szünettel, most már visszajelzés nélkül.",
        "Start 96 trials": "Indítás: 96 próba",
        "Short break. Continue when you are ready.": "Rövid szünet. Folytasd, ha készen állsz.",
        "Continue": "Tovább",
        // the end control at the break and on the pause screens (drafted)
        "End the task here": "Feladat leállítása",
        "End the task here? Your answers so far are saved, but this round then gives no difference value.": "Leállítod a feladatot? Az eddigi válaszaidat elmentjük, de ebből a fordulóból így nem számítható ki a különbség.",
        "Continue the task": "Feladat folytatása",
        "End the task": "Leállítás",
        // the stage could not be shown whole before a part (drafted)
        "Make sure the grey field with both answer areas is fully visible, then continue.": "Ügyelj rá, hogy a szürke mező és a két válaszmező teljesen látsszon, majd folytasd.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "A feladat szünetel, mert egy próba közben megváltozott az ablak mérete, a nagyítás vagy a tájolás. Ez a próba nem számít. Tartsd mozdulatlanul az eszközt, és folytasd, ha készen állsz.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került. Ez a próba nem számít. Folytasd, ha készen állsz.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "A feladat szünetel, mert megváltozott az ablak mérete, a nagyítás vagy a tájolás. Tartsd mozdulatlanul az eszközt, és folytasd, ha készen állsz.",
        "The task paused because the page was in the background. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került. Folytasd, ha készen állsz.",
        "Done. Thank you.": "Kész. Köszönjük."
    }),
    summary: section({
        "Emotional dot probe: a methods demonstration": "Érzelmi dot-probe feladat: módszertani bemutató",
        "You skipped the task.": "Kihagytad a feladatot.",
        "Your participation is counted.": "A részvételed így is számít.",
        "You ended the task early. This round gives no difference value.": "A feladatot idő előtt leállítottad. Ebből a fordulóból nem számítható ki a különbség.",
        "Your difference in this round:": "A különbség nálad ebben a fordulóban:",
        "(dot at the neutral word minus dot at the emotional word). It describes this single round only and says nothing about personal anxiety.": "(pont a semleges szó helyén mínusz pont az érzelmi szó helyén). Ez az érték csak erről az egy fordulóról szól, arról semmit sem mond, mennyire vagy szorongó.",
        // the specification's empty texts, verbatim
        "For the comparison, at least 16 valid correct answers are missing in one of the four combinations.": "Az összehasonlításhoz mind a négy kombinációban legalább 16 érvényes, helyes válasz kell. Ez nálad nem mindenhol van meg.",
        "For both block values, at least 8 valid correct answers per combination and block are needed.": "A két blokk értékéhez kombinációnként és blokkonként legalább 8 érvényes, helyes válasz kell.",
        // congruent and incongruent, explained only after the run
        "One word of each pair was emotional (negative), the other neutral. Congruent: the dot appeared where the emotional word had been. Incongruent: it appeared where the neutral word had been. Both kinds were equally frequent. A positive difference means that dots at the emotional word were answered faster in this round; zero and negative values are just as valid.": "Minden szópár egyik szava érzelmi (negatív) volt, a másik semleges. Kongruens próba: a pont ott jelent meg, ahol előtte az érzelmi szó állt. Inkongruens próba: ott jelent meg, ahol a semleges szó állt. A kétféle próba egyformán gyakori volt. A pozitív különbség azt jelenti, hogy ebben a fordulóban gyorsabban válaszoltál, ha a pont az érzelmi szó helyén jelent meg. A nulla és a negatív érték ugyanúgy érvényes eredmény.",
        "Difference": "Különbség",
        "incongruent minus congruent": "inkongruens − kongruens",
        "Block 1": "1. blokk",
        "Block 2": "2. blokk",
        "Block 1 (ms)": "1. blokk (ms)",
        "Block 2 (ms)": "2. blokk (ms)",
        "difference in block 1": "különbség az 1. blokkban",
        "difference in block 2": "különbség a 2. blokkban",
        "Correct answers": "Helyes válaszok",
        "of": "próbák száma:",
        "Your median response time per combination (correct answers of 150 to 1500 ms), with the valid answers out of the trials shown and the medians of both blocks. Congruent is the mean of the first two rows, incongruent the mean of the last two.": "A reakcióidőid mediánja kombinációnként (helyes válaszok, 150–1500 ms), mellette az érvényes válaszok száma a bemutatott próbákból és a két blokk mediánja. A kongruens érték az első két sor átlaga, az inkongruens az utolsó két soré.",
        "Combination": "Kombináció",
        "Median": "Medián",
        "Valid": "Érvényes",
        "Emotional left, dot left": "Érzelmi szó: bal, pont: bal",
        "Emotional right, dot right": "Érzelmi szó: jobb, pont: jobb",
        "Emotional left, dot right": "Érzelmi szó: bal, pont: jobb",
        "Emotional right, dot left": "Érzelmi szó: jobb, pont: bal",
        "congruent": "kongruens",
        "incongruent": "inkongruens",
        "Correct answers when the dot was at the emotional word:": "Helyes válaszok, amikor a pont az érzelmi szó helyén volt:",
        ", at the neutral word:": ", a semleges szó helyén:",
        ". Errors:": ". Hibák:",
        ", no answer within 1.5 seconds:": ", nincs válasz 1,5 másodpercen belül:",
        ", too early (under 150 ms):": ", túl korai (150 ms alatt):",
        ", technically disturbed:": ", technikai okból kizárva:"
    })
} satisfies TaskRuntimeCopyEntry
