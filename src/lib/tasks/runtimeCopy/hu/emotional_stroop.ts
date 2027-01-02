import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the content
// note, the practice feedback, the quality sentence) in its du-form; the
// colour check, the practice screens, the pauses, the end question and
// the personal view are drafted for review. The words are stimuli and
// never keys of this table (tests/emotionalStroop.test.ts).
export default {
    instructions: section({
        "Words in Colour": "Színes szavak",
        // the specification's instruction, verbatim (lower-case du)
        "Press the key or tap the field for the font colour. Respond as quickly and accurately as possible. The meaning of the word does not matter for your answer.": "Nyomd meg a betűk színéhez tartozó billentyűt, vagy koppints a szín mezőjére. Reagálj minél gyorsabban és pontosabban. A szó jelentése nem számít.",
        "Four fixed fields from left to right: Blue, Green, Orange, Violet (keys F, G, H, J). They keep their places throughout.": "Négy állandó mező balról jobbra: Kék, Zöld, Narancs, Lila (F, G, H és J billentyű). A helyük végig ugyanaz marad.",
        "Blue": "Kék",
        "Green": "Zöld",
        "Orange": "Narancs",
        "Violet": "Lila",
        "First 12 practice trials with ####, then four blocks with words, with a short automatic pause after each of the first three.": "Először 12 gyakorló próba következik a #### jelsorral, majd négy blokk szavakkal; az első három blokk után rövid, automatikus szünet van.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "Total trials: 12 practice trials, then 96 in 4 blocks": "Összes próba: 12 gyakorló próba, majd 96 próba 4 blokkban"
    }),
    runner: section({
        // the field names (the specification's colour names) and the group's name
        "Blue": "Kék",
        "Green": "Zöld",
        "Orange": "Narancs",
        "Violet": "Lila",
        "Font colour": "Betűszín",
        // the progress lines
        "Block ": "Blokk: ",
        " of 4": " / 4",
        "Practice": "Gyakorlás",
        "Trial ": "Próba: ",
        " of 12": " / 12",
        // the colour check (the content note is the specification's)
        "This task also contains unpleasant words, for example about danger and loss. You can end your participation at any time.": "A feladatban kellemetlen szavak is előfordulnak, például a veszélyről és a veszteségről. A részvételt bármikor abbahagyhatod.",
        "First 12 practice trials with ####, then four blocks with words.": "Először 12 gyakorló próba következik a #### jelsorral, majd négy blokk szavakkal.",
        "Can you tell the four font colours apart here?": "Meg tudod itt különböztetni egymástól a négy betűszínt?",
        "Yes, start practice": "Igen, gyakorlás indítása",
        "Skip today": "Ma kihagyom",
        // the specification's practice feedback
        "Correct": "Helyes",
        "Other colour": "Másik szín",
        "Please answer faster": "Válaszolj gyorsabban",
        // the block pause (the specification's neutral cross and block progress)
        " of 4 done": " / 4 kész",
        "The next block starts in": "A következő blokk kezdetéig:",
        // the screens
        "The task was interrupted because the page was in the background or another window was in front. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került, vagy egy másik ablak volt előtérben. Folytasd, ha készen állsz.",
        "Continue": "Tovább",
        "The practice is over. Now words will appear. Keep responding only to the font colour. There is no feedback in the main part.": "Vége a gyakorlásnak. Most szavak jelennek meg. Továbbra is csak a betűk színére reagálj. Az éles próbákban nincs visszajelzés.",
        "Start main part": "Éles próbák indítása",
        "Please check the colour keys again. You can repeat the practice once.": "Nézd meg még egyszer, melyik színhez melyik billentyű tartozik. A gyakorlást egyszer megismételheted.",
        "Repeat practice": "Gyakorlás ismétlése",
        "Please check the colour keys again before you start.": "Mielőtt elkezded, nézd meg még egyszer, melyik színhez melyik billentyű tartozik.",
        "Done. Thank you.": "Kész. Köszönjük.",
        // "End task" and its question
        "End task": "Feladat leállítása",
        "The run will remain incomplete and is not part of the comparison. End the task?": "A feladat így befejezetlen marad, és a válaszaid nem számítanak bele az összehasonlításba. Leállítod a feladatot?",
        "The question about ending follows after this trial.": "A próba végén megkérdezzük, hogy leállítod-e a feladatot."
    }),
    summary: section({
        "Emotional Stroop task: naming colours": "Érzelmi Stroop-feladat: színmegnevezés",
        "You skipped the task today. You can still take part in the discussion.": "Ma kihagytad a feladatot. A megbeszélésen így is részt vehetsz.",
        "You ended the task early. This run is incomplete and is not part of the comparison.": "A feladatot idő előtt leállítottad. A válaszaid hiányosak, ezért nem számítanak bele az összehasonlításba.",
        "Your observed difference is": "A nálad mért különbség",
        ": negative minus neutral words.": ": negatív − semleges szavak.",
        "A single run varies a lot; it is not a test result.": "Egyetlen forduló eredménye erősen ingadozik; ez nem teszteredmény.",
        // the specification's sentence for a run without the comparison
        "Too few correct and timely usable answers for this comparison.": "Ehhez az összehasonlításhoz túl kevés a helyes és időben érkezett válasz.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Ezen az eszközön ez a feladat már korábban is elindult. A mostani válaszaid külön számítanak, és nem részei a kurzus eredményének.",
        "Difference": "Különbség",
        "negative minus neutral words": "negatív − semleges szavak",
        "Negative words": "Negatív szavak",
        "Neutral words": "Semleges szavak",
        "Errors:": "Hibák:",
        "Your four blocks in the order shown": "A négy blokkod a bemutatás sorrendjében",
        "Block": "Blokk",
        "Words": "Szavak",
        "Median": "Medián",
        "Correct of 24": "Helyes / 24",
        "Usable times": "Használható idők",
        "Not shown": "Nem jelent meg",
        "Usable times are correct answers from 200 to 1,800 ms in trials without an interruption. A block counts with at least 18 of 24 correct answers and at least 12 usable times; your values need all four blocks.": "Használható időnek számít a 200 és 1800 ms közötti helyes válasz, ha a próba nem szakadt meg. Egy blokk akkor számít, ha a 24 válaszból legalább 18 helyes, és legalább 12 idő használható; az értékeidhez mind a négy blokk kell.",
        "Errors: another colour or no answer in time.": "Hiba: másik szín, vagy nem érkezett válasz időben."
    })
} satisfies TaskRuntimeCopyEntry
