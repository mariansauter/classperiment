import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Letter Match": "Porównywanie liter Posnera",
        "Two letters appear side by side.": "Obok siebie pojawiają się dwie litery.",
        "Do they have the same name? Upper and lower case do not matter: A and a have the same name.": "Czy mają tę samą nazwę? Wielkość liter nie ma znaczenia: A i a mają tę samą nazwę.",
        "Examples": "Przykłady",
        "Answer as quickly as you can while making as few errors as possible.": "Odpowiadaj jak najszybciej i staraj się robić jak najmniej błędów."
    }),
    // the Preview renders through this section too
    runner: section({
        "Same": "Takie same",
        "Different": "Różne",
        "Same name": "Ta sama nazwa",
        "Same name → Same, whether upper or lower case.": "Ta sama nazwa → Takie same, niezależnie od wielkości liter."
    }),
    summary: section({
        "Name Cost": "Koszt nazwy",
        // identical on purpose: letter examples, not words
        "Aa minus AA": "Aa − AA",
        "Physical Identity (AA)": "Identyczność fizyczna (AA)",
        "Name Identity (Aa)": "Identyczność nazwy (Aa)",
        "Different Names (AB)": "Różne nazwy (AB)",
        "Accuracy:": "Poprawność:",
        "Most Aa pairs were answered Different. The task asks about names: A and a have the same name.": "Na większość par Aa padła odpowiedź „Różne”. W zadaniu chodzi o nazwy: A i a mają tę samą nazwę."
    })
} satisfies TaskRuntimeCopyEntry
