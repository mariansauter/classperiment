import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Attentional Blink": "Figyelmi pislogás",
        "You will see a rapid stream of letters appearing one by one in the center of the screen.": "A képernyő közepén gyors egymásutánban betűk jelennek meg.",
        "Hidden inside this stream of letters are ": "A betűk között elrejtve megjelenik ",
        "TWO NUMBERS (digits from 2-9)": "KÉT SZÁM (2 és 9 közötti számjegyek)",
        "Your task is to identify and remember these two numbers.": "Ismerd fel és jegyezd meg ezt a két számot.",
        "After the stream finishes, you will be asked to enter the two numbers you saw using your keyboard or the on-screen touch keypad.": "A sorozat után írd be a két számot, amelyet láttál, a billentyűzettel vagy a képernyőn lévő számgombokkal.",
        "After the stream finishes, you will be asked to enter the two numbers you saw by tapping the on-screen keypad.": "A sorozat után add meg a két számot, amelyet láttál: koppints a képernyőn lévő számgombokra.",
        "Example": "Példa",
        "You would type the numbers ": "Itt ",
        "You would enter the numbers ": "Itt ",
        " and ": " és ",
        " at the end of the trial.": " a két szám, ezeket kell megadnod a próba végén."
    }),
    runner: section({
        "What was the FIRST number?": "Mi volt az ELSŐ szám?",
        "What was the SECOND number?": "Mi volt a MÁSODIK szám?",
        "Tap a digit or use the number keys 2-9.": "Koppints egy számjegyre, vagy használd a 2–9-es számbillentyűket.",
        "First response: ": "Első válasz: "
    }),
    summary: section({
        "Blink Magnitude": "A pislogás mértéke",
        "Magnitude of Attentional Blink": "A figyelmi pislogás mértéke",
        "T1 Detection": "T1 észlelése",
        "Lag 8 ACC - Lag 2 ACC": "Pontosság: Lag 8 − Lag 2"
    })
} satisfies TaskRuntimeCopyEntry
