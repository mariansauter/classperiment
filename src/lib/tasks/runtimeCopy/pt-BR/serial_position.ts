import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Remembering Words": "Memorizar palavras",
        "You will see words one at a time. Remember as many as you can. You then have ": "Você vai ver palavras, uma de cada vez. Memorize o máximo que puder. Depois você terá ",
        " seconds to enter the words you remember, in any order. Type one word and press Enter or tap Add. Your entries remain visible and can be removed and entered again until time runs out. Recall only words from the most recent list. Please do not take notes. First, practise the input with three words.": " segundos para digitar as palavras que lembrar, em qualquer ordem. Digite uma palavra e pressione Enter ou toque em “Adicionar”. O que você digitar continua visível e pode ser apagado e digitado de novo até o tempo acabar. Digite só palavras da última lista. Não anote nada. Primeiro, treine a digitação com três palavras.",
        "One list of 15 words": "Uma lista de 15 palavras",
        "Two lists of 15 words": "Duas listas de 15 palavras",
        // v0.20.9: the filler task for every student
        "After the last word of each list, you first count backwards in threes for 30 seconds. Then you enter the words.": "Depois da última palavra de cada lista, você primeiro faz uma contagem regressiva de três em três por 30 segundos. Em seguida, digita as palavras.",
        "Violin": "Violino",
        "Enter one word": "Digite uma palavra",
        "Add": "Adicionar"
    }),
    runner: section({
        "First, practise the input with three words.": "Primeiro, treine a digitação com três palavras.",
        "Practise input": "Treinar a digitação",
        // v0.20.9: the filler task
        "After the words you count backwards in threes for a moment, one number per entry. Then you enter the words.": "Depois das palavras, você faz uma contagem regressiva curta, de três em três, um número por vez. Em seguida, digita as palavras.",
        "Count backwards in threes from this number.": "Faça a contagem regressiva de três em três a partir deste número.",
        "Type one number and press Enter or tap Add.": "Digite um número e pressione Enter ou toque em “Adicionar”.",
        "Your next number": "Seu próximo número",
        "Number": "Número",
        "After each list you count backwards in threes for 30 seconds, then you enter the words.": "Depois de cada lista, você faz uma contagem regressiva de três em três por 30 segundos; em seguida, digita as palavras.",
        // the example word of the preview (in neither pool)
        "Violin": "Violino",
        "Practice": "Treino",
        "List ": "Lista ",
        " of ": " de ",
        "Which words do you remember?": "De quais palavras você se lembra?",
        "Which words do you remember from this list?": "De quais palavras desta lista você se lembra?",
        "Enter one word": "Digite uma palavra",
        "Add": "Adicionar",
        "Your entries": "Suas respostas",
        "Remove entry": "Remover resposta",
        "Added: ": "Adicionado: ",
        "Time is up. Your entries have been recorded.": "Tempo esgotado. Suas respostas foram registradas.",
        "Please enter one word per entry.": "Digite uma palavra por resposta.",
        "At most 40 characters per entry.": "No máximo 40 caracteres por resposta.",
        "You have already added this entry.": "Você já adicionou esta resposta.",
        "Input limit reached: 40 entries.": "Limite atingido: 40 respostas.",
        "The practice is over. Now the words to remember follow.": "Fim do treino. Agora vêm as palavras para memorizar.",
        "Start the list": "Começar a lista",
        "Start the two lists": "Começar as duas listas",
        "The next list will begin shortly. Remember the new words.": "A próxima lista começa em instantes. Memorize as palavras novas."
    }),
    summary: section({
        "Words recalled": "Palavras lembradas",
        "of 15": "de 15",
        "of 30": "de 30",
        "run incomplete": "rodada incompleta",
        "List 1": "Lista 1",
        "List 2": "Lista 2",
        "Position effects": "Efeitos de posição",
        "Other entries": "Outras respostas",
        "From the other list: ": "Da outra lista: ",
        "On neither list: ": "De nenhuma lista: ",
        "recalled": "lembrada",
        "Primacy:": "Primazia:",
        "Recency:": "Recência:",
        "pts": "pontos",
        "Show the lists": "Mostrar as listas",
        "Recalled words are marked; other entries are counted but not kept.": "As palavras lembradas estão marcadas; as outras respostas são contadas, mas não ficam salvas.",
        // v0.20.9: the filler task, in sessions with the setting
        "Before each recall you counted backwards in threes for 30 seconds.": "Antes de digitar as palavras de cada lista, você fez uma contagem regressiva de três em três por 30 segundos.",
        "In this run you entered the words right after each list, without counting backwards.": "Nesta rodada, você digitou as palavras logo depois de cada lista, sem contagem regressiva."
    })
} satisfies TaskRuntimeCopyEntry
