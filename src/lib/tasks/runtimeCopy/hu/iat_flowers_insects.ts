import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word or a category label of the material
// (iatMaterials.ts): they render through these tables too
// (tests/iat.test.ts). The German sentences are the specification's, in
// its du-form.
export default {
    instructions: section({
        "Sorting words": "Szavak csoportosítása",
        "Sort words using the two response sides. The category labels at the top tell you which side to use. Respond as quickly and accurately as possible. If a cross appears, correct your response to continue. Check the instructions when categories change. There are seven sections. In a classroom session, the explanation and results appear after the instructor releases them.": "Sorold a szavakat a bal vagy a jobb oldalra. A felső címkék mutatják, melyik kategória melyik oldalhoz tartozik. Válaszolj minél gyorsabban és pontosabban. Ha piros X jelenik meg, javítsd ki a válaszodat, csak utána mehetsz tovább. Ha változnak a kategóriák, olvasd el az új kiosztást. Hét szakasz következik. Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        // shown on English pages only (the German introduction names the keys)
        "Use F for the left side and J for the right side, or the two side buttons on a touch screen.": "Bal oldal: F billentyű, jobb oldal: J billentyű. Érintőképernyőn a két oldalsó gombot használd.",
        "Total trials: 190 in 7 sections": "Összes próba: 190, 7 szakaszban"
    }),
    runner: section({
        "For this task, every word belongs to exactly one of these categories. Always sort the words according to this assignment.": "Ebben a feladatban minden szó pontosan egy kategóriába tartozik az alábbiak közül. Mindig e szerint a besorolás szerint válaszolj.",
        "Start the first section": "Első szakasz indítása",
        "Back to the section": "Vissza a szakaszhoz",
        "End run": "Feladat leállítása",
        "End the run now? Your answers so far are saved, but without all seven sections there is no D score.": "Leállítod a feladatot? Az eddigi válaszaidat elmentjük, de D-érték csak mind a hét szakaszból számítható.",
        "Continue the task": "Feladat folytatása",
        "Yes, end the run": "Leállítás",
        "The sides for Blumen and Insekten are now swapped. Angenehm and Unangenehm keep their sides.": "Helyet cseréltek: Blumen és Insekten. A régi oldalon maradnak: Angenehm és Unangenehm.",
        "The sides for Virágok and Rovarok are now swapped. Kellemes and Kellemetlen keep their sides.": "Helyet cseréltek: Virágok és Rovarok. A régi oldalon maradnak: Kellemes és Kellemetlen.",
        "When you are ready, start section 1 of 7.": "Ha készen állsz, indítsd el az 1. szakaszt a 7-ből.",
        "When you are ready, start section 2 of 7.": "Ha készen állsz, indítsd el a 2. szakaszt a 7-ből.",
        "When you are ready, start section 3 of 7.": "Ha készen állsz, indítsd el a 3. szakaszt a 7-ből.",
        "When you are ready, start section 4 of 7.": "Ha készen állsz, indítsd el a 4. szakaszt a 7-ből.",
        "When you are ready, start section 5 of 7.": "Ha készen állsz, indítsd el az 5. szakaszt a 7-ből.",
        "When you are ready, start section 6 of 7.": "Ha készen állsz, indítsd el a 6. szakaszt a 7-ből.",
        "When you are ready, start section 7 of 7.": "Ha készen állsz, indítsd el a 7. szakaszt a 7-ből.",
        "Start section 1": "1. szakasz indítása",
        "Start section 2": "2. szakasz indítása",
        "Start section 3": "3. szakasz indítása",
        "Start section 4": "4. szakasz indítása",
        "Start section 5": "5. szakasz indítása",
        "Start section 6": "6. szakasz indítása",
        "Start section 7": "7. szakasz indítása",
        "Show the category overview": "Kategóriák áttekintése",
        "Section ": "Szakasz: ",
        " of 7": " / 7",
        " of ": " / ",
        "Please sort the word to one of the two sides.": "Sorold be a szót az egyik oldalra.",
        "Wrong side": "Rossz oldal",
        // a phone turned upright mid-run (the rotate overlay covered the task)
        "The task paused because the phone was turned upright. This word is not counted. Continue when you are ready.": "A feladat szünetel, mert a telefon álló helyzetbe került. Ez a szó nem számít. Folytasd, ha készen állsz.",
        "The task paused because the phone was turned upright. Continue when you are ready.": "A feladat szünetel, mert a telefon álló helyzetbe került. Folytasd, ha készen állsz.",
        "The task paused because the page was in the background or not in focus. This word is not counted. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került, vagy nem volt aktív. Ez a szó nem számít. Folytasd, ha készen állsz.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került, vagy nem volt aktív. Folytasd, ha készen állsz.",
        "Continue": "Tovább",
        "Done. Thank you.": "Kész. Köszönjük."
    }),
    summary: section({
        "IAT: flowers and insects": "IAT: virágok és rovarok",
        "Your observed D score is ": "A mért D-értéked: ",
        ". In this task, positive values mean faster answers for flowers + pleasant; negative values mean faster answers for insects + pleasant. The result can vary between runs.": ". Ebben a feladatban a pozitív érték azt jelenti, hogy a virágok + kellemes párosításnál válaszoltál gyorsabban, a negatív azt, hogy a rovarok + kellemes párosításnál. Az eredmény egyik alkalomról a másikra változhat.",
        "No D score could be computed for your run:": "A válaszaidból nem számítható D-érték:",
        "The run was ended early.": "A feladatot idő előtt leállítottad.",
        "Too few usable answers after an interruption.": "Megszakítás után túl kevés használható válasz maradt.",
        "Too few usable answers because some answers took longer than 10 seconds.": "Túl kevés a használható válasz, mert néhány válasz 10 másodpercnél tovább tartott.",
        "Too many answers were faster than 300 ms.": "Túl sok válasz érkezett 300 ms-on belül.",
        "Too few usable answers in at least one combined section.": "Legalább egy összevont szakaszban túl kevés a használható válasz.",
        "The answer times showed no measurable spread.": "A válaszidők között nem volt mérhető különbség.",
        "Your participation is counted.": "A részvételed így is számít.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Ezen az eszközön ez a feladat már korábban is elindult. A mostani válaszaid külön számítanak, és nem részei a kurzus eredményének.",
        "D score": "D-érték",
        "positive: faster for flowers + pleasant": "pozitív: gyorsabb a virágok + kellemes párosításnál",
        "Time A: flowers + pleasant": "„A” idő: virágok + kellemes",
        "Time B: insects + pleasant": "„B” idő: rovarok + kellemes",
        "mean, incl. error correction": "átlag, hibajavítással együtt",
        "First answer wrong, A": "Első válasz hibás: A",
        "First answer wrong, B": "Első válasz hibás: B",
        "of the valid trials": "az érvényes próbákból",
        "Usable answers": "Használható válaszok",
        "of 120 in sections 3, 4, 6 and 7": "120-ból, a 3., a 4., a 6. és a 7. szakaszban",
        "Your start: insects + pleasant together in sections 3 and 4.": "Nálad a rovarok + kellemes párosítás volt előbb, a 3. és a 4. szakaszban.",
        "Your start: flowers + pleasant together in sections 3 and 4.": "Nálad a virágok + kellemes párosítás volt előbb, a 3. és a 4. szakaszban.",
        "Times run from the appearance of a word to the correct answer, including the correction after a cross. Answers over 10 s and technically invalid trials are not used.": "Az idő a szó megjelenésétől a helyes válaszig tart, a piros X utáni javítással együtt. A 10 másodpercnél hosszabb válaszok és a technikai okból kizárt próbák nem számítanak."
    })
} satisfies TaskRuntimeCopyEntry
