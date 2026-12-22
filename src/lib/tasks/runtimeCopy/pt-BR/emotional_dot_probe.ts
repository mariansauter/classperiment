import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the material
// note, "Richtig" / the dot's side, "Keine Antwort erfasst", both empty
// texts) in its du-form; the words of the pairs are stimuli and never
// keys here (tests/emotionalDotProbe.test.ts checks both pools).
export default {
    instructions: section({
        "Two Words and a Dot": "Duas palavras e um ponto",
        // the specification's instruction, verbatim
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "Olhe para a marca no centro. Depois aparecem duas palavras. Assim que o ponto aparecer, indique se ele está à esquerda ou à direita, o mais rápido possível, tentando não errar. Você não precisa avaliar as palavras.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right. You have up to 1.5 seconds; the first press counts.": "Pressione F ou toque na área da esquerda quando o ponto estiver à esquerda, e J ou toque na área da direita quando ele estiver à direita. Você tem até 1,5 segundo; vale a primeira resposta.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Primeiro vêm 8 tentativas de treino, em que você vê se acertou. Em uma sessão em sala, a explicação e os resultados aparecem quando forem mostrados para toda a turma.",
        "8 practice trials, then 96 trials in 2 blocks": "8 tentativas de treino, depois 96 tentativas em 2 blocos",
        // the example on the instructions page
        "Two words": "Duas palavras",
        "Then a dot: here on the left": "Depois, um ponto: aqui, à esquerda",
        "left": "esquerda",
        "right": "direita"
    }),
    runner: section({
        // the example on the instructions page
        "Two words": "Duas palavras",
        "Then a dot: here on the left": "Depois, um ponto: aqui, à esquerda",
        // the answer areas (the specification's sides)
        "left": "esquerda",
        "right": "direita",
        // the start screen: the specification's instruction and material note
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "Olhe para a marca no centro. Depois aparecem duas palavras. Assim que o ponto aparecer, indique se ele está à esquerda ou à direita, o mais rápido possível, tentando não errar. Você não precisa avaliar as palavras.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right.": "Pressione F ou toque na área da esquerda quando o ponto estiver à esquerda, e J ou toque na área da direita quando ele estiver à direita.",
        "Some words relate to fear, conflict and pain. You can skip the task.": "Algumas palavras têm a ver com medo, conflito e dor. Você pode pular a tarefa.",
        "Start practice": "Começar o treino",
        "Skip task": "Pular a tarefa",
        // the status line
        "Get ready …": "Prepare-se…",
        "Practice trial ": "Tentativa de treino ",
        " of 8": " de 8",
        "Trial ": "Tentativa ",
        " of 96": " de 96",
        // the practice feedback and the timeout note (the specification's words)
        "Correct": "Certo",
        "The dot was on the left.": "O ponto estava à esquerda.",
        "The dot was on the right.": "O ponto estava à direita.",
        "No answer recorded": "Nenhuma resposta registrada",
        // the screens
        "The practice is over. 96 trials follow in two blocks with a short break after 48, now without feedback.": "Fim do treino. Agora vêm 96 tentativas em dois blocos, com uma pausa curta depois de 48, e você não vê mais se acertou.",
        "Start 96 trials": "Começar as 96 tentativas",
        "Short break. Continue when you are ready.": "Pausa curta. Continue quando quiser.",
        "Continue": "Continuar",
        // the end control at the break and on the pause screens (drafted)
        "End the task here": "Encerrar a tarefa aqui",
        "End the task here? Your answers so far are saved, but this round then gives no difference value.": "Encerrar a tarefa aqui? Suas respostas até agora ficam salvas, mas esta rodada não vai gerar um valor de diferença.",
        "Continue the task": "Continuar a tarefa",
        "End the task": "Encerrar a tarefa",
        // the stage could not be shown whole before a part (drafted)
        "Make sure the grey field with both answer areas is fully visible, then continue.": "Confira se o campo cinza com as duas áreas de resposta está totalmente visível e continue.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação da tela mudou durante uma tentativa. Esta tentativa não conta. Mantenha o aparelho parado e continue quando quiser.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano. Esta tentativa não conta. Continue quando quiser.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação da tela mudou. Mantenha o aparelho parado e continue quando quiser.",
        "The task paused because the page was in the background. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano. Continue quando quiser.",
        "Done. Thank you.": "Concluído. Agradecemos a sua participação."
    }),
    summary: section({
        "Emotional dot probe: a methods demonstration": "Dot probe emocional: uma demonstração metodológica",
        "You skipped the task.": "Você pulou a tarefa.",
        "Your participation is counted.": "Sua participação foi contabilizada.",
        "You ended the task early. This round gives no difference value.": "Você encerrou a tarefa antes do fim. Esta rodada não gera um valor de diferença.",
        "Your difference in this round:": "Sua diferença nesta rodada:",
        "(dot at the neutral word minus dot at the emotional word). It describes this single round only and says nothing about personal anxiety.": "(ponto na palavra neutra menos ponto na palavra emocional). Ela descreve só esta rodada e não diz nada sobre ansiedade pessoal.",
        // the specification's empty texts, verbatim
        "For the comparison, at least 16 valid correct answers are missing in one of the four combinations.": "Para a comparação, faltam respostas: uma das quatro combinações tem menos de 16 respostas certas e válidas.",
        "For both block values, at least 8 valid correct answers per combination and block are needed.": "Para os dois valores por bloco, são necessárias pelo menos 8 respostas certas e válidas por combinação e por bloco.",
        // congruent and incongruent, explained only after the run
        "One word of each pair was emotional (negative), the other neutral. Congruent: the dot appeared where the emotional word had been. Incongruent: it appeared where the neutral word had been. Both kinds were equally frequent. A positive difference means that dots at the emotional word were answered faster in this round; zero and negative values are just as valid.": "Em cada par, uma palavra era emocional (negativa) e a outra, neutra. Congruente: o ponto apareceu onde estava a palavra emocional. Incongruente: apareceu onde estava a palavra neutra. Os dois tipos foram igualmente frequentes. Uma diferença positiva significa que, nesta rodada, você respondeu mais rápido aos pontos na posição da palavra emocional; valores zero e negativos são igualmente válidos.",
        "Difference": "Diferença",
        "incongruent minus congruent": "incongruente menos congruente",
        "Block 1": "Bloco 1",
        "Block 2": "Bloco 2",
        "Block 1 (ms)": "Bloco 1 (ms)",
        "Block 2 (ms)": "Bloco 2 (ms)",
        "difference in block 1": "diferença no bloco 1",
        "difference in block 2": "diferença no bloco 2",
        "Correct answers": "Respostas certas",
        "of": "de",
        "Your median response time per combination (correct answers of 150 to 1500 ms), with the valid answers out of the trials shown and the medians of both blocks. Congruent is the mean of the first two rows, incongruent the mean of the last two.": "Seu tempo de resposta mediano por combinação (respostas certas entre 150 e 1.500 ms), com as respostas válidas em relação às tentativas apresentadas e as medianas dos dois blocos. Congruente é a média das duas primeiras linhas; incongruente, a média das duas últimas.",
        "Combination": "Combinação",
        "Median": "Mediana",
        "Valid": "Válidas",
        "Emotional left, dot left": "Emocional à esquerda, ponto à esquerda",
        "Emotional right, dot right": "Emocional à direita, ponto à direita",
        "Emotional left, dot right": "Emocional à esquerda, ponto à direita",
        "Emotional right, dot left": "Emocional à direita, ponto à esquerda",
        "congruent": "congruente",
        "incongruent": "incongruente",
        "Correct answers when the dot was at the emotional word:": "Respostas certas com o ponto na palavra emocional:",
        ", at the neutral word:": ", na palavra neutra:",
        ". Errors:": ". Erros:",
        ", no answer within 1.5 seconds:": ", sem resposta em 1,5 segundo:",
        ", too early (under 150 ms):": ", cedo demais (abaixo de 150 ms):",
        ", technically disturbed:": ", com falha técnica:"
    })
} satisfies TaskRuntimeCopyEntry
