import { section, type TaskRuntimeCopyEntry } from "../types"

// valence_contingency (v0.18.4): the specification's German sentences
// (the title, the introduction, the answer areas "Angenehm" /
// "Unangenehm", the feedback "Falsche Kategorie" / "Keine Antwort", the
// buttons "12 Übungsdurchgänge starten", "Hauptaufgabe starten",
// "Weiter", "Fortsetzen", "Aufgabe überspringen", "k von 12 richtig und
// rechtzeitig", the question with "angenehm" / "unangenehm" / "weiß ich
// nicht", the main value's wording, the empty text and "Fehlende oder
// falsche Antworten belegen keine Unbewusstheit."), lower-case du; the
// other screen texts are drafted for review. The letter strings and the
// words are material: no entry ever names them.
export default {
    instructions: section({
        "Assigning words quickly": "Distribuir palavras rapidamente",
        // the specification's introduction, verbatim
        "Decide as quickly and accurately as possible whether the lower word names something pleasant or unpleasant. Before it, a meaningless string of letters appears each time. Respond to the lower word. The keys for this are shown at the bottom of the screen.": "Decida o mais rápido possível, tentando não errar, se a palavra de baixo nomeia algo agradável ou desagradável. Antes dela, aparece sempre uma sequência de letras sem sentido. Responda à palavra de baixo. As teclas para isso aparecem na parte de baixo da tela.",
        "You can also tap the two areas at the bottom. Keep this page in front while the words are shown. You can skip the task at any time.": "Você também pode tocar nas duas áreas de baixo. Mantenha esta página em primeiro plano enquanto as palavras aparecem. Você pode pular a tarefa a qualquer momento.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Na aula, a explicação e os resultados só aparecem quando forem mostrados para a turma.",
        "12 practice trials, then 3 blocks of 48 trials and 4 short questions": "12 tentativas de treino, depois 3 blocos de 48 tentativas e 4 perguntas curtas"
    }),
    runner: section({
        // the answer areas, the word table and the example
        "Pleasant": "Agradável",
        "Unpleasant": "Desagradável",
        "pleasant": "agradável",
        "unpleasant": "desagradável",
        "left": "esquerda",
        "right": "direita",
        "F or the left area: pleasant. J or the right area: unpleasant.": "F ou a área da esquerda: agradável. J ou a área da direita: desagradável.",
        "F or the left area: unpleasant. J or the right area: pleasant.": "F ou a área da esquerda: desagradável. J ou a área da direita: agradável.",
        "Left area: pleasant. Right area: unpleasant.": "Área da esquerda: agradável. Área da direita: desagradável.",
        "Left area: unpleasant. Right area: pleasant.": "Área da esquerda: desagradável. Área da direita: agradável.",
        // the start screen
        "These six words appear. Sort each one into its category:": "Estas seis palavras vão aparecer. Classifique cada uma na categoria certa:",
        "First 12 practice trials with the sign XXXX, then 3 blocks of 48 trials and 4 short questions.": "Primeiro, 12 tentativas de treino com o sinal XXXX; depois, 3 blocos de 48 tentativas e 4 perguntas curtas.",
        "Start 12 practice trials": "Começar o treino (12 tentativas)",
        // the progress line ("Block 2 von 3 · Durchgang 17 von 48")
        "Practice": "Treino",
        "Trial ": "Tentativa ",
        " of 12": " de 12",
        "Block ": "Bloco ",
        " of 3": " de 3",
        " of 48": " de 48",
        // the specification's feedback
        "Wrong category": "Categoria errada",
        "No answer": "Sem resposta",
        // the practice screen ("k von 12 richtig und rechtzeitig")
        "The practice is over.": "Fim do treino.",
        " of 12 correct and in time": " de 12 certas e a tempo",
        "For these words the answer did not fit or came too late:": "Nestas palavras, a resposta não correspondia ou veio tarde demais:",
        "Some answers came in under 200 ms, too fast to count. Answer once you have read the lower word.": "Algumas respostas vieram em menos de 200 ms, rápido demais para contar. Responda só depois de ler a palavra de baixo.",
        "Some trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing); they do not count here.": "Algumas tentativas tiveram falha técnica (página em segundo plano, outra janela na frente, janela alterada ou tempo de exibição irregular); elas não contam aqui.",
        "If the words or the task are difficult for you, you can skip the task with “Skip task”. That is fine.": "Se as palavras ou a tarefa forem difíceis para você, pode pular a tarefa com “Pular a tarefa”. Não tem problema.",
        "The words and their categories:": "As palavras e suas categorias:",
        "In the main part a letter string appears above instead of XXXX. Keep responding to the lower word. 3 blocks of 48 trials with a pause between the blocks.": "Na parte principal, aparece em cima uma sequência de letras no lugar de XXXX. Continue respondendo à palavra de baixo. São 3 blocos de 48 tentativas, com uma pausa entre os blocos.",
        "Start main task": "Começar a parte principal",
        // the pause between blocks
        "Pause. When you are ready, continue with “Continue”.": "Pausa. Quando quiser, siga com “Continuar”.",
        "Next: block ": "A seguir: bloco ",
        " of 3.": " de 3.",
        "Continue": "Continuar",
        // the four questions
        "Finally, four short questions about the letter strings follow, each for at most 6 seconds.": "Por fim, vêm quatro perguntas curtas sobre as sequências de letras, cada uma com no máximo 6 segundos.",
        "Question ": "Pergunta ",
        " of 4": " de 4",
        "Which kind of word followed more often?": "Que tipo de palavra veio depois com mais frequência?",
        "don't know": "não sei",
        "Keys 1 to 3, or the arrow keys and Enter.": "Teclas 1 a 3, ou as setas e Enter.",
        // the pause after a disturbance
        "The task paused: the page was in the background, another window was in front, or the window size or zoom changed during a trial. This trial is not counted. With “Resume”, the next trial follows.": "A tarefa está em pausa: a página ficou em segundo plano, outra janela ficou na frente ou o tamanho da janela ou o zoom mudou durante uma tentativa. Esta tentativa não conta. Com “Retomar”, vem a próxima tentativa.",
        "The task paused because the page was in the background or another window was in front. Your last answer was saved. With “Resume”, the next trial follows.": "A tarefa está em pausa porque a página ficou em segundo plano ou outra janela ficou na frente. Sua última resposta foi salva. Com “Retomar”, vem a próxima tentativa.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next trial follows.": "A tarefa está em pausa porque a página ficou em segundo plano ou outra janela ficou na frente. Com “Retomar”, vem a próxima tentativa.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next question follows.": "A tarefa está em pausa porque a página ficou em segundo plano ou outra janela ficou na frente. Com “Retomar”, vem a próxima pergunta.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the question is shown again.": "A tarefa está em pausa porque a página ficou em segundo plano ou outra janela ficou na frente. Com “Retomar”, a pergunta aparece de novo.",
        "Resume": "Retomar",
        "Done. Thank you.": "Concluído. Agradecemos a sua participação.",
        // "Skip task" and its question
        "Skip task": "Pular a tarefa",
        "Skip the task? Your run is then not part of the class results.": "Pular a tarefa? Assim, sua rodada não entra nos resultados da turma.",
        "Back to the task": "Voltar para a tarefa",
        "The question follows after this trial.": "A pergunta aparece depois desta tentativa.",
        "You can confirm skipping after this question.": "Você pode confirmar que quer pular depois desta pergunta."
    }),
    summary: section({
        "Valence contingency learning: predictable word categories": "Aprendizagem de contingência de valência: categorias de palavras previsíveis",
        "You skipped the task. This run gives no values and is not part of the class results.": "Você pulou a tarefa. Esta rodada não gera valores e não entra nos resultados da turma.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "A tarefa já tinha sido iniciada antes neste aparelho. Esta rodada é contada à parte e não entra nos resultados da turma.",
        "More than 7 trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing). This run is therefore not part of the class comparison.": "Mais de 7 tentativas tiveram falha técnica (página em segundo plano, outra janela na frente, janela alterada ou tempo de exibição irregular). Por isso, esta rodada não entra na comparação da turma.",
        // the specification's main value
        "Additional time for rare combinations: ": "Tempo a mais em combinações raras: ",
        "Per letter string, the median of your correct answers in rare combinations minus that in frequent combinations (blocks 2 and 3), then the mean of the four differences. A minus sign means faster in rare combinations.": "Para cada sequência de letras, a mediana das suas respostas certas em combinações raras menos a mediana em combinações frequentes (blocos 2 e 3); depois, a média das quatro diferenças. Um sinal de menos significa que você foi mais rápido nas combinações raras.",
        // the specification's empty text
        "For a complete RT comparison, there are not enough correct answers for all four letter strings.": "Para uma comparação completa de TR, não há respostas certas suficientes nas quatro sequências de letras.",
        "Frequent combination": "Combinação frequente",
        "Rare combination": "Combinação rara",
        "mean of four medians": "média de quatro medianas",
        "Errors, frequent": "Erros nas frequentes",
        "Errors, rare": "Erros nas raras",
        "blocks 2 and 3": "blocos 2 e 3",
        "No answer in time": "Sem resposta a tempo",
        "blocks 2 and 3, of 96": "blocos 2 e 3, de 96",
        "Under 200 ms": "Menos de 200 ms",
        "logged, not scored": "registradas, não contam",
        "Rare − frequent, category named": "Rara − frequente, categoria indicada",
        "Rare − frequent, category not named": "Rara − frequente, categoria não indicada",
        " of 4 letter strings": " de 4 sequências de letras",
        "Block 1 (lead-in, not in the main value): ": "Bloco 1 (aquecimento, fora do valor principal): ",
        "Block 2: ": "Bloco 2: ",
        "Block 3: ": "Bloco 3: ",
        "frequent ": "frequentes ",
        " · rare ": " · raras ",
        "Your four letter strings": "Suas quatro sequências de letras",
        "Letter string": "Sequência de letras",
        "Mostly followed by": "Seguida mais vezes por",
        "Your answer": "Sua resposta",
        "Fits?": "Confere?",
        "pleasant words": "palavras agradáveis",
        "unpleasant words": "palavras desagradáveis",
        "pleasant": "agradável",
        "unpleasant": "desagradável",
        "don't know": "não sei",
        "no answer": "sem resposta",
        "fits": "confere",
        "does not fit": "não confere",
        // the specification's sentence
        "Missing or wrong answers do not show that you learned without awareness.": "Respostas que faltam ou estão erradas não mostram que você aprendeu sem ter consciência disso.",
        "These values describe this one run. They are not a diagnosis and say nothing about whether you like a letter string more or less.": "Estes valores descrevem só esta rodada. Não são diagnóstico e não dizem nada sobre você gostar mais ou menos de uma sequência de letras."
    })
} satisfies TaskRuntimeCopyEntry
