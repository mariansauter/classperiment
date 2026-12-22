import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Spatial Working Memory": "Memória de trabalho espacial",
        "You will see a grid of squares on the screen.": "Você vê uma grade de quadrados na tela.",
        "On each trial, a sequence of squares will flash one by one.": "Em cada tentativa, alguns quadrados piscam, um depois do outro.",
        "Your task is to memorize the sequence and then ": "Memorize a sequência e depois ",
        "tap the squares in the exact same order": "toque nos quadrados exatamente na mesma ordem",
        "Wait until the GO signal before you start clicking.": "Espere o sinal JÁ antes de começar a clicar.",
        "Wait until the GO signal before you start tapping.": "Espere o sinal JÁ antes de começar a tocar.",
        "The sequences will range from 3 to 7 items long.": "As sequências têm de 3 a 7 quadrados.",
        "Response Input": "Como responder",
        "Use your ": "Use o ",
        "mouse or touchscreen": "mouse ou a tela de toque",
        " to tap the squares.": " para selecionar os quadrados.",
        "Tap the squares directly on the screen.": "Toque nos quadrados direto na tela.",
        "You can also use the arrow keys and Enter to select squares.": "Você também pode usar as setas do teclado e Enter para selecionar os quadrados."
    }),
    runner: section({
        // matches the instructions, which keep the "GO" signal untranslated
        "GO!": "JÁ!",
        // the reminder after a wrong practice answer (v0.25.0)
        "Pick the squares in the same order as they flashed.": "Selecione os quadrados na mesma ordem em que piscaram."
    }, {
        // substring entries: the grid cells' dynamic aria-labels
        // ("Row 2, column 3") are rewritten piecewise
        "Row ": "Linha ",
        ", column ": ", coluna "
    }),
    summary: section({
        "Memory Span Threshold": "Span de memória (limiar)",
        "Average highest sequence length recalled successfully": "Média da sequência mais longa lembrada corretamente",
        "Items Capacity": "Capacidade (itens)"
    })
} satisfies TaskRuntimeCopyEntry
