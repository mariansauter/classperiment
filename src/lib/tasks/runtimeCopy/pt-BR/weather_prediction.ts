import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// operation text, the buttons "4 Übungsdurchgänge starten", "112
// Vorhersagen starten", "Weiter", "Aufgabe beenden", the progress text,
// the feedback lines, the tie sentence, the empty text, the button
// "Wahrscheinlichkeitstabelle ansehen") in its du-form; the pause text is
// the owner's. The symbols carry no words.
export default {
    instructions: section({
        "Predicting the weather from cues": "Prever o tempo a partir de pistas",
        // the specification's introduction and operation text, verbatim
        "On each screen you see some cards. Predict whether sun or rain follows. You learn the relations from the feedback. The same cards can lead to different weather. So try to find the prediction that is more likely in the long run. Do not take notes.": "Em cada tela você vê algumas cartas. Preveja se vem sol ou chuva. Você aprende as relações pelo que acontece depois de cada resposta: sol ou chuva. As mesmas cartas podem vir seguidas de sol ou de chuva. Por isso, tente achar a previsão que acerta mais vezes a longo prazo. Não anote nada.",
        "F stands for the left answer, J for the right one. You can also tap an answer. Decide even when you are unsure.": "A tecla F vale para a resposta da esquerda, e a J para a da direita. Você também pode tocar em uma resposta. Responda mesmo quando tiver dúvida.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Na aula, a explicação e os resultados só aparecem quando forem mostrados para a turma.",
        "4 practice trials, then 112 predictions in 4 blocks with a pause after each of the first three": "4 tentativas de treino e depois 112 previsões em 4 blocos, com uma pausa depois de cada um dos três primeiros"
    }),
    runner: section({
        // the answer areas and the example screen
        "Sun": "Sol",
        "Rain": "Chuva",
        // the start screen
        "First, four practice trials with a star card. They are not scored.": "Primeiro, quatro tentativas de treino com uma carta de estrela. Elas não contam para o resultado.",
        "F stands for the left answer, J for the right one. You can also tap or click an answer.": "A tecla F vale para a resposta da esquerda, e a J para a da direita. Você também pode tocar ou clicar em uma resposta.",
        "Tap the answer Sun or Rain.": "Toque na resposta Sol ou Chuva.",
        // the specification's buttons
        "Start 4 practice trials": "Começar 4 tentativas de treino",
        "Start 112 predictions": "Começar as 112 previsões",
        "Continue": "Continuar",
        "End task": "Encerrar a tarefa",
        // the specification's progress text ("Vorhersage 17 von 112")
        "Practice trial ": "Tentativa de treino ",
        " of 4": " de 4",
        "Prediction ": "Previsão ",
        " of 112": " de 112",
        // the specification's feedback
        "Today: Sun": "Hoje: sol",
        "Today: Rain": "Hoje: chuva",
        "Your prediction was right": "Sua previsão acertou",
        "It turned out differently today": "Hoje deu diferente",
        "No prediction made": "Nenhuma previsão feita",
        // the screens
        "The practice is over. Now 112 predictions follow with four other cards.": "Fim do treino. Agora vêm 112 previsões com quatro outras cartas.",
        "After every prediction you see the weather of that day. After 28, 56 and 84 predictions there is a pause.": "Depois de cada previsão, você vê o tempo daquele dia. Depois de 28, 56 e 84 previsões há uma pausa.",
        // the owner's pause text
        "Pause. When you are ready, press “Continue”.": "Pausa. Quando quiser, toque ou clique em “Continuar”.",
        "The practice paused because the page was in the background or another window was in front. This practice trial is shown again.": "O treino foi pausado porque a página ficou em segundo plano ou outra janela estava na frente. Esta tentativa de treino será mostrada de novo.",
        "Run interrupted": "Rodada interrompida",
        "The page was in the background, another window was in front, or the window size or zoom changed during a prediction. This run therefore ends here and is not part of the class results.": "A página ficou em segundo plano, outra janela estava na frente ou o tamanho da janela ou o zoom mudou durante uma previsão. Por isso, esta rodada termina aqui e não entra no resultado da turma.",
        "The run will remain incomplete and will give no learning curve. End the task?": "A rodada vai ficar incompleta e não vai gerar curva de aprendizagem. Encerrar a tarefa?",
        "Done. Thank you.": "Concluído. Agradecemos a sua participação."
    }),
    summary: section({
        "Probabilistic category learning: weather prediction": "Aprendizagem probabilística de categorias: previsão do tempo",
        "You ended the task early. This run gives no learning curve.": "Você encerrou a tarefa antes do fim. Esta rodada não gera curva de aprendizagem.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed during a prediction. It is not part of the class results; your values describe this run only.": "A rodada foi interrompida: a página ficou em segundo plano, outra janela estava na frente ou o tamanho da janela ou o zoom mudou durante uma previsão. Ela não entra no resultado da turma; seus valores descrevem só esta rodada.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "A tarefa já tinha sido iniciada antes neste aparelho (a aprendizagem acontece pela segunda vez). Esta rodada é contada à parte e não entra nos resultados da turma.",
        // the specification's figure title
        "Choice of the more frequent category": "Escolha da categoria mais frequente",
        "Your choices of the more frequent category per block": "Suas escolhas da categoria mais frequente por bloco",
        "Block ": "Bloco ",
        // the colon after the block number ("Block 1: 14 of 20") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        " of ": " de ",
        "no value": "sem valor",
        // the specification's empty text
        "No complete learning curve yet: at least 18 answered non-tie trials are needed in every block.": "Ainda não há curva de aprendizagem completa: cada bloco precisa de pelo menos 18 tentativas respondidas fora das duas combinações 50/50.",
        "The twelve combinations with a more frequent category are counted: a prediction fits when it names the category that is more frequent for these cards, whatever the weather of that day.": "São contadas as doze combinações que têm uma categoria mais frequente: uma previsão está de acordo quando indica a categoria mais frequente para essas cartas, seja qual for o tempo naquele dia.",
        "Block 4 minus block 1": "Bloco 4 menos bloco 1",
        "points": "pontos",
        "choice of the more frequent category": "escolha da categoria mais frequente",
        "Hits on the actual weather": "Acertos no tempo de cada dia",
        " answered predictions": " previsões respondidas",
        "only for a complete run with at least 84 answered predictions": "só para uma rodada completa com pelo menos 84 previsões respondidas",
        "No prediction in time": "Sem previsão a tempo",
        "of ": "de ",
        " predictions shown": " previsões mostradas",
        "Always choosing the more frequent category (and one fixed choice on the two 50/50 combinations) hits exactly 76 of 112 days, ": "Quem sempre escolhe a categoria mais frequente (e faz sempre a mesma escolha nas duas combinações 50/50) acerta exatamente 76 de 112 dias, ",
        " %, with every prepared sequence: a good prediction can still be wrong on a single day.": "%, em qualquer sequência preparada: uma boa previsão ainda pode errar em um dia isolado.",
        "On the two 50/50 combinations (16 predictions): Sun ": "Nas duas combinações 50/50 (16 previsões): sol ",
        ", Rain ": ", chuva ",
        ", no prediction ": ", sem previsão ",
        "These values describe this one run. They are not a diagnosis or a grade, and they do not measure memory ability.": "Esses valores descrevem só esta rodada. Não são um diagnóstico nem uma nota, e não medem a capacidade de memória.",
        // the specification's button and the table
        "View the probability table": "Ver a tabela de probabilidades",
        "Every combination appeared 8 times. The table shows how often it was followed by sun, which weather was more frequent and how you predicted it. The cards are in the same places as on your screen.": "Cada combinação apareceu 8 vezes. A tabela mostra quantas vezes ela veio seguida de sol, qual tempo foi mais frequente e como você previu. As cartas estão nos mesmos lugares que na sua tela.",
        // a run that ended before the 112th prediction
        "Every combination was planned 8 times. The table shows how often sun was planned for it, which weather was more frequent and how you predicted it in the predictions shown before the end. The cards are in the same places as on your screen.": "Cada combinação estava planejada 8 vezes. A tabela mostra quantas vezes sol estava planejado para ela, qual tempo foi mais frequente e como você previu nas previsões mostradas até o fim. As cartas estão nos mesmos lugares que na sua tela.",
        // the symbols' names for screen readers (the glyphs are hidden from them)
        "circle": "círculo",
        "triangle": "triângulo",
        "square": "quadrado",
        "plus": "sinal de mais",
        "Your symbols for cues 1 to 4:": "Seus símbolos para as pistas 1 a 4:",
        "Cards": "Cartas",
        "Sun of 8": "Sol em 8",
        "More frequent": "Mais frequente",
        "Your predictions": "Suas previsões",
        "Sun": "Sol",
        "Rain": "Chuva",
        // the specification's tie sentence
        "For this combination both kinds of weather are equally frequent.": "Para esta combinação, os dois tipos de tempo são igualmente frequentes.",
        "Sun ": "Sol ",
        " · Rain ": " · chuva ",
        " · none ": " · nenhuma ",
        // the projector's panel after the reveal
        "Every student had their own symbols for cues 1 to 4 (24 balanced assignments); their personal result shows their own. Each combination appeared 8 times; 56 days were sunny and 56 rainy.": "Cada estudante tinha os próprios símbolos para as pistas 1 a 4 (24 atribuições balanceadas); cada resultado pessoal mostra os símbolos correspondentes. Cada combinação apareceu 8 vezes; 56 dias foram de sol e 56 de chuva.",
        "Cues present": "Pistas presentes",
        // the cues of a row for screen readers ("Cues 1, 2")
        "Cue ": "Pista ",
        "Cues ": "Pistas ",
        "P(sun)": "P(sol)",
        "Cues 1 and 2 point towards rain, cues 3 and 4 towards sun, cues 1 and 4 most strongly. The weights −2, −1, +1 and +2 were only used to build the table: P(sun) = (4 + the sum of the weights) / 8.": "As pistas 1 e 2 apontam para chuva, as pistas 3 e 4 para sol, e 1 e 4 com mais força. Os pesos −2, −1, +1 e +2 serviram apenas para montar a tabela: P(sol) = (4 + soma dos pesos) / 8."
    })
} satisfies TaskRuntimeCopyEntry
