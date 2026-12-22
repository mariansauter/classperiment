import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Symbol Digit Substitution": "Substituição símbolo-dígito",
        "Use the visible code table to decide which digit matches the current symbol.": "Use a tabela de códigos visível para decidir qual dígito corresponde ao símbolo atual.",
        "The code table stays the same for the entire task. The mapping never changes.": "A tabela de códigos é a mesma durante toda a tarefa. A correspondência nunca muda.",
        "Respond as quickly as you can, using the number keys or the on-screen 1-4 keypad.": "Responda o mais rápido possível, usando as teclas numéricas ou o teclado numérico 1-4 na tela.",
        "Respond as quickly as you can by tapping the on-screen 1-4 keypad beneath the symbol.": "Responda o mais rápido possível, tocando no teclado numérico 1-4 na tela, abaixo do símbolo."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Find the symbol in the code table and give the digit under it.": "Procure o símbolo na tabela de códigos e responda com o dígito que está embaixo dele."
    })
} satisfies TaskRuntimeCopyEntry
