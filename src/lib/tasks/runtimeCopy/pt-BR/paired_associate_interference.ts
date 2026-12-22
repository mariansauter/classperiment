import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German texts (lower-case du), keyed by the exact
// English strings of paired_associate_interference.tsx; the words of the
// pairs are stimuli and never keys here (tests/pairedAssociateInterference.test.ts
// checks both pools and every pair string).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Remembering word pairs": "Memorizar pares de palavras",
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "Daqui a pouco você vai ver pares de palavras, um de cada vez, por quatro segundos cada. Para cada primeira palavra, memorize a segunda. São duas listas, uma depois da outra. Depois, você vê a primeira palavra de um par e digita a segunda: primeiro para a primeira lista, depois para a segunda. Se estiver em dúvida, pode tentar adivinhar. Não anote nada.",
        "First you practise with two word pairs.": "Primeiro, você treina com dois pares de palavras.",
        "Keep this page in front while the word pairs are shown.": "Mantenha esta página em primeiro plano enquanto os pares de palavras aparecem.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Na aula, a explicação e os resultados só aparecem quando forem mostrados para a turma.",
        "2 practice pairs, then two lists of 15 word pairs and 20 questions": "2 pares de treino, depois duas listas com 15 pares de palavras cada e 20 perguntas"
    }),
    runner: section({
        // the start screen: the specification's intro and its lines (lower-case du)
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "Daqui a pouco você vai ver pares de palavras, um de cada vez, por quatro segundos cada. Para cada primeira palavra, memorize a segunda. São duas listas, uma depois da outra. Depois, você vê a primeira palavra de um par e digita a segunda: primeiro para a primeira lista, depois para a segunda. Se estiver em dúvida, pode tentar adivinhar. Não anote nada.",
        "First you practise with two word pairs.": "Primeiro, você treina com dois pares de palavras.",
        "Keep this page in front while the word pairs are shown.": "Mantenha esta página em primeiro plano enquanto os pares de palavras aparecem.",
        "Please hold the phone upright: in landscape the on-screen keyboard covers the words.": "Segure o celular na vertical: na horizontal, o teclado virtual cobre as palavras.",
        "Start practice": "Começar o treino",
        "Skip task": "Pular a tarefa",
        // the progress lines
        "Practice · Pair ": "Treino · par ",
        " of 2": " de 2",
        "List 1 · Pair ": "Lista 1 · par ",
        "List 2 · Pair ": "Lista 2 · par ",
        " of 15": " de 15",
        "Practice · Question ": "Treino · pergunta ",
        "First list · Question ": "Primeira lista · pergunta ",
        "Second list · Question ": "Segunda lista · pergunta ",
        " of 10": " de 10",
        // the practice
        "Now two practice questions. You see the first word of a pair. Type the second word and confirm with Enter or “Next”.": "Agora, duas perguntas de treino. Você vê a primeira palavra de um par. Digite a segunda palavra e confirme com Enter ou “Avançar”.",
        "Start practice questions": "Começar as perguntas de treino",
        "Second word": "Segunda palavra",
        "Correct.": "Certo.",
        "The word was: ": "A palavra era: ",
        "The practice is over. The first list with 15 word pairs starts in a moment.": "O treino terminou. Daqui a pouco começa a primeira lista, com 15 pares de palavras.",
        "Start the first list": "Começar a primeira lista",
        "The practice was paused. Continue when you are ready.": "O treino ficou em pausa. Continue quando quiser.",
        "Continue": "Continuar",
        // the break and the lists
        "The first list is over. The second list with 15 word pairs starts in a moment. Remember these pairs too; later we will ask about both lists.": "A primeira lista terminou. Daqui a pouco começa a segunda lista, com 15 pares de palavras. Memorize também estes pares; depois vamos perguntar sobre as duas listas.",
        "Start the second list": "Começar a segunda lista",
        "The list was interrupted because the page was not in front. You can continue; your answers will then appear only in your own result, not in the class comparison.": "A lista foi interrompida porque a página não estava em primeiro plano. Você pode continuar; nesse caso, suas respostas aparecem só no seu resultado, não na comparação da turma.",
        // the questions
        "Now we ask about the first list. You see the first word of a pair. Type the second word that went with it in the first list and confirm with Enter or “Next”. If it does not come to mind, choose “Don’t know”. You have twelve seconds for each question.": "Agora vamos perguntar sobre a primeira lista. Você vê a primeira palavra de um par. Digite a palavra que vinha com ela na primeira lista e confirme com Enter ou “Avançar”. Se não lembrar, escolha “Não sei”. Cada pergunta tem doze segundos.",
        "Questions about the first list": "Perguntas sobre a primeira lista",
        "Word from the first list": "Palavra da primeira lista",
        "Now we ask about the second list. Each time, type the second word that went with it in the second list.": "Agora vamos perguntar sobre a segunda lista. Para cada palavra, digite a segunda palavra que vinha com ela na segunda lista.",
        "Questions about the second list": "Perguntas sobre a segunda lista",
        "Word from the second list": "Palavra da segunda lista",
        "Next": "Avançar",
        "Don’t know": "Não sei",
        "Type a word or choose “Don’t know”.": "Digite uma palavra ou escolha “Não sei”.",
        "Only one word, please.": "Só uma palavra, por favor.",
        "At most 40 characters.": "No máximo 40 caracteres.",
        "Time is up": "Tempo esgotado",
        "This question was interrupted and is not scored.": "Esta pergunta foi interrompida e não é pontuada.",
        // the final question and the closing line
        "One last question: did the second list contain words that had already been in the first list?": "Uma última pergunta: na segunda lista apareceram palavras que já estavam na primeira?",
        "Yes": "Sim",
        "No": "Não",
        "Not sure": "Não tenho certeza",
        "Save answer": "Salvar resposta",
        "Continue without answering": "Continuar sem responder",
        "Done. Thank you!": "Concluído. Agradecemos a sua participação!",
        // "End task" (the platform's EndTaskControl)
        "End task": "Encerrar a tarefa",
        "End the task now? Your answers will then not be analysed.": "Quer encerrar a tarefa agora? Nesse caso, suas respostas não serão analisadas.",
        "Keep going": "Continuar",
        "End": "Encerrar",
        "The task will pause after this word pair.": "A tarefa vai parar depois deste par de palavras.",
        "The task will pause after this question.": "A tarefa vai parar depois desta pergunta."
    }),
    summary: section({
        // the own result (the specification's labels and explanation, lower-case du)
        "Your result": "Seu resultado",
        "You skipped the task.": "Você pulou a tarefa.",
        "You ended the task early. Your answers were not analysed.": "Você encerrou a tarefa antes do fim. Suas respostas não foram analisadas.",
        "A study list was interrupted; your answers are not part of the class comparison.": "Uma lista de memorização foi interrompida; suas respostas não entram na comparação da turma.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Esta rodada repete um início anterior neste aparelho. Ela é contada à parte e não entra no resultado da turma.",
        "First list asked": "Perguntas sobre a primeira lista",
        "Second list asked": "Perguntas sobre a segunda lista",
        "Cue word only in the first list": "Palavra-pista só na primeira lista",
        "Cue word also in the second list": "Palavra-pista também na segunda lista",
        "Cue word only in the second list": "Palavra-pista só na segunda lista",
        "Cue word also in the first list": "Palavra-pista também na primeira lista",
        " of ": " de ",
        "Retroactive interference": "Interferência retroativa",
        "Proactive interference": "Interferência proativa",
        "Answers from the other list": "Respostas da outra lista",
        "points": "pontos",
        "not available": "não disponível",
        "This is how the task was built: ten cue words appeared in both lists, each time with a different second word – for you, for example, first “": "Assim foi montada a tarefa: dez palavras-pista apareceram nas duas listas, cada vez com uma segunda palavra diferente; no seu caso, por exemplo, primeiro “",
        "”, then “": "”, depois “",
        "”. Ten more cue words stood in only one of the two lists. When the second list disturbs remembering the first, this is called retroactive interference; when the first list disturbs remembering the second, proactive interference. A positive value means that you remembered fewer words for cue words from both lists. With five pairs per condition, every single answer moves your value by 20 points or more, so your value says nothing about your memory. Few correct answers are normal after seeing 30 pairs once.": "”. Outras dez palavras-pista estavam só em uma das duas listas. Quando a segunda lista atrapalha a lembrança da primeira, isso se chama interferência retroativa; quando a primeira lista atrapalha a lembrança da segunda, interferência proativa. Um valor positivo significa que você lembrou menos palavras certas quando a palavra-pista estava nas duas listas. Com cinco pares por condição, cada resposta muda o seu valor em 20 pontos ou mais; por isso o seu valor não diz nada sobre a sua memória. Poucos acertos são normais depois de ver 30 pares uma única vez.",
        // the projector's panel "Show the design" (rendered with this section)
        "Cue word": "Palavra-pista",
        "First list": "Primeira lista",
        "Second list": "Segunda lista",
        "Asked about": "Lista testada",
        "only in the first list": "só na primeira lista",
        "in both lists": "nas duas listas",
        "only in the second list": "só na segunda lista",
        "cue – word": "pista – palavra",
        "cue – word 1": "pista – palavra 1",
        "cue – word 2": "pista – palavra 2",
        "first list": "primeira lista",
        "second list": "segunda lista",
        "Example of a cue word in both lists: “": "Exemplo de palavra-pista nas duas listas: “",
        "” in the first list, “": "” na primeira lista, “",
        "” in the second.": "” na segunda.",
        "Five cue words in each row; every cue word was asked once. Retroactive interference: rows 1 minus 2. Proactive interference: rows 3 minus 4.": "Cinco palavras-pista em cada linha; cada palavra-pista foi perguntada uma vez. Interferência retroativa: linha 1 menos linha 2. Interferência proativa: linha 3 menos linha 4."
    })
} satisfies TaskRuntimeCopyEntry
