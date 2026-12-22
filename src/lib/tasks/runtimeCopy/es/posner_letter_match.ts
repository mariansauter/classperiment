import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Letter Match": "Emparejamiento de letras de Posner",
        "Two letters appear side by side.": "Aparecen dos letras, una al lado de la otra.",
        "Do they have the same name? Upper and lower case do not matter: A and a have the same name.": "¿Tienen el mismo nombre? Da igual que sean mayúsculas o minúsculas: A y a tienen el mismo nombre.",
        "Examples": "Ejemplos",
        "Answer as quickly as you can while making as few errors as possible.": "Responde lo más rápido posible y procura cometer pocos errores."
    }),
    // the Preview renders through this section too
    runner: section({
        "Same": "Igual",
        "Different": "Diferente",
        "Same name": "Mismo nombre",
        "Same name → Same, whether upper or lower case.": "Mismo nombre → Igual, sea mayúscula o minúscula."
    }),
    summary: section({
        "Name Cost": "Costo del nombre",
        // identical on purpose: letter examples, not words
        "Aa minus AA": "Aa menos AA",
        "Physical Identity (AA)": "Identidad física (AA)",
        "Name Identity (Aa)": "Identidad de nombre (Aa)",
        "Different Names (AB)": "Nombres diferentes (AB)",
        "Accuracy:": "Precisión:",
        "Most Aa pairs were answered Different. The task asks about names: A and a have the same name.": "La mayoría de los pares Aa se respondieron con “Diferente”. La tarea pregunta por el nombre: A y a tienen el mismo nombre."
    })
} satisfies TaskRuntimeCopyEntry
