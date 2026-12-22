import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four short judgement questions": "Cuatro preguntas breves de juicio",
        "You read four invented short cases. In two cases you compare statements; in two cases you give a probability in percent. Please use only the information of the respective text and answer on your own.": "Vas a leer cuatro casos breves inventados. En dos comparas afirmaciones; en los otros dos das una probabilidad en porcentaje. Usa solo la información de cada texto y responde por tu cuenta.",
        "Statements are meant literally: additional attributes remain open when a statement does not mention them. There is no time limit. You may skip any case. The explanation follows after the shared reveal.": "Cada afirmación se toma al pie de la letra: lo que no menciona queda abierto. No hay límite de tiempo. Puedes dejar sin responder cualquier caso. La explicación llega en la puesta en común.",
        "How to respond": "Cómo responder",
        "Choose a statement or type a percentage": "Elige una afirmación o escribe un porcentaje",
        "Total cases: 4": "Casos en total: 4"
    }),
    runner: section({
        "Case 1 of 2": "Caso 1 de 2",
        "Which statement is more probable?": "¿Qué afirmación es más probable?",
        "Statement 1": "Afirmación 1",
        "Statement 2": "Afirmación 2",
        "Both equally probable": "Las dos igual de probables",
        "Then two probability questions": "Luego, dos preguntas de probabilidad",
        "Continue": "Continuar",
        "Confirm answer": "Confirmar la respuesta",
        "Confirm probability": "Confirmar la probabilidad",
        "Skip this case": "Omitir este caso",
        "Your answers are saved.": "Tus respuestas se han guardado.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Two probability questions follow now.": "Ahora vienen dos preguntas sobre probabilidades.",
        "Please enter a whole number from 0 to 100, or skip the case.": "Escribe un número entero del 0 al 100 u omite el caso."
    }, {
        "Part 1 · Compare statements · Case ": "Parte 1 · Comparar afirmaciones · Caso ",
        "Part 2 · Estimate probabilities · Case ": "Parte 2 · Estimar probabilidades · Caso ",
        " of 2": " de 2"
    }),
    summary: section({
        "Representativeness: conjunction and base rates": "Representatividad: conjunción y tasas base",
        "Part 1: comparing statements": "Parte 1: comparar afirmaciones",
        "Part 2: estimating probabilities": "Parte 2: estimar probabilidades",
        "Your answer: ": "Tu respuesta: ",
        "skipped / not answered": "omitida / sin responder",
        "Your probability": "Tu probabilidad",
        "Share given": "Proporción indicada",
        "Deviation": "Desviación",
        "matches the share given": "coincide con la proporción indicada",
        "pts": "puntos"
    })
} satisfies TaskRuntimeCopyEntry
