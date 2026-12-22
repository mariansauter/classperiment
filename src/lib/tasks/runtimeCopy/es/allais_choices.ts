import { section, type TaskRuntimeCopyEntry } from "../types"

// Allais choices (v0.17.2): every text of the runner, the result view and
// the projector panel comes from the locale's material
// (allaisChoicesMaterials.ts); only the instructions and the preview
// are English JSX
export default {
    instructions: section({
        "Two choices": "Dos decisiones",
        // the specification's introduction, verbatim (lower-case du)
        "You compare two imagined prize offers, twice. Imagine that exactly one of the offers would be played out once for you. There is no participation fee and there are no losses; in fact, no money is paid out in this task. Each time, choose the offer you would rather have. You can also say that both are equally attractive. The explanation and the class results appear once they are released to the whole class.": "Vas a comparar dos veces dos ofertas de premios imaginarias. Imagina que una sola de las ofertas se sortea para ti, y solo una vez. No hay que pagar por participar y no se puede perder nada; de hecho, en esta tarea no se paga dinero. En cada caso, elige la oferta que preferirías. También puedes indicar que las dos te parecen igual de atractivas. La explicación y los resultados de la clase se verán en la puesta en común.",
        "How to respond": "Cómo responder",
        "First one short question on chances, then two decisions. Choose an offer or one of the two other answers, then save.": "Primero, una pregunta corta sobre probabilidades de ganar; luego, dos decisiones. Elige una oferta o una de las otras dos respuestas y guarda tu respuesta.",
        "Total decisions: 2": "Decisiones en total: 2"
    }),
    // the preview on the instructions page
    runner: section({
        "Offer": "Oferta",
        "One question, then two decisions": "Una pregunta y luego dos decisiones",
        // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
        "Before the decisions: one question": "Antes de las decisiones: una pregunta",
        "Confirm answer": "Confirmar la respuesta",
        "Skip the question": "Omitir la pregunta",
        "Thank you. This run ends here; no decisions will be evaluated.": "Gracias. Aquí termina la tarea; no se analizará ninguna decisión.",
        "Decision 1 of 2": "Decisión 1 de 2",
        "Decision 2 of 2": "Decisión 2 de 2",
        "Offer A": "Oferta A",
        "Offer B": "Oferta B",
        "Offer C": "Oferta C",
        "Offer D": "Oferta D",
        "Skip this decision": "Omitir esta decisión",
        "Save decision": "Guardar la decisión",
        "Your decisions are saved.": "Tus decisiones se han guardado.",
        // the note under the offers (v0.23)
        "All figures refer to a single draw.": "Todas las cifras se refieren a un único sorteo."
    }),
    // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
    summary: section({
        "Offer A": "Oferta A",
        "Offer B": "Oferta B",
        "Offer C": "Oferta C",
        "Offer D": "Oferta D",
        "Allais paradox: two lottery choices": "Paradoja de Allais: dos elecciones entre loterías",
        "This run ended after the question before the decisions; no decisions were recorded. The resolution of the two decisions follows.": "La tarea terminó después de la pregunta previa a las decisiones; no se registró ninguna decisión. A continuación viene la explicación de las dos decisiones.",
        "Your two choices": "Tus dos elecciones",
        "Decision between A and B": "Decisión entre A y B",
        "Decision between C and D": "Decisión entre C y D",
        "Both equally attractive": "Las dos igual de atractivas",
        "You skipped this decision": "Has omitido esta decisión",
        "Your combination": "Tu combinación",
        "A and C": "A y C",
        "A and D": "A y D",
        "A and both equally attractive (C or D)": "A y las dos igual de atractivas (C o D)",
        "A and skipped (C or D)": "A y omitida (C o D)",
        "B and C": "B y C",
        "B and D": "B y D",
        "B and both equally attractive (C or D)": "B y las dos igual de atractivas (C o D)",
        "B and skipped (C or D)": "B y omitida (C o D)",
        "both equally attractive (A or B) and C": "Las dos igual de atractivas (A o B) y C",
        "both equally attractive (A or B) and D": "Las dos igual de atractivas (A o B) y D",
        "both equally attractive (A or B) and both equally attractive (C or D)": "Las dos igual de atractivas (A o B) y las dos igual de atractivas (C o D)",
        "both equally attractive (A or B) and skipped (C or D)": "Las dos igual de atractivas (A o B) y omitida (C o D)",
        "skipped (A or B) and C": "Omitida (A o B) y C",
        "skipped (A or B) and D": "Omitida (A o B) y D",
        "skipped (A or B) and both equally attractive (C or D)": "Omitida (A o B) y las dos igual de atractivas (C o D)",
        "skipped (A or B) and skipped (C or D)": "Omitida (A o B) y omitida (C o D)",
        "There is no right or wrong answer here, and two answers say nothing general about how reasonable someone is.": "Aquí no hay respuestas correctas ni incorrectas, y dos respuestas no dicen nada general sobre lo sensata que es una persona.",
        "Resolution: the same 100 cases": "Explicación: los mismos 100 casos",
        "Think of the 100 equally likely cases of each offer as numbered 1 to 100. Each column shows what an offer pays in these cases.": "Imagina que los 100 casos de cada oferta, todos igual de probables, están numerados del 1 al 100. Cada columna muestra lo que paga una oferta en esos casos.",
        "Choice between A and B": "Elección entre A y B",
        "Choice between C and D": "Elección entre C y D",
        "Cases 1–89 give €1,000,000 with A and with B, and €0 with C and with D.": "En los casos 1–89, A y B dan 1 000 000 €, y C y D, 0 €.",
        "Cases 90–99 give €1,000,000 with A and with C, and €5,000,000 with B and with D.": "En los casos 90–99, A y C dan 1 000 000 €, y B y D, 5 000 000 €.",
        "Case 100 gives €1,000,000 with A and with C, and €0 with B and with D.": "En el caso 100, A y C dan 1 000 000 €, y B y D, 0 €.",
        "This makes the common change visible: the choice between C and D arises from the choice between A and B by changing the same cases 1–89 from €1,000,000 to €0 in both offers. In cases 90–100, A and C are the same, and so are B and D.": "Así se ve el cambio común: la elección entre C y D sale de la elección entre A y B al cambiar, en las dos ofertas, los mismos casos 1–89 de 1 000 000 € a 0 €. En los casos 90–100, A y C son iguales, y B y D también.",
        "With strict preferences, the classic pattern A and D, like the reverse switch B and C, reverses the ranking under the same common change; that is what the independence axiom of expected utility theory rules out.": "Con preferencias estrictas, el patrón clásico A y D, igual que el cambio inverso B y C, invierte el orden de preferencia ante el mismo cambio común; eso es justo lo que excluye el axioma de independencia de la teoría de la utilidad esperada.",
        "Show the expected money values": "Mostrar los valores esperados en dinero",
        "Hide the expected money values": "Ocultar los valores esperados en dinero",
        "Expected money values": "Valores esperados en dinero",
        "The expected money value weights every amount by its chance and adds the results.": "El valor esperado en dinero multiplica cada cantidad por su probabilidad y suma los resultados.",
        "For example B: 0.89 × €1,000,000 + 0.10 × €5,000,000 + 0.01 × €0 = €1,390,000.": "Por ejemplo, B: 0,89 × 1 000 000 € + 0,10 × 5 000 000 € + 0,01 × 0 € = 1 390 000 €.",
        "A higher expected money value does not make an offer the right choice that everyone must make. Expected utility theory weights the utility of the amounts, and with a curved utility function, preferring the sure €1,000,000 can be consistent with it.": "Un valor esperado en dinero más alto no convierte una oferta en la elección correcta que todo el mundo debe hacer. La teoría de la utilidad esperada pondera la utilidad de las cantidades y, con una función de utilidad curva, preferir 1 000 000 € seguros puede ser coherente con ella.",
        "Cases 1–89": "Casos 1–89",
        "Cases 90–99": "Casos 90–99",
        "Case 100": "Caso 100"
    })
} satisfies TaskRuntimeCopyEntry
