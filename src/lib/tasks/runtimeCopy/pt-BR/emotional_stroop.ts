import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the content
// note, the practice feedback, the quality sentence) in its du-form; the
// colour check, the practice screens, the pauses, the end question and
// the personal view are drafted for review. The words are stimuli and
// never keys of this table (tests/emotionalStroop.test.ts).
export default {
    instructions: section({
        "Words in Colour": "Palavras em cores",
        // the specification's instruction, verbatim (lower-case du)
        "Press the key or tap the field for the font colour. Respond as quickly and accurately as possible. The meaning of the word does not matter for your answer.": "Pressione a tecla ou toque na área da cor da letra. Responda o mais rápido possível, tentando não errar. O significado da palavra não importa para a resposta.",
        "Four fixed fields from left to right: Blue, Green, Orange, Violet (keys F, G, H, J). They keep their places throughout.": "Quatro áreas fixas, da esquerda para a direita: Azul, Verde, Laranja, Violeta (teclas F, G, H, J). Elas ficam sempre no mesmo lugar.",
        "Blue": "Azul",
        "Green": "Verde",
        "Orange": "Laranja",
        "Violet": "Violeta",
        "First 12 practice trials with ####, then four blocks with words, with a short automatic pause after each of the first three.": "Primeiro, 12 tentativas de treino com ####; depois, quatro blocos com palavras, com uma pausa curta automática depois de cada um dos três primeiros.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Na aula, a explicação e os resultados só aparecem quando forem mostrados para a turma.",
        "Total trials: 12 practice trials, then 96 in 4 blocks": "Total de tentativas: 12 de treino, depois 96 em 4 blocos"
    }),
    runner: section({
        // the field names (the specification's colour names) and the group's name
        "Blue": "Azul",
        "Green": "Verde",
        "Orange": "Laranja",
        "Violet": "Violeta",
        "Font colour": "Cor da letra",
        // the progress lines
        "Block ": "Bloco ",
        " of 4": " de 4",
        "Practice": "Treino",
        "Trial ": "Tentativa ",
        " of 12": " de 12",
        // the colour check (the content note is the specification's)
        "This task also contains unpleasant words, for example about danger and loss. You can end your participation at any time.": "Esta tarefa também tem palavras desagradáveis, por exemplo sobre perigo e perda. Você pode encerrar a participação a qualquer momento.",
        "First 12 practice trials with ####, then four blocks with words.": "Primeiro, 12 tentativas de treino com ####; depois, quatro blocos com palavras.",
        "Can you tell the four font colours apart here?": "Dá para distinguir bem as quatro cores das letras nesta tela?",
        "Yes, start practice": "Sim, começar o treino",
        "Skip today": "Pular hoje",
        // the specification's practice feedback
        "Correct": "Certo",
        "Other colour": "Outra cor",
        "Please answer faster": "Responda mais rápido",
        // the block pause (the specification's neutral cross and block progress)
        " of 4 done": " de 4 concluído",
        "The next block starts in": "O próximo bloco começa em",
        // the screens
        "The task was interrupted because the page was in the background or another window was in front. Continue when you are ready.": "A tarefa foi interrompida porque a página ficou em segundo plano ou outra janela ficou na frente. Continue quando quiser.",
        "Continue": "Continuar",
        "The practice is over. Now words will appear. Keep responding only to the font colour. There is no feedback in the main part.": "Fim do treino. Agora vão aparecer palavras. Continue respondendo só à cor da letra. Na parte principal, você não vê se acertou.",
        "Start main part": "Começar a parte principal",
        "Please check the colour keys again. You can repeat the practice once.": "Confira de novo as teclas das cores. Você pode repetir o treino uma vez.",
        "Repeat practice": "Repetir o treino",
        "Please check the colour keys again before you start.": "Confira de novo as teclas das cores antes de começar.",
        "Done. Thank you.": "Concluído. Agradecemos a sua participação.",
        // "End task" and its question
        "End task": "Encerrar a tarefa",
        "The run will remain incomplete and is not part of the comparison. End the task?": "A rodada fica incompleta e não entra na comparação. Encerrar a tarefa?",
        "The question about ending follows after this trial.": "A pergunta para encerrar aparece depois desta tentativa."
    }),
    summary: section({
        "Emotional Stroop task: naming colours": "Stroop emocional: nomear cores",
        "You skipped the task today. You can still take part in the discussion.": "Você pulou a tarefa hoje. Mesmo assim, pode participar da discussão.",
        "You ended the task early. This run is incomplete and is not part of the comparison.": "Você encerrou a tarefa antes do fim. Esta rodada está incompleta e não entra na comparação.",
        "Your observed difference is": "No seu caso, a diferença observada é de",
        ": negative minus neutral words.": ": palavras negativas menos neutras.",
        "A single run varies a lot; it is not a test result.": "Uma única rodada varia muito; não é resultado de teste.",
        // the specification's sentence for a run without the comparison
        "Too few correct and timely usable answers for this comparison.": "Poucas respostas certas e dentro do tempo para esta comparação.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "A tarefa já tinha sido iniciada antes neste aparelho. Esta rodada é contada à parte e não entra nos resultados da turma.",
        "Difference": "Diferença",
        "negative minus neutral words": "palavras negativas menos neutras",
        "Negative words": "Palavras negativas",
        "Neutral words": "Palavras neutras",
        "Errors:": "Erros:",
        "Your four blocks in the order shown": "Seus quatro blocos na ordem em que apareceram",
        "Block": "Bloco",
        "Words": "Palavras",
        "Median": "Mediana",
        "Correct of 24": "Certas de 24",
        "Usable times": "Tempos utilizáveis",
        "Not shown": "Não exibido",
        "Usable times are correct answers from 200 to 1,800 ms in trials without an interruption. A block counts with at least 18 of 24 correct answers and at least 12 usable times; your values need all four blocks.": "Tempos utilizáveis são respostas certas entre 200 e 1.800 ms, em tentativas sem interrupção. Um bloco conta se tiver pelo menos 18 de 24 respostas certas e pelo menos 12 tempos utilizáveis; seus valores precisam dos quatro blocos.",
        "Errors: another colour or no answer in time.": "Erros: outra cor ou nenhuma resposta a tempo."
    })
} satisfies TaskRuntimeCopyEntry
