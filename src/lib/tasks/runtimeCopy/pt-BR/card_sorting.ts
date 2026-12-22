import { section, type TaskRuntimeCopyEntry } from "../types"

// The card descriptions for screen readers (aria-labels of the key cards,
// the card to sort and the preview) are English sentences assembled in
// cardSortingLogic.ts; since v0.23 their German comes from the substring
// pairs of the runner below (cardSortingLogic.ts applies them for German, the
// DOM rewrite for a further language): one pair per description, because
// gender and plural depend on the whole phrase, and one per frame
export default {
    instructions: section({
        "Card Sorting": "Classificação de cartas",
        "Four key cards lie in a row. Below them, one new card appears at a time.": "Há quatro cartas-chave em fila. Abaixo delas aparece uma carta nova de cada vez.",
        "Put each new card on the key card where you think it belongs.": "Coloque cada carta nova na carta-chave com que, na sua opinião, ela combina.",
        "We cannot tell you how to match the cards. After each card you only see whether you were right or wrong. Use that to get as many cards right as possible.": "Não podemos dizer como combinar as cartas. Depois de cada carta, você só vê se acertou ou errou. Use isso para acertar o maior número possível de cartas.",
        "Tap the key card.": "Toque na carta-chave.",
        "Click the key card or press 1–4.": "Clique na carta-chave ou pressione 1–4.",
        "Take your time: only correct sorting counts, not speed.": "Sem pressa: só conta classificar certo, não a velocidade.",
        "If you do not answer for ": "Se você não responder em ",
        " seconds, the next card appears.": " segundos, aparece a próxima carta.",
        "In the practice round every card is identical to one key card. Put it on its twin.": "No treino, cada carta é idêntica a uma das cartas-chave. Coloque cada uma sobre a carta igual.",
        "At most ": "No máximo ",
        " cards. The task ends on its own.": " cartas. A tarefa termina sozinha."
    }),
    runner: section(
        {
            "Key cards": "Cartas-chave",
            // the instructions say "richtig oder falsch"; the shared entry
            // (practice feedback of other tasks) says "Korrekt"
            "Correct": "Certo",
            "Wrong": "Errado",
            "No response": "Sem resposta"
        },
        {
            // the frames: "Key card 2: two green stars", "Card to sort: one
            // red triangle", "Example: key cards one red triangle, two green
            // stars, three yellow crosses, four blue circles; card to sort:
            // two red circles" (the list joined with ", ")
            "Key card ": "Carta-chave ",
            "Card to sort: ": "Carta a classificar: ",
            "Example: key cards ": "Exemplo: cartas-chave ",
            "; card to sort: ": "; carta a classificar: ",
            // every card: number, colour and shape
            "one red triangle": "um triângulo vermelho",
            "two red triangles": "dois triângulos vermelhos",
            "three red triangles": "três triângulos vermelhos",
            "four red triangles": "quatro triângulos vermelhos",
            "one green triangle": "um triângulo verde",
            "two green triangles": "dois triângulos verdes",
            "three green triangles": "três triângulos verdes",
            "four green triangles": "quatro triângulos verdes",
            "one yellow triangle": "um triângulo amarelo",
            "two yellow triangles": "dois triângulos amarelos",
            "three yellow triangles": "três triângulos amarelos",
            "four yellow triangles": "quatro triângulos amarelos",
            "one blue triangle": "um triângulo azul",
            "two blue triangles": "dois triângulos azuis",
            "three blue triangles": "três triângulos azuis",
            "four blue triangles": "quatro triângulos azuis",
            "one red star": "uma estrela vermelha",
            "two red stars": "duas estrelas vermelhas",
            "three red stars": "três estrelas vermelhas",
            "four red stars": "quatro estrelas vermelhas",
            "one green star": "uma estrela verde",
            "two green stars": "duas estrelas verdes",
            "three green stars": "três estrelas verdes",
            "four green stars": "quatro estrelas verdes",
            "one yellow star": "uma estrela amarela",
            "two yellow stars": "duas estrelas amarelas",
            "three yellow stars": "três estrelas amarelas",
            "four yellow stars": "quatro estrelas amarelas",
            "one blue star": "uma estrela azul",
            "two blue stars": "duas estrelas azuis",
            "three blue stars": "três estrelas azuis",
            "four blue stars": "quatro estrelas azuis",
            "one red cross": "uma cruz vermelha",
            "two red crosses": "duas cruzes vermelhas",
            "three red crosses": "três cruzes vermelhas",
            "four red crosses": "quatro cruzes vermelhas",
            "one green cross": "uma cruz verde",
            "two green crosses": "duas cruzes verdes",
            "three green crosses": "três cruzes verdes",
            "four green crosses": "quatro cruzes verdes",
            "one yellow cross": "uma cruz amarela",
            "two yellow crosses": "duas cruzes amarelas",
            "three yellow crosses": "três cruzes amarelas",
            "four yellow crosses": "quatro cruzes amarelas",
            "one blue cross": "uma cruz azul",
            "two blue crosses": "duas cruzes azuis",
            "three blue crosses": "três cruzes azuis",
            "four blue crosses": "quatro cruzes azuis",
            "one red circle": "um círculo vermelho",
            "two red circles": "dois círculos vermelhos",
            "three red circles": "três círculos vermelhos",
            "four red circles": "quatro círculos vermelhos",
            "one green circle": "um círculo verde",
            "two green circles": "dois círculos verdes",
            "three green circles": "três círculos verdes",
            "four green circles": "quatro círculos verdes",
            "one yellow circle": "um círculo amarelo",
            "two yellow circles": "dois círculos amarelos",
            "three yellow circles": "três círculos amarelos",
            "four yellow circles": "quatro círculos amarelos",
            "one blue circle": "um círculo azul",
            "two blue circles": "dois círculos azuis",
            "three blue circles": "três círculos azuis",
            "four blue circles": "quatro círculos azuis"
        }
    ),
    summary: section({
        "Total Errors": "Total de erros",
        // the label before the count ("No response: 3"; the colon is part of the text)
        "No response: ": "Sem resposta: ",
        "Perseverative Errors": "Erros perseverativos",
        "kept to a wrong rule": "manteve uma regra errada",
        "Categories Completed": "Categorias concluídas",
        "Cards to 1st Category": "Cartas até a 1ª categoria",
        "Lost the Rule": "Regra perdida",
        "error after a correct run": "erro após uma sequência certa",
        "Cards Shown": "Cartas mostradas",
        "Errors per Category": "Erros por categoria",
        "Color": "Cor",
        "Shape": "Forma",
        "Number": "Número",
        "Completed categories only.": "Só categorias concluídas.",
        // results of version 1.0
        "Perseverative": "Perseverativos"
    })
} satisfies TaskRuntimeCopyEntry
