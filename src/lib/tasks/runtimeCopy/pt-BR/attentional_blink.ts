import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Attentional Blink": "Piscar atencional",
        "You will see a rapid stream of letters appearing one by one in the center of the screen.": "No centro da tela passa uma sequência rápida de letras, uma de cada vez.",
        "Hidden inside this stream of letters are ": "Nessa sequência de letras estão escondidos ",
        "TWO NUMBERS (digits from 2-9)": "DOIS NÚMEROS (dígitos de 2 a 9)",
        "Your task is to identify and remember these two numbers.": "Identifique e guarde esses dois números.",
        "After the stream finishes, you will be asked to enter the two numbers you saw using your keyboard or the on-screen touch keypad.": "Quando a sequência terminar, digite os dois números que você viu no teclado ou no teclado numérico na tela.",
        "After the stream finishes, you will be asked to enter the two numbers you saw by tapping the on-screen keypad.": "Quando a sequência terminar, digite os dois números que você viu tocando no teclado numérico na tela.",
        "Example": "Exemplo",
        "You would type the numbers ": "No fim da tentativa, você digita os números ",
        "You would enter the numbers ": "No fim da tentativa, você digita os números ",
        " and ": " e ",
        " at the end of the trial.": "."
    }),
    runner: section({
        "What was the FIRST number?": "Qual era o PRIMEIRO número?",
        "What was the SECOND number?": "Qual era o SEGUNDO número?",
        "Tap a digit or use the number keys 2-9.": "Toque em um dígito ou use as teclas numéricas de 2 a 9.",
        "First response: ": "Primeira resposta: "
    }),
    summary: section({
        "Blink Magnitude": "Magnitude do piscar",
        "Magnitude of Attentional Blink": "Magnitude do piscar atencional",
        "T1 Detection": "Detecção de T1",
        "Lag 8 ACC - Lag 2 ACC": "Acertos lag 8 - lag 2"
    })
} satisfies TaskRuntimeCopyEntry
