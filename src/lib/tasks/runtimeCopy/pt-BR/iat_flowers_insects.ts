import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word or a category label of the material
// (iatMaterials.ts): they render through these tables too
// (tests/iat.test.ts). The German sentences are the specification's, in
// its du-form.
export default {
    instructions: section({
        "Sorting words": "Separar palavras",
        "Sort words using the two response sides. The category labels at the top tell you which side to use. Respond as quickly and accurately as possible. If a cross appears, correct your response to continue. Check the instructions when categories change. There are seven sections. In a classroom session, the explanation and results appear after the instructor releases them.": "Classifique cada palavra respondendo do lado esquerdo ou do direito. Os nomes das categorias no alto da tela mostram qual lado usar. Responda o mais rápido possível, tentando não errar. Se aparecer um X, corrija a resposta para continuar. Quando as categorias mudarem, leia as instruções com atenção. São sete seções. Em uma sessão em sala, a explicação e os resultados aparecem quando forem mostrados para toda a turma.",
        // shown on English pages only (the German introduction names the keys)
        "Use F for the left side and J for the right side, or the two side buttons on a touch screen.": "Use F para o lado esquerdo e J para o lado direito ou, numa tela de toque, os dois botões laterais.",
        "Total trials: 190 in 7 sections": "Total de tentativas: 190 em 7 seções"
    }),
    runner: section({
        "For this task, every word belongs to exactly one of these categories. Always sort the words according to this assignment.": "Nesta tarefa, cada palavra pertence a exatamente uma destas categorias. Classifique as palavras sempre de acordo com essa distribuição.",
        "Start the first section": "Começar a primeira seção",
        "Back to the section": "Voltar para a seção",
        "End run": "Encerrar a rodada",
        "End the run now? Your answers so far are saved, but without all seven sections there is no D score.": "Encerrar a rodada agora? Suas respostas até aqui ficam salvas, mas sem as sete seções completas não há escore D.",
        "Continue the task": "Continuar a tarefa",
        "Yes, end the run": "Sim, encerrar a rodada",
        "The sides for Blumen and Insekten are now swapped. Angenehm and Unangenehm keep their sides.": "Agora Blumen e Insekten trocam de lado. Angenehm e Unangenehm continuam onde estavam.",
        "The sides for Flores and Insetos are now swapped. Agradável and Desagradável keep their sides.": "Agora Flores e Insetos trocam de lado. Agradável e Desagradável continuam onde estavam.",
        "When you are ready, start section 1 of 7.": "Quando quiser, comece a seção 1 de 7.",
        "When you are ready, start section 2 of 7.": "Quando quiser, comece a seção 2 de 7.",
        "When you are ready, start section 3 of 7.": "Quando quiser, comece a seção 3 de 7.",
        "When you are ready, start section 4 of 7.": "Quando quiser, comece a seção 4 de 7.",
        "When you are ready, start section 5 of 7.": "Quando quiser, comece a seção 5 de 7.",
        "When you are ready, start section 6 of 7.": "Quando quiser, comece a seção 6 de 7.",
        "When you are ready, start section 7 of 7.": "Quando quiser, comece a seção 7 de 7.",
        "Start section 1": "Começar a seção 1",
        "Start section 2": "Começar a seção 2",
        "Start section 3": "Começar a seção 3",
        "Start section 4": "Começar a seção 4",
        "Start section 5": "Começar a seção 5",
        "Start section 6": "Começar a seção 6",
        "Start section 7": "Começar a seção 7",
        "Show the category overview": "Mostrar o resumo das categorias",
        "Section ": "Seção ",
        " of 7": " de 7",
        " of ": " de ",
        "Please sort the word to one of the two sides.": "Escolha um dos dois lados para classificar a palavra.",
        "Wrong side": "Lado errado",
        // a phone turned upright mid-run (the rotate overlay covered the task)
        "The task paused because the phone was turned upright. This word is not counted. Continue when you are ready.": "A tarefa foi pausada porque o celular foi virado para a vertical. Esta palavra não conta. Continue quando quiser.",
        "The task paused because the phone was turned upright. Continue when you are ready.": "A tarefa foi pausada porque o celular foi virado para a vertical. Continue quando quiser.",
        "The task paused because the page was in the background or not in focus. This word is not counted. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano ou fora de foco. Esta palavra não conta. Continue quando quiser.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano ou fora de foco. Continue quando quiser.",
        "Continue": "Continuar",
        "Done. Thank you.": "Concluído. Agradecemos a sua participação."
    }),
    summary: section({
        "IAT: flowers and insects": "TAI: flores e insetos",
        "Your observed D score is ": "Seu escore D observado é ",
        ". In this task, positive values mean faster answers for flowers + pleasant; negative values mean faster answers for insects + pleasant. The result can vary between runs.": ". Nesta tarefa, valores positivos significam respostas mais rápidas para flores + agradável; valores negativos, respostas mais rápidas para insetos + agradável. O resultado pode variar de uma rodada para outra.",
        "No D score could be computed for your run:": "Não foi possível calcular um escore D para a sua rodada:",
        "The run was ended early.": "A rodada foi encerrada antes do fim.",
        "Too few usable answers after an interruption.": "Poucas respostas aproveitáveis depois de uma interrupção.",
        "Too few usable answers because some answers took longer than 10 seconds.": "Poucas respostas aproveitáveis, porque algumas levaram mais de 10 segundos.",
        "Too many answers were faster than 300 ms.": "Muitas respostas foram mais rápidas que 300 ms.",
        "Too few usable answers in at least one combined section.": "Poucas respostas aproveitáveis em pelo menos uma seção combinada.",
        "The answer times showed no measurable spread.": "Os tempos de resposta não mostraram variação mensurável.",
        "Your participation is counted.": "Sua participação foi contabilizada.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Esta rodada repete um início anterior neste aparelho. Ela é contada à parte e não entra no resultado da turma.",
        "D score": "Escore D",
        "positive: faster for flowers + pleasant": "positivo: mais rápido em flores + agradável",
        "Time A: flowers + pleasant": "Tempo A: flores + agradável",
        "Time B: insects + pleasant": "Tempo B: insetos + agradável",
        "mean, incl. error correction": "média, incluindo o tempo de correção",
        "First answer wrong, A": "Primeira resposta errada, A",
        "First answer wrong, B": "Primeira resposta errada, B",
        "of the valid trials": "das tentativas válidas",
        "Usable answers": "Respostas aproveitáveis",
        "of 120 in sections 3, 4, 6 and 7": "de 120 nas seções 3, 4, 6 e 7",
        "Your start: insects + pleasant together in sections 3 and 4.": "Seu início: insetos + agradável juntos nas seções 3 e 4.",
        "Your start: flowers + pleasant together in sections 3 and 4.": "Seu início: flores + agradável juntos nas seções 3 e 4.",
        "Times run from the appearance of a word to the correct answer, including the correction after a cross. Answers over 10 s and technically invalid trials are not used.": "Os tempos vão do aparecimento de uma palavra até a resposta certa, incluindo a correção depois de um X. Respostas acima de 10 s e tentativas inválidas por falha técnica não são usadas."
    })
} satisfies TaskRuntimeCopyEntry
