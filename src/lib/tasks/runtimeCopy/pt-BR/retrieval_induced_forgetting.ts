import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form; the words,
// categories, stems and practice words are stimuli and never keys here,
// and the task has no substring entry (tests/retrievalInducedForgetting.test.ts
// checks both pools against every section).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Categories and examples": "Categorias e exemplos",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "Você vai ver pares formados por uma categoria e um exemplo, como CLIMA – Granizo. Memorize bem os pares. Em seguida, vamos testar alguns dos exemplos: você vê a categoria e o começo da palavra e digita a palavra inteira. Depois de uma tarefa curta com dígitos, vêm mais perguntas sobre os pares. Não anote nada e mantenha esta página em primeiro plano.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Na aula, a explicação e os resultados só aparecem quando forem mostrados para a turma."
    }),
    runner: section({
        // the example on the instructions page and the field's button
        "Next": "Avançar",
        // the start screen: the title, the intro and the specification's buttons
        "Categories and examples": "Categorias e exemplos",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "Você vai ver pares formados por uma categoria e um exemplo, como CLIMA – Granizo. Memorize bem os pares. Em seguida, vamos testar alguns dos exemplos: você vê a categoria e o começo da palavra e digita a palavra inteira. Depois de uma tarefa curta com dígitos, vêm mais perguntas sobre os pares. Não anote nada e mantenha esta página em primeiro plano.",
        "Try the procedure": "Fazer o treino",
        "Skip task": "Pular a tarefa",
        // the screens between the phases: the specification's sentences, verbatim
        "The practice was paused. Continue when you are ready.": "O treino ficou em pausa. Continue quando quiser.",
        "Continue": "Continuar",
        "Now two sample questions. Type the whole word and press Enter or “Next”.": "Agora, duas perguntas de exemplo. Digite a palavra inteira e pressione Enter ou toque em “Avançar”.",
        "Start the sample questions": "Começar os exemplos",
        "You will now see 24 pairs of a category and an example, each for 3 seconds. Remember as many pairs as you can. Please do not take notes.": "Agora você vai ver 24 pares de categoria e exemplo, cada um por 3 segundos. Memorize o máximo de pares que conseguir. Não anote nada.",
        "Start the pairs": "Ver os pares",
        "The page was in the background, so the pairs were interrupted. This run does not count for the class comparison; you can still finish the task.": "A página ficou em segundo plano, por isso a apresentação dos pares foi interrompida. Esta rodada não entra na comparação da turma, mas você ainda pode terminar a tarefa.",
        "Now some questions about the pairs. You see the category and the first two letters of a word from the pairs. Type the whole word and press Enter or “Next”. If nothing comes to mind, just press “Next”. You have up to 7 seconds each.": "Agora, algumas perguntas sobre os pares. Você vê a categoria e as duas primeiras letras de uma palavra dos pares. Digite a palavra inteira e pressione Enter ou toque em “Avançar”. Se não lembrar de nada, é só tocar em “Avançar”. Cada pergunta tem até 7 segundos.",
        "Start the questions": "Começar as perguntas",
        "The page was in the background, so the questions were interrupted. This run does not count for the class comparison; you can still finish the task.": "A página ficou em segundo plano, por isso as perguntas foram interrompidas. Esta rodada não entra na comparação da turma, mas você ainda pode terminar a tarefa.",
        "A short task with digits: decide for each digit whether it is even or odd. Key F or “even”, key J or “odd”. Each digit stays for 3 seconds.": "Uma tarefa curta com dígitos: decida, para cada dígito, se ele é par ou ímpar. Tecla F ou “par”, tecla J ou “ímpar”. Cada dígito fica 3 segundos na tela.",
        "Start the digits": "Começar os dígitos",
        "Finally: you see a category and the first letter of a word from the pairs. Type the whole word. There is no feedback. You have up to 8 seconds each.": "Para terminar: você vê uma categoria e a primeira letra de uma palavra dos pares. Digite a palavra inteira. Desta vez, você não vai saber se acertou. Cada pergunta tem até 8 segundos.",
        "Start the final questions": "Começar as perguntas finais",
        "The page was in the background. This question does not count. The next question follows.": "A página ficou em segundo plano. Esta pergunta não conta. Vamos para a próxima.",
        "Done. Your answers are saved.": "Concluído. Suas respostas foram salvas.",
        // the progress lines: exact entries only (no key of this task occurs in a stimulus)
        "Practice · Pair ": "Treino · par ",
        " of 2": " de 2",
        "Pair ": "Par ",
        " of 24": " de 24",
        "Practice · Question ": "Treino · pergunta ",
        "Question ": "Pergunta ",
        " of 18": " de 18",
        "Digit ": "Dígito ",
        " of 10": " de 10",
        // the sample questions' feedback, the field's name and status lines, the practice hint
        "Correct.": "Certo.",
        "The word was: ": "A palavra era: ",
        "word begins with": "palavra que começa com",
        "Please type one word only.": "Digite uma palavra só.",
        "At most 40 characters.": "No máximo 40 caracteres.",
        "Nothing comes to mind? Just press “Next”.": "Não lembra de nada? É só tocar em “Avançar”.",
        // the digits
        "Even or odd?": "Par ou ímpar?",
        "even": "par",
        "odd": "ímpar",
        // "End task" (the platform's EndTaskControl): the specification's wording
        "End task": "Encerrar a tarefa",
        "End the task now? Your answers so far will then not be analysed.": "Quer encerrar a tarefa agora? Nesse caso, suas respostas até aqui não serão analisadas.",
        "Continue task": "Continuar a tarefa",
        "The task stops after the current pair, question or digit.": "A tarefa vai parar depois do par, da pergunta ou do dígito atual."
    }),
    summary: section({
        "You skipped the task.": "Você pulou a tarefa.",
        "You ended the task early. No result was computed.": "Você encerrou a tarefa antes do fim. Nenhum resultado foi calculado.",
        // the specification's four tiles and two sentences
        "Practised words (Rp+)": "Palavras praticadas (Rp+)",
        "Comparison words for Rp+ (Nrp+)": "Palavras de comparação para Rp+ (Nrp+)",
        "Unpractised words from practised categories (Rp−)": "Palavras não praticadas de categorias praticadas (Rp−)",
        "Comparison words for Rp− (Nrp−)": "Palavras de comparação para Rp− (Nrp−)",
        " of ": " de ",
        "Your difference Nrp− minus Rp−: ": "Sua diferença Nrp− menos Rp−: ",
        "Your practice benefit Rp+ minus Nrp+: ": "Seu ganho com a prática Rp+ menos Nrp+: ",
        "cannot be determined": "não calculável",
        " points": " pontos",
        "In the first questions you practised words from: ": "Nas primeiras perguntas, você praticou palavras de: ",
        "With six words each, a single word shifts your value by about 17 points. Your own value is therefore very uncertain; only the class mean says something.": "Como cada grupo tem seis palavras, uma única palavra muda o seu valor em cerca de 17 pontos. Por isso o seu valor individual é muito incerto; só a média da turma diz alguma coisa.",
        // why the run is not in the comparison (the specification's example for the study)
        "Your run is not in the class comparison because it repeats an earlier start on this device.": "Sua rodada não entra na comparação da turma porque repete um início anterior neste aparelho.",
        "Your run is not in the class comparison because the first questions were interrupted.": "Sua rodada não entra na comparação da turma porque as primeiras perguntas foram interrompidas.",
        "Your run is not in the class comparison because the pairs were interrupted.": "Sua rodada não entra na comparação da turma porque a apresentação dos pares foi interrompida.",
        "Your run is not in the class comparison because the first questions have no answer.": "Sua rodada não entra na comparação da turma porque as primeiras perguntas ficaram sem resposta.",
        "Your run is not in the class comparison because the final questions have no answer.": "Sua rodada não entra na comparação da turma porque as perguntas finais ficaram sem resposta.",
        "Your run is not in the class comparison because too few questions were valid.": "Sua rodada não entra na comparação da turma porque poucas perguntas foram válidas.",
        "Your run is not in the class comparison because it used an earlier word list.": "Sua rodada não entra na comparação da turma porque usou uma lista de palavras anterior.",
        // the specification's debriefing: in a session, and on /try
        "Which categories you practised was assigned at random. The server handed out four versions in turn, so across the class every category and every word was practised about equally often. The question was how practising some words affects the other words of the same category.": "As categorias que você praticou foram sorteadas. O servidor distribuiu quatro versões em sequência, de modo que, na turma, cada categoria e cada palavra foram praticadas mais ou menos o mesmo número de vezes. O que se queria saber era como praticar algumas palavras afeta as outras palavras da mesma categoria.",
        "Which categories you practised was assigned at random. Across many people, every category and every word is practised equally often. The question was how practising some words affects the other words of the same category.": "As categorias que você praticou foram sorteadas. Considerando muitas pessoas, cada categoria e cada palavra são praticadas o mesmo número de vezes. O que se queria saber era como praticar algumas palavras afeta as outras palavras da mesma categoria.",
        // the projector's panel (rendered with this section)
        "German word material": "Material em alemão",
        "English word material": "Material em inglês",
        "Half": "Metade",
        "Category": "Categoria",
        "Set 1": "Conjunto 1",
        "Set 2": "Conjunto 2",
        "The server assigned per person which half and which set were practised (versions A1, A2, B1, B2).": "O servidor definiu, para cada pessoa, qual metade e qual conjunto foram praticados (versões A1, A2, B1, B2)."
    })
} satisfies TaskRuntimeCopyEntry
