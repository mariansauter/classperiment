import { section, type TaskRuntimeCopyEntry } from "../types"

// v0.17.1: Choosing and estimating (false consensus); the specification's
// German wording with the lower-case "du"
export default {
    instructions: section({
        "Choosing and estimating": "Elegir y estimar",
        "You answer four short questions about your preferences. Each time, choose the alternative that suits you better at the moment. Then you estimate how many of the people doing this task in your course today will choose option A. Include yourself.": "Vas a responder cuatro preguntas cortas sobre tus preferencias. En cada una, elige la opción que mejor encaje contigo en este momento. Después estima qué porcentaje de las personas que hacen hoy esta tarea en tu clase elegirá la opción A. Inclúyete en la estimación.",
        "Please do not discuss your answers with others yet. You can skip a question. ": "No comentes todavía tus respuestas con otras personas. Puedes omitir una pregunta. ",
        "The explanation and the results are shown after the shared reveal.": "La explicación y los resultados se verán en la puesta en común.",
        "The explanation appears right after the last question.": "La explicación aparece justo después de la última pregunta.",
        "How to respond": "Cómo responder",
        "Choose A or B, then type a percentage": "Elige A o B y luego escribe un porcentaje",
        "Total questions: 4": "Preguntas en total: 4"
    }),
    runner: section({
        "Question 1 of 4": "Pregunta 1 de 4",
        "A short question about your preferences": "Una pregunta corta sobre tus preferencias",
        "Option A": "Opción A",
        "Option B": "Opción B",
        "Then your estimate in percent": "Después, tu estimación en porcentaje",
        "Your answers so far are saved. The task continues with the next open question.": "Lo que has respondido hasta ahora está guardado. La tarea sigue con la próxima pregunta sin responder.",
        "Continue to the estimate": "Ir a la estimación",
        "Skip question": "Omitir la pregunta",
        "Your choice": "Tu elección",
        "0 % = nobody; 100 % = everybody": "0 % = nadie; 100 % = todo el mundo",
        "Please enter a whole number from 0 to 100.": "Escribe un número entero de 0 a 100.",
        "Save estimate": "Guardar la estimación",
        "Your answers are saved.": "Tus respuestas se han guardado."
    }, {
        "Question ": "Pregunta ",
        " of 4": " de 4"
    }),
    summary: section({
        "False consensus: assumed similarity": "Efecto de falso consenso: similitud supuesta",
        "Your four answers": "Tus cuatro respuestas",
        "Your choice": "Tu elección",
        "skipped": "omitida",
        "not answered": "sin responder",
        "Your estimate for option A": "Tu estimación para la opción A",
        "No complete pair: this question is not in the comparison.": "Sin par completo: esta pregunta no entra en la comparación.",
        "More people are needed to compare the choice groups.": "Hacen falta más personas para comparar los grupos según lo que eligieron.",
        "Explanation": "Explicación"
    })
} satisfies TaskRuntimeCopyEntry
