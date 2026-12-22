import { section, type TaskRuntimeCopyEntry } from "../types"

// The card descriptions for screen readers (aria-labels of the key cards,
// the card to sort and the preview) are English sentences assembled in
// cardSortingLogic.ts; since v0.23 their German comes from the substring
// pairs of the runner below (cardSortingLogic.ts applies them for German, the
// DOM rewrite for a further language): one pair per description, because
// gender and plural depend on the whole phrase, and one per frame
export default {
    instructions: section({
        "Card Sorting": "Classificazione di carte",
        "Four key cards lie in a row. Below them, one new card appears at a time.": "Quattro carte di riferimento sono disposte in fila. Sotto compare una nuova carta alla volta.",
        "Put each new card on the key card where you think it belongs.": "Metti ogni nuova carta sulla carta di riferimento a cui secondo te va abbinata.",
        "We cannot tell you how to match the cards. After each card you only see whether you were right or wrong. Use that to get as many cards right as possible.": "Non possiamo dirti come abbinare le carte. Dopo ogni carta vedi solo «Corretto» o «Errore». Usa questa informazione per abbinare correttamente più carte possibile.",
        "Tap the key card.": "Tocca la carta di riferimento.",
        "Click the key card or press 1–4.": "Fai clic sulla carta di riferimento o premi 1–4.",
        "Take your time: only correct sorting counts, not speed.": "Prenditi il tempo che ti serve: conta solo abbinare bene le carte, non la velocità.",
        "If you do not answer for ": "Se non rispondi entro ",
        " seconds, the next card appears.": " secondi, compare la carta successiva.",
        "In the practice round every card is identical to one key card. Put it on its twin.": "Nella fase di pratica ogni carta è identica a una carta di riferimento. Mettila sulla sua gemella.",
        "At most ": "Al massimo ",
        " cards. The task ends on its own.": " carte. Il compito termina da solo."
    }),
    runner: section(
        {
            "Key cards": "Carte di riferimento",
            // the instructions say "richtig oder falsch"; the shared entry
            // (practice feedback of other tasks) says "Korrekt"
            "Correct": "Corretto",
            "Wrong": "Errore",
            "No response": "Nessuna risposta"
        },
        {
            // the frames: "Key card 2: two green stars", "Card to sort: one
            // red triangle", "Example: key cards one red triangle, two green
            // stars, three yellow crosses, four blue circles; card to sort:
            // two red circles" (the list joined with ", ")
            "Key card ": "Carta di riferimento ",
            "Card to sort: ": "Carta da classificare: ",
            "Example: key cards ": "Esempio: carte di riferimento ",
            "; card to sort: ": "; carta da classificare: ",
            // every card: number, colour and shape
            "one red triangle": "un triangolo rosso",
            "two red triangles": "due triangoli rossi",
            "three red triangles": "tre triangoli rossi",
            "four red triangles": "quattro triangoli rossi",
            "one green triangle": "un triangolo verde",
            "two green triangles": "due triangoli verdi",
            "three green triangles": "tre triangoli verdi",
            "four green triangles": "quattro triangoli verdi",
            "one yellow triangle": "un triangolo giallo",
            "two yellow triangles": "due triangoli gialli",
            "three yellow triangles": "tre triangoli gialli",
            "four yellow triangles": "quattro triangoli gialli",
            "one blue triangle": "un triangolo blu",
            "two blue triangles": "due triangoli blu",
            "three blue triangles": "tre triangoli blu",
            "four blue triangles": "quattro triangoli blu",
            "one red star": "una stella rossa",
            "two red stars": "due stelle rosse",
            "three red stars": "tre stelle rosse",
            "four red stars": "quattro stelle rosse",
            "one green star": "una stella verde",
            "two green stars": "due stelle verdi",
            "three green stars": "tre stelle verdi",
            "four green stars": "quattro stelle verdi",
            "one yellow star": "una stella gialla",
            "two yellow stars": "due stelle gialle",
            "three yellow stars": "tre stelle gialle",
            "four yellow stars": "quattro stelle gialle",
            "one blue star": "una stella blu",
            "two blue stars": "due stelle blu",
            "three blue stars": "tre stelle blu",
            "four blue stars": "quattro stelle blu",
            "one red cross": "una croce rossa",
            "two red crosses": "due croci rosse",
            "three red crosses": "tre croci rosse",
            "four red crosses": "quattro croci rosse",
            "one green cross": "una croce verde",
            "two green crosses": "due croci verdi",
            "three green crosses": "tre croci verdi",
            "four green crosses": "quattro croci verdi",
            "one yellow cross": "una croce gialla",
            "two yellow crosses": "due croci gialle",
            "three yellow crosses": "tre croci gialle",
            "four yellow crosses": "quattro croci gialle",
            "one blue cross": "una croce blu",
            "two blue crosses": "due croci blu",
            "three blue crosses": "tre croci blu",
            "four blue crosses": "quattro croci blu",
            "one red circle": "un cerchio rosso",
            "two red circles": "due cerchi rossi",
            "three red circles": "tre cerchi rossi",
            "four red circles": "quattro cerchi rossi",
            "one green circle": "un cerchio verde",
            "two green circles": "due cerchi verdi",
            "three green circles": "tre cerchi verdi",
            "four green circles": "quattro cerchi verdi",
            "one yellow circle": "un cerchio giallo",
            "two yellow circles": "due cerchi gialli",
            "three yellow circles": "tre cerchi gialli",
            "four yellow circles": "quattro cerchi gialli",
            "one blue circle": "un cerchio blu",
            "two blue circles": "due cerchi blu",
            "three blue circles": "tre cerchi blu",
            "four blue circles": "quattro cerchi blu"
        }
    ),
    summary: section({
        "Total Errors": "Errori totali",
        // the label before the count ("No response: 3"; the colon is part of the text)
        "No response: ": "Nessuna risposta: ",
        "Perseverative Errors": "Errori perseverativi",
        "kept to a wrong rule": "regola sbagliata mantenuta",
        "Categories Completed": "Categorie completate",
        "Cards to 1st Category": "Carte fino alla 1ª categoria",
        "Lost the Rule": "Regola persa",
        "error after a correct run": "errore dopo una serie corretta",
        "Cards Shown": "Carte mostrate",
        "Errors per Category": "Errori per categoria",
        "Color": "Colore",
        "Shape": "Forma",
        "Number": "Numero",
        "Completed categories only.": "Solo categorie completate.",
        // results of version 1.0
        "Perseverative": "Perseverativi"
    })
} satisfies TaskRuntimeCopyEntry
