import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the introduction, the question, the cards and the teaching sentence
    // come from the material in the device's language
    // (repeatedPairChoicesMaterials.ts); these are the runner's own words
    instructions: section({
        "Repeated pair choices": "Escolhas repetidas entre pares",
        "First comes one question about chances. Then choose one of the two offers, “Both equally attractive” or “Skip this decision”, and confirm with “Save decision”. There is no time limit, no feedback and no going back to an earlier decision. You can take a short break between the four sections.": "Primeiro vem uma pergunta sobre as chances de ganhar. Depois, escolha uma das duas ofertas, “Ambas igualmente atraentes” ou “Pular esta decisão”, e confirme com “Salvar decisão”. Não há limite de tempo nem mensagem depois da resposta, e não é possível voltar a uma decisão anterior. Entre as quatro seções, você pode fazer uma pausa curta.",
        "One question, then 40 decisions in four sections of ten": "Uma pergunta, depois 40 decisões em quatro seções de dez",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "You compare two imagined offers several times. Each offer can pay out an amount of money once, or €0 otherwise. No money is paid out. Decide afresh for each comparison which offer you would rather have, or choose “both equally attractive”. Offers can appear again. The results appear once they are released to the whole class.": "Você vai comparar duas ofertas imaginárias várias vezes. Cada oferta pode pagar uma vez um valor em dinheiro ou, caso contrário, € 0. Nesta tarefa não se paga dinheiro nenhum. Em cada comparação, decida de novo qual oferta você preferiria ter, ou escolha “Ambas igualmente atraentes”. As ofertas podem aparecer de novo. Os resultados aparecem quando forem mostrados em sala."
    }),
    runner: section({
        // the example on the instructions page
        "Two offers per comparison": "Duas ofertas por comparação",
        // the comprehension question (its text is the material's)
        "Before the decisions: one question": "Antes das decisões: uma pergunta",
        "Save answer": "Salvar resposta",
        "Skip this question": "Pular esta pergunta",
        // the specification's answers and button
        "Both equally attractive": "Ambas igualmente atraentes",
        "Skip this decision": "Pular esta decisão",
        "Save decision": "Salvar decisão",
        // "Decision 7 of 40 · Section 1 of 4"
        "Decision ": "Decisão ",
        " of 40": " de 40",
        "Section ": "Seção ",
        " of 4": " de 4",
        // the voluntary pause between two sections
        " of 4 is complete. You can take a short break here. Continue when you are ready.": " de 4 concluída. Você pode fazer uma pausa curta aqui. Continue quando quiser.",
        "Continue": "Continuar",
        "Your decisions are saved.": "Suas decisões foram salvas.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Thank you. This run ends here; no decisions will be evaluated.": "Agradecemos a sua participação. Esta rodada termina aqui; nenhuma decisão será analisada."
    }),
    summary: section({
        "Intransitivity: repeated pair choices (after Tversky, 1969)": "Intransitividade: escolhas repetidas entre pares (baseado em Tversky, 1969)",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "A tarefa já tinha sido iniciada antes neste aparelho. Esta rodada é contada à parte e não entra nos resultados da turma.",
        "The question about chances was not solved in this run, so it ended without decisions.": "A pergunta sobre as chances de ganhar não foi resolvida; por isso, esta rodada terminou sem decisões.",
        "Decisions": "Decisões",
        "of 40 · equally attractive: ": "de 40 · igualmente atraentes: ",
        " · skipped: ": " · puladas: ",
        " · equally attractive: ": " · igualmente atraentes: ",
        "Pair directions": "Direções dos pares",
        "of 10 pairs with at least 3 of 4 answers for the same offer": "de 10 pares com pelo menos 3 de 4 respostas para a mesma oferta",
        "Checked triads": "Tríades verificadas",
        "of 10, all three directions determined": "de 10, com as três direções definidas",
        "Observed cycles": "Ciclos observados",
        "in ": "em ",
        " checked triads": " tríades verificadas",
        " checked triad": " tríade verificada",
        // no checked triad: no statement about cycles
        "no triad checked": "nenhuma tríade verificada",
        "No triad could be checked in this run: no triad has three determined pair directions. So this run allows no conclusion about cycles.": "Nesta rodada, nenhuma tríade pôde ser verificada: nenhuma tríade tem as três direções de par definidas. Por isso, esta rodada não permite nenhuma conclusão sobre ciclos.",
        "Directed cycles in your answers:": "Ciclos direcionados nas suas respostas:",
        // "L1 over L2": the terms' "A vor B"
        " over ": " preferida a ",
        "No directed cycle in the checked triads of this run.": "Nenhum ciclo direcionado nas tríades verificadas desta rodada.",
        "Your answers per pair": "Suas respostas por par",
        "Pair": "Par",
        "Your four answers": "Suas quatro respostas",
        "Direction": "Direção",
        "undetermined": "indefinida",
        // the terms of the view (after the reveal; not in the glossary, which is open while the result is held)
        "Pair direction": "Direção do par",
        "A pair has a direction when at least three of your four answers to it chose the same offer. Otherwise it stays undetermined; four answers prove no stable preference.": "Um par tem direção quando pelo menos três das suas quatro respostas a ele escolheram a mesma oferta. Caso contrário, a direção fica indefinida; quatro respostas não provam uma preferência estável.",
        "Triad": "Tríade",
        "Three of the five offers with their three pairs. A triad is checked only when all three pairs have a direction.": "Três das cinco ofertas com os seus três pares. Uma tríade só é verificada quando os três pares têm direção.",
        "Directed cycle": "Ciclo direcionado",
        "The three directions of a triad form a closed loop: A over B, B over C and C over A. Random fluctuations and indifference can produce such a pattern too.": "As três direções de uma tríade formam um ciclo fechado: A preferida a B, B preferida a C e C preferida a A. Flutuações aleatórias e indiferença também podem produzir esse padrão.",
        "These patterns describe this one run; they are neither a score nor a diagnosis.": "Esses padrões descrevem só esta rodada; não são uma pontuação nem um diagnóstico.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Repeated decisions can produce directed cycles. Random fluctuations, indifference and changing trade-offs can also produce such patterns. This short task shows descriptive choice patterns; it does not prove a stable intransitivity in any person.": "Decisões repetidas podem produzir ciclos direcionados. Flutuações aleatórias, indiferença e mudanças na forma de pesar os atributos também podem produzir esses padrões. Esta tarefa curta mostra padrões de escolha descritivos; ela não prova uma intransitividade estável em nenhuma pessoa."
    })
} satisfies TaskRuntimeCopyEntry
