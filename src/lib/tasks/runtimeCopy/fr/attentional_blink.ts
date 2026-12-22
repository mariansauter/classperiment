import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Attentional Blink": "Clignement attentionnel",
        "You will see a rapid stream of letters appearing one by one in the center of the screen.": "Des lettres vont défiler très vite, une par une, au centre de l’écran.",
        "Hidden inside this stream of letters are ": "Dans cette suite de lettres se cachent ",
        "TWO NUMBERS (digits from 2-9)": "DEUX CHIFFRES (de 2 à 9)",
        "Your task is to identify and remember these two numbers.": "Repérez ces deux chiffres et retenez-les.",
        "After the stream finishes, you will be asked to enter the two numbers you saw using your keyboard or the on-screen touch keypad.": "À la fin de la suite, saisissez les deux chiffres que vous avez vus avec le clavier ou le pavé numérique à l’écran.",
        "After the stream finishes, you will be asked to enter the two numbers you saw by tapping the on-screen keypad.": "À la fin de la suite, saisissez les deux chiffres que vous avez vus avec le pavé numérique à l’écran.",
        "Example": "Exemple",
        "You would type the numbers ": "Ici, vous saisiriez les chiffres ",
        "You would enter the numbers ": "Ici, vous saisiriez les chiffres ",
        " and ": " et ",
        " at the end of the trial.": " à la fin de l’essai."
    }),
    runner: section({
        "What was the FIRST number?": "Quel était le PREMIER chiffre ?",
        "What was the SECOND number?": "Quel était le DEUXIÈME chiffre ?",
        "Tap a digit or use the number keys 2-9.": "Appuyez sur un chiffre ou sur une touche de 2 à 9.",
        "First response: ": "Première réponse : "
    }),
    summary: section({
        "Blink Magnitude": "Ampleur du clignement",
        "Magnitude of Attentional Blink": "Ampleur du clignement attentionnel",
        "T1 Detection": "Détection de T1",
        "Lag 8 ACC - Lag 2 ACC": "Préc. lag 8 − lag 2"
    })
} satisfies TaskRuntimeCopyEntry
