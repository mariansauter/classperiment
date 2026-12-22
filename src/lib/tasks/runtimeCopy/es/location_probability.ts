import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Letter Search": "Búsqueda de letras",
        "Each screen shows one T among several Ls. The T lies on its side.": "En cada pantalla hay una T entre varias L. La T está de lado.",
        "Find the T and decide which way its stem points.": "Busca la T y decide hacia dónde apunta su pie.",
        "Stem points left": "El pie apunta a la izquierda",
        "Press F": "Presiona F",
        "Tap the left button": "Toca el botón izquierdo",
        "Stem points right": "El pie apunta a la derecha",
        "Press J": "Presiona J",
        "Tap the right button": "Toca el botón derecho",
        "Answer as quickly as you can without making mistakes.": "Responde lo más rápido que puedas, sin equivocarte.",
        "A short message appears after a wrong or late answer.": "Después de una respuesta incorrecta o tardía aparece un aviso breve.",
        "Look at the cross in the middle before each screen.": "Antes de cada pantalla, mira la cruz del centro.",
        "Rest your thumbs on the outer half of the two buttons and hold your phone the same way until the end.": "Apoya los pulgares en la mitad exterior de los dos botones y sostén el teléfono de la misma forma hasta el final.",
        "Keep your fingers on F and J.": "Mantén los dedos sobre la F y la J.",
        "There are no breaks.": "No hay pausas."
    }),
    // the Preview is rewritten with the runner table, so its chip labels
    // ("Stem left/right") live here too
    runner: section({
        "Too slow": "Demasiado tarde",
        "One last question": "Una última pregunta",
        "In which quarter did the T appear most often?": "¿En qué cuadrante apareció la T más veces?",
        "Choose that quarter. If you are not sure, guess.": "Elige ese cuadrante. Si tienes dudas, responde al azar.",
        "How sure are you?": "¿Cuánta seguridad tienes?",
        "I guessed": "Respondí al azar",
        "I had a feeling": "Tuve una corazonada",
        "I am fairly sure": "Lo tengo bastante claro",
        "Top left quarter": "Cuadrante superior izquierdo",
        "Top right quarter": "Cuadrante superior derecho",
        "Bottom left quarter": "Cuadrante inferior izquierdo",
        "Bottom right quarter": "Cuadrante inferior derecho",
        "Stem left": "Pie a la izquierda",
        "Stem right": "Pie a la derecha"
    }),
    summary: section({
        "Your Advantage, Part 1": "Tu ventaja, parte 1",
        "Other quarters minus your frequent quarter": "Otros cuadrantes menos tu cuadrante frecuente",
        "Frequent Quarter": "Cuadrante frecuente",
        "Other Quarters": "Otros cuadrantes",
        "Part 1": "Parte 1",
        "Advantage, Part 2": "Ventaja, parte 2",
        "All quarters equally often": "Todos los cuadrantes con la misma frecuencia",
        "Your Frequent Quarter": "Tu cuadrante frecuente",
        // exact text node including its trailing space; the quarter name
        // follows in its own span
        "Your answer: ": "Tu respuesta: ",
        "No answer": "Sin contestar",
        "Top left": "Superior izquierdo",
        "Top right": "Superior derecho",
        "Bottom left": "Inferior izquierdo",
        "Bottom right": "Inferior derecho",
        "Too many errors for a reliable effect": "Demasiados errores para un efecto fiable"
    })
} satisfies TaskRuntimeCopyEntry
