import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Letter Match": "Posner-féle betűegyeztetés",
        "Two letters appear side by side.": "Két betű jelenik meg egymás mellett.",
        "Do they have the same name? Upper and lower case do not matter: A and a have the same name.": "Ugyanaz a két betű neve? Az nem számít, hogy kisbetű vagy nagybetű: az „A” és az „a” neve ugyanaz.",
        "Examples": "Példák",
        "Answer as quickly as you can while making as few errors as possible.": "Válaszolj olyan gyorsan, ahogy csak tudsz, de minél kevesebb hibával."
    }),
    // the Preview renders through this section too
    runner: section({
        "Same": "Azonos",
        "Different": "Eltérő",
        "Same name": "Azonos név",
        "Same name → Same, whether upper or lower case.": "Azonos név → Azonos, akár kisbetű, akár nagybetű."
    }),
    summary: section({
        "Name Cost": "Névazonosság költsége",
        // identical on purpose: letter examples, not words
        "Aa minus AA": "Aa mínusz AA",
        "Physical Identity (AA)": "Fizikai azonosság (AA)",
        "Name Identity (Aa)": "Névazonosság (Aa)",
        "Different Names (AB)": "Eltérő név (AB)",
        "Accuracy:": "Pontosság:",
        "Most Aa pairs were answered Different. The task asks about names: A and a have the same name.": "Az Aa párok többségére „Eltérő” volt a válasz. A feladat a betűk nevére kérdez: az „A” és az „a” neve ugyanaz."
    })
} satisfies TaskRuntimeCopyEntry
