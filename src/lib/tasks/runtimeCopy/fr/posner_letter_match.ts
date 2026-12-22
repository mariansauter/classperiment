import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Letter Match": "Appariement de lettres de Posner",
        "Two letters appear side by side.": "Deux lettres apparaissent côte à côte.",
        "Do they have the same name? Upper and lower case do not matter: A and a have the same name.": "Ont-elles le même nom ? Majuscule ou minuscule, peu importe : A et a ont le même nom.",
        "Examples": "Exemples",
        "Answer as quickly as you can while making as few errors as possible.": "Répondez le plus vite possible, en évitant les erreurs."
    }),
    // the Preview renders through this section too
    runner: section({
        "Same": "Identique",
        "Different": "Différent",
        "Same name": "Même nom",
        "Same name → Same, whether upper or lower case.": "Même nom → Identique, en majuscule comme en minuscule."
    }),
    summary: section({
        "Name Cost": "Coût du nom",
        // identical on purpose: letter examples, not words
        "Aa minus AA": "Aa moins AA",
        "Physical Identity (AA)": "Identité physique (AA)",
        "Name Identity (Aa)": "Identité nominale (Aa)",
        "Different Names (AB)": "Noms différents (AB)",
        "Accuracy:": "Précision :",
        "Most Aa pairs were answered Different. The task asks about names: A and a have the same name.": "Vous avez répondu « Différent » à la plupart des paires Aa. La question porte sur le nom : A et a ont le même nom."
    })
} satisfies TaskRuntimeCopyEntry
