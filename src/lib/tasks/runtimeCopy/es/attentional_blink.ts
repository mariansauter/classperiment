import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Attentional Blink": "Parpadeo atencional",
        "You will see a rapid stream of letters appearing one by one in the center of the screen.": "Verás una secuencia rápida de letras, una tras otra, en el centro de la pantalla.",
        "Hidden inside this stream of letters are ": "Entre estas letras hay escondidos ",
        "TWO NUMBERS (digits from 2-9)": "DOS NÚMEROS (dígitos del 2 al 9)",
        "Your task is to identify and remember these two numbers.": "Tienes que reconocer esos dos números y recordarlos.",
        "After the stream finishes, you will be asked to enter the two numbers you saw using your keyboard or the on-screen touch keypad.": "Cuando termine la secuencia, tendrás que escribir los dos números que viste con el teclado o con el teclado en pantalla.",
        "After the stream finishes, you will be asked to enter the two numbers you saw by tapping the on-screen keypad.": "Cuando termine la secuencia, tendrás que tocar en el teclado en pantalla los dos números que viste.",
        "Example": "Ejemplo",
        "You would type the numbers ": "En este caso escribirías los números ",
        "You would enter the numbers ": "En este caso tocarías los números ",
        " and ": " y ",
        " at the end of the trial.": " al final del ensayo."
    }),
    runner: section({
        "What was the FIRST number?": "¿Cuál era el PRIMER número?",
        "What was the SECOND number?": "¿Cuál era el SEGUNDO número?",
        "Tap a digit or use the number keys 2-9.": "Toca un dígito o usa las teclas numéricas del 2 al 9.",
        "First response: ": "Primera respuesta: "
    }),
    summary: section({
        "Blink Magnitude": "Magnitud del parpadeo",
        "Magnitude of Attentional Blink": "Magnitud del parpadeo atencional",
        "T1 Detection": "Detección de T1",
        "Lag 8 ACC - Lag 2 ACC": "Precisión lag 8 − lag 2"
    })
} satisfies TaskRuntimeCopyEntry
