import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Dot Reaction Task": "Reação ao ponto",
        "Keep your eyes on the cross in the center of the screen.": "Olhe o tempo todo para a cruz no centro da tela.",
        "After a short wait of varying length a dot flashes up on the left or on the right, or two dots flash up at once, one on each side.": "Depois de uma espera curta, de duração variável, um ponto pisca à esquerda ou à direita, ou dois pontos piscam ao mesmo tempo, um de cada lado.",
        "Tap a side button as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "Assim que vir um ponto, toque em um botão lateral o mais rápido possível, não importa onde ele esteja nem quantos sejam.",
        "Press the key as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "Assim que vir um ponto, pressione a tecla o mais rápido possível, não importa onde ele esteja nem quantos sejam.",
        "Use your dominant hand: always the same thumb on the same side button.": "Use a mão dominante: sempre o mesmo polegar no mesmo botão lateral.",
        "Use your dominant hand, always with the same finger.": "Use a mão dominante, sempre com o mesmo dedo.",
        "Sometimes no dot appears. Then do not respond.": "Às vezes nenhum ponto aparece. Nesse caso, não responda.",
        "Response Key": "Tecla de resposta",
        "[J] or space bar": "[J] ou barra de espaço",
        "Tap one side button": "Toque em um botão lateral"
    }),
    runner: section({
        "Please press only when one or two dots appear.": "Responda só quando aparecerem um ou dois pontos.",
        "Respond as soon as a dot appears": "Responda assim que aparecer um ponto"
    }),
    summary: section({
        "Redundancy Gain": "Ganho de redundância",
        "One dot minus two dots": "Um ponto menos dois pontos",
        "One Dot": "Um ponto",
        "Two Dots": "Dois pontos",
        "Both sides at once": "Os dois lados ao mesmo tempo",
        "Left:": "Esquerda:",
        "Right:": "Direita:",
        "mean": "média",
        "Too many responses without a dot or too many missed dots for a reliable result": "Respostas sem ponto ou pontos sem resposta demais para um resultado confiável"
    }, {
        "Missed: ": "Sem resposta: ",
        "False alarms: ": "Alarmes falsos: ",
        "Too early: ": "Cedo demais: "
    })
} satisfies TaskRuntimeCopyEntry
