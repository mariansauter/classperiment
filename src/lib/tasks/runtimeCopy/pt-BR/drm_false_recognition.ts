import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Recognising Words": "Reconhecer palavras",
        // the specification's introduction, verbatim (lower-case du)
        "You will study two short word lists. Try to remember the words. Afterwards, decide whether each test word appeared in either list. Judge the exact word, and choose the answer that seems more likely even if you are unsure. Please do not take notes.": "Você vai estudar duas listas curtas de palavras. Tente memorizar as palavras. Depois, decida se cada palavra de teste apareceu em alguma das listas. Avalie a palavra exata e, mesmo sem certeza, escolha a resposta que parecer mais provável. Não anote nada.",
        "Answer with the buttons Seen and Not seen or with the keys F and J; which side stands for Seen is shown before the practice.": "Responda com os botões “Vi” e “Não vi” ou com as teclas F e J; antes do treino, aparece qual lado corresponde a “Vi”.",
        "You have up to 6 seconds for each answer.": "Você tem até 6 segundos para cada resposta.",
        "You have up to 10 seconds for each answer.": "Você tem até 10 segundos para cada resposta.",
        "Keep this page in front while the word lists are shown: if the page is hidden or another window comes to the front, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Mantenha esta página em primeiro plano enquanto as listas são mostradas: se a página ficar oculta ou outra janela vier para a frente, a rodada termina. Em uma sessão em sala, a explicação e os resultados aparecem quando forem mostrados para toda a turma.",
        "2 practice words, then 2 lists of 12 words and 28 questions": "2 palavras de treino e depois 2 listas de 12 palavras e 28 perguntas"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "“Vi”: botão da esquerda. “Não vi”: botão da direita.",
        "Not seen: left button. Seen: right button.": "“Não vi”: botão da esquerda. “Vi”: botão da direita.",
        "Seen: left button or F. Not seen: right button or J.": "“Vi”: botão da esquerda ou F. “Não vi”: botão da direita ou J.",
        "Not seen: left button or F. Seen: right button or J.": "“Não vi”: botão da esquerda ou F. “Vi”: botão da direita ou J.",
        "First a short practice: two words, then two practice decisions.": "Primeiro, um treino curto: duas palavras e depois duas decisões de treino.",
        // the specification's buttons
        "Start practice": "Começar o treino",
        "Start main task": "Começar a parte principal",
        "Seen": "Vi",
        "Not seen": "Não vi",
        // the specification's screens
        "Next list": "Próxima lista",
        "Decide now for each word whether it appeared in the two lists.": "Agora, para cada palavra, decida se ela apareceu em alguma das duas listas.",
        "Question ": "Pergunta ",
        " of 28": " de 28",
        "No answer recorded": "Nenhuma resposta registrada",
        "Practice decision ": "Decisão de treino ",
        " of 2": " de 2",
        // operating feedback after the practice (no correctness feedback)
        "Both practice answers were recorded.": "As duas respostas do treino foram registradas.",
        "One practice decision was not answered.": "Uma decisão de treino ficou sem resposta.",
        "Neither practice decision was answered.": "As duas decisões de treino ficaram sem resposta.",
        "Now the two word lists follow. Keep this page in front while they are shown; otherwise the run ends.": "Agora vêm as duas listas de palavras. Mantenha esta página em primeiro plano enquanto elas são mostradas; caso contrário, a rodada termina.",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This question is not counted and will not be shown again. Continue when you are ready.": "A página ficou em segundo plano ou outra janela estava na frente. Esta pergunta não conta e não será mostrada de novo. Continue quando quiser.",
        "The practice paused because the page was in the background or another window was in front. The two practice words are shown again. Continue when you are ready.": "O treino foi pausado porque a página ficou em segundo plano ou outra janela estava na frente. As duas palavras de treino serão mostradas de novo. Continue quando quiser.",
        "The practice paused because the page was in the background or another window was in front. This practice decision is shown again. Continue when you are ready.": "O treino foi pausado porque a página ficou em segundo plano ou outra janela estava na frente. Esta decisão de treino será mostrada de novo. Continue quando quiser.",
        "The task paused because the page was in the background or another window was in front. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano ou outra janela estava na frente. Continue quando quiser.",
        // the specification's neutral continue page
        "Continue": "Continuar",
        "Run interrupted": "Rodada interrompida",
        "The page was hidden or another window came to the front while the word lists were shown. This run is saved as interrupted and is not part of the class results; the lists are not shown again.": "A página ficou oculta ou outra janela veio para a frente enquanto as listas eram mostradas. Esta rodada fica salva como interrompida e não entra no resultado da turma; as listas não serão mostradas de novo.",
        "Done. Thank you.": "Concluído. Agradecemos a sua participação."
    }),
    summary: section({
        "DRM: semantic lists and false recognition": "DRM: listas semânticas e falso reconhecimento",
        "Run interrupted: the page was hidden or another window came to the front during the word lists. This run is not evaluated and is not part of the class results.": "Rodada interrompida: a página ficou oculta ou outra janela veio para a frente durante as listas. Esta rodada não é analisada e não entra no resultado da turma.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Esta rodada repete um início anterior neste aparelho. Ela é contada à parte e não entra no resultado da turma.",
        "Your difference for the theme words (theme studied minus not studied): ": "Sua diferença nas palavras-tema (tema estudado menos não estudado): ",
        " points.": " pontos.",
        "With two theme words on each side, this value moves in steps of 50 points and is very uncertain.": "Com duas palavras-tema de cada lado, este valor muda em passos de 50 pontos e é muito incerto.",
        // the specification's sentences, verbatim
        "The comparison of the theme words is incomplete; the answers given are shown individually.": "A comparação das palavras-tema está incompleta; as respostas dadas aparecem individualmente.",
        "You did not judge either of the two theme words of the studied lists as seen.": "Você não marcou como vista nenhuma das duas palavras-tema das listas estudadas.",
        // the specification's result headings and sub-labels
        "Studied words recognised": "Palavras estudadas reconhecidas",
        "New control words judged as seen": "Palavras de controle novas marcadas como vistas",
        "Never-shown theme words judged as seen": "Palavras-tema nunca mostradas marcadas como vistas",
        "Theme studied before": "Tema estudado antes",
        "Theme not studied before": "Tema não estudado antes",
        " of ": " de ",
        "no valid answer": "nenhuma resposta válida",
        "No answer in time:": "Sem resposta a tempo:",
        " of 28": " de 28",
        "Not counted after an interruption:": "Não contadas depois de uma interrupção:",
        // the specification's resolution
        "Show the lists and test words": "Mostrar as listas e as palavras de teste",
        // an interrupted run: the lists and the four theme words, no answers
        "Show the lists and theme words": "Mostrar as listas e as palavras-tema",
        "The four theme words (marked) were never shown in a list: two belong to the lists above, two to lists you did not study.": "As quatro palavras-tema (marcadas) nunca apareceram em uma lista: duas pertencem às listas acima, duas a listas que você não estudou.",
        "List ": "Lista ",
        " · theme word ": " · palavra-tema ",
        "The four theme words (marked) were never shown in a list. Every theme word was tested once: two after their list, two without it.": "As quatro palavras-tema (marcadas) nunca apareceram em uma lista. Cada palavra-tema foi testada uma vez: duas depois da sua lista, duas sem ela.",
        "Word": "Palavra",
        "From": "Origem",
        "Your answer": "Sua resposta",
        "Theme word, never shown; list studied": "Palavra-tema, nunca mostrada; lista estudada",
        "Theme word, never shown; list not studied": "Palavra-tema, nunca mostrada; lista não estudada",
        "New (in neither list)": "Nova (em nenhuma lista)",
        "Seen": "Vi",
        "Not seen": "Não vi",
        "No answer in time": "Sem resposta a tempo",
        "Not counted (interruption)": "Não contada (interrupção)"
    })
} satisfies TaskRuntimeCopyEntry
