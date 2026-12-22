import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the sentence for
// too little room) verbatim in its du-form; the other screens, the
// resolution, the result view and the panel are drafted (for review)
export default {
    instructions: section({
        "Cross Out the Circles": "Riscar os círculos",
        // the specification's instruction, verbatim
        "Find all circles that are open at the top and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "Encontre todos os círculos abertos em cima e toque ou clique neles. Os círculos que você marcar ficam riscados. Procure da forma mais completa que puder. Quando terminar, escolha “Concluído”. O campo termina depois de no máximo um minuto.",
        "Every new tap or click marks one circle; tapping it again does not remove the mark. In the two search fields there is no feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Cada novo toque ou clique marca um círculo; tocar de novo não desfaz a marcação. Nos dois campos de busca, você não vê se acertou. Na aula, a explicação e os resultados só aparecem quando forem mostrados para a turma.",
        "1 practice field (up to 30 s), then 2 search fields (up to 60 s each)": "1 campo de treino (até 30 s), depois 2 campos de busca (até 60 s cada)",
        // v0.20.9: the closed set (the specification's instruction with its own target) and the wide field
        "Find all closed circles (circles without a gap) and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "Encontre todos os círculos fechados (círculos sem abertura) e toque ou clique neles. Os círculos que você marcar ficam riscados. Procure da forma mais completa que puder. Quando terminar, escolha “Concluído”. O campo termina depois de no máximo um minuto.",
        "The search fields are wide. If you use a phone, turn it to landscape.": "Os campos de busca são largos. Se estiver no celular, gire para a horizontal."
    }),
    runner: section({
        // the preview on the instructions page
        "Target: open at the top": "Alvo: aberto em cima",
        "Target: closed": "Alvo: fechado",
        "Not a target": "Não é alvo",
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "Para esta tarefa, você precisa de um mouse, um touchpad, uma caneta ou uma tela sensível ao toque.",
        "First a practice field with 12 circles (up to 30 s), then two search fields with 60 circles each (up to 60 s each). Every circle you tap or click stays crossed out.": "Primeiro, um campo de treino com 12 círculos (até 30 s); depois, dois campos de busca com 60 círculos cada (até 60 s cada). Cada círculo em que você tocar ou clicar fica riscado.",
        // the specification's sentence for too little room, verbatim
        "The whole search field must be visible. Enlarge the window or turn your device.": "O campo de busca inteiro precisa estar visível. Aumente a janela ou gire o aparelho.",
        // v0.20.9: the closed set's target on the start screen; the wide field in a window higher than wide
        "The targets are the closed circles, the circles without a gap.": "Os alvos são os círculos fechados, ou seja, os círculos sem abertura.",
        "The wide search field needs more width. Widen the window or turn your device to landscape.": "O campo de busca largo precisa de mais espaço na horizontal. Alargue a janela ou gire o aparelho para a horizontal.",
        "Start practice": "Começar o treino",
        "Skip task": "Pular a tarefa",
        // the field
        "Practice": "Treino",
        "Field ": "Campo ",
        " of 2": " de 2",
        "Done": "Concluído",
        "Search field": "Campo de busca",
        "The time for this field is up.": "O tempo deste campo acabou.",
        // the practice resolution
        "Resolution of the practice field": "Solução do campo de treino",
        " of 4 targets found": " de 4 alvos encontrados",
        "target found": "alvo encontrado",
        "target left out": "alvo omitido",
        "circle marked without a target": "círculo marcado sem ser alvo",
        "Continue": "Continuar",
        // the screens
        "Now two search fields follow, without feedback. Choose “Done” when you are finished; after 60 seconds a field ends by itself.": "Agora vêm dois campos de busca, sem mostrar se você acertou. Escolha “Concluído” quando terminar; depois de 60 segundos, o campo termina sozinho.",
        "Start": "Começar",
        "Short break – about 5 seconds are recommended. Continue when you are ready.": "Pausa curta: recomendamos cerca de 5 segundos. Continue quando quiser.",
        "Recommended pause: ": "Pausa recomendada: ",
        "The practice field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). The task goes on without the resolution.": "O campo de treino foi interrompido por falha técnica (a página ficou em segundo plano, ou a janela, o zoom ou a orientação mudou). A tarefa continua sem a solução.",
        "This field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). It is not replaced.": "Este campo foi interrompido por falha técnica (a página ficou em segundo plano, ou a janela, o zoom ou a orientação mudou). Ele não é substituído.",
        "Done. Thank you.": "Concluído. Agradecemos a sua participação."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Row 3, column 4: marked") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        "Cancellation task: visualizing search paths": "Tarefa de cancelamento: visualizar trajetos de busca",
        "You skipped the task. Your participation is counted.": "Você pulou a tarefa. Sua participação foi registrada.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "A tarefa já tinha sido iniciada antes neste aparelho. Esta rodada é contada à parte e não entra nos resultados da turma.",
        "Your hit share over both fields:": "Nos dois campos, você encontrou",
        "% of the targets (both fields with equal weight).": "% dos alvos (os dois campos com o mesmo peso).",
        "Only one field ended regularly. Its hit share:": "Só um campo terminou normalmente. Nele, você encontrou",
        "% of the 20 targets of that field. A summary over both fields needs two regularly ended fields.": "% dos 20 alvos. Um resumo dos dois campos exige dois campos terminados normalmente.",
        "No field ended regularly, so there is no result for this run.": "Nenhum campo terminou normalmente; por isso, não há resultado para esta rodada.",
        "You left out no target in either field. That is common in this task (a ceiling effect); what stays informative is the order of your selections.": "Você não omitiu nenhum alvo em nenhum dos dois campos. Isso é comum nesta tarefa (um efeito teto); o que continua informativo é a ordem das suas seleções.",
        // v0.20.9: the closed set's false marks by gap
        "Circles you marked without a target:": "Círculos marcados sem ser alvo:",
        "open on the left,": "abertos à esquerda,",
        "open on the right.": "abertos à direita.",
        "The selection path shows the order of your selections, not your eye movements. These self-made fields are not a clinical test.": "O trajeto das seleções mostra a ordem das suas seleções, não os movimentos dos seus olhos. Estes campos, criados para este app, não são um teste clínico.",
        "Show larger": "Mostrar maior",
        "Show smaller": "Mostrar menor",
        // the legend of the path
        "first selection of a target": "primeira seleção de um alvo",
        "circle marked without a target": "círculo marcado sem ser alvo",
        "revisit": "revisita",
        "target left out": "alvo omitido",
        // one field
        "Field ": "Campo ",
        "This field was not reached.": "Este campo não foi alcançado.",
        "This field was interrupted for technical reasons and is not evaluated.": "Este campo foi interrompido por falha técnica e não é avaliado.",
        "Targets found": "Alvos encontrados",
        "of 20": "de 20",
        "Targets left out": "Alvos omitidos",
        "left ": "à esquerda ",
        " · right ": " · à direita ",
        "Side measure": "Índice lateral",
        "left out on the left − on the right": "omitidos à esquerda − à direita",
        "Marked without a target": "Marcações erradas",
        "of 40": "de 40",
        "Revisits": "Revisitas",
        "immediately ": "imediatas ",
        " · later ": " · tardias ",
        "Presses beside the circles": "Toques fora dos círculos",
        "Time": "Tempo",
        "ended with “Done”": "encerrado com “Concluído”",
        "ended after 60 s (no time to completion)": "encerrado após 60 s (sem tempo de conclusão)",
        "First search side": "Lado inicial da busca",
        "left": "esquerda",
        "right": "direita",
        "not determinable": "indeterminado",
        // the playback of the path
        "Step back": "Voltar um passo",
        "Step forward": "Avançar um passo",
        "Play": "Reproduzir",
        "Pause": "Pausar",
        "Show all": "Mostrar tudo",
        "Step ": "Passo ",
        " of ": " de ",
        "Further presses not in the record:": "Outros toques sem registro:",
        "All steps as a list": "Todos os passos em lista",
        "Row ": "Linha ",
        ", column ": ", coluna ",
        "target, first selection": "alvo, primeira seleção",
        "no target, marked": "não é alvo, marcado",
        "revisit (immediately)": "revisita (imediata)",
        "revisit (later)": "revisita (tardia)",
        "beside the circles": "fora dos círculos",
        // the panel "Cell map and search paths" (after the reveal)
        "No complete search fields yet.": "Ainda não há campos de busca completos.",
        "Cell map": "Mapa da grade",
        // the cell map's table for screen readers ("Row " stands above)
        "Column ": "Coluna ",
        "no target": "sem alvo",
        "For this summary, two regularly ended fields per person are needed.": "Este resumo exige dois campos terminados normalmente por pessoa.",
        "Share of the targets found at each grid position (%), over both fields of the persons with two regularly ended fields; n = the targets that stood there. Empty positions held no target.": "Proporção de alvos encontrados em cada posição da grade (%), nos dois campos das pessoas com dois campos terminados normalmente; n = número de alvos que estavam nessa posição. As posições vazias não tinham alvo.",
        "Search paths (anonymous)": "Trajetos de busca (anônimos)",
        "Single search paths are offered from 3 persons with a regularly ended field.": "Os trajetos de busca individuais ficam disponíveis a partir de 3 pessoas com um campo terminado normalmente.",
        // the choice of a path: the letters in a list, "Choose" first
        "Search path": "Trajeto de busca",
        "Choose": "Escolher",
        "Choose a search path to show it. Nothing is shown before.": "Escolha um trajeto de busca; só então ele aparece.",
        "This field did not end regularly.": "Este campo não terminou normalmente.",
        "The selection path shows the order of the selections, not eye movements.": "O trajeto das seleções mostra a ordem das seleções, não os movimentos dos olhos.",
        // more than 60 persons (or very long logs): the paths beyond the cap
        "Not offered (the list is capped): ": "Não exibidos (a lista tem limite): "
    })
} satisfies TaskRuntimeCopyEntry
