import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Word or Nonword?": "Parola o non parola?",
        "You will briefly see two strings of letters, one after the other. Decide only for the second string whether it is a real word.": "Vedrai per un attimo due sequenze di lettere, una dopo l’altra. Solo per la seconda decidi se è una parola vera.",
        "Look at the plus sign in the middle. First a word appears briefly, then the string you respond to. Choose Word if this second string is a real word. Choose Nonword if it is not a real word. Respond as fast and as accurately as you can. There is nothing to remember.": "Guarda il segno + al centro. Prima compare per un attimo una parola, poi la sequenza a cui devi rispondere. Scegli «Parola» se questa seconda sequenza è una parola vera, «Non parola» se non lo è. Rispondi il più velocemente possibile, cercando di non sbagliare. Non devi ricordare nulla.",
        "Use the left button for Word and the right button for Nonword.": "Usa il pulsante sinistro per «Parola» e quello destro per «Non parola».",
        "Place one finger on F for Word and one on J for Nonword.": "Tieni un dito su F per «Parola» e uno su J per «Non parola».",
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "Prima ci sono 12 prove di pratica in cui vedi se la risposta è corretta. Poi seguono 96 prove del compito vero e proprio.",
        "Total trials: 96 in 3 blocks": "Prove totali: 96 in 3 blocchi",
        "Word": "Parola", "Nonword": "Non parola", "Left": "Sinistra", "Right": "Destra",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "cuscino", "marpel": "marpelo"
    }),
    runner: section({
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "Prima ci sono 12 prove di pratica in cui vedi se la risposta è corretta. Poi seguono 96 prove del compito vero e proprio.",
        "Start practice": "Inizia la pratica",
        "Skip today": "Salta per oggi",
        "Practice": "Fase di pratica",
        "Correct": "Corretto",
        "Too slow": "Troppo tardi",
        "Wrong – word": "Errore: era una parola",
        "Wrong – nonword": "Errore: era una non parola",
        "The task paused while the page was in the background. Continue when you are ready.": "Il compito si è fermato mentre la pagina era in secondo piano. Continua quando vuoi.",
        "The practice is over. In the test there is no feedback after single answers. The keys and buttons stay the same.": "La fase di pratica è finita. Da qui in poi non vedi più se ogni singola risposta è corretta. Tasti e pulsanti restano gli stessi.",
        "Start test": "Passa al compito",
        "Please check the mapping: F / left means Word; J / right means Nonword.": "Ricontrolla l’assegnazione: F / sinistra vuol dire «Parola»; J / destra vuol dire «Non parola».",
        "Repeat practice once": "Ripeti la pratica una volta",
        "The task does not fit safely today. You can follow the class discussion.": "Per oggi il compito si ferma qui. Puoi seguire la discussione con il gruppo.",
        "Short break. Continue when you are ready.": "Breve pausa. Continua quando vuoi.",
        "Continue": "Continua",
        "Done. Thank you.": "Fine, grazie!",
        "Word": "Parola", "Nonword": "Non parola", "Left": "Sinistra", "Right": "Destra",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "cuscino", "marpel": "marpelo",
        "Block ": "Blocco ",
        " of 3": " di 3",
        " of 96": " di 96",
        " of 12": " di 12",
        "Trial ": "Prova "
    }),
    summary: section({
        "Semantic priming": "Priming semantico",
        "Priming effect": "Effetto di priming",
        "unrelated − related": "non correlato − correlato",
        "run skipped": "compito saltato",
        "practice not passed": "fase di pratica non superata",
        "too few usable responses": "troppo poche risposte utilizzabili",
        "accuracy below 80 %": "accuratezza sotto l’80%",
        "Related": "Correlato",
        "Unrelated": "Non correlato",
        "Accuracy": "Accuratezza",
        "Accuracy:": "Accuratezza:",
        "Nonwords": "Non parole",
        "Overall accuracy": "Accuratezza complessiva",
        "Timeouts: ": "Fuori tempo: "
    })
} satisfies TaskRuntimeCopyEntry
