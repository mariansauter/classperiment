import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the introduction, the question, the cards and the teaching sentence
    // come from the material in the device's language
    // (repeatedPairChoicesMaterials.ts); these are the runner's own words
    instructions: section({
        "Repeated pair choices": "Ismételt páros választások",
        "First comes one question about chances. Then choose one of the two offers, “Both equally attractive” or “Skip this decision”, and confirm with “Save decision”. There is no time limit, no feedback and no going back to an earlier decision. You can take a short break between the four sections.": "Először egy kérdés következik az esélyekről. Ezután válaszd az egyik ajánlatot, a „Mindkettő egyformán vonzó” vagy a „Döntés kihagyása” lehetőséget, és erősítsd meg a „Döntés mentése” gombbal. Nincs időkorlát, nincs visszajelzés, és korábbi döntéshez nem lehet visszatérni. A négy szakasz között tarthatsz egy rövid szünetet.",
        "One question, then 40 decisions in four sections of ten": "Egy kérdés, aztán 40 döntés négy szakaszban, szakaszonként tíz",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "You compare two imagined offers several times. Each offer can pay out an amount of money once, or €0 otherwise. No money is paid out. Decide afresh for each comparison which offer you would rather have, or choose “both equally attractive”. Offers can appear again. The results appear once they are released to the whole class.": "Többször hasonlítasz össze két elképzelt ajánlatot. Mindegyik ajánlat egyszer fizethet egy pénzösszeget, különben 0 € a nyeremény. Valódi pénzt nem fizetünk ki. Minden összehasonlításnál újra döntsd el, melyik ajánlatot fogadnád szívesebben, vagy válaszd azt, hogy „Mindkettő egyformán vonzó”. Az ajánlatok ismétlődhetnek. Az eredmények akkor jelennek meg, amikor az oktató megmutatja őket az egész kurzusnak."
    }),
    runner: section({
        // the example on the instructions page
        "Two offers per comparison": "Összehasonlításonként két ajánlat",
        // the comprehension question (its text is the material's)
        "Before the decisions: one question": "A döntések előtt: egy kérdés",
        "Save answer": "Válasz mentése",
        "Skip this question": "Kérdés kihagyása",
        // the specification's answers and button
        "Both equally attractive": "Mindkettő egyformán vonzó",
        "Skip this decision": "Döntés kihagyása",
        "Save decision": "Döntés mentése",
        // "Decision 7 of 40 · Section 1 of 4"
        "Decision ": "Döntés: ",
        " of 40": " / 40",
        "Section ": "Szakasz: ",
        " of 4": " / 4",
        // the voluntary pause between two sections
        " of 4 is complete. You can take a short break here. Continue when you are ready.": " / 4. Ezzel a szakasszal elkészültél. Itt tarthatsz egy rövid szünetet. Folytasd, ha készen állsz.",
        "Continue": "Tovább",
        "Your decisions are saved.": "A döntéseidet elmentettük.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Thank you. This run ends here; no decisions will be evaluated.": "Köszönjük. A feladat itt véget ér, döntéseket nem értékelünk ki."
    }),
    summary: section({
        "Intransitivity: repeated pair choices (after Tversky, 1969)": "Intranzitivitás: ismételt páros választások (Tversky, 1969 nyomán)",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Ezen az eszközön ez a feladat már korábban is elindult. A mostani válaszaid külön számítanak, és nem részei a kurzus eredményének.",
        "The question about chances was not solved in this run, so it ended without decisions.": "Az esélyekről szóló kérdésre most nem született helyes válasz, ezért a feladat döntések nélkül ért véget.",
        "Decisions": "Döntések",
        "of 40 · equally attractive: ": "/ 40 · egyformán vonzó: ",
        " · skipped: ": " · kihagyva: ",
        " · equally attractive: ": " · egyformán vonzó: ",
        "Pair directions": "A párok iránya",
        "of 10 pairs with at least 3 of 4 answers for the same offer": "10 párból; a 4 válaszból legalább 3 ugyanarra az ajánlatra esett",
        "Checked triads": "Vizsgált hármasok",
        "of 10, all three directions determined": "10 hármasból; mindhárom irány megvan",
        "Observed cycles": "Megfigyelt körök",
        "in ": "összesen ",
        " checked triads": " vizsgált hármasban",
        " checked triad": " vizsgált hármasban",
        // no checked triad: no statement about cycles
        "no triad checked": "nincs vizsgált hármas",
        "No triad could be checked in this run: no triad has three determined pair directions. So this run allows no conclusion about cycles.": "Most egyetlen hármast sem lehetett megvizsgálni, mert egyikben sincs meg mindhárom pár iránya. Ezekből a válaszokból ezért nem derül ki semmi a körökről.",
        "Directed cycles in your answers:": "Irányított körök a válaszaidban:",
        // "L1 over L2": the terms' "A vor B"
        " over ": " > ",
        "No directed cycle in the checked triads of this run.": "A most vizsgált hármasokban nincs irányított kör.",
        "Your answers per pair": "A válaszaid páronként",
        "Pair": "Pár",
        "Your four answers": "A négy válaszod",
        "Direction": "Irány",
        "undetermined": "meghatározatlan",
        // the terms of the view (after the reveal; not in the glossary, which is open while the result is held)
        "Pair direction": "A pár iránya",
        "A pair has a direction when at least three of your four answers to it chose the same offer. Otherwise it stays undetermined; four answers prove no stable preference.": "Egy párnak akkor van iránya, ha a négy válaszodból legalább három ugyanarra az ajánlatra esett. Különben az irány meghatározatlan. Négy válasz nem bizonyít stabil preferenciát.",
        "Triad": "Hármas",
        "Three of the five offers with their three pairs. A triad is checked only when all three pairs have a direction.": "Három ajánlat az ötből, a belőlük képezhető három párral. Egy hármast csak akkor vizsgálunk, ha mindhárom párnak van iránya.",
        "Directed cycle": "Irányított kör",
        "The three directions of a triad form a closed loop: A over B, B over C and C over A. Random fluctuations and indifference can produce such a pattern too.": "Egy hármas három iránya zárt kört alkot: A > B, B > C és C > A. A „>” jel előtt a gyakrabban választott ajánlat áll. Ilyen mintázatot a véletlen ingadozás és a közömbösség is létrehozhat.",
        "These patterns describe this one run; they are neither a score nor a diagnosis.": "Ezek a mintázatok csak a mostani válaszaidat írják le. Nem pontszámok, és nem jelentenek diagnózist.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Repeated decisions can produce directed cycles. Random fluctuations, indifference and changing trade-offs can also produce such patterns. This short task shows descriptive choice patterns; it does not prove a stable intransitivity in any person.": "Ismételt döntésekben irányított körök alakulhatnak ki. Ilyen mintázatot a véletlen ingadozás, a közömbösség és a változó mérlegelés is létrehozhat. Ez a rövid feladat a választások mintázatát írja le; senkinél nem bizonyít stabil intranzitivitást."
    })
} satisfies TaskRuntimeCopyEntry
