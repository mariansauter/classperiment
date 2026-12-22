import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four short judgement questions": "Quattro brevi domande di giudizio",
        "You read four invented short cases. In two cases you compare statements; in two cases you give a probability in percent. Please use only the information of the respective text and answer on your own.": "Leggerai quattro brevi casi inventati. In due casi confronti delle affermazioni, negli altri due indichi una probabilità in percentuale. Usa solo le informazioni del testo e rispondi in autonomia.",
        "Statements are meant literally: additional attributes remain open when a statement does not mention them. There is no time limit. You may skip any case. The explanation follows after the shared reveal.": "Le affermazioni vanno prese alla lettera: se un’affermazione non cita altre caratteristiche, queste restano aperte. Non c’è un limite di tempo. Puoi saltare qualsiasi caso. La spiegazione arriva dopo la presentazione dei risultati.",
        "How to respond": "Come rispondere",
        "Choose a statement or type a percentage": "Scegli un’affermazione o scrivi una percentuale",
        "Total cases: 4": "Casi totali: 4"
    }),
    runner: section({
        "Case 1 of 2": "Caso 1 di 2",
        "Which statement is more probable?": "Quale affermazione è più probabile?",
        "Statement 1": "Affermazione 1",
        "Statement 2": "Affermazione 2",
        "Both equally probable": "Entrambe ugualmente probabili",
        "Then two probability questions": "Poi due domande di probabilità",
        "Continue": "Continua",
        "Confirm answer": "Conferma la risposta",
        "Confirm probability": "Conferma la probabilità",
        "Skip this case": "Salta questo caso",
        "Your answers are saved.": "Le tue risposte sono state salvate.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Two probability questions follow now.": "Ora seguono due domande di probabilità.",
        "Please enter a whole number from 0 to 100, or skip the case.": "Inserisci un numero intero da 0 a 100, oppure salta il caso."
    }, {
        "Part 1 · Compare statements · Case ": "Parte 1 · Confronta le affermazioni · Caso ",
        "Part 2 · Estimate probabilities · Case ": "Parte 2 · Stima le probabilità · Caso ",
        " of 2": " di 2"
    }),
    summary: section({
        "Representativeness: conjunction and base rates": "Rappresentatività: congiunzione e tassi di base",
        "Part 1: comparing statements": "Parte 1: confronto tra affermazioni",
        "Part 2: estimating probabilities": "Parte 2: stima delle probabilità",
        "Your answer: ": "La tua risposta: ",
        "skipped / not answered": "saltata / senza risposta",
        "Your probability": "La tua probabilità",
        "Share given": "Quota indicata",
        "Deviation": "Scarto",
        "matches the share given": "corrisponde alla quota indicata",
        "pts": "punti"
    })
} satisfies TaskRuntimeCopyEntry
