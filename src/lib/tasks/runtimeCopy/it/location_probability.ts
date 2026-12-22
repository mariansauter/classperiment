import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Letter Search": "Ricerca di lettere",
        "Each screen shows one T among several Ls. The T lies on its side.": "Ogni schermata mostra una T tra diverse L. La T è girata di lato.",
        "Find the T and decide which way its stem points.": "Trova la T e decidi da che parte punta il gambo.",
        "Stem points left": "Il gambo punta a sinistra",
        "Press F": "Premi F",
        "Tap the left button": "Tocca il pulsante a sinistra",
        "Stem points right": "Il gambo punta a destra",
        "Press J": "Premi J",
        "Tap the right button": "Tocca il pulsante a destra",
        "Answer as quickly as you can without making mistakes.": "Rispondi il più velocemente possibile, cercando di non sbagliare.",
        "A short message appears after a wrong or late answer.": "Dopo una risposta sbagliata o in ritardo compare un breve messaggio.",
        "Look at the cross in the middle before each screen.": "Prima di ogni schermata guarda la croce al centro.",
        "Rest your thumbs on the outer half of the two buttons and hold your phone the same way until the end.": "Appoggia i pollici sulla metà esterna dei due pulsanti e tieni il telefono sempre allo stesso modo fino alla fine.",
        "Keep your fingers on F and J.": "Tieni le dita su F e J.",
        "There are no breaks.": "Non ci sono pause."
    }),
    // the Preview is rewritten with the runner table, so its chip labels
    // ("Stem left/right") live here too
    runner: section({
        "Too slow": "Troppo tardi",
        "One last question": "Un’ultima domanda",
        "In which quarter did the T appear most often?": "In quale quadrante è comparsa più spesso la T?",
        "Choose that quarter. If you are not sure, guess.": "Scegli quel quadrante. Se hai dubbi, tira a indovinare.",
        "How sure are you?": "Con quanta sicurezza hai risposto?",
        "I guessed": "Ho tirato a indovinare",
        "I had a feeling": "Avevo un’impressione",
        "I am fairly sure": "Credo di saperlo",
        "Top left quarter": "Quadrante in alto a sinistra",
        "Top right quarter": "Quadrante in alto a destra",
        "Bottom left quarter": "Quadrante in basso a sinistra",
        "Bottom right quarter": "Quadrante in basso a destra",
        "Stem left": "Gambo a sinistra",
        "Stem right": "Gambo a destra"
    }),
    summary: section({
        "Your Advantage, Part 1": "Il tuo vantaggio, parte 1",
        "Other quarters minus your frequent quarter": "Altri quadranti meno il tuo quadrante frequente",
        "Frequent Quarter": "Quadrante frequente",
        "Other Quarters": "Altri quadranti",
        "Part 1": "Parte 1",
        "Advantage, Part 2": "Vantaggio, parte 2",
        "All quarters equally often": "Quadranti equiprobabili",
        "Your Frequent Quarter": "Il tuo quadrante frequente",
        // exact text node including its trailing space; the quarter name
        // follows in its own span
        "Your answer: ": "La tua risposta: ",
        "No answer": "Nessuna risposta",
        "Top left": "In alto a sinistra",
        "Top right": "In alto a destra",
        "Bottom left": "In basso a sinistra",
        "Bottom right": "In basso a destra",
        "Too many errors for a reliable effect": "Troppi errori per un effetto affidabile"
    })
} satisfies TaskRuntimeCopyEntry
