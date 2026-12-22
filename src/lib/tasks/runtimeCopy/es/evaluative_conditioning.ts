import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, rating
// question, scale labels, the sentence before the ratings after,
// attribution question and options, buttons, "Keine Bewertung erfasst")
// verbatim in the du-form; the further screens as the decisions word
// them. The names and words of the material are never translated (they
// are no keys here).
export default {
    instructions: section({
        "Names and Impressions": "Nombres e impresiones",
        // the specification's introduction, verbatim
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "Primero valorarás algunos nombres inventados. Después aparecerán nombres junto a palabras. Fíjate bien en los emparejamientos. Luego volverás a valorar los nombres según tu impresión personal. En estas valoraciones no hay respuestas correctas ni incorrectas.",
        "You answer with one of seven buttons from −3 (very unpleasant) to +3 (very pleasant), by tapping or clicking; with the keyboard use the arrow keys and Enter. You have at most 6 seconds for each name.": "Respondes con uno de siete botones, de −3 (muy desagradable) a +3 (muy agradable), con un toque o un clic; con el teclado, usa las flechas y Enter. Tienes como máximo 6 segundos para cada nombre.",
        "Keep this page in front while the names and words are shown: if the page is hidden or another window comes to the front, the round ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Mantén esta página en primer plano mientras se muestran los nombres y las palabras: si la página se oculta u otra ventana pasa a primer plano, la ronda termina. En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        "1 practice rating, 6 names, 48 pairings in two halves, the 6 names again, 12 words, 6 short questions": "1 valoración de prueba, 6 nombres, 48 emparejamientos en dos mitades, otra vez los 6 nombres, 12 palabras, 6 preguntas breves"
    }),
    runner: section({
        "Names and Impressions": "Nombres e impresiones",
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "Primero valorarás algunos nombres inventados. Después aparecerán nombres junto a palabras. Fíjate bien en los emparejamientos. Luego volverás a valorar los nombres según tu impresión personal. En estas valoraciones no hay respuestas correctas ni incorrectas.",
        // the specification's buttons
        "Start rating": "Empezar a valorar",
        "Start pairings": "Empezar los emparejamientos",
        "Continue": "Continuar",
        "Skip task": "Omitir la tarea",
        "Pairings: part ": "Emparejamientos: parte ",
        " of 2": " de 2",
        "Name ": "Nombre ",
        " of 6": " de 6",
        "Word ": "Palabra ",
        " of 12": " de 12",
        "Question ": "Pregunta ",
        // the specification's question and scale labels
        "How pleasant does this name seem to you?": "¿Hasta qué punto te parece agradable este nombre?",
        "very unpleasant": "muy desagradable",
        "neutral": "neutral",
        "very pleasant": "muy agradable",
        // the word check (the decisions' wording)
        "How pleasant does this word seem to you?": "¿Hasta qué punto te parece agradable esta palabra?",
        // the specification's attribution question and options
        "Which words appeared most often with this name?": "¿Qué palabras aparecieron más veces con este nombre?",
        "pleasant words": "palabras agradables",
        "unpleasant words": "palabras desagradables",
        "neutral words": "palabras neutras",
        "don't know": "no lo sé",
        // the specification's timeout hint; the questions' own variant
        "No rating recorded": "Sin valoración registrada",
        "No answer recorded": "No se ha registrado ninguna respuesta",
        // the practice rating
        "Practice rating: this name does not appear again.": "Valoración de prueba: este nombre no vuelve a aparecer.",
        "With the keyboard: arrow keys, then Enter.": "Con el teclado: flechas y después Enter.",
        "Recorded: ": "Registrado: ",
        "In the ratings that follow, your first choice counts, as it did here; you have at most 6 seconds for each name.": "En las valoraciones que siguen cuenta tu primera elección, igual que aquí; tienes como máximo 6 segundos para cada nombre.",
        // the screens between the parts (the decisions' wording)
        "In a moment, names appear together with words. Watch the pairings carefully.": "Enseguida aparecerán nombres junto a palabras. Fíjate bien en los emparejamientos.",
        "Keep this page in front while the pairings run (about one minute per half); otherwise the round ends.": "Mantén esta página en primer plano mientras duran los emparejamientos (alrededor de un minuto por mitad); si no, la ronda termina.",
        "Short break. When you are ready, press “Continue”.": "Pausa corta. Cuando quieras, presiona “Continuar”.",
        // the specification's sentence before the ratings after, verbatim
        "How pleasant do the names seem to you now? Rate each name based on your current impression.": "¿Hasta qué punto te parecen agradables ahora los nombres? Valora cada nombre según tu impresión actual.",
        "To finish, you rate single words on the same scale.": "Para terminar, valorarás palabras sueltas con la misma escala.",
        "Last, a few short questions about the pairings.": "Por último, unas preguntas breves sobre los emparejamientos.",
        // a hidden page or another window during a rating
        "The task paused because the page was in the background or another window was in front.": "La tarea se ha puesto en pausa porque la página estaba en segundo plano o había otra ventana delante.",
        "This rating will be shown again.": "Esta valoración se volverá a mostrar enseguida.",
        "This question will be shown again.": "Esta pregunta se volverá a mostrar enseguida.",
        "This rating is not counted.": "Esta valoración no cuenta.",
        "This question is not counted.": "Esta pregunta no cuenta.",
        "Continue when you are ready.": "Continúa cuando quieras.",
        // an interrupted pairing phase
        "Round interrupted": "Ronda interrumpida",
        "During the pairings the page was hidden, another window came to the front or the view changed. This round is saved as interrupted and is not part of the class results; the pairings are not shown again.": "Durante los emparejamientos, la página se ha ocultado, otra ventana ha pasado a primer plano o ha cambiado la vista. Esta ronda se guarda como interrumpida y no entra en los resultados de la clase; los emparejamientos no se vuelven a mostrar.",
        "Done. Thank you.": "Listo. Gracias."
    }),
    summary: section({
        "Evaluative conditioning: names and word pairings": "Condicionamiento evaluativo: nombres emparejados con palabras",
        "Round interrupted: during the pairings the page was hidden, another window came to the front or the view changed. This round is not evaluated and is not part of the class results.": "Ronda interrumpida: durante los emparejamientos, la página se ocultó, otra ventana pasó a primer plano o cambió la vista. Esta ronda no se evalúa y no entra en los resultados de la clase.",
        "You skipped the task.": "Has omitido la tarea.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Ya habías empezado esta tarea en este dispositivo. Esta ronda se cuenta aparte y no entra en los resultados de la clase.",
        "Your difference: pleasantly − unpleasantly paired names": "Tu diferencia: nombres con palabras agradables − con desagradables",
        "scale points": "puntos de escala",
        "change after minus before, mean of the two names in each group": "cambio (después menos antes), media de los dos nombres de cada grupo",
        "Names paired with pleasant words": "Nombres emparejados con palabras agradables",
        "Names paired with unpleasant words": "Nombres emparejados con palabras desagradables",
        "Names paired with neutral words": "Nombres emparejados con palabras neutras",
        "mean change": "cambio medio",
        // the specification's empty text, verbatim
        "For the before-and-after comparison, ratings of the same names are missing.": "Para comparar antes y después faltan valoraciones de los mismos nombres.",
        "Your names": "Tus nombres",
        "Name": "Nombre",
        "Paired with": "Emparejado con",
        "Before": "Antes",
        "After": "Después",
        "Change": "Cambio",
        "pleasant words": "palabras agradables",
        "unpleasant words": "palabras desagradables",
        "neutral words": "palabras neutras",
        "Ratings from −3 (very unpleasant) to +3 (very pleasant); — no valid rating.": "Valoraciones de −3 (muy desagradable) a +3 (muy agradable); — sin valoración válida.",
        // a run without a pairing for every name: the ratings before, no word groups
        "Your ratings of the names": "Tus valoraciones de los nombres",
        "The pairings did not run for every name, so the names are shown without word groups.": "Los emparejamientos no se mostraron para todos los nombres, así que aquí los nombres aparecen sin grupo de palabras.",
        "Rating": "Valoración",
        "Your word ratings": "Tus valoraciones de las palabras",
        "Pleasant words": "Palabras agradables",
        "Unpleasant words": "Palabras desagradables",
        "Neutral words": "Palabras neutras",
        "The mean of the four words of a group, with at least three of them rated.": "La media de las cuatro palabras de un grupo, si se valoraron al menos tres.",
        "Which words appeared most often with each name?": "¿Qué palabras aparecieron más veces con cada nombre?",
        "Your answer": "Tu respuesta",
        "pleasant": "agradables",
        "unpleasant": "desagradables",
        "neutral": "neutras",
        "don't know": "no lo sé",
        "no answer in time": "sin respuesta a tiempo",
        "not counted (interruption)": "no cuenta (interrupción)",
        "No rating in time: ": "Sin valoración a tiempo: ",
        " of 12 names, ": " de 12 nombres, ",
        " of 12 words; questions without an answer in time: ": " de 12 palabras; preguntas sin respuesta a tiempo: ",
        " of 6.": " de 6.",
        "A positive difference means that the names paired with pleasant words gained more in your ratings than the names paired with unpleasant words. With two names per group a single run varies a lot; the class comparison says more. This short task allows no judgement about individual persons.": "Una diferencia positiva significa que, en tus valoraciones, los nombres emparejados con palabras agradables ganaron más que los emparejados con palabras desagradables. Con dos nombres por grupo, una sola ronda varía mucho; la comparación de la clase dice más. Esta tarea breve no permite juzgar a personas concretas."
    })
} satisfies TaskRuntimeCopyEntry
