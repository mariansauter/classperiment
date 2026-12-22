import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// buttons "Übung starten", "Lernphase starten", "Test starten", the
// counters, the feedback, the end dialog, the criterion sentences, the
// time-comparison sentence) in its du-form. The names on the cards are
// never translated (the same material in both languages).
export default {
    instructions: section({
        "Discover a ranking": "Descobrir uma ordem",
        // the specification's introduction, verbatim
        "Six invented names form one fixed ranking. For each pair, choose the name that ranks higher. You may guess at first. During learning, feedback shows which name ranks higher. Later, familiar and new pairs will be tested without feedback. The ranking stays the same. Please do not take notes.": "Seis nomes inventados formam uma única ordem fixa. Em cada par, escolha o nome que está acima nessa ordem. No começo, você pode tentar adivinhar. Na fase de aprendizagem, depois de cada resposta você vê qual nome está acima. Mais tarde, pares conhecidos e pares novos serão testados sem que você veja se acertou. A ordem continua sempre a mesma. Não anote nada.",
        "Answer with the left or the right card, or with the keys F (left) and J (right). Each pair stays on screen for at most 4 seconds. There is no “Don’t know” and no skipping of individual pairs; you can end the task at any time with “End task”.": "Responda com o cartão da esquerda ou da direita, ou com as teclas F (esquerda) e J (direita). Cada par fica na tela por no máximo 4 segundos. Não há a opção “Não sei” e não dá para pular pares; você pode encerrar a tarefa a qualquer momento com “Encerrar a tarefa”.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Na aula, a explicação e os resultados só aparecem quando forem mostrados para a turma.",
        "4 practice comparisons, 2 to 4 learning blocks of 20 comparisons, then 48 test comparisons": "4 comparações de treino, de 2 a 4 blocos de aprendizagem de 20 comparações e depois 48 comparações de teste"
    }),
    runner: section({
        // the start screen
        "First, four practice comparisons with two other names. They are not scored.": "Primeiro, quatro comparações de treino com dois outros nomes. Elas não contam.",
        "Choose the name that ranks higher: the left card or F, the right card or J.": "Escolha o nome que está acima: cartão da esquerda ou F, cartão da direita ou J.",
        "Choose the name that ranks higher: tap its card.": "Escolha o nome que está acima: toque no cartão dele.",
        // the specification's buttons
        "Start practice": "Começar o treino",
        "Start learning": "Começar a aprendizagem",
        "Start test": "Começar o teste",
        // the specification's counters
        "Practice comparison ": "Comparação de treino ",
        " of 4": " de 4",
        "Learning block ": "Bloco de aprendizagem ",
        " of at most 4": " de no máximo 4",
        "Comparison ": "Comparação ",
        // the same word after the dot of the learning line ("Learning block 2
        // of at most 4 · Comparison 5 of 20"): its own text, so a language that
        // writes lower case after the dot can do so
        " · Comparison ": " · Comparação ",
        " of 20": " de 20",
        " of 48": " de 48",
        // the specification's feedback: "Richtig: [Name] steht höher." /
        // "[Name] steht höher." / "Keine Antwort. [Name] steht höher."
        "Correct: ": "Certo: ",
        " ranks higher.": " está acima.",
        "No answer. ": "Sem resposta. ",
        // the neutral note between two blocks
        "Short pause. Learning block ": "Pausa curta. Em seguida vem o bloco de aprendizagem ",
        " of at most 4 follows in a moment.": " de no máximo 4.",
        // the screens
        "The practice is over. Now the learning phase begins with the six names of the ranking.": "Fim do treino. Agora começa a fase de aprendizagem com os seis nomes da ordem.",
        "After each answer you see which name ranks higher. There are 2 to 4 learning blocks of 20 comparisons.": "Depois de cada resposta, você vê qual nome está acima. São de 2 a 4 blocos de aprendizagem de 20 comparações.",
        // the end of learning, called neutrally
        "The learning phase is over.": "A fase de aprendizagem terminou.",
        "Now 48 comparisons follow without feedback. Some pairs are familiar from the learning phase, others are new. As before, choose the name that ranks higher; the ranking is the same. If you are unsure, decide as best you can.": "Agora vêm 48 comparações, sem mostrar se você acertou. Alguns pares você já conhece da fase de aprendizagem, outros são novos. Como antes, escolha o nome que está acima; a ordem é a mesma. Se não tiver certeza, decida da melhor forma que puder.",
        // the pages after an interruption
        "The practice paused because the page was in the background or another window was in front. This practice comparison is shown again. Continue when you are ready.": "O treino foi pausado porque a página ficou em segundo plano ou outra janela estava na frente. Esta comparação de treino será mostrada de novo. Continue quando quiser.",
        // the practice comparison was answered already: the next one, or the end of the practice
        "The practice paused because the page was in the background or another window was in front. The next practice comparison follows. Continue when you are ready.": "O treino foi pausado porque a página ficou em segundo plano ou outra janela estava na frente. Em seguida vem a próxima comparação de treino. Continue quando quiser.",
        "The practice paused because the page was in the background or another window was in front. The practice is complete. Continue when you are ready.": "O treino foi pausado porque a página ficou em segundo plano ou outra janela estava na frente. O treino está concluído. Continue quando quiser.",
        "The page was in the background or another window was in front. This run is therefore not part of the class results; you will still see your own result. Continue when you are ready.": "A página ficou em segundo plano ou outra janela estava na frente. Por isso, esta rodada não entra no resultado da turma; mesmo assim, você vai ver o seu próprio resultado. Continue quando quiser.",
        "Continue": "Continuar",
        // the specification's end dialog
        "The run will remain incomplete. End the task?": "A rodada vai ficar incompleta. Encerrar a tarefa?",
        "End task": "Encerrar a tarefa",
        "Done. Thank you.": "Concluído. Agradecemos a sua participação."
    }),
    summary: section({
        "Transitive inference: learning a hidden order": "Inferência transitiva: aprender uma ordem oculta",
        "You ended the task early. This run gives no transfer value.": "Você encerrou a tarefa antes do fim. Esta rodada não gera um valor de transferência.",
        "The run was interrupted: the page was in the background, another window was in front or the end dialog was opened during a comparison. It is not part of the class results; your values describe this run only.": "A rodada foi interrompida: a página ficou em segundo plano, outra janela estava na frente ou a janela de encerramento foi aberta durante uma comparação. Ela não entra no resultado da turma; seus valores descrevem só esta rodada.",
        "This run follows an earlier start on this device (prior exposure). It is counted apart and is not part of the class results.": "Esta rodada vem depois de um início anterior neste aparelho (exposição prévia). Ela é contada à parte e não entra no resultado da turma.",
        // the specification's criterion sentences, verbatim
        "The learning criterion was reached.": "O critério de aprendizagem foi atingido.",
        "The learning criterion was not reached within the available blocks. The test value therefore describes a ranking that may not yet have been learned securely.": "O critério de aprendizagem não foi atingido dentro dos blocos disponíveis. Por isso, o valor do teste descreve uma ordem que talvez ainda não tenha sido bem aprendida.",
        "Learning blocks completed:": "Blocos de aprendizagem concluídos:",
        "Block ": "Bloco ",
        // the colon after the block number ("Block 1: 15 of 20 correct") is a
        // text of its own, so a language can write it with a space before it
        ": ": ": ",
        " of 20 correct": " acertos em 20",
        // the specification's label for more than 9 test timeouts
        "Too many missing decisions:": "Faltaram muitas decisões:",
        " of 48 test comparisons without an answer. The test values are shown to you only, as a description.": " de 48 comparações de teste ficaram sem resposta. Os valores do teste são mostrados só para você, como descrição.",
        "Untrained inner pairs": "Pares internos não treinados",
        "correct: ": "acertos: ",
        " of 24": " de 24",
        "Trained neighbouring pairs": "Pares vizinhos treinados",
        " of 10": " de 10",
        "Untrained pairs with an endpoint": "Pares não treinados com uma extremidade",
        " of 14": " de 14",
        "First encounter with each inner pair": "Primeiro encontro com cada par interno",
        "correct out of 3 – very few comparisons, very uncertain": "acertos em 3; pouquíssimas comparações, valor muito incerto",
        "Rank distance": "Distância na ordem",
        "Distance 2: ": "Distância 2: ",
        "Distance 3: ": "Distância 3: ",
        "Accuracy at distance 3 minus distance 2:": "Taxa de acertos na distância 3 menos na distância 2:",
        " points": " pontos",
        "Time of correct answers (median): distance 2 ": "Tempo das respostas certas (mediana): distância 2 ",
        " ms, distance 3 ": " ms, distância 3 ",
        " ms; distance 2 minus distance 3: ": " ms; distância 2 menos distância 3: ",
        // the specification's sentence
        "For the time comparison there are not enough correct answers in all three inner pairs.": "Para a comparação de tempo, não há respostas certas suficientes nos três pares internos.",
        "No answer within 4 s:": "Sem resposta em até 4 s:",
        " of 48": " de 48",
        "These values describe this one run. They are not a diagnosis or a grade; how the ranking was learned cannot be decided from this task alone.": "Estes valores descrevem só esta rodada. Não são um diagnóstico nem uma nota; esta tarefa sozinha não permite saber como a ordem foi aprendida.",
        // the specification's "Rangfolge ansehen": the six names from the highest to the lowest rank
        "Show the ranking": "Mostrar a ordem",
        "highest rank": "posição mais alta",
        "lowest rank": "posição mais baixa"
    })
} satisfies TaskRuntimeCopyEntry
