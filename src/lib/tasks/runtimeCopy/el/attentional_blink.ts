import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Attentional Blink": "Βλεφαρισμός της προσοχής (Attentional Blink)",
        "You will see a rapid stream of letters appearing one by one in the center of the screen.": "Στο κέντρο της οθόνης εμφανίζονται γράμματα, γρήγορα το ένα μετά το άλλο.",
        "Hidden inside this stream of letters are ": "Ανάμεσα στα γράμματα κρύβονται ",
        "TWO NUMBERS (digits from 2-9)": "ΔΥΟ ΑΡΙΘΜΟΙ (ψηφία από το 2 έως το 9)",
        "Your task is to identify and remember these two numbers.": "Βρες και απομνημόνευσε αυτούς τους δύο αριθμούς.",
        "After the stream finishes, you will be asked to enter the two numbers you saw using your keyboard or the on-screen touch keypad.": "Όταν τελειώσουν τα γράμματα, πληκτρολόγησε τους δύο αριθμούς που είδες με το πληκτρολόγιό σου ή με τα κουμπιά των αριθμών στην οθόνη.",
        "After the stream finishes, you will be asked to enter the two numbers you saw by tapping the on-screen keypad.": "Όταν τελειώσουν τα γράμματα, πάτησε στην οθόνη τα κουμπιά με τους δύο αριθμούς που είδες.",
        "Example": "Παράδειγμα",
        "You would type the numbers ": "Εδώ θα πληκτρολογούσες τους αριθμούς ",
        "You would enter the numbers ": "Εδώ θα πατούσες τους αριθμούς ",
        " and ": " και ",
        " at the end of the trial.": " στο τέλος της δοκιμής."
    }),
    runner: section({
        "What was the FIRST number?": "Ποιος ήταν ο ΠΡΩΤΟΣ αριθμός;",
        "What was the SECOND number?": "Ποιος ήταν ο ΔΕΥΤΕΡΟΣ αριθμός;",
        "Tap a digit or use the number keys 2-9.": "Πάτησε ένα ψηφίο στην οθόνη ή ένα από τα πλήκτρα 2–9.",
        "First response: ": "Πρώτη απάντηση: "
    }),
    summary: section({
        "Blink Magnitude": "Μέγεθος του Blink",
        "Magnitude of Attentional Blink": "Μέγεθος του Attentional Blink",
        "T1 Detection": "Αναγνώριση του T1",
        "Lag 8 ACC - Lag 2 ACC": "Ακρίβεια lag 8 − ακρίβεια lag 2"
    })
} satisfies TaskRuntimeCopyEntry
