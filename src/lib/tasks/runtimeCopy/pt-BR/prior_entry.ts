import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the question line, the fields, the progress lines, the
// feedback, the pause texts, the end dialog, the result tiles, the
// figure and the sentences); the stimuli are boxes, a cross, a circle and
// a square drawn in code, without any text
export default {
    instructions: section({
        "First or at the Same Time?": "Primeiro ou ao mesmo tempo?",
        // the specification's introduction, verbatim
        "In each trial you see two boxes to the left and right of a cross. A circle appears in one box and a square in the other – one shortly after the other or exactly at the same time.": "Em cada tentativa, você vê duas caixas, à esquerda e à direita de uma cruz. Numa caixa aparece um círculo, na outra um quadrado: um logo depois do outro ou exatamente ao mesmo tempo.",
        "Just before, one of the boxes is marked: its outline turns thick for a moment. The marking says nothing about which shape comes first: the shape in the marked box comes first just as often as the other one.": "Pouco antes, uma das caixas é marcada: a borda dela fica grossa por um instante. A marcação não diz nada sobre qual forma vem primeiro: a forma da caixa marcada vem primeiro tantas vezes quanto a outra.",
        "Keep your eyes on the cross in the middle during a trial.": "Durante cada tentativa, mantenha o olhar na cruz do centro.",
        "The task has two parts. In one part you say which shape came first: F for the circle, J for the square. In the other you say whether both came at the same time: F for ‘same time’, J for ‘in sequence’. On a phone, tap the two fields below the boxes.": "A tarefa tem duas partes. Numa parte, você indica qual forma veio primeiro: F para o círculo, J para o quadrado. Na outra, indica se as duas vieram ao mesmo tempo: F para “ao mesmo tempo”, J para “uma após a outra”. No celular, toque nas duas áreas abaixo das caixas.",
        "Speed does not matter; you have 2.5 seconds for each answer. If you are unsure, go with your impression.": "A rapidez não importa; você tem 2,5 segundos para cada resposta. Se estiver em dúvida, siga a sua impressão.",
        "Before each part you practise 4 trials with feedback; then 54 trials follow in each part without feedback. The whole task takes about 5 minutes.": "Antes de cada parte, há 4 tentativas de treino, em que você vê se acertou; depois vêm 54 tentativas em cada parte, em que você não vê mais se acertou. A tarefa toda leva cerca de 5 minutos.",
        // the preview's caption
        "A circle and a square appear – one after the other or at the same time.": "Aparecem um círculo e um quadrado: um depois do outro ou ao mesmo tempo."
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "Circle": "Círculo",
        "Square": "Quadrado",
        "Same time": "Ao mesmo tempo",
        "In sequence": "Uma após a outra",
        "A circle and a square appear – one after the other or at the same time.": "Aparecem um círculo e um quadrado: um depois do outro ou ao mesmo tempo.",
        // the question line of a part
        "Which shape came first?": "Qual forma veio primeiro?",
        "Did both come at the same time?": "As duas vieram ao mesmo tempo?",
        // the instruction of a part (start screen and switch screen; the part's number in its own text node)
        "Part ": "Parte ",
        " of 2: Which shape came first? Press F if the circle came first and J if the square came first – or tap the matching field. If they seemed simultaneous to you, go with your impression.": " de 2: qual forma veio primeiro? Pressione F se o círculo veio primeiro e J se o quadrado veio primeiro, ou toque na área correspondente. Se pareceram simultâneos, siga a sua impressão.",
        " of 2: Did both shapes come at the same time? Press F for ‘same time’ and J for ‘in sequence’ – or tap the matching field.": " de 2: as duas formas vieram ao mesmo tempo? Pressione F para “ao mesmo tempo” e J para “uma após a outra”, ou toque na área correspondente.",
        // the start screen
        "Keep your eyes on the cross during a trial. The brief marking of a box says nothing about the order.": "Durante cada tentativa, mantenha o olhar na cruz. A marcação rápida de uma caixa não diz nada sobre a ordem.",
        "Start practice": "Começar o treino",
        "Skip task": "Pular a tarefa",
        // the practice end (the score in its own text node)
        "Practice is over: ": "Fim do treino: ",
        " of 4 correct. Now 54 trials follow without feedback.": " de 4 respostas certas. Agora vêm 54 tentativas, em que você não vê mais se acertou.",
        "Start part 1": "Começar a parte 1",
        "Start part 2": "Começar a parte 2",
        "Repeat practice": "Repetir o treino",
        // the switch between the parts
        "Part 1 is done. Now the question changes.": "A parte 1 terminou. Agora a pergunta muda.",
        "Done – thank you!": "Concluído. Agradecemos a sua participação!",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "Prepare-se…",
        " of 2 · practice · trial ": " de 2 · treino · tentativa ",
        " of 4": " de 4",
        " of 2 · trial ": " de 2 · tentativa ",
        " of 54": " de 54",
        // the feedback line
        "Correct": "Certo",
        "The circle came first.": "O círculo veio primeiro.",
        "The square came first.": "O quadrado veio primeiro.",
        "Both came at the same time.": "As duas vieram ao mesmo tempo.",
        "They came one after the other.": "Vieram uma após a outra.",
        "No answer recorded": "Nenhuma resposta registrada",
        "Too early – wait for both shapes": "Cedo demais: espere as duas formas",
        // the pause texts (the wording of emotional_dot_probe, as the task's own entries) and the visibility notice
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano. Esta tentativa não conta. Continue quando quiser.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação da tela mudou durante uma tentativa. Esta tentativa não conta. Mantenha o aparelho parado e continue quando quiser.",
        "The task paused because the page was in the background. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano. Continue quando quiser.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação da tela mudou. Mantenha o aparelho parado e continue quando quiser.",
        "Make sure the grey field with both answer fields is fully visible, then continue.": "Confira se o campo cinza com as duas áreas de resposta aparece inteiro e continue.",
        "Continue": "Continuar",
        // "End task" and its dialog, verbatim
        "End task": "Encerrar a tarefa",
        "End the task? Your answers so far will then not count towards the class result.": "Quer parar a tarefa? Se sair agora, suas respostas não entram no resultado da turma.",
        "Keep going": "Continuar",
        "End": "Encerrar",
        "The question about ending appears after this trial.": "A pergunta sobre encerrar aparece depois desta tentativa."
    }),
    summary: section({
        "Prior entry: temporal order vs simultaneity judgments": "Prior entry: julgamentos de ordem temporal vs. de simultaneidade",
        "You skipped the task.": "Você pulou a tarefa.",
        "Your participation is counted.": "Sua participação foi contabilizada.",
        "You ended the task early.": "Você encerrou a tarefa antes do fim.",
        "This round does not count towards the class result.": "Esta rodada não entra no resultado da turma.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Order: shift towards the marked shape": "Ordem: deslocamento a favor da forma marcada",
        "Simultaneity: shift towards the marked shape": "Simultaneidade: deslocamento a favor da forma marcada",
        "At 0 ms: marked shape chosen first": "Em 0 ms: forma marcada escolhida como primeira",
        "Order correct at 100 and 133 ms": "Ordem certa em 100 e 133 ms",
        "missing": "sem valor",
        // the personal figure (the axis title in two text nodes after the colon)
        "Your answers by onset difference": "Suas respostas por intervalo",
        "Onset difference:": "Intervalo:",
        "marked shape first (+) or later (−) (ms)": "forma marcada antes (+) ou depois (−) (ms)",
        "Marked shape first": "Forma marcada primeiro",
        "Answer ‘same time’": "Resposta “ao mesmo tempo”",
        // the result sentences, verbatim (the number in its own text node)
        "When both appeared at the same time, you chose the shape in the marked box first in ": "Quando as duas apareceram ao mesmo tempo, você escolheu a forma da caixa marcada como primeira em ",
        " % of the trials.": "% das tentativas.",
        "Across all onset differences, you chose the marked shape as if it had come ": "Considerando todos os intervalos, você escolheu a forma marcada como se ela tivesse vindo ",
        " ms earlier.": " ms antes.",
        " ms later.": " ms depois.",
        "Across all onset differences, your order judgments were shifted neither towards the marked nor towards the other shape.": "Considerando todos os intervalos, seus julgamentos de ordem não se deslocaram nem a favor da forma marcada nem a favor da outra.",
        // the simultaneity sentence: its closing period apart, so its words differ from the order sentence's
        "On average, your ‘same time’ answers centred on about the point where the marked shape came ": "Em média, suas respostas “ao mesmo tempo” se concentraram mais ou menos no ponto em que a forma marcada vinha ",
        " ms later": " ms depois",
        " ms earlier": " ms antes",
        "On average, your ‘same time’ answers centred on about the point where both shapes came exactly at the same time.": "Em média, suas respostas “ao mesmo tempo” se concentraram mais ou menos no ponto em que as duas formas vinham exatamente ao mesmo tempo.",
        // why a value is missing
        "Your order value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "Para o seu valor de ordem faltam respostas válidas: são necessárias pelo menos 3 em cada intervalo e pelo menos 40 de 54 no total.",
        "For your order value, you chose the shape that really came first too rarely at the large onset differences (100 and 133 ms; below 75 %). Perhaps the keys were swapped.": "Para o seu valor de ordem, você escolheu poucas vezes a forma que realmente veio primeiro nos intervalos grandes (100 e 133 ms; menos de 75%). Talvez as teclas tenham sido trocadas.",
        "For your order value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "Para o seu valor de ordem: a taxa de quadros do seu aparelho mudou durante a parte, então os intervalos já não são comparáveis.",
        "Your simultaneity value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "Para o seu valor de simultaneidade faltam respostas válidas: são necessárias pelo menos 3 em cada intervalo e pelo menos 40 de 54 no total.",
        "For your simultaneity value, you chose ‘same time’ about as often at small as at large onset differences; no centre can be determined from that.": "Para o seu valor de simultaneidade, você escolheu “ao mesmo tempo” com frequência parecida nos intervalos pequenos e nos grandes; assim não é possível determinar um ponto central.",
        "For your simultaneity value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "Para o seu valor de simultaneidade: a taxa de quadros do seu aparelho mudou durante a parte, então os intervalos já não são comparáveis.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Esta foi uma repetição neste aparelho: seus valores aparecem aqui, mas só a primeira rodada entra no resultado da turma."
    })
} satisfies TaskRuntimeCopyEntry
