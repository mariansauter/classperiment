import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Remembering Words": "Recordar palabras",
        "You will see words one at a time. Remember as many as you can. You then have ": "Verás palabras, una detrás de otra. Memoriza todas las que puedas. Después tendrás ",
        " seconds to enter the words you remember, in any order. Type one word and press Enter or tap Add. Your entries remain visible and can be removed and entered again until time runs out. Recall only words from the most recent list. Please do not take notes. First, practise the input with three words.": " segundos para escribir las palabras que recuerdes, en el orden que quieras. Escribe una palabra cada vez y presiona Enter o toca “Añadir”. Lo que escribes sigue a la vista, y hasta que se acabe el tiempo puedes quitarlo y volver a escribirlo. Escribe solo palabras de la última lista. No anotes nada. Primero practica la forma de responder con tres palabras.",
        "One list of 15 words": "Una lista de 15 palabras",
        "Two lists of 15 words": "Dos listas de 15 palabras",
        // v0.20.9: the filler task for every student
        "After the last word of each list, you first count backwards in threes for 30 seconds. Then you enter the words.": "Después de la última palabra de cada lista, primero cuentas hacia atrás de tres en tres durante 30 segundos. Luego escribes las palabras.",
        "Violin": "Violín",
        "Enter one word": "Escribe una palabra",
        "Add": "Añadir"
    }),
    runner: section({
        "First, practise the input with three words.": "Primero practica la forma de responder con tres palabras.",
        "Practise input": "Empezar la práctica",
        // v0.20.9: the filler task
        "After the words you count backwards in threes for a moment, one number per entry. Then you enter the words.": "Después de las palabras cuentas un momento hacia atrás de tres en tres, un número cada vez. Luego escribes las palabras.",
        "Count backwards in threes from this number.": "Cuenta hacia atrás de tres en tres desde este número.",
        "Type one number and press Enter or tap Add.": "Escribe un número y presiona Enter o toca “Añadir”.",
        "Your next number": "Tu siguiente número",
        "Number": "Número",
        "After each list you count backwards in threes for 30 seconds, then you enter the words.": "Después de cada lista cuentas hacia atrás de tres en tres durante 30 segundos y luego escribes las palabras.",
        // the example word of the preview (in neither pool)
        "Violin": "Violín",
        "Practice": "Práctica",
        "List ": "Lista ",
        " of ": " de ",
        "Which words do you remember?": "¿Qué palabras recuerdas?",
        "Which words do you remember from this list?": "¿Qué palabras recuerdas de esta lista?",
        "Enter one word": "Escribe una palabra",
        "Add": "Añadir",
        "Your entries": "Tus respuestas",
        "Remove entry": "Quitar",
        "Added: ": "Añadido: ",
        "Time is up. Your entries have been recorded.": "Tiempo agotado. Tus respuestas se han guardado.",
        "Please enter one word per entry.": "Escribe una sola palabra en cada respuesta.",
        "At most 40 characters per entry.": "Como máximo 40 caracteres por respuesta.",
        "You have already added this entry.": "Ya has escrito esta palabra.",
        "Input limit reached: 40 entries.": "Límite alcanzado: 40 respuestas.",
        "The practice is over. Now the words to remember follow.": "Práctica terminada. Ahora vienen las palabras que tienes que recordar.",
        "Start the list": "Empezar la lista",
        "Start the two lists": "Empezar las dos listas",
        "The next list will begin shortly. Remember the new words.": "La siguiente lista empieza enseguida. Memoriza las palabras nuevas."
    }),
    summary: section({
        "Words recalled": "Palabras recordadas",
        "of 15": "de 15",
        "of 30": "de 30",
        "run incomplete": "ronda incompleta",
        "List 1": "Lista 1",
        "List 2": "Lista 2",
        "Position effects": "Efectos de posición",
        "Other entries": "Otras respuestas",
        "From the other list: ": "De la otra lista: ",
        "On neither list: ": "De ninguna lista: ",
        "recalled": "recordada",
        "Primacy:": "Primacía:",
        "Recency:": "Recencia:",
        "pts": "puntos",
        "Show the lists": "Ver las listas",
        "Recalled words are marked; other entries are counted but not kept.": "Las palabras recordadas están marcadas; las demás respuestas se cuentan, pero no se guardan.",
        // v0.20.9: the filler task, in sessions with the setting
        "Before each recall you counted backwards in threes for 30 seconds.": "Antes de cada recuerdo has contado hacia atrás de tres en tres durante 30 segundos.",
        "In this run you entered the words right after each list, without counting backwards.": "En esta ronda has escrito las palabras justo después de cada lista, sin contar hacia atrás."
    })
} satisfies TaskRuntimeCopyEntry
