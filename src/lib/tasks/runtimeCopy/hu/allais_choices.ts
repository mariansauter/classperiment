import { section, type TaskRuntimeCopyEntry } from "../types"

// Allais choices (v0.17.2): every text of the runner, the result view and
// the projector panel comes from the locale's material
// (allaisChoicesMaterials.ts); only the instructions and the preview
// are English JSX
export default {
    instructions: section({
        "Two choices": "Két döntés",
        // the specification's introduction, verbatim (lower-case du)
        "You compare two imagined prize offers, twice. Imagine that exactly one of the offers would be played out once for you. There is no participation fee and there are no losses; in fact, no money is paid out in this task. Each time, choose the offer you would rather have. You can also say that both are equally attractive. The explanation and the class results appear once they are released to the whole class.": "Kétszer hasonlítasz össze két elképzelt nyereményajánlatot. Képzeld el, hogy az ajánlatok közül pontosan egyet egyszer valóban kisorsolnának neked. Részvételi díj nincs, veszíteni sem lehet; valódi pénzt ebben a feladatban nem fizetünk ki. Mindig azt az ajánlatot válaszd, amelyiket szívesebben fogadnád. Azt is jelezheted, hogy a kettő egyformán vonzó. A magyarázat és a kurzus eredménye akkor jelenik meg, amikor az oktató megmutatja az egész kurzusnak.",
        "How to respond": "Így válaszolj",
        "First one short question on chances, then two decisions. Choose an offer or one of the two other answers, then save.": "Először egy rövid kérdés az esélyekről, aztán két döntés. Válassz egy ajánlatot vagy a másik két válasz egyikét, majd mentsd el.",
        "Total decisions: 2": "Összes döntés: 2"
    }),
    // the preview on the instructions page
    runner: section({
        "Offer": "Ajánlat",
        "One question, then two decisions": "Egy kérdés, aztán két döntés",
        // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
        "Before the decisions: one question": "A döntések előtt: egy kérdés",
        "Confirm answer": "Válasz megerősítése",
        "Skip the question": "Kérdés kihagyása",
        "Thank you. This run ends here; no decisions will be evaluated.": "Köszönjük. A feladat itt véget ér, döntéseket nem értékelünk ki.",
        "Decision 1 of 2": "Döntés: 1 / 2",
        "Decision 2 of 2": "Döntés: 2 / 2",
        "Offer A": "„A” ajánlat",
        "Offer B": "„B” ajánlat",
        "Offer C": "„C” ajánlat",
        "Offer D": "„D” ajánlat",
        "Skip this decision": "Döntés kihagyása",
        "Save decision": "Döntés mentése",
        "Your decisions are saved.": "A döntéseidet elmentettük.",
        // the note under the offers (v0.23)
        "All figures refer to a single draw.": "Minden adat egyetlen húzásra vonatkozik."
    }),
    // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
    summary: section({
        "Offer A": "„A” ajánlat",
        "Offer B": "„B” ajánlat",
        "Offer C": "„C” ajánlat",
        "Offer D": "„D” ajánlat",
        "Allais paradox: two lottery choices": "Allais-paradoxon: két választás szerencsejátékok között",
        "This run ended after the question before the decisions; no decisions were recorded. The resolution of the two decisions follows.": "A feladat a döntések előtti kérdés után véget ért, döntéseket nem rögzítettünk. A két döntés magyarázata következik.",
        "Your two choices": "A két választásod",
        "Decision between A and B": "Döntés A és B között",
        "Decision between C and D": "Döntés C és D között",
        "Both equally attractive": "Mindkettő egyformán vonzó",
        "You skipped this decision": "Ezt a döntést kihagytad",
        "Your combination": "A választásaid együtt",
        "A and C": "A és C",
        "A and D": "A és D",
        "A and both equally attractive (C or D)": "A; C és D egyformán vonzó",
        "A and skipped (C or D)": "A; C vagy D: kihagyva",
        "B and C": "B és C",
        "B and D": "B és D",
        "B and both equally attractive (C or D)": "B; C és D egyformán vonzó",
        "B and skipped (C or D)": "B; C vagy D: kihagyva",
        "both equally attractive (A or B) and C": "A és B egyformán vonzó; C",
        "both equally attractive (A or B) and D": "A és B egyformán vonzó; D",
        "both equally attractive (A or B) and both equally attractive (C or D)": "A és B egyformán vonzó; C és D egyformán vonzó",
        "both equally attractive (A or B) and skipped (C or D)": "A és B egyformán vonzó; C vagy D: kihagyva",
        "skipped (A or B) and C": "A vagy B: kihagyva; C",
        "skipped (A or B) and D": "A vagy B: kihagyva; D",
        "skipped (A or B) and both equally attractive (C or D)": "A vagy B: kihagyva; C és D egyformán vonzó",
        "skipped (A or B) and skipped (C or D)": "A vagy B: kihagyva; C vagy D: kihagyva",
        "There is no right or wrong answer here, and two answers say nothing general about how reasonable someone is.": "Itt nincs helyes vagy hibás válasz, és két válasz semmi általánosat nem mond arról, mennyire ésszerűen gondolkodik valaki.",
        "Resolution: the same 100 cases": "Magyarázat: ugyanaz a 100 eset",
        "Think of the 100 equally likely cases of each offer as numbered 1 to 100. Each column shows what an offer pays in these cases.": "Képzeld el, hogy minden ajánlat 100 egyformán valószínű esete 1-től 100-ig van számozva. Az oszlopok azt mutatják, mennyit fizet egy ajánlat ezekben az esetekben.",
        "Choice between A and B": "Választás A és B között",
        "Choice between C and D": "Választás C és D között",
        "Cases 1–89 give €1,000,000 with A and with B, and €0 with C and with D.": "Az 1–89. esetben az „A” és a „B” ajánlat is 1 000 000 € összeget fizet, a „C” és a „D” ajánlat pedig 0 € összeget.",
        "Cases 90–99 give €1,000,000 with A and with C, and €5,000,000 with B and with D.": "A 90–99. esetben az „A” és a „C” ajánlat 1 000 000 € összeget fizet, a „B” és a „D” ajánlat 5 000 000 € összeget.",
        "Case 100 gives €1,000,000 with A and with C, and €0 with B and with D.": "A 100. esetben az „A” és a „C” ajánlat 1 000 000 € összeget fizet, a „B” és a „D” ajánlat 0 € összeget.",
        "This makes the common change visible: the choice between C and D arises from the choice between A and B by changing the same cases 1–89 from €1,000,000 to €0 in both offers. In cases 90–100, A and C are the same, and so are B and D.": "Így láthatóvá válik a közös változtatás: a C és D közötti választás úgy jön létre az A és B közötti választásból, hogy mindkét ajánlatban ugyanaz az 1–89. eset 1 000 000 € helyett 0 € összeget fizet. A 90–100. esetben az „A” és a „C” ajánlat azonos, és a „B” és a „D” ajánlat is.",
        "With strict preferences, the classic pattern A and D, like the reverse switch B and C, reverses the ranking under the same common change; that is what the independence axiom of expected utility theory rules out.": "Határozott preferenciák mellett a klasszikus A és D mintázat, ahogy a fordított B és C váltás is, ugyanattól a közös változtatástól megfordítja a rangsort. A várható hasznosság elméletében éppen ezt zárja ki a függetlenségi axióma.",
        "Show the expected money values": "Várható pénzértékek megjelenítése",
        "Hide the expected money values": "Várható pénzértékek elrejtése",
        "Expected money values": "Várható pénzértékek",
        "The expected money value weights every amount by its chance and adds the results.": "A várható pénzértékhez minden összeget megszorzunk az esélyével, és az eredményeket összeadjuk.",
        "For example B: 0.89 × €1,000,000 + 0.10 × €5,000,000 + 0.01 × €0 = €1,390,000.": "Például B: 0,89 × 1 000 000 € + 0,10 × 5 000 000 € + 0,01 × 0 € = 1 390 000 €.",
        "A higher expected money value does not make an offer the right choice that everyone must make. Expected utility theory weights the utility of the amounts, and with a curved utility function, preferring the sure €1,000,000 can be consistent with it.": "Attól, hogy egy ajánlat várható pénzértéke nagyobb, még nem lesz mindenki számára ez a helyes választás. A várható hasznosság elmélete az összegek hasznosságát súlyozza, és görbült hasznossági függvény mellett az is összhangban lehet vele, ha valaki a biztos 1 000 000 € összeget választja.",
        "Cases 1–89": "1–89. eset",
        "Cases 90–99": "90–99. eset",
        "Case 100": "100. eset"
    })
} satisfies TaskRuntimeCopyEntry
