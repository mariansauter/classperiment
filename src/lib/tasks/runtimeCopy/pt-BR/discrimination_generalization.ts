import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Similar shapes, similar expectations": "Formas parecidas, expectativas parecidas",
        // the specification's introduction, verbatim
        "Watch what happens after the circles. For each circle, estimate how likely it is that a star appears afterwards. You learn the relations from the events on the screen. The events do not depend on your answer.": "Observe o que acontece depois dos círculos. Para cada círculo, estime a chance de uma estrela aparecer em seguida. Você aprende as relações pelos eventos na tela. Os eventos não dependem da sua resposta.",
        "Tap or click one of the eleven percentages from 0 to 100 %, or move to it with the arrow keys and press Enter. Your first choice counts.": "Toque ou clique em um dos onze valores, de 0 a 100%, ou vá até ele com as setas do teclado e pressione Enter. Vale a sua primeira escolha.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Na aula, a explicação e os resultados só aparecem quando forem mostrados para a turma.",
        "2 practice runs, a learning phase with 32 circles, then a test with 28 comparisons": "2 tentativas de treino, uma fase de aprendizagem com 32 círculos e depois um teste com 28 comparações"
    }),
    runner: section({
        // the specification's questions, scale ends and outcome texts
        "How likely is a star to appear now?": "Qual a chance de aparecer uma estrela agora?",
        "How likely would a star be with this circle?": "Com este círculo, qual seria a chance de aparecer uma estrela?",
        "0 % – certainly no star": "0% – certamente nenhuma estrela",
        "100 % – certainly a star": "100% – certamente uma estrela",
        "Star appeared": "A estrela apareceu",
        "No star": "Sem estrela",
        "Your choice is saved.": "Sua escolha foi salva.",
        // the start screen
        "First, two practice runs with a square. They are not scored.": "Primeiro, duas tentativas de treino com um quadrado. Elas não contam.",
        "Tap or click a percentage, or move to it with the arrow keys and press Enter.": "Toque ou clique num valor, ou vá até ele com as setas do teclado e pressione Enter.",
        "The circle and the scale did not fully fit on the screen. Check the window size and the zoom, then start again.": "O círculo e a escala não couberam inteiros na tela. Confira o tamanho da janela e o zoom e comece de novo.",
        // the specification's buttons
        "Try the procedure": "Experimentar como funciona",
        "Start the learning phase": "Começar a fase de aprendizagem",
        "Start the test": "Começar o teste",
        "Skip task": "Pular a tarefa",
        "Continue": "Continuar",
        // the progress lines (the specification's "Vergleich 1 von 28"; the others drafted)
        "Practice run ": "Tentativa de treino ",
        " of 2": " de 2",
        "Trial ": "Tentativa ",
        " of 32": " de 32",
        "Comparison ": "Comparação ",
        " of 28": " de 28",
        // the screens (drafted; the transition text is the specification's, verbatim)
        "The practice paused because the page was in the background or another window was in front. This practice run is shown again.": "O treino foi pausado porque a página ficou em segundo plano ou outra janela ficou na frente. Esta tentativa de treino vai aparecer de novo.",
        "The practice is over. Now the learning phase with circles follows.": "Fim do treino. Agora vem a fase de aprendizagem com círculos.",
        "Watch what happens after each circle and estimate each time how likely a star is to appear. Keep the page in front until the end and do not change the window size or the zoom.": "Observe o que acontece depois de cada círculo e estime, a cada vez, a chance de aparecer uma estrela. Mantenha a página em primeiro plano até o fim e não mude o tamanho da janela nem o zoom.",
        "Now you will see known and new circle sizes. Estimate how likely a star would be for this size. You will not get any feedback about the event.": "Agora você vai ver tamanhos de círculo conhecidos e novos. Estime qual seria a chance de uma estrela com esse tamanho. Desta vez, você não vê se a estrela aparece ou não.",
        "Run interrupted": "Rodada interrompida",
        "The page was in the background, another window was in front, or the window size or zoom changed. This run therefore ends here; its curve is not part of the class results.": "A página ficou em segundo plano, outra janela ficou na frente, ou o tamanho da janela ou o zoom mudou. Por isso esta rodada termina aqui; a curva dela não entra nos resultados da turma.",
        "Done. Thank you.": "Concluído. Agradecemos a sua participação.",
        // the end dialog
        "The task will be skipped and this run stays incomplete. Skip the task?": "Se você pular a tarefa, esta rodada fica incompleta. Pular a tarefa?",
        "The question follows after this trial.": "A pergunta aparece depois desta tentativa."
    }),
    summary: section({
        "Discrimination and generalization: judging similar circles": "Discriminação e generalização: avaliar círculos parecidos",
        "You skipped the task.": "Você pulou a tarefa.",
        "You ended the task early. This run has no complete test curve.": "Você encerrou a tarefa antes do fim. Esta rodada não tem uma curva de teste completa.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed. Its curve is not part of the class results; your values describe this run only.": "A rodada foi interrompida: a página ficou em segundo plano, outra janela ficou na frente, ou o tamanho da janela ou o zoom mudou. A curva dela não entra nos resultados da turma; seus valores descrevem só esta rodada.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "A tarefa já tinha sido iniciada antes neste aparelho (a aprendizagem acontece pela segunda vez). Esta rodada é contada à parte e não entra nos resultados da turma.",
        // the contingencies and the names, after the test
        "In the learning phase only two sizes appeared. For you the small circle (40 px) was always followed by the star, 16 of 16 times; the large circle (130 px) never, 0 of 16 times.": "Na fase de aprendizagem, só apareceram dois tamanhos. No seu caso, o círculo pequeno (40 px) era sempre seguido da estrela, 16 de 16 vezes; o círculo grande (130 px), nunca, 0 de 16 vezes.",
        "In the learning phase only two sizes appeared. For you the large circle (130 px) was always followed by the star, 16 of 16 times; the small circle (40 px) never, 0 of 16 times.": "Na fase de aprendizagem, só apareceram dois tamanhos. No seu caso, o círculo grande (130 px) era sempre seguido da estrela, 16 de 16 vezes; o círculo pequeno (40 px), nunca, 0 de 16 vezes.",
        // a skipped or early-ended run: the planned design, not what it showed
        "In the full learning phase only two sizes appear. For your run the star was planned after the small circle (40 px) every time, 16 of 16 times, and after the large circle (130 px) never, 0 of 16 times.": "Na fase de aprendizagem completa, só aparecem dois tamanhos. Na sua rodada, a estrela estava prevista depois do círculo pequeno (40 px) todas as vezes, 16 de 16 vezes, e depois do círculo grande (130 px) nunca, 0 de 16 vezes.",
        "In the full learning phase only two sizes appear. For your run the star was planned after the large circle (130 px) every time, 16 of 16 times, and after the small circle (40 px) never, 0 of 16 times.": "Na fase de aprendizagem completa, só aparecem dois tamanhos. Na sua rodada, a estrela estava prevista depois do círculo grande (130 px) todas as vezes, 16 de 16 vezes, e depois do círculo pequeno (40 px) nunca, 0 de 16 vezes.",
        "The circle followed by the star is called CS+, the other one CS−. Telling the two apart is discrimination. In the test five new sizes in between were added; carrying an expectation over to similar sizes is generalization. The new sizes had no set probability of a star: there is no right or wrong answer for them.": "O círculo seguido da estrela se chama CS+; o outro, CS−. Distinguir os dois é discriminação. No teste, foram acrescentados cinco tamanhos novos intermediários; transferir uma expectativa para tamanhos parecidos é generalização. Os tamanhos novos não tinham uma probabilidade definida de estrela: para eles, não existe resposta certa ou errada.",
        "Learning criterion (last 8 learning trials)": "Critério de aprendizagem (últimas 8 tentativas de aprendizagem)",
        "Reached.": "Atingido.",
        "Not reached.": "Não atingido.",
        // the specification's sentence
        "The learning status cannot be determined because ratings are missing.": "Não é possível determinar se houve aprendizagem porque faltam avaliações.",
        "No complete learning phase.": "Fase de aprendizagem incompleta.",
        "After the circle with the star: ": "Depois do círculo com estrela: ",
        " · after the other one: ": " · depois do outro: ",
        "The criterion: at least 3 ratings after each trained circle, after the circle with the star on average at least 70 %, after the other one at most 30 %.": "O critério: pelo menos 3 avaliações depois de cada círculo treinado; depois do círculo com estrela, média de pelo menos 70%; depois do outro, no máximo 30%.",
        "Your expectations in the test": "Suas expectativas no teste",
        "Your expectation of a star per distance": "Sua expectativa de estrela por distância",
        "Distance from your circle with the star (0) to the other trained circle (6); below it the circle's outer diameter in px. Open squares: the two trained sizes.": "Distância do seu círculo com estrela (0) até o outro círculo treinado (6); abaixo, o diâmetro externo do círculo em px. Quadrados vazados: os dois tamanhos treinados.",
        // the specification's sentence
        "The curve needs at least three ratings per circle size.": "A curva precisa de pelo menos três avaliações por tamanho de círculo.",
        "No complete test.": "Teste incompleto.",
        "Near minus far new sizes": "Próximos menos distantes",
        "points": "pontos",
        "distances 1, 2 minus 4, 5": "distâncias 1, 2 menos 4, 5",
        "Near new sizes (1, 2)": "Tamanhos novos próximos (1, 2)",
        "Far new sizes (4, 5)": "Tamanhos novos distantes (4, 5)",
        "No choice in time": "Sem escolha a tempo",
        "learning phase ": "fase de aprendizagem ",
        " · test ": " · teste ",
        "These values describe this one run. They are not a diagnosis or a grade.": "Estes valores descrevem só esta rodada. Não são um diagnóstico nem uma nota."
    })
} satisfies TaskRuntimeCopyEntry
