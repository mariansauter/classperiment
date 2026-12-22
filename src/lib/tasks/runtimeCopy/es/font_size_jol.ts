import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word of the pool (fontSizeJolMaterials.ts): the
// stimulus words and the word key pass through these tables too
// (tests/fontSizeJol.test.ts). The German sentences are the
// specification's, in its du-form.
export default {
    instructions: section({
        "Learning and rating words": "Aprender palabras y estimar el recuerdo",
        "You will see 24 words one at a time. Try to remember as many as you can. After each word, estimate the chance that you will recall it at the end, from 0% to 100%.": "Vas a ver 24 palabras, de una en una. Intenta recordar todas las que puedas. Después de cada palabra, estima qué probabilidad hay de que la recuerdes al final, del 0 % al 100 %.",
        "You will then have one minute to type the words you remember in any order.": "Después tendrás un minuto para escribir, en cualquier orden, las palabras que recuerdes.",
        "You will then have 45 seconds to type the words you remember in any order.": "Después tendrás 45 segundos para escribir, en cualquier orden, las palabras que recuerdes.",
        "Please do not take notes.": "No anotes nada.",
        "First you practise with two words and 10 seconds of typing. In a classroom session, the explanation and results appear after the instructor releases them.": "Primero practicas con dos palabras y 10 segundos para escribirlas. En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        "2 practice words, then 24 words and one recall": "2 palabras de práctica, luego 24 palabras y una fase de recuerdo"
    }),
    runner: section({
        "First a short practice: two words, each followed by your estimate, then 10 seconds to type them.": "Primero, una práctica corta: dos palabras, cada una seguida de tu estimación, y luego 10 segundos para escribirlas.",
        "Start practice": "Empezar la práctica",
        "Practice word ": "Palabra de práctica ",
        " of 2": " de 2",
        "Word ": "Palabra ",
        " of 24": " de 24",
        // the judgement page (and the preview)
        "How likely are you to remember this word at the end?": "¿Qué probabilidad hay de que recuerdes esta palabra al final?",
        "0% – certainly not": "0 %: seguro que no",
        "100% – certainly": "100 %: seguro que sí",
        "Choose a value within 5 seconds. The bar shows the time left.": "Elige un valor en menos de 5 segundos. La barra muestra el tiempo que queda.",
        // the recall
        "Type all the words you remember – in any order. Press Enter or choose Add after each word. Your entries so far stay visible.": "Escribe todas las palabras que recuerdes, en cualquier orden. Después de cada palabra, presiona Enter o toca “Añadir”. Lo que ya has escrito sigue a la vista.",
        "Remaining: ": "Quedan: ",
        "Remembered word": "Palabra recordada",
        "Add": "Añadir",
        "Remove": "Quitar",
        "Your entries": "Tus respuestas",
        "Time is up. Your entries have been recorded.": "Tiempo agotado. Tus respuestas se han guardado.",
        "Added: ": "Añadido: ",
        "Please enter one word per entry.": "Escribe una sola palabra en cada respuesta.",
        "At most 40 characters per entry.": "Como máximo 40 caracteres por respuesta.",
        "This word is already in your list.": "Esta palabra ya está en tu lista.",
        "Input limit reached: 40 entries.": "Límite alcanzado: 40 respuestas.",
        "The practice is over. Next come the 24 words, then the recall.": "Práctica terminada. Ahora vienen las 24 palabras y después la fase de recuerdo.",
        "Start main task": "Empezar la tarea",
        "Run interrupted": "Ronda interrumpida",
        "The page was hidden, or the window size or the zoom changed during the task. This run is saved as interrupted and is not part of the class results.": "Durante la tarea la página quedó oculta, o cambió el tamaño de la ventana o el zoom. Esta ronda se guarda como interrumpida y no entra en los resultados de la clase.",
        "Continue": "Continuar"
    }),
    summary: section({
        "Metamemory: font size and judgments of learning": "Metamemoria: tamaño de letra y juicios de aprendizaje",
        "Run interrupted: this run is not evaluated and is not part of the class results.": "Ronda interrumpida: esta ronda no se analiza y no entra en los resultados de la clase.",
        "This run repeats an earlier start on this device. It is counted separately and is not part of the class results.": "Ya habías empezado esta tarea en este dispositivo. Esta ronda se cuenta aparte y no entra en los resultados de la clase.",
        "There are too few ratings in one or both font sizes to compare expectations.": "No hay suficientes estimaciones en uno o en los dos tamaños de letra para comparar las expectativas.",
        "You did not enter any words. The recall rate is 0 %.": "No has escrito ninguna palabra. El porcentaje de recuerdo es del 0 %.",
        "Expectation: large − small": "Expectativa: grande − pequeña",
        "Recall: large − small": "Recuerdo: grande − pequeña",
        "pts": "puntos",
        "mean rating, large minus small print": "estimación media, letra grande menos pequeña",
        "recalled share, large minus small print": "proporción recordada, letra grande menos pequeña",
        "Small print": "Letra pequeña",
        "Large print": "Letra grande",
        "mean rating; recalled": "estimación media; recordadas",
        "of 12": "de 12",
        "Rating minus recall on the words you rated (over- or underestimation): small print": "Estimación menos recuerdo en las palabras que estimaste (sobreestimación o subestimación): letra pequeña",
        ", large print": ", letra grande",
        "This describes your run. A short run of 24 words varies a lot; the class comparison says more.": "Esto describe tu ronda. Una ronda corta de 24 palabras varía mucho; la comparación con la clase es más fiable.",
        "Show the words": "Ver las palabras",
        "Word": "Palabra",
        "Print": "Letra",
        "Your rating": "Tu estimación",
        "Recalled": "Recordada",
        "large": "grande",
        "small": "pequeña",
        "none": "sin estimar",
        "yes": "sí",
        "with a typo": "con una errata",
        "no": "no",
        "Other entries are counted but not kept.": "Las demás respuestas se cuentan, pero no se guardan."
    })
} satisfies TaskRuntimeCopyEntry
