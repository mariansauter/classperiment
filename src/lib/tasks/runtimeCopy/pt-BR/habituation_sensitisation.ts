import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// material note, the screens between the parts, the feedback, the
// interruption and visibility pages, the end dialog, the final question,
// the result tiles and texts); the stimuli are drawn shapes, no words
export default {
    instructions: section({
        "Which Way Does the Arrow Point?": "Para onde aponta a seta?",
        // the specification's intro, verbatim
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "Uma seta pequena aparece rapidamente no meio. Indique para que lado ela aponta, o mais rápido possível, tentando não errar: F para a esquerda, J para a direita; no celular ou tablet, toque na área da esquerda ou da direita, abaixo da imagem. Às vezes aparecem formas por um instante na borda. Elas não importam para a tarefa; preste atenção só na seta. A tarefa tem um treino curto e três partes com pausas, e leva cerca de seis minutos.",
        "In a classroom session, the explanation and the results appear after the instructor releases them.": "Em sala, você vê a explicação e os resultados quando eles forem mostrados para a turma.",
        "8 practice trials, then 3 parts with 180 trials in all": "8 tentativas de treino, depois 3 partes com 180 tentativas no total",
        // the example on the instructions page
        "A cross in the middle": "Uma cruz no meio",
        "Then the arrow: here to the left (F)": "Depois, a seta: aqui para a esquerda (F)",
        "left": "esquerda",
        "right": "direita"
    }),
    runner: section({
        // the example on the instructions page
        "A cross in the middle": "Uma cruz no meio",
        "Then the arrow: here to the left (F)": "Depois, a seta: aqui para a esquerda (F)",
        // the start screen: the specification's intro and material note
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "Uma seta pequena aparece rapidamente no meio. Indique para que lado ela aponta, o mais rápido possível, tentando não errar: F para a esquerda, J para a direita; no celular ou tablet, toque na área da esquerda ou da direita, abaixo da imagem. Às vezes aparecem formas por um instante na borda. Elas não importam para a tarefa; preste atenção só na seta. A tarefa tem um treino curto e três partes com pausas, e leva cerca de seis minutos.",
        "In the last part, a large dark patch appears briefly a few times (a single change, no flicker). You can skip the task.": "Na última parte, uma grande área escura aparece rapidamente algumas vezes (uma única troca, sem piscar). Você pode pular a tarefa.",
        "Start practice": "Começar o treino",
        "Skip task": "Pular a tarefa",
        // the answer fields
        "left": "esquerda",
        "right": "direita",
        // the status line (updated between two trials only)
        "Practice": "Treino",
        " of 8": " de 8",
        "Part 1 of 3": "Parte 1 de 3",
        " of 96": " de 96",
        "Part 2 of 3": "Parte 2 de 3",
        " of 36": " de 36",
        "Part 3 of 3": "Parte 3 de 3",
        " of 48": " de 48",
        // the message box: the practice feedback and the timeout note
        "Correct": "Certo",
        "Wrong side": "Lado errado",
        "Too slow": "Tarde demais",
        "Too early": "Cedo demais",
        "No answer recorded": "Nenhuma resposta registrada",
        // the screens between the parts
        "Part 1 of 3 starts now (96 trials, without feedback). Attend only to the arrow.": "Agora começa a parte 1 de 3 (96 tentativas; você não vê mais se acertou). Preste atenção só na seta.",
        "Start part 1": "Começar a parte 1",
        "Some practice answers were wrong. As a reminder: arrow pointing left = F (left field), arrow pointing right = J (right field).": "No treino, algumas respostas estavam erradas. Lembrando: seta para a esquerda = F (área da esquerda), seta para a direita = J (área da direita).",
        "Practise again": "Treinar de novo",
        "Continue to part 1": "Ir para a parte 1",
        "Part 1 is done. Short break. Part 2 of 3 (36 trials) continues the same way: attend only to the arrow.": "A parte 1 terminou. Pausa curta. A parte 2 de 3 (36 tentativas) continua do mesmo jeito: preste atenção só na seta.",
        "Start part 2": "Começar a parte 2",
        "Part 2 is done. Part 3 of 3 (48 trials) continues the same way. Now and then a patch appears briefly in the middle between two arrows; it needs no response.": "A parte 2 terminou. A parte 3 de 3 (48 tentativas) continua do mesmo jeito. De vez em quando, entre duas setas, aparece rapidamente no meio da imagem uma área preenchida, grande ou pequena; não é preciso reagir a ela.",
        "Start part 3": "Começar a parte 3",
        // the interruption and visibility pages (the specification's; the second interruption text drafted)
        "The picture and the answer fields are not fully visible. Scroll so that both are fully visible, or turn the device to portrait or enlarge the window. Then continue.": "A imagem e as áreas de resposta não estão totalmente visíveis. Role a página até que as duas apareçam inteiras, ou gire o aparelho para a vertical, ou aumente a janela. Depois, continue.",
        "The task was briefly interrupted (page in the background or window changed). This trial does not count. The next trial follows.": "A tarefa foi interrompida por um instante (página em segundo plano ou janela alterada). Esta tentativa não conta. Vamos para a próxima.",
        "The task was briefly interrupted (page in the background or window changed). The next trial follows.": "A tarefa foi interrompida por um instante (página em segundo plano ou janela alterada). Vamos para a próxima.",
        "Continue": "Continuar",
        // the end dialog (the specification's)
        "End task": "Encerrar a tarefa",
        "End the task? Your answers so far are saved but only partly evaluated.": "Quer encerrar a tarefa? Suas respostas até aqui ficam salvas, mas só são analisadas em parte.",
        "Continue the task": "Continuar a tarefa",
        "The dialog opens after this trial.": "A pergunta sobre encerrar aparece depois desta tentativa.",
        // the final question
        "One last question: have you done this task (arrows with shapes at the edge) before this run – also today or to try it out?": "Uma última pergunta: você já tinha feito esta tarefa (setas com formas na borda) antes desta rodada, inclusive hoje ou só para experimentar?",
        "Yes": "Sim",
        "No": "Não",
        "Not sure": "Não tenho certeza",
        "Done": "Concluído",
        "Skip question": "Pular a pergunta",
        "Thank you! Your answers are saved.": "Agradecemos a sua participação! Suas respostas foram salvas."
    }),
    summary: section({
        "Habituation and sensitisation: distraction by a repeated shape": "Habituação e sensibilização: distração por uma forma repetida",
        "You skipped the task.": "Você pulou a tarefa.",
        "Your participation is counted.": "Sua participação foi contabilizada.",
        "You ended the task early.": "Você encerrou a tarefa antes do fim.",
        // the specification's note on the device marker
        "This device has shown this task before. Such runs are counted separately and are not part of the class result.": "Este aparelho já mostrou esta tarefa antes. Rodadas assim são contadas à parte e não entram no resultado da turma.",
        // the specification's seven tiles and the two missing-value texts
        "Slowing by the shape at the start (section 1)": "Lentificação pela forma no início (trecho 1)",
        "Slowing at the end of part 1 (section 4)": "Lentificação no fim da parte 1 (trecho 4)",
        "Decrease in slowing (section 1 minus 4)": "Redução da lentificação (trecho 1 menos 4)",
        "New minus familiar shape (part 2)": "Forma nova menos conhecida (parte 2)",
        "After the large minus after the small patch (part 3)": "Após a área grande menos após a pequena (parte 3)",
        "Correct answers": "Respostas certas",
        "Typical response time without a shape (median)": "Tempo de resposta típico sem forma (mediana)",
        "not reached (task ended earlier)": "não alcançado (tarefa encerrada antes)",
        "not available (too few valid answers)": "não disponível (poucas respostas válidas)",
        // the own figure (drafted caption; the groups as in the specification)
        "Your slowing by the shape (response time with minus without a shape, in ms): part 1 by section, part 2 with the familiar and the new shape, part 3 after the small and after the large patch. The dashed line is zero.": "Sua lentificação pela forma (tempo de resposta com forma menos sem forma, em ms): parte 1 por trecho, parte 2 com a forma conhecida e com a nova, parte 3 após a área pequena e após a grande. A linha tracejada é o zero.",
        "Your slowing by the shape per part (ms)": "Sua lentificação pela forma em cada parte (ms)",
        "familiar": "conhecida",
        "new": "nova",
        "after small": "após pequena",
        "after large": "após grande",
        "Part 1": "Parte 1",
        "Part 2": "Parte 2",
        "Part 3": "Parte 3",
        // the own figure's eight values for screen readers (drafted)
        "Part 1, section 1": "Parte 1, trecho 1",
        "Part 1, section 2": "Parte 1, trecho 2",
        "Part 1, section 3": "Parte 1, trecho 3",
        "Part 1, section 4": "Parte 1, trecho 4",
        "Part 2, familiar shape": "Parte 2, forma conhecida",
        "Part 2, new shape": "Parte 2, forma nova",
        "Part 3, after the small patch": "Parte 3, após a área pequena",
        "Part 3, after the large patch": "Parte 3, após a área grande",
        "Your own values rest on few trials and vary a lot; a negative value is not an error.": "Seus valores individuais se baseiam em poucas tentativas e variam muito; um valor negativo não é um erro."
    })
} satisfies TaskRuntimeCopyEntry
