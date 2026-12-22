import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        // the neutral title and the specification's instruction, verbatim (lower-case du)
        "Remembering a word list": "Memorizar uma lista de palavras",
        "You will see single words in a moment. Try to remember them. After a short task in between, type all the words you still remember. The order is up to you.": "Daqui a pouco você vai ver palavras isoladas. Tente memorizá-las. Depois de uma tarefa curta no meio, digite todas as palavras de que ainda se lembra, na ordem que quiser.",
        "Please do not take notes.": "Não anote nada.",
        "First you practise with two words and 10 seconds of typing.": "Primeiro há um treino com duas palavras e 10 segundos para digitar.",
        "Keep this page in front while the words and the digits are shown. In a classroom session, the explanation and results appear after the instructor releases them.": "Mantenha esta página em primeiro plano enquanto as palavras e os dígitos aparecem. Na aula, a explicação e os resultados só aparecem quando forem mostrados para a turma.",
        "2 practice words, then 36 words, ten digits and 90 seconds of typing": "2 palavras de treino, depois 36 palavras, dez dígitos e 90 segundos para digitar"
    }),
    runner: section({
        // the example on the instructions page
        "Remembered word": "Palavra lembrada",
        "Add": "Adicionar",
        // the start screen: the specification's sentence before the start (lower-case du)
        "Some words refer to danger or unpleasant feelings. You can skip this task or end it at any time.": "Algumas palavras se referem a perigo ou a sentimentos desagradáveis. Você pode pular esta tarefa ou parar a qualquer momento.",
        "First a short practice: two words, then 10 seconds to type them.": "Primeiro, um treino curto: duas palavras e depois 10 segundos para digitá-las.",
        "Start practice": "Começar o treino",
        "Skip task": "Pular a tarefa",
        // the digits
        "Even or odd?": "Par ou ímpar?",
        "even": "par",
        "odd": "ímpar",
        // the recall: the specification's hint, verbatim (lower-case du), and the panel's lines
        "Time left: ": "Tempo restante: ",
        "Enter one word at a time and confirm it with Enter or “Add”. You can remove or correct entries until the time is up.": "Digite uma palavra por vez e confirme com Enter ou “Adicionar”. Até o tempo acabar, você pode remover ou corrigir o que digitou.",
        "Remove": "Remover",
        "Your entries": "Palavras digitadas",
        "Your entries have been recorded.": "Suas palavras foram registradas.",
        "Added: ": "Adicionada: ",
        "Please enter one word per entry.": "Digite uma palavra por resposta.",
        "At most 40 characters per entry.": "No máximo 40 caracteres por resposta.",
        "This word is already in your list.": "Esta palavra já está na sua lista.",
        "Input limit reached: 40 entries.": "Limite atingido: 40 respostas.",
        "Finish recall": "Encerrar a evocação",
        "Finish the recall now? You cannot enter more words afterwards.": "Encerrar a evocação agora? Depois não será possível digitar mais palavras.",
        "Keep typing": "Continuar digitando",
        "Finish": "Encerrar",
        "Your recall took": "A evocação durou",
        " seconds": " segundos",
        " second": " segundo",
        "Time is up.": "O tempo acabou.",
        // the screens between
        "The practice was paused. The two practice words are shown again. Continue when you are ready.": "O treino foi pausado. As duas palavras de treino vão aparecer de novo. Continue quando quiser.",
        "Continue": "Continuar",
        "The practice is over. The word list follows now.": "Fim do treino. Agora vem a lista de palavras.",
        "Then ten digits appear, 3 seconds each. Decide for each digit whether it is even or odd. Then you have 90 seconds to type the words.": "Depois aparecem dez dígitos, 3 segundos cada. Para cada dígito, decida se é par ou ímpar. Em seguida, você tem 90 segundos para digitar as palavras.",
        "Even: left button or F. Odd: right button or J.": "Par: botão da esquerda ou F. Ímpar: botão da direita ou J.",
        "Even: left button. Odd: right button.": "Par: botão da esquerda. Ímpar: botão da direita.",
        "Keep this page in front while the words and the digits are shown.": "Mantenha esta página em primeiro plano enquanto as palavras e os dígitos aparecem.",
        "Start the word list": "Começar a lista de palavras",
        // the specification's sentence for a missing study phase, verbatim; the digits drafted alike
        "The word list was interrupted; this recall is not part of the class comparison.": "A lista de palavras foi interrompida; esta evocação não entra na comparação da turma.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "A tarefa com dígitos foi interrompida; esta evocação não entra na comparação da turma.",
        "The list is not shown again. The digits and the recall follow; you will see your own result.": "A lista não vai aparecer de novo. Em seguida vêm os dígitos e a evocação; você vai ver o seu próprio resultado.",
        "The remaining digits and the recall follow; you will see your own result.": "Em seguida vêm os dígitos restantes e a evocação; você vai ver o seu próprio resultado.",
        "The recall follows; you will see your own result.": "Em seguida vem a evocação; você vai ver o seu próprio resultado.",
        // "End task" (the platform's EndTaskControl)
        "End task": "Encerrar a tarefa",
        "End the task now? Your answers so far are then not evaluated.": "Encerrar a tarefa agora? Suas respostas até aqui não serão analisadas.",
        "Continue the task": "Continuar a tarefa",
        "End the task": "Encerrar a tarefa",
        "The task ends after the current word or digit.": "A tarefa termina depois da palavra ou do dígito atual."
    }),
    summary: section({
        // the specification's group headings (held until the resolution)
        "Negative / threat": "Negativas / ameaça",
        "Neutral / tools": "Neutras / ferramentas",
        "Neutral / mixed": "Neutras / mistas",
        "(recalled)": "(lembrada)",
        "Emotional word memory and semantic relatedness": "Memória de palavras emocionais e relação semântica",
        "You skipped the task.": "Você pulou a tarefa.",
        "You ended the task early. No result was computed.": "Você encerrou a tarefa antes do fim. Nenhum resultado foi calculado.",
        "The word list was interrupted; this recall is not part of the class comparison.": "A lista de palavras foi interrompida; esta evocação não entra na comparação da turma.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "A tarefa com dígitos foi interrompida; esta evocação não entra na comparação da turma.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Esta rodada repete um início anterior neste aparelho. Ela é contada à parte e não entra no resultado da turma.",
        "Your difference, negative minus tool words: ": "Sua diferença, palavras negativas menos palavras de ferramentas: ",
        " points.": " pontos.",
        "Descriptive comparisons: negative minus mixed words": "Comparações descritivas: negativas menos mistas",
        " points, tool minus mixed words": " pontos, ferramentas menos mistas",
        "With twelve words per group, each value moves in steps of about 8 points.": "Com doze palavras por grupo, cada valor varia em passos de cerca de 8 pontos.",
        " of 12": " de 12",
        "Your recall took": "A evocação durou",
        " seconds": " segundos",
        " second": " segundo",
        " (finished early)": " (encerrada antes do tempo)",
        "Other entries (counted, not kept):": "Outras entradas (contadas, não salvas):",
        "; repeated entries of a word:": "; repetições de uma mesma palavra:",
        "You did not enter any words. Your recall counts as 0 %.": "Você não digitou nenhuma palavra. Sua evocação conta como 0%.",
        "The three word groups": "Os três grupos de palavras",
        // the specification's resolution, verbatim
        "A difference can be linked to emotional content, relatedness, familiarity or properties of individual words. The tool group offers a thematically related neutral comparison. The words of this teaching version have not yet been normed for this.": "Uma diferença pode estar ligada ao conteúdo emocional, à relação entre as palavras, à familiaridade ou a características de palavras individuais. O grupo de ferramentas oferece uma comparação neutra, com palavras ligadas entre si pelo tema. As palavras desta versão didática ainda não foram normatizadas para isso.",
        "Ticked and bold: the words you recalled.": "Marcadas e em negrito: as palavras que você lembrou.",
        "This task is a short version of its own with immediate recall. Long-term memory, emotional consolidation and individual psychological traits cannot be judged from it.": "Esta tarefa é uma versão curta própria, com evocação imediata. Ela não permite avaliar a memória de longo prazo, a consolidação emocional nem características psicológicas individuais.",
        // the projector's panel (rendered with this section)
        "German word list": "Lista de palavras em alemão",
        "English word list": "Lista de palavras em inglês"
    })
} satisfies TaskRuntimeCopyEntry
