import { section, type TaskRuntimeCopyEntry } from "../types"

// Ease of retrieval (v0.17.4): the chrome of "Remembering and judging"
// (the specification's buttons and steps); the task's texts (the two
// recall instructions, the privacy sentence, both questions and their
// labels) come from easeOfRetrievalMaterials.ts in the device's language
export default {
    instructions: section({
        "Remembering and judging": "Recordar y valorar",
        // the specification's common introduction, verbatim (lower-case du)
        "First you recall a few everyday situations, then you answer two short questions. Write only brief keywords, and no names or confidential details. Your notes are not shown to the class.": "Primero recordarás algunas situaciones cotidianas y después responderás dos preguntas breves. Escribe solo palabras clave, sin nombres ni datos confidenciales. Tus notas no se muestran a la clase.",
        "Afterwards, answer according to your impression at this moment. ": "Después, responde según tu impresión en este momento. ",
        // in a session; on /try the explanation and the own result follow the task at once
        "The explanation and the results appear once they are released to the whole class.": "La explicación y los resultados se verán en la puesta en común.",
        "The explanation and your result appear right after the task.": "La explicación y tu resultado aparecen justo después de la tarea."
    }),
    runner: section({
        // the step line: Erinnern → Einschätzen → Abschluss
        "Progress": "Progreso",
        "Remember": "Recordar",
        "Judge": "Valorar",
        "Finish": "Final",
        // the specification's buttons (a no-break space before the dash:
        // on a phone the second line never starts with it)
        "Start the recall phase": "Empezar a recordar",
        "Continue to judging": "Pasar a valorar",
        "I can't think of anything else right now – continue": "No se me ocurre nada más: continuar",
        "Save answer": "Guardar la respuesta",
        "Skip question": "Omitir la pregunta",
        // the countdown, its announcements and the line after the deadline
        "Seconds left": "Segundos restantes",
        "seconds left": "segundos restantes",
        "Time is up.": "Tiempo agotado.",
        // the fields' accessible names and the disabled button's hint
        "Situation": "Situación",
        "Available once every field holds at least three characters, or when the time is up.": "Se activa cuando cada campo tiene al menos tres caracteres o cuando se acaba el tiempo.",
        "Choose a value first, then save it.": "Primero elige un valor y luego guárdalo.",
        "Your answers are saved.": "Tus respuestas se han guardado.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Your keywords are for you alone. What is kept for the analysis is the number of keywords, the time you needed and your answers on the two scales.": "Tus palabras clave son solo para ti. Para el análisis se guardan el número de palabras clave, el tiempo que has necesitado y tus respuestas en las dos escalas."
    }),
    summary: section({
        "Availability heuristic: ease of retrieval": "Heurística de disponibilidad: facilidad de recuperación",
        "Situations requested": "Situaciones pedidas",
        "Keywords entered": "Palabras clave escritas",
        "fields with at least 3 characters": "campos con al menos 3 caracteres",
        "Your self-rating": "Tu autoevaluación",
        "Ease of recall": "Facilidad para recordar",
        "Skipped": "Omitida",
        // the specification's sentence (lower-case du)
        "This is your judgement in this run. The task is not a personality test.": "Es tu valoración en esta ronda. La tarea no es un test de personalidad.",
        "This device had already started the recall in this session. Such a run is counted apart and is not part of the class results.": "Este dispositivo ya había empezado la fase de recuerdo en esta sesión. Una ronda así se cuenta aparte y no entra en los resultados de la clase."
    })
} satisfies TaskRuntimeCopyEntry
