import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Cueing Task": "Tarefa de pistas de Posner",
        "Keep your eyes on the center cross ": "Mantenha o olhar na cruz do centro ",
        "Two boxes will appear on the screen. Before the target appears, you will see a brief flash (a cue).": "Dois quadros aparecem na tela. Antes do alvo aparecer, você vê um breve sinal luminoso (uma pista).",
        "Sometimes the left or right box will flash.": "Às vezes pisca o quadro da esquerda ou o da direita.",
        "Sometimes both boxes will flash at the same time.": "Às vezes os dois quadros piscam ao mesmo tempo.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Press the key for its direction; the box it appears in does not matter.": "Logo depois, um triângulo (o alvo) aparece em um dos quadros, apontando para cima ou para baixo. Pressione a tecla que corresponde à direção do triângulo; não importa em que quadro ele aparece.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Tap the button for its direction; the box it appears in does not matter.": "Logo depois, um triângulo (o alvo) aparece em um dos quadros, apontando para cima ou para baixo. Toque no botão que corresponde à direção do triângulo; não importa em que quadro ele aparece.",
        "▲ Up": "▲ Para cima",
        "▼ Down": "▼ Para baixo",
        // 1.2 (v0.29.0): the central arrow's instructions; the rule names 3 out of 4 at 75 %,
        // "half" at 50 %, else the percentage
        "Keep your eyes on the center of the screen the whole time, also while the arrow is shown.": "Mantenha o olhar no centro da tela o tempo todo, inclusive enquanto a seta estiver visível.",
        "Two boxes will appear on the screen. Before the target appears, the cross in the center turns into an arrow that points to the left or the right box.": "Dois quadros aparecem na tela. Antes do alvo aparecer, a cruz do centro vira uma seta que aponta para o quadro da esquerda ou para o da direita.",
        "In 3 out of 4 trials, the arrow points to the box in which the triangle appears.": "Em 3 de cada 4 tentativas, a seta aponta para o quadro em que o triângulo aparece.",
        "The arrow points to the box with the triangle in only half of the trials, so it does not help you predict the box.": "A seta aponta para o quadro com o triângulo em apenas metade das tentativas; por isso, ela não ajuda a prever o quadro.",
        // fragments around the percentage ("In about " 85 " % of the trials, ..."), read as one sentence
        "In about ": "Em cerca de ",
        " % of the trials, the arrow points to the box in which the triangle appears.": "% das tentativas, a seta aponta para o quadro em que o triângulo aparece."
    }),
    summary: section({
        "Invalid - Valid": "Inválida - válida",
        "Valid RT": "TR pista válida",
        "Invalid RT": "TR pista inválida",
        "Neutral RT": "TR pista neutra"
    })
} satisfies TaskRuntimeCopyEntry
