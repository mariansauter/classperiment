import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Attentional Blink": "Aufmerksamkeits-Blink",
        "You will see a rapid stream of letters appearing one by one in the center of the screen.": "Du siehst einen schnellen Strom einzelner Buchstaben in der Mitte des Bildschirms.",
        "Hidden inside this stream of letters are ": "In diesem Buchstabenstrom sind ",
        "TWO NUMBERS (digits from 2-9)": "ZWEI ZAHLEN (Ziffern von 2-9)",
        "Your task is to identify and remember these two numbers.": "Deine Aufgabe ist es, diese beiden Zahlen zu erkennen und zu behalten.",
        "After the stream finishes, you will be asked to enter the two numbers you saw using your keyboard or the on-screen touch keypad.": "Nach dem Strom wirst du aufgefordert, die beiden gesehenen Zahlen mit der Tastatur oder dem Bildschirm-Ziffernfeld einzugeben.",
        "After the stream finishes, you will be asked to enter the two numbers you saw by tapping the on-screen keypad.": "Nach dem Strom wirst du aufgefordert, die beiden gesehenen Zahlen durch Tippen auf das Bildschirm-Ziffernfeld einzugeben.",
        "Example": "Beispiel",
        "You would type the numbers ": "Am Ende des Durchgangs gibst du die Zahlen ",
        "You would enter the numbers ": "Am Ende des Durchgangs gibst du die Zahlen ",
        " and ": " und ",
        " at the end of the trial.": " ein."
    }),
    runner: section({
        "What was the FIRST number?": "Was war die ERSTE Zahl?",
        "What was the SECOND number?": "Was war die ZWEITE Zahl?",
        "Tap a digit or use the number keys 2-9.": "Tippe auf eine Ziffer oder nutze die Zahlentasten 2-9.",
        "First response: ": "Erste Antwort: "
    }),
    summary: section({
        "Blink Magnitude": "Blink-Stärke",
        "Magnitude of Attentional Blink": "Stärke des Attentional Blink",
        "T1 Detection": "T1-Erkennung",
        "Lag 8 ACC - Lag 2 ACC": "Genauigkeit Lag 8 - Lag 2"
    })
} satisfies TaskRuntimeCopyEntry
