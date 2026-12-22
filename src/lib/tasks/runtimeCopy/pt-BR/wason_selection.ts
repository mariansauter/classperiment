import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the problems, the cards, the closing question, the result and the
    // panel come from the material in the device's language
    // (wasonSelectionMaterials.ts); these are the instructions and the
    // preview, verbatim from the specification (lower-case du)
    instructions: section({
        "Four cards, one rule": "Quatro cartas, uma regra",
        "You will see four cards and a rule, twice. Each time, think about which cards you would have to turn over to check the rule, and select exactly those. There is no time limit. Please work on your own, without searching the internet, and talk to others about it only after the shared explanation. Please stay on this page until you have finished. A short question follows at the end.": "Você vai ver duas vezes quatro cartas e uma regra. Em cada vez, pense em quais cartas você teria de virar para verificar a regra e escolha exatamente essas. Não há limite de tempo. Faça a tarefa por conta própria, sem pesquisar na internet, e só converse com outras pessoas sobre ela depois da explicação para a turma. Fique nesta página até terminar. No fim, há uma pergunta curta.",
        "How to answer": "Como responder",
        "Tap or click the cards you want to select, then save your selection. You can deselect a card before saving.": "Toque ou clique nas cartas que quer escolher e depois salve a escolha. Antes de salvar, você pode desmarcar uma carta.",
        "Problems: 2 and one short question": "Problemas: 2 e uma pergunta curta"
    }),
    // the preview on the instructions page
    runner: section({
        "Two rules, four cards each": "Duas regras, quatro cartas cada",
        // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
        "Problem 1 of 2": "Problema 1 de 2",
        "Problem 2 of 2": "Problema 2 de 2",
        "Tap or click a card to select it. Tap or click it again to deselect it.": "Toque ou clique numa carta para marcar. Toque ou clique de novo para desmarcar.",
        "No card selected yet.": "Nenhuma carta marcada ainda.",
        "selected": "marcada",
        "Save selection": "Salvar escolha",
        "Skip this question": "Pular esta pergunta",
        "One last question": "Uma última pergunta",
        "Save answer": "Salvar resposta",
        "Your answers have been saved.": "Suas respostas foram salvas."
    }, {
        "Selected: ": "Escolha: ",
        "Card: ": "Carta: ",
        "Card ": "Carta "
    }),
    // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
    summary: section({
        "Letter rule": "Regra das letras",
        "Drinks rule": "Regra das bebidas",
        "Problem 1: letter rule": "Problema 1: regra das letras",
        "Problem 2: drinks rule": "Problema 2: regra das bebidas",
        "Must be turned over": "É preciso virar",
        "if there is an odd number on the back, the rule is broken.": "se houver um número ímpar no verso, a regra é violada.",
        "Not needed": "Não é preciso virar",
        "the rule says nothing about cards with a consonant.": "a regra não diz nada sobre cartas com consoante.",
        "even a consonant behind the 4 does not break the rule.": "nem mesmo uma consoante no verso do 4 viola a regra.",
        "if there is a vowel on the back, the rule is broken.": "se houver uma vogal no verso, a regra é violada.",
        "if the person is under 18, the rule is broken.": "se a pessoa tiver menos de 18 anos, a regra é violada.",
        "someone who is not drinking beer cannot break this rule.": "quem não está bebendo cerveja não tem como violar esta regra.",
        "at 25 the person never breaks the rule, whatever they drink.": "com 25 anos, a pessoa nunca viola a regra, beba o que beber.",
        "if the person is drinking beer, the rule is broken.": "se a pessoa estiver bebendo cerveja, a regra é violada.",
        "Wason selection task": "Tarefa de seleção de Wason",
        "You chose it.": "Você escolheu esta carta.",
        "You did not choose it.": "Você não escolheu esta carta.",
        "Matches the solution: yes": "Corresponde à solução: sim",
        "Matches the solution: no": "Corresponde à solução: não",
        "You skipped this question.": "Você pulou esta pergunta.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during the problem.": "Esta resposta não entra nos resultados da turma porque, durante o problema, você saiu da página ou a tela ficou bloqueada por um bom tempo.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during problem 1.": "Esta resposta não entra nos resultados da turma porque, durante o problema 1, você saiu da página ou a tela ficou bloqueada por um bom tempo.",
        "Your answer on prior knowledge: ": "Sua resposta sobre conhecimento prévio: ",
        "Yes": "Sim",
        "No": "Não",
        "Not sure": "Não tenho certeza",
        "skipped": "pulada",
        "Which cards can break the rule?": "Quais cartas podem violar a regra?",
        "Show solution": "Mostrar a solução",
        "Hide solution": "Ocultar a solução",
        "Both rules have the same if-then form: if p, then q. Such a rule is broken only by a card with p on one side and not-q on the other. The drinks rule is also an obligation: the search is for rule breakers.": "As duas regras têm a mesma forma se-então: se p, então q. Uma regra assim só é violada por uma carta com p de um lado e não-q do outro. A regra das bebidas é, além disso, uma obrigação: procura-se quem quebra a regra."
    }, {
        "Card: ": "Carta: ",
        "Card ": "Carta ",
        "Your selection: ": "Sua escolha: ",
        " · Needed: ": " · Necessárias: "
    })
} satisfies TaskRuntimeCopyEntry
