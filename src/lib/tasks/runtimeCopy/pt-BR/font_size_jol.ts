import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word of the pool (fontSizeJolMaterials.ts): the
// stimulus words and the word key pass through these tables too
// (tests/fontSizeJol.test.ts). The German sentences are the
// specification's, in its du-form.
export default {
    instructions: section({
        "Learning and rating words": "Aprender e avaliar palavras",
        "You will see 24 words one at a time. Try to remember as many as you can. After each word, estimate the chance that you will recall it at the end, from 0% to 100%.": "Você vai ver 24 palavras, uma de cada vez. Tente memorizar o máximo que puder. Depois de cada palavra, estime a chance de se lembrar dela no final, de 0% a 100%.",
        "You will then have one minute to type the words you remember in any order.": "Depois, você terá um minuto para digitar, em qualquer ordem, as palavras que lembrar.",
        "You will then have 45 seconds to type the words you remember in any order.": "Depois, você terá 45 segundos para digitar, em qualquer ordem, as palavras que lembrar.",
        "Please do not take notes.": "Não anote nada.",
        "First you practise with two words and 10 seconds of typing. In a classroom session, the explanation and results appear after the instructor releases them.": "Primeiro você treina com duas palavras e 10 segundos para digitar. Em sala, a explicação e os resultados aparecem quando forem liberados para a turma.",
        "2 practice words, then 24 words and one recall": "2 palavras de treino, depois 24 palavras e uma etapa para digitar as que lembrar"
    }),
    runner: section({
        "First a short practice: two words, each followed by your estimate, then 10 seconds to type them.": "Primeiro, um treino curto: duas palavras, cada uma seguida da sua estimativa, e depois 10 segundos para digitá-las.",
        "Start practice": "Começar o treino",
        "Practice word ": "Palavra de treino ",
        " of 2": " de 2",
        "Word ": "Palavra ",
        " of 24": " de 24",
        // the judgement page (and the preview)
        "How likely are you to remember this word at the end?": "Qual é a chance de você se lembrar desta palavra no final?",
        "0% – certainly not": "0%: com certeza não",
        "100% – certainly": "100%: com certeza",
        "Choose a value within 5 seconds. The bar shows the time left.": "Escolha um valor em até 5 segundos. A barra mostra o tempo restante.",
        // the recall
        "Type all the words you remember – in any order. Press Enter or choose Add after each word. Your entries so far stay visible.": "Digite todas as palavras que lembrar, em qualquer ordem. Depois de cada palavra, pressione Enter ou toque em “Adicionar”. O que você já digitou continua visível.",
        "Remaining: ": "Tempo restante: ",
        "Remembered word": "Palavra lembrada",
        "Add": "Adicionar",
        "Remove": "Remover",
        "Your entries": "Suas respostas",
        "Time is up. Your entries have been recorded.": "Tempo esgotado. Suas respostas foram registradas.",
        "Added: ": "Adicionado: ",
        "Please enter one word per entry.": "Digite uma palavra por resposta.",
        "At most 40 characters per entry.": "No máximo 40 caracteres por resposta.",
        "This word is already in your list.": "Esta palavra já está na sua lista.",
        "Input limit reached: 40 entries.": "Limite atingido: 40 respostas.",
        "The practice is over. Next come the 24 words, then the recall.": "Fim do treino. Agora vêm as 24 palavras; depois, você digita as que lembrar.",
        "Start main task": "Começar a parte principal",
        "Run interrupted": "Rodada interrompida",
        "The page was hidden, or the window size or the zoom changed during the task. This run is saved as interrupted and is not part of the class results.": "Durante a tarefa, a página ficou oculta, ou o tamanho da janela ou o zoom mudou. Esta rodada foi salva como interrompida e não entra nos resultados da turma.",
        "Continue": "Continuar"
    }),
    summary: section({
        "Metamemory: font size and judgments of learning": "Metamemória: tamanho da letra e julgamentos de aprendizagem",
        "Run interrupted: this run is not evaluated and is not part of the class results.": "Rodada interrompida: esta rodada não é analisada e não entra nos resultados da turma.",
        "This run repeats an earlier start on this device. It is counted separately and is not part of the class results.": "Você já tinha começado esta tarefa neste aparelho. Esta rodada é contada à parte e não entra nos resultados da turma.",
        "There are too few ratings in one or both font sizes to compare expectations.": "Há poucas estimativas em um ou nos dois tamanhos de letra para comparar as expectativas.",
        "You did not enter any words. The recall rate is 0 %.": "Você não digitou nenhuma palavra. A taxa de palavras lembradas é de 0%.",
        "Expectation: large − small": "Expectativa: grande − pequena",
        "Recall: large − small": "Lembradas: grande − pequena",
        "pts": "pontos",
        "mean rating, large minus small print": "estimativa média, letra grande menos pequena",
        "recalled share, large minus small print": "proporção lembrada, letra grande menos pequena",
        "Small print": "Letra pequena",
        "Large print": "Letra grande",
        "mean rating; recalled": "estimativa média; lembradas",
        "of 12": "de 12",
        "Rating minus recall on the words you rated (over- or underestimation): small print": "Estimativa menos proporção lembrada, nas palavras que você avaliou (superestimação ou subestimação): letra pequena",
        ", large print": ", letra grande",
        "This describes your run. A short run of 24 words varies a lot; the class comparison says more.": "Isso descreve a sua rodada. Uma rodada curta de 24 palavras varia muito; a comparação com a turma diz mais.",
        "Show the words": "Mostrar as palavras",
        "Word": "Palavra",
        "Print": "Letra",
        "Your rating": "Sua estimativa",
        "Recalled": "Lembrada",
        "large": "grande",
        "small": "pequena",
        "none": "sem estimativa",
        "yes": "sim",
        "with a typo": "com erro de digitação",
        "no": "não",
        "Other entries are counted but not kept.": "As outras respostas são contadas, mas não ficam salvas."
    })
} satisfies TaskRuntimeCopyEntry
