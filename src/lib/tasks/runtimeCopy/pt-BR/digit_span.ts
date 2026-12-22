import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Digit Memory Span": "Span de dígitos",
        // two sequences per length (2.0)
        "You will see short digit sequences, one digit at a time. Remember the digits and their order.": "Você vê sequências curtas de dígitos, um dígito de cada vez. Guarde os dígitos e a ordem deles.",
        "When the response field appears, enter the entire sequence using the on-screen buttons. Tap Delete last digit to correct a mistake. Tap Submit when you are ready.": "Quando aparecer o campo de resposta, digite a sequência inteira com os botões da tela. Para corrigir um erro, toque em “Apagar o último dígito”. Quando terminar, toque em “Enviar”.",
        "When the response field appears, enter the entire sequence using your keyboard or the on-screen buttons. Use Delete last digit or Backspace to correct a mistake. Press Submit or Enter when you are ready.": "Quando aparecer o campo de resposta, digite a sequência inteira no teclado ou com os botões da tela. Para corrigir um erro, use “Apagar o último dígito” ou Backspace. Quando terminar, use “Enviar” ou pressione Enter.",
        "When time runs out, the sequence entered so far will be scored automatically. Please do not take notes. You will receive two different sequences at each length.": "Quando o tempo acabar, vale o que você já tiver digitado. Não anote nada. Cada tamanho aparece duas vezes, com sequências diferentes.",
        "In one direction you enter the digits in the same order, in the other in reverse order. Each direction starts with a short practice sequence.": "Numa parte, você digita os dígitos na mesma ordem; na outra, na ordem inversa. Cada parte começa com uma sequência curta de treino.",
        "You enter the digits in the same order. A short practice sequence comes first.": "Você digita os dígitos na mesma ordem. Antes, vem uma sequência curta de treino.",
        "You enter the digits in reverse order. A short practice sequence comes first.": "Você digita os dígitos na ordem inversa. Antes, vem uma sequência curta de treino.",
        // one sequence per length (1.0), as before v0.13.1
        "You will see short digit sequences one digit at a time.": "Você vê sequências curtas de dígitos, um de cada vez.",
        "Some trials ask you to repeat them ": "Em algumas tentativas, você repete os dígitos ",
        "forward": "na mesma ordem",
        "; others ask you to repeat them ": "; em outras, ",
        "backward": "na ordem inversa",
        "After each sequence, enter the digits using the on-screen keypad or your number keys, then tap ": "Depois de cada sequência, digite os dígitos no teclado numérico na tela ou nas teclas numéricas e toque em ",
        "After each sequence, enter the digits by tapping the on-screen keypad, then tap ": "Depois de cada sequência, digite os dígitos tocando no teclado numérico na tela e toque em ",
        " or press ": " ou pressione ",
        "Enter": "Enter",
        // matches the runner's Submit button label so the instructions
        // name the button the student will actually see
        "Submit": "Enviar"
    }, {
        "Total sequences: up to ": "Total de sequências: até "
    }),
    runner: section({
        "Enter the digits in the same order. Example: 4–1–8 becomes 4–1–8.": "Digite os dígitos na mesma ordem. Exemplo: 4–1–8 vira 4–1–8.",
        "Enter the digits in reverse order. Example: 6–2 becomes 2–6.": "Digite os dígitos na ordem inversa. Exemplo: 6–2 vira 2–6.",
        "First a practice sequence. It is not scored.": "Primeiro, uma sequência de treino. Ela não conta para o resultado.",
        "Start practice": "Começar o treino",
        "Practice complete.": "Fim do treino.",
        "Start this direction": "Começar esta parte",
        "Recall forward": "Repetir na mesma ordem",
        "Recall backward": "Repetir na ordem inversa",
        "Same order as shown.": "Na mesma ordem em que apareceu.",
        "Reverse order: the last digit first.": "Ordem inversa: o último dígito primeiro.",
        "Enter the entire sequence": "Digite a sequência inteira",
        "Delete last digit": "Apagar o último dígito",
        "I do not remember": "Não lembro",
        "Enter a sequence or choose I do not remember.": "Digite uma sequência ou escolha “Não lembro”.",
        "Sequence complete – submit now or correct it.": "Sequência completa: envie agora ou corrija.",
        "Time is up; response recorded.": "Tempo esgotado; resposta registrada.",
        "Paused.": "Em pausa.",
        "The sequence was interrupted. A new sequence of the same length follows.": "A sequência foi interrompida. Agora vem uma nova sequência do mesmo tamanho.",
        "The sequence was interrupted again. This direction ends here.": "A sequência foi interrompida de novo. Esta parte termina aqui."
    }),
    summary: section({
        "Correct Sequences": "Sequências certas",
        "Timeouts and Replacements": "Tempo esgotado e substituições",
        "Correct by Length": "Acertos por tamanho",
        "no sequence correct": "nenhuma sequência certa",
        "longest length mastered": "tamanho máximo alcançado",
        "not administered": "não aplicado",
        "incomplete: provisional": "incompleto: provisório",
        "below ": "abaixo de ",
        "at least ": "pelo menos ",
        "Forward: ": "Mesma ordem: ",
        "Backward: ": "Ordem inversa: ",
        "Time ran out: ": "Tempo esgotado: ",
        "Replaced sequences: ": "Sequências substituídas: "
    }, {
        " of ": " de "
    })
} satisfies TaskRuntimeCopyEntry
