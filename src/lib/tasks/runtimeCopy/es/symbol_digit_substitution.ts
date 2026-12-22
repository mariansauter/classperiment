import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Symbol Digit Substitution": "Sustitución de símbolos por dígitos",
        "Use the visible code table to decide which digit matches the current symbol.": "Usa la tabla de códigos para decidir qué dígito corresponde al símbolo que ves.",
        "The code table stays the same for the entire task. The mapping never changes.": "La tabla de códigos es la misma durante toda la tarea. La asignación no cambia nunca.",
        "Respond as quickly as you can, using the number keys or the on-screen 1-4 keypad.": "Responde lo más rápido que puedas con las teclas numéricas o con el teclado en pantalla (1-4).",
        "Respond as quickly as you can by tapping the on-screen 1-4 keypad beneath the symbol.": "Responde lo más rápido que puedas con el teclado en pantalla (1-4) que hay debajo del símbolo."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Find the symbol in the code table and give the digit under it.": "Busca el símbolo en la tabla de códigos y responde con el dígito que hay debajo."
    })
} satisfies TaskRuntimeCopyEntry
