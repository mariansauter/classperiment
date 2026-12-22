import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Donders Response Types": "Tipos de reação de Donders",
        "You will complete three short blocks:": "Você vai fazer três blocos curtos:",
        "Simple RT:": "TR simples:",
        " press J (or Space) as soon as the blue circle appears. Other keys do nothing.": " pressione J (ou a barra de espaço) assim que o círculo azul aparecer. As outras teclas não fazem nada.",
        " tap the right (Go) button as soon as the blue circle appears. The left button does nothing.": " toque no botão da direita (Go) assim que o círculo azul aparecer. O botão da esquerda não faz nada.",
        "Go / No-Go:": "Go / No-Go:",
        " press J for the blue circle. Do not press anything for the orange circle.": " pressione J quando aparecer o círculo azul. Se o círculo for laranja, não pressione nada.",
        " tap the right (Go) button for the blue circle. Do not tap anything for the orange circle.": " toque no botão da direita (Go) quando aparecer o círculo azul. Se o círculo for laranja, não toque em nada.",
        "Choice RT:": "TR de escolha:",
        " press F for a left arrow (<) and J for a right arrow (>).": " pressione F se a seta apontar para a esquerda (<) e J se apontar para a direita (>).",
        " tap the left button for a left arrow (<) and the right button for a right arrow (>).": " toque no botão da esquerda se a seta apontar para a esquerda (<) e no da direita se apontar para a direita (>).",
        "Each block starts with a short practice round that is not scored.": "Cada bloco começa com um treino curto, que não conta para o resultado."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue circle → Go. Orange circle → do nothing.": "Círculo azul → Go. Círculo laranja → não responda.",
        "< → left, > → right.": "< → esquerda, > → direita."
    }),
    summary: section(
        {
            "Choice: ": "Escolha: ",
            "No-Go: ": "No-Go: "
        },
        {
            // the shared "Cost: " entry is a runner entry; the result tiles need their own
            "Cost: ": "Custo: "
        }
    )
} satisfies TaskRuntimeCopyEntry
