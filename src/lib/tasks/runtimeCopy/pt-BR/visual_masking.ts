import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the labels
// oben / rechts / unten / links, the feedback "Passend" / "Dieses T war
// zu sehen", "Keine Antwort erfasst") in its du-form; the screens follow
// the Gabor patches and the Sperling partial report.
export default {
    instructions: section({
        "Recognising Brief Shapes": "Reconhecer formas rápidas",
        // the specification's instruction, verbatim
        "Look at the dot in the middle. A T will appear briefly. Remember which way its crossbar points. Lines may appear afterwards. Then choose the matching T. Decide even if you are unsure.": "Olhe para o ponto no meio. Um T vai aparecer rapidamente. Memorize para que lado aponta a barra do T. Depois podem aparecer linhas. Em seguida, escolha o T igual. Responda mesmo se tiver dúvida.",
        "Four answer fields show the T in its four directions: 1 up, 2 right, 3 down, 4 left. Press the digit or tap the field; you have up to 2 seconds, and the first choice counts.": "Quatro áreas de resposta mostram o T nas quatro direções: 1 para cima, 2 para a direita, 3 para baixo, 4 para a esquerda. Pressione a tecla com o número ou toque na área; você tem até 2 segundos, e vale a primeira escolha.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Primeiro vêm 8 tentativas de treino, em que você vê se acertou. Em uma sessão em sala, a explicação e os resultados aparecem quando forem mostrados para toda a turma.",
        "8 practice trials, then 64 trials in 2 blocks": "8 tentativas de treino e depois 64 tentativas em 2 blocos"
    }),
    runner: section({
        // the example on the instructions page
        "A T (crossbar up)": "Um T (barra para cima)",
        "Lines that may follow": "Linhas que podem vir depois",
        // the answer fields (the specification's labels)
        "up": "cima",
        "right": "direita",
        "down": "baixo",
        "left": "esquerda",
        "Answer fields": "Áreas de resposta",
        // the start screen and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Apoie o aparelho num lugar firme. Não mude o brilho nem as configurações da tela durante a tarefa.",
        "Start 8 practice trials": "Começar 8 tentativas de treino",
        "Skip task": "Pular a tarefa",
        "Get ready …": "Prepare-se…",
        "Practice trial ": "Tentativa de treino ",
        " of 8": " de 8",
        "Trial ": "Tentativa ",
        " of 64": " de 64",
        // the practice feedback and the timeout note (the specification's words)
        "A match": "Acertou",
        "This T was shown": "Este era o T",
        "This T was shown:": "Este era o T:",
        "No answer recorded": "Nenhuma resposta registrada",
        // the screens
        "The practice is over. 64 trials follow, with a short break after 32, now without feedback.": "Fim do treino. Agora vêm 64 tentativas, com uma pausa curta depois de 32, e você não vê mais se acertou.",
        "Start 64 trials": "Começar as 64 tentativas",
        "Short break. Continue when you are ready.": "Pausa curta. Continue quando quiser.",
        "Continue": "Continuar",
        // the display check below 50 frames per second
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "Agora há pouco não foi possível mostrar o estímulo rápido de forma confiável. Feche as outras janelas abertas ou tente a tarefa em outro aparelho.",
        "Turn off power-saving mode.": "Desligue o modo de economia de energia.",
        "Try again": "Tentar de novo",
        "Skip today": "Pular hoje",
        // the irregular-display notice before the next part (drafted, no refusal)
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "O estímulo rápido apareceu de forma irregular agora há pouco. Feche outras janelas, desligue o modo de economia de energia e mantenha esta página em primeiro plano.",
        "Continue when you are ready.": "Continue quando quiser.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação da tela mudou durante uma tentativa. Esta tentativa não conta. Mantenha o aparelho parado e continue quando quiser.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano. Esta tentativa não conta. Continue quando quiser.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação da tela mudou. Mantenha o aparelho parado e continue quando quiser.",
        "The task paused because the page was in the background. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano. Continue quando quiser.",
        "To continue, set the zoom back to how it was when this block began.": "Para continuar, volte o zoom para como estava no início deste bloco.",
        "Done. Thank you.": "Concluído. Agradecemos a sua participação."
    }),
    summary: section({
        "Visual masking: backward pattern mask": "Mascaramento visual: máscara de padrão retroativa",
        "You skipped the task.": "Você pulou a tarefa.",
        "Your participation is counted.": "Sua participação foi contabilizada.",
        "Correct identifications without a mask:": "Identificações certas sem máscara:",
        ", with the mask right after the T (ISI 0):": ", com a máscara logo depois do T (ISI 0):",
        ". Your difference:": ". Sua diferença:",
        "points. The values describe this run only.": "pontos. Os valores descrevem só esta rodada.",
        "The display showed fewer than 50 frames per second, so the brief T could not be shown reliably and the task ended early.": "A tela exibiu menos de 50 quadros por segundo; por isso, o T rápido não pôde ser mostrado de forma confiável e a tarefa terminou antes do fim.",
        "For a comparison, at least 12 valid answers are needed in each condition, at least 2 for each direction.": "Para uma comparação, são necessárias pelo menos 12 respostas válidas em cada condição, com pelo menos 2 para cada direção.",
        "The task was ended early.": "A tarefa foi encerrada antes do fim.",
        "Difference": "Diferença",
        "points": "pontos",
        "without a mask minus ISI 0": "sem máscara menos ISI 0",
        "Valid answers": "Respostas válidas",
        "of": "de",
        "No answer in time": "Sem resposta a tempo",
        "Technical failures": "Falhas técnicas",
        "Your answers per condition: share correct, valid answers out of the trials shown, no answer within 2 seconds, technically invalid trials (ISI: the interval from the end of the T to the mask).": "Suas respostas por condição: proporção de acertos, respostas válidas entre as tentativas mostradas, sem resposta em até 2 segundos, tentativas inválidas por falha técnica (ISI: o intervalo entre o fim do T e a máscara).",
        "Condition": "Condição",
        "Correct": "Acertos",
        "Valid": "Válidas",
        "No answer": "Sem resposta",
        "Technical": "Falha técnica",
        "No mask": "Sem máscara",
        // the ISI names stay the same in German
        "ISI 0 ms": "ISI 0 ms",
        "ISI 50 ms": "ISI 50 ms",
        "ISI 150 ms": "ISI 150 ms",
        "With four answer options, guessing alone gives about 25 % correct answers. The share of a condition is the mean of its four directions; answers after 2 seconds and technically invalid trials are not counted.": "Com quatro opções de resposta, só no chute já se acerta cerca de 25% das vezes. A proporção de uma condição é a média das suas quatro direções; respostas depois de 2 segundos e tentativas inválidas por falha técnica não contam."
    })
} satisfies TaskRuntimeCopyEntry
