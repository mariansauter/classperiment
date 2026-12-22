import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Attentional Blink": "Attentional blink",
        "You will see a rapid stream of letters appearing one by one in the center of the screen.": "Al centro dello schermo vedrai una rapida sequenza di lettere, una alla volta.",
        "Hidden inside this stream of letters are ": "In questa sequenza di lettere sono nascosti ",
        "TWO NUMBERS (digits from 2-9)": "DUE NUMERI (cifre da 2 a 9)",
        "Your task is to identify and remember these two numbers.": "Riconosci questi due numeri e ricordali.",
        "After the stream finishes, you will be asked to enter the two numbers you saw using your keyboard or the on-screen touch keypad.": "Alla fine della sequenza inserisci i due numeri che hai visto, con la tastiera o con il tastierino sullo schermo.",
        "After the stream finishes, you will be asked to enter the two numbers you saw by tapping the on-screen keypad.": "Alla fine della sequenza inserisci i due numeri che hai visto toccando il tastierino sullo schermo.",
        "Example": "Esempio",
        "You would type the numbers ": "Alla fine della prova digiteresti i numeri ",
        "You would enter the numbers ": "Alla fine della prova inseriresti i numeri ",
        " and ": " e ",
        " at the end of the trial.": "."
    }),
    runner: section({
        "What was the FIRST number?": "Qual era il PRIMO numero?",
        "What was the SECOND number?": "Qual era il SECONDO numero?",
        "Tap a digit or use the number keys 2-9.": "Tocca una cifra o premi un tasto da 2 a 9.",
        "First response: ": "Prima risposta: "
    }),
    summary: section({
        "Blink Magnitude": "Entità del blink",
        "Magnitude of Attentional Blink": "Entità dell’attentional blink",
        "T1 Detection": "Rilevazione di T1",
        "Lag 8 ACC - Lag 2 ACC": "Acc. lag 8 - acc. lag 2"
    })
} satisfies TaskRuntimeCopyEntry
