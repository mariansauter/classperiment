import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Letter Match": "Comparação de letras de Posner",
        "Two letters appear side by side.": "Duas letras aparecem lado a lado.",
        "Do they have the same name? Upper and lower case do not matter: A and a have the same name.": "As duas têm o mesmo nome? Maiúscula ou minúscula não importa: A e a têm o mesmo nome.",
        "Examples": "Exemplos",
        "Answer as quickly as you can while making as few errors as possible.": "Responda o mais rápido possível, tentando não errar."
    }),
    // the Preview renders through this section too
    runner: section({
        "Same": "Igual",
        "Different": "Diferente",
        "Same name": "Mesmo nome",
        "Same name → Same, whether upper or lower case.": "Mesmo nome → Igual, seja maiúscula ou minúscula."
    }),
    summary: section({
        "Name Cost": "Custo do nome",
        // identical on purpose: letter examples, not words
        "Aa minus AA": "Aa menos AA",
        "Physical Identity (AA)": "Identidade física (AA)",
        "Name Identity (Aa)": "Identidade de nome (Aa)",
        "Different Names (AB)": "Nomes diferentes (AB)",
        "Accuracy:": "Acertos:",
        "Most Aa pairs were answered Different. The task asks about names: A and a have the same name.": "A maioria dos pares Aa foi respondida com “Diferente”. A tarefa pergunta pelo nome: A e a têm o mesmo nome."
    })
} satisfies TaskRuntimeCopyEntry
