import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Attentional Blink": "Mrugnięcie uwagowe",
        "You will see a rapid stream of letters appearing one by one in the center of the screen.": "Na środku ekranu szybko, jedna po drugiej, pojawiają się litery.",
        "Hidden inside this stream of letters are ": "Wśród tych liter ukryte są ",
        "TWO NUMBERS (digits from 2-9)": "DWIE CYFRY (od 2 do 9)",
        "Your task is to identify and remember these two numbers.": "Rozpoznaj i zapamiętaj obie cyfry.",
        "After the stream finishes, you will be asked to enter the two numbers you saw using your keyboard or the on-screen touch keypad.": "Gdy seria się skończy, wpisz obie zauważone cyfry na klawiaturze albo przyciskami na ekranie.",
        "After the stream finishes, you will be asked to enter the two numbers you saw by tapping the on-screen keypad.": "Gdy seria się skończy, wpisz obie zauważone cyfry przyciskami na ekranie.",
        "Example": "Przykład",
        "You would type the numbers ": "W tym przykładzie wpisujesz cyfry ",
        "You would enter the numbers ": "W tym przykładzie wpisujesz cyfry ",
        " and ": " i ",
        " at the end of the trial.": " na końcu próby."
    }),
    runner: section({
        "What was the FIRST number?": "Jaka była PIERWSZA cyfra?",
        "What was the SECOND number?": "Jaka była DRUGA cyfra?",
        "Tap a digit or use the number keys 2-9.": "Naciśnij cyfrę na ekranie lub klawisz od 2 do 9.",
        "First response: ": "Pierwsza odpowiedź: "
    }),
    summary: section({
        "Blink Magnitude": "Wielkość mrugnięcia",
        "Magnitude of Attentional Blink": "Wielkość mrugnięcia uwagowego",
        "T1 Detection": "Rozpoznanie T1",
        "Lag 8 ACC - Lag 2 ACC": "Poprawność: lag 8 − lag 2"
    })
} satisfies TaskRuntimeCopyEntry
