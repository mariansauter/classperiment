import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Letter Match": "Confronto di lettere di Posner",
        "Two letters appear side by side.": "Compaiono due lettere, una accanto all’altra.",
        "Do they have the same name? Upper and lower case do not matter: A and a have the same name.": "Hanno lo stesso nome? Maiuscole e minuscole non contano: A e a hanno lo stesso nome.",
        "Examples": "Esempi",
        "Answer as quickly as you can while making as few errors as possible.": "Rispondi il più velocemente possibile, cercando di non sbagliare."
    }),
    // the Preview renders through this section too
    runner: section({
        "Same": "Uguale",
        "Different": "Diverso",
        "Same name": "Stesso nome",
        "Same name → Same, whether upper or lower case.": "Stesso nome → «Uguale», che siano maiuscole o minuscole."
    }),
    summary: section({
        "Name Cost": "Costo del nome",
        // identical on purpose: letter examples, not words
        "Aa minus AA": "Aa meno AA",
        "Physical Identity (AA)": "Identità fisica (AA)",
        "Name Identity (Aa)": "Identità nominale (Aa)",
        "Different Names (AB)": "Nomi diversi (AB)",
        "Accuracy:": "Accuratezza:",
        "Most Aa pairs were answered Different. The task asks about names: A and a have the same name.": "Alla maggior parte delle coppie Aa hai risposto «Diverso». Il compito riguarda il nome: A e a hanno lo stesso nome."
    })
} satisfies TaskRuntimeCopyEntry
