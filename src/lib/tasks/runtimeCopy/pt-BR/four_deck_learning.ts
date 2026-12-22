import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction and its
// addition, the pause line, the end sentence, the empty text, the type
// names, the table headers) in lower-case du; the rest drafted for
// review. The decks carry no words; numbers are formatted by the page.
export default {
    instructions: section({
        // the specification's neutral title
        "Four Decks": "Quatro baralhos",
        // the specification's instruction, verbatim
        "You start with 2,000 points. Choose one of the four decks 100 times. Each draw brings points and can also cost points. Try to have as many points as possible at the end. On every draw you can freely decide which deck you choose.": "Você começa com 2.000 pontos. Escolha 100 vezes um dos quatro baralhos. Cada carta dá pontos e também pode custar pontos. Tente terminar com o máximo de pontos possível. A cada carta, você decide livremente de qual baralho tirar.",
        // the specification's addition, verbatim
        "The points are hypothetical. A low score has no consequences. The four decks stay available; their rules do not change during your participation.": "Os pontos são hipotéticos. Uma pontuação baixa não tem nenhuma consequência. Os quatro baralhos continuam disponíveis; as regras deles não mudam durante a sua participação.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also tap or click a deck. After each choice you first see the gain, then the whole result with your new score.": "As teclas F, G, H e J escolhem os baralhos 1 a 4, da esquerda para a direita; você também pode tocar ou clicar num baralho. Depois de cada escolha, você vê primeiro o ganho e depois o resultado completo, com a sua nova pontuação.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Na aula, a explicação e os resultados só aparecem quando forem mostrados para a turma.",
        "2 practice draws, then 100 decisions; about 8–12 minutes, longer at your own pace": "2 cartas de treino, depois 100 decisões; cerca de 8 a 12 minutos, ou mais, no seu ritmo"
    }),
    runner: section({
        // the progress ("Entscheidung 17 von 100") and the score; also the example screen
        "Decision ": "Decisão ",
        " of 100": " de 100",
        "Score ": "Pontuação ",
        // the start screen
        "First, two practice draws from a separate practice deck. They are not scored.": "Primeiro, duas cartas de treino, de um baralho de treino separado. Elas não contam.",
        "In the practice, F, G, H or J or a click on the practice deck draws a card.": "No treino, pressione F, G, H ou J ou clique no baralho de treino para tirar uma carta.",
        "In the practice, tap the practice deck.": "No treino, toque no baralho de treino.",
        "Start two practice draws": "Tirar duas cartas de treino",
        // after a reload
        "Your decisions so far are saved. The task continues where you left off.": "Suas decisões até aqui estão salvas. A tarefa continua de onde você parou.",
        // the practice
        "Practice draw ": "Carta de treino ",
        " of 2": " de 2",
        "Practice score ": "Pontuação do treino ",
        "Practice": "Treino",
        "Practice deck": "Baralho de treino",
        // a deck's name for screen readers ("Stapel 2")
        "Deck ": "Baralho ",
        // the keys under the practice deck
        "F G H J": "F G H J",
        // the feedback (the specification's steps)
        "Shown again after an interruption": "Mostrado de novo depois de uma interrupção",
        "Gain ": "Ganho ",
        "Gain": "Ganho",
        "Extra loss": "Perda extra",
        "Change": "Variação",
        "New practice score": "Nova pontuação do treino",
        "New score": "Nova pontuação",
        // the specification's line after 30 s without a choice
        "Do you need a break? You can continue here.": "Precisa de uma pausa? Você pode continuar aqui.",
        // the whole result for screen readers
        ", extra loss ": ", perda extra ",
        ", change ": ", variação ",
        ", new practice score ": ", nova pontuação do treino ",
        ", new score ": ", nova pontuação ",
        // the screen after the practice
        "Now the task begins with 2,000 points and four new decks.": "Agora a tarefa começa com 2.000 pontos e quatro baralhos novos.",
        "The practice deck tells you nothing about the four new decks.": "O baralho de treino não diz nada sobre os quatro baralhos novos.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also click a deck.": "As teclas F, G, H e J escolhem os baralhos 1 a 4, da esquerda para a direita; você também pode clicar num baralho.",
        "Tap a deck to choose it.": "Toque num baralho para escolhê-lo.",
        "Start 100 decisions": "Começar as 100 decisões",
        // the specification's sentence after an end
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "Suas decisões até aqui foram registradas. A comparação completa da aprendizagem precisa de 100 decisões.",
        "Done. Thank you.": "Concluído. Agradecemos a sua participação.",
        // the specification's button and the drafted dialog
        "End task": "Encerrar a tarefa",
        "End the task now? Your decisions so far are kept, but the full learning comparison needs 100 decisions.": "Encerrar a tarefa agora? Suas decisões até aqui ficam salvas, mas a comparação completa da aprendizagem precisa de 100 decisões.",
        "Continue": "Continuar",
        "The question to end the task follows after this feedback.": "A pergunta para encerrar aparece depois deste resultado."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Block 1: 8 of 20", "Deck 2: C") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        // the task's name after the reveal (no IGT on the students' side)
        "Four decks: learning from gains and losses": "Quatro baralhos: aprender com ganhos e perdas",
        // the specification's sentence
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "Suas decisões até aqui foram registradas. A comparação completa da aprendizagem precisa de 100 decisões.",
        "This run follows an earlier start on this device in this session. It is counted apart and is not part of the class results.": "A tarefa já tinha sido iniciada antes neste aparelho, nesta sessão. Esta participação é contada à parte e não entra nos resultados da turma.",
        // the own decks with their types (the specification's type names)
        "Your four decks": "Seus quatro baralhos",
        "Each deck had one of four point schedules. Positions and schedules stayed the same for all 100 decisions.": "Cada baralho tinha um de quatro esquemas de pontos. As posições e os esquemas ficaram iguais durante as 100 decisões.",
        "Deck ": "Baralho ",
        "A: frequent losses, unfavourable": "A: perdas frequentes, desfavorável",
        "B: rare large loss, unfavourable": "B: perda grande e rara, desfavorável",
        "C: frequent small losses, favourable": "C: perdas pequenas e frequentes, favorável",
        "D: rare medium loss, favourable": "D: perda média e rara, favorável",
        "Gain per draw ": "Ganho por carta ",
        " · extra losses in ten draws ": " · perdas extras em dez cartas ",
        " · net per ten draws ": " · saldo por dez cartas ",
        "Your choices: ": "Suas escolhas: ",
        " of ": " de ",
        // the own curve
        "Your choices from C and D per block": "Suas escolhas em C e D por bloco",
        "Your share of choices from C and D per block": "Sua proporção de escolhas em C e D por bloco",
        "Block ": "Bloco ",
        " from C or D": " em C ou D",
        " (incomplete block)": " (bloco incompleto)",
        "Show your incomplete curve": "Mostrar sua curva incompleta",
        "Incomplete: only blocks with all 20 decisions have a share. This curve is in no class figure.": "Incompleta: só os blocos com as 20 decisões têm proporção. Esta curva não aparece em nenhum gráfico da turma.",
        // the tiles
        "Block 5 minus block 1": "Bloco 5 menos bloco 1",
        "percentage points": "pontos percentuais",
        "share of choices from C and D": "proporção de escolhas em C e D",
        "Net choice score": "Escore líquido",
        "choices from C and D minus A and B, from −100 to +100": "escolhas em C e D menos A e B, de −100 a +100",
        "Final score": "Pontuação final",
        "game points": "pontos do jogo",
        "after ": "depois de ",
        " decisions": " decisões",
        " decision": " decisão",
        "Extra losses": "Perdas extras",
        "in ": "em ",
        " draws": " cartas",
        " draw": " carta",
        "Switches": "Trocas",
        "between consecutive decisions": "entre decisões seguidas",
        "These values describe this one run. Single gains and the final total can turn out favourable or unfavourable by chance; they are not a diagnosis or a grade.": "Estes valores descrevem só esta rodada. Ganhos isolados e o total final podem sair favoráveis ou desfavoráveis por acaso; não são um diagnóstico nem uma nota.",
        // the projector's panel after the reveal (the specification's table headers)
        "Every student had the four deck types at their own positions 1 to 4 (24 balanced orders); their personal result shows their own. Within every ten draws from a deck the extra losses came in a random order.": "Cada estudante tinha os quatro tipos de baralho em posições próprias de 1 a 4 (24 ordens balanceadas); o resultado individual mostra as posições de cada pessoa. Dentro de cada dez cartas de um baralho, as perdas extras vieram em ordem aleatória.",
        "Type": "Tipo",
        "Gain on every draw": "Ganho a cada carta",
        "Extra losses in ten own draws": "Perdas extras em dez cartas do mesmo baralho",
        "Net / ten draws": "Saldo / dez cartas",
        "Mean net / draw over a full cycle": "Saldo médio / carta num ciclo completo",
        "Always A or always B: ": "Sempre A ou sempre B: ",
        " points after 100 draws; always C or always D: ": " pontos depois de 100 cartas; sempre C ou sempre D: ",
        " points (start: ": " pontos (início: "
    })
} satisfies TaskRuntimeCopyEntry
