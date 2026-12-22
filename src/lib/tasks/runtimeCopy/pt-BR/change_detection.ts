import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Change Detection Task": "Tarefa de detecção de mudança",
        "You will briefly see an array of colored squares.": "Por um instante, você vê um conjunto de quadrados coloridos.",
        "Then, the screen will go blank for a short moment.": "Depois, a tela fica vazia por um momento.",
        "Another array of squares will appear. Your task is to decide if this second array is exactly the ": "Então aparece outro conjunto de quadrados. Decida se esse segundo conjunto é exatamente ",
        " as the first, or if one square has a ": " ao primeiro ou se um dos quadrados tem uma cor ",
        " color.": ".",
        "← Same": "← Igual",
        "Different →": "Diferente →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if every square kept its color, Different if one changed.": "Igual se todos os quadrados mantiveram a cor; Diferente se um deles mudou."
    }),
    summary: section({
        "Visual WM Capacity": "Capacidade de memória visual",
        "Cowan's K Capacity": "Capacidade K de Cowan",
        "Set Size 2": "2 quadrados",
        "Set Size 4": "4 quadrados",
        "Set Size 6": "6 quadrados",
        "items": "itens",
        // established abbreviation, kept as-is in German
        "ACC": "acertos"
    })
} satisfies TaskRuntimeCopyEntry
