import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the introduction, the question, the cards and the teaching sentence
    // come from the material in the device's language
    // (repeatedPairChoicesMaterials.ts); these are the runner's own words
    instructions: section({
        "Repeated pair choices": "Elecciones repetidas entre pares",
        "First comes one question about chances. Then choose one of the two offers, “Both equally attractive” or “Skip this decision”, and confirm with “Save decision”. There is no time limit, no feedback and no going back to an earlier decision. You can take a short break between the four sections.": "Primero hay una pregunta sobre probabilidades de ganar. Después elige una de las dos ofertas, “Las dos igual de atractivas” u “Omitir esta decisión”, y confirma con “Guardar la decisión”. No hay límite de tiempo ni aviso tras cada respuesta, y no puedes volver a una decisión anterior. Entre las cuatro secciones puedes descansar un momento.",
        "One question, then 40 decisions in four sections of ten": "Una pregunta y después 40 decisiones en cuatro secciones de diez",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "You compare two imagined offers several times. Each offer can pay out an amount of money once, or €0 otherwise. No money is paid out. Decide afresh for each comparison which offer you would rather have, or choose “both equally attractive”. Offers can appear again. The results appear once they are released to the whole class.": "Vas a comparar varias veces dos ofertas imaginarias. Cada oferta puede pagar una vez una cantidad de dinero o, si no, 0 €. No se paga dinero de verdad. En cada comparación, decide de nuevo qué oferta preferirías o elige “las dos igual de atractivas”. Las ofertas pueden repetirse. Los resultados se verán en la puesta en común."
    }),
    runner: section({
        // the example on the instructions page
        "Two offers per comparison": "Dos ofertas por comparación",
        // the comprehension question (its text is the material's)
        "Before the decisions: one question": "Antes de las decisiones: una pregunta",
        "Save answer": "Guardar la respuesta",
        "Skip this question": "Omitir esta pregunta",
        // the specification's answers and button
        "Both equally attractive": "Las dos igual de atractivas",
        "Skip this decision": "Omitir esta decisión",
        "Save decision": "Guardar la decisión",
        // "Decision 7 of 40 · Section 1 of 4"
        "Decision ": "Decisión ",
        " of 40": " de 40",
        "Section ": "Sección ",
        " of 4": " de 4",
        // the voluntary pause between two sections
        " of 4 is complete. You can take a short break here. Continue when you are ready.": " de 4 terminada. Puedes descansar un momento. Continúa cuando quieras.",
        "Continue": "Continuar",
        "Your decisions are saved.": "Tus decisiones se han guardado.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Thank you. This run ends here; no decisions will be evaluated.": "Gracias. Aquí termina la tarea; no se analizará ninguna decisión."
    }),
    summary: section({
        "Intransitivity: repeated pair choices (after Tversky, 1969)": "Intransitividad: elecciones repetidas entre pares (a partir de Tversky, 1969)",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Ya habías empezado esta tarea en este dispositivo. Esta ronda se cuenta aparte y no entra en los resultados de la clase.",
        "The question about chances was not solved in this run, so it ended without decisions.": "En esta ronda no se resolvió la pregunta sobre probabilidades, así que terminó sin decisiones.",
        "Decisions": "Decisiones",
        "of 40 · equally attractive: ": "de 40 · igual de atractivas: ",
        " · skipped: ": " · omitidas: ",
        " · equally attractive: ": " · igual de atractivas: ",
        "Pair directions": "Direcciones de par",
        "of 10 pairs with at least 3 of 4 answers for the same offer": "de 10 pares con al menos 3 de 4 respuestas para la misma oferta",
        "Checked triads": "Tríadas comprobadas",
        "of 10, all three directions determined": "de 10, con las tres direcciones determinadas",
        "Observed cycles": "Ciclos observados",
        "in ": "en ",
        " checked triads": " tríadas comprobadas",
        " checked triad": " tríada comprobada",
        // no checked triad: no statement about cycles
        "no triad checked": "ninguna tríada comprobada",
        "No triad could be checked in this run: no triad has three determined pair directions. So this run allows no conclusion about cycles.": "En esta ronda no se ha podido comprobar ninguna tríada: ninguna tiene tres direcciones de par determinadas. Por eso esta ronda no permite sacar conclusiones sobre ciclos.",
        "Directed cycles in your answers:": "Ciclos dirigidos en tus respuestas:",
        // "L1 over L2": the terms' "A vor B"
        " over ": " sobre ",
        "No directed cycle in the checked triads of this run.": "Ningún ciclo dirigido en las tríadas comprobadas de esta ronda.",
        "Your answers per pair": "Tus respuestas por par",
        "Pair": "Par",
        "Your four answers": "Tus cuatro respuestas",
        "Direction": "Dirección",
        "undetermined": "sin determinar",
        // the terms of the view (after the reveal; not in the glossary, which is open while the result is held)
        "Pair direction": "Dirección del par",
        "A pair has a direction when at least three of your four answers to it chose the same offer. Otherwise it stays undetermined; four answers prove no stable preference.": "Un par tiene dirección cuando al menos tres de tus cuatro respuestas a ese par eligen la misma oferta. Si no, la dirección queda sin determinar; cuatro respuestas no demuestran una preferencia estable.",
        "Triad": "Tríada",
        "Three of the five offers with their three pairs. A triad is checked only when all three pairs have a direction.": "Tres de las cinco ofertas con sus tres pares. Una tríada solo se comprueba cuando los tres pares tienen dirección.",
        "Directed cycle": "Ciclo dirigido",
        "The three directions of a triad form a closed loop: A over B, B over C and C over A. Random fluctuations and indifference can produce such a pattern too.": "Las tres direcciones de una tríada forman un ciclo cerrado: A sobre B, B sobre C y C sobre A. Las fluctuaciones aleatorias y la indiferencia también pueden producir un patrón así.",
        "These patterns describe this one run; they are neither a score nor a diagnosis.": "Estos patrones describen solo esta ronda; no son una puntuación ni un diagnóstico.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Repeated decisions can produce directed cycles. Random fluctuations, indifference and changing trade-offs can also produce such patterns. This short task shows descriptive choice patterns; it does not prove a stable intransitivity in any person.": "Las decisiones repetidas pueden producir ciclos dirigidos. Las fluctuaciones aleatorias, la indiferencia y los cambios en la forma de sopesar las opciones también pueden dar lugar a esos patrones. Esta tarea corta muestra patrones de elección descriptivos; no demuestra una intransitividad estable en ninguna persona."
    })
} satisfies TaskRuntimeCopyEntry
