import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Flanker Task": "Tarefa de flanker de Eriksen",
        "You will see a row of 5 arrows on the screen.": "Na tela aparece uma fileira de 5 setas.",
        "Your task is to identify the direction of the ": "Indique para que lado aponta a ",
        " as quickly and accurately as possible, ignoring the flanking arrows on the outside.": ", o mais rápido possível, tentando não errar. Ignore as setas dos lados.",
        "CENTER arrow": "seta do MEIO",
        "← Left": "← Esquerda",
        "Right →": "Direita →"
    }),
    runner: section({
        "← Left": "← Esquerda",
        "Right →": "Direita →"
    })
} satisfies TaskRuntimeCopyEntry
