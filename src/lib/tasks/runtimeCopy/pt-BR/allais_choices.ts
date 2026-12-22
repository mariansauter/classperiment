import { section, type TaskRuntimeCopyEntry } from "../types"

// Allais choices (v0.17.2): every text of the runner, the result view and
// the projector panel comes from the locale's material
// (allaisChoicesMaterials.ts); only the instructions and the preview
// are English JSX
export default {
    instructions: section({
        "Two choices": "Duas escolhas",
        // the specification's introduction, verbatim (lower-case du)
        "You compare two imagined prize offers, twice. Imagine that exactly one of the offers would be played out once for you. There is no participation fee and there are no losses; in fact, no money is paid out in this task. Each time, choose the offer you would rather have. You can also say that both are equally attractive. The explanation and the class results appear once they are released to the whole class.": "Você vai comparar duas ofertas de prêmio imaginárias, duas vezes. Imagine que o sorteio de exatamente uma das ofertas seria feito uma única vez para você. Não há taxa de participação nem perdas; na verdade, nesta tarefa não se paga dinheiro nenhum. Em cada comparação, escolha a oferta que você preferiria ter. Você também pode indicar que as duas são igualmente atraentes. A explicação e os resultados da turma aparecem quando forem mostrados em sala.",
        "How to respond": "Como responder",
        "First one short question on chances, then two decisions. Choose an offer or one of the two other answers, then save.": "Primeiro, uma pergunta curta sobre as chances de ganhar; depois, duas decisões. Escolha uma oferta ou uma das outras duas respostas e depois salve.",
        "Total decisions: 2": "Total de decisões: 2"
    }),
    // the preview on the instructions page
    runner: section({
        "Offer": "Oferta",
        "One question, then two decisions": "Uma pergunta, depois duas decisões",
        // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
        "Before the decisions: one question": "Antes das decisões: uma pergunta",
        "Confirm answer": "Confirmar resposta",
        "Skip the question": "Pular a pergunta",
        "Thank you. This run ends here; no decisions will be evaluated.": "Agradecemos a sua participação. Esta rodada termina aqui; nenhuma decisão será analisada.",
        "Decision 1 of 2": "Decisão 1 de 2",
        "Decision 2 of 2": "Decisão 2 de 2",
        "Offer A": "Oferta A",
        "Offer B": "Oferta B",
        "Offer C": "Oferta C",
        "Offer D": "Oferta D",
        "Skip this decision": "Pular esta decisão",
        "Save decision": "Salvar decisão",
        "Your decisions are saved.": "Suas decisões foram salvas.",
        // the note under the offers (v0.23)
        "All figures refer to a single draw.": "Todos os valores se referem a um único sorteio."
    }),
    // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
    summary: section({
        "Offer A": "Oferta A",
        "Offer B": "Oferta B",
        "Offer C": "Oferta C",
        "Offer D": "Oferta D",
        "Allais paradox: two lottery choices": "Paradoxo de Allais: duas escolhas entre loterias",
        "This run ended after the question before the decisions; no decisions were recorded. The resolution of the two decisions follows.": "Esta rodada terminou na pergunta antes das decisões; nenhuma decisão foi registrada. A seguir vem a solução das duas decisões.",
        "Your two choices": "Suas duas escolhas",
        "Decision between A and B": "Decisão entre A e B",
        "Decision between C and D": "Decisão entre C e D",
        "Both equally attractive": "Ambas igualmente atraentes",
        "You skipped this decision": "Você pulou esta decisão",
        "Your combination": "Sua combinação",
        "A and C": "A e C",
        "A and D": "A e D",
        "A and both equally attractive (C or D)": "A e ambas igualmente atraentes (C ou D)",
        "A and skipped (C or D)": "A e pulada (C ou D)",
        "B and C": "B e C",
        "B and D": "B e D",
        "B and both equally attractive (C or D)": "B e ambas igualmente atraentes (C ou D)",
        "B and skipped (C or D)": "B e pulada (C ou D)",
        "both equally attractive (A or B) and C": "Ambas igualmente atraentes (A ou B) e C",
        "both equally attractive (A or B) and D": "Ambas igualmente atraentes (A ou B) e D",
        "both equally attractive (A or B) and both equally attractive (C or D)": "Ambas igualmente atraentes (A ou B) e ambas igualmente atraentes (C ou D)",
        "both equally attractive (A or B) and skipped (C or D)": "Ambas igualmente atraentes (A ou B) e pulada (C ou D)",
        "skipped (A or B) and C": "Pulada (A ou B) e C",
        "skipped (A or B) and D": "Pulada (A ou B) e D",
        "skipped (A or B) and both equally attractive (C or D)": "Pulada (A ou B) e ambas igualmente atraentes (C ou D)",
        "skipped (A or B) and skipped (C or D)": "Pulada (A ou B) e pulada (C ou D)",
        "There is no right or wrong answer here, and two answers say nothing general about how reasonable someone is.": "Aqui não há resposta certa ou errada, e duas respostas não dizem nada de geral sobre o quanto uma pessoa é sensata.",
        "Resolution: the same 100 cases": "Solução: os mesmos 100 casos",
        "Think of the 100 equally likely cases of each offer as numbered 1 to 100. Each column shows what an offer pays in these cases.": "Pense nos 100 casos igualmente prováveis de cada oferta como numerados de 1 a 100. Cada coluna mostra quanto uma oferta paga nesses casos.",
        "Choice between A and B": "Escolha entre A e B",
        "Choice between C and D": "Escolha entre C e D",
        "Cases 1–89 give €1,000,000 with A and with B, and €0 with C and with D.": "Os casos 1–89 dão € 1.000.000 com A e com B, e € 0 com C e com D.",
        "Cases 90–99 give €1,000,000 with A and with C, and €5,000,000 with B and with D.": "Os casos 90–99 dão € 1.000.000 com A e com C, e € 5.000.000 com B e com D.",
        "Case 100 gives €1,000,000 with A and with C, and €0 with B and with D.": "O caso 100 dá € 1.000.000 com A e com C, e € 0 com B e com D.",
        "This makes the common change visible: the choice between C and D arises from the choice between A and B by changing the same cases 1–89 from €1,000,000 to €0 in both offers. In cases 90–100, A and C are the same, and so are B and D.": "Assim a mudança comum fica visível: a escolha entre C e D surge da escolha entre A e B quando os mesmos casos 1–89 passam de € 1.000.000 para € 0 nas duas ofertas. Nos casos 90–100, A e C são iguais, e B e D também.",
        "With strict preferences, the classic pattern A and D, like the reverse switch B and C, reverses the ranking under the same common change; that is what the independence axiom of expected utility theory rules out.": "Com preferências estritas, o padrão clássico A e D, assim como a troca inversa B e C, inverte a ordem de preferência sob a mesma mudança comum; é exatamente isso que o axioma da independência da teoria da utilidade esperada exclui.",
        "Show the expected money values": "Mostrar os valores monetários esperados",
        "Hide the expected money values": "Ocultar os valores monetários esperados",
        "Expected money values": "Valores monetários esperados",
        "The expected money value weights every amount by its chance and adds the results.": "O valor monetário esperado pondera cada quantia pela sua chance e soma os resultados.",
        "For example B: 0.89 × €1,000,000 + 0.10 × €5,000,000 + 0.01 × €0 = €1,390,000.": "Por exemplo, B: 0,89 × € 1.000.000 + 0,10 × € 5.000.000 + 0,01 × € 0 = € 1.390.000.",
        "A higher expected money value does not make an offer the right choice that everyone must make. Expected utility theory weights the utility of the amounts, and with a curved utility function, preferring the sure €1,000,000 can be consistent with it.": "Um valor monetário esperado mais alto não faz de uma oferta a escolha certa que todo mundo deve fazer. A teoria da utilidade esperada pondera a utilidade das quantias e, com uma função de utilidade curva, preferir os € 1.000.000 garantidos pode ser coerente com ela.",
        "Cases 1–89": "Casos 1–89",
        "Cases 90–99": "Casos 90–99",
        "Case 100": "Caso 100"
    })
} satisfies TaskRuntimeCopyEntry
