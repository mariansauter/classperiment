import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Simon Task": "Tarefa de Simon",
        "You will see a colored circle appear on either the left or right side of the screen.": "Um círculo colorido aparece do lado esquerdo ou do lado direito da tela.",
        "Your task is to respond to the ": "Responda à ",
        "COLOR": "COR",
        " of the circle as quickly and accurately as possible, while ignoring where it appears.": " do círculo, o mais rápido possível, tentando não errar. Ignore o lado em que ele aparece.",
        " Blue": " Azul",
        " Green": " Verde"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue → left, green → right, wherever the circle appears.": "Azul → esquerda, verde → direita, não importa onde o círculo apareça."
    })
} satisfies TaskRuntimeCopyEntry
