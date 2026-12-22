import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, subtitle, instruction,
// start note, buttons, pause, "Keine Antwort erfasst.", "Richtig",
// "Richtig wäre:") in its du-form; the room sentence comes from the
// page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Spot the Stripes": "Encontrar as listras",
        "Decide which way the stripes were tilted.": "Decida para que lado as listras estavam inclinadas.",
        "Look at the dot in the middle. Then a striped pattern appears very briefly. Choose tilted left or tilted right. If you are unsure, choose a direction anyway. Answer as soon as the two answer buttons appear.": "Olhe para o ponto no meio. Em seguida, um padrão de listras aparece por um instante. Escolha se as listras estão inclinadas para a esquerda ou para a direita. Se não tiver certeza, escolha uma direção mesmo assim. Responda assim que os dois botões de resposta aparecerem.",
        "Use F for tilted left and J for tilted right, or tap or click the two buttons under the grey field.": "Pressione F se as listras estiverem inclinadas para a esquerda e J se estiverem inclinadas para a direita, ou toque ou clique em um dos dois botões abaixo da área cinza.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Primeiro vêm 8 tentativas de treino, em que você vê se acertou. Em uma sessão em sala, a explicação e os resultados aparecem quando forem mostrados para toda a turma.",
        "8 practice trials, then 60 trials in 2 blocks": "8 tentativas de treino e depois 60 tentativas em 2 blocos"
    }),
    runner: section({
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Apoie o aparelho num lugar firme. Não mude o brilho nem as configurações da tela durante a tarefa.",
        "Start 8 practice trials": "Começar 8 tentativas de treino",
        "Skip task": "Pular a tarefa",
        "Get ready …": "Prepare-se…",
        "Practice trial ": "Tentativa de treino ",
        " of 8": " de 8",
        "Trial ": "Tentativa ",
        " of 60": " de 60",
        // the answer buttons, the feedback and the example on the instructions page
        "Tilted left": "Para a esquerda",
        "Tilted right": "Para a direita",
        "Correct": "Certo",
        "Correct answer:": "Resposta certa:",
        "No answer recorded.": "Nenhuma resposta registrada.",
        "The practice is over. Next come 60 trials without feedback, with a short break after 30.": "Fim do treino. Agora vêm 60 tentativas, sem mostrar se você acertou, com uma pausa curta depois de 30.",
        "Start 60 trials": "Começar as 60 tentativas",
        "Short break. Continue when you are ready.": "Pausa curta. Continue quando quiser.",
        "Continue": "Continuar",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação da tela mudou durante uma tentativa. Esta tentativa não conta. Mantenha o aparelho parado e continue quando quiser.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano. Esta tentativa não conta. Continue quando quiser.",
        // the pauses that void no trial (a fixation starts again, a recorded answer stays)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação da tela mudou. Mantenha o aparelho parado e continue quando quiser.",
        "The task paused because the page was in the background. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano. Continue quando quiser.",
        // the pause screen while the zoom or the pinch zoom differs from the block's start
        "To continue, set the zoom back to how it was when this block began.": "Para continuar, volte o zoom para como estava no início deste bloco.",
        "Done. Thank you.": "Concluído. Agradecemos a sua participação."
    }),
    summary: section({
        "Gabor patches: contrast and detectability": "Padrões de Gabor: contraste e detectabilidade",
        "You skipped the task.": "Você pulou a tarefa.",
        "Your participation is counted.": "Sua participação foi contabilizada.",
        "Your share of correct answers at each of the six contrast levels. With ten answers per level the values vary a lot; this is not an eyesight test.": "Sua proporção de respostas certas em cada um dos seis níveis de contraste. Com dez respostas por nível, os valores variam muito; isto não é um teste de visão.",
        "For the class curve, at least 8 valid answers are needed at every contrast level.": "Para a curva da turma, são necessárias pelo menos 8 respostas válidas em cada nível de contraste.",
        "The task was ended early.": "A tarefa foi encerrada antes do fim.",
        "Correct answers, mean of the six levels": "Respostas certas, média dos seis níveis",
        "chance level: 50 %": "nível do acaso: 50%",
        "Valid answers": "Respostas válidas",
        "of 60": "de 60",
        "No answer in time": "Sem resposta a tempo",
        "Technical failures": "Falhas técnicas",
        "Your answers per nominal image contrast": "Suas respostas por contraste nominal da imagem",
        "Contrast": "Contraste",
        "Correct": "Respostas certas",
        "The percentages describe the image file (nominal image contrast), not what reached your eyes: screen, brightness, viewing distance and the display time change what is visible.": "As porcentagens descrevem o arquivo de imagem (contraste nominal), não o que chegou aos seus olhos: tela, brilho, distância de visualização e tempo de exibição mudam o que fica visível."
    })
} satisfies TaskRuntimeCopyEntry
